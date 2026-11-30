import type { PlayableRoomDefinition } from '../../../types/world';

/**
 * Revised 44x20 tile layout (1408x640 px) for "Ash-Kiln Undercroft — Slag Pit Vestibule" (ash_kiln_01).
 *
 * QA Fixes applied (VG-001, VG-003, VG-004):
 * - Safe onboarding practice step plinth (cols 8..11, y=15..16, 64 px rise) BEFORE any hazard.
 * - Opening molten-slag trench reduced from 5 tiles (160 px) to 3 tiles (96 px, cols 16..18),
 *   providing > 80 px landing margin from standing or running jumps.
 * - Broad safe brazier landing terrace (cols 19..30); brazier at col 25 sits 208 px from pit lip.
 * - Optional vitreous glass bridge at y=13 (64 px above practice plinth, 96 px headroom underneath).
 * - Wall-jump chimney (cols 31..32 & 37..38) opens cleanly at ground level (96 px doorway height)
 *   with a starter step plinth (cols 34..35) leading to the upper observatory (y=8).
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

  // Perimeter ceiling, side walls, foundation
  fill(0, 0, width - 1, 1, 0);
  fill(0, 2, 1, height - 1, 2);
  fill(width - 2, 2, width - 1, height - 1, 2);
  fill(0, height - 2, width - 1, height - 1, 0);

  // 1. Spawn ground & safe pre-pit runway (cols 2..15, surface y=17)
  fill(2, 17, 15, 17, 1);

  // Safe onboarding practice plinth (2-tile rise = 64 px, solid down to floor so zero headroom traps)
  fill(8, 15, 11, 15, 1);
  fill(8, 16, 11, 16, 0);

  // 2. Opening molten-slag trench: 3 tiles wide (cols 16..18 = 96 px)
  fill(16, 17, 18, 18, -1);

  // 3. Broad, safe brazier landing terrace (cols 19..30, surface y=17)
  fill(19, 17, 30, 17, 1);
  fill(19, 18, 30, 18, 0);

  // Optional elevated vitreous glass shelf above pit (cols 14..18, y=13; 64 px above plinth, 96 px headroom below)
  fill(14, 13, 18, 13, 3);

  // 4. Chimney floor & open doorway into vertical wall-jump shaft (cols 31..41, surface y=17)
  fill(31, 17, width - 3, 17, 1);
  fill(31, 8, 32, 13, 2); // Left chimney wall (leaves y=14..16 = 96 px tall doorway)
  fill(37, 5, 38, 13, 2); // Right chimney wall (128 px shaft width between cols 33..36)

  // Starter step plinth inside chimney entrance (cols 34..35, y=15..16)
  fill(34, 15, 35, 15, 1);
  fill(34, 16, 35, 16, 0);

  // 5. Upper vitreous observatory balcony reachable via chimney wall-jumps (cols 21..32, y=8)
  fill(21, 8, 32, 8, 3);

  // Upper left lookout (cols 12..17, y=8; 3-tile = 96 px gap from col 21)
  fill(12, 8, 17, 8, 1);

  // Decorative high ceiling kiln rib (y=2..4; 96 px headroom above y=8 balcony)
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
    { id: 'start', tileX: 4, tileY: 16 },
    { id: 'from_kiln_02', tileX: 40, tileY: 16 },
    { id: 'from_kiln_03', tileX: 4, tileY: 16 },
    { id: 'from_belfry_lift', tileX: 25, tileY: 6 },
  ],
  hazards: [
    {
      id: 'slag_pit_vestibule',
      kind: 'molten_slag',
      tileX: 16,
      tileY: 17,
      widthTiles: 3,
      heightTiles: 2,
    },
  ],
  interactives: [
    {
      id: 'brazier_ash_vestibule',
      kind: 'resonance_brazier',
      label: 'Ash-Kiln Vestibule',
      tileX: 25,
      tileY: 17,
    },
  ],
};
