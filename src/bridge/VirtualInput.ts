/**
 * Mutable input state shared between mobile touch buttons / test harnesses and Phaser.
 * Mutating this ref directly avoids triggering React re-renders on button hold.
 */
export interface VirtualInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  attack: boolean;
  dash: boolean;
  interact: boolean;
}

export const virtualInputState: VirtualInputState = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  attack: false,
  dash: false,
  interact: false,
};

export function resetVirtualInput(): void {
  virtualInputState.left = false;
  virtualInputState.right = false;
  virtualInputState.up = false;
  virtualInputState.down = false;
  virtualInputState.jump = false;
  virtualInputState.attack = false;
  virtualInputState.dash = false;
  virtualInputState.interact = false;
}
