// banner.js — the DISCOVERY BANNER: when a scan completes, the find lands
// as one large centered card — world name, discovery title, one flavor line
// and the effect — and stays about four seconds, long enough to read at a
// glance. The banner also remembers the run's last find, which the HUD
// keeps on screen as the LAST FIND line after the banner fades.

const KIND_TAG = { fuel: 'SIGNATURE FOUND', artifact: 'ARTIFACT RECOVERED', lore: 'RECORD RECOVERED', core: 'EMBER CORE' };

// The one-line record of a find, for the HUD's LAST FIND strip.
export function lastFindText(payload) {
  return `${payload.world.name} — ${payload.discovery.title}`;
}

export function showBanner(root, payload) {
  const { world, discovery: d, gained } = payload;
  const coreLine = d.kind === 'core'
    ? `<div class="core-line">CORE ${d.coreIndex}/3 — RETURN TO BEACON WHEN READY</div>` : '';
  root.innerHTML = `
  <div class="card banner k-${d.kind}">
    <div class="card-top"><span>◆ ${KIND_TAG[d.kind]}</span><span>[${world.name} · ${world.type}]</span></div>
    <h2>${d.title}</h2>
    <p>${d.body}</p>
    <div class="effect">▶ ${d.effect} <span class="gain">+${gained.toLocaleString('en-US')} SCORE</span></div>
    ${coreLine}
  </div>`;
  root.classList.add('show');
}

export function hideBanner(root) {
  root.classList.remove('show');
  root.innerHTML = '';
}
