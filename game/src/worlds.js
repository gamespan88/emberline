// worlds.js — the nine worlds of the Asha system: where they sit, how each is
// drawn so it reads as a place in one frame, and the one discovery each hides.
// The beacon is here too: it is the tenth body on the map, and home.

export const BEACON = { x: 800, y: 900, ring: 120, name: 'HOME BEACON' };

export const WORLDS = [
  {
    id: 'tallow', name: 'TALLOW', type: 'ICE', band: 'near', tint: '#9fd0f0', x: 520, y: 1230, r: 46,
    discovery: {
      kind: 'fuel', title: 'FROZEN TANK FARM', fuel: 35,
      body: 'A convoy froze mid-refuel here, its tanks still sweet. Take what the ice kept for us.',
      effect: '+35 FUEL',
    },
  },
  {
    id: 'wick', name: 'WICK', type: 'ASH', band: 'near', tint: '#c89a6a', x: 1180, y: 620, r: 40,
    discovery: {
      kind: 'lore', title: "THE PILOT'S SLATE",
      body: "Scratched into basalt: a chart of every world's heart, drawn by someone who ran out of time. Their last line reads 'go far, go early.'",
      effect: 'MAP REVEALED — find icons now shown',
    },
  },
  {
    id: 'pell', name: 'PELL', type: 'DUNE', band: 'near', tint: '#eec27f', x: 1350, y: 1280, r: 52,
    discovery: {
      kind: 'artifact', artifactId: 'coldburn', title: 'COLD-BURN INJECTOR',
      body: "A salvage-rig's engine lies half-buried in the dune. Its injector still sips where yours gulps.",
      effect: 'THRUST BURN 5.0 → 3.5 FUEL/S',
    },
  },
  {
    id: 'orrin', name: 'ORRIN', type: 'STORM', band: 'mid', tint: '#9a7fe0', x: 1800, y: 500, r: 60,
    discovery: {
      kind: 'artifact', artifactId: 'wick', title: 'LANTERN WICK',
      body: 'A beacon-lens, still lit, bolted into a hurricane. It holds a little of the light back.',
      effect: 'THE DIMMING SLOWS — 4.0 → 3.6 U/S',
    },
  },
  {
    id: 'kiln', name: 'KILN', type: 'LAVA', band: 'mid', tint: '#ff7a2f', x: 2000, y: 1150, r: 56,
    discovery: {
      kind: 'artifact', artifactId: 'lens', title: 'LONG LENS',
      body: 'A crystal cooled in a magma tube, ground clear as water. It sees twice as far as you can steer.',
      effect: 'SCAN RANGE ×2 — RING 90 → 180',
    },
  },
  {
    id: 'sable', name: 'SABLE', type: 'MOON', band: 'far', tint: '#c9c9d4', x: 2700, y: 1250, r: 38,
    discovery: {
      kind: 'artifact', artifactId: 'veil', title: 'CHAFF VEIL',
      body: "A hull-wrap cut from a dead scout's cloak. Rocks slide off it, and the dark bites softer.",
      effect: 'NO BELT DAMAGE · DIMMING EDGE HALVED',
    },
  },
  {
    id: 'vael', name: 'VAEL', type: 'CRYSTAL', band: 'far', tint: '#5fd8e8', x: 3000, y: 300, r: 54,
    discovery: {
      kind: 'core', coreIndex: 1, artifactId: 'glide', title: 'EMBER CORE I + GLIDE CELL',
      body: 'The core hangs in the crystal like a held breath. Beside it, a cell of cold charge that remembers how to coast.',
      effect: 'EMBER CORE 1/3 · PRESS F FOR 60S FREE THRUST',
    },
  },
  {
    id: 'gloam', name: 'GLOAM', type: 'GAS GIANT', band: 'far', tint: '#e87ab0', x: 2950, y: 900, r: 70,
    discovery: {
      kind: 'core', coreIndex: 2, artifactId: 'mender', title: 'EMBER CORE II + MENDER SPOOL',
      body: "The core pulses under a thousand miles of pink cloud, slow as a sleeper's heart. A repair-spool floats in its wake, still wound.",
      effect: 'EMBER CORE 2/3 · ONE HULL WOUND FORGIVEN',
    },
  },
  {
    id: 'thessaly', name: 'THESSALY', type: 'RINGED', band: 'far', tint: '#5fd8a8', x: 3050, y: 1550, r: 50,
    discovery: {
      kind: 'core', coreIndex: 3, fuel: 30, title: 'EMBER CORE III + FUEL VEIN',
      body: 'The last core sits in the ring-dust like a coal in ash. The ring itself is frozen propellant, and it is yours.',
      effect: 'EMBER CORE 3/3 · +30 FUEL',
    },
  },
];

export function worldById(id) {
  return WORLDS.find((w) => w.id === id);
}

// --- Drawing -------------------------------------------------------------
// Each painter draws one world centred on (0,0) in local space; the caller
// translates. `t` is seconds since launch (for flicker and slow swirls),
// `found` dims a world whose discovery has been taken, `lost` is never
// called — swallowed worlds are not drawn at all.

function disc(ctx, r, inner, outer) {
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
}

function shade(ctx, r) {
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.arc(r * 0.34, r * 0.3, r * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(0, -r, r, r * 2);
  ctx.restore();
}

const PAINTERS = {
  tallow(ctx, w, t) {
    ctx.save();
    ctx.shadowColor = 'rgba(140,220,255,0.8)';
    ctx.shadowBlur = 22;
    disc(ctx, w.r, '#eef8ff', '#7fb4d8');
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    for (const [x0, y0, x1, y1, x2, y2] of [[-30, -18, -8, -2, -16, 22], [6, -30, 16, -8, 30, -14], [-4, 12, 12, 24, 26, 30]]) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x1, y1, x2, y2);
      ctx.stroke();
    }
    shade(ctx, w.r);
  },
  wick(ctx, w, t) {
    disc(ctx, w.r, '#5a4c3e', '#33291f');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(20,16,12,0.55)' : 'rgba(122,98,74,0.4)';
      ctx.fillRect(-w.r, -w.r + i * (w.r * 2 / 5), w.r * 2, w.r * 2 / 5);
    }
    const flick = 0.55 + 0.45 * Math.sin(t * 12.6);
    ctx.fillStyle = `rgba(255,140,40,${0.5 + 0.5 * flick})`;
    ctx.beginPath(); ctx.arc(-14, 8, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,170,60,${0.4 + 0.5 * (1 - flick)})`;
    ctx.beginPath(); ctx.arc(18, -10, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,154,60,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, w.r, -0.9, 0.7);
    ctx.stroke();
  },
  pell(ctx, w) {
    disc(ctx, w.r, '#eec27f', '#c08a3e');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(160,105,40,0.75)' : 'rgba(250,215,150,0.8)';
      ctx.beginPath();
      const y = -w.r + 8 + i * (w.r * 2 - 16) / 5;
      ctx.moveTo(-w.r, y);
      ctx.bezierCurveTo(-w.r * 0.4, y - 9, w.r * 0.4, y + 9, w.r, y - 3);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,190,90,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, w.r + 5, 0, Math.PI * 2);
    ctx.stroke();
    shade(ctx, w.r);
  },
  orrin(ctx, w, t) {
    disc(ctx, w.r, '#4a3480', '#241743');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    const off = (t * 6) % 26;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(122,92,201,0.65)' : 'rgba(200,182,255,0.4)';
      ctx.beginPath();
      ctx.ellipse(Math.sin(i * 2.1 + off * 0.05) * 8, -w.r + i * (w.r * 2 / 5) + 10, w.r * 1.05, 11, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    if (Math.floor(t * 0.66) % 2 === 0 && (t % 1.5) < 0.09) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -w.r + 12);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-12, -2);
      ctx.lineTo(2, 20);
      ctx.stroke();
    }
    ctx.restore();
    shade(ctx, w.r);
  },
  kiln(ctx, w) {
    ctx.save();
    ctx.shadowColor = 'rgba(255,90,31,0.75)';
    ctx.shadowBlur = 26;
    disc(ctx, w.r, '#2a130c', '#0d0503');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = '#ff5a1f';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff7a2f';
    ctx.shadowBlur = 12;
    const cracks = [
      [-40, -30, -12, -8, 4, -26], [-12, -8, 8, 6, 30, -2], [8, 6, 2, 26, 18, 40],
      [-38, 18, -16, 22, -4, 38], [22, -34, 26, -12, 40, -4], [-30, -2, -14, 4, -26, 16],
      [12, 22, 26, 30, 38, 40], [-6, -38, 2, -22, -8, -8],
    ];
    for (const [x0, y0, x1, y1, x2, y2] of cracks) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x1, y1, x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  },
  sable(ctx, w, t) {
    disc(ctx, w.r, '#a8a8b2', '#55555f');
    ctx.fillStyle = 'rgba(30,30,38,0.5)';
    for (const [x, y, r] of [[-14, -8, 9], [10, 4, 12], [-4, 16, 7], [18, -14, 6], [-22, 12, 5], [2, -20, 5], [24, 16, 4]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(230,230,240,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(190,225,255,0.9)';
    ctx.beginPath(); ctx.arc(-w.r * 0.45, -w.r * 0.5, 3, 0, Math.PI * 2); ctx.fill();
    const a = t * 0.7;
    ctx.fillStyle = '#c9c9d4';
    ctx.beginPath(); ctx.arc(Math.cos(a) * 70, Math.sin(a) * 70 * 0.5, 8, 0, Math.PI * 2); ctx.fill();
    shade(ctx, w.r);
  },
  vael(ctx, w, t) {
    disc(ctx, w.r, '#1d4258', '#0b1c28');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    const pulse = 0.4 + 0.18 * Math.sin(t * 2.2);
    const tris = [[-30, -26, 0, -38, -8, -4], [6, -34, 34, -18, 10, -2], [-36, 2, -8, -4, -20, 30],
      [14, 0, 38, 14, 8, 34], [-8, -4, 10, -2, 0, 22], [24, -30, 40, -34, 34, -18],
      [-40, -14, -30, -26, -22, 2], [2, 24, 8, 34, -14, 36], [18, 16, 38, 14, 26, 30]];
    tris.forEach(([x0, y0, x1, y1, x2, y2], i) => {
      ctx.fillStyle = i % 2 ? `rgba(95,232,224,${pulse})` : `rgba(235,255,255,${pulse * 0.8})`;
      ctx.beginPath();
      ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    shade(ctx, w.r);
  },
  gloam(ctx, w) {
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(232,176,200,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 112, 22, 0, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.restore();
    disc(ctx, w.r, '#7a2a4e', '#38101f');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(192,64,122,0.55)' : 'rgba(255,143,181,0.4)';
      ctx.beginPath();
      ctx.ellipse(Math.sin(i * 1.7) * 10, -w.r + i * (w.r * 2 / 6) + 12, w.r * 1.05, 12, 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(232,176,200,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 112, 22, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
    shade(ctx, w.r);
  },
  thessaly(ctx, w) {
    ctx.save();
    ctx.rotate(-0.28);
    ctx.strokeStyle = 'rgba(216,200,154,0.5)';
    ctx.lineWidth = 3;
    for (const rx of [104, 116, 128]) {
      ctx.beginPath(); ctx.ellipse(0, 0, rx, 26, 0, Math.PI, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    disc(ctx, w.r, '#3d8a72', '#173f31');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(154,224,192,0.5)';
      ctx.fillRect(-w.r, -w.r + 14 + i * 30, w.r * 2, 11);
    }
    ctx.restore();
    ctx.save();
    ctx.rotate(-0.28);
    ctx.strokeStyle = 'rgba(232,216,170,0.75)';
    ctx.lineWidth = 3;
    for (const rx of [104, 116, 128]) {
      ctx.beginPath(); ctx.ellipse(0, 0, rx, 26, 0, 0, Math.PI); ctx.stroke();
    }
    ctx.restore();
    shade(ctx, w.r);
  },
};

export function paintWorld(ctx, w, t, found) {
  ctx.save();
  ctx.translate(w.x, w.y);
  // A soft halo so the world sits in the dark like a place, not a sticker.
  const halo = ctx.createRadialGradient(0, 0, w.r * 0.75, 0, 0, w.r * 1.5);
  halo.addColorStop(0, w.tint + '30');
  halo.addColorStop(1, w.tint + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(-w.r * 1.5, -w.r * 1.5, w.r * 3, w.r * 3);
  PAINTERS[w.id](ctx, w, t);
  // A lit rim on the sun-facing edge.
  ctx.strokeStyle = w.tint + 'b3';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, w.r - 1.5, Math.PI * 0.55, Math.PI * 1.45);
  ctx.stroke();
  // An unclaimed Ember Core burns at the heart of its world.
  if (w.discovery.kind === 'core' && !found) {
    const pulse = 0.7 + 0.3 * Math.sin(t * 3);
    ctx.save();
    ctx.shadowColor = '#ffd166';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffd166';
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,209,102,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 11 + 2 * Math.sin(t * 3), 0, Math.PI * 2);
    ctx.stroke();
  }
  if (found) {
    ctx.fillStyle = 'rgba(6,10,14,0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
