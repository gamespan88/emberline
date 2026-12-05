// dimming.js — the Dimming: a darkness front that creeps in from the left of
// the star map, swallowing worlds, and at the end, the beacon. The front's
// position lives on the run state and advances a step at a time, so when the
// Lantern Wick slows it, the slowdown starts from where the front already
// is — the dark never jumps backwards.

import { DIMMING, HULL } from './config.js';

export function frontSpeed(state) {
  return state.ship.fitted.has('wick') ? DIMMING.speedWick : DIMMING.speed;
}

export function stepFront(state, dt) {
  state.frontX += frontSpeed(state) * dt;
  return state.frontX;
}

export function secondsLeft(state) {
  return Math.max(0, (DIMMING.beaconX - state.frontX) / frontSpeed(state));
}

// Hull damage per second for a ship at world-x: full band damage inside the
// gradient or beyond the front, nothing in clear space.
export function edgeRate(ship, x, front) {
  if (x > front + DIMMING.bandWidth) return 0;
  return ship.fitted.has('veil') ? HULL.dimmingEdgeRateVeil : HULL.dimmingEdgeRate;
}

export function isSwallowed(x, front) {
  return x < front;
}
