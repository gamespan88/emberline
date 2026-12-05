// ship.js — the LANTERN: Newtonian flight. Thrust accelerates, nothing slows
// the ship but its own retro burn, and every burn is paid for in fuel.

import { SHIP, FUEL, WORLD_W, WORLD_H } from './config.js';

export function makeShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: 0,
    fuel: FUEL.start, hull: 100,
    thrusting: false, thrustVec: { x: 0, y: 0 },
    glideLeft: 0, glideUsed: false,
    fitted: new Set(),       // artifact ids the ship carries
    menderSpent: false,
    trail: [],               // recent positions, for the drift ribbon
  };
}

export function burnRate(ship) {
  if (ship.glideLeft > 0) return 0;
  return ship.fitted.has('coldburn') ? FUEL.burnRateColdBurn : FUEL.burnRate;
}

export function speedOf(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

// input: {turn: -1..1, fwd: bool, back: bool, left: bool, right: bool}
export function stepShip(ship, input, dt) {
  ship.angle += input.turn * SHIP.turnRate * dt;
  const fx = Math.cos(ship.angle);
  const fy = Math.sin(ship.angle);
  let ax = 0, ay = 0, burning = false;
  const push = (dx, dy, scale) => { ax += dx * SHIP.thrust * scale; ay += dy * SHIP.thrust * scale; burning = true; };
  if (input.fwd) push(fx, fy, 1);
  if (input.back) push(-fx, -fy, 1);
  if (input.left) push(-fy, fx, SHIP.lateralFactor);
  if (input.right) push(fy, -fx, SHIP.lateralFactor);
  ship.thrusting = burning && ship.fuel > 0;
  if (ship.thrusting) {
    ship.vx += ax * dt;
    ship.vy += ay * dt;
    const sp = speedOf(ship);
    if (sp > SHIP.maxSpeed) {
      ship.vx = ship.vx / sp * SHIP.maxSpeed;
      ship.vy = ship.vy / sp * SHIP.maxSpeed;
    }
    ship.fuel = Math.max(0, ship.fuel - burnRate(ship) * dt);
    ship.thrustVec = { x: ax, y: ay };
  } else {
    ship.thrustVec = { x: 0, y: 0 };
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(20, Math.min(WORLD_W - 20, ship.x));
  ship.y = Math.max(20, Math.min(WORLD_H - 20, ship.y));
  if (ship.glideLeft > 0) ship.glideLeft = Math.max(0, ship.glideLeft - dt);
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 46) ship.trail.shift();
}

export function fireGlide(ship) {
  if (!ship.fitted.has('glide') || ship.glideUsed) return false;
  ship.glideUsed = true;
  ship.glideLeft = 60;
  return true;
}

// All hull damage flows through here so the Mender Spool can forgive once.
export function damage(ship, amount) {
  ship.hull = Math.max(0, ship.hull - amount);
  if (ship.hull <= 25 && ship.fitted.has('mender') && !ship.menderSpent) {
    ship.menderSpent = true;
    ship.hull = 100;
    return 'mended';
  }
  return ship.hull <= 0 ? 'dead' : 'hit';
}
