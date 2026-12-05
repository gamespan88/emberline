// belt.js — the asteroid belt: a vertical band of drifting rock between the
// mid worlds and the far worlds, with one sparse gap. Rocks bounce the ship
// and bite the hull, unless the Chaff Veil is fitted.

import { BELT, HULL } from './config.js';
import { damage, speedOf } from './ship.js';

export function makeBelt(rng) {
  const rocks = [];
  const inGap = (y) => y > BELT.gapY0 && y < BELT.gapY1;
  let placed = 0;
  while (placed < BELT.count) {
    const x = BELT.x0 + rng() * (BELT.x1 - BELT.x0);
    const y = rng() * 1800;
    if (inGap(y)) continue;
    rocks.push({ x, y, r: 18 + rng() * 22, vy: (rng() - 0.5) * 24, spin: rng() * 6.28, seed: rng() * 10 });
    placed++;
  }
  for (let i = 0; i < BELT.gapRocks; i++) {
    rocks.push({
      x: BELT.x0 + rng() * (BELT.x1 - BELT.x0),
      y: BELT.gapY0 + rng() * (BELT.gapY1 - BELT.gapY0),
      r: 16 + rng() * 12, vy: (rng() - 0.5) * 14, spin: rng() * 6.28, seed: rng() * 10,
    });
  }
  return rocks;
}

export function stepBelt(rocks, dt) {
  for (const rock of rocks) {
    rock.y += rock.vy * dt;
    if (rock.y < -50) rock.y = 1850;
    if (rock.y > 1850) rock.y = -50;
  }
}

// Returns 'hit' | 'mended' | 'dead' | null for the frame's collisions.
export function collideBelt(state, dt) {
  const ship = state.ship;
  let outcome = null;
  for (const rock of state.belt) {
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    const min = rock.r + 11;
    if (d >= min || d === 0) continue;
    // Bounce: reflect the velocity about the contact normal, halved.
    const nx = dx / d, ny = dy / d;
    const vn = ship.vx * nx + ship.vy * ny;
    if (vn < 0) {
      ship.vx -= 1.5 * vn * nx;
      ship.vy -= 1.5 * vn * ny;
      ship.vx *= 0.5;
      ship.vy *= 0.5;
    }
    ship.x = rock.x + nx * min;
    ship.y = rock.y + ny * min;
    if (!ship.fitted.has('veil') && state.beltGrace <= 0) {
      const fast = speedOf(ship) >= HULL.beltFastSpeed;
      outcome = damage(ship, fast ? HULL.beltHitFast : HULL.beltHitSlow) || outcome;
      state.beltGrace = 0.8;
      state.shake = Math.max(state.shake, 7);
    }
  }
  return outcome;
}
