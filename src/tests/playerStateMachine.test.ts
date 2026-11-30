import { describe, expect, it } from 'vitest';
import { PlayerStateMachine } from '../game/player/PlayerStateMachine';

const baseSignals = {
  isDead: false,
  isHurt: false,
  isDashing: false,
  isAttacking: false,
  isWallSliding: false,
  onGround: true,
  velocityX: 0,
  velocityY: 0,
};

describe('PlayerStateMachine', () => {
  it('transitions cleanly across idle, run, jump, fall, and wall-slide', () => {
    const fsm = new PlayerStateMachine();
    expect(fsm.state).toBe('IDLE');

    expect(fsm.evaluate({ ...baseSignals, velocityX: 180 })).toEqual({
      state: 'RUN',
      changed: true,
    });
    expect(fsm.evaluate({ ...baseSignals, onGround: false, velocityY: -320 })).toEqual({
      state: 'JUMP',
      changed: true,
    });
    expect(fsm.evaluate({ ...baseSignals, onGround: false, velocityY: 220 })).toEqual({
      state: 'FALL',
      changed: true,
    });
    expect(
      fsm.evaluate({ ...baseSignals, onGround: false, isWallSliding: true, velocityY: 110 }),
    ).toEqual({
      state: 'WALL_SLIDE',
      changed: true,
    });
  });

  it('enforces strict priority: DEATH > HURT > DASH > ATTACK', () => {
    const fsm = new PlayerStateMachine();

    expect(fsm.evaluate({ ...baseSignals, isAttacking: true }).state).toBe('ATTACK');
    expect(fsm.evaluate({ ...baseSignals, isAttacking: true, isDashing: true }).state).toBe('DASH');
    expect(
      fsm.evaluate({ ...baseSignals, isAttacking: true, isDashing: true, isHurt: true }).state,
    ).toBe('HURT');
    expect(
      fsm.evaluate({
        ...baseSignals,
        isAttacking: true,
        isDashing: true,
        isHurt: true,
        isDead: true,
      }).state,
    ).toBe('DEATH');
  });
});
