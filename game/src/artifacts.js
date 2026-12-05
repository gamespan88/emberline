// artifacts.js — the six artifacts: what they are called in the log and the
// one mechanical change each makes to how the run is flown. Effects are read
// live from the ship's fitted set by ship.js, dimming.js, belt.js and scan.js.

export const ARTIFACTS = {
  coldburn: { name: 'COLD-BURN INJECTOR', short: 'INJECTOR', line: 'Thrust sips instead of gulps.' },
  lens: { name: 'LONG LENS', short: 'LENS', line: 'See farther, scan from the drift.' },
  wick: { name: 'LANTERN WICK', short: 'WICK', line: 'The dark slows to a walk.' },
  mender: { name: 'MENDER SPOOL', short: 'MENDER', line: 'One wound, forgiven.' },
  veil: { name: 'CHAFF VEIL', short: 'VEIL', line: 'Rocks slide off you.' },
  glide: { name: 'GLIDE CELL', short: 'GLIDE', line: 'Burn without cost, once.' },
};

export const ARTIFACT_ORDER = ['coldburn', 'lens', 'wick', 'mender', 'veil', 'glide'];

// The find icon the Pilot's Slate reveals for each world, by discovery kind.
export const FIND_ICON = { fuel: '⛽', artifact: '⬡', lore: '✎', core: '◆' };
