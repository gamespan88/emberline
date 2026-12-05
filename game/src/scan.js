// scan.js — scanning: hold the ship inside a world's dashed ring, slow
// enough, and the ring fills. On completion the world's one discovery is
// resolved — fuel, artifact, lore or core — and written to the survey log.

import { SCAN, SCORE } from './config.js';

export function ringRadius(ship) {
  return ship.fitted.has('lens') ? SCAN.ringRadiusLongLens : SCAN.ringRadius;
}

export function speedLimit(ship) {
  return ship.fitted.has('lens') ? SCAN.speedLimitLongLens : SCAN.speedLimit;
}

export function scanTimeFor(world) {
  return world.discovery.kind === 'core' ? SCAN.coreTime : SCAN.time;
}

// The world the ship could scan right now, or null.
export function scanTarget(state) {
  const ship = state.ship;
  for (const w of state.worlds) {
    if (w.found || w.lost) continue;
    const d = Math.hypot(ship.x - w.x, ship.y - w.y);
    if (d < ringRadius(ship) + w.r * 0.4) return w;
  }
  return null;
}

export function stepScan(state, dt, speed) {
  const target = scanTarget(state);
  const cur = state.scan;
  if (!target) {
    if (cur.world) cur.progress = Math.max(0, cur.progress - SCAN.decayRate * dt);
    if (cur.progress <= 0) cur.world = null;
    return null;
  }
  if (cur.world !== target) {
    cur.world = target;
    cur.progress = 0;
  }
  if (speed < speedLimit(state.ship)) {
    cur.progress += dt / scanTimeFor(target);
  } else {
    cur.progress = Math.max(0, cur.progress - SCAN.decayRate * dt);
  }
  if (cur.progress >= 1) {
    cur.world = null;
    cur.progress = 0;
    return resolveDiscovery(state, target);
  }
  return null;
}

// Applies a world's discovery and returns the card payload for cards.js.
export function resolveDiscovery(state, world) {
  const ship = state.ship;
  const d = world.discovery;
  world.found = true;
  state.finds++;
  let gained = 0;
  if (d.kind === 'fuel') gained = SCORE.fuelCache;
  if (d.kind === 'lore') gained = SCORE.lore;
  if (d.kind === 'artifact') gained = SCORE.artifact;
  if (d.kind === 'core') gained = SCORE.core + (d.artifactId ? SCORE.artifact : 0) + (d.fuel ? SCORE.fuelCache : 0);
  if (d.fuel) ship.fuel = Math.min(100, ship.fuel + d.fuel);
  if (d.artifactId) ship.fitted.add(d.artifactId);
  if (d.kind === 'core') state.cores++;
  if (world.id === 'wick') state.mapRevealed = true;
  state.score += gained;
  const entry = {
    t: state.time, world: world.name, kind: d.kind,
    text: d.kind === 'fuel' ? `${d.title} — +${d.fuel} fuel` : d.title,
  };
  state.log.unshift(entry);
  return { world, discovery: d, gained };
}
