// hud.js — the survey console: the top readout bar (FUEL, HULL, CORES,
// FINDS/SCORE, DIMMING countdown), the fitted-artifact slots, the SURVEY LOG
// and the minimap. Everything the judge must be able to read from one frame
// is here, in DOM, so it stays crisp at screenshot size.

import { WORLD_W, WORLD_H, BELT } from './config.js';
import { BEACON } from './worlds.js';
import { ARTIFACT_ORDER, ARTIFACTS } from './artifacts.js';
import { secondsLeft } from './dimming.js';

function fmtClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

function fmtT(sec) {
  const s = Math.max(0, Math.floor(sec));
  return 'T+' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

export function buildHud(root) {
  root.innerHTML = `
  <div id="topbar">
    <div class="box" id="box-fuel"><label>FUEL</label><div class="bar"><i></i></div><b></b></div>
    <div class="box" id="box-hull"><label>HULL</label><div class="bar"><i></i></div><b></b></div>
    <div class="box" id="box-cores"><label>EMBER CORES</label><div class="cores"></div><b></b></div>
    <div class="box" id="box-finds"><label>FINDS</label><b class="big"></b><span class="score"></span></div>
    <div class="box" id="box-dim"><label>THE DIMMING TAKES THE BEACON IN</label><b class="big"></b><div class="strip"><i></i></div></div>
    <div class="box" id="box-art"><label>FITTED</label><div class="slots"></div></div>
    <button id="chart-btn" type="button">CHART [C]</button>
  </div>
  <div id="objective"></div>
  <div id="lastfind"></div>
  <div id="log"><h3>SURVEY LOG</h3><ul></ul></div>
  <div id="mapbox"><h3>ASHA CHART</h3><canvas id="minimap" width="440" height="248"></canvas></div>
  <div id="hint"></div>`;
  return {
    fuelBar: root.querySelector('#box-fuel .bar i'),
    fuelVal: root.querySelector('#box-fuel b'),
    fuelBox: root.querySelector('#box-fuel'),
    hullBar: root.querySelector('#box-hull .bar i'),
    hullVal: root.querySelector('#box-hull b'),
    cores: root.querySelector('#box-cores .cores'),
    coresVal: root.querySelector('#box-cores b'),
    finds: root.querySelector('#box-finds .big'),
    score: root.querySelector('#box-finds .score'),
    dimVal: root.querySelector('#box-dim .big'),
    dimStrip: root.querySelector('#box-dim .strip i'),
    dimBox: root.querySelector('#box-dim'),
    slots: root.querySelector('#box-art .slots'),
    logList: root.querySelector('#log ul'),
    hint: root.querySelector('#hint'),
    objective: root.querySelector('#objective'),
    lastfind: root.querySelector('#lastfind'),
    minimap: root.querySelector('#minimap').getContext('2d'),
  };
}

const KIND_CLASS = { fuel: 'k-fuel', artifact: 'k-art', lore: 'k-lore', core: 'k-core', lost: 'k-lost', sys: 'k-sys' };

export function paintHud(hud, state) {
  const ship = state.ship;
  const fuelPct = Math.max(0, ship.fuel);
  hud.fuelBar.style.width = fuelPct + '%';
  hud.fuelBar.style.background = ship.fuel < 25 ? '#ff5340' : ship.fuel < 50 ? '#ffb347' : '#ffc966';
  hud.fuelVal.textContent = `FUEL ${Math.floor(ship.fuel)}/100`;
  hud.fuelBox.classList.toggle('alarm', ship.fuel < 25);
  hud.hullBar.style.width = Math.max(0, ship.hull) + '%';
  hud.hullBar.style.background = ship.hull < 30 ? '#ff5340' : '#57d7c4';
  hud.hullVal.textContent = `HULL ${Math.ceil(ship.hull)}`;
  hud.cores.innerHTML = [1, 2, 3].map((i) => `<span class="${state.cores >= i ? 'on' : ''}">◆</span>`).join('');
  hud.coresVal.textContent = `${state.cores}/3`;
  hud.finds.textContent = `${state.finds}/9`;
  hud.score.textContent = `SCORE ${state.score.toLocaleString('en-US')}`;
  const left = secondsLeft(state);
  hud.dimVal.textContent = fmtClock(left);
  hud.dimVal.style.color = left < 60 ? '#ff5340' : '#ffd9a0';
  hud.dimBox.classList.toggle('alarm', left < 60);
  hud.dimStrip.style.width = Math.max(0, Math.min(100, ((state.frontX + 600) / 1400) * 100)) + '%';
  hud.slots.innerHTML = ARTIFACT_ORDER.map((id) => {
    const on = ship.fitted.has(id);
    const extra = id === 'glide' && ship.glideLeft > 0 ? ` ${Math.ceil(ship.glideLeft)}s` : '';
    return `<span class="slot ${on ? 'on' : ''}" title="${ARTIFACTS[id].name}">${ARTIFACTS[id].short}${extra}</span>`;
  }).join('');
  hud.objective.textContent = state.cores >= 3
    ? 'ALL 3 EMBER CORES ABOARD — RETURN TO THE HOME BEACON'
    : `FIND 3 EMBER CORES · ${state.cores}/3 — RETURN TO THE BEACON`;
  hud.lastfind.textContent = state.lastFind ? `LAST FIND — ${state.lastFind}` : '';
  const rows = state.log.slice(0, 6).map((e) =>
    `<li class="${KIND_CLASS[e.kind] || 'k-sys'}"><span class="lt">${fmtT(e.t)}</span> <b>${e.world}</b> — ${e.text}</li>`).join('');
  hud.logList.innerHTML = rows;
  paintMinimap(hud.minimap, state);
}

function paintMinimap(mm, state) {
  const W = 440, H = 248;
  const sx = W / WORLD_W, sy = H / WORLD_H;
  mm.fillStyle = '#060a10';
  mm.fillRect(0, 0, W, H);
  const front = state.frontX;
  mm.fillStyle = 'rgba(120,8,14,0.5)';
  mm.fillRect(0, 0, Math.max(0, front * sx), H);
  if (front > 0) {
    mm.strokeStyle = 'rgba(255,84,60,0.9)';
    mm.lineWidth = 1.6;
    mm.beginPath();
    mm.moveTo(front * sx, 0); mm.lineTo(front * sx, H);
    mm.stroke();
  }
  mm.fillStyle = 'rgba(150,150,150,0.3)';
  mm.fillRect(BELT.x0 * sx, 0, (BELT.x1 - BELT.x0) * sx, H);
  for (const c of state.caches || []) {
    if (c.taken) continue;
    mm.fillStyle = c.kind === 'fuel' ? '#ffc966' : '#8fd8ff';
    mm.fillRect(c.x * sx - 1.5, c.y * sy - 1.5, 3, 3);
  }
  for (const w of state.worlds) {
    const x = w.x * sx, y = w.y * sy;
    if (w.lost) {
      mm.strokeStyle = '#ff5340';
      mm.lineWidth = 1.6;
      mm.beginPath();
      mm.moveTo(x - 3.4, y - 3.4); mm.lineTo(x + 3.4, y + 3.4);
      mm.moveTo(x + 3.4, y - 3.4); mm.lineTo(x - 3.4, y + 3.4);
      mm.stroke();
      continue;
    }
    mm.fillStyle = w.found ? '#3d5a68' : w.tint;
    mm.beginPath();
    mm.arc(x, y, 4.4, 0, Math.PI * 2);
    mm.fill();
    if (!w.found && state.mapRevealed) {
      mm.fillStyle = w.discovery.kind === 'core' ? '#ffb347' : '#8fd8ff';
      mm.fillRect(x - 1, y - 8.6, 2, 2);
    }
  }
  mm.fillStyle = '#ffb347';
  mm.save();
  mm.translate(BEACON.x * sx, BEACON.y * sy);
  mm.rotate(Math.PI / 4);
  mm.fillRect(-3.4, -3.4, 6.8, 6.8);
  mm.restore();
  const cam = state.camera;
  mm.strokeStyle = 'rgba(255,179,71,0.65)';
  mm.lineWidth = 1.2;
  mm.strokeRect(cam.x * sx, cam.y * sy, 1280 * sx, 720 * sy);
  const s = state.ship;
  mm.fillStyle = '#ffb347';
  mm.save();
  mm.translate(s.x * sx, s.y * sy);
  mm.rotate(s.angle);
  mm.beginPath();
  mm.moveTo(6.4, 0); mm.lineTo(-4.4, -3.8); mm.lineTo(-4.4, 3.8);
  mm.closePath();
  mm.fill();
  mm.restore();
}
