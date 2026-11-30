export const ASSET_KEYS = {
  PLAYER_SHEET: 'virel_sheet',
  SLASH_ARC: 'virel_slash_arc',
  TILES_ASH_KILN: 'tiles_ash_kiln',
  BRAZIER_SHEET: 'prop_resonance_brazier',
  PARTICLE_EMBER: 'fx_ember',
  PARTICLE_DUST: 'fx_dust',
} as const;

export const PLAYER_ANIMS = {
  IDLE: 'virel_idle',
  RUN: 'virel_run',
  JUMP: 'virel_jump',
  FALL: 'virel_fall',
  WALL_SLIDE: 'virel_wall_slide',
  ATTACK: 'virel_attack',
  DASH: 'virel_dash',
  HURT: 'virel_hurt',
  DEATH: 'virel_death',
} as const;

export const PLAYER_FRAME_SIZE = {
  width: 48,
  height: 48,
} as const;
