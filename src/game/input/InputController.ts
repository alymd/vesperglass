import Phaser from 'phaser';
import { resetVirtualInput, virtualInputState } from '../../bridge/VirtualInput';
import {
  NormalizedKeyboardState,
  shouldPreventBrowserDefault,
} from './NormalizedKeyboard';

export interface InputSnapshot {
  readonly moveX: -1 | 0 | 1;
  readonly moveY: -1 | 0 | 1;
  readonly jumpHeld: boolean;
  readonly jumpJustPressed: boolean;
  readonly jumpJustReleased: boolean;
  readonly attackJustPressed: boolean;
  readonly dashJustPressed: boolean;
  readonly interactJustPressed: boolean;
  readonly activeCodes: readonly string[];
}

interface PhaserKeyBindings {
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
  z: Phaser.Input.Keyboard.Key;
  j: Phaser.Input.Keyboard.Key;
  x: Phaser.Input.Keyboard.Key;
  k: Phaser.Input.Keyboard.Key;
  shift: Phaser.Input.Keyboard.Key;
  e: Phaser.Input.Keyboard.Key;
}

/**
 * Unified input controller combining:
 * 1. Window-level normalized KeyboardEvent.code / KeyboardEvent.key capture (VG-002 fix)
 * 2. Phaser KeyboardPlugin bindings
 * 3. Mutable VirtualInputState ref (touch controls & QA test harness)
 *
 * Clears all key state deterministically on window.blur and document.visibilitychange (RT-20).
 */
export class InputController {
  private readonly normalized = new NormalizedKeyboardState();
  private readonly phaserKeys: PhaserKeyBindings | null;
  private readonly keyboardPlugin: Phaser.Input.Keyboard.KeyboardPlugin | null;
  private prevJump = false;
  private prevAttack = false;
  private prevDash = false;
  private prevInteract = false;

  private readonly onWindowKeyDown = (event: KeyboardEvent): void => {
    const code = this.normalized.handleKeyDown(event);
    if (shouldPreventBrowserDefault(code)) {
      event.preventDefault();
    }
  };

  private readonly onWindowKeyUp = (event: KeyboardEvent): void => {
    this.normalized.handleKeyUp(event);
  };

  private readonly onFocusLost = (): void => {
    this.clearAllKeys();
  };

  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearAllKeys();
    }
  };

  constructor(scene: Phaser.Scene) {
    this.keyboardPlugin = scene.input.keyboard ?? null;

    if (this.keyboardPlugin) {
      this.phaserKeys = {
        left: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT, true),
        right: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT, true),
        up: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.UP, true),
        down: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN, true),
        a: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
        d: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.D, false),
        w: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
        s: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
        space: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, true),
        z: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.Z, false),
        j: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.J, false),
        x: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.X, false),
        k: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.K, false),
        shift: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, false),
        e: this.keyboardPlugin.addKey(Phaser.Input.Keyboard.KeyCodes.E, false),
      };
    } else {
      this.phaserKeys = null;
    }

    window.addEventListener('keydown', this.onWindowKeyDown, { passive: false });
    window.addEventListener('keyup', this.onWindowKeyUp);
    window.addEventListener('blur', this.onFocusLost);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  public clearAllKeys(): void {
    this.normalized.clearAll();
    resetVirtualInput();
    this.keyboardPlugin?.resetKeys();
    this.prevJump = false;
    this.prevAttack = false;
    this.prevDash = false;
    this.prevInteract = false;
  }

  public sample(): InputSnapshot {
    const k = this.phaserKeys;

    const left =
      this.normalized.isActionDown('left') ||
      Boolean(k?.left.isDown || k?.a.isDown || virtualInputState.left);
    const right =
      this.normalized.isActionDown('right') ||
      Boolean(k?.right.isDown || k?.d.isDown || virtualInputState.right);
    const up =
      this.normalized.isActionDown('up') ||
      Boolean(k?.up.isDown || k?.w.isDown || virtualInputState.up);
    const down =
      this.normalized.isActionDown('down') ||
      Boolean(k?.down.isDown || k?.s.isDown || virtualInputState.down);

    const jumpHeld =
      this.normalized.isActionDown('jump') ||
      Boolean(k?.space.isDown || k?.z.isDown || k?.w.isDown || virtualInputState.jump);
    const attackHeld =
      this.normalized.isActionDown('attack') ||
      Boolean(k?.j.isDown || k?.x.isDown || virtualInputState.attack);
    const dashHeld =
      this.normalized.isActionDown('dash') ||
      Boolean(k?.k.isDown || k?.shift.isDown || virtualInputState.dash);
    const interactHeld =
      this.normalized.isActionDown('interact') ||
      Boolean(k?.e.isDown || virtualInputState.interact);

    const moveX: -1 | 0 | 1 = left === right ? 0 : right ? 1 : -1;
    const moveY: -1 | 0 | 1 = up === down ? 0 : down ? 1 : -1;

    const snapshot: InputSnapshot = {
      moveX,
      moveY,
      jumpHeld,
      jumpJustPressed: jumpHeld && !this.prevJump,
      jumpJustReleased: !jumpHeld && this.prevJump,
      attackJustPressed: attackHeld && !this.prevAttack,
      dashJustPressed: dashHeld && !this.prevDash,
      interactJustPressed: interactHeld && !this.prevInteract,
      activeCodes: this.normalized.getActiveCodes(),
    };

    this.prevJump = jumpHeld;
    this.prevAttack = attackHeld;
    this.prevDash = dashHeld;
    this.prevInteract = interactHeld;

    return snapshot;
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.onWindowKeyDown);
    window.removeEventListener('keyup', this.onWindowKeyUp);
    window.removeEventListener('blur', this.onFocusLost);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);

    this.clearAllKeys();
    if (this.phaserKeys) {
      for (const key of Object.values(this.phaserKeys)) {
        key.destroy();
      }
    }
  }
}
