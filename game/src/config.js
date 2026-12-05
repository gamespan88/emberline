// config.js — every number that tunes EMBERLINE lives here and nowhere else.

export const WORLD_W = 3200;
export const WORLD_H = 1800;
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const SHIP = {
  thrust: 50,            // units per second^2, forward
  lateralFactor: 0.7,    // side thrusters are weaker than the main drive
  maxSpeed: 70,          // units per second
  turnRate: Math.PI,     // 180 degrees per second, costs no fuel
  radius: 11,
};

export const FUEL = {
  start: 100,
  max: 100,
  burnRate: 5.0,         // fuel per second while thrusting
  burnRateColdBurn: 3.5, // with the Cold-Burn Injector fitted
  lowWarning: 25,
};

export const HULL = {
  start: 100,
  beltHitFast: 15,       // collision at or above beltFastSpeed
  beltHitSlow: 8,
  beltFastSpeed: 40,
  dimmingEdgeRate: 5,    // hull per second inside the Dimming's gradient band
  dimmingEdgeRateVeil: 2.5,
};

export const SCAN = {
  ringRadius: 90,
  ringRadiusLongLens: 180,
  speedLimit: 25,        // scan only while slower than this
  speedLimitLongLens: 40,
  time: 5,               // seconds for a normal world
  coreTime: 8,           // seconds for a core world
  decayRate: 0.5,        // progress lost per second while out of position
};

export const DIMMING = {
  startX: -600,
  speed: 4.0,            // units per second, creeps right
  speedWick: 3.6,        // with the Lantern Wick fitted
  bandWidth: 160,        // soft gradient band ahead of the front
  beaconX: 800,          // the beacon falls when the front passes this x
};

export const BELT = {
  x0: 2250,
  x1: 2500,
  count: 34,
  gapY0: 780,            // the safe-ish gap in the rock band
  gapY1: 1020,
  gapRocks: 4,
};

export const SCORE = {
  fuelCache: 100,
  artifact: 200,
  lore: 300,
  core: 500,
  winBonus: 500,
  fuelBankedPerUnit: 5,  // win only
  timeBonusPerSecond: 2, // win only, seconds left before the beacon falls
};

export const RANKS = [
  [3400, 'LANTERNBEARER'],
  [2600, 'EMBERKEEPER'],
  [1800, 'WAYFINDER'],
  [1000, 'CINDER SCOUT'],
  [0, 'DRIFTER'],
];

export function rankFor(score) {
  for (const [floor, name] of RANKS) if (score >= floor) return name;
  return 'DRIFTER';
}
