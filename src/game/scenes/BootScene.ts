import Phaser from 'phaser';
import { ProceduralAtlasFactory } from '../assets/ProceduralAtlasFactory';
import {
  INITIAL_PLAYER_ABILITIES,
  REQUIRED_AREAS,
  WORLD_GRAPH_ROOMS,
  WORLD_START_ROOM_ID,
  WORLD_START_SPAWN_ID,
} from '../world/WorldGraph';
import { validateWorldGraph } from '../world/WorldGraphValidator';

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  WORLD: 'WorldScene',
} as const;

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: SCENE_KEYS.BOOT });
  }

  public create(): void {
    const validation = validateWorldGraph(WORLD_GRAPH_ROOMS, {
      startRoomId: WORLD_START_ROOM_ID,
      startSpawnId: WORLD_START_SPAWN_ID,
      initialAbilities: INITIAL_PLAYER_ABILITIES,
      requiredAreas: REQUIRED_AREAS,
    });

    if (!validation.valid) {
      throw new Error(`World graph validation failed:\n${validation.errors.join('\n')}`);
    }

    ProceduralAtlasFactory.ensurePlaceholders(this);
    this.scene.start(SCENE_KEYS.WORLD);
  }
}
