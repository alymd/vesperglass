import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../../config/gameplayConfig';
import { gameEvents } from '../../bridge/EventBus';
import type { AbilityId, DevTelemetrySnapshot } from '../../types/game';
import type { IHazard, IInteractiveObject } from '../core/contracts';
import { ASSET_KEYS } from '../assets/AssetManifest';
import { InputController } from '../input/InputController';
import { Player } from '../player/Player';
import { CameraController } from '../systems/CameraController';
import { ParallaxBackground } from '../world/ParallaxBackground';
import { MoltenSlagHazard } from '../world/objects/MoltenSlagHazard';
import { ResonanceBrazier } from '../world/objects/ResonanceBrazier';
import { ASH_KILN_VESTIBULE_ROOM } from '../world/rooms/ashKilnVestibule';
import { SCENE_KEYS } from './BootScene';

export interface VesperglassDebugAPI {
  resetToStart: () => void;
  getTelemetry: () => DevTelemetrySnapshot | null;
  unlockAbility: (id: AbilityId) => void;
  setPosition: (x: number, y: number) => void;
}

declare global {
  interface Window {
    __VESPERGLASS_DEBUG__?: VesperglassDebugAPI;
  }
}

export function isDebugHarnessEnabled(): boolean {
  return import.meta.env.DEV || window.location.search.includes('debug=1');
}

export class WorldScene extends Phaser.Scene {
  private inputController: InputController | null = null;
  private player: Player | null = null;
  private cameraController: CameraController | null = null;
  private parallax: ParallaxBackground | null = null;
  private hazards: IHazard[] = [];
  private interactives: IInteractiveObject[] = [];
  private activePromptObjectId: string | null = null;
  private startSpawnX = 0;
  private startSpawnY = 0;
  private lastTelemetry: DevTelemetrySnapshot | null = null;
  private telemetryTickMs = 0;
  private unsubReset: (() => void) | null = null;

  constructor() {
    super({ key: SCENE_KEYS.WORLD });
  }

  public create(): void {
    const room = ASH_KILN_VESTIBULE_ROOM;
    const tileSize = GAMEPLAY_CONFIG.world.tileSize;
    const worldWidth = room.widthTiles * tileSize;
    const worldHeight = room.heightTiles * tileSize;

    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.parallax = new ParallaxBackground(this, worldWidth, worldHeight);

    const mutableGrid = room.tileGrid.map((row) => [...row]);
    const map = this.make.tilemap({
      data: mutableGrid,
      tileWidth: tileSize,
      tileHeight: tileSize,
    });
    const tileset = map.addTilesetImage(
      ASSET_KEYS.TILES_ASH_KILN,
      ASSET_KEYS.TILES_ASH_KILN,
      tileSize,
      tileSize,
      0,
      0,
    );
    if (!tileset) {
      throw new Error('Failed to bind Ash-Kiln tileset to Phaser tilemap.');
    }
    const solidLayer = map.createLayer(0, tileset, 0, 0);
    if (!solidLayer) {
      throw new Error('Failed to create solid collision layer.');
    }
    solidLayer.setCollision([...room.solidTileIndices]);
    solidLayer.setDepth(10);

    const startSpawn = room.spawns.find((s) => s.id === 'start') ?? room.spawns[0];
    this.startSpawnX = (startSpawn?.tileX ?? 4) * tileSize + tileSize / 2;
    this.startSpawnY = (startSpawn?.tileY ?? 16) * tileSize + 6;

    this.inputController = new InputController(this);
    this.player = new Player(this, this.startSpawnX, this.startSpawnY);
    this.physics.add.collider(this.player, solidLayer);

    this.hazards = room.hazards.map((h) => {
      const hazard = new MoltenSlagHazard(
        this,
        h.id,
        h.tileX * tileSize,
        h.tileY * tileSize,
        h.widthTiles * tileSize,
        h.heightTiles * tileSize,
      );
      if (this.player) {
        this.physics.add.overlap(this.player, hazard.zone, () => {
          this.player?.takeDamage(hazard.getDamagePacket());
        });
      }
      return hazard;
    });

    this.interactives = room.interactives.map((obj) => {
      return new ResonanceBrazier(
        this,
        obj.id,
        obj.label,
        obj.tileX * tileSize + tileSize / 2,
        obj.tileY * tileSize,
        (_checkpointId, _label, respawnX, respawnY) => {
          this.player?.setRespawnPoint(respawnX, respawnY);
          this.player?.healFull();
        },
      );
    });

    this.cameraController = new CameraController(this, this.player, worldWidth, worldHeight);

    if (isDebugHarnessEnabled()) {
      this.unsubReset = gameEvents.on('dev:resetToStart', () => {
        this.resetPlayerToStart();
      });

      window.__VESPERGLASS_DEBUG__ = {
        resetToStart: () => this.resetPlayerToStart(),
        getTelemetry: () => this.lastTelemetry,
        unlockAbility: (id: AbilityId) => {
          this.player?.unlockAbility(id);
        },
        setPosition: (x: number, y: number) => {
          this.player?.setPosition(x, y);
          this.player?.arcadeBody.setVelocity(0, 0);
        },
      };
    }

    gameEvents.emit('room:entered', {
      roomId: room.id,
      roomName: room.name,
      areaId: room.areaId,
      areaName: room.areaName,
    });
    gameEvents.emit('engine:ready', { roomId: room.id });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.handleShutdown, this);
  }

  public override update(time: number, delta: number): void {
    if (!this.player || !this.inputController) {
      return;
    }

    const input = this.inputController.sample();
    this.player.updatePlayer(time, delta, input);
    this.cameraController?.update(this.player);

    for (const hazard of this.hazards) {
      hazard.update(time, delta);
    }

    let nearestInteractive: IInteractiveObject | null = null;
    for (const obj of this.interactives) {
      obj.update(time, delta);
      if (obj.canInteract() && this.physics.overlap(this.player, obj.zone)) {
        nearestInteractive = obj;
      }
    }

    if (nearestInteractive) {
      if (this.activePromptObjectId !== nearestInteractive.objectId) {
        this.activePromptObjectId = nearestInteractive.objectId;
        gameEvents.emit('ui:prompt', {
          visible: true,
          text: nearestInteractive.promptText,
        });
      }
      if (input.interactJustPressed) {
        nearestInteractive.interact();
      }
    } else if (this.activePromptObjectId !== null) {
      this.activePromptObjectId = null;
      gameEvents.emit('ui:prompt', { visible: false, text: '' });
    }

    if (isDebugHarnessEnabled()) {
      const snapshot = this.player.getTelemetrySnapshot(input);
      this.lastTelemetry = snapshot;
      this.telemetryTickMs += delta;
      // Publish immediately on jump edge transitions or throttled (~15 Hz) to avoid React churn
      if (input.jumpJustPressed || input.jumpJustReleased || this.telemetryTickMs >= 66) {
        this.telemetryTickMs = 0;
        gameEvents.emit('dev:telemetry', snapshot);
      }
    }
  }

  private resetPlayerToStart(): void {
    this.inputController?.clearAllKeys();
    this.player?.resetToPosition(this.startSpawnX, this.startSpawnY);
    gameEvents.emit('ui:banner', {
      text: 'DEV HARNESS — RESET TO ROOM START',
      durationMs: 900,
    });
  }

  private handleShutdown(): void {
    this.activePromptObjectId = null;
    gameEvents.emit('ui:prompt', { visible: false, text: '' });

    this.unsubReset?.();
    this.unsubReset = null;
    if (window.__VESPERGLASS_DEBUG__) {
      delete window.__VESPERGLASS_DEBUG__;
    }

    this.inputController?.destroy();
    this.inputController = null;

    for (const hazard of this.hazards) {
      hazard.destroy();
    }
    this.hazards = [];

    for (const obj of this.interactives) {
      obj.destroy();
    }
    this.interactives = [];

    this.parallax?.destroy();
    this.parallax = null;

    this.player?.destroy();
    this.player = null;
    this.cameraController = null;
    this.lastTelemetry = null;
  }
}
