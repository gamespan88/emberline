// chart.js — CHART MODE: the full star map as one readable sheet. Press C
// (or the CHART button in the top bar) and the game pauses behind a
// zoomed-out chart of all nine worlds, the home beacon, the Dimming front,
// the asteroid belt band and the LANTERN. Worlds you have surveyed are
// ticked; once the Pilot's Slate is found, the far worlds are tagged EMBER
// or COLD, so the next route is a decision, not a guess.

import { WORLD_W, WORLD_H, BELT } from './config.js';
import { BEACON } from './worlds.js';

const CW = 1120;
const CH = 630;
const SX = CW / WORLD_W;
const SY = CH / WORLD_H;

// The far world with no core in it: the chart calls it COLD once the Slate
// is found, so the pilot can skip the dead end on the far circuit.
const COLD_ID = 'sable';

export function buildChart(root) {
  root.innerHTML = `
  <div class="chart-head"><span>◆ ASHA CHART — THE NINE WORLDS</span><span class="chart-sub">GAME PAUSED · C OR CLICK TO CLOSE</span></div>
  <canvas id="chartmap" width="${CW}" height="${CH}"></canvas>
  <div class="chart-foot"><span id="chart-status"></span><span>EMBER = a core burns there · COLD = surveyed empty · ? = unscanned</span></div>`;
  return {
    root,
    canvas: root.querySelector('#chartmap'),
    ctx: root.querySelector('#chartmap').getContext('2d'),
    status: root.querySelector('#chart-status'),
  };
}

function tagFor(state, w) {
  if (!state.mapRevealed) return null;
  if (w.discovery.kind === 'core') return { text: 'EMBER', color: '#ffb347' };
  if (w.id === COLD_ID) return { text: 'COLD', color: '#8a97a3' };
  return null;
}

export function paintChart(chart, state) {
  const ctx = chart.ctx;
  ctx.fillStyle = '#05080d';
  ctx.fillRect(0, 0, CW, CH);
  // Faint star dust on the sheet, so the map is a place, not a diagram.
  ctx.fillStyle = 'rgba(200,225,245,0.35)';
  for (let i = 0; i < 160; i++) {
    const x = ((i * 7919) % CW);
    const y = ((i * 104729) % CH);
    ctx.fillRect(x, y, 1.4, 1.4);
  }
  // The asteroid belt band.
  ctx.fillStyle = 'rgba(150,140,120,0.14)';
  ctx.fillRect(BELT.x0 * SX, 0, (BELT.x1 - BELT.x0) * SX, CH);
  ctx.strokeStyle = 'rgba(190,175,140,0.5)';
  ctx.setLineDash([4, 6]);
  ctx.lineWidth = 1;
  ctx.strokeRect(BELT.x0 * SX, 0, (BELT.x1 - BELT.x0) * SX, CH);
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(200,185,150,0.9)';
  ctx.font = '700 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ASTEROID BELT', ((BELT.x0 + BELT.x1) / 2) * SX, 16);
  // The Dimming: swallowed dark left of the front, with a ragged edge. The
  // edge is drawn even when the front is still just off the chart's left
  // side, clamped to x=0, so the chart always shows where the dark stands.
  const fx = Math.max(0, state.frontX * SX);
  if (fx < CW) {
    ctx.fillStyle = 'rgba(90,4,10,0.55)';
    ctx.fillRect(0, 0, fx, CH);
    ctx.strokeStyle = 'rgba(255,70,40,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let y = 0; y <= CH; y += 18) {
      const wob = Math.sin(y * 0.05 + state.time * 1.7) * 4 + Math.sin(y * 0.013 - state.time * 0.9) * 5;
      if (y === 0) ctx.moveTo(fx + wob, y);
      else ctx.lineTo(fx + wob, y);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,90,0.95)';
    ctx.font = '700 12px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('THE DIMMING', Math.min(fx + 8, CW - 100), 24);
    ctx.textAlign = 'center';
  }
  // The nine worlds.
  for (const w of state.worlds) {
    const x = w.x * SX;
    const y = w.y * SY;
    const r = Math.max(9, w.r * SX);
    if (w.lost) {
      ctx.strokeStyle = '#ff5340';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7);
      ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7);
      ctx.stroke();
      ctx.fillStyle = '#ff7a6e';
      ctx.font = '700 12px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(w.name, x, y + r + 16);
      ctx.fillStyle = 'rgba(255,122,110,0.8)';
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillText('LOST', x, y + r + 30);
      continue;
    }
    ctx.save();
    ctx.shadowColor = w.tint;
    ctx.shadowBlur = 14;
    ctx.fillStyle = w.tint;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = w.found ? 'rgba(255,255,255,0.35)' : '#eef6fb';
    ctx.lineWidth = w.found ? 1.5 : 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    if (w.found) {
      ctx.fillStyle = 'rgba(4,7,12,0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2f7fa';
    ctx.font = '700 13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(w.name, x, y - r - 8);
    ctx.font = '11px ui-monospace, monospace';
    const tag = tagFor(state, w);
    if (w.found) {
      ctx.fillStyle = '#57d7c4';
      ctx.fillText('✓ SURVEYED', x, y + r + 16);
    } else if (tag) {
      ctx.fillStyle = tag.color;
      ctx.fillText(tag.text, x, y + r + 16);
    } else {
      ctx.fillStyle = 'rgba(160,190,205,0.9)';
      ctx.fillText('?', x, y + r + 16);
    }
    if (w.discovery.kind === 'core' && !w.found) {
      const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
      ctx.fillStyle = `rgba(255,209,102,${pulse})`;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The home beacon.
  const bx = BEACON.x * SX;
  const by = BEACON.y * SY;
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
  ctx.fillStyle = '#ffe2ae';
  ctx.font = '700 13px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HOME BEACON', bx, by - 20);
  // The ship.
  const sx = state.ship.x * SX;
  const sy = state.ship.y * SY;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(state.ship.angle);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-7, -6); ctx.lineTo(-7, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,217,138,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, sy, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 11px ui-monospace, monospace';
  ctx.fillText('LANTERN', sx, sy + 28);
  chart.status.textContent = `CORES ${state.cores}/3 · FINDS ${state.finds}/9 · FUEL ${Math.floor(state.ship.fuel)} · DIMMING FRONT x=${Math.round(state.frontX)}`;
}

export function openChart(chart, state) {
  paintChart(chart, state);
  chart.root.classList.add('show');
}

export function closeChart(chart) {
  chart.root.classList.remove('show');
}
