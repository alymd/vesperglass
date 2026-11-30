/**
 * Pure, DOM-testable keyboard state normalizer (VG-002 / VG-005 / RT-20).
 *
 * Why this exists:
 * Phaser's KeyCodes rely on deprecated KeyboardEvent.keyCode, which can be 0 or
 * inconsistent across browser layouts and automated Playwright/Puppeteer synthetic
 * key dispatches. Normalizing on KeyboardEvent.code with KeyboardEvent.key fallback
 * guarantees Space, Z, W, Arrows, WASD, J/X, K/Shift, and E register identically
 * across physical keyboards and trusted/synthetic browser events.
 */
export type LogicalControlAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'attack'
  | 'dash'
  | 'interact';

export interface KeyLikeEvent {
  readonly code?: string;
  readonly key?: string;
  readonly keyCode?: number;
}

const CODE_TO_ACTIONS: Readonly<Record<string, readonly LogicalControlAction[]>> = {
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  ArrowUp: ['up'],
  KeyW: ['up', 'jump'],
  ArrowDown: ['down'],
  KeyS: ['down'],
  Space: ['jump'],
  KeyZ: ['jump'],
  KeyJ: ['attack'],
  KeyX: ['attack'],
  KeyK: ['dash'],
  ShiftLeft: ['dash'],
  ShiftRight: ['dash'],
  KeyE: ['interact'],
};

const KEY_FALLBACK_TO_CODE: Readonly<Record<string, string>> = {
  arrowleft: 'ArrowLeft',
  a: 'KeyA',
  arrowright: 'ArrowRight',
  d: 'KeyD',
  arrowup: 'ArrowUp',
  w: 'KeyW',
  arrowdown: 'ArrowDown',
  s: 'KeyS',
  ' ': 'Space',
  space: 'Space',
  spacebar: 'Space',
  z: 'KeyZ',
  j: 'KeyJ',
  x: 'KeyX',
  k: 'KeyK',
  shift: 'ShiftLeft',
  e: 'KeyE',
};

const KEYCODE_FALLBACK_TO_CODE: Readonly<Record<number, string>> = {
  32: 'Space',
  37: 'ArrowLeft',
  38: 'ArrowUp',
  39: 'ArrowRight',
  40: 'ArrowDown',
  65: 'KeyA',
  68: 'KeyD',
  69: 'KeyE',
  74: 'KeyJ',
  75: 'KeyK',
  83: 'KeyS',
  87: 'KeyW',
  88: 'KeyX',
  90: 'KeyZ',
  16: 'ShiftLeft',
};

const PREVENT_DEFAULT_CODES = new Set<string>([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

export function resolveNormalizedCode(event: KeyLikeEvent): string | null {
  if (event.code && event.code in CODE_TO_ACTIONS) {
    return event.code;
  }
  if (typeof event.key === 'string') {
    const lower = event.key.toLowerCase();
    const mapped = KEY_FALLBACK_TO_CODE[lower];
    if (mapped) {
      return mapped;
    }
  }
  if (typeof event.keyCode === 'number' && event.keyCode in KEYCODE_FALLBACK_TO_CODE) {
    return KEYCODE_FALLBACK_TO_CODE[event.keyCode] ?? null;
  }
  return null;
}

export function shouldPreventBrowserDefault(code: string | null): boolean {
  return code !== null && PREVENT_DEFAULT_CODES.has(code);
}

export class NormalizedKeyboardState {
  private readonly pressedCodes = new Set<string>();

  public handleKeyDown(event: KeyLikeEvent): string | null {
    const code = resolveNormalizedCode(event);
    if (code) {
      this.pressedCodes.add(code);
    }
    return code;
  }

  public handleKeyUp(event: KeyLikeEvent): string | null {
    const code = resolveNormalizedCode(event);
    if (code) {
      this.pressedCodes.delete(code);
    }
    return code;
  }

  public clearAll(): void {
    this.pressedCodes.clear();
  }

  public isActionDown(action: LogicalControlAction): boolean {
    for (const code of this.pressedCodes) {
      const actions = CODE_TO_ACTIONS[code];
      if (actions && actions.includes(action)) {
        return true;
      }
    }
    return false;
  }

  public getActiveCodes(): string[] {
    return Array.from(this.pressedCodes).sort();
  }
}
