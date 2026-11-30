import type { AbilityId } from './game';

export type AreaId =
  | 'ash_kiln'
  | 'sunken_cloister'
  | 'weeping_cistern'
  | 'fractured_belfry';

export type ExitDirection = 'north' | 'south' | 'east' | 'west' | 'up' | 'down';

export interface RoomExitNode {
  readonly id: string;
  readonly direction: ExitDirection;
  readonly targetRoomId: string;
  readonly targetSpawnId: string;
  readonly requiredAbilities: readonly AbilityId[];
  readonly isShortcut?: boolean;
}

export interface WorldGraphRoomNode {
  readonly id: string;
  readonly name: string;
  readonly areaId: AreaId;
  readonly areaName: string;
  readonly mapX: number;
  readonly mapY: number;
  readonly spawnIds: readonly string[];
  readonly exits: readonly RoomExitNode[];
  readonly checkpointId?: string;
  readonly grantsAbility?: AbilityId;
  readonly bossId?: string;
}

export interface SpawnPoint {
  readonly id: string;
  readonly tileX: number;
  readonly tileY: number;
}

export interface HazardPlacement {
  readonly id: string;
  readonly kind: 'molten_slag';
  readonly tileX: number;
  readonly tileY: number;
  readonly widthTiles: number;
  readonly heightTiles: number;
}

export interface InteractivePlacement {
  readonly id: string;
  readonly kind: 'resonance_brazier';
  readonly label: string;
  readonly tileX: number;
  readonly tileY: number;
}

export interface PlayableRoomDefinition {
  readonly id: string;
  readonly name: string;
  readonly areaId: AreaId;
  readonly areaName: string;
  readonly widthTiles: number;
  readonly heightTiles: number;
  /**
   * Tile index legend (-1 = empty air):
   * 0 = Obsidian Ash-Brick (solid)
   * 1 = Ash-Kiln Floor Slab with top bevel (solid)
   * 2 = Kiln-Trimmed Pillar / Wall Brick (solid)
   * 3 = Vitreous Glass Shelf (solid)
   */
  readonly tileGrid: readonly (readonly number[])[];
  readonly solidTileIndices: readonly number[];
  readonly spawns: readonly SpawnPoint[];
  readonly hazards: readonly HazardPlacement[];
  readonly interactives: readonly InteractivePlacement[];
}
