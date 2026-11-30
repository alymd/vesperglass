import { describe, expect, it } from 'vitest';
import {
  INITIAL_PLAYER_ABILITIES,
  REQUIRED_AREAS,
  WORLD_GRAPH_ROOMS,
  WORLD_START_ROOM_ID,
  WORLD_START_SPAWN_ID,
} from '../game/world/WorldGraph';
import { validateWorldGraph } from '../game/world/WorldGraphValidator';
import type { WorldGraphRoomNode } from '../types/world';

describe('14-room VESPERGLASS world graph validation', () => {
  it('contains exactly 14 rooms spanning all 4 districts with valid progression', () => {
    expect(WORLD_GRAPH_ROOMS).toHaveLength(14);

    const report = validateWorldGraph(WORLD_GRAPH_ROOMS, {
      startRoomId: WORLD_START_ROOM_ID,
      startSpawnId: WORLD_START_SPAWN_ID,
      initialAbilities: INITIAL_PLAYER_ABILITIES,
      requiredAreas: REQUIRED_AREAS,
    });

    expect(report.errors).toEqual([]);
    expect(report.valid).toBe(true);
    expect(report.reachableRoomIds).toHaveLength(14);
    expect(report.reachableCheckpoints).toHaveLength(4);
    expect(report.acquiredAbilities).toEqual(
      expect.arrayContaining([
        'melee_blade',
        'wall_cling',
        'phase_dash',
        'harmonic_lift',
        'prime_bell_crown',
      ]),
    );
  });

  it('detects impossible ability gates that block progression', () => {
    const brokenRooms: WorldGraphRoomNode[] = WORLD_GRAPH_ROOMS.map((room) => {
      if (room.id === 'cloister_02') {
        return {
          ...room,
          exits: room.exits.map((exit) =>
            exit.targetRoomId === 'cloister_03'
              ? { ...exit, requiredAbilities: ['phase_dash'] }
              : exit,
          ),
        };
      }
      return room;
    });

    const report = validateWorldGraph(brokenRooms, {
      startRoomId: WORLD_START_ROOM_ID,
      startSpawnId: WORLD_START_SPAWN_ID,
      initialAbilities: INITIAL_PLAYER_ABILITIES,
      requiredAreas: REQUIRED_AREAS,
    });

    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.includes('cloister_03'))).toBe(true);
  });

  it('detects softlock rooms with no return path to any checkpoint', () => {
    const brokenRooms: WorldGraphRoomNode[] = WORLD_GRAPH_ROOMS.map((room) => {
      if (room.id === 'belfry_03') {
        return {
          ...room,
          exits: [],
        };
      }
      return room;
    });

    const report = validateWorldGraph(brokenRooms, {
      startRoomId: WORLD_START_ROOM_ID,
      startSpawnId: WORLD_START_SPAWN_ID,
      initialAbilities: INITIAL_PLAYER_ABILITIES,
      requiredAreas: REQUIRED_AREAS,
    });

    expect(report.valid).toBe(false);
    expect(report.errors.some((e) => e.includes('Potential softlock'))).toBe(true);
  });
});
