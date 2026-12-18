// Burgwerk – Bedienung, Karte, Speichern. Ändert Spielwerte nur über SPIEL.*
{
const D = DATEN, S = SPIEL, Gr = GRAFIK, F = Gr.F;
const TEMPO = window.BW_TEMPO || 1;
const LS = 'burgwerk-spielstand';
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const zahl = n => Math.floor(n).toLocaleString('de-DE');
const dauer = s => { s = Math.ceil(s); if (s < 60) return s + ' s'; const m = Math.floor(s / 60); if (m < 60) return m + ' min' + (s % 60 && m < 10 ? ' ' + (s % 60) + ' s' : ''); const h = Math.floor(m / 60); return h + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };

let s;                       // Spielstand
let ui = { reiter: 'karte', platz: null, setzen: null, kat: 'alle', auswahl: null };
let geaendert = true;

// ---------- Symbole ----------
const ICO = {
  gold: '<circle cx="9" cy="9" r="7" fill="#ffcf3f" stroke="#4a3020" stroke-width="1.6"/><path d="M9 5v8" stroke="#b8862a" stroke-width="1.6"/>',
  holz: '<rect x="1.5" y="5.5" width="15" height="7" rx="3.5" fill="#b07a46" stroke="#4a3020" stroke-width="1.6"/><ellipse cx="14" cy="9" rx="2" ry="2.6" fill="#e7c38a" stroke="#4a3020" stroke-width="1"/>',
  stein: '<path d="M2 14l2-7 5-4 6 4 1 7z" fill="#c2bdb3" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/>',
  fleisch: '<path d="M4 11c-2-4 1-8 5-8s7 3 6 7-6 6-9 3z" fill="#d46a5a" stroke="#4a3020" stroke-width="1.6"/><path d="M5 12l-3 3" stroke="#4a3020" stroke-width="2.2" stroke-linecap="round"/><circle cx="9" cy="8" r="1.6" fill="#f6d1c4"/>',
  leute: '<circle cx="9" cy="5.5" r="3.2" fill="#f2c9a0" stroke="#4a3020" stroke-width="1.6"/><path d="M3 17c0-4.5 2.5-7 6-7s6 2.5 6 7z" fill="#5c6f8f" stroke="#4a3020" stroke-width="1.6"/>',
  froh: '<circle cx="9" cy="9" r="7" fill="#9fdc6a" stroke="#4a3020" stroke-width="1.6"/><circle cx="6.5" cy="7.5" r="1" fill="#4a3020"/><circle cx="11.5" cy="7.5" r="1" fill="#4a3020"/><path d="M5.5 10.5q3.5 3.5 7 0" fill="none" stroke="#4a3020" stroke-width="1.6"/>',
  mies: '<circle cx="9" cy="9" r="7" fill="#f0b45a" stroke="#4a3020" stroke-width="1.6"/><circle cx="6.5" cy="7.5" r="1" fill="#4a3020"/><circle cx="11.5" cy="7.5" r="1" fill="#4a3020"/><path d="M5.5 12.5q3.5 -2.5 7 0" fill="none" stroke="#4a3020" stroke-width="1.6"/>',
  bretter: '<rect x="1" y="4" width="16" height="3.5" fill="#d39a5e" stroke="#4a3020" stroke-width="1.4"/><rect x="2" y="7.5" width="15" height="3.5" fill="#b07a46" stroke="#4a3020" stroke-width="1.4"/><rect x="1" y="11" width="16" height="3.5" fill="#d39a5e" stroke="#4a3020" stroke-width="1.4"/>',
  getreide: '<path d="M9 17V5" stroke="#4a3020" stroke-width="1.6"/><g fill="#e7c15a" stroke="#4a3020" stroke-width="1.2"><ellipse cx="7" cy="6" rx="1.8" ry="3" transform="rotate(-25 7 6)"/><ellipse cx="11" cy="6" rx="1.8" ry="3" transform="rotate(25 11 6)"/><ellipse cx="7" cy="10.5" rx="1.8" ry="3" transform="rotate(-25 7 10.5)"/><ellipse cx="11" cy="10.5" rx="1.8" ry="3" transform="rotate(25 11 10.5)"/><ellipse cx="9" cy="3" rx="1.6" ry="2.6"/></g>',
  mehl: '<path d="M4 16c-1.5-6 0-9 2-10l-1-2h8l-1 2c2 1 3.5 4 2 10z" fill="#f1e6cf" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 6h6" stroke="#4a3020" stroke-width="1.4"/>',
  brot: '<path d="M2 12c0-5 3.5-7 7-7s7 2 7 7c0 2-1 3-2 3H4c-1 0-2-1-2-3z" fill="#d9a45a" stroke="#4a3020" stroke-width="1.6"/><path d="M6 8l1.5 2.5M9 7.5l1.5 2.5M12 8l1.5 2.5" stroke="#8d5e33" stroke-width="1.3"/>',
  wolle: '<circle cx="9" cy="9.5" r="6.5" fill="#fbf7ee" stroke="#4a3020" stroke-width="1.6"/><path d="M4 8q5-3 10 1M3.5 11.5q5-3 11 0M6 15q4-3 8-1" fill="none" stroke="#c9b99a" stroke-width="1.2"/>',
  kleidung: '<path d="M6 2l-5 4 2 3 2-1v9h8V8l2 1 2-3-5-4q-3 3-6 0z" fill="#6b8fd4" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/>',
  wasser: '<path d="M9 2c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z" fill="#5fb3e6" stroke="#4a3020" stroke-width="1.6"/>',
  kapelle: '<path d="M4 17V9l5-4 5 4v8z" fill="#f6e7c8" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/><path d="M9 5V1M7 2.5h4" stroke="#4a3020" stroke-width="1.5"/><path d="M7.5 17v-4a1.5 1.5 0 0 1 3 0v4" fill="#6b4426"/>',
  hopfen: '<path d="M9 2v3" stroke="#4a3020" stroke-width="1.4"/><path d="M9 5c-4 0-5 3-5 5 0 3 2 6 5 7 3-1 5-4 5-7 0-2-1-5-5-5z" fill="#b6d36a" stroke="#4a3020" stroke-width="1.5"/><path d="M5 9h8M5.5 12.5h7" stroke="#6f9a3a" stroke-width="1.2"/>',
  bier: '<path d="M3 5h9v11H3z" fill="#e7c15a" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7h3v6h-3" fill="none" stroke="#4a3020" stroke-width="1.6"/><path d="M2.5 5c0-3 10-3 10 0" fill="#fff" stroke="#4a3020" stroke-width="1.4"/>',
  taverne: '<path d="M3 5h9v11H3z" fill="#e7c15a" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 7h3v6h-3" fill="none" stroke="#4a3020" stroke-width="1.6"/><path d="M2.5 5c0-3 10-3 10 0" fill="#fff" stroke="#4a3020" stroke-width="1.4"/>',
  wachs: '<path d="M9 2l6 3.5v7L9 16l-6-3.5v-7z" fill="#e7c15a" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 6l3 1.7v3.5L9 13l-3-1.8V7.7z" fill="#f6d77a" stroke="#b8862a" stroke-width="1"/>',
  kerzen: '<rect x="6" y="6" width="6" height="11" rx="1" fill="#fbf7ee" stroke="#4a3020" stroke-width="1.6"/><path d="M9 6V4" stroke="#4a3020" stroke-width="1.2"/><path d="M9 0.5c2 2 1.5 3.5 0 4-1.5-.5-2-2 0-4z" fill="#ffcf3f" stroke="#b8862a" stroke-width=".8"/>',
  voll: '<rect x="2" y="5" width="14" height="11" fill="#d39a5e" stroke="#4a3020" stroke-width="1.6"/><path d="M2 5l3-3h8l3 3" fill="#b07a46" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 9h8M5 12h8" stroke="#4a3020" stroke-width="1.3"/>',
  streik: '<path d="M3 15V6h12v9z" fill="#fff" stroke="#4a3020" stroke-width="1.6"/><path d="M9 6V2" stroke="#4a3020" stroke-width="1.6"/><path d="M6 9l6 4M12 9l-6 4" stroke="#b8432c" stroke-width="2"/>',
  uhr: '<circle cx="9" cy="9" r="7" fill="#fff" stroke="#4a3020" stroke-width="1.6"/><path d="M9 5v4l3 2" fill="none" stroke="#4a3020" stroke-width="1.6"/>'
};
const ico = k => `<svg class="ico" viewBox="0 0 18 18">${ICO[k] || ''}</svg>`;
const warenName = w => w === 'gold' ? 'Gold' : w === 'taverne' ? 'Bier aus der Taverne' : (D.WAREN[w] ? D.WAREN[w].name : w);
const komma = n => n.toFixed(1).replace('.', ',');
const erzeuger = w => Object.keys(D.GEBAEUDE).find(b => D.GEBAEUDE[b].ware === w);
// Sprechblase über einem Gebäude (Weltkoordinaten relativ zum Bauplatz)
const blase = (inhalt, rot) => `<g transform="translate(0,-64)"><g class="blase"><path d="M-17,-34h34a6,6 0 0 1 6,6v18a6,6 0 0 1-6,6h-11l-6,8l-6,-8h-11a6,6 0 0 1-6,-6v-18a6,6 0 0 1 6,-6z" fill="#fff" stroke="${rot ? '#b8432c' : F.st}" stroke-width="2.4"/><g transform="translate(-12,-31) scale(1.35)">${inhalt}</g>${rot ? '<g transform="translate(19,-33)"><circle r="8" fill="#b8432c" stroke="#fff" stroke-width="2"/><path d="M0,-4.5V1M0,3.5v.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>' : ''}</g></g>`;
const NAV = [
  ['karte', 'Karte', '<path d="M2 5l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#9ccf6a" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 3v14M14 5v14" stroke="#4a3020" stroke-width="1.2"/>'],
  ['bauen', 'Bauen', '<path d="M3 19l9-9" stroke="#7a5130" stroke-width="3" stroke-linecap="round"/><path d="M9 4l7-1 3 3-1 3-4-1-3 3-3-3 3-3z" fill="#8f8a80" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/>'],
  ['lager', 'Lager', '<rect x="3" y="8" width="16" height="11" fill="#d39a5e" stroke="#4a3020" stroke-width="1.6"/><path d="M2 9l9-6 9 6" fill="#d4553b" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 19v-6h6v6" fill="none" stroke="#4a3020" stroke-width="1.4"/>'],
  ['krone', 'Krone', '<path d="M3 17l-1-10 5 4 4-7 4 7 5-4-1 10z" fill="#ffcf3f" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/>'],
  ['reich', 'Reich', '<path d="M5 20V3" stroke="#4a3020" stroke-width="2"/><path d="M5 4h12l-3 4 3 4H5z" fill="#d4553b" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/>']
];

// ---------- Karte: Ansicht, Ziehen, Zoomen ----------
const svg = $('karte'), welt = $('welt');
let ansicht = { x: 80, y: 200, w: 440 };
function maxW() { const r = svg.getBoundingClientRect(); return Math.min(760, 1260 * Math.max(1, r.width) / Math.max(1, r.height)); }
function ansichtSetzen() {
  const r = svg.getBoundingClientRect(), quer = r.height / Math.max(1, r.width);
  ansicht.w = Math.max(220, Math.min(maxW(), ansicht.w));
  const h = ansicht.w * quer;
  ansicht.x = Math.max(-260, Math.min(860 - ansicht.w, ansicht.x));
  ansicht.y = Math.max(-200, Math.min(1060 - h, ansicht.y));
  svg.setAttribute('viewBox', `${ansicht.x} ${ansicht.y} ${ansicht.w} ${h}`);
}
const zeiger = new Map(); let start = null, bewegt = false;
svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY }); bewegt = false; start = { ans: { ...ansicht }, p: [...zeiger.values()].map(p => ({ ...p })) }; });
svg.addEventListener('pointermove', e => {
  if (!zeiger.has(e.pointerId)) return;
  zeiger.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const r = svg.getBoundingClientRect(), k = start.ans.w / r.width, p = [...zeiger.values()];
  if (p.length === 1 && start.p.length === 1) {
    const dx = p[0].x - start.p[0].x, dy = p[0].y - start.p[0].y;
    if (Math.hypot(dx, dy) > 8) bewegt = true;
    if (bewegt) { ansicht.x = start.ans.x - dx * k; ansicht.y = start.ans.y - dy * k; ansichtSetzen(); }
  } else if (p.length >= 2 && start.p.length >= 2) {
    bewegt = true;
    const d0 = Math.hypot(start.p[0].x - start.p[1].x, start.p[0].y - start.p[1].y), d1 = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    const m0 = { x: (start.p[0].x + start.p[1].x) / 2 - r.left, y: (start.p[0].y + start.p[1].y) / 2 - r.top };
    const m1 = { x: (p[0].x + p[1].x) / 2 - r.left, y: (p[0].y + p[1].y) / 2 - r.top };
    const wx = start.ans.x + m0.x * k, wy = start.ans.y + m0.y * k;
    ansicht.w = start.ans.w * d0 / Math.max(10, d1);
    const k2 = Math.max(220, Math.min(maxW(), ansicht.w)) / r.width;
    ansicht.x = wx - m1.x * k2; ansicht.y = wy - m1.y * k2; ansichtSetzen();
  }
});
const loslassen = e => {
  if (!zeiger.has(e.pointerId)) return;
  zeiger.delete(e.pointerId);
  if (!bewegt && zeiger.size === 0 && e.type === 'pointerup') {
    const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest('[data-p],[data-g]');
    if (g && g.dataset.g) gebietTippen(g.dataset.g); else tippen(g ? g.dataset.p : null);
  }
  start = { ans: { ...ansicht }, p: [...zeiger.values()].map(p => ({ ...p })) };
};
svg.addEventListener('pointerup', loslassen); svg.addEventListener('pointercancel', loslassen);
svg.addEventListener('wheel', e => { e.preventDefault(); const f = e.deltaY > 0 ? 1.1 : 0.9, r = svg.getBoundingClientRect(), k = ansicht.w / r.width; const wx = ansicht.x + (e.clientX - r.left) * k, wy = ansicht.y + (e.clientY - r.top) * k; ansicht.w *= f; const k2 = Math.max(220, Math.min(maxW(), ansicht.w)) / r.width; ansicht.x = wx - (e.clientX - r.left) * k2; ansicht.y = wy - (e.clientY - r.top) * k2; ansichtSetzen(); }, { passive: false });
new ResizeObserver(ansichtSetzen).observe(svg);

// Was über einem Gebäude als Sprechblase erscheint
function blaseFuer(id) {
  const z = s.zuletzt, p = s.plaetze[id]; if (!z || !p || p.lvl < 1) return '';
  const zs = z.zustand[id] || '';
  if (zs.startsWith('mangel:')) return blase(ICO[zs.slice(7)] || '', true);
  if (zs === 'voll') return blase(ICO.voll, true);
  if (p.b === 'huette' && z.hausFehlt && z.hausFehlt[id]) return blase(ICO[z.hausFehlt[id]], false);
  return '';
}
function karteZeichnen() {
  const teile = Gr.deko(D.PLAETZE);
  const strich = `stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round"`;
  for (const pl of D.PLAETZE) {
    const p = s.plaetze[pl.id];
    let inner = '';
    const gewaehlt = ui.auswahl === pl.id;
    if (gewaehlt) inner += `<ellipse cx="0" cy="2" rx="32" ry="14" fill="#ffcf3f88" stroke="#b8432c" stroke-width="2"/>`;
    if (p) {
      const lvl = p.bau ? (p.lvl || 0) : p.lvl;
      inner += `<g transform="scale(1.7)">` + (lvl > 0 ? Gr.G[p.b](lvl, p.fw, p.bh) : '') + (p.bau ? Gr.geruest(1 - p.bau.rest / Math.max(1, p.bau.gesamt)) : '') + `</g>`;
      if (p.pause) inner += `<g transform="translate(22,-58)"><circle r="10" fill="#fff" stroke="${F.st}" stroke-width="2"/><path d="M-3,-5V5M3,-5V5" stroke="${F.st}" stroke-width="2.6"/></g>`;
      else if (!p.bau) inner += blaseFuer(pl.id);
    } else if (!S.platzOffen(s, pl)) {
      inner += `<g opacity=".6"><ellipse rx="20" ry="10" fill="#ffffff44" stroke="${F.st}" stroke-dasharray="3 3"/><path d="M-4,-2v-3a4,4 0 0 1 8,0v3M-6,-2h12v8h-12z" fill="#fff" stroke="${F.st}" stroke-width="1.4"/></g>`;
    } else {
      const passt = ui.setzen ? D.GEBAEUDE[ui.setzen].platz === pl.typ : false;
      inner += `<g class="${passt ? 'puls' : ''}" opacity="${ui.setzen && !passt ? .35 : 1}">${Gr.platzMarke(pl.typ, passt)}</g>`;
    }
    inner += `<circle r="30" cy="-12" fill="transparent" stroke="none"/>`;
    teile.push([pl.y, `<g class="platz" data-p="${pl.id}" transform="translate(${pl.x},${pl.y})" ${strich}>${inner}</g>`]);
  }
  teile.sort((a, b) => a[0] - b[0]);
  // Noch nicht erschlossene Gebiete: gestrichelte Grenze und Schild
  let schilder = '', grenzen = '';
  for (const id in D.GEBIETE) {
    const g = D.GEBIETE[id], st = s.gebiete[id];
    if (st && st.fertig) continue;
    grenzen += Gr.gebietGrenze(g.form);
    const art = st ? 'erkunden' : (g.gesperrt || s.rang < g.ab) ? 'zu' : 'offen';
    const f = st ? 1 - st.rest / Math.max(1, st.gesamt) : 0;
    schilder += `<g class="platz" data-g="${id}" transform="translate(${g.form.x},${g.form.y + 20})" ${strich}><rect x="-70" y="-60" width="140" height="70" fill="transparent" stroke="none"/>${Gr.gebietSchild(g.name, art, f)}</g>`;
  }
  welt.innerHTML = Gr.landschaft({ sumpfTrocken: !!(s.gebiete.sumpf && s.gebiete.sumpf.fertig) }) + grenzen + `<g ${strich}>` + teile.map(t => t[1]).join('') + '</g>' + schilder;
  kartenStand = kartenSignatur();
}
let kartenStand = '';
function kartenSignatur() {
  const z = s.zuletzt;
  return JSON.stringify([Object.keys(s.plaetze).map(id => { const p = s.plaetze[id]; return [id, p.lvl, p.fw, p.bh, p.bau ? Math.round(20 * p.bau.rest / Math.max(1, p.bau.gesamt)) : -1, p.pause]; }),
    Object.keys(s.plaetze).map(blaseFuer).map(x => x.length), Object.entries(s.gebiete).map(([k, g]) => [k, g.fertig || Math.round(20 * g.rest / g.gesamt)]), s.rang, z ? 1 : 0]);
}

// ---------- Tippen auf die Karte ----------
function tippen(id) {
  if (!id) { if (ui.setzen) return; if (ui.reiter === 'info') schliessen(); return; }
  const pl = S.platz(id), p = s.plaetze[id];
  if (ui.setzen) {
    if (p || D.GEBAEUDE[ui.setzen].platz !== pl.typ || !S.platzOffen(s, pl)) return toast('Dieses Gebäude passt hier nicht');
    const f = S.bauen(s, id, ui.setzen);
    if (f) return toast(f);
    toast(D.GEBAEUDE[ui.setzen].name + ' wird gebaut'); ui.setzen = null; hinweis(); allesNeu(); return;
  }
  if (p) { ui.auswahl = id; oeffnen('info'); return; }
  if (pl.gebiet && !S.platzOffen(s, pl)) return gebietTippen(pl.gebiet);
  if (!S.platzOffen(s, pl)) return toast(D.PLATZNAME[pl.typ] + ': ab Rang ' + D.RAENGE[pl.ab].name);
  ui.platz = id; oeffnen('bauen');
}

function gebietTippen(id) {
  if (ui.setzen) return;
  ui.gebiet = id; ui.auswahl = null; oeffnen('gebiet');
  const f = D.GEBIETE[id].form; zentrieren(f.x, f.y + 120);
}

// ---------- Leisten ----------
function hudZeichnen() {
  const r = S.raten(s), cap = S.lagerPlatz(s);
  const w = k => `<span class="chip${s.waren[k] >= cap ? ' voll' : ''}">${ico(k)}${zahl(s.waren[k])}</span>`;
  let warn = '';
  if (S.streik(s)) warn += `<span class="chip warn">${ico('streik')}Streik</span>`;
  else if (S.wegzug(s) > 0) warn += `<span class="chip warn">${ico('leute')}Wegzug</span>`;
  else if (s.unmut > 0) warn += `<span class="chip warn">${ico('mies')}Unmut</span>`;
  $('hud').innerHTML = `<span class="chip">${ico('gold')}${zahl(s.gold)}</span>${w('holz')}${w('stein')}${s.rang >= 1 ? w('bretter') : ''}${w('fleisch')}<span class="chip">${ico('leute')}${r.ew}</span><span class="chip">${ico(s.zufrieden >= .6 ? 'froh' : 'mies')}${Math.round(s.zufrieden * 100)} %</span>${warn}`;
}
function leisteZeichnen() {
  const an = ui.reiter === 'info' ? 'karte' : ui.reiter;
  $('leiste').innerHTML = NAV.map(([id, n, i]) => `<button data-r="${id}" class="${an === id ? 'an' : ''}" aria-label="${n}"><i><svg viewBox="0 0 22 22">${i}</svg></i>${n}</button>`).join('');
  document.documentElement.style.setProperty('--leiste', $('leiste').offsetHeight + 'px');
}
$('leiste').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r; if (r === 'karte' || r === ui.reiter) schliessen(); else { ui.platz = null; oeffnen(r); } });

// ---------- Blatt (Bauen, Krone, Reich) und geteiltes Feld (Lager, Info) ----------
function zentrieren(x, y) { const r = svg.getBoundingClientRect(), h = ansicht.w * r.height / Math.max(1, r.width); ansicht.x = x - ansicht.w / 2; ansicht.y = y - h / 2; ansichtSetzen(); }
function oeffnen(r) { ui.reiter = r; ui.setzen = null; if (r !== 'info') ui.auswahl = null; if (r !== 'gebiet') ui.gebiet = null; hinweis(); allesNeu(); if (r === 'info') { const pl = S.platz(ui.auswahl); zentrieren(pl.x, pl.y - 25); } }
function schliessen() { ui.reiter = 'karte'; ui.platz = null; ui.auswahl = null; ui.gebiet = null; allesNeu(); }
$('blattZu').onclick = schliessen; $('teilZu').onclick = schliessen;

function kostenHtml(k) {
  const teile = Object.entries(k).filter(([, v]) => v > 0);
  if (!teile.length) return '<span>kostenlos</span>';
  return teile.map(([r, v]) => { const hat = r === 'gold' ? s.gold : s.waren[r]; return `<span class="${hat < v ? 'fehlt' : ''}">${ico(r)}${zahl(v)}</span>`; }).join('');
}
function bild(b, lvl = 1, fw, bh) { return `<svg viewBox="-34 -46 68 56"><g stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round">${Gr.G[b](lvl, fw, bh)}</g></svg>`; }

function bauenHtml() {
  const pl = ui.platz ? S.platz(ui.platz) : null;
  const kats = [['alle', 'Alle'], ['rohstoffe', 'Rohstoffe'], ['nahrung', 'Nahrung'], ['handwerk', 'Handwerk'], ['wohnen', 'Wohnen'], ['dienste', 'Dienste']];
  let h = pl ? `<p class="text">${esc(D.PLATZNAME[pl.typ])}: Diese Gebäude passen hierher.</p>` : `<div class="kats">${kats.map(([k, n]) => `<button data-k="${k}" class="${ui.kat === k ? 'an' : ''}">${n}</button>`).join('')}</div>`;
  const liste = Object.entries(D.GEBAEUDE).filter(([, g]) => !g.fest && (pl ? g.platz === pl.typ : ui.kat === 'alle' || g.kat === ui.kat));
  h += '<div class="karten">';
  const zuFrueh = ([, g]) => g.ab && s.rang < g.ab;
  for (const [b, g] of liste.filter(x => !zuFrueh(x))) {
    const k = S.kosten(b, 1), ok = S.bezahlbar(s, k);
    h += `<button class="karte${ok ? '' : ' zu-teuer'}" data-b="${b}">${bild(b)}${esc(g.name)}<small class="kosten" style="justify-content:center">${kostenHtml(k)}</small><small>${ico('uhr')} ${dauer(S.bauzeit(b, 1))}</small></button>`;
  }
  for (const [b, g] of liste.filter(x => zuFrueh(x))) h += `<div class="karte gesperrt">${bild(b)}${esc(g.name)}<small>ab ${esc(D.RAENGE[g.ab].name)}</small></div>`;
  if (!pl) for (const g of D.GESPERRT.filter(g => ui.kat === 'alle' || g.kat === ui.kat)) h += `<div class="karte gesperrt"><svg viewBox="-34 -46 68 56"><path d="M-8,-14v-6a8,8 0 0 1 16,0v6M-12,-14h24v18h-24z" fill="#fff" stroke="${F.st}" stroke-width="2"/></svg>${esc(g.name)}<small>ab ${esc(g.ab)}</small></div>`;
  h += '</div>';
  if (!liste.length) h += '<p class="leer">Hier passt im Moment nichts.</p>';
  return h;
}
$('blattInhalt').addEventListener('click', e => {
  const gb = e.target.closest('[data-gebiet]'); if (gb) { gebietTippen(gb.dataset.gebiet); return; }
  const a = e.target.closest('[data-a]');
  if (a && a.dataset.a === 'erschliessen') { const f = S.erschliessen(s, ui.gebiet); toast(f || D.GEBIETE[ui.gebiet].name + ' wird erkundet'); allesNeu(); return; }
  if (a && a.dataset.a === 'aufsteigen') { aufstieg(); return; }
  if (ui.reiter !== 'bauen') return;
  const k = e.target.closest('[data-k]'); if (k) { ui.kat = k.dataset.k; blattZeichnen(); return; }
  const c = e.target.closest('[data-b]'); if (!c) return;
  const b = c.dataset.b;
  if (!S.bezahlbar(s, S.kosten(b, 1))) return toast('Zu wenig Rohstoffe');
  if (ui.platz) { const f = S.bauen(s, ui.platz, b); if (f) return toast(f); toast(D.GEBAEUDE[b].name + ' wird gebaut'); schliessen(); return; }
  const freie = D.PLAETZE.filter(p => p.typ === D.GEBAEUDE[b].platz && S.platzOffen(s, p) && !s.plaetze[p.id]);
  if (!freie.length) return toast('Kein ' + D.PLATZNAME[D.GEBAEUDE[b].platz] + ' frei');
  ui.reiter = 'karte'; ui.setzen = b; hinweis(); allesNeu();
});
function hinweis() {
  const el = $('hinweis');
  if (!ui.setzen) { el.hidden = true; return; }
  el.hidden = false; el.innerHTML = `<span>Wähle einen Platz für: ${esc(D.GEBAEUDE[ui.setzen].name)}</span><button id="abbruch">Abbrechen</button>`;
  $('abbruch').onclick = () => { ui.setzen = null; hinweis(); allesNeu(); };
}

function kroneHtml() {
  const z = S.auftrag(s), R = S.rang(s), A = D.AUFTRAEGE[s.rang];
  let h = `<div class="werte"><div class="wert"><span>Rang</span><b>${esc(R.name)}</b></div><div class="wert"><span>Dein Titel</span><b>${esc(R.titel)}</b></div></div>`;
  if (A) {
    h += `<h3>Auftrag der Krone: ${esc(A.name)}</h3>`;
    for (const x of z) h += `<div class="ziel"><span>${esc(x.text)}</span><span class="${x.ok ? 'ok' : ''}">${zahl(Math.min(x.wert, x.ziel))} / ${x.ziel}${x.ok ? ' ✓' : ''}</span><div class="balken"><i style="width:${Math.min(100, x.wert / x.ziel * 100)}%"></i></div></div>`;
    if (s.auftragFertig) {
      const f = S.kannAufsteigen(s), n = D.RAENGE[s.rang + 1];
      h += f ? `<p class="text ok">Auftrag erfüllt! ${esc(f)}.</p>` : `<button class="knopf" data-a="aufsteigen">Aufsteigen zum ${esc(n.name)}</button>`;
    } else h += `<p class="text">Erfülle alle Ziele, dann steigt dein ${esc(R.name)} zum ${esc(D.RAENGE[s.rang + 1].name)} auf.</p>`;
  }
  if (s.unmut > 0) {
    const u = D.CFG.unmut;
    h += `<p class="text warnung">${S.streik(s) ? 'Deine Bewohner streiken: Betriebe arbeiten nur halb so schnell.' : S.wegzug(s) > 0 ? `${Math.round(S.wegzug(s) * 100)} % deiner Bewohner sind weggezogen.` : 'Deine Bewohner sind unzufrieden. Bleibt das so, ziehen sie weg.'} Mach sie wieder zufrieden (über ${Math.round(u.erholung * 100)} %).</p>`;
  }
  h += `<h3>Wünsche deiner Bewohner</h3>`;
  const e = (s.zuletzt && s.zuletzt.erfuellung) || {};
  for (const w in R.wuensche) { const v = e[w] ?? 1; h += `<div class="zeile"><span style="display:flex;gap:4px;align-items:center">${ico(w)}${esc(D.WUNSCHNAME[w])}</span><div class="balken"><i class="${v < .6 ? 'rot' : ''}" style="width:${v * 100}%"></i></div><span>${Math.round(v * 100)} %</span></div>`; }
  if (R.haus) { const hs = S.hauser(s), fw = hs.filter(id => s.plaetze[id].fw).length; h += `<p class="text">${fw} von ${hs.length} Häusern sind Fachwerkhäuser. Hütten mit ${R.haus.map(warenName).join(' und ')} wachsen zum Fachwerkhaus mit mehr Bewohnern.</p>`; }
  if (R.haus2) { const hs = S.hauser(s), bh = hs.filter(id => s.plaetze[id].bh).length; h += `<p class="text">${bh} von ${hs.length} Häusern sind Bürgerhäuser. Fachwerkhäuser mit Bier aus der Taverne und Kerzen wachsen zum Bürgerhaus.</p>`; }
  h += `<h3>Land erkunden</h3>`;
  for (const id in D.GEBIETE) {
    const g = D.GEBIETE[id], st = s.gebiete[id];
    const info = st && st.fertig ? '<span class="ok">erschlossen ✓</span>' : st ? 'wird erkundet, noch ' + dauer(st.rest) : (g.gesperrt || s.rang < g.ab) ? 'ab ' + esc(D.RAENGE[g.ab].name) : 'bereit';
    h += `<button class="item" data-gebiet="${id}"><span>${esc(g.name)}</span><small>${info}</small></button>`;
  }
  return h;
}
function gebietHtml() {
  const id = ui.gebiet, g = D.GEBIETE[id], st = s.gebiete[id];
  let h = `<p class="text">${esc(g.text || 'Unbekanntes Land.')}</p>`;
  if (st && st.fertig) return h + `<p class="text ok">Erschlossen ✓</p>`;
  if (st) return h + `<h3>Wird erkundet</h3><div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${(1 - st.rest / st.gesamt) * 100}%"></i></div><span>noch ${dauer(st.rest)}</span></div>`;
  if (g.gesperrt || s.rang < g.ab) return h + `<p class="text">Erst ab Rang <b>${esc(D.RAENGE[g.ab].name)}</b>.</p>`;
  const f = S.kannErschliessen(s, id);
  h += `<div class="kosten">${kostenHtml(g.kosten)}<span>${ico('uhr')}${dauer(g.zeit)}</span></div>`;
  h += `<button class="knopf" data-a="erschliessen" ${f ? 'disabled' : ''}>${f ? esc(f) : 'Erschließen'}</button>`;
  return h;
}
function reichHtml() { return `<p class="text">Ab dem Rang <b>Stadt</b> gründest du hier Tochterstädte wie ein Fischerdorf oder eine Bergstadt und legst Handelsrouten an.</p><p class="text">Dein ${esc(S.rang(s).name)} hat noch einen weiten Weg vor sich.</p>`; }

// Netto-Raten pro Minute aus dem letzten Spielschritt: Erzeugung minus Verbrauch durch Bewohner und Betriebe
function bilanz() {
  const z = s.zuletzt || { prod: {}, proBetrieb: {}, verbraucht: {} }, n = {};
  for (const w in D.WAREN) n[w] = (z.prod[w] || 0) - (z.verbraucht[w] || 0);
  for (const id in z.proBetrieb) { const g = D.GEBAEUDE[s.plaetze[id] ? s.plaetze[id].b : ''] ; if (g && g.ein) for (const w in g.ein) n[w] -= z.proBetrieb[id] * g.ein[w]; }
  return n;
}
function ketteHtml(ware, markiere) {
  const z = s.zuletzt || { prod: {}, zustand: {} };
  return `<div class="kette">` + D.KETTEN[ware].map((w, i) => {
    const b = erzeuger(w), ids = Object.keys(s.plaetze).filter(id => s.plaetze[id].b === b && s.plaetze[id].lvl > 0);
    const rot = ids.some(id => /^(mangel|voll)/.test(z.zustand[id] || '')) || (!ids.length);
    return (i ? '<span class="pfeil">›</span>' : '') + `<button class="glied${rot ? ' rot' : ''}${w === markiere ? ' an' : ''}" data-zu="${b}">${bild(b, ids.length ? Math.max(...ids.map(id => s.plaetze[id].lvl)) : 1)}<span>${ico(w)}${esc(D.WAREN[w].name)}</span><small>${ids.length ? '+' + komma(z.prod[w] || 0) + '/min' : 'fehlt'}</small></button>`;
  }).join('') + `</div>`;
}
function lagerHtml() {
  const r = S.raten(s), cap = S.lagerPlatz(s), n = bilanz();
  let h = '';
  for (const w in D.WAREN) {
    if ((D.WAREN[w].ab || 0) > s.rang) continue;
    const netto = n[w];
    h += `<div class="zeile"><span style="display:flex;gap:4px;align-items:center">${ico(w)}${esc(D.WAREN[w].name)}</span><div class="balken"><i class="${netto < -0.05 ? 'rot' : ''}" style="width:${Math.min(100, s.waren[w] / cap * 100)}%"></i></div><span>${zahl(s.waren[w])} · ${netto >= -0.05 ? '+' : '−'}${komma(Math.abs(netto))}/min</span></div>`;
  }
  h += `<p class="text">Platz pro Ware: ${zahl(cap)}. Ist eine Ware voll, hören ihre Betriebe auf, bis wieder Platz ist.</p>`;
  if (s.rang >= 1) { h += `<h3>Ketten</h3>`; for (const k in D.KETTEN) h += ketteHtml(k); }
  const arbeitend = Object.values(r.arbeit).reduce((a, x) => a + x.hat, 0);
  h += `<div class="werte"><div class="wert"><span>Einwohner</span><b>${r.ew}</b></div><div class="wert"><span>Arbeiten</span><b>${arbeitend}</b></div><div class="wert"><span>Ohne Arbeit</span><b>${r.frei}</b></div><div class="wert"><span>Steuern</span><b>+${komma(S.steuer(s, r.ew))}</b><span>Gold pro Minute</span></div>${s.zuletzt && s.zuletzt.marktGold > 0 ? `<div class="wert"><span>Markt</span><b>+${komma(s.zuletzt.marktGold)}</b><span>Gold pro Minute</span></div>` : ''}</div>`;
  const fehlt = Object.values(r.arbeit).reduce((a, x) => a + x.bedarf - x.hat, 0);
  if (fehlt > 0) h += `<p class="text warnung">Es fehlen ${fehlt} Arbeiter. Baue oder vergrößere Hütten, oder pausiere einen Betrieb.</p>`;
  for (const w in r.verbrauch) if (n[w] < -0.05 && s.waren[w] < cap * .2) h += `<p class="text warnung">Es wird mehr ${esc(D.WAREN[w].name)} verbraucht als hergestellt.</p>`;
  return h;
}
function zustandText(id) {
  const z = s.zuletzt, zs = z ? z.zustand[id] || '' : '';
  if (zs.startsWith('mangel:')) return `Fehlt ${esc(warenName(zs.slice(7)))}: der Betrieb wartet auf Nachschub.`;
  if (zs === 'voll') return 'Lager voll: der Betrieb wartet, bis wieder Platz ist.';
  if (zs === 'arbeiter') return 'Keine Arbeiter frei. Baue Hütten für mehr Bewohner.';
  return '';
}
// Engpass-Hinweis: wer liefert die fehlende Ware und wie viel wird gebraucht?
function engpassHtml(id) {
  const z = s.zuletzt, zs = z ? z.zustand[id] || '' : '';
  if (!zs.startsWith('mangel:')) return '';
  const w = zs.slice(7), b = erzeuger(w), r = S.raten(s);
  let bedarf = 0;
  for (const i in r.moeglich) { const g = D.GEBAEUDE[s.plaetze[i].b]; if (g.ein && g.ein[w]) bedarf += r.moeglich[i] * g.ein[w]; }
  const hat = z.prod[w] || 0, name = D.GEBAEUDE[b].name;
  const ids = Object.keys(s.plaetze).filter(i => s.plaetze[i].b === b);
  let h = `<p class="text warnung">${ids.length ? `${esc(name)} liefert ${komma(hat)} ${esc(warenName(w))}/min, gebraucht werden ${komma(bedarf)}. ${esc(name)} ausbauen oder eine weitere bauen.` : `Du hast noch keine ${esc(name)}. Sie liefert ${esc(warenName(w))}.`}</p>`;
  if (ids.length) h += `<button class="knopf zweit" data-zu="${b}">Zur ${esc(name)}</button>`;
  return h;
}
function infoHtml() {
  const id = ui.auswahl, p = s.plaetze[id]; if (!p) return '';
  const g = D.GEBAEUDE[p.b], r = S.raten(s), z = s.zuletzt;
  const text = p.bh ? g.text3 : p.fw ? g.text2 : g.text;
  let h = `<div style="display:flex;gap:10px;align-items:center"><div style="width:84px;flex:none">${bild(p.b, Math.max(1, p.lvl), p.fw, p.bh)}</div><p class="text">${esc(text || '')}</p></div>`;
  const zt = p.lvl > 0 && !p.pause ? zustandText(id) : '';
  if (zt) h += `<p class="text warnung">${zt}</p>`;
  if (S.streik(s) && g.arbeiter) h += `<p class="text warnung">Streik: alle Betriebe arbeiten nur halb so schnell.</p>`;
  h += `<div class="werte">`;
  if (p.lvl > 0) h += `<div class="wert"><span>Stufe</span><b>${p.lvl} / ${g.fest && !g.kosten ? 1 : 5}</b></div>`;
  if (g.arbeiter && p.lvl > 0) { const a = r.arbeit[id] || { hat: 0, bedarf: 0 }; h += `<div class="wert"><span>Arbeiter</span><b>${a.hat} / ${a.bedarf}</b></div><div class="wert"><span>${esc(D.WAREN[g.ware].name)}</span><b>+${komma((z && z.proBetrieb[id]) || 0)}</b><span>pro Minute</span></div>`; }
  if (g.einwohner && p.lvl > 0) h += `<div class="wert"><span>Bewohner</span><b>${S.hausEinwohner(p)}</b>${p.bh ? '' : p.fw ? (S.rang(s).haus2 ? `<span>als Bürgerhaus ${g.einwohner3[p.lvl - 1]}</span>` : '') : `<span>als Fachwerkhaus ${g.einwohner2[p.lvl - 1]}</span>`}</div>`;
  if (g.versorgt && p.lvl > 0) h += `<div class="wert"><span>Versorgt</span><b>${g.versorgt[p.lvl - 1]}</b><span>Einwohner</span></div><div class="wert"><span>Ganze Stadt</span><b>${zahl(S.dienst(s, g.dienst))} / ${r.ew}</b><span>versorgt / Einwohner</span></div>`;
  if (g.platzLager) h += `<div class="wert"><span>Platz pro Ware</span><b>${zahl(g.platzLager[p.lvl - 1])}</b></div>`;
  h += '</div>';
  if (g.ein) h += `<p class="text">Braucht ${Object.entries(g.ein).map(([w, n]) => `${n} ${esc(warenName(w))}`).join(' und ')} für 1 ${esc(warenName(g.ware))}.</p>`;
  // Haus: Wachstum zum Fachwerkhaus bzw. Bürgerhaus
  const R = S.rang(s);
  if (p.b === 'huette' && p.lvl > 0 && R.haus) {
    const ok = z && z.versorgtHaus ? z.versorgtHaus[id] : false, C = D.CFG, fehlt = z && z.hausFehlt ? z.hausFehlt[id] : null;
    const stufe2 = p.fw && R.haus2, ws = stufe2 ? R.haus.concat(R.haus2) : R.haus;
    const ist = p.bh ? 'Bürgerhaus' : p.fw ? 'Fachwerkhaus' : 'Hütte', ziel = stufe2 ? 'Bürgerhaus' : 'Fachwerkhaus';
    const fertig = stufe2 ? p.bh : p.fw, hz = stufe2 ? (p.hz2 || 0) : (p.hz || 0);
    h += `<h3>${fertig ? ist : 'Wachsen zum ' + ziel}</h3><div class="kosten">${ws.map(w => `<span>${ico(w)}${esc(warenName(w))}</span>`).join('')}</div>`;
    if (!fertig) h += ok ? `<div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${Math.min(100, hz / C.hausAufstieg * 100)}%"></i></div><span>noch ${dauer(C.hausAufstieg - hz)}</span></div>`
      : `<p class="text warnung">Hier fehlt ${esc(warenName(fehlt || ws[0]))}: Es reicht noch nicht für alle Häuser.</p>`;
    else h += ok ? `<p class="text ok">Gut versorgt.</p>` : `<p class="text warnung">Fehlt ${esc(warenName(fehlt || ws[0]))}: wird in ${dauer(C.hausAbstieg + hz)} wieder ${p.bh ? 'zum Fachwerkhaus' : 'zur Hütte'}.</p>`;
  }
  // Taverne: Bierverbrauch
  if (g.dienst === 'taverne' && p.lvl > 0) h += `<p class="text">Braucht ${komma(Math.min(S.dienst(s, 'taverne'), r.ew) * D.CFG.bierProEinwohner)} Bier pro Minute für alle Tavernen zusammen. Bier kommt aus der Brauerei.</p>`;
  // Markt: Verkaufsgrenzen in drei Stufen
  if (g.verkauf && p.lvl > 0) h += marktHtml(p);
  // Kette dieses Betriebs
  const kette = Object.keys(D.KETTEN).find(k => D.KETTEN[k].includes(g.ware));
  if (kette && s.rang >= 1) h += `<h3>Kette</h3>` + ketteHtml(kette, g.ware) + engpassHtml(id);
  if (p.bau) {
    h += `<h3>${p.lvl ? 'Ausbau auf Stufe ' + p.bau.ziel : 'Wird gebaut'}</h3><div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${(1 - p.bau.rest / Math.max(1, p.bau.gesamt)) * 100}%"></i></div><span>noch ${dauer(p.bau.rest)}</span></div>`;
  } else if (g.kosten && p.lvl < 5) {
    const k = S.kosten(p.b, p.lvl + 1), f = S.kannAusbauen(s, id);
    h += `<h3>Ausbau auf Stufe ${p.lvl + 1}</h3><div class="kosten">${kostenHtml(k)}<span>${ico('uhr')}${dauer(S.bauzeit(p.b, p.lvl + 1))}</span></div>`;
    h += `<button class="knopf" data-a="ausbau" ${f ? 'disabled' : ''}>${f ? esc(f) : 'Ausbauen'}</button>`;
  } else if (g.kosten) h += `<p class="text ok">Höchste Stufe erreicht.</p>`;
  if (g.arbeiter && p.lvl > 0) h += `<button class="knopf zweit" data-a="pause">${p.pause ? 'Weiterarbeiten lassen' : 'Pausieren (Arbeiter gehen woanders hin)'}</button>`;
  return h;
}
function marktHtml(p) {
  const z = s.zuletzt || {}, cap = S.lagerPlatz(s), g = D.GEBAEUDE.markt;
  let h = `<div class="werte"><div class="wert"><span>Verkauft bis zu</span><b>${g.verkauf[p.lvl - 1]}</b><span>Waren pro Minute</span></div><div class="wert"><span>Einnahmen</span><b>+${komma(z.marktGold || 0)}</b><span>Gold pro Minute</span></div></div>`;
  h += `<h3>Was soll verkauft werden?</h3><div class="mstufen kopf"><span></span><span>Nie</span><span>Ab halb voll</span><span>Ab fast voll</span></div>`;
  for (const w in D.WAREN) {
    if ((D.WAREN[w].ab || 0) > s.rang) continue;
    const st = s.markt[w] || 0, v = (z.marktVerkauf || {})[w];
    h += `<div class="mstufen"><span>${ico(w)}${esc(D.WAREN[w].name)}<small>${komma(D.PREISE[w])} Gold${v ? ' · −' + komma(v) + '/min' : ''}</small></span>${[0, 1, 2].map(k => `<button class="${k === st ? 'an' : ''}" data-markt="${w}:${k}" aria-label="${esc(D.WAREN[w].name)}: ${['nie', 'ab halb voll', 'ab fast voll'][k]}">${['–', '½', '¾'][k]}</button>`).join('')}</div>`;
  }
  h += `<p class="text">½ verkauft über ${zahl(cap * D.CFG.marktGrenze[1])}, ¾ über ${zahl(cap * D.CFG.marktGrenze[2])} Stück.</p>`;
  return h;
}
function zuGebaeude(b) {
  const ids = Object.keys(s.plaetze).filter(i => s.plaetze[i].b === b);
  if (!ids.length) { ui.platz = null; ui.kat = D.GEBAEUDE[b].kat; oeffnen('bauen'); return; }
  const i = ids.indexOf(ui.auswahl), nxt = ids[(i + 1) % ids.length];
  ui.auswahl = nxt; oeffnen('info');
}
$('teilInhalt').addEventListener('click', e => {
  const zu = e.target.closest('[data-zu]'); if (zu) { zuGebaeude(zu.dataset.zu); return; }
  const mk = e.target.closest('[data-markt]'); if (mk) { const [w, k] = mk.dataset.markt.split(':'); S.marktSetzen(s, w, +k); blattZeichnen(); return; }
  const a = e.target.closest('[data-a]'); if (!a) return;
  if (a.dataset.a === 'ausbau') { const f = S.ausbauen(s, ui.auswahl); toast(f || 'Ausbau gestartet'); }
  if (a.dataset.a === 'pause') { S.pause(s, ui.auswahl); toast(s.plaetze[ui.auswahl].pause ? 'Betrieb pausiert' : 'Betrieb arbeitet wieder'); }
  allesNeu();
});

function blattZeichnen() {
  const r = ui.reiter, blatt = ['bauen', 'krone', 'reich', 'gebiet'].includes(r), teil = ['lager', 'info'].includes(r);
  $('blatt').hidden = !blatt; $('teil').hidden = !teil;
  document.body.classList.toggle('geteilt', teil);
  if (blatt) {
    $('blattTitel').textContent = r === 'bauen' ? 'Bauen' : r === 'krone' ? 'Krone' : r === 'gebiet' ? D.GEBIETE[ui.gebiet].name + ' erkunden' : 'Reich';
    const scroll = $('blattInhalt').scrollTop;
    $('blattInhalt').innerHTML = r === 'bauen' ? bauenHtml() : r === 'krone' ? kroneHtml() : r === 'gebiet' ? gebietHtml() : reichHtml();
    $('blattInhalt').scrollTop = scroll;
  }
  if (teil) {
    const p = s.plaetze[ui.auswahl];
    $('teilTitel').textContent = r === 'lager' ? 'Lager' : (p.bh ? D.GEBAEUDE[p.b].name3 : p.fw ? D.GEBAEUDE[p.b].name2 : D.GEBAEUDE[p.b].name);
    const scroll = $('teilInhalt').scrollTop;
    $('teilInhalt').innerHTML = r === 'lager' ? lagerHtml() : infoHtml();
    $('teilInhalt').scrollTop = scroll;
  }
}
function allesNeu() { geaendert = true; hudZeichnen(); leisteZeichnen(); blattZeichnen(); karteZeichnen(); ansichtSetzen(); }

// ---------- Meldungen ----------
let toastZeit;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('zeigen'); clearTimeout(toastZeit); toastZeit = setTimeout(() => el.classList.remove('zeigen'), 2200); }
function dialog(titel, html) { $('dlgTitel').textContent = titel; $('dlgText').innerHTML = html; $('dialog').hidden = false; }
$('dlgOk').onclick = () => { $('dialog').hidden = true; };
function willkommen(z) {
  if (z.zeit < 60) return;
  const plus = Object.entries(z.plus).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => `<span>${ico(k)}${v > 0 ? '+' : '−'}${zahl(Math.abs(v))}</span>`).join('');
  dialog('Willkommen zurück!', `<p>Du warst ${dauer(z.weg)} weg.${z.gekappt ? ` Deine Siedlung hat davon ${D.CFG.offlineMaxStunden} Stunden weitergearbeitet.` : ''}</p><div class="kosten">${plus || 'Nichts Neues.'}</div>`);
}

function aufstieg() {
  const alt = S.rang(s).name, f = S.aufsteigen(s);
  if (f) return toast(f);
  const R = S.rang(s), neu = Object.values(D.GEBAEUDE).filter(g => g.ab === s.rang).map(g => g.name);
  const land = Object.values(D.GEBIETE).filter(g => g.ab === s.rang && !g.gesperrt).map(g => g.name);
  schliessen();
  dialog(`Dein ${alt} ist jetzt ein ${R.name}!`, `<p>Du bist jetzt <b>${esc(R.titel)}</b>.</p>${neu.length ? `<p>Neu zu bauen: ${esc(neu.join(', '))}.</p>` : ''}${land.length ? `<p>Neues Land zum Erkunden: ${esc(land.join(', '))}.</p>` : ''}${R.haus2 ? `<p>Fachwerkhäuser mit Bier aus der Taverne und Kerzen wachsen zu Bürgerhäusern. Auf dem Marktplatz ist Platz für Markt und Taverne.</p>` : R.haus ? `<p>Deine Bewohner wünschen sich jetzt ${esc(R.haus.map(warenName).join(' und '))}. Gut versorgte Hütten wachsen zu Fachwerkhäusern.</p>` : ''}`);
  lokalSpeichern();
}

// ---------- Speichern: Handy-Browser sofort, Claude-Konto wenn verfügbar ----------
function lokalLaden() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } }
function lokalSpeichern() { try { s.gespeichert = Date.now(); localStorage.setItem(LS, JSON.stringify(s)); } catch (e) { } }
let konto = null, kontoBereit = false, kontoZuletzt = 0;
async function kontoVerbinden() {
  try {
    const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user');
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/spielstand');
    const snap = await doc.get();
    konto = doc;
    if (snap.exists) {
      const d = snap.data(), daten = d && d.stand ? JSON.parse(d.stand) : null;
      if (daten && (daten.gespeichert || 0) > (s.gespeichert || 0) + 1000) {
        s = S.pruefen(daten, Date.now()); const z = S.aufholen(s, Date.now()); willkommen(z); allesNeu();
      }
      kontoBereit = true;
    } else if (!(snap.metadata && snap.metadata.fromCache)) kontoBereit = true;
  } catch (e) { }
}
async function kontoSpeichern() {
  if (!konto || !kontoBereit) return;
  try { lokalSpeichern(); await konto.set({ stand: JSON.stringify(s), gespeichert: s.gespeichert }); kontoZuletzt = Date.now(); } catch (e) { }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { lokalSpeichern(); kontoSpeichern(); } else { const z = S.aufholen(s, Date.now()); willkommen(z); allesNeu(); } });

// ---------- Hauptschleife ----------
let letzte = Date.now(), takt = 0;
function schleife() {
  const jetzt = Date.now(), dt = Math.min(5, (jetzt - letzte) / 1000) * TEMPO;
  letzte = jetzt;
  const vorher = JSON.stringify(Object.values(s.plaetze).map(p => [p.lvl, !!p.bau]));
  S.vorspulen(s, dt, 5); s.t = jetzt;
  const nachher = JSON.stringify(Object.values(s.plaetze).map(p => [p.lvl, !!p.bau]));
  if (vorher !== nachher) { allesNeu(); if (ui.reiter === 'info') blattZeichnen(); }
  takt++;
  if (takt % 2 === 0) hudZeichnen();
  if (takt % 4 === 0) { if (kartenSignatur() !== kartenStand) karteZeichnen(); if (ui.reiter !== 'karte') blattZeichnen(); }
  if (takt % 40 === 0) lokalSpeichern();
  if (takt % 120 === 0) kontoSpeichern();
}

function starten(hot) {
  s = S.pruefen(hot && hot.s ? hot.s : lokalLaden(), Date.now());
  const z = S.aufholen(s, Date.now());
  allesNeu(); zentrieren(300, 470);
  if (!hot || !hot.s) willkommen(z);
  if (!lokalLaden()) dialog('Willkommen in Burgwerk!', '<p>Du bist Bürgermeister einer frisch gegründeten Siedlung. Tippe auf einen freien Bauplatz <b>(+)</b> und baue zuerst einen <b>Holzfäller</b> am Wald.</p><p>Später versorgst du deine Siedler mit Fleisch und Wasser, damit sie zufrieden sind und Steuern zahlen.</p>');
  lokalSpeichern();
  setInterval(schleife, 250);
  kontoVerbinden();
  window.claude?.hot?.snapshot?.(() => ({ s }));
}
window.BW = { get s() { return s; }, ui, allesNeu, tippen, gebietTippen, zentrieren, oeffnen };
window.claude?.hot?.ready ? window.claude.hot.ready(starten) : starten(window.claude?.hot?.data ?? null);
}
