// main.js — the loop and the state machine: build a run, step the ship, the
// scan, the belt, the caches and the Dimming, watch for the endings, and
// paint. ?shot= states (demo.js) drop the run into a real mid-run moment
// and the game then plays on from there.

import { BEACON, WORLDS } from './worlds.js';
import { makeShip, stepShip, fireGlide, damage, speedOf } from './ship.js';
import { makeBelt, stepBelt, collideBelt } from './belt.js';
import { makeCaches, stepCaches } from './caches.js';
import { makeStars, makeNebulae, makeDust, cameraFor, paint } from './render.js';
import { stepScan } from './scan.js';
import { stepFront, edgeRate, isSwallowed } from './dimming.js';
import { buildHud, paintHud } from './hud.js';
import { showBanner, hideBanner, lastFindText } from './banner.js';
import { buildChart, openChart, closeChart } from './chart.js';
import { showEnd } from './cards.js';
import { makeInput } from './input.js';
import { mulberry32 } from './random.js';
import { applyDemo } from './demo.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);

export function newRun(runSeed) {
  const rng = mulberry32(runSeed);
  const ship = makeShip(BEACON.x, BEACON.y - 190);
  ship.angle = -Math.PI / 2;
  return {
    time: 0,
    ship,
    worlds: WORLDS.map((w) => ({ ...w, found: false, lost: false })),
    belt: makeBelt(rng),
    caches: makeCaches(),
    stars: makeStars(rng),
    nebulae: makeNebulae(rng),
    dust: makeDust(rng),
    scan: { world: null, progress: 0 },
    log: [{ t: 0, world: 'BEACON', kind: 'sys', text: 'Launch from beacon. Asha dims.' }],
    finds: 0, cores: 0, score: 0,
    mapRevealed: false,
    chartOpen: false,
    lastFind: null,
    ending: null, endShown: false,
    beltGrace: 0, shake: 0, adriftFor: 0,
    frontX: -600, camera: { x: 0, y: 0 },
    cardUntil: -1,
  };
}

function step(state, input, dt) {
  if (state.ending) return;
  if (state.chartOpen) return; // chart mode pauses the run
  state.time += dt;
  if (input.glidePressed) {
    if (fireGlide(state.ship)) {
      state.log.unshift({ t: state.time, world: 'LANTERN', kind: 'sys', text: 'GLIDE CELL — thrust is free for 60s.' });
    }
    input.glidePressed = false;
  }
  stepShip(state.ship, input, dt);
  stepBelt(state.belt, dt);
  state.beltGrace = Math.max(0, state.beltGrace - dt);
  state.shake = Math.max(0, state.shake - dt * 14);
  collideBelt(state, dt);
  stepCaches(state, dt);
  const found = stepScan(state, dt, speedOf(state.ship));
  if (found) {
    state.cardPayload = found;
    state.cardUntil = state.time + 4; // the banner stays about four seconds
    state.lastFind = lastFindText(found);
    state.flash = 1; // the discovery lands with a flash (render.js paints it)
  }
  if (state.ship.menderSpent && !state.menderLogged) {
    state.menderLogged = true;
    state.log.unshift({ t: state.time, world: 'LANTERN', kind: 'sys', text: 'MENDER SPOOL — one wound, forgiven. Hull restored.' });
  }
  state.flash = Math.max(0, (state.flash || 0) - dt * 2.4);
  const front = stepFront(state, dt);
  // The Dimming takes worlds.
  for (const w of state.worlds) {
    if (!w.found && !w.lost && isSwallowed(w.x - w.r, front)) {
      w.lost = true;
      state.log.unshift({ t: state.time, world: w.name, kind: 'lost', text: 'LOST TO THE DIMMING' });
    }
  }
  // The Dimming bites the ship inside its band.
  const rate = edgeRate(state.ship, state.ship.x, front);
  if (rate > 0) {
    damage(state.ship, rate * dt);
    state.shake = Math.max(state.shake, 2.5);
  }
  // Endings.
  const ship = state.ship;
  if (ship.hull <= 0) state.ending = 'hull';
  else if (isSwallowed(ship.x, front)) state.ending = 'swallowed';
  else if (front > BEACON.x) state.ending = 'beacon';
  else if (ship.fuel <= 0 && speedOf(ship) < 2) {
    state.adriftFor += dt;
    if (state.adriftFor > 3) state.ending = 'adrift';
  } else state.adriftFor = 0;
  if (!state.ending && state.cores >= 3) {
    const d = Math.hypot(ship.x - BEACON.x, ship.y - BEACON.y);
    if (d < BEACON.ring) state.ending = 'win';
  }
  state.camera = cameraFor(ship);
}

function boot() {
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const hud = buildHud(document.getElementById('hud'));
  const cardRoot = document.getElementById('card');
  const endRoot = document.getElementById('endpanel');
  const chart = buildChart(document.getElementById('chart'));
  let state = newRun(seed);
  const shot = params.get('shot');
  if (shot) {
    // A demo state is a real mid-run moment: stage it, then play on.
    applyDemo(state, shot);
    state.camera = cameraFor(state.ship);
    if (state.chartOpen) openChart(chart, state);
    if (state.cardPayload) showBanner(cardRoot, state.cardPayload);
    if (state.ending) showEnd(endRoot, state);
  }
  const input = makeInput();
  // The banner is re-rendered only when a new find lands: rewriting its
  // DOM every frame would restart its drop-in animation and leave it
  // invisible at opacity 0.
  let shownPayload = state.cardPayload || null;
  const toggleChart = () => {
    state.chartOpen = !state.chartOpen;
    if (state.chartOpen) openChart(chart, state);
    else closeChart(chart);
  };
  const chartBtn = document.getElementById('chart-btn');
  if (chartBtn) chartBtn.addEventListener('click', toggleChart);
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc > 0) {
      const dt = Math.min(acc, 1 / 60);
      step(state, input, dt);
      acc -= dt;
    }
    if (input.chartPressed) {
      input.chartPressed = false;
      toggleChart();
    }
    if (input.restartPressed) {
      input.restartPressed = false;
      if (state.chartOpen) closeChart(chart);
      state = newRun(seed);
      shownPayload = null;
      hideBanner(cardRoot);
      endRoot.classList.remove('show');
      endRoot.innerHTML = '';
    }
    paint(ctx, state);
    paintHud(hud, state);
    if (state.cardPayload && state.time < state.cardUntil) {
      if (shownPayload !== state.cardPayload) {
        shownPayload = state.cardPayload;
        showBanner(cardRoot, state.cardPayload);
      }
    } else if (state.cardPayload) {
      state.cardPayload = null;
      shownPayload = null;
      hideBanner(cardRoot);
    }
    if (state.ending && !state.endShown) {
      state.endShown = true;
      showEnd(endRoot, state);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

boot();
