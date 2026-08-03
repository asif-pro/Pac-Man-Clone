export const TILE_SIZE = 16;
export const MAP_WIDTH = 28;
export const MAP_HEIGHT = 36;

export const Direction = {
  UP: 'UP',
  DOWN: 'DOWN',
  LEFT: 'LEFT',
  RIGHT: 'RIGHT',
  NONE: 'NONE',
} as const;

export type Direction = (typeof Direction)[keyof typeof Direction];

export const PLAYER_SPEED = 120; // pixels per second
export const PELLET_SCORE = 10;
export const POWER_PELLET_SCORE = 50;
export const FRIGHTENED_GHOST_SPEED = 60;

export const GhostType = {
  BLINKY: 'BLINKY',
  PINKY: 'PINKY',
  INKY: 'INKY',
  CLYDE: 'CLYDE',
} as const;
export type GhostType = (typeof GhostType)[keyof typeof GhostType];

export const GhostState = {
  SCATTER: 'SCATTER',
  CHASE: 'CHASE',
  FRIGHTENED: 'FRIGHTENED',
} as const;
export type GhostState = (typeof GhostState)[keyof typeof GhostState];

export const GHOST_SPEED = 100;
