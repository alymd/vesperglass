import type { PlayableRoomDefinition } from '../../../types/world';

/**
 * Generates the 44x20 tile layout (1408x640 px) for the Phase 2 vertical slice room:
 * "Ash-Kiln Undercroft — Slag Pit Vestibule" (ash_kiln_01).
 *
 * Includes:
 * - Safe starting chamber & stepped foundry ledges
 * - Molten slag hazard trench (tests variable jump, coyote time & damage/recovery)
 * - Vertical obsidian chimney shaft (tests wall-slide and alternating wall-jumps)
 * - Elevated vitreous glass balcony & Resonance Brazier checkpoint
 */
function buildAshKilnVestibuleGrid(): number[][] {
  const width = 44;
  const height = 20;
  const grid: number[][] = Array.from({ length: height }, () => Array<number>(width).fill(-1));

  const fill = (x0: number, y0: number, x1: number, y1: number, tile: number): void => {
    for (let y = y0; y <= y1; y++) {
      const row = grid[y];
      if (!row) {
        continue;
      }
      for (let x = x0; x <= x1; x++) {
        if (x >= 0 && x < width) {
          row[x] = tile;
        }
      }
    }
  };

  // Perimeter ceiling, floor, and walls
  fill(0, 0, width - 1, 1, 0);
  fill(0, 2, 1, height - 1, 2);
  fill(width - 2, 2, width - 1, height - 1, 2);
  fill(0, height - 2, width - 1, height - 1, 0);
  fill(2, height - 3, 13, height - 3, 1);

  // Slag trench recess (tiles 14..18)
  fill(14, height - 3, 18, height - 2, -1);

  // Mid-floor landing & brazier terrace (tiles 19..30)
  fill(19, height - 3, 30, height - 3, 1);
  fill(19, height - 2, 30, height - 2, 0);

  // Stepping ledges over the slag pit & start alcove
  fill(6, 13, 10, 13, 1);
  fill(14, 12, 17, 12, 3); // Vitreous glass shelf over slag
  fill(21, 14, 24, 14, 1);

  // Vertical wall-jump chimney (columns 31..39)
  fill(31, 9, 32, 17, 2); // Left chimney wall
  fill(37, 6, 38, 14, 2); // Right chimney wall (gap underneath to enter chimney)
  fill(31, height - 3, width - 3, height - 3, 1); // Chimney base floor

  // Upper vitreous observatory balcony reachable via chimney wall-jumps
  fill(21, 7, 32, 7, 3);
  fill(11, 8, 17, 8, 1);

  // Decorative ceiling kiln rib
  fill(19, 2, 20, 4, 2);

  return grid;
}

export const ASH_KILN_VESTIBULE_ROOM: PlayableRoomDefinition = {
  id: 'ash_kiln_01',
  name: 'Slag Pit Vestibule',
  areaId: 'ash_kiln',
  areaName: 'Ash-Kiln Undercroft',
  widthTiles: 44,
  heightTiles: 20,
  tileGrid: buildAshKilnVestibuleGrid(),
  solidTileIndices: [0, 1, 2, 3],
  spawns: [
    { id: 'start', tileX: 4, tileY: 15 },
    { id: 'from_kiln_02', tileX: 40, tileY: 15 },
    { id: 'from_kiln_03', tileX: 4, tileY: 15 },
    { id: 'from_belfry_lift', tileX: 25, tileY: 5 },
  ],
  hazards: [
    {
      id: 'slag_pit_vestibule',
      kind: 'molten_slag',
      tileX: 14,
      tileY: 17,
      widthTiles: 5,
      heightTiles: 2,
    },
  ],
  interactives: [
    {
      id: 'brazier_ash_vestibule',
      kind: 'resonance_brazier',
      label: 'Ash-Kiln Vestibule',
      tileX: 26,
      tileY: 17,
    },
  ],
};
