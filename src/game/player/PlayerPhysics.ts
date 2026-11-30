import { GAMEPLAY_CONFIG, type GameplayConfig } from '../../config/gameplayConfig';

export interface MovementStepInput {
  readonly deltaMs: number;
  readonly moveX: -1 | 0 | 1;
  readonly jumpJustPressed: boolean;
  readonly jumpJustReleased: boolean;
  readonly onGround: boolean;
  readonly wallContactDir: -1 | 0 | 1;
  readonly canWallCling: boolean;
  readonly canDoubleJump: boolean;
  readonly isHurt: boolean;
  readonly isDashing: boolean;
}

export interface MovementKinematicsState {
  vx: number;
  vy: number;
  facing: -1 | 1;
  coyoteTimerMs: number;
  jumpBufferTimerMs: number;
  wallJumpLockTimerMs: number;
  airJumpsRemaining: number;
  isWallSliding: boolean;
  extraGravityY: number;
}

export interface MovementStepOutcome {
  readonly jumpedFrom: 'none' | 'ground' | 'wall' | 'air';
  readonly cutJump: boolean;
}

/**
 * Pure deterministic movement/jump kinematics step shared by Player.ts and Vitest.
 * Allows exact 60 FPS regression verification of RT-01 through RT-11 without mocking Phaser.
 */
export function stepPlayerMovement(
  state: MovementKinematicsState,
  input: MovementStepInput,
  config: GameplayConfig = GAMEPLAY_CONFIG,
): MovementStepOutcome {
  const cfg = config.player;
  const dtSec = input.deltaMs / 1000;
  let jumpedFrom: 'none' | 'ground' | 'wall' | 'air' = 'none';
  let cutJump = false;

  // Tick timers
  state.coyoteTimerMs = Math.max(0, state.coyoteTimerMs - input.deltaMs);
  state.jumpBufferTimerMs = Math.max(0, state.jumpBufferTimerMs - input.deltaMs);
  state.wallJumpLockTimerMs = Math.max(0, state.wallJumpLockTimerMs - input.deltaMs);

  if (input.onGround) {
    state.coyoteTimerMs = cfg.coyoteTimeMs;
    state.airJumpsRemaining = input.canDoubleJump ? 1 : 0;
  }

  const pushingIntoWall =
    (input.wallContactDir === -1 && input.moveX === -1) ||
    (input.wallContactDir === 1 && input.moveX === 1);
  state.isWallSliding =
    !input.onGround &&
    input.canWallCling &&
    input.wallContactDir !== 0 &&
    pushingIntoWall &&
    state.vy > 0;

  if (input.jumpJustPressed) {
    state.jumpBufferTimerMs = cfg.jumpBufferMs;
  }

  if (input.isDashing) {
    state.vx = state.facing * cfg.dashSpeed;
    state.vy = 0;
    state.extraGravityY = 0;
    return { jumpedFrom, cutJump };
  }

  // Horizontal acceleration & crisp deceleration
  if (!input.isHurt && state.wallJumpLockTimerMs <= 0) {
    const accel = input.onGround ? cfg.groundAcceleration : cfg.airAcceleration;
    const decel = input.onGround ? cfg.groundDeceleration : cfg.airDeceleration;

    if (input.moveX !== 0) {
      state.facing = input.moveX;
      state.vx = clamp(state.vx + input.moveX * accel * dtSec, -cfg.maxRunSpeed, cfg.maxRunSpeed);
    } else {
      const dv = decel * dtSec;
      if (Math.abs(state.vx) <= dv) {
        state.vx = 0;
      } else {
        state.vx -= Math.sign(state.vx) * dv;
      }
    }
  }

  // Jump execution priority: ground/coyote -> wall jump -> harmonic double jump
  if (state.jumpBufferTimerMs > 0 && !input.isHurt) {
    if (state.coyoteTimerMs > 0) {
      state.vy = cfg.jumpVelocity;
      state.coyoteTimerMs = 0;
      state.jumpBufferTimerMs = 0;
      jumpedFrom = 'ground';
    } else if (input.canWallCling && !input.onGround && input.wallContactDir !== 0) {
      const kickDir = (-input.wallContactDir) as -1 | 1;
      state.facing = kickDir;
      state.vx = kickDir * cfg.wallJumpVelocityX;
      state.vy = cfg.wallJumpVelocityY;
      state.wallJumpLockTimerMs = cfg.wallJumpLockMs;
      state.jumpBufferTimerMs = 0;
      jumpedFrom = 'wall';
    } else if (state.airJumpsRemaining > 0) {
      state.airJumpsRemaining -= 1;
      state.vy = cfg.doubleJumpVelocity;
      state.jumpBufferTimerMs = 0;
      jumpedFrom = 'air';
    }
  }

  // Variable jump height cut on release
  if (input.jumpJustReleased && state.vy < 0) {
    state.vy *= cfg.jumpCutMultiplier;
    cutJump = true;
  }

  // Apex hang gravity modulation
  if (!input.onGround && Math.abs(state.vy) < cfg.apexVelocityThreshold) {
    state.extraGravityY = config.world.gravityY * (cfg.apexGravityMultiplier - 1);
  } else {
    state.extraGravityY = 0;
  }

  // Wall slide speed cap
  if (state.isWallSliding && state.vy > cfg.wallSlideMaxSpeed) {
    state.vy = cfg.wallSlideMaxSpeed;
  }

  return { jumpedFrom, cutJump };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
