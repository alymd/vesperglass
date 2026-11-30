import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../../config/gameplayConfig';
import { ASSET_KEYS } from '../assets/AssetManifest';

/**
 * Multi-layer atmospheric dark-fantasy backdrop for the Ash-Kiln Undercroft.
 * Renders depth-separated cathedral kiln silhouettes, warm furnace glow, and rising embers.
 */
export class ParallaxBackground {
  private readonly layers: Phaser.GameObjects.GameObject[] = [];
  private readonly farArches: Phaser.GameObjects.Graphics;
  private readonly midPillars: Phaser.GameObjects.Graphics;
  private readonly emberEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene, worldWidth: number, worldHeight: number) {
    const vw = GAMEPLAY_CONFIG.viewport.width;
    const vh = GAMEPLAY_CONFIG.viewport.height;

    // Deep volcanic cavern backdrop (fixed to camera)
    const sky = scene.add
      .rectangle(vw / 2, vh / 2, vw, vh, 0x0e0c14)
      .setScrollFactor(0)
      .setDepth(0);
    this.layers.push(sky);

    // Subtle lower furnace radiance
    const furnaceGlow = scene.add
      .ellipse(vw * 0.5, vh * 0.96, vw * 1.15, vh * 0.58, 0x5c2312, 0.28)
      .setScrollFactor(0)
      .setDepth(1);
    this.layers.push(furnaceGlow);

    // Far layer: silhouetted cathedral foundry arches
    this.farArches = scene.add.graphics().setScrollFactor(0.22, 0.15).setDepth(2);
    this.farArches.fillStyle(0x161420, 0.92);
    for (let x = -120; x < worldWidth + 240; x += 220) {
      this.farArches.fillRect(x, 40, 38, worldHeight);
      this.farArches.fillRect(x - 16, 40, 70, 26);
      this.farArches.fillStyle(0x2a1816, 0.32);
      this.farArches.fillRect(x + 82, 130, 54, 150);
      this.farArches.fillStyle(0x161420, 0.92);
    }
    this.layers.push(this.farArches);

    // Mid layer: foundry chimneys & hanging iron chains
    this.midPillars = scene.add.graphics().setScrollFactor(0.48, 0.35).setDepth(3);
    this.midPillars.fillStyle(0x1c1927, 0.9);
    for (let x = 40; x < worldWidth + 160; x += 310) {
      this.midPillars.fillRect(x, 0, 28, worldHeight);
      this.midPillars.lineStyle(2, 0x2f293c, 0.7);
      this.midPillars.lineBetween(x + 150, 0, x + 150, 240);
      this.midPillars.fillStyle(0x262133, 0.85);
      this.midPillars.fillRect(x + 141, 232, 18, 22);
      this.midPillars.fillStyle(0x1c1927, 0.9);
    }
    this.layers.push(this.midPillars);

    // Rising ash-kiln ember particles
    this.emberEmitter = scene.add.particles(0, 0, ASSET_KEYS.PARTICLE_EMBER, {
      x: { min: 0, max: worldWidth },
      y: worldHeight - 40,
      lifespan: { min: 3200, max: 5800 },
      speedY: { min: -42, max: -16 },
      speedX: { min: -14, max: 14 },
      scale: { start: 0.75, end: 0.1 },
      alpha: { start: 0.72, end: 0 },
      frequency: 140,
      quantity: 1,
    });
    this.emberEmitter.setDepth(5);
    this.layers.push(this.emberEmitter);
  }

  public destroy(): void {
    for (const obj of this.layers) {
      obj.destroy();
    }
    this.layers.length = 0;
  }
}
