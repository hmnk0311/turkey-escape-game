// Gobble Run — every tuning number in one place.
// Logical field is 1280x720; the renderer scales it to the window.

export const FIELD = { width: 1280, height: 720, groundY: 612 };
export const STEP = 1 / 60;

export const GOAL_METRES = 1200;          // reach the Freedom Gate to escape
export const PX_PER_METRE = 9;            // world pixels per metre of distance

export const PLAYER = {
  x: 252,            // the turkey's fixed screen x (the world scrolls past)
  width: 86,
  height: 74,        // standing height
  duckHeight: 46,    // ducking height (knives pass overhead)
  gravity: 2500,
  jumpVelocity: -1150,
  doubleJumpVelocity: -960,
};

export const RUN = {
  baseSpeed: 372,          // px/s at the start
  maxSpeed: 660,           // px/s at full ramp
  rampMetres: 900,         // speed ramps over the first 900 m
  dashSpeed: 300,          // extra px/s while dashing
  dashSeconds: 0.32,
  dashCooldown: 0.9,
};

export const FARMER = {
  startGap: 62,            // 0 = caught, 100 = far behind
  gainPerSecond: 2.6,      // the farmer always closes in slowly...
  losePerSecond: 5.2,      // ...but clean running opens the gap again
  stumbleLoss: 16,         // gap lost when you hit something
  cornGain: 4,             // gap regained per corn cob
};

export const LIVES = 3;

export const ZONES = [
  { until: 400,  name: 'ZONE 1 · BARNYARD DAWN', skyTop: '#2b1a3e', skyBot: '#c65b2e', ground: '#5a3a22', dirt: '#6e4a2c' },
  { until: 800,  name: 'ZONE 2 · CORNFIELD ROWS', skyTop: '#3a5f8a', skyBot: '#e8a34c', ground: '#6b5222', dirt: '#7d6128' },
  { until: 1201, name: 'ZONE 3 · PINEWOOD EDGE — FREEDOM AHEAD', skyTop: '#274b63', skyBot: '#a8c69a', ground: '#3f5a30', dirt: '#4d6b38' },
];

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'gobble-run.best';
