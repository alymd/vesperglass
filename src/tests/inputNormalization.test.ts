import { describe, expect, it } from 'vitest';
import {
  NormalizedKeyboardState,
  resolveNormalizedCode,
  shouldPreventBrowserDefault,
} from '../game/input/NormalizedKeyboard';

describe('NormalizedKeyboardState (VG-002 / RT-02 / RT-20)', () => {
  it('registers Space and Z even when synthetic browser events omit keyCode', () => {
    const kb = new NormalizedKeyboardState();

    // Synthetic event with key=" " and keyCode=0 (common in browser automation)
    kb.handleKeyDown({ key: ' ', code: '', keyCode: 0 });
    expect(kb.isActionDown('jump')).toBe(true);
    kb.handleKeyUp({ key: ' ', code: '', keyCode: 0 });
    expect(kb.isActionDown('jump')).toBe(false);

    // Standard physical Space & KeyZ events
    kb.handleKeyDown({ code: 'Space', key: ' ' });
    expect(kb.isActionDown('jump')).toBe(true);
    kb.handleKeyUp({ code: 'Space', key: ' ' });
    expect(kb.isActionDown('jump')).toBe(false);

    kb.handleKeyDown({ code: 'KeyZ', key: 'z' });
    expect(kb.isActionDown('jump')).toBe(true);
    kb.handleKeyUp({ code: 'KeyZ', key: 'z' });
    expect(kb.isActionDown('jump')).toBe(false);
  });

  it('prevents browser scroll defaults for Space and Arrow keys', () => {
    expect(shouldPreventBrowserDefault(resolveNormalizedCode({ code: 'Space' }))).toBe(true);
    expect(shouldPreventBrowserDefault(resolveNormalizedCode({ code: 'ArrowRight' }))).toBe(true);
    expect(shouldPreventBrowserDefault(resolveNormalizedCode({ code: 'KeyE' }))).toBe(false);
  });

  it('clears all held keys on focus/blur reset (RT-20)', () => {
    const kb = new NormalizedKeyboardState();
    kb.handleKeyDown({ code: 'ArrowRight' });
    kb.handleKeyDown({ code: 'Space' });
    expect(kb.isActionDown('right')).toBe(true);
    expect(kb.isActionDown('jump')).toBe(true);

    kb.clearAll();
    expect(kb.isActionDown('right')).toBe(false);
    expect(kb.isActionDown('jump')).toBe(false);
    expect(kb.getActiveCodes()).toEqual([]);
  });
});
