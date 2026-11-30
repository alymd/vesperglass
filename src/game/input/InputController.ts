import Phaser from 'phaser';
import { virtualInputState } from '../../bridge/VirtualInput';

export interface InputSnapshot {
  readonly moveX: -1 | 0 | 1;
  readonly moveY: -1 | 0 | 1;
  readonly jumpHeld: boolean;
  readonly jumpJustPressed: boolean;
  readonly jumpJustReleased: boolean;
  readonly attackJustPressed: boolean;
  readonly dashJustPressed: boolean;
  readonly interactJustPressed: boolean;
}

interface KeyboardBindingSet {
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
 * Unifies keyboard inputs (Arrow keys + WASD + action keys) with VirtualInputState
 * and provides clean edge detection (justPressed / justReleased).
 */
export class InputController {
  private readonly keys: KeyboardBindingSet | null;
  private prevJump = false;
  private prevAttack = false;
  private prevDash = false;
  private prevInteract = false;

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard;
    if (!kb) {
      this.keys = null;
      return;
    }

    this.keys = {
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      z: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      j: kb.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      k: kb.addKey(Phaser.Input.Keyboard.KeyCodes.K),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
    };
  }

  public sample(): InputSnapshot {
    const k = this.keys;

    const left = Boolean(k?.left.isDown || k?.a.isDown || virtualInputState.left);
    const right = Boolean(k?.right.isDown || k?.d.isDown || virtualInputState.right);
    const up = Boolean(k?.up.isDown || k?.w.isDown || virtualInputState.up);
    const down = Boolean(k?.down.isDown || k?.s.isDown || virtualInputState.down);

    const jumpHeld = Boolean(k?.space.isDown || k?.z.isDown || k?.w.isDown || virtualInputState.jump);
    const attackHeld = Boolean(k?.j.isDown || k?.x.isDown || virtualInputState.attack);
    const dashHeld = Boolean(k?.k.isDown || k?.shift.isDown || virtualInputState.dash);
    const interactHeld = Boolean(k?.e.isDown || virtualInputState.interact);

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
    };

    this.prevJump = jumpHeld;
    this.prevAttack = attackHeld;
    this.prevDash = dashHeld;
    this.prevInteract = interactHeld;

    return snapshot;
  }

  public destroy(): void {
    if (!this.keys) {
      return;
    }
    for (const key of Object.values(this.keys)) {
      key.destroy();
    }
  }
}
