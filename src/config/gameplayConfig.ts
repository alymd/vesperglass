/**
 * Central tunable gameplay, physics, combat, camera, and viewport parameters.
 * All simulation systems read from this object instead of scattering magic constants.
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
    jumpVelocity: -455,
    doubleJumpVelocity: -425,
    jumpCutMultiplier: 0.48,
    maxFallSpeed: 640,
    apexVelocityThreshold: 55,
    apexGravityMultiplier: 0.82,
    coyoteTimeMs: 95,
    jumpBufferMs: 115,
    wallSlideMaxSpeed: 115,
    wallJumpVelocityX: 270,
    wallJumpVelocityY: -430,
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
