import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../../../config/gameplayConfig';
import { BaseHazard } from '../../core/contracts';

/**
 * Glowing molten silica/slag pool in the Ash-Kiln Undercroft.
 * Deals environmental damage and triggers brief safe-ledge recovery.
 */
export class MoltenSlagHazard extends BaseHazard {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private readonly bounds: Phaser.Geom.Rectangle;

  constructor(
    scene: Phaser.Scene,
    hazardId: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    super(scene, hazardId, x, y, width, height, GAMEPLAY_CONFIG.hazards.moltenSlagDamage);
    this.bounds = new Phaser.Geom.Rectangle(x, y, width, height);
    this.graphics = scene.add.graphics().setDepth(14);
    this.redraw(0);
  }

  public update(time: number, _delta: number): void {
    this.redraw(time);
  }

  private redraw(time: number): void {
    const g = this.graphics;
    const { x, y, width, height } = this.bounds;
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.0045);

    g.clear();
    // Deep molten base
    g.fillStyle(0x7d2310, 0.96);
    g.fillRect(x, y + 4, width, height - 4);

    // Radiant crust glow
    g.fillStyle(0xdc5e1c, 0.78 + pulse * 0.16);
    g.fillRect(x, y + 2, width, 9);

    // Bright simmering surface ripple
    g.fillStyle(0xffbe5c, 0.75 + pulse * 0.2);
    for (let sx = x + 6; sx < x + width - 10; sx += 24) {
      const waveY = y + 3 + Math.sin(time * 0.006 + sx * 0.08) * 1.6;
      g.fillRect(sx, waveY, 14, 2.5);
    }
  }

  public override destroy(): void {
    this.graphics.destroy();
    super.destroy();
  }
}
