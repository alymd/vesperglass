import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../config/gameplayConfig';
import { BootScene } from './scenes/BootScene';
import { WorldScene } from './scenes/WorldScene';

export function createPhaserConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAMEPLAY_CONFIG.viewport.width,
    height: GAMEPLAY_CONFIG.viewport.height,
    backgroundColor: GAMEPLAY_CONFIG.viewport.backgroundColor,
    pixelArt: false,
    antialias: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAMEPLAY_CONFIG.viewport.width,
      height: GAMEPLAY_CONFIG.viewport.height,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: GAMEPLAY_CONFIG.world.gravityY },
        debug: false,
      },
    },
    scene: [BootScene, WorldScene],
  };
}
