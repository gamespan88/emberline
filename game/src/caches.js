// caches.js — supply caches: six floating depots left on the main routes
// by the survey's first wave. Fly through one to collect it: a fuel cache
// pays +15 fuel, a score cache pays +150. They are visible objectives, so
// every leg of the map offers a small decision — detour for the cache, or
// hold the line for the next world.

export const CACHE_FUEL = 15;
export const CACHE_SCORE = 150;
export const CACHE_R = 16;

// Route depots: beacon → near worlds → mid worlds → the belt gap → far worlds.
const CACHE_SPOTS = [
  { x: 1000, y: 780, kind: 'fuel' },
  { x: 1560, y: 950, kind: 'score' },
  { x: 1900, y: 820, kind: 'fuel' },
  { x: 2380, y: 900, kind: 'score' }, // inside the belt gap, worth the risk
  { x: 2620, y: 620, kind: 'fuel' },
  { x: 2900, y: 1200, kind: 'score' },
];

export function makeCaches() {
  return CACHE_SPOTS.map((c) => ({ ...c, taken: false, bob: Math.random() * 6.28 }));
}

export function stepCaches(state, dt) {
  const ship = state.ship;
  for (const c of state.caches) {
    if (c.taken) continue;
    c.bob += dt * 1.5;
    const d = Math.hypot(ship.x - c.x, ship.y - c.y);
    if (d < CACHE_R + 12) {
      c.taken = true;
      if (c.kind === 'fuel') {
        ship.fuel = Math.min(100, ship.fuel + CACHE_FUEL);
        state.log.unshift({ t: state.time, world: 'CACHE', kind: 'fuel', text: `SUPPLY CACHE — +${CACHE_FUEL} FUEL` });
      } else {
        state.score += CACHE_SCORE;
        state.log.unshift({ t: state.time, world: 'CACHE', kind: 'sys', text: `SUPPLY CACHE — +${CACHE_SCORE} SCORE` });
      }
      state.flash = Math.max(state.flash || 0, 0.6);
    }
  }
}

import { VIEW_W, VIEW_H } from './config.js';

export function paintCaches(ctx, state, cam) {
  for (const c of state.caches) {
    if (c.taken) continue;
    const x = c.x - cam.x;
    const y = c.y - cam.y + Math.sin(c.bob) * 3;
    if (x < -40 || y < -40 || x > VIEW_W + 40 || y > VIEW_H + 40) continue;
    const pulse = 0.6 + 0.4 * Math.sin(c.bob * 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = c.kind === 'fuel' ? '#ffc966' : '#8fd8ff';
    ctx.shadowBlur = 12 * pulse;
    ctx.fillStyle = c.kind === 'fuel' ? '#ffc966' : '#8fd8ff';
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-7, -7, 14, 14);
    ctx.restore();
    ctx.fillStyle = c.kind === 'fuel' ? 'rgba(255,217,160,0.95)' : 'rgba(160,220,255,0.95)';
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c.kind === 'fuel' ? 'FUEL CACHE' : 'CACHE +150', x, y + 26);
  }
}
