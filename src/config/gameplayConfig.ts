/**
 * Central tunable gameplay, physics, combat, camera, and viewport parameters.
 * All simulation systems read from this object instead of scattering magic constants.
 *
 * Phase 2.1 Single-Variable Physics Trial (QA VG-003):
 * - gravityY kept at 1250 px/s^2
 * - jumpVelocity adjusted modestly from -455 -> -490 px/s
 *   Verified discrete 60 FPS collision-box envelope:
 *   - 50ms short hop:  32.2 px apex (1.01 tiles)
 *   - 150ms med hop:   61.4 px apex (1.92 tiles)
 *   - 350ms full hop:  90.7 px apex (2.83 tiles -> 26.7 px margin over 2-tile steps)
 *   - 3-tile (96 px) pit crossing: 196.6 px running / 178.5 px standing (> 82 px margin)
 */
export interface GameplayConfig {
  readonly viewport: {
    readonly width: number;
    readonly height: number;
    readonly backgroundColor: string;
  };
  readonly world: {
    readonly tileSize: number;
    readonly gravityY: number;
  };
  readonly player: {
    readonly maxHealth: number;
    readonly bodyWidth: number;
    readonly bodyHeight: number;
    readonly bodyOffsetX: number;
    readonly bodyOffsetY: number;
    readonly maxRunSpeed: number;
    readonly groundAcceleration: number;
    readonly groundDeceleration: number;
    readonly airAcceleration: number;
    readonly airDeceleration: number;
    readonly jumpVelocity: number;
    readonly doubleJumpVelocity: number;
    readonly jumpCutMultiplier: number;
    readonly maxFallSpeed: number;
    readonly apexVelocityThreshold: number;
    readonly apexGravityMultiplier: number;
    readonly coyoteTimeMs: number;
    readonly jumpBufferMs: number;
    readonly wallSlideMaxSpeed: number;
    readonly wallJumpVelocityX: number;
    readonly wallJumpVelocityY: number;
    readonly wallJumpLockMs: number;
    readonly dashSpeed: number;
    readonly dashDurationMs: number;
    readonly dashCooldownMs: number;
    readonly attackDurationMs: number;
    readonly attackCooldownMs: number;
    readonly attackReachX: number;
    readonly attackReachY: number;
    readonly attackDamage: number;
    readonly hurtDurationMs: number;
    readonly invulnerableDurationMs: number;
    readonly knockbackX: number;
    readonly knockbackY: number;
    readonly deathRespawnDelayMs: number;
  };
  readonly camera: {
    readonly followLerpX: number;
    readonly followLerpY: number;
    readonly lookAheadX: number;
    readonly lookAheadSmoothing: number;
    readonly deadzoneWidth: number;
    readonly deadzoneHeight: number;
    readonly damageShakeDurationMs: number;
    readonly damageShakeIntensity: number;
  };
  readonly hazards: {
    readonly moltenSlagDamage: number;
    readonly hazardRespawnDelayMs: number;
  };
}

export const GAMEPLAY_CONFIG: GameplayConfig = {
  viewport: {
    width: 960,
    height: 540,
    backgroundColor: '#0b0a10',
  },
  world: {
    tileSize: 32,
    gravityY: 1250,
  },
  player: {
    maxHealth: 5,
    bodyWidth: 20,
    bodyHeight: 38,
    bodyOffsetX: 14,
    bodyOffsetY: 10,
    maxRunSpeed: 235,
    groundAcceleration: 1950,
    groundDeceleration: 2500,
    airAcceleration: 1380,
    airDeceleration: 920,
    jumpVelocity: -490,
    doubleJumpVelocity: -440,
    jumpCutMultiplier: 0.48,
    maxFallSpeed: 640,
    apexVelocityThreshold: 55,
    apexGravityMultiplier: 0.82,
    coyoteTimeMs: 95,
    jumpBufferMs: 115,
    wallSlideMaxSpeed: 115,
    wallJumpVelocityX: 270,
    wallJumpVelocityY: -440,
    wallJumpLockMs: 125,
    dashSpeed: 540,
    dashDurationMs: 165,
    dashCooldownMs: 480,
    attackDurationMs: 180,
    attackCooldownMs: 260,
    attackReachX: 38,
    attackReachY: 36,
    attackDamage: 1,
    hurtDurationMs: 240,
    invulnerableDurationMs: 950,
    knockbackX: 210,
    knockbackY: -260,
    deathRespawnDelayMs: 650,
  },
  camera: {
    followLerpX: 0.11,
    followLerpY: 0.1,
    lookAheadX: 42,
    lookAheadSmoothing: 0.08,
    deadzoneWidth: 64,
    deadzoneHeight: 44,
    damageShakeDurationMs: 140,
    damageShakeIntensity: 0.008,
  },
  hazards: {
    moltenSlagDamage: 1,
    hazardRespawnDelayMs: 260,
  },
} as const;
