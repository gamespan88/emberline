// demo.js — DEMO / ATTRACT states: a normal game feature that drops the
// run into a real, reachable mid-run moment, and the game then plays on
// from there. ?shot=chart opens the full chart; ?shot=scan lands the Long
// Lens banner at Kiln; ?shot=belt threads the asteroid gap; ?shot=beacon
// brings the cutter home with all three cores. Every number here is one a
// real run shows at that time — the states are staged, the game is not.

function markFound(state, id, t, text) {
  const w = state.worlds.find((x) => x.id === id);
  w.found = true;
  state.finds++;
  if (w.discovery.kind === 'core') state.cores++;
  if (w.discovery.artifactId) state.ship.fitted.add(w.discovery.artifactId);
  if (id === 'wick') state.mapRevealed = true;
  state.log.unshift({ t, world: w.name, kind: w.discovery.kind, text: text || w.discovery.title });
  return w;
}

const FOUND_TEXT = {
  tallow: 'FROZEN TANK FARM — +35 fuel',
  wick: "THE PILOT'S SLATE",
  pell: 'COLD-BURN INJECTOR',
  orrin: 'LANTERN WICK',
  kiln: 'LONG LENS',
  sable: 'CHAFF VEIL',
  vael: 'EMBER CORE I + GLIDE CELL',
  gloam: 'EMBER CORE II + MENDER SPOOL',
  thessaly: 'EMBER CORE III + FUEL VEIN',
};

// The front's x at a shot's moment: 4.0 u/s until the Lantern Wick is
// fitted at T+02:32 in the later shots, 3.6 u/s from then on.
function frontAt(t, wickAt) {
  if (!wickAt || t <= wickAt) return -600 + 4 * t;
  return -600 + 4 * wickAt + 3.6 * (t - wickAt);
}

export function applyDemo(state, shot) {
  const ship = state.ship;
  state.log = [{ t: 0, world: 'BEACON', kind: 'sys', text: 'Launch from beacon. Asha dims.' }];
  if (shot === 'chart') {
    // t=2:18 — three near finds banked, scanning Orrin, the chart open.
    state.time = 138;
    state.frontX = frontAt(138, null);
    markFound(state, 'tallow', 41, FOUND_TEXT.tallow);
    markFound(state, 'wick', 79, FOUND_TEXT.wick);
    markFound(state, 'pell', 116, FOUND_TEXT.pell);
    state.score = 600;
    ship.fuel = 58;
    ship.x = 1730; ship.y = 578; ship.angle = -0.7;
    ship.vx = 8; ship.vy = -5; ship.thrusting = true;
    ship.thrustVec = { x: 30, y: -22 };
    ship.trail = [
      { x: 1572, y: 682 }, { x: 1612, y: 654 }, { x: 1652, y: 630 },
      { x: 1690, y: 604 }, { x: 1730, y: 578 },
    ];
    const orrin = state.worlds.find((w) => w.id === 'orrin');
    state.scan = { world: orrin, progress: 0.6 };
    state.chartOpen = true;
  } else if (shot === 'scan') {
    // t=3:05 — the Long Lens banner lands at Kiln; five finds, score 1,000.
    state.time = 185;
    state.frontX = frontAt(185, 152);
    markFound(state, 'tallow', 41, FOUND_TEXT.tallow);
    markFound(state, 'wick', 79, FOUND_TEXT.wick);
    markFound(state, 'pell', 116, FOUND_TEXT.pell);
    markFound(state, 'orrin', 152, FOUND_TEXT.orrin);
    const kiln = markFound(state, 'kiln', 184, FOUND_TEXT.kiln);
    state.score = 1000;
    ship.fuel = 41;
    ship.x = 1922; ship.y = 1218; ship.angle = -2.2;
    ship.vx = 3; ship.vy = 2;
    ship.trail = [
      { x: 1996, y: 1280 }, { x: 1972, y: 1258 }, { x: 1948, y: 1238 }, { x: 1922, y: 1218 },
    ];
    state.cardPayload = { world: kiln, discovery: kiln.discovery, gained: 200 };
    state.cardUntil = state.time + 4;
    state.lastFind = 'KILN — LONG LENS';
  } else if (shot === 'belt') {
    // t=4:45 — threading the belt gap; Tallow is gone, hull clipped twice.
    state.time = 285;
    state.frontX = frontAt(285, 152);
    markFound(state, 'wick', 79, FOUND_TEXT.wick);
    markFound(state, 'pell', 116, FOUND_TEXT.pell);
    markFound(state, 'orrin', 152, FOUND_TEXT.orrin);
    markFound(state, 'kiln', 184, FOUND_TEXT.kiln);
    const tallow = state.worlds.find((w) => w.id === 'tallow');
    tallow.lost = true;
    state.log.unshift({ t: 280, world: 'TALLOW', kind: 'lost', text: 'LOST TO THE DIMMING' });
    state.score = 900;
    ship.fuel = 29;
    ship.hull = 77;
    ship.x = 2402; ship.y = 905; ship.angle = 0.12;
    ship.vx = 55; ship.vy = 4; ship.thrusting = true;
    ship.thrustVec = { x: 48, y: 6 };
    ship.trail = [
      { x: 2230, y: 880 }, { x: 2272, y: 888 }, { x: 2314, y: 894 },
      { x: 2358, y: 900 }, { x: 2402, y: 905 },
    ];
    state.shake = 3;
    state.lastFind = 'KILN — LONG LENS';
  } else if (shot === 'beacon') {
    // t=5:15 — all three cores aboard, under a minute of light left.
    state.time = 315;
    state.frontX = frontAt(315, 152);
    for (const [id, t] of [['tallow', 41], ['wick', 79], ['pell', 116], ['orrin', 152], ['kiln', 184], ['sable', 232], ['vael', 258], ['gloam', 288], ['thessaly', 306]]) {
      markFound(state, id, t, FOUND_TEXT[id]);
    }
    state.score = 3200;
    ship.fuel = 9;
    ship.hull = 41;
    ship.x = 968; ship.y = 872; ship.angle = 2.6;
    ship.vx = -26; ship.vy = 3; ship.thrusting = true;
    ship.thrustVec = { x: -44, y: 5 };
    ship.trail = [
      { x: 1120, y: 850 }, { x: 1078, y: 858 }, { x: 1032, y: 864 }, { x: 968, y: 872 },
    ];
    state.ending = 'win';
    state.lastFind = 'THESSALY — EMBER CORE III + FUEL VEIN';
  }
}
