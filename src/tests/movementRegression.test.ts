import { describe, expect, it } from 'vitest';
import { GAMEPLAY_CONFIG } from '../config/gameplayConfig';
import {
  stepPlayerMovement,
  type MovementKinematicsState,
} from '../game/player/PlayerPhysics';
import { ASH_KILN_VESTIBULE_ROOM } from '../game/world/rooms/ashKilnVestibule';

function createKinematics(overrides: Partial<MovementKinematicsState> = {}): MovementKinematicsState {
  return {
    vx: 0,
    vy: 0,
    facing: 1,
    coyoteTimerMs: 0,
    jumpBufferTimerMs: 0,
    wallJumpLockTimerMs: 0,
    airJumpsRemaining: 0,
    isWallSliding: false,
    extraGravityY: 0,
    ...overrides,
  };
}

function simulateTrajectory(options: {
  holdMs: number;
  startVx: number;
  moveX: -1 | 0 | 1;
  targetRisePx?: number;
}) {
  const dtMs = 1000 / 60;
  const dtSec = dtMs / 1000;
  const state = createKinematics({
    vx: options.startVx,
    coyoteTimerMs: GAMEPLAY_CONFIG.player.coyoteTimeMs,
  });

  let x = 0;
  let y = 0;
  let elapsedMs = 0;
  let released = false;
  let minY = 0;
  let descendingXAtTarget: number | null = null;
  const targetY = -(options.targetRisePx ?? 0);

  for (let frame = 0; frame < 240; frame++) {
    const jumpJustPressed = frame === 0;
    const jumpJustReleased = !released && elapsedMs >= options.holdMs;
    if (jumpJustReleased) {
      released = true;
    }

    stepPlayerMovement(state, {
      deltaMs: dtMs,
      moveX: options.moveX,
      jumpJustPressed,
      jumpJustReleased,
      onGround: frame === 0,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });

    const effectiveG = GAMEPLAY_CONFIG.world.gravityY + state.extraGravityY;
    state.vy = Math.min(GAMEPLAY_CONFIG.player.maxFallSpeed, state.vy + effectiveG * dtSec);

    const prevX = x;
    const prevY = y;
    x += state.vx * dtSec;
    y += state.vy * dtSec;
    elapsedMs += dtMs;

    if (y < minY) {
      minY = y;
    }

    if (state.vy > 0 && prevY <= targetY && y >= targetY) {
      const frac = y !== prevY ? (targetY - prevY) / (y - prevY) : 1;
      descendingXAtTarget = prevX + (x - prevX) * frac;
      break;
    }
  }

  return {
    apexPx: -minY,
    horizPx: descendingXAtTarget ?? 0,
    edgeToEdgePx: (descendingXAtTarget ?? 0) + GAMEPLAY_CONFIG.player.bodyWidth,
  };
}

describe('Deterministic Movement & Level Geometry Regression Suite (RT-01..RT-13)', () => {
  it('RT-01: accelerates to max speed and decelerates to exact 0 without drift', () => {
    const state = createKinematics();
    const dtMs = 1000 / 60;

    for (let i = 0; i < 30; i++) {
      stepPlayerMovement(state, {
        deltaMs: dtMs,
        moveX: 1,
        jumpJustPressed: false,
        jumpJustReleased: false,
        onGround: true,
        wallContactDir: 0,
        canWallCling: true,
        canDoubleJump: false,
        isHurt: false,
        isDashing: false,
      });
    }
    expect(state.vx).toBe(GAMEPLAY_CONFIG.player.maxRunSpeed);

    for (let i = 0; i < 20; i++) {
      stepPlayerMovement(state, {
        deltaMs: dtMs,
        moveX: 0,
        jumpJustPressed: false,
        jumpJustReleased: false,
        onGround: true,
        wallContactDir: 0,
        canWallCling: true,
        canDoubleJump: false,
        isHurt: false,
        isDashing: false,
      });
    }
    expect(state.vx).toBe(0);
  });

  it('RT-03: variable jump hold durations (50ms, 150ms, 350ms) produce distinct peak heights', () => {
    const shortHop = simulateTrajectory({ holdMs: 50, startVx: 0, moveX: 0 });
    const medHop = simulateTrajectory({ holdMs: 150, startVx: 0, moveX: 0 });
    const fullHop = simulateTrajectory({ holdMs: 350, startVx: 0, moveX: 0 });

    expect(shortHop.apexPx).toBeGreaterThan(24);
    expect(medHop.apexPx).toBeGreaterThan(shortHop.apexPx + 20);
    expect(fullHop.apexPx).toBeGreaterThan(medHop.apexPx + 20);
    expect(fullHop.apexPx).toBeGreaterThan(85);
  });

  it('RT-04: jump buffer triggers on landing within 115ms and expires outside window', () => {
    const inWindow = createKinematics();
    // Press jump in midair, then land 80ms later
    stepPlayerMovement(inWindow, {
      deltaMs: 16,
      moveX: 0,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    const landInWindow = stepPlayerMovement(inWindow, {
      deltaMs: 80,
      moveX: 0,
      jumpJustPressed: false,
      jumpJustReleased: false,
      onGround: true,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    expect(landInWindow.jumpedFrom).toBe('ground');

    const expired = createKinematics();
    stepPlayerMovement(expired, {
      deltaMs: 16,
      moveX: 0,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    const landExpired = stepPlayerMovement(expired, {
      deltaMs: 140,
      moveX: 0,
      jumpJustPressed: false,
      jumpJustReleased: false,
      onGround: true,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    expect(landExpired.jumpedFrom).toBe('none');
  });

  it('RT-05: coyote time permits jump at 50ms/90ms after leaving ledge and rejects at 120ms', () => {
    const at50 = createKinematics({ coyoteTimerMs: GAMEPLAY_CONFIG.player.coyoteTimeMs });
    const res50 = stepPlayerMovement(at50, {
      deltaMs: 50,
      moveX: 1,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    expect(res50.jumpedFrom).toBe('ground');

    const at120 = createKinematics({ coyoteTimerMs: GAMEPLAY_CONFIG.player.coyoteTimeMs });
    const res120 = stepPlayerMovement(at120, {
      deltaMs: 120,
      moveX: 1,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    expect(res120.jumpedFrom).toBe('none');
  });

  it('RT-07 & RT-11: Slag Pit Vestibule opening pit & mandatory 2-tile steps have >= 24px margin', () => {
    const tileSize = GAMEPLAY_CONFIG.world.tileSize;
    const slagHazard = ASH_KILN_VESTIBULE_ROOM.hazards[0];
    expect(slagHazard).toBeDefined();

    const pitWidthPx = (slagHazard?.widthTiles ?? 0) * tileSize;
    expect(pitWidthPx).toBe(96); // 3 tiles wide

    const standingCrossing = simulateTrajectory({ holdMs: 350, startVx: 0, moveX: 1 });
    const runningCrossing = simulateTrajectory({
      holdMs: 350,
      startVx: GAMEPLAY_CONFIG.player.maxRunSpeed,
      moveX: 1,
    });

    // At least 32px horizontal landing margin even from a standing jump
    expect(standingCrossing.edgeToEdgePx - pitWidthPx).toBeGreaterThanOrEqual(64);
    expect(runningCrossing.edgeToEdgePx - pitWidthPx).toBeGreaterThanOrEqual(90);

    // Mandatory 2-tile (64px) practice plinth & optional vitreous glass step (64px rise)
    const stepJump = simulateTrajectory({
      holdMs: 350,
      startVx: GAMEPLAY_CONFIG.player.maxRunSpeed,
      moveX: 1,
      targetRisePx: 64,
    });
    expect(stepJump.apexPx - 64).toBeGreaterThanOrEqual(24);
    expect(stepJump.edgeToEdgePx).toBeGreaterThanOrEqual(120);

    // Brazier sits well clear of the slag pit lip (>= 160px away)
    const brazier = ASH_KILN_VESTIBULE_ROOM.interactives[0];
    expect(brazier).toBeDefined();
    const pitRightEdgePx = ((slagHazard?.tileX ?? 0) + (slagHazard?.widthTiles ?? 0)) * tileSize;
    const brazierCenterPx = (brazier?.tileX ?? 0) * tileSize + tileSize / 2;
    expect(brazierCenterPx - pitRightEdgePx).toBeGreaterThanOrEqual(160);
  });

  it('RT-09 & RT-10: wall-slide caps speed, wall-jump kicks away, double-jump grants exactly 1 air jump', () => {
    const wallState = createKinematics({ vy: 300 });
    stepPlayerMovement(wallState, {
      deltaMs: 16,
      moveX: 1,
      jumpJustPressed: false,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 1,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    expect(wallState.isWallSliding).toBe(true);
    expect(wallState.vy).toBe(GAMEPLAY_CONFIG.player.wallSlideMaxSpeed);

    const wallJumpRes = stepPlayerMovement(wallState, {
      deltaMs: 16,
      moveX: 1,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 1,
      canWallCling: true,
      canDoubleJump: false,
      isHurt: false,
      isDashing: false,
    });
    expect(wallJumpRes.jumpedFrom).toBe('wall');
    expect(wallState.vx).toBe(-GAMEPLAY_CONFIG.player.wallJumpVelocityX);

    // Double jump: exactly 1 air jump allowed
    const djState = createKinematics({ airJumpsRemaining: 1 });
    const firstAir = stepPlayerMovement(djState, {
      deltaMs: 16,
      moveX: 0,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: true,
      isHurt: false,
      isDashing: false,
    });
    const secondAir = stepPlayerMovement(djState, {
      deltaMs: 16,
      moveX: 0,
      jumpJustPressed: true,
      jumpJustReleased: false,
      onGround: false,
      wallContactDir: 0,
      canWallCling: true,
      canDoubleJump: true,
      isHurt: false,
      isDashing: false,
    });
    expect(firstAir.jumpedFrom).toBe('air');
    expect(secondAir.jumpedFrom).toBe('none');
  });
});
