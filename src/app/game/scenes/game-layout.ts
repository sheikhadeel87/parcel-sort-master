/** Fixed portrait gameplay resolution. The Angular HUD sits above this canvas. */
export const GAME_WIDTH = 390;
export const GAME_HEIGHT = 650;

export const LAYOUT = {
  beltY: 168,
  beltLeft: 22,
  beltRight: 368,
  beltWidth: 346,
  binY: 500,
  hintY: 300,
  statusY: 248,
  dangerYellowStart: 0.65,
  dangerRedStart: 0.85,
  /** Center staging pad between belt and city bins */
  cartZone: { x: 195, y: 350, width: 150, height: 72 },
} as const;
