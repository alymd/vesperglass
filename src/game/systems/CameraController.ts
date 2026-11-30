import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../../config/gameplayConfig';
import type { Player } from '../player/Player';

/**
 * Smooth Metroidvania camera with directional look-ahead, deadzone, and room clamping.
 */
export class CameraController {
  private readonly camera: Phaser.Cameras.Scene2D.Camera;
  private currentLookAheadX = 0;

  constructor(
    scene: Phaser.Scene,
    target: Player,
    worldWidth: number,
    worldHeight: number,
  ) {
    const cfg = GAMEPLAY_CONFIG.camera;
    this.camera = scene.cameras.main;
    this.camera.setBounds(0, 0, worldWidth, worldHeight);
    this.camera.startFollow(target, true, cfg.followLerpX, cfg.followLerpY);
    this.camera.setDeadzone(cfg.deadzoneWidth, cfg.deadzoneHeight);
    this.camera.setRoundPixels(true);
  }

  public update(player: Player): void {
    const cfg = GAMEPLAY_CONFIG.camera;
    const desiredOffset = player.facing * cfg.lookAheadX;
    this.currentLookAheadX = Phaser.Math.Linear(
      this.currentLookAheadX,
      desiredOffset,
      cfg.lookAheadSmoothing,
    );
    this.camera.setFollowOffset(-this.currentLookAheadX, 18);
  }
}
