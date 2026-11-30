import Phaser from 'phaser';
import { gameEvents } from '../../../bridge/EventBus';
import { ASSET_KEYS } from '../../assets/AssetManifest';
import { BaseInteractiveObject } from '../../core/contracts';

export interface BrazierActivationCallback {
  (checkpointId: string, label: string, respawnX: number, respawnY: number): void;
}

/**
 * Resonance Brazier checkpoint: restores Virel's health vessels and sets a verified safe respawn point.
 */
export class ResonanceBrazier extends BaseInteractiveObject {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly onActivate: BrazierActivationCallback;
  private readonly label: string;
  private readonly safeRespawnX: number;
  private readonly safeRespawnY: number;
  private isLit = false;

  constructor(
    scene: Phaser.Scene,
    objectId: string,
    label: string,
    x: number,
    floorSurfaceY: number,
    onActivate: BrazierActivationCallback,
  ) {
    super(scene, objectId, 'Press E — Kindle Resonance Brazier', x, floorSurfaceY - 24, 68, 56);
    this.label = label;
    this.onActivate = onActivate;
    // Center player cleanly above solid terrace floor (body bottom = spriteY + 24)
    this.safeRespawnX = x;
    this.safeRespawnY = floorSurfaceY - 26;

    this.glow = scene.add
      .circle(x, floorSurfaceY - 26, 44, 0xf29538, 0.08)
      .setDepth(11)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.sprite = scene.add
      .sprite(x, floorSurfaceY - 24, ASSET_KEYS.BRAZIER_SHEET, 0)
      .setDepth(12);
  }

  public interact(): void {
    this.isLit = true;
    this.sprite.setFrame(1);
    this.onActivate(this.objectId, this.label, this.safeRespawnX, this.safeRespawnY);
    gameEvents.emit('checkpoint:activated', {
      checkpointId: this.objectId,
      label: this.label,
    });
    gameEvents.emit('ui:banner', {
      text: `RESONANCE KINDLED — ${this.label.toUpperCase()}`,
      durationMs: 1800,
    });
  }

  public update(time: number, _delta: number): void {
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.005);
    if (this.isLit) {
      this.glow.setAlpha(0.18 + pulse * 0.12);
      this.glow.setScale(1 + pulse * 0.14);
    } else {
      this.glow.setAlpha(0.04 + pulse * 0.03);
    }
  }

  public override destroy(): void {
    this.sprite.destroy();
    this.glow.destroy();
    super.destroy();
  }
}
