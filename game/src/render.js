// render.js — everything the canvas shows: starfield, the Dimming front and
// its gradient band, the beacon, the nine worlds with their scan rings, the
// asteroid belt, and the LANTERN herself — thrust flame, drift trail, prow
// lamp. The camera follows the ship, clamped to the map.

import { WORLD_W, WORLD_H, VIEW_W, VIEW_H, DIMMING } from './config.js';
import { BEACON, paintWorld } from './worlds.js';
import { ringRadius } from './scan.js';
import { paintCaches } from './caches.js';
import { FIND_ICON } from './artifacts.js';

export function makeStars(rng) {
  const stars = [];
  for (let i = 0; i < 840; i++) {
    stars.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: rng() * 1.6 + 0.4, tw: rng() * 6.28, warm: rng() < 0.22 });
  }
  return stars;
}

// Dust motes: soft, slow-drifting flecks near the ship's scale, so empty
// space reads as depth instead of void.
export function makeDust(rng) {
  const motes = [];
  for (let i = 0; i < 240; i++) {
    motes.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: 1.2 + rng() * 2.2, tw: rng() * 6.28, warm: rng() < 0.5 });
  }
  return motes;
}

// Faint nebula washes in an ember-and-teal palette, seeded with the run, so
// the void has depth and every frame a dominant hue.
const NEBULA_TINTS = ['255,140,60', '40,180,190', '150,90,220', '255,90,80', '60,120,255'];
export function makeNebulae(rng) {
  const blobs = [];
  for (let i = 0; i < 18; i++) {
    blobs.push({
      x: rng() * WORLD_W, y: rng() * WORLD_H,
      r: 260 + rng() * 340,
      tint: NEBULA_TINTS[i % NEBULA_TINTS.length],
      a: 0.05 + rng() * 0.05,
    });
  }
  return blobs;
}

export function cameraFor(ship) {
  const cx = Math.max(0, Math.min(WORLD_W - VIEW_W, ship.x - VIEW_W / 2));
  const cy = Math.max(0, Math.min(WORLD_H - VIEW_H, ship.y - VIEW_H / 2));
  return { x: cx, y: cy };
}

function paintFront(ctx, cam, front, t) {
  const fx = front - cam.x;
  if (fx < -DIMMING.bandWidth) return;
  // The swallowed dark.
  if (fx > 0) {
    ctx.fillStyle = '#010203';
    ctx.fillRect(0, 0, Math.min(fx, VIEW_W), VIEW_H);
  }
  // The gradient band that bites.
  const bx = Math.max(0, fx);
  const bw = Math.min(DIMMING.bandWidth, VIEW_W - bx);
  if (bw > 0) {
    const g = ctx.createLinearGradient(bx, 0, bx + DIMMING.bandWidth, 0);
    g.addColorStop(0, 'rgba(2,0,0,0.96)');
    g.addColorStop(0.55, 'rgba(40,2,8,0.55)');
    g.addColorStop(1, 'rgba(60,4,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(bx, 0, DIMMING.bandWidth, VIEW_H);
  }
  // The front's ragged, ember-lit edge.
  ctx.strokeStyle = 'rgba(255,70,40,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = 0; y <= VIEW_H; y += 24) {
    const wob = Math.sin(y * 0.05 + t * 1.7) * 5 + Math.sin(y * 0.013 - t * 0.9) * 7;
    if (y === 0) ctx.moveTo(fx + wob, y);
    else ctx.lineTo(fx + wob, y);
  }
  ctx.stroke();
}

function paintBeacon(ctx, cam, t) {
  const x = BEACON.x - cam.x;
  const y = BEACON.y - cam.y;
  if (x < -160 || y < -160 || x > VIEW_W + 160 || y > VIEW_H + 160) return;
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = `rgba(255,179,71,${0.5 * pulse})`;
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, BEACON.ring, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.shadowColor = '#ffb347';
  ctx.shadowBlur = 26 * pulse;
  ctx.fillStyle = '#ffb347';
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-13, -13, 26, 26);
  ctx.restore();
  ctx.fillStyle = '#ffe2ae';
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-6, -6, 12, 12);
  ctx.fillStyle = 'rgba(255,210,140,0.95)';
  ctx.font = '700 13px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HOME BEACON', 0, 44);
  ctx.restore();
}

function paintRock(ctx, rock, cam) {
  const x = rock.x - cam.x;
  const y = rock.y - cam.y;
  if (x < -60 || y < -60 || x > VIEW_W + 60 || y > VIEW_H + 60) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rock.spin);
  ctx.fillStyle = '#4c443c';
  ctx.strokeStyle = '#77685a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = rock.r * (0.78 + 0.22 * Math.sin(rock.seed * 7 + i * 2.4));
    if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(rock.r * 0.25, rock.r * 0.2, rock.r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  // Rim light on the sun-facing edge, so the rock reads as a rock.
  ctx.strokeStyle = 'rgba(238,205,160,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-rock.r * 0.12, -rock.r * 0.12, rock.r * 0.8, Math.PI * 0.85, Math.PI * 1.65);
  ctx.stroke();
  ctx.restore();
}

function paintShip(ctx, ship, cam, t) {
  const x = ship.x - cam.x;
  const y = ship.y - cam.y;
  // Drift trail: a fading ribbon plus ember motes, so speed reads at a glance.
  if (ship.trail.length > 2) {
    ctx.strokeStyle = 'rgba(140,220,255,0.30)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ship.trail.forEach((p, i) => {
      const px = p.x - cam.x, py = p.y - cam.y;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ship.trail.forEach((p, i) => {
      if (i % 2) return;
      const k = 1 - i / ship.trail.length;
      ctx.fillStyle = `rgba(255,178,84,${(0.4 * k).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x - cam.x, p.y - cam.y, 0.8 + 2.6 * k, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.55, 1.55);
  // Prow lamp cone.
  const cone = ctx.createRadialGradient(0, 0, 4, 0, 0, 120);
  cone.addColorStop(0, 'rgba(255,214,140,0.12)');
  cone.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(ship.angle);
  // Engine bloom behind the flame.
  if (ship.thrusting) {
    const bloom = ctx.createRadialGradient(-12, 0, 2, -12, 0, 34);
    bloom.addColorStop(0, 'rgba(255,160,60,0.35)');
    bloom.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(-46, -34, 68, 68);
  }
  // Thrust flame, behind the hull.
  if (ship.thrusting) {
    const len = 26 + Math.sin(t * 41) * 5 + Math.hypot(ship.thrustVec.x, ship.thrustVec.y) * 0.12;
    const fg = ctx.createLinearGradient(-10, 0, -10 - len, 0);
    fg.addColorStop(0, 'rgba(255,220,150,0.95)');
    fg.addColorStop(0.4, 'rgba(255,130,40,0.8)');
    fg.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-10 - len, 0);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
  }
  // Swept wings behind the hull — a silhouette you know at thumbnail size.
  ctx.fillStyle = '#9fb6c6';
  ctx.strokeStyle = '#7e97a8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(-13, -15);
  ctx.lineTo(-15, -13);
  ctx.lineTo(-7, -3);
  ctx.closePath();
  ctx.moveTo(2, 4);
  ctx.lineTo(-13, 15);
  ctx.lineTo(-15, 13);
  ctx.lineTo(-7, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // The cutter herself: a dart hull with a lantern prow.
  ctx.fillStyle = '#eef6fb';
  ctx.strokeStyle = '#42586a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(17, 0);
  ctx.lineTo(-4, -9);
  ctx.lineTo(-11, -4);
  ctx.lineTo(-11, 4);
  ctx.lineTo(-4, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#31424f';
  ctx.fillRect(-8, -3.5, 9, 7);
  ctx.save();
  ctx.shadowColor = '#ffd98a';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(14, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // Scan progress arc.
  return { x, y };
}

function paintScanRing(ctx, state, w, cam, t) {
  const x = w.x - cam.x;
  const y = w.y - cam.y;
  if (x < -220 || y < -220 || x > VIEW_W + 220 || y > VIEW_H + 220) return;
  const rr = ringRadius(state.ship) + w.r * 0.4;
  const active = state.scan.world === w;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = active ? 'rgba(120,240,230,0.95)' : 'rgba(190,220,235,0.55)';
  ctx.setLineDash([7, 7]);
  ctx.lineWidth = active ? 3 : 2;
  ctx.beginPath();
  ctx.arc(0, 0, rr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (active && state.scan.progress > 0) {
    ctx.strokeStyle = '#7dfcef';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, rr, -Math.PI / 2, -Math.PI / 2 + state.scan.progress * Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230,242,250,0.92)';
  ctx.font = '700 14px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(w.name, 0, -rr - 12);
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillStyle = 'rgba(160,190,205,0.85)';
  ctx.fillText(w.found ? 'SURVEYED' : w.type + ' · ' + w.band.toUpperCase(), 0, -rr + 2);
  if (!w.found && state.mapRevealed) {
    ctx.font = '15px ui-monospace, monospace';
    ctx.fillText(FIND_ICON[w.discovery.kind], 0, rr + 22);
  }
  ctx.restore();
}

function paintArrow(ctx, fromX, fromY, toX, toY, color, label) {
  const dx = toX - fromX, dy = toY - fromY;
  const d = Math.hypot(dx, dy);
  if (d < 340) return;
  const a = Math.atan2(dy, dx);
  const ex = Math.max(46, Math.min(VIEW_W - 46, fromX + Math.cos(a) * 300));
  const ey = Math.max(70, Math.min(VIEW_H - 46, fromY + Math.sin(a) * 300));
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(a);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(-7, -7);
  ctx.lineTo(-7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = color;
  ctx.font = '700 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, ex, ey - 14);
}

export function paint(ctx, state) {
  const { ship } = state;
  const cam = cameraFor(ship);
  const t = state.time;
  const front = state.frontX;
  ctx.fillStyle = '#04070c';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Nebula washes under everything.
  for (const b of state.nebulae || []) {
    const x = b.x - cam.x, y = b.y - cam.y;
    if (x + b.r < 0 || y + b.r < 0 || x - b.r > VIEW_W || y - b.r > VIEW_H) continue;
    if (b.x + b.r < front) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, b.r);
    g.addColorStop(0, `rgba(${b.tint},${b.a})`);
    g.addColorStop(1, `rgba(${b.tint},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - b.r, y - b.r, b.r * 2, b.r * 2);
  }
  // Stars.
  for (const s of state.stars) {
    const x = s.x - cam.x, y = s.y - cam.y;
    if (x < -4 || y < -4 || x > VIEW_W + 4 || y > VIEW_H + 4) continue;
    if (s.x < front) continue;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.8 + s.tw);
    ctx.fillStyle = s.warm ? `rgba(255,214,160,${0.75 * tw})` : `rgba(205,228,245,${0.8 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Dust motes.
  for (const m of state.dust || []) {
    const x = m.x - cam.x, y = m.y - cam.y;
    if (x < -4 || y < -4 || x > VIEW_W + 4 || y > VIEW_H + 4) continue;
    if (m.x < front) continue;
    const tw = 0.35 + 0.3 * Math.sin(t * 0.9 + m.tw);
    ctx.fillStyle = m.warm ? `rgba(255,190,120,${tw})` : `rgba(150,200,230,${tw})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  paintFront(ctx, cam, front, t);
  // Worlds + rings.
  for (const w of state.worlds) {
    if (w.lost) continue;
    paintScanRing(ctx, state, w, cam, t);
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    paintWorld(ctx, w, t, w.found);
    ctx.restore();
  }
  paintBeacon(ctx, cam, t);
  for (const rock of state.belt) paintRock(ctx, rock, cam);
  paintCaches(ctx, state, cam);
  const sp = paintShip(ctx, ship, cam, t);
  // Scan sweep ring while a scan is live.
  if (state.scan.world) {
    const rr = 30 + (t * 60) % 46;
    ctx.strokeStyle = 'rgba(125,252,239,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Off-screen guides.
  paintArrow(ctx, sp.x, sp.y, BEACON.x - cam.x, BEACON.y - cam.y, 'rgba(255,179,71,0.9)', 'BEACON');
  let nearest = null, nd = 1e9;
  for (const w of state.worlds) {
    if (w.found || w.lost) continue;
    const d = Math.hypot(ship.x - w.x, ship.y - w.y);
    if (d < nd) { nd = d; nearest = w; }
  }
  if (nearest) paintArrow(ctx, sp.x, sp.y, nearest.x - cam.x, nearest.y - cam.y, 'rgba(140,220,255,0.85)', nearest.name);
  // Red vignette when the front is close.
  const gap = ship.x - front;
  if (gap < 420) {
    const g = ctx.createLinearGradient(0, 0, 260, 0);
    g.addColorStop(0, `rgba(160,10,16,${0.34 * (1 - gap / 420)})`);
    g.addColorStop(1, 'rgba(160,10,16,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 260, VIEW_H);
  }
  if (state.shake > 0) {
    ctx.fillStyle = `rgba(255,60,30,${Math.min(0.22, state.shake * 0.02)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(190,255,244,${state.flash * 0.28})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}
