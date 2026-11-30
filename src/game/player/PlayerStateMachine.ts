import type { PlayerActionState } from '../../types/game';

export interface PlayerStateSignals {
  readonly isDead: boolean;
  readonly isHurt: boolean;
  readonly isDashing: boolean;
  readonly isAttacking: boolean;
  readonly isWallSliding: boolean;
  readonly onGround: boolean;
  readonly velocityX: number;
  readonly velocityY: number;
}

/**
 * Pure deterministic animation & action state resolver for Virel.
 * Decoupled from Phaser so transitions can be exhaustively unit-tested.
 */
export class PlayerStateMachine {
  private current: PlayerActionState = 'IDLE';

  public get state(): PlayerActionState {
    return this.current;
  }

  public evaluate(signals: PlayerStateSignals): {
    readonly state: PlayerActionState;
    readonly changed: boolean;
  } {
    const next = this.resolveNextState(signals);
    const changed = next !== this.current;
    this.current = next;
    return { state: next, changed };
  }

  public reset(): void {
    this.current = 'IDLE';
  }

  private resolveNextState(s: PlayerStateSignals): PlayerActionState {
    if (s.isDead) {
      return 'DEATH';
    }
    if (s.isHurt) {
      return 'HURT';
    }
    if (s.isDashing) {
      return 'DASH';
    }
    if (s.isAttacking) {
      return 'ATTACK';
    }
    if (!s.onGround) {
      if (s.isWallSliding && s.velocityY > 0) {
        return 'WALL_SLIDE';
      }
      return s.velocityY < 0 ? 'JUMP' : 'FALL';
    }
    return Math.abs(s.velocityX) > 12 ? 'RUN' : 'IDLE';
  }
}
