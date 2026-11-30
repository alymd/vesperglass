import Phaser from 'phaser';
import { resetVirtualInput } from '../bridge/VirtualInput';
import { createPhaserConfig } from './config';

/**
 * Owns the Phaser.Game instance lifecycle with StrictMode-safe mount/unmount/remount cleanup.
 */
export class PhaserGameController {
  private game: Phaser.Game | null = null;
  private readonly parent: HTMLElement;
  private readonly onWindowBlur = (): void => {
    resetVirtualInput();
  };

  constructor(parent: HTMLElement) {
    this.parent = parent;
    // Clear any leftover canvas nodes prior to mount
    this.parent.replaceChildren();
    this.game = new Phaser.Game(createPhaserConfig(this.parent));
    window.addEventListener('blur', this.onWindowBlur);
  }

  public destroy(): void {
    window.removeEventListener('blur', this.onWindowBlur);
    resetVirtualInput();

    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
    this.parent.replaceChildren();
  }
}
