import type { AbilityId } from '../../types/game';
import type { AreaId, WorldGraphRoomNode } from '../../types/world';

export const WORLD_START_ROOM_ID = 'ash_kiln_01';
export const WORLD_START_SPAWN_ID = 'start';
export const INITIAL_PLAYER_ABILITIES: readonly AbilityId[] = ['melee_blade', 'wall_cling'];
export const REQUIRED_AREAS: readonly AreaId[] = [
  'ash_kiln',
  'sunken_cloister',
  'weeping_cistern',
  'fractured_belfry',
];

/**
 * Authoritative 14-room interconnected Metroidvania world graph across all 4 areas.
 * Validated automatically by WorldGraphValidator and Vitest to guarantee:
 * - Zero broken exits or missing spawn IDs
 * - Zero impossible ability gates
 * - Every room and every checkpoint is reachable and escape-safe (no softlocks)
 */
export const WORLD_GRAPH_ROOMS: readonly WorldGraphRoomNode[] = [
  // === AREA 1: ASH-KILN UNDERCROFT (4 rooms) ===
  {
    id: 'ash_kiln_01',
    name: 'Slag Pit Vestibule',
    areaId: 'ash_kiln',
    areaName: 'Ash-Kiln Undercroft',
    mapX: 2,
    mapY: 3,
    spawnIds: ['start', 'from_kiln_02', 'from_kiln_03', 'from_belfry_lift'],
    checkpointId: 'brazier_ash_vestibule',
    exits: [
      {
        id: 'kiln01_east',
        direction: 'east',
        targetRoomId: 'ash_kiln_02',
        targetSpawnId: 'from_kiln_01',
        requiredAbilities: [],
      },
      {
        id: 'kiln01_west',
        direction: 'west',
        targetRoomId: 'ash_kiln_03',
        targetSpawnId: 'from_kiln_01',
        requiredAbilities: [],
      },
      {
        id: 'kiln01_up_lift',
        direction: 'up',
        targetRoomId: 'belfry_02',
        targetSpawnId: 'from_kiln_lift',
        requiredAbilities: ['phase_dash', 'harmonic_lift'],
        isShortcut: true,
      },
    ],
  },
  {
    id: 'ash_kiln_02',
    name: 'Smelting Gallery',
    areaId: 'ash_kiln',
    areaName: 'Ash-Kiln Undercroft',
    mapX: 3,
    mapY: 3,
    spawnIds: ['from_kiln_01', 'from_cloister_01', 'from_kiln_04'],
    exits: [
      {
        id: 'kiln02_west',
        direction: 'west',
        targetRoomId: 'ash_kiln_01',
        targetSpawnId: 'from_kiln_02',
        requiredAbilities: [],
      },
      {
        id: 'kiln02_east',
        direction: 'east',
        targetRoomId: 'cloister_01',
        targetSpawnId: 'from_kiln_02',
        requiredAbilities: [],
      },
      {
        id: 'kiln02_down_secret',
        direction: 'down',
        targetRoomId: 'ash_kiln_04',
        targetSpawnId: 'from_kiln_02',
        requiredAbilities: ['phase_dash'],
      },
    ],
  },
  {
    id: 'ash_kiln_03',
    name: 'Bellows Shaft',
    areaId: 'ash_kiln',
    areaName: 'Ash-Kiln Undercroft',
    mapX: 1,
    mapY: 3,
    spawnIds: ['from_kiln_01', 'from_cistern_01'],
    exits: [
      {
        id: 'kiln03_east',
        direction: 'east',
        targetRoomId: 'ash_kiln_01',
        targetSpawnId: 'from_kiln_03',
        requiredAbilities: [],
      },
      {
        id: 'kiln03_up',
        direction: 'up',
        targetRoomId: 'cistern_01',
        targetSpawnId: 'from_kiln_03',
        requiredAbilities: ['phase_dash'],
      },
    ],
  },
  {
    id: 'ash_kiln_04',
    name: 'Vitreous Reliquary',
    areaId: 'ash_kiln',
    areaName: 'Ash-Kiln Undercroft',
    mapX: 3,
    mapY: 4,
    spawnIds: ['from_kiln_02', 'from_cloister_04'],
    exits: [
      {
        id: 'kiln04_up',
        direction: 'up',
        targetRoomId: 'ash_kiln_02',
        targetSpawnId: 'from_kiln_04',
        requiredAbilities: [],
      },
      {
        id: 'kiln04_east',
        direction: 'east',
        targetRoomId: 'cloister_04',
        targetSpawnId: 'from_kiln_04',
        requiredAbilities: ['phase_dash'],
        isShortcut: true,
      },
    ],
  },

  // === AREA 2: SUNKEN CLOISTER (4 rooms) ===
  {
    id: 'cloister_01',
    name: 'Verdigris Nave',
    areaId: 'sunken_cloister',
    areaName: 'Sunken Cloister',
    mapX: 4,
    mapY: 3,
    spawnIds: ['from_kiln_02', 'from_cloister_02'],
    checkpointId: 'brazier_cloister_nave',
    exits: [
      {
        id: 'cloister01_west',
        direction: 'west',
        targetRoomId: 'ash_kiln_02',
        targetSpawnId: 'from_cloister_01',
        requiredAbilities: [],
      },
      {
        id: 'cloister01_east',
        direction: 'east',
        targetRoomId: 'cloister_02',
        targetSpawnId: 'from_cloister_01',
        requiredAbilities: [],
      },
    ],
  },
  {
    id: 'cloister_02',
    name: 'Censer Cloister',
    areaId: 'sunken_cloister',
    areaName: 'Sunken Cloister',
    mapX: 5,
    mapY: 3,
    spawnIds: ['from_cloister_01', 'from_cloister_03', 'from_cloister_04'],
    exits: [
      {
        id: 'cloister02_west',
        direction: 'west',
        targetRoomId: 'cloister_01',
        targetSpawnId: 'from_cloister_02',
        requiredAbilities: [],
      },
      {
        id: 'cloister02_east',
        direction: 'east',
        targetRoomId: 'cloister_03',
        targetSpawnId: 'from_cloister_02',
        requiredAbilities: [],
      },
      {
        id: 'cloister02_south',
        direction: 'south',
        targetRoomId: 'cloister_04',
        targetSpawnId: 'from_cloister_02',
        requiredAbilities: ['phase_dash'],
      },
    ],
  },
  {
    id: 'cloister_03',
    name: 'Bell-Foundry Crypt',
    areaId: 'sunken_cloister',
    areaName: 'Sunken Cloister',
    mapX: 6,
    mapY: 3,
    spawnIds: ['from_cloister_02'],
    bossId: 'cast_iron_cantor',
    grantsAbility: 'phase_dash',
    exits: [
      {
        id: 'cloister03_west',
        direction: 'west',
        targetRoomId: 'cloister_02',
        targetSpawnId: 'from_cloister_03',
        requiredAbilities: [],
      },
    ],
  },
  {
    id: 'cloister_04',
    name: 'Sluice Undercroft',
    areaId: 'sunken_cloister',
    areaName: 'Sunken Cloister',
    mapX: 4,
    mapY: 4,
    spawnIds: ['from_cloister_02', 'from_kiln_04', 'from_cistern_02'],
    exits: [
      {
        id: 'cloister04_north',
        direction: 'north',
        targetRoomId: 'cloister_02',
        targetSpawnId: 'from_cloister_04',
        requiredAbilities: [],
      },
      {
        id: 'cloister04_west',
        direction: 'west',
        targetRoomId: 'ash_kiln_04',
        targetSpawnId: 'from_cloister_04',
        requiredAbilities: ['phase_dash'],
        isShortcut: true,
      },
      {
        id: 'cloister04_up',
        direction: 'up',
        targetRoomId: 'cistern_02',
        targetSpawnId: 'from_cloister_04',
        requiredAbilities: ['phase_dash'],
        isShortcut: true,
      },
    ],
  },

  // === AREA 3: WEEPING CISTERN (3 rooms) ===
  {
    id: 'cistern_01',
    name: 'Aqueduct Spillway',
    areaId: 'weeping_cistern',
    areaName: 'Weeping Cistern',
    mapX: 1,
    mapY: 2,
    spawnIds: ['from_kiln_03', 'from_cistern_02'],
    checkpointId: 'brazier_cistern_spillway',
    exits: [
      {
        id: 'cistern01_down',
        direction: 'down',
        targetRoomId: 'ash_kiln_03',
        targetSpawnId: 'from_cistern_01',
        requiredAbilities: [],
      },
      {
        id: 'cistern01_east',
        direction: 'east',
        targetRoomId: 'cistern_02',
        targetSpawnId: 'from_cistern_01',
        requiredAbilities: [],
      },
    ],
  },
  {
    id: 'cistern_02',
    name: 'Bioluminescent Basin',
    areaId: 'weeping_cistern',
    areaName: 'Weeping Cistern',
    mapX: 2,
    mapY: 2,
    spawnIds: ['from_cistern_01', 'from_cloister_04', 'from_cistern_03', 'from_belfry_01'],
    exits: [
      {
        id: 'cistern02_west',
        direction: 'west',
        targetRoomId: 'cistern_01',
        targetSpawnId: 'from_cistern_02',
        requiredAbilities: [],
      },
      {
        id: 'cistern02_down',
        direction: 'down',
        targetRoomId: 'cloister_04',
        targetSpawnId: 'from_cistern_02',
        requiredAbilities: [],
        isShortcut: true,
      },
      {
        id: 'cistern02_west_shrine',
        direction: 'north',
        targetRoomId: 'cistern_03',
        targetSpawnId: 'from_cistern_02',
        requiredAbilities: ['phase_dash'],
      },
      {
        id: 'cistern02_up',
        direction: 'up',
        targetRoomId: 'belfry_01',
        targetSpawnId: 'from_cistern_02',
        requiredAbilities: ['phase_dash', 'harmonic_lift'],
      },
    ],
  },
  {
    id: 'cistern_03',
    name: 'Resonance Wellspring',
    areaId: 'weeping_cistern',
    areaName: 'Weeping Cistern',
    mapX: 0,
    mapY: 2,
    spawnIds: ['from_cistern_02'],
    grantsAbility: 'harmonic_lift',
    exits: [
      {
        id: 'cistern03_east',
        direction: 'east',
        targetRoomId: 'cistern_02',
        targetSpawnId: 'from_cistern_03',
        requiredAbilities: [],
      },
    ],
  },

  // === AREA 4: FRACTURED BELFRY (3 rooms) ===
  {
    id: 'belfry_01',
    name: 'Gilded Ascent',
    areaId: 'fractured_belfry',
    areaName: 'Fractured Belfry',
    mapX: 2,
    mapY: 1,
    spawnIds: ['from_cistern_02', 'from_belfry_02'],
    checkpointId: 'brazier_belfry_ascent',
    exits: [
      {
        id: 'belfry01_down',
        direction: 'down',
        targetRoomId: 'cistern_02',
        targetSpawnId: 'from_belfry_01',
        requiredAbilities: [],
      },
      {
        id: 'belfry01_east',
        direction: 'east',
        targetRoomId: 'belfry_02',
        targetSpawnId: 'from_belfry_01',
        requiredAbilities: ['harmonic_lift'],
      },
    ],
  },
  {
    id: 'belfry_02',
    name: 'Rose-Window Liftway',
    areaId: 'fractured_belfry',
    areaName: 'Fractured Belfry',
    mapX: 3,
    mapY: 1,
    spawnIds: ['from_belfry_01', 'from_belfry_03', 'from_kiln_lift'],
    exits: [
      {
        id: 'belfry02_west',
        direction: 'west',
        targetRoomId: 'belfry_01',
        targetSpawnId: 'from_belfry_02',
        requiredAbilities: [],
      },
      {
        id: 'belfry02_down_lift',
        direction: 'down',
        targetRoomId: 'ash_kiln_01',
        targetSpawnId: 'from_belfry_lift',
        requiredAbilities: [],
        isShortcut: true,
      },
      {
        id: 'belfry02_up',
        direction: 'up',
        targetRoomId: 'belfry_03',
        targetSpawnId: 'from_belfry_02',
        requiredAbilities: ['phase_dash', 'harmonic_lift'],
      },
    ],
  },
  {
    id: 'belfry_03',
    name: 'Sanctum of the Prime Bell',
    areaId: 'fractured_belfry',
    areaName: 'Fractured Belfry',
    mapX: 3,
    mapY: 0,
    spawnIds: ['from_belfry_02'],
    bossId: 'arch_cantor',
    grantsAbility: 'prime_bell_crown',
    exits: [
      {
        id: 'belfry03_down',
        direction: 'down',
        targetRoomId: 'belfry_02',
        targetSpawnId: 'from_belfry_03',
        requiredAbilities: [],
      },
    ],
  },
];
