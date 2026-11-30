import type { AbilityId } from '../../types/game';
import type { AreaId, WorldGraphRoomNode } from '../../types/world';

export interface WorldValidationReport {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly reachableRoomIds: readonly string[];
  readonly acquiredAbilities: readonly AbilityId[];
  readonly reachableCheckpoints: readonly string[];
}

export interface ValidationOptions {
  readonly startRoomId: string;
  readonly startSpawnId: string;
  readonly initialAbilities: readonly AbilityId[];
  readonly requiredAreas: readonly AreaId[];
}

/**
 * Automated progression and structural validator for the world room graph.
 * Executes:
 * 1. Structural integrity checks (unique IDs, valid target rooms & target spawns).
 * 2. Progressive Metroidvania reachability simulation (fixed-point BFS unlocking abilities).
 * 3. Area & checkpoint coverage checks.
 * 4. Anti-softlock verification (every reachable room can navigate back to a checkpoint).
 */
export function validateWorldGraph(
  rooms: readonly WorldGraphRoomNode[],
  options: ValidationOptions,
): WorldValidationReport {
  const errors: string[] = [];
  const roomMap = new Map<string, WorldGraphRoomNode>();

  for (const room of rooms) {
    if (roomMap.has(room.id)) {
      errors.push(`Duplicate room ID detected: "${room.id}".`);
    } else {
      roomMap.set(room.id, room);
    }
  }

  const startRoom = roomMap.get(options.startRoomId);
  if (!startRoom) {
    errors.push(`Start room "${options.startRoomId}" does not exist.`);
  } else if (!startRoom.spawnIds.includes(options.startSpawnId)) {
    errors.push(
      `Start room "${options.startRoomId}" is missing start spawn "${options.startSpawnId}".`,
    );
  }

  // Validate exit references & spawn IDs
  for (const room of rooms) {
    const exitIds = new Set<string>();
    for (const exit of room.exits) {
      if (exitIds.has(exit.id)) {
        errors.push(`Room "${room.id}" contains duplicate exit ID "${exit.id}".`);
      }
      exitIds.add(exit.id);

      const target = roomMap.get(exit.targetRoomId);
      if (!target) {
        errors.push(
          `Exit "${exit.id}" in "${room.id}" targets nonexistent room "${exit.targetRoomId}".`,
        );
        continue;
      }
      if (!target.spawnIds.includes(exit.targetSpawnId)) {
        errors.push(
          `Exit "${exit.id}" in "${room.id}" targets missing spawn "${exit.targetSpawnId}" in "${target.id}".`,
        );
      }
    }
  }

  // Fixed-point progressive BFS simulating player ability acquisition
  const acquired = new Set<AbilityId>(options.initialAbilities);
  let reachable = new Set<string>();

  if (startRoom) {
    let progressed = true;
    while (progressed) {
      progressed = false;
      reachable = bfsReachable(startRoom.id, roomMap, acquired);

      for (const roomId of reachable) {
        const node = roomMap.get(roomId);
        if (node?.grantsAbility && !acquired.has(node.grantsAbility)) {
          acquired.add(node.grantsAbility);
          progressed = true;
        }
      }
    }
  }

  // Check for unreachable rooms / impossible ability gates
  for (const room of rooms) {
    if (!reachable.has(room.id)) {
      errors.push(`Room "${room.id}" (${room.name}) is unreachable from "${options.startRoomId}".`);
    }
  }

  // Verify every required area has at least one reachable room and checkpoint
  const reachableCheckpoints: string[] = [];
  const areasWithRooms = new Set<AreaId>();
  const areasWithCheckpoints = new Set<AreaId>();

  for (const roomId of reachable) {
    const node = roomMap.get(roomId);
    if (!node) {
      continue;
    }
    areasWithRooms.add(node.areaId);
    if (node.checkpointId) {
      reachableCheckpoints.push(node.checkpointId);
      areasWithCheckpoints.add(node.areaId);
    }
  }

  for (const areaId of options.requiredAreas) {
    if (!areasWithRooms.has(areaId)) {
      errors.push(`Area "${areaId}" has no reachable rooms.`);
    }
    if (!areasWithCheckpoints.has(areaId)) {
      errors.push(`Area "${areaId}" has no reachable checkpoint.`);
    }
  }

  // Anti-softlock check: from every reachable room, can the player reach at least one checkpoint?
  for (const roomId of reachable) {
    const fromHere = bfsReachable(roomId, roomMap, acquired);
    let canReachCheckpoint = false;
    for (const candidateId of fromHere) {
      if (roomMap.get(candidateId)?.checkpointId) {
        canReachCheckpoint = true;
        break;
      }
    }
    if (!canReachCheckpoint) {
      errors.push(
        `Potential softlock: room "${roomId}" cannot navigate back to any checkpoint.`,
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    reachableRoomIds: Array.from(reachable),
    acquiredAbilities: Array.from(acquired),
    reachableCheckpoints,
  };
}

function bfsReachable(
  originRoomId: string,
  roomMap: Map<string, WorldGraphRoomNode>,
  abilities: ReadonlySet<AbilityId>,
): Set<string> {
  const visited = new Set<string>([originRoomId]);
  const queue: string[] = [originRoomId];

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (!currentId) {
      continue;
    }
    const room = roomMap.get(currentId);
    if (!room) {
      continue;
    }
    for (const exit of room.exits) {
      const canPass = exit.requiredAbilities.every((req) => abilities.has(req));
      if (canPass && !visited.has(exit.targetRoomId) && roomMap.has(exit.targetRoomId)) {
        visited.add(exit.targetRoomId);
        queue.push(exit.targetRoomId);
      }
    }
  }

  return visited;
}
