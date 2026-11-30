# VESPERGLASS — Phase 2.1 Vertical Slice (QA Hotfix Build)

2D Atmospheric Dark Fantasy Metroidvania built with React 19, TypeScript (strict), Vite, and Phaser 3.

## Quick Start

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run dev
```

## Available Scripts

- `npm run dev` — Start Vite development server (`http://localhost:5173`)
- `npm test` — Run Vitest unit, world-graph, input, and movement-physics regression suite
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — Run ESLint checks
- `npm run build` — Typecheck and create production build in `dist/`

## Controls

- **Move:** `A / D` or `Left / Right Arrow`
- **Jump / Wall-Jump:** `Space`, `Z`, or `W`
- **Tuning Blade Attack:** `J` or `X` (hold `Up` / `Down` for directional strikes)
- **Interact (Resonance Brazier):** `E`
- **Phase Dash (`K` / `Shift`):** Unlockable ability (hidden from HUD controls until unlocked in Phase 5)
- **Dev Telemetry Overlay (`DEV` or `?debug=1`):** Press `F3` to toggle live input/physics telemetry, `R` to reset to room start

## Scope Notes (Phase 2.1)

- **Persistence (`RT-22`):** Browser `localStorage` save/load is intentionally not active in Phase 2; refreshing the page resets to the initial room state (`ash_kiln_01`, 5 health vessels, 0 shards). Full save/load arrives in Phase 5.
- **Combat & Enemies:** Enemy AI, attack hitboxes, and pogo bounce resolution arrive in Phase 3.
