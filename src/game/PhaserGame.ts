import Phaser from 'phaser';
import { resetVirtualInput } from '../bridge/VirtualInput';
import { createPhaserConfig } from './config';

/**
 * Owns the Phaser.Game instance lifecycle with StrictMode-safe mount/unmount/remount cleanup
 * and automatic focus acquisition on click.
 */
export class PhaserGameController {
  private game: Phaser.Game | null = null;
  private readonly parent: HTMLElement;

  private readonly onWindowBlur = (): void => {
    resetVirtualInput();
  };

  private readonly onHostPointerDown = (): void => {
    this.parent.focus();
  };

  constructor(parent: HTMLElement) {
    this.parent = parent;
    this.parent.replaceChildren();
    this.parent.tabIndex = 0;
    this.game = new Phaser.Game(createPhaserConfig(this.parent));
    this.parent.addEventListener('pointerdown', this.onHostPointerDown);
    window.addEventListener('blur', this.onWindowBlur);
    this.parent.focus();
  }

  public destroy(): void {
    this.parent.removeEventListener('pointerdown', this.onHostPointerDown);
    window.removeEventListener('blur', this.onWindowBlur);
    resetVirtualInput();

    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
    this.parent.replaceChildren();
  }
}
