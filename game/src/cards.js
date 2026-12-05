// cards.js — the two panels that punctuate a run: the DISCOVERY CARD that
// lands when a scan completes (title, the log's two sentences, the effect
// line), and the END PANEL that closes the run, win or lose, with the tally
// and the pilot's rank.

import { SCORE, rankFor } from './config.js';
import { secondsLeft } from './dimming.js';

const KIND_TAG = { fuel: 'SIGNATURE FOUND', artifact: 'ARTIFACT RECOVERED', lore: 'RECORD RECOVERED', core: 'EMBER CORE' };

export function showCard(root, payload) {
  const { world, discovery: d, gained } = payload;
  const coreLine = d.kind === 'core'
    ? `<div class="core-line">CORE ${d.coreIndex}/3 — RETURN TO BEACON WHEN READY</div>` : '';
  root.innerHTML = `
  <div class="card k-${d.kind}">
    <div class="card-top"><span>◆ ${KIND_TAG[d.kind]}</span><span>[${world.name} · ${world.type}]</span></div>
    <h2>${d.title}</h2>
    <p>${d.body}</p>
    <div class="effect">▶ ${d.effect} <span class="gain">+${gained.toLocaleString('en-US')} SCORE</span></div>
    ${coreLine}
  </div>`;
  root.classList.add('show');
}

export function hideCard(root) {
  root.classList.remove('show');
  root.innerHTML = '';
}

export function endTally(state) {
  const won = state.ending === 'win';
  const fuelBanked = won ? Math.floor(state.ship.fuel) * SCORE.fuelBankedPerUnit : 0;
  const timeBonus = won ? Math.floor(secondsLeft(state)) * SCORE.timeBonusPerSecond : 0;
  const winBonus = won ? SCORE.winBonus : 0;
  const total = state.score + fuelBanked + timeBonus + winBonus;
  return { won, fuelBanked, timeBonus, winBonus, total, rank: rankFor(total) };
}

const LOSE_CAUSE = {
  adrift: 'ADRIFT — OUT OF FUEL',
  hull: 'HULL BREACH',
  beacon: 'THE DIMMING TOOK THE BEACON',
  swallowed: 'SWALLOWED BY THE DIMMING',
};

export function showEnd(root, state) {
  const t = endTally(state);
  const lost = state.worlds.filter((w) => w.lost).length;
  const title = t.won ? 'BEACON LIT — THE EMBERLINE HOLDS' : `LANTERN LOST — ${LOSE_CAUSE[state.ending] || 'LOST'}`;
  const dash = '<span class="dash">—</span>';
  root.innerHTML = `
  <div class="endpanel ${t.won ? 'won' : 'lost'}">
    <h1>${title}</h1>
    <div class="cores-row">${[1, 2, 3].map((i) => `<span class="${state.cores >= i ? 'on' : ''}">◆</span>`).join('')}</div>
    <table>
      <tr><td>Worlds scanned</td><td>${state.finds}/9 · lost to the Dimming: ${lost}</td></tr>
      <tr><td>Discoveries &amp; cores</td><td>+${state.score.toLocaleString('en-US')}</td></tr>
      <tr><td>Fuel banked</td><td>${t.won ? '+' + t.fuelBanked : dash}</td></tr>
      <tr><td>Win bonus</td><td>${t.won ? '+' + t.winBonus : dash}</td></tr>
      <tr><td>Time bonus</td><td>${t.won ? '+' + t.timeBonus : dash}</td></tr>
      <tr class="total"><td>TOTAL</td><td>${t.total.toLocaleString('en-US')} · RANK: ${t.rank}</td></tr>
    </table>
    <p class="epitaph">${t.won
      ? 'Three hearts of the star, carried home through the dark. Asha burns on.'
      : `The star dims. Asha remembers you for ${state.finds} ${state.finds === 1 ? 'world' : 'worlds'}.`}</p>
    <div class="again">[R] FLY AGAIN</div>
  </div>`;
  root.classList.add('show');
}
