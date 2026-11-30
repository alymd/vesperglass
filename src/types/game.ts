export type AbilityId =
  | 'melee_blade'
  | 'wall_cling'
  | 'phase_dash'
  | 'harmonic_lift'
  | 'prime_bell_crown';

export type PlayerActionState =
  | 'IDLE'
  | 'RUN'
  | 'JUMP'
  | 'FALL'
  | 'WALL_SLIDE'
  | 'ATTACK'
  | 'DASH'
  | 'HURT'
  | 'DEATH';

export type AttackDirection = 'forward' | 'up' | 'down';

export interface PlayerSnapshot {
  readonly health: number;
  readonly maxHealth: number;
  readonly shards: number;
  readonly state: PlayerActionState;
  readonly abilities: readonly AbilityId[];
  readonly checkpointId: string;
}

export interface DamagePacket {
  readonly amount: number;
  readonly sourceX: number;
  readonly sourceY: number;
  readonly knockbackX?: number;
  readonly knockbackY?: number;
  readonly isEnvironmental?: boolean;
}

export interface DevTelemetrySnapshot {
  readonly state: PlayerActionState;
  readonly onGround: boolean;
  readonly wallContactDir: -1 | 0 | 1;
  readonly jumpHeld: boolean;
  readonly jumpJustPressed: boolean;
  readonly jumpJustReleased: boolean;
  readonly activeInputCodes: readonly string[];
  readonly bodyLeft: number;
  readonly bodyTop: number;
  readonly bodyRight: number;
  readonly bodyBottom: number;
  readonly velocityX: number;
  readonly velocityY: number;
  readonly coyoteMs: number;
  readonly jumpBufferMs: number;
  readonly respawnX: number;
  readonly respawnY: number;
}
