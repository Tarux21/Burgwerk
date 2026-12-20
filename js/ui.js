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
let ui = { reiter: 'karte', platz: null, setzen: null, kat: 'alle', auswahl: null, ort: 'haupt', stadt: 'haupt', stadtWahl: null };
let ansichten = {};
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
  kohle: '<path d="M2 15l2-6 4-3 5 1 3 5-1 4z" fill="#3a3a3a" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 9l2 2M11 8l1 3" stroke="#777" stroke-width="1.2"/>',
  erz: '<path d="M2 15l2-7 5-4 6 3 1 8z" fill="#b9b08f" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><circle cx="7" cy="10" r="2" fill="#9a5a3a"/><circle cx="12" cy="12" r="1.6" fill="#9a5a3a"/><circle cx="10" cy="7" r="1.3" fill="#9a5a3a"/>',
  eisen: '<path d="M2 13l3-5h11l-3 5z" fill="#a7abb4" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/><path d="M2 13h11v3H2z" fill="#8b8f99" stroke="#4a3020" stroke-width="1.5"/><path d="M13 13l3-5v3l-3 5z" fill="#6c6f78" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/>',
  werkzeug: '<path d="M3 16l8-8" stroke="#7a5130" stroke-width="2.6" stroke-linecap="round"/><path d="M9 4l5-1 2 2-1 3-3-1-2 2-2-2 2-2z" fill="#8f8a80" stroke="#4a3020" stroke-width="1.4" stroke-linejoin="round"/>',
  waffen: '<path d="M4 15L14 3" stroke="#c2bdb3" stroke-width="3" stroke-linecap="round"/><path d="M4 15L14 3" stroke="#4a3020" stroke-width=".8"/><path d="M3 11l4 4" stroke="#7a5130" stroke-width="2.4" stroke-linecap="round"/><circle cx="2.8" cy="16" r="1.6" fill="#ffcf3f" stroke="#4a3020" stroke-width="1"/>',
  wein: '<path d="M7 1.5h4v4l2.5 3.5v7.5h-9V9L7 5.5z" fill="#8e3b52" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/><path d="M6.5 10h5" stroke="#f3d2a8" stroke-width="2"/>',
  salz: '<path d="M4 16.5C3 11 5 7 7 4.5h4c2 2.5 4 6.5 3 12z" fill="#f4f1ea" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/><path d="M6 4.5h6M7 2.5l2 2 2-2" stroke="#4a3020" stroke-width="1.4" fill="none"/>',
  badehaus: '<path d="M2 11h14v2a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" fill="#c2bdb3" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 11.5h10" stroke="#5fb3e6" stroke-width="2"/><path d="M6 8c-1-2 1-3 0-5M9 8c-1-2 1-3 0-5M12 8c-1-2 1-3 0-5" stroke="#8f8a80" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
  kirche: '<path d="M8 17V8l5-3 5 3v9z" fill="#c2bdb3" stroke="#4a3020" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 17V7l3-5 3 5v10z" fill="#c2bdb3" stroke="#4a3020" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 2V0" stroke="#4a3020" stroke-width="1.4"/><path d="M4 17v-3a1 1 0 0 1 2 0v3" fill="#6b4426"/>',
  heiler: '<path d="M5 6h8l-1 10H6z" fill="#d39a5e" stroke="#4a3020" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 6l4-5" stroke="#7a5130" stroke-width="2" stroke-linecap="round"/><path d="M7 3c1-2 3-2 4 0" fill="none" stroke="#4e9a3a" stroke-width="1.6"/><circle cx="7" cy="3" r="1.4" fill="#9b6bd4"/>',
  schild: '<path d="M9 1.5l6.5 2.5v5c0 4-3 6.5-6.5 8-3.5-1.5-6.5-4-6.5-8V4z" fill="#d4553b" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 2v14" stroke="#fff" stroke-width="1.8"/>',
  angriff: '<path d="M3 15L13 3M15 15L5 3" stroke="#4a3020" stroke-width="3" stroke-linecap="round"/><path d="M3 15L13 3M15 15L5 3" stroke="#c2bdb3" stroke-width="1.5" stroke-linecap="round"/>',
  kaputt: '<path d="M3 15l7-7" stroke="#7a5130" stroke-width="2.6" stroke-linecap="round"/><path d="M8 3h6l2 3-2 3H8z" fill="#8f8a80" stroke="#4a3020" stroke-width="1.4" stroke-linejoin="round"/>',
  uhr: '<circle cx="9" cy="9" r="7" fill="#fff" stroke="#4a3020" stroke-width="1.6"/><path d="M9 5v4l3 2" fill="none" stroke="#4a3020" stroke-width="1.6"/>',
  j0: '<circle cx="9" cy="9" r="2.6" fill="#ffcf3f" stroke="#4a3020" stroke-width="1.2"/><g fill="#f4b6cc" stroke="#4a3020" stroke-width="1.2"><circle cx="9" cy="3.6" r="2.6"/><circle cx="9" cy="14.4" r="2.6"/><circle cx="3.6" cy="9" r="2.6"/><circle cx="14.4" cy="9" r="2.6"/></g>',
  j1: '<circle cx="9" cy="9" r="4.5" fill="#ffcf3f" stroke="#4a3020" stroke-width="1.4"/><path d="M9 1v2.2M9 14.8V17M1 9h2.2M14.8 9H17M3.3 3.3l1.6 1.6M13.1 13.1l1.6 1.6M3.3 14.7l1.6-1.6M13.1 4.9l1.6-1.6" stroke="#4a3020" stroke-width="1.5"/>',
  j2: '<path d="M9 1.5c5 3.5 5 11.5 0 15c-5-3.5-5-11.5 0-15z" fill="#e9a83a" stroke="#4a3020" stroke-width="1.4"/><path d="M9 4v12" stroke="#4a3020" stroke-width="1"/>',
  j3: '<g stroke="#5fb3e6" stroke-width="2" stroke-linecap="round"><path d="M9 1.5v15M2.5 5.2l13 7.6M2.5 12.8l13-7.6"/></g>',
  fest: '<path d="M2 16V3M16 16V3M2 4q7 6 14 0" fill="none" stroke="#4a3020" stroke-width="1.5"/><path d="M5 6l1.5 4 1.5-3.4z" fill="#d4553b" stroke="#4a3020" stroke-width=".8"/><path d="M10 6.6l1.5 3.6 1.5-4.2z" fill="#5fb3e6" stroke="#4a3020" stroke-width=".8"/>',
  feuer: '<path d="M4 16c-2-6 3-7 5-14c3 5 7 8 5 14z" fill="#f26b2a" stroke="#4a3020" stroke-width="1.4"/><path d="M7 16c-1-3 1-4 2-7c1.5 2.5 3 4 2 7z" fill="#ffcf3f"/>',
  fisch: '<path d="M2 9c3-5 9-5 12 0c-3 5-9 5-12 0z" fill="#8ccdf0" stroke="#4a3020" stroke-width="1.5"/><path d="M14 9l3-3v6z" fill="#8ccdf0" stroke="#4a3020" stroke-width="1.4" stroke-linejoin="round"/><circle cx="5.5" cy="8.2" r="1" fill="#4a3020"/>',
  karren: '<path d="M1 8h11v5H1z" fill="#b07a46" stroke="#4a3020" stroke-width="1.3"/><path d="M12 10h5" stroke="#4a3020" stroke-width="1.4"/><circle cx="4" cy="14.5" r="2.2" fill="#6b4426" stroke="#4a3020"/><circle cx="10" cy="14.5" r="2.2" fill="#6b4426" stroke="#4a3020"/><path d="M2 8c0-5 9-5 9 0" fill="#f6e7c8" stroke="#4a3020" stroke-width="1.3"/>',
  haendler: '<path d="M2 11h11v4H2z" fill="#b07a46" stroke="#4a3020" stroke-width="1.3"/><path d="M1.5 11C1.5 4 13.5 4 13.5 11z" fill="#7d4f9e" stroke="#4a3020" stroke-width="1.3"/><circle cx="5" cy="15.5" r="1.8" fill="#6b4426" stroke="#4a3020"/><circle cx="11" cy="15.5" r="1.8" fill="#6b4426" stroke="#4a3020"/>'
};
const ico = k => `<svg class="ico" viewBox="0 0 18 18">${ICO[k] || ''}</svg>`;
const warenName = w => w === 'gold' ? 'Gold' : w === 'taverne' ? 'Bier aus der Taverne' : (D.WAREN[w] ? D.WAREN[w].name : D.WUNSCHNAME[w] || w);
const hausName = p => p.ah ? 'Adelshof' : p.ph ? 'Patrizierhaus' : p.sh ? 'Steinhaus' : p.bh ? 'Bürgerhaus' : p.fw ? 'Fachwerkhaus' : 'Hütte';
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
let ansicht = { x: -55, y: 210, w: 440 };
const GRENZEN = { haupt: [-800, 1250, -800, 1500, 1150], posten: [-232, 632, -228, 933, 700], reich: [-30, 430, -260, 860, 460] };
const grenze = () => GRENZEN[ui.ort === 'haupt' || ui.ort === 'reich' ? ui.ort : 'posten'];
function maxW() { const r = svg.getBoundingClientRect(), g = grenze(); return Math.min(g[4], (g[3] - g[2]) * Math.max(1, r.width) / Math.max(1, r.height)); }
function ansichtSetzen() {
  const r = svg.getBoundingClientRect(), quer = r.height / Math.max(1, r.width);
  ansicht.w = Math.max(220, Math.min(maxW(), ansicht.w));
  const h = ansicht.w * quer;
  const g = grenze();
  ansicht.x = Math.max(g[0], Math.min(g[1] - ansicht.w, ansicht.x));
  ansicht.y = Math.max(g[2], Math.min(g[3] - h, ansicht.y));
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
    const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest('[data-p],[data-g],[data-h],[data-stadt]');
    if (g && g.dataset.stadt) stadtTippen(g.dataset.stadt);
    else if (g && g.dataset.h) { if (!ui.setzen) { oeffnen('haendler'); zentrieren(HAENDLER_ORT.x, HAENDLER_ORT.y - 30); } } else if (g && g.dataset.g) gebietTippen(g.dataset.g); else tippen(g ? g.dataset.p : null);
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
  if (zs === 'kaputt' || p.kaputt) return blase(ICO.kaputt, true);
  if (p.b === 'huette' && z.hausFehlt && z.hausFehlt[id]) return blase(ICO[z.hausFehlt[id]], false);
  return '';
}
function saisonIndex() { const jz = S.jahreszeit(s); return jz.aktiv ? jz.idx : -1; }
const HAENDLER_ORT = { x: 165, y: 885 };
function karteZeichnen() {
  if (ui.ort === 'reich') { reichZeichnen(); kartenStand = kartenSignatur(); return; }
  if (imPosten()) { postenZeichnen(); kartenStand = kartenSignatur(); return; }
  Gr.saison(saisonIndex());
  const teile = Gr.deko(D.PLAETZE);
  // Höfe und Gärten unter den Gebäuden (nur Optik)
  let hoefe = '';
  D.PLAETZE.forEach((pl, i) => {
    const p = s.plaetze[pl.id];
    if (!p || !p.b || pl.typ === 'gross' || !(p.lvl > 0 || p.bau)) return;
    const h = Gr.hof(p.b, D.GEBAEUDE[p.b].kat, pl.x, pl.y, i % 2 ? 1 : -1);
    hoefe += h.grund; teile.push(...h.teile);
  });
  const strich = `stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round"`;
  for (const pl of D.PLAETZE) {
    const p = s.plaetze[pl.id];
    let inner = '';
    const gewaehlt = ui.auswahl === pl.id;
    const gross = pl.typ === 'gross';
    if (gewaehlt) inner += gross ? `<ellipse cx="0" cy="0" rx="100" ry="34" fill="#ffcf3f88" stroke="#b8432c" stroke-width="2"/>` : `<ellipse cx="0" cy="2" rx="32" ry="14" fill="#ffcf3f88" stroke="#b8432c" stroke-width="2"/>`;
    if (p && gross) {
      // Großbau: eigene Zeichnung je Abschnitt (mit Gerüst für den nächsten), darüber der Baufortschritt
      inner += `<g transform="scale(1.05)">${Gr.G[p.b](Math.max(1, p.lvl))}</g>`;
      if (p.bau) inner += `<rect x="-30" y="-150" width="60" height="9" rx="4.5" fill="#00000055" stroke="none"/><rect x="-30" y="-150" width="${(60 * Math.max(0, Math.min(1, 1 - p.bau.rest / Math.max(1, p.bau.gesamt)))).toFixed(1)}" height="9" rx="4.5" fill="#ffcf3f" stroke="none"/>`;
    } else if (gross && S.platzOffen(s, pl)) {
      const passt = ui.setzen ? D.GEBAEUDE[ui.setzen].platz === pl.typ : false;
      inner += `<g class="${passt ? 'puls' : ''}"><ellipse rx="90" ry="32" fill="${passt ? '#ffcf3f99' : '#ffffff55'}" stroke="${passt ? '#b8432c' : F.st}" stroke-dasharray="8 6" stroke-width="2.4"/><path d="M-14,4l-4,-16 9,7 9,-12 9,12 9,-7 -4,16z" fill="#ffcf3f" stroke-width="2"/></g>`;
    } else if (p) {
      const lvl = p.bau ? (p.lvl || 0) : p.lvl;
      inner += `<g transform="scale(1.7)">` + (lvl > 0 ? Gr.G[p.b](lvl, p.fw, p.bh, p.sh, p.ph, p.ah) : '') + (p.bau ? Gr.geruest(1 - p.bau.rest / Math.max(1, p.bau.gesamt)) : '') + `</g>`;
      if (p.pause) inner += `<g transform="translate(22,-58)"><circle r="10" fill="#fff" stroke="${F.st}" stroke-width="2"/><path d="M-3,-5V5M3,-5V5" stroke="${F.st}" stroke-width="2.6"/></g>`;
      else if (!p.bau) inner += blaseFuer(pl.id);
    } else if (!S.platzOffen(s, pl)) {
      inner += `<g opacity=".6"><ellipse rx="20" ry="10" fill="#ffffff44" stroke="${F.st}" stroke-dasharray="3 3"/><path d="M-4,-2v-3a4,4 0 0 1 8,0v3M-6,-2h12v8h-12z" fill="#fff" stroke="${F.st}" stroke-width="1.4"/></g>`;
    } else {
      const passt = ui.setzen ? D.GEBAEUDE[ui.setzen].platz === pl.typ : false;
      inner += `<g class="${passt ? 'puls' : ''}" opacity="${ui.setzen && !passt ? .35 : 1}">${Gr.platzMarke(pl.typ, passt)}</g>`;
    }
    inner += pl.typ === 'gross' ? `<ellipse rx="95" ry="70" cy="-40" fill="transparent" stroke="none"/>` : `<circle r="30" cy="-12" fill="transparent" stroke="none"/>`;
    teile.push([pl.y, `<g class="platz" data-p="${pl.id}" transform="translate(${pl.x},${pl.y})" ${strich}>${inner}</g>`]);
  }
  const mauer = s.plaetze.tor; if (mauer && mauer.lvl > 0) teile.push(...Gr.mauerRing(mauer.lvl).map(([y, x]) => [y, x]));
  teile.push(...ueberfallSzene());
  if (s.ereignis && s.ereignis.haendler) teile.push([HAENDLER_ORT.y, `<g class="platz" data-h="1" transform="translate(${HAENDLER_ORT.x},${HAENDLER_ORT.y})" ${strich}><g transform="scale(1.7)">${Gr.haendlerKarren()}</g><g transform="translate(-10,-78)"><path d="M-16,-16h32a6,6 0 0 1 6,6v18a6,6 0 0 1 -6,6h-12l-4,8 -4,-8h-12a6,6 0 0 1 -6,-6v-18a6,6 0 0 1 6,-6z" fill="#fff"/><circle cy="-1" r="8" fill="#ffcf3f"/><path d="M0,-5v8" stroke-width="1.6"/></g><circle r="40" cy="-30" fill="transparent" stroke="none"/></g>`]);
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
  const fertig = id => !!(s.gebiete[id] && s.gebiete[id].fertig);
  welt.innerHTML = Gr.landschaft({ sumpfTrocken: fertig('sumpf'), erzberg: fertig('erzberg'), huegel: fertig('huegel'), saison: saisonIndex(), plaetze: D.PLAETZE.filter(pl => !pl.gebiet || fertig(pl.gebiet)), hoefe }) + grenzen + `<g ${strich}>` + teile.map(t => t[1]).join('') + '</g>' + schilder;
  Gr.saison(-1);
  kartenStand = kartenSignatur();
}
let kartenStand = '';
// Überfall auf der Karte: Feinde ziehen zum Stadttor, beim Eintreffen eine kurze Kampfszene
const figur = (x, y, art) => art === 'woelfe'
  ? `<g transform="translate(${x},${y})"><path d="M-8,0v-5q2,-4 9,-4l3,-3 1,3q3,1 3,4h-3v5M-8,-5l-4,-2" fill="#8f8a80" stroke-width="1"/></g>`
  : `<g transform="translate(${x},${y})"><path d="M-3,0L-3,-8Q0,-11 3,-8L3,0Z" fill="${art === 'soeldner' ? '#3a3a3a' : '#7a2a1a'}" stroke-width="1"/><path d="M-3.5,-11a3.5,3.5 0 0 1 7,0l-1,2h-5z" fill="#b8432c" stroke-width="1"/><path d="M4,-2L10,-12" stroke-width="1.4"/></g>`;
const wache = (x, y) => `<g transform="translate(${x},${y})"><path d="M-3,0L-3,-8Q0,-11 3,-8L3,0Z" fill="#5c6f8f" stroke-width="1"/><circle cx="0" cy="-12" r="3" fill="#f3d2a8" stroke-width="1"/><path d="M5,1V-18" stroke-width="1.2"/></g>`;
const TOR = () => S.platz('tor');
function ueberfallSzene() {
  const u = s.ueberfall; if (!u || s.rang < 3) return [];
  const tor = TOR(), ziel = { x: tor.x - 40, y: tor.y + 60 };
  if (ui.kampf) {
    const b = u.berichte[0] || {}, art = b.art || 'raubritter';
    const feinde = [[0, 0], [14, 6], [-12, 10], [4, 16]].map(([x, y]) => figur(x, y, art)).join('');
    const eigene = [[30, -16], [42, -10], [20, -8]].map(([x, y]) => wache(x, y)).join('');
    return [[ziel.y + 30, `<g class="kampf" transform="translate(${ziel.x},${ziel.y}) scale(2)" stroke="${F.st}" stroke-width="1.6"><g class="feinde">${feinde}</g>${eigene}<g class="funken"><path d="M20,-12l4,-6M24,-10l6,-2M18,-6l-5,-4" stroke="#ffcf3f" stroke-width="2"/></g></g>`]];
  }
  if (!u.kommt) return [];
  const f = Math.max(0, Math.min(1, 1 - u.kommt.rest / D.CFG.ueberfall.vorwarnung)), x = -760 + (ziel.x + 760) * f, y = 1500 + (ziel.y - 1500) * f;
  const feinde = [[0, 0], [14, 6], [-12, 10], [4, 16], [24, 14]].map(([a, b]) => figur(a, b, u.kommt.art)).join('');
  return [[y + 30, `<g class="anmarsch" transform="translate(${x.toFixed(0)},${y.toFixed(0)}) scale(2)" stroke="${F.st}" stroke-width="1.6">${feinde}</g>`]];
}
function kartenSignatur() {
  const z = s.zuletzt;
  const u = s.ueberfall || {};
  if (ui.ort === 'reich') return JSON.stringify(['reich', ui.stadtWahl, Math.floor(s.uhr / 8), Object.values(s.reich.posten).map(o => [o.karren, o.stufe, o.gruendung ? Math.round(20 * o.gruendung.rest / o.gruendung.gesamt) : -1]), s.rang]);
  if (imPosten()) { const o = PO(); return JSON.stringify([ui.ort, ui.auswahl, ui.setzen, o.stufe, o.gruendung ? Math.round(20 * o.gruendung.rest / o.gruendung.gesamt) : -1, Object.keys(o.plaetze).map(k => { const p = o.plaetze[k]; return [k, p.lvl, p.pause, p.bau ? Math.round(20 * p.bau.rest / Math.max(1, p.bau.gesamt)) : -1, blaseFuerPosten(o, k).length]; }), saisonIndex()]); }
  return JSON.stringify([ui.ort, ui.auswahl, ui.setzen, Object.keys(s.plaetze).map(id => { const p = s.plaetze[id]; return [id, p.lvl, p.fw, p.bh, p.sh, p.ph, p.ah, p.kaputt, p.bau ? Math.round(20 * p.bau.rest / Math.max(1, p.bau.gesamt)) : -1, p.pause]; }),
    u.kommt ? Math.round(40 * u.kommt.rest / D.CFG.ueberfall.vorwarnung) : -1, !!ui.kampf,
    Object.keys(s.plaetze).map(blaseFuer).map(x => x.length), Object.entries(s.gebiete).map(([k, g]) => [k, g.fertig || Math.round(20 * g.rest / g.gesamt)]), s.rang, z ? 1 : 0, saisonIndex(), !!(s.ereignis && s.ereignis.haendler)]);
}

// ---------- Tippen auf die Karte ----------
function tippen(id) {
  if (!id) { if (ui.setzen) return; if (ui.reiter === 'info' || ui.reiter === 'stadt') schliessen(); return; }
  if (imPosten()) return postenTippen(id);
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

function postenTippen(id) {
  const o = PO(), pl = S.postenPlatz(ui.ort, id), p = o.plaetze[id];
  if (o.gruendung) return toast(D.POSTEN[ui.ort].name + ' wird gegründet, noch ' + dauer(o.gruendung.rest));
  if (ui.setzen) {
    if (p || D.GEBAEUDE[ui.setzen].platz !== pl.typ || !S.postenPlatzOffen(o, pl)) return toast('Dieses Gebäude passt hier nicht');
    const f = S.postenBauen(s, ui.ort, id, ui.setzen); if (f) return toast(f);
    toast(D.GEBAEUDE[ui.setzen].name + ' wird gebaut'); ui.setzen = null; hinweis(); allesNeu(); return;
  }
  if (p) { ui.auswahl = id; oeffnen('info'); return; }
  if (!S.postenPlatzOffen(o, pl)) return toast(D.PLATZNAME[pl.typ] + ': ab Stufe ' + pl.ab + ' des Außenpostens');
  ui.platz = id; oeffnen('bauen');
}
function gebietTippen(id) {
  if (ui.setzen) return;
  ui.gebiet = id; ui.auswahl = null; oeffnen('gebiet');
  const f = D.GEBIETE[id].form; zentrieren(f.x, f.y + 120);
}

// ---------- Leisten ----------
// Nur neu zeichnen, wenn sich etwas geändert hat (sonst gehen Tipps verloren)
function setzeHtml(el, h) { if (el._html === h) return; el._html = h; el.innerHTML = h; }
let zeigerUnten = false;
// Während der Finger liegt: Zeichnen und Dauer-Animationen ruhen lassen, damit Tippen und Ziehen flüssig bleiben
document.addEventListener('pointerdown', () => { zeigerUnten = true; document.body.classList.add('ruhe'); }, true);
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => setTimeout(() => { zeigerUnten = false; document.body.classList.remove('ruhe'); }, 60), true);
// Nach jedem Tippen bald speichern, nicht erst beim nächsten Takt
let speichernBald = 0;
document.addEventListener('click', () => { clearTimeout(speichernBald); speichernBald = setTimeout(() => { if (!gesperrt) lokalSpeichern(); }, 300); }, true);
const HUD = { set html(h) { setzeHtml($('hud'), h); } }, TEIL = { set html(h) { setzeHtml($('teilInhalt'), h); } };
function hudZeichnen() {
  if (ui.ort === 'reich') { HUD.html = `<span class="chip zurueck" data-hud="zurueck">‹ ${esc(ortName(ui.stadt || 'haupt'))}</span><span class="chip">${ico('gold')}${zahl(s.gold)}</span><span class="chip">${ico('karren')}${Object.values(s.reich.posten).reduce((a, o) => a + o.karren, 0)} Karren</span>`; return; }
  if (imPosten()) {
    const o = PO(), cap = S.postenLager(o), w = k => `<span class="chip${o.waren[k] >= cap ? ' voll' : ''}">${ico(k)}${zahl(o.waren[k])}</span>`;
    HUD.html = `<span class="chip zurueck" data-hud="haupt">‹ Hauptstadt</span><span class="chip">${ico('gold')}${zahl(s.gold)}</span>${S.postenAus(ui.ort, o).map(w).join('')}${w('brot')}${w('werkzeug')}<span class="chip">${ico('leute')}${S.postenEinwohner(o)}</span><span class="chip">${ico(o.zufrieden >= .6 ? 'froh' : 'mies')}${Math.round(o.zufrieden * 100)} %</span>`;
    return;
  }
  const r = S.raten(s), cap = S.lagerPlatz(s);
  const w = k => `<span class="chip${s.waren[k] >= cap ? ' voll' : ''}">${ico(k)}${zahl(s.waren[k])}</span>`;
  let warn = '';
  if (S.streik(s)) warn += `<span class="chip warn">${ico('streik')}Streik</span>`;
  else if (S.wegzug(s) > 0) warn += `<span class="chip warn">${ico('leute')}Wegzug</span>`;
  else if (s.unmut > 0) warn += `<span class="chip warn">${ico('mies')}Unmut</span>`;
  const u = s.ueberfall; if (s.rang >= 3 && u && u.kommt) warn += `<span class="chip warn" data-hud="krone">${ico('angriff')}${esc(u.kommt.name)} in ${dauer(u.kommt.rest)}</span>`;
  const jz = S.jahreszeit(s);
  if (jz.aktiv) warn += `<span class="chip" data-hud="jahr">${ico('j' + jz.idx)}${esc(jz.name)} · noch ${tage(jz.rest)}</span>`;
  for (const e of S.effekte(s)) {
    if (e.fest) warn += `<span class="chip" data-hud="rathaus">${ico('fest')}${esc(festName(e.quelle))} · ${dauer(e.bis - s.uhr)}</span>`;
    else if (e.art === 'seuche' || e.art === 'missernte') warn += `<span class="chip warn">${ico('mies')}${e.art === 'seuche' ? 'Seuche' : 'Missernte'} · ${dauer(e.bis - s.uhr)}</span>`;
  }
  const hd = s.ereignis && s.ereignis.haendler; if (hd) warn += `<span class="chip" data-hud="haendler">${ico('haendler')}Händler · ${dauer(hd.bis - s.uhr)}</span>`;
  const leer = s.kasseFehlt > 0.05;
  if (leer) warn = `<span class="chip warn" data-hud="rathaus">Kasse leer · Verteidigung −${Math.round(D.CFG.kasse.strafeVerteidigung * s.kasseFehlt * 100)} %</span>` + warn;
  HUD.html = `<span class="chip${leer ? ' warn' : ''}" data-hud="rathaus">${ico('gold')}${zahl(s.gold)}</span>${w('holz')}${w('stein')}${s.rang >= 1 ? w('bretter') : ''}${w('fleisch')}<span class="chip">${ico('leute')}${r.ew}</span><span class="chip">${ico(s.zufrieden >= .6 ? 'froh' : 'mies')}${Math.round(s.zufrieden * 100)} %</span>${warn}`;
}
$('hud').addEventListener('click', e => {
  const c = e.target.closest('[data-hud]'); if (!c) return;
  const h = c.dataset.hud;
  if (h === 'jahr') return jahrDialog();
  if (h === 'haupt') return zurHaupt();
  if (h === 'zurueck') return ortWechseln(ui.stadt || 'haupt');
  if (h === 'rathaus') { zurHaupt(); ui.auswahl = 'rathaus'; return oeffnen('info'); }
  if (h === 'haendler') { zurHaupt(); oeffnen('haendler'); return zentrieren(HAENDLER_ORT.x, HAENDLER_ORT.y - 30); }
  oeffnen(h);
});
const tagenIn = sek => sek >= 86400 ? (sek < 2 * 86400 ? 'einem Tag' : Math.floor(sek / 86400) + ' Tagen') : dauer(sek);
const tage = sek => sek >= 86400 ? (sek < 2 * 86400 ? '1 Tag' : Math.floor(sek / 86400) + ' Tage') : dauer(sek);
const festName = id => (D.CFG.feste.arten.find(f => f.id === id) || {}).name || '';
// ---------- Jahreszeiten ----------
const JZ = D.CFG.jahreszeiten;
function saisonWirkung(i, ew) {
  const f = Math.round((JZ.felder[i] - 1) * 100), w = [];
  w.push(['Felder', f ? (f > 0 ? '+' : '−') + Math.abs(f) + ' %' : 'normal', 'Getreide, Hopfen, Wachs']);
  if (i === 3) w.push(['Heizholz', '+' + komma(ew * JZ.heizholz), 'Holz pro Minute']);
  return w;
}
const SAISON_TEXT = ['Die Wiesen blühen, alles wächst wie gewohnt.', 'Die Felder tragen reichlich.', 'Das Laub fällt. Lege Vorräte für den Winter an.', 'Die Felder tragen weniger, die Häuser heizen mit Holz.'];
const werteHtml = w => `<div class="werte">${w.map(([a, b, c]) => `<div class="wert"><span>${esc(a)}</span><b>${esc(b)}</b><span>${esc(c)}</span></div>`).join('')}</div>`;
function jahrDialog() {
  const jz = S.jahreszeit(s), n = (jz.idx + 1) % 4;
  dialog(`${jz.name}, Jahr ${jz.jahr}`, `<p class="text">Woche ${jz.woche}. ${esc(SAISON_TEXT[jz.idx])}</p>${werteHtml(saisonWirkung(jz.idx, S.einwohner(s)))}<p class="text">In ${tagenIn(jz.rest)} beginnt der ${esc(JZ.namen[n])}.</p>`);
}
function titelkarte(jz) {
  const n = JZ.namen[(jz.idx + 1) % 4];
  const el = document.createElement('div'); el.id = 'titelkarte';
  el.innerHTML = `<div class="tk j${jz.idx}"><svg viewBox="0 0 18 18" class="gross">${ICO['j' + jz.idx]}</svg><div class="name">${esc(jz.name)}</div><div class="unter">Jahr ${jz.jahr} · Woche ${jz.woche}</div><p class="text">${esc(SAISON_TEXT[jz.idx])}</p>${werteHtml(saisonWirkung(jz.idx, S.einwohner(s)))}<p class="text">In ${esc(tagenIn(jz.rest))} kommt der ${esc(n)}.</p><button class="knopf">Weiter</button></div>`;
  el.querySelector('button').onclick = () => el.remove();
  document.body.appendChild(el);
}
// Ankündigung 2 Tage vorher (Fenster) und zum Beginn (Titelbild); verpasste: nur die neueste
function jahreszeitMelden() {
  const jz = S.jahreszeit(s); if (!jz.aktiv || $('titelkarte')) return false;
  const g = s.gemeldet;
  if (g.beginn < jz.n) { g.beginn = jz.n; g.vor = Math.max(g.vor, jz.n); titelkarte(jz); lokalSpeichern(); return true; }
  if (jz.rest <= JZ.vorwarnung && g.vor < jz.n + 1) {
    g.vor = jz.n + 1; const i = (jz.idx + 1) % 4;
    dialog(`Der ${JZ.namen[i]} naht`, `<p class="text">In ${tagenIn(jz.rest)} beginnt der ${esc(JZ.namen[i])} und dauert eine Woche.</p>${werteHtml(saisonWirkung(i, S.einwohner(s)))}${i === 3 ? '<p class="text">Lege jetzt Brot und Holz zurück.</p>' : ''}`, 'Verstanden');
    lokalSpeichern(); return true;
  }
  return false;
}
// ---------- Ereignisse ----------
function ereignisZeigen(ev) {
  if (!ev) return;
  if (ev.art === 'haendler') { toast('Ein Wanderhändler ist am Markt angekommen'); karteZeichnen(); return; }
  const pr = Math.round(ev.schutz * 100), ziel = typeof ev.ziel === 'string' && Object.prototype.hasOwnProperty.call(s.plaetze, ev.ziel) && s.plaetze[ev.ziel], zname = ziel ? (ziel.b === 'huette' ? hausName(ziel) : D.GEBAEUDE[ziel.b].name) : '';
  const schutzBox = [ev.id === 'feuer' ? 'Brandschutz' : ev.id === 'seuche' ? 'Schutz vor Seuchen' : 'Schutz vor Missernte', pr + ' %', ev.schutzName + (pr === 0 ? ' bauen' : pr < 100 ? ' ausbauen' : '')];
  if (ev.abgewendet) {
    const t = { feuer: ['Brand gelöscht!', 'In der Stadt brach ein Feuer aus. Die Feuerwache war rechtzeitig da.'], seuche: ['Seuche abgewendet!', 'Eine Krankheit ging um. Der Heiler hat alle gesund gepflegt.'], missernte: ['Ernte gerettet!', 'Die Felder waren zu trocken. Mit Wasser aus den Brunnen wurde die Ernte gerettet.'] }[ev.id];
    dialog(t[0], `<p class="text">${t[1]}</p>${werteHtml([schutzBox])}`);
  } else if (ev.id === 'feuer') {
    if (ziel && ui.ort === 'haupt') { const pl = S.platz(ev.ziel); zentrieren(pl.x, pl.y - 25); }
    dialog(`Feuer: ${zname}`, `<p class="text">Ein Feuer hat ${esc(zname)} beschädigt. Der Betrieb steht still, bis du ihn reparierst: Tippe ihn auf der Karte an.</p>${werteHtml([schutzBox, ['Reparatur', zahl(S.reparaturKosten(s, ev.ziel).gold || 0), 'Gold und Baustoffe']])}`);
  } else if (ev.id === 'seuche') dialog('Seuche in der Stadt', `<p class="text">Viele Bürger sind krank. 4 Stunden lang arbeiten alle Betriebe 20 % langsamer.</p>${werteHtml([schutzBox])}`);
  else dialog('Missernte', `<p class="text">Schädlinge auf den Feldern: Bauernhöfe, Hopfengärten und Imkereien liefern 4 Stunden lang nur die Hälfte.</p>${werteHtml([schutzBox])}`);
  allesNeu(); lokalSpeichern();
}
function haendlerHtml() {
  const h = s.ereignis.haendler;
  if (!h) return '<p class="text">Der Händler ist weitergezogen. Er kommt ab und zu wieder, während du spielst.</p>';
  let x = `<p class="text">Der Händler bleibt noch ${dauer(h.bis - s.uhr)}. Jedes Angebot gibt es einmal.</p>`;
  h.angebote.forEach((a, i) => {
    let titel, preis, k;
    if (a.typ === 'tausch') { titel = `${ico(a.gib)}${zahl(a.gibMenge)} ${esc(warenName(a.gib))}`; k = { [a.will]: a.willMenge }; preis = `für ${zahl(a.willMenge)} ${esc(warenName(a.will))}`; }
    else { const b = D.CFG.haendler.besonderes.find(y => y.id === a.id); titel = esc(b.name) + `<small>${esc(b.text)}</small>`; k = { gold: a.gold }; preis = `für ${zahl(a.gold)} Gold`; }
    const ok = S.bezahlbar(s, k);
    x += `<div class="item haendler"><span>${titel}<small>${preis}</small></span><button class="knopf klein" data-handel="${i}" ${a.fertig || !ok ? 'disabled' : ''}>${a.fertig ? 'Erledigt' : !ok ? 'Zu wenig' : a.typ === 'tausch' ? 'Tauschen' : 'Kaufen'}</button></div>`;
  });
  return x;
}
function festHtml() {
  const C = D.CFG.feste;
  let h = `<h3>Fest ausrufen</h3>`;
  if (s.rang < C.ab) return h + `<p class="text">Feste gibt es ab dem ${esc(D.RAENGE[C.ab].name)}.</p>`;
  const lauf = S.effekte(s).find(e => e.fest);
  if (lauf) h += `<p class="text ok">Gerade: ${esc(festName(lauf.quelle))}, noch ${dauer(lauf.bis - s.uhr)}.</p>`;
  else if (s.ereignis.festPause > s.uhr) h += `<p class="text">Das nächste Fest ist in ${dauer(s.ereignis.festPause - s.uhr)} möglich.</p>`;
  else h += `<p class="text">Ein Fest hält ${dauer(C.dauer)}. Danach braucht das Rathaus ${tage(C.pause)} Pause.</p>`;
  for (const f of C.arten) {
    const fe = S.kannFest(s, f.id);
    if ((f.ab || 0) > s.rang) { h += `<div class="item fest" style="opacity:.6"><span>${esc(f.name)}<small>${esc(f.text)} · ab ${esc(D.RAENGE[f.ab].name)}</small></span></div>`; continue; }
    h += `<div class="item fest"><span>${esc(f.name)}<small>${esc(f.text)}</small><span class="kosten">${kostenHtml(S.festKosten(s, f.id))}</span></span><button class="knopf klein" data-fest="${f.id}" ${fe ? 'disabled' : ''}>${fe ? (/Gold|zu wenig|Zu wenig/.test(fe) ? 'Zu wenig' : 'Später') : 'Feiern'}</button></div>`;
  }
  return h;
}
function schutzHtml() {
  if (s.rang < D.CFG.unglueck.ab) return '';
  let h = `<h3>Schutz vor Unglücken</h3>`;
  for (const a of D.CFG.unglueck.arten) {
    const ab = (a.ab || 0) > s.rang, pr = Math.round(S.schutz(s, a.schutz) * 100);
    h += `<div class="zeile"><span>${esc(a.name)} · ${esc(a.schutzName)}</span><div class="balken"><i class="${pr < 50 ? 'rot' : ''}" style="width:${ab ? 0 : pr}%"></i></div><span>${ab ? 'ab ' + esc(D.RAENGE[a.ab].name) : pr + ' %'}</span></div>`;
  }
  return h + `<p class="text">Je mehr Einwohner ein Schutzgebäude abdeckt, desto seltener trifft ein Unglück die Stadt.</p>`;
}
function leisteZeichnen() {
  const an = ui.ort === 'reich' && ['karte', 'stadt', 'handel'].includes(ui.reiter) ? 'reich' : ['info', 'stadt', 'handel'].includes(ui.reiter) ? 'karte' : ['chronik', 'buch'].includes(ui.reiter) ? 'krone' : ui.reiter;
  $('leiste').innerHTML = NAV.map(([id, n, i]) => `<button data-r="${id}" class="${an === id ? 'an' : ''}" aria-label="${n}"><i><svg viewBox="0 0 22 22">${i}</svg></i>${n}</button>`).join('');
  document.documentElement.style.setProperty('--leiste', $('leiste').offsetHeight + 'px');
}
$('leiste').addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b) return; const r = b.dataset.r;
  if (r === 'reich') { if (ui.ort === 'reich') return schliessen(); ortWechseln('reich'); if (s.rang < D.CFG.reich.ab) toast('Als König gründest du hier Tochterstädte'); return; }
  if (ui.ort === 'reich' && r === 'karte') return ortWechseln(ui.stadt || 'haupt');
  if (ui.ort === 'reich') ortWechseln(ui.stadt || 'haupt');
  if (r === 'karte' || r === ui.reiter) schliessen(); else { ui.platz = null; oeffnen(r); }
});

// ---------- Blatt (Bauen, Krone, Reich) und geteiltes Feld (Lager, Info) ----------
function zentrieren(x, y) { const r = svg.getBoundingClientRect(), h = ansicht.w * r.height / Math.max(1, r.width); ansicht.x = x - ansicht.w / 2; ansicht.y = y - h / 2; ansichtSetzen(); }
function oeffnen(r) { ui.reiter = r; ui.setzen = null; if (r !== 'info') ui.auswahl = null; if (r !== 'gebiet') ui.gebiet = null; hinweis(); allesNeu(); if (r === 'info') { const pl = ortPlatz(ui.auswahl); zentrieren(pl.x, pl.y - 25); } }
function schliessen() { const reich = ui.reiter === 'stadt' || ui.reiter === 'handel'; ui.reiter = 'karte'; ui.platz = null; ui.auswahl = null; ui.gebiet = null; ui.stadtWahl = null; allesNeu(); if (reich && ui.ort === 'reich') zentrieren(200, 300); }
$('blattZu').onclick = schliessen; $('teilZu').onclick = schliessen;

function kostenHtml(k) {
  const teile = Object.entries(k).filter(([, v]) => v > 0);
  if (!teile.length) return '<span>kostenlos</span>';
  return teile.map(([r, v]) => { const hat = r === 'gold' ? s.gold : s.waren[r]; return `<span class="${hat < v ? 'fehlt' : ''}">${ico(r)}${zahl(v)}</span>`; }).join('');
}
function bild(b, lvl = 1, fw, bh, sh, ph, ah) { const vb = D.GEBAEUDE[b].gross ? '-110 -160 220 190' : b === 'burg' ? '-66 -84 132 96' : b === 'feuerwache' ? '-42 -84 84 92' : ah ? '-62 -108 124 116' : b === 'fischer' ? '-44 -44 100 74' : b === 'winzer' ? '-48 -40 96 62' : b === 'salzsieder' ? '-48 -56 96 76' : b === 'vogtei' ? '-34 -58 68 70' : ph ? '-56 -92 112 100' : sh ? '-48 -84 96 90' : '-34 -46 68 56'; return `<svg viewBox="${vb}"><g stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round">${Gr.G[b](lvl, fw, bh, sh, ph, ah)}</g></svg>`; }

function bauenHtml() {
  const pl = ui.platz ? ortPlatz(ui.platz) : null;
  const kats = [['alle', 'Alle'], ['rohstoffe', 'Rohstoffe'], ['nahrung', 'Nahrung'], ['handwerk', 'Handwerk'], ['wohnen', 'Wohnen'], ['dienste', 'Dienste'], ['gross', 'Großbauten']];
  if (imPosten()) {
    const liste = Object.entries(D.GEBAEUDE).filter(([b, g]) => S.postenGebaeudeErlaubt(b) && (!pl || g.platz === pl.typ) && D.POSTEN[ui.ort].plaetze.some(x => x.typ === g.platz));
    let h = `<p class="text">${pl ? esc(D.PLATZNAME[pl.typ]) + ': Diese Gebäude passen hierher.' : 'Gebaut wird mit Gold und Baustoffen aus der Hauptstadt.'}</p><div class="karten">`;
    for (const [b, g] of liste) { const k = S.kosten(b, 1), ok = S.bezahlbar(s, k); h += `<button class="karte${ok ? '' : ' zu-teuer'}" data-b="${b}">${bild(b)}${esc(g.name)}<small class="kosten" style="justify-content:center">${kostenHtml(k)}</small><small>${ico('uhr')} ${dauer(S.bauzeit(b, 1))}</small></button>`; }
    return h + '</div>' + (liste.length ? '' : '<p class="leer">Hier passt im Moment nichts.</p>');
  }
  let h = pl ? `<p class="text">${esc(D.PLATZNAME[pl.typ])}: Diese Gebäude passen hierher.</p>` : `<div class="kats">${kats.map(([k, n]) => `<button data-k="${k}" class="${ui.kat === k ? 'an' : ''}">${n}</button>`).join('')}</div>`;
  const liste = Object.entries(D.GEBAEUDE).filter(([, g]) => !g.fest && !g.nur && (pl ? g.platz === pl.typ : ui.kat === 'alle' || g.kat === ui.kat));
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
  if (a && a.dataset.a === 'chronik') { oeffnen('chronik'); return; }
  if (a && a.dataset.a === 'zurKrone') { oeffnen('krone'); return; }
  if (a && a.dataset.a === 'buch') { oeffnen('buch'); return; }
  if (a && a.dataset.a === 'buchSichern') { buchSeiteSichern(a.dataset.seite); return; }
  if (a && a.dataset.a === 'buchLaden') { buchSeiteLaden(a.dataset.seite); return; }
  if (a && a.dataset.a === 'kopieren') { textKopieren(); return; }
  if (a && a.dataset.a === 'einfuegen') { textEinfuegen(); return; }
  if (a && a.dataset.a === 'dynastie') { dynastieAbholen(); return; }
  if (a && a.dataset.a === 'postenAuf') { postenAufstieg(); return; }
  const rs = e.target.closest('[data-reise]'); if (rs) { ortWechseln(rs.dataset.reise); return; }
  if (ui.reiter !== 'bauen') return;
  const k = e.target.closest('[data-k]'); if (k) { ui.kat = k.dataset.k; blattZeichnen(); return; }
  const c = e.target.closest('[data-b]'); if (!c) return;
  const b = c.dataset.b;
  if (!S.bezahlbar(s, S.kosten(b, 1))) return toast(S.zuWenig ? S.zuWenig(s, S.kosten(b, 1)) : 'Zu wenig Rohstoffe');
  if (ui.platz) { const f = imPosten() ? S.postenBauen(s, ui.ort, ui.platz, b) : S.bauen(s, ui.platz, b); if (f) return toast(f); toast(D.GEBAEUDE[b].name + ' wird gebaut'); schliessen(); return; }
  const freie = imPosten() ? D.POSTEN[ui.ort].plaetze.filter(p => p.typ === D.GEBAEUDE[b].platz && S.postenPlatzOffen(PO(), p) && !PO().plaetze[p.id]) : D.PLAETZE.filter(p => p.typ === D.GEBAEUDE[b].platz && S.platzOffen(s, p) && !s.plaetze[p.id]);
  if (!freie.length) return toast(D.GEBAEUDE[b].platz === 'gross' ? 'Räume zuerst einen Platz im Königsviertel' : 'Gerade ist kein passender Platz frei: ' + D.PLATZNAME[D.GEBAEUDE[b].platz]);
  ui.reiter = 'karte'; ui.setzen = b; hinweis(); allesNeu();
});
// ---------- Ziel-Leiste: erste Schritte, danach das nächste Ziel des Auftrags ----------
function zielDaten() {
  const e = s.einstieg, E = D.EINSTIEG;
  if (e.schritt < E.length) { const z = E[e.schritt]; return { klein: `Ziel ${e.schritt + 1} von ${E.length} · Belohnung ${zahl(z.gold)} Gold`, text: z.text + (z.b ? ' ' + platzZeichen(D.GEBAEUDE[z.b].platz) : ''), knopf: 'Zeigen', a: 'einstieg' }; }
  const A = D.AUFTRAEGE[s.rang], ziele = S.auftrag(s); if (!A || !ziele.length) return null;
  if (s.auftragFertig || ziele.every(z => z.ok)) return { klein: 'Auftrag erfüllt', text: `<b>${esc(A.name)}</b>: steige in der Krone auf`, knopf: 'Krone', a: 'krone', voll: true };
  const i = ziele.findIndex(z => !z.ok), z = ziele[i];
  return { klein: `Auftrag · Ziel ${i + 1} von ${ziele.length}`, text: `${esc(z.text)}: <b>${zahl(z.wert)} / ${zahl(z.ziel)}</b>`, knopf: 'Zeigen', a: 'krone' };
}
const platzZeichen = typ => ({ wald: '🌲', hang: '⛰️', fluss: '🌊', frei: '🏠' })[typ] || '';
let zielStand = '';
function zielZeichnen() {
  const el = $('ziel'), d = ui.ort === 'haupt' && ui.reiter === 'karte' && !ui.setzen && !ui.auswahl ? zielDaten() : null;
  document.body.classList.toggle('mitZiel', !!d);
  if (!d) { el.hidden = true; return; }
  const h = `<div class="zt"><small>${d.klein}</small>${d.text}</div><button data-z="${d.a}">${d.knopf}</button>`;
  el.hidden = false; el.classList.toggle('voll', !!d.voll);
  if (h !== zielStand) { el.innerHTML = h; zielStand = h; }
}
$('ziel').addEventListener('click', e => {
  const k = e.target.closest('[data-z]'); if (!k) return;
  if (k.dataset.z === 'krone') return oeffnen('krone');
  const z = D.EINSTIEG[s.einstieg.schritt]; if (!z) return;
  if (z.platz) { const pl = S.platz(z.platz); tippen(z.platz); if (pl) zentrieren(pl.x, pl.y - 25); return; }
  const b = z.b, freie = D.PLAETZE.filter(p => p.typ === D.GEBAEUDE[b].platz && S.platzOffen(s, p) && !s.plaetze[p.id]);
  if (!freie.length) return toast('Gerade ist kein passender Platz frei: ' + D.PLATZNAME[D.GEBAEUDE[b].platz]);
  if (!S.bezahlbar(s, S.kosten(b, 1))) toast(S.zuWenig(s, S.kosten(b, 1)));
  ui.reiter = 'karte'; ui.setzen = b; hinweis(); allesNeu();
  const r = S.platz('rathaus'), n = freie.slice().sort((p, q) => Math.hypot(p.x - r.x, p.y - r.y) - Math.hypot(q.x - r.x, q.y - r.y))[0]; zentrieren(n.x, n.y);
});
function hinweis() {
  const el = $('hinweis');
  if (!ui.setzen) { el.hidden = true; return; }
  el.hidden = false; el.innerHTML = `<span>Wähle einen Platz für: ${esc(D.GEBAEUDE[ui.setzen].name)}</span><button id="abbruch">Abbrechen</button>`;
  $('abbruch').onclick = () => { ui.setzen = null; hinweis(); allesNeu(); };
}

const saechlich = n => ['Weiler', 'Dorf', 'Marktflecken'].includes(n), zum = n => saechlich(n) ? 'zum' : 'zur', dein = n => saechlich(n) ? 'dein' : 'deine';
// Titel mit Ehrentitel aus Ruhmessternen, z. B. „Kaiser der Große“
function titelVoll() { const e = s.dynastie ? S.ehrentitel(s.dynastie.sterne) : ''; return S.rang(s).titel + (e ? ' ' + e : ''); }
const STERN = '<svg class="ico" viewBox="0 0 20 20" style="display:inline-block;vertical-align:-3px"><path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z" fill="#ffcf3f" stroke="#4a3020" stroke-width="1.4" stroke-linejoin="round"/></svg>';
function dynastieHtml() {
  const d = s.dynastie, z = S.dynastieAuftrag(s), fertig = z.every(x => x.ok), n = S.naechsterEhrentitel(d.sterne);
  let h = `<div class="dyn-kopf"><h3>Auftrag des Kaisers Nr. ${d.nr}</h3><b>${STERN} ${d.sterne}</b></div>`;
  h += `<p class="text">Jeder Auftrag ist etwas größer als der letzte. Es gibt kein Ende.</p>`;
  for (const x of z) h += `<div class="ziel"><span>${esc(x.text)}</span><span class="${x.ok ? 'ok' : ''}">${zahl(Math.min(x.wert, x.ziel))} / ${zahl(x.ziel)}${x.ok ? ' ✓' : ''}</span><div class="balken"><i style="width:${Math.min(100, x.wert / x.ziel * 100)}%"></i></div></div>`;
  h += `<div class="item belohnung"><span><b>Belohnung</b><small>${zahl(S.dynastieBelohnung(s))} Gold und ein Ruhmesstern ${STERN}</small></span></div>`;
  if (fertig) h += `<button class="knopf" data-a="dynastie">Belohnung abholen</button>`;
  h += `<p class="text">${n ? `Noch ${n[0] - d.sterne} ${n[0] - d.sterne === 1 ? 'Stern' : 'Sterne'} bis zum Ehrentitel <b>„${esc(n[1])}“</b>.` : 'Du trägst den höchsten Ehrentitel.'} Ehrentitel: ${D.CFG.dynastie.titel.map(([k, t]) => k + ' Sterne „' + esc(t) + '“').join(', ')}.</p>`;
  return h;
}
function dynastieAbholen() {
  const vorher = S.ehrentitel(s.dynastie.sterne), gold = S.dynastieBelohnung(s);
  const f = S.dynastieAbschliessen(s); if (f) { toast(f); return; }
  const neu = S.ehrentitel(s.dynastie.sterne);
  if (neu !== vorher) dialog('Neuer Ehrentitel!', `<p>Du bist jetzt <b>${esc(titelVoll())}</b>.</p><p>${zahl(gold)} Gold sind in der Stadtkasse. Der nächste Auftrag des Kaisers wartet.</p>`);
  else toast(`Ruhmesstern ${s.dynastie.sterne}! ${zahl(gold)} Gold erhalten`);
  allesNeu();
}
// Chronik: Zeitleiste der Ränge und Ehrentitel, darunter Rekorde (zählt ab Beginn der Chronik)
function chronikHtml() {
  const c = s.chronik, rk = S.rekorde(s), e = c.eintraege;
  const krone = '<svg viewBox="0 0 24 20" width="16" height="14"><path d="M3 17l-1-10 5 4 4-7 4 7 5-4-1 10z" fill="#ffcf3f" stroke="#4a3020" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const letzterRang = [...e].reverse().find(x => x.art !== 'titel');
  let h = '<div class="zeitleiste">';
  for (const x of e) {
    const tag = `<small> · Tag ${S.spieltag(x.uhr)}</small>`;
    if (x.art === 'titel') h += `<div class="zl-eintrag"><i class="zl-punkt stern">${STERN}</i><b>Ehrentitel „${esc(x.titel)}“</b>${tag}</div>`;
    else {
      const name = x.art === 'beginn' ? 'Beginn der Chronik: ' + D.RAENGE[x.rang].name : x.rang === 0 ? 'Weiler gegründet' : D.RAENGE[x.rang].name;
      h += `<div class="zl-eintrag"><i class="zl-punkt${x === letzterRang ? ' jetzt' : ''}">${x === letzterRang ? krone : ''}</i><b>${esc(name)}</b>${tag}</div>`;
    }
  }
  for (let r = s.rang + 1; r < D.RAENGE.length; r++) h += `<div class="zl-eintrag offen"><i class="zl-punkt"></i><b>${esc(D.RAENGE[r].name)}</b></div>`;
  h += '</div>';
  const kurz = n => n >= 1e6 ? (n / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' Mio.' : zahl(n);
  h += `<h3>Rekorde</h3><div class="werte">
    <div class="wert"><span>Meiste Einwohner</span><b>${zahl(rk.einwohner)}</b></div><div class="wert"><span>Steuern pro Stunde</span><b>${zahl(rk.steuern)}</b></div>
    <div class="wert"><span>Angriffe abgewehrt</span><b>${zahl(rk.abgewehrt)} von ${zahl(rk.angriffe)}</b></div><div class="wert"><span>Waren aus dem Reich</span><b>${kurz(rk.geliefert)}</b></div>
    <div class="wert"><span>Feste gefeiert</span><b>${zahl(rk.feste)}</b></div><div class="wert"><span>Gold eingenommen</span><b>${kurz(rk.gold)}</b></div></div>`;
  if (e[0] && e[0].art === 'beginn') h += `<p class="text">Die Chronik zählt seit Tag ${S.spieltag(e[0].uhr)}. Was vorher geschah, ist nicht überliefert.</p>`;
  h += `<button class="knopf zweit" data-a="zurKrone">Zurück zur Krone</button>`;
  return h;
}
function kroneHtml() {
  if (imPosten()) return postenKroneHtml();
  const z = S.auftrag(s), R = S.rang(s), A = D.AUFTRAEGE[s.rang];
  let h = `<div class="werte"><div class="wert"><span>Rang</span><b>${esc(R.name)}</b></div><div class="wert"><span>Dein Titel</span><b>${esc(titelVoll())}</b></div></div>`;
  if (s.dynastie) h += dynastieHtml();
  if (A) {
    h += `<h3>Auftrag der Krone: ${esc(A.name)}</h3>`;
    for (const x of z) h += `<div class="ziel"><span>${esc(x.text)}</span><span class="${x.ok ? 'ok' : ''}">${zahl(Math.min(x.wert, x.ziel))} / ${zahl(x.ziel)}${x.ok ? ' ✓' : ''}</span><div class="balken"><i style="width:${Math.min(100, x.wert / x.ziel * 100)}%"></i></div></div>`;
    if (s.auftragFertig) {
      const f = S.kannAufsteigen(s), n = D.RAENGE[s.rang + 1];
      h += f ? `<p class="text ok">Auftrag erfüllt! ${esc(f)}.</p>` : `<button class="knopf" data-a="aufsteigen">Aufsteigen ${zum(n.name)} ${esc(n.name)}</button>`;
    } else h += `<p class="text">Erfülle alle Ziele, dann steigt ${dein(R.name)} ${esc(R.name)} ${zum(D.RAENGE[s.rang + 1].name)} ${esc(D.RAENGE[s.rang + 1].name)} auf.</p>`;
    if (s.rang >= D.CFG.reich.ab) h += `<p class="text">Tochterstädte gründest du über den Reiter <b>Reich</b>.</p>`;
  }
  h += `<button class="knopf zweit" data-a="chronik" style="margin:10px 0 4px">Chronik deiner Herrschaft</button><button class="knopf zweit" data-a="buch" style="margin:6px 0 4px">Spielstandbuch</button>`;
  if (s.unmut > 0) {
    const u = D.CFG.unmut;
    h += `<p class="text warnung">${S.streik(s) ? 'Deine Bewohner streiken: Betriebe arbeiten nur halb so schnell.' : S.wegzug(s) > 0 ? `${Math.round(S.wegzug(s) * 100)} % deiner Bewohner sind weggezogen.` : 'Deine Bewohner sind unzufrieden. Bleibt das so, ziehen sie weg.'} Mach sie wieder zufrieden (über ${Math.round(u.erholung * 100)} %).</p>`;
  }
  h += `<h3>Wünsche deiner Bewohner</h3>`;
  const e = (s.zuletzt && s.zuletzt.erfuellung) || {};
  const WU = S.wuensche(s);
  for (const w in WU) { const v = e[w] ?? 1; h += `<div class="zeile"><span style="display:flex;gap:4px;align-items:center">${ico(w)}${esc(D.WUNSCHNAME[w])}</span><div class="balken"><i class="${v < .6 ? 'rot' : ''}" style="width:${v * 100}%"></i></div><span>${Math.round(v * 100)} %</span></div>`; }
  if (R.haus) { const hs = S.hauser(s), fw = hs.filter(id => s.plaetze[id].fw).length; h += `<p class="text">${fw} von ${hs.length} Häusern sind schon Fachwerkhäuser oder besser. Hütten mit ${R.haus.map(warenName).join(' und ')} wachsen zum Fachwerkhaus mit mehr Bewohnern.</p>`; }
  if (R.haus2) { const hs = S.hauser(s), bh = hs.filter(id => s.plaetze[id].bh).length; h += `<p class="text">${bh} von ${hs.length} Häusern sind schon Bürgerhäuser oder besser. Fachwerkhäuser mit Bier aus der Taverne und Kerzen wachsen zum Bürgerhaus.</p>`; }
  if (R.haus3) { const hs = S.hauser(s), sh = hs.filter(id => s.plaetze[id].sh).length; h += `<p class="text">${sh} von ${hs.length} Häusern sind schon Steinhäuser oder besser. Bürgerhäuser mit Kirche und Heiler wachsen zum Steinhaus.</p>`; }
  if (R.haus4) { const hs = S.hauser(s), ph = hs.filter(id => s.plaetze[id].ph).length; h += `<p class="text">${ph} von ${hs.length} Häusern sind schon Patrizierhäuser oder besser. Steinhäuser mit Wein, Salz und Badehaus wachsen zum Patrizierhaus.</p>`; }
  if (R.haus5) { const hs = S.hauser(s), ah = hs.filter(id => s.plaetze[id].ah).length; h += `<p class="text">${ah} von ${hs.length} Häusern sind Adelshöfe. Patrizierhäuser mit Fisch aus dem Fischerdorf wachsen zum Adelshof.</p>`; }
  if (s.rang >= 3) h += verteidigungHtml();
  h += `<h3>Land erkunden</h3>`;
  for (const id in D.GEBIETE) {
    const g = D.GEBIETE[id], st = s.gebiete[id];
    const info = st && st.fertig ? '<span class="ok">erschlossen ✓</span>' : st ? 'wird erkundet, noch ' + dauer(st.rest) : (g.gesperrt || s.rang < g.ab) ? 'ab ' + esc(D.RAENGE[g.ab].name) : 'bereit';
    h += `<button class="item" data-gebiet="${id}"><span>${esc(g.name)}</span><small>${info}</small></button>`;
  }
  return h;
}
function berichtZeile(b) {
  const raub = Object.entries(b.raub || {}).map(([w, n]) => `${zahl(n)} ${esc(warenName(w))}`).join(', ');
  const schaden = b.schaden && Object.prototype.hasOwnProperty.call(s.plaetze, b.schaden) ? D.GEBAEUDE[s.plaetze[b.schaden].b].name : null;
  return `<div class="item bericht${b.sieg ? '' : ' verloren'}"><span>${ico(b.sieg ? 'schild' : 'angriff')}<b>${esc(b.name)} ${b.sieg ? 'abgewehrt' : 'nicht abgewehrt'}</b><small>Angriff ${zahl(b.staerke)} gegen Verteidigung ${zahl(b.verteidigung)} · vor ${dauer(s.uhr - b.uhr)}${raub ? '<br>Geraubt' + (b.anteil ? ` (${Math.round(b.anteil * 100)} %)` : '') + ': ' + raub : ''}${schaden ? '<br>Beschädigt: ' + esc(schaden) : ''}</small></span></div>`;
}
function verteidigungHtml() {
  const v = S.verteidigungTeile(s), ges = S.verteidigung(s), u = s.ueberfall;
  let h = `<h3>Verteidigung</h3><div class="werte"><div class="wert"><span>Verteidigung</span><b>${ges}</b></div><div class="wert"><span>Stadtmauer</span><b>${v.mauer}</b></div>${v.burg ? `<div class="wert"><span>Burg</span><b>${v.burg}</b></div>` : ''}<div class="wert"><span>Stadtwache</span><b>${v.wache}</b><span>${v.wachen} Wachen</span></div><div class="wert"><span>Bürgerwehr</span><b>${v.buerger}</b></div></div>`;
  if (u.kommt) {
    const max = Math.max(u.kommt.staerke, ges, 1);
    h += `<p class="text warnung">${esc(u.kommt.name)} ziehen heran! Ankunft in ${dauer(u.kommt.rest)}.</p><div class="zeile"><span>Angriff</span><div class="balken"><i class="rot" style="width:${u.kommt.staerke / max * 100}%"></i></div><span>${u.kommt.staerke}</span></div><div class="zeile"><span>Verteidigung</span><div class="balken"><i style="width:${ges / max * 100}%"></i></div><span>${ges}</span></div>`;
    h += `<p class="text">${ges >= u.kommt.staerke ? 'Die Verteidigung reicht: sie werden abziehen.' : 'Die Verteidigung reicht nicht. Waren werden gestohlen' + (ges < u.kommt.staerke * D.CFG.ueberfall.schadenUnter ? ', und ein Betrieb wird beschädigt.' : '.')}</p>`;
  } else h += `<p class="text">Ab und zu ziehen Wölfe, Raubritter${s.rang >= 4 ? ' oder ein fremdes Heer' : ''} heran. Mauer, Kaserne und Waffen schützen die Stadt.</p>`;
  if (u.berichte.length) h += `<h3>Berichte</h3>` + u.berichte.slice(0, 3).map(berichtZeile).join('');
  return h;
}
function gebietHtml() {
  const id = ui.gebiet, g = D.GEBIETE[id], st = s.gebiete[id];
  let h = `<p class="text">${esc(g.text || 'Unbekanntes Land.')}</p>`;
  if (st && st.fertig) return h + `<p class="text ok">Erschlossen ✓</p>`;
  if (st) return h + `<h3>Wird erkundet</h3><div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${(1 - st.rest / st.gesamt) * 100}%"></i></div><span>noch ${dauer(st.rest)}</span></div>`;
  if (g.gesperrt || s.rang < g.ab) return h + `<p class="text">Erst ab Rang <b>${esc(D.RAENGE[g.ab].name)}</b>.</p>`;
  const f = S.kannErschliessen(s, id);
  h += `<div class="kosten">${kostenHtml(S.gebietKosten(s, id))}<span>${ico('uhr')}${dauer(S.gebietZeit(s, id))}</span></div>`;
  h += `<button class="knopf" data-a="erschliessen" ${f ? 'disabled' : ''}>${f ? esc(f) : g.gross ? 'Platz räumen' : 'Erschließen'}</button>`;
  return h;
}
function reichHtmlAlt() { return s.rang >= 3 ? `<p class="text">Hier gründest du bald Tochterstädte wie ein Fischerdorf, eine Bergstadt oder einen Weinort und legst Handelsrouten an.</p><p class="text">Das kommt mit einem späteren Update.</p>` : `<p class="text">Ab dem Rang <b>Stadt</b> gründest du hier Tochterstädte wie ein Fischerdorf oder eine Bergstadt und legst Handelsrouten an.</p><p class="text">Dein ${esc(S.rang(s).name)} hat noch einen weiten Weg vor sich.</p>`; }

// Netto-Raten pro Minute aus dem letzten Spielschritt: Erzeugung minus Verbrauch durch Bewohner und Betriebe
function bilanz() {
  const z = s.zuletzt || { prod: {}, proBetrieb: {}, verbraucht: {} }, n = {}, plus = {}, minus = {};
  for (const w in D.WAREN) { plus[w] = (z.prod[w] || 0) + ((z.kontorKauf || {})[w] || 0); minus[w] = z.verbraucht[w] || 0; }
  for (const o of Object.values(s.reich.posten)) if (o.zuletzt) { for (const w in o.zuletzt.aus) plus[w] += o.zuletzt.aus[w]; for (const w in o.zuletzt.ein) minus[w] += o.zuletzt.ein[w]; }
  for (const id in z.proBetrieb) { const g = D.GEBAEUDE[s.plaetze[id] ? s.plaetze[id].b : ''] ; if (g && g.ein) for (const w in g.ein) minus[w] += z.proBetrieb[id] * g.ein[w]; }
  for (const w in D.WAREN) n[w] = plus[w] - minus[w];
  Object.defineProperty(n, 'teile', { value: { plus, minus } });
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
    if ((D.WAREN[w].ab || 0) > s.rang || (w === 'fisch' && !S.fischAktiv(s) && !s.waren.fisch)) continue;
    const netto = n[w];
    h += `<div class="zeile"><span style="display:flex;gap:4px;align-items:center">${ico(w)}${esc(D.WAREN[w].name)}</span><div class="balken"><i class="${netto < -0.05 ? 'rot' : ''}" style="width:${Math.min(100, s.waren[w] / cap * 100)}%"></i></div><span>${zahl(s.waren[w])} · ${netto >= -0.05 ? '+' : '−'}${komma(Math.abs(netto))}/min${n.teile.plus[w] > 0.05 && n.teile.minus[w] > 0.05 ? `<small class="teile">+${komma(n.teile.plus[w])} / −${komma(n.teile.minus[w])}</small>` : ''}</span></div>`;
  }
  h += `<p class="text">Platz pro Ware: ${zahl(cap)}. Ist eine Ware voll, hören ihre Betriebe auf, bis wieder Platz ist.</p>`;
  if (s.rang >= 1) { h += `<h3>Ketten</h3>`; for (const k in D.KETTEN) h += ketteHtml(k); }
  const arbeitend = Object.values(r.arbeit).reduce((a, x) => a + x.hat, 0);
  h += `<div class="werte"><div class="wert"><span>Einwohner</span><b>${r.ew}</b></div><div class="wert"><span>Arbeiten</span><b>${arbeitend}</b></div><div class="wert"><span>Ohne Arbeit</span><b>${r.frei}</b></div><div class="wert"><span>Steuern</span><b>+${komma(S.steuer(s, r.ew))}</b><span>Gold pro Minute</span></div>${s.zuletzt && s.zuletzt.marktGold > 0 ? `<div class="wert"><span>Markt</span><b>+${komma(s.zuletzt.marktGold)}</b><span>Gold pro Minute</span></div>` : ''}</div>`;
  const fehlt = Object.values(r.arbeit).reduce((a, x) => a + x.bedarf - x.hat, 0);
  if (fehlt > 0) h += `<p class="text warnung">Es fehlen ${fehlt} Arbeiter. Baue oder vergrößere Hütten, oder pausiere einen Betrieb.</p>`;
  for (const w in r.verbrauch) if (n[w] < -0.05 && s.waren[w] < cap * .2) h += `<p class="text warnung">Es wird mehr ${esc(D.WAREN[w].name)} verbraucht als ${w === 'fisch' ? 'das Fischerdorf liefert' : D.WAREN[w].kauf ? 'das Kontor kauft und das Reich liefert' : 'hergestellt'}.</p>`;
  return h;
}
function zustandText(id) {
  const z = s.zuletzt, zs = z ? z.zustand[id] || '' : '';
  if (zs.startsWith('mangel:')) return `Fehlt ${esc(warenName(zs.slice(7)))}: der Betrieb wartet auf Nachschub.`;
  if (zs === 'voll') return 'Lager voll: der Betrieb wartet, bis wieder Platz ist.';
  if (zs === 'arbeiter') return 'Keine Arbeiter frei. Baue Hütten für mehr Bewohner.';
  if (zs === 'kaputt') return 'Bei einem Überfall beschädigt: der Betrieb steht still, bis er repariert ist.';
  return '';
}
// Engpass-Hinweis: wer liefert die fehlende Ware und wie viel wird gebraucht?
function engpassHtml(id) {
  const z = s.zuletzt, zs = z ? z.zustand[id] || '' : '';
  if (!zs.startsWith('mangel:')) return '';
  const w = zs.slice(7), b = erzeuger(w), r = S.raten(s);
  let bedarf = 0;
  for (const i in r.moeglich) { const g = D.GEBAEUDE[s.plaetze[i].b]; if (g.ein && g.ein[w]) bedarf += r.moeglich[i] * g.ein[w]; }
  if (w === 'waffen') bedarf += S.wachen(s) * D.CFG.wache.waffen;
  const hat = z.prod[w] || 0, name = D.GEBAEUDE[b].name;
  const ids = Object.keys(s.plaetze).filter(i => s.plaetze[i].b === b);
  let h = `<p class="text warnung">${ids.length ? `${esc(name)} liefert ${komma(hat)} ${esc(warenName(w))}/min, gebraucht werden ${komma(bedarf)}. ${esc(name)} ausbauen oder eine weitere bauen.` : `Du hast noch keine ${esc(name)}. Sie liefert ${esc(warenName(w))}.`}</p>`;
  if (ids.length) h += `<button class="knopf zweit" data-zu="${b}">Zur ${esc(name)}</button>`;
  return h;
}
// Vorteil eines Abschnitts (Burg und Großbauten); zuwachs: nur was dieser Abschnitt neu bringt
function vorteilText(g, i, zuwachs) {
  const d = arr => arr ? arr[i] - (zuwachs ? (arr[i - 1] || 0) : 0) : 0, pr = x => Math.round(x * 100) + ' %';
  return [d(g.schutz) ? 'Verteidigung +' + d(g.schutz) : '', d(g.verteidigungBonus) > 1e-9 ? 'Verteidigung +' + pr(d(g.verteidigungBonus)) : '', d(g.steuerBonus) > 1e-9 ? 'Steuern +' + pr(d(g.steuerBonus)) : '', d(g.zufriedenBonus) > 1e-9 ? 'Zufriedenheit +' + pr(d(g.zufriedenBonus)) : ''].filter(Boolean).join(', ');
}
// Sofort fertigstellen: Knopf unter dem Baufortschritt
function sofortHtml(pid, postenId) {
  const k = S.sofortKosten(s, pid, postenId); if (k == null) return '';
  const f = S.kannSofort(s, pid, postenId);
  return `<button class="knopf sofort" data-a="sofort" ${f ? 'disabled' : ''}>Sofort fertig · ${ico('gold')}${zahl(k)}</button><p class="text" style="margin-top:2px">Kostet doppelt so viel, wie in der Restzeit an Steuern hereinkäme, mindestens ${zahl(D.CFG.sofort.min)} Gold.</p>`;
}
// Stadtkasse im Rathaus: Einnahmen und laufende Kosten pro Stunde
function kasseHtml() {
  const K = D.CFG.kasse;
  let h = `<h3>Stadtkasse</h3>`;
  if (s.rang < K.ab) return h + `<p class="text">Ab der ${esc(D.RAENGE[K.ab].name)} kosten Verteidigung und später die Außenposten laufend Gold.</p>`;
  const z = s.zuletzt || {}, k = S.kasse(s), st = (z.gold || 0) * 60, mk = (z.marktGold || 0) * 60, ko = (z.kontorGold || 0) * 60, vt = S.verteidigungTeile(s);
  const zeile = (t, v, minus) => `<div class="zeile kasse"><span>${t}</span><b class="${minus ? 'minus' : 'plus'}">${minus ? '−' : '+'} ${zahl(v)} / h</b></div>`;
  const karren = Object.values(s.reich.posten).reduce((a, o) => a + (o.gruendung ? 0 : o.karren), 0);
  h += zeile('Steuern', st) + (mk > 0.5 ? zeile('Markt', mk) : '') + (ko > 0.5 ? zeile('Kontor (Einkauf)', ko, 1) : '');
  h += zeile(`Sold (Verteidigung ${vt.mauer + vt.burg + vt.wache})`, k.sold, 1);
  if (k.vogtei) h += zeile('Vögte der Außenposten', k.vogtei, 1);
  if (karren) h += zeile(`Ochsenkarren (${karren})`, k.karren, 1);
  const erg = st + mk - ko - k.summe;
  h += `<div class="zeile kasse summe"><b>Ergebnis</b><b class="${erg < 0 ? 'minus' : 'plus'}">${erg < 0 ? '−' : '+'} ${zahl(Math.abs(erg))} Gold / h</b></div>`;
  if (s.kasseFehlt > 0.05) h += `<p class="text warnung">Die Kasse ist leer: Verteidigung −${Math.round(K.strafeVerteidigung * s.kasseFehlt * 100)} %, Zufriedenheit −${Math.round(K.strafeZufrieden * s.kasseFehlt * 100)} %, bis wieder Gold da ist.</p>`;
  else h += `<p class="text">Sold kostet ${K.sold} Gold je Verteidigungspunkt und Stunde${s.rang >= D.CFG.reich.ab ? `, jeder Vogt ${K.vogtei} je Stufe, jeder Karren ${K.karren}` : ''}. Fehlt Gold, sinken Verteidigung und Zufriedenheit.</p>`;
  return h;
}
// Privilegien als Urkunden: jedes Siegel ist eine Stufe
function privilegHtml() {
  const C = D.CFG.privileg;
  let h = `<h3>Privilegien</h3>`;
  if (s.rang < C.ab) return h + `<p class="text">Ab der ${esc(D.RAENGE[C.ab].name)} kannst du der Krone Privilegien abkaufen.</p>`;
  h += `<p class="text">Urkunden der Krone: einmal gekauft, gilt für immer. Jedes Siegel ist eine Stufe.</p><div class="urkunden">`;
  for (const id in D.PRIVILEGIEN) {
    const P = D.PRIVILEGIEN[id], n = s.privilegien[id] || 0, pr = S.privilegPreis(s, id), f = S.kannPrivileg(s, id), ab = P.ab ?? C.ab;
    const siegel = [0, 1, 2].map(i => `<svg viewBox="-12 -12 24 24" class="siegel"><circle r="10" fill="${i < n ? '#b8432c' : '#e9dcbc'}" stroke="${F.st}" stroke-width="1.6"/><path d="M-4,-1l4,-4 4,4-4,4z" fill="${i < n ? '#ffcf3f' : '#d9c39b'}"/></svg>`).join('');
    const knopf = s.rang < ab ? `<small>ab ${esc(D.RAENGE[ab].name)}</small>` : pr == null ? `<small class="ok">Alle Siegel ✓</small>` : `<button class="knopf klein" data-priv="${id}" ${f ? 'disabled' : ''}>${ico('gold')}${zahl(pr)}</button>`;
    h += `<div class="urkunde"><b>${esc(P.name)}</b><small>${esc(P.text)}</small><div>${siegel}</div>${knopf}</div>`;
  }
  return h + `</div>`;
}
function infoHtml() {
  if (imPosten()) return postenInfoHtml();
  const id = ui.auswahl, p = s.plaetze[id]; if (!p) return '';
  const g = D.GEBAEUDE[p.b], r = S.raten(s), z = s.zuletzt;
  const text = p.ah ? g.text6 : p.ph ? g.text5 : p.sh ? g.text4 : p.bh ? g.text3 : p.fw ? g.text2 : g.text;
  let h = `<div style="display:flex;gap:10px;align-items:center"><div style="width:84px;flex:none">${bild(p.b, Math.max(1, p.lvl), p.fw, p.bh, p.sh, p.ph, p.ah)}</div><p class="text">${esc(text || '')}</p></div>`;
  const zt = p.kaputt ? zustandText(id) || 'Bei einem Überfall beschädigt.' : p.lvl > 0 && !p.pause ? zustandText(id) : '';
  if (zt) h += `<p class="text warnung">${zt}</p>`;
  if (S.streik(s) && g.arbeiter) h += `<p class="text warnung">Streik: alle Betriebe arbeiten nur halb so schnell.</p>`;
  h += `<div class="werte">`;
  const max = S.maxStufe(p.b);
  if (p.lvl > 0) h += `<div class="wert"><span>${g.abschnitte ? 'Abschnitt' : 'Stufe'}</span><b>${p.lvl} / ${max}</b>${g.abschnitte ? `<span>${esc(g.abschnitte[p.lvl - 1])}</span>` : ''}</div>`;
  if (g.schutz && p.lvl > 0) h += `<div class="wert"><span>Verteidigung</span><b>+${g.schutz[p.lvl - 1]}</b><span>ganze Stadt: ${S.verteidigung(s)}</span></div>`;
  if (p.lvl > 0 && (g.steuerBonus || g.zufriedenBonus || g.verteidigungBonus)) { const v = vorteilText(g, p.lvl - 1, false); if (v) h += `<div class="wert"><span>Vorteil</span><b style="font-size:16px">${esc(v)}</b></div>`; }
  if (g.kauf && p.lvl > 0) h += `<div class="wert"><span>Kauft bis zu</span><b>${g.kauf[p.lvl - 1]}</b><span>Waren pro Minute</span></div><div class="wert"><span>Ausgaben</span><b>−${komma((z && z.kontorGold) || 0)}</b><span>Gold pro Minute</span></div>`;
  if (g.arbeiter && g.wache && p.lvl > 0) { const a = r.arbeit[id] || { hat: 0, bedarf: 0 }, C = D.CFG.wache; h += `<div class="wert"><span>Wachen</span><b>${a.hat} / ${a.bedarf}</b></div><div class="wert"><span>Verteidigung</span><b>+${Math.round(a.hat * (C.ohneWaffen + (C.mitWaffen - C.ohneWaffen) * (s.waffenOk ?? 1)))}</b><span>ganze Stadt: ${S.verteidigung(s)}</span></div>`; }
  else if (g.arbeiter && p.lvl > 0) { const a = r.arbeit[id] || { hat: 0, bedarf: 0 }; h += `<div class="wert"><span>Arbeiter</span><b>${a.hat} / ${a.bedarf}</b></div><div class="wert"><span>${esc(D.WAREN[g.ware].name)}</span><b>+${komma((z && z.proBetrieb[id]) || 0)}</b><span>pro Minute</span></div>`; }
  if (g.einwohner && p.lvl > 0) { const R0 = S.rang(s), nx = p.ah ? null : p.ph ? (R0.haus5 ? ['Adelshof', g.einwohner6] : null) : p.sh ? (R0.haus4 ? ['Patrizierhaus', g.einwohner5] : null) : p.bh ? (R0.haus3 ? ['Steinhaus', g.einwohner4] : null) : p.fw ? (R0.haus2 ? ['Bürgerhaus', g.einwohner3] : null) : ['Fachwerkhaus', g.einwohner2]; h += `<div class="wert"><span>Bewohner</span><b>${S.hausEinwohner(p)}</b>${nx ? `<span>als ${nx[0]} ${nx[1][p.lvl - 1]}</span>` : ''}</div>`; }
  if (g.versorgt && p.lvl > 0) h += `<div class="wert"><span>Versorgt</span><b>${g.versorgt[p.lvl - 1]}</b><span>Einwohner</span></div><div class="wert"><span>Ganze Stadt</span><b>${zahl(S.dienst(s, g.dienst))} / ${r.ew}</b><span>versorgt / Einwohner</span></div>`;
  if (g.platzLager) h += `<div class="wert"><span>Platz pro Ware</span><b>${zahl(S.lagerPlatz(s))}</b></div>`;
  if (g.dienst === 'feuer' && p.lvl > 0) h += `<div class="wert"><span>Brandschutz</span><b>${Math.round(S.schutz(s, 'feuer') * 100)} %</b><span>ganze Stadt</span></div>`;
  h += '</div>';
  if (p.b === 'rathaus') h += kasseHtml() + privilegHtml() + festHtml() + schutzHtml();
  if (g.wache && p.lvl > 0) h += `<p class="text">Jede Wache braucht ${komma(D.CFG.wache.waffen * 60)} Waffen pro Stunde. Mit Waffen ist sie fast dreimal so stark.</p>`;
  if (g.ein) h += `<p class="text">Braucht ${Object.entries(g.ein).map(([w, n]) => `${n} ${esc(warenName(w))}`).join(' und ')} für 1 ${esc(warenName(g.ware))}.</p>`;
  // Haus: Wachstum zur nächsten Hausstufe
  const R = S.rang(s);
  if (p.b === 'huette' && p.lvl > 0 && R.haus) {
    const ok = z && z.versorgtHaus ? z.versorgtHaus[id] : false, C = D.CFG, fehlt = z && z.hausFehlt ? z.hausFehlt[id] : null;
    const k = S.hausZiel(p, R), F3 = ['fw', 'bh', 'sh', 'ph', 'ah'], HZ = ['hz', 'hz2', 'hz3', 'hz4', 'hz5'], NAMEN = ['Fachwerkhaus', 'Bürgerhaus', 'Steinhaus', 'Patrizierhaus', 'Adelshof'];
    const ws = [R.haus, R.haus2, R.haus3, R.haus4, R.haus5].slice(0, k + 1).reduce((a, x) => a.concat(x || []), []);
    const fertig = !!p[F3[k]], hz = p[HZ[k]] || 0;
    h += `<h3>${fertig ? NAMEN[k] : 'Wachsen zum ' + NAMEN[k]}</h3><div class="kosten">${ws.map(w => `<span>${ico(w)}${esc(warenName(w))}</span>`).join('')}</div>`;
    if (!fertig) h += ok ? `<div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${Math.min(100, hz / C.hausAufstieg * 100)}%"></i></div><span>noch ${dauer(C.hausAufstieg - hz)}</span></div>`
      : `<p class="text warnung">Hier fehlt ${esc(warenName(fehlt || ws[0]))}: Es reicht noch nicht für alle Häuser.</p>`;
    else h += ok ? `<p class="text ok">Gut versorgt.</p>` : `<p class="text warnung">Fehlt ${esc(warenName(fehlt || ws[0]))}: wird in ${dauer(C.hausAbstieg + hz)} wieder ${k === 0 ? 'zur Hütte' : 'zum ' + NAMEN[k - 1]}.</p>`;
  }
  // Taverne: Bierverbrauch
  if (g.dienst === 'badehaus' && p.lvl > 0) h += `<p class="text">Heizt mit ${komma(Math.min(S.dienst(s, 'badehaus'), r.ew) * D.CFG.kohleProBadegast)} Kohle pro Minute für alle Badehäuser zusammen. Kohle kommt aus der Köhlerei.</p>`;
  if (g.kauf && p.lvl > 0) h += kontorHtml();
  if (g.abschnitte && (g.steuerBonus || g.zufriedenBonus || g.verteidigungBonus)) h += `<h3>Abschnitte</h3>` + g.abschnitte.map((n, i) => `<div class="zeile" style="grid-template-columns:1fr auto"><span>${i + 1} ${esc(n)}</span><span class="${p.lvl > i ? 'ok' : ''}">${esc(vorteilText(g, i, true))}${p.lvl > i ? ' ✓' : ''}</span></div>`).join('') + (p.b === 'kathedrale' ? `<p class="text">Fertig schützt die Kathedrale die ganze Stadt vor Seuchen.</p>` : '');
  if (g.dienst === 'taverne' && p.lvl > 0) h += `<p class="text">Braucht ${komma(Math.min(S.dienst(s, 'taverne'), r.ew) * D.CFG.bierProEinwohner)} Bier pro Minute für alle Tavernen zusammen. Bier kommt aus der Brauerei.</p>`;
  // Markt: Verkaufsgrenzen in drei Stufen
  if (g.verkauf && p.lvl > 0) h += marktHtml(p);
  // Kette dieses Betriebs
  const kette = Object.keys(D.KETTEN).find(k => D.KETTEN[k].includes(g.ware));
  if (kette && s.rang >= 1) h += `<h3>Kette</h3>` + ketteHtml(kette, g.ware) + engpassHtml(id);
  if (p.kaputt) {
    const k = S.reparaturKosten(s, id), ok = S.bezahlbar(s, k);
    h += `<h3>Reparieren</h3><div class="kosten">${kostenHtml(k)}</div><button class="knopf" data-a="reparieren" ${ok ? '' : 'disabled'}>${ok ? 'Reparieren' : 'Zu wenig Rohstoffe'}</button>`;
  }
  const wort = g.abschnitte ? 'Abschnitt' : 'Stufe', nameZiel = z2 => g.abschnitte ? ` (${g.abschnitte[z2 - 1]})` : '';
  if (p.bau) {
    h += `<h3>${p.lvl ? 'Ausbau auf ' + wort + ' ' + p.bau.ziel + nameZiel(p.bau.ziel) : 'Wird gebaut'}</h3><div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${(1 - p.bau.rest / Math.max(1, p.bau.gesamt)) * 100}%"></i></div><span>noch ${dauer(p.bau.rest)}</span></div>` + sofortHtml(id);
  } else if (g.kosten && p.lvl < max) {
    const k = S.kosten(p.b, p.lvl + 1, s), f = S.kannAusbauen(s, id);
    h += `<h3>Ausbau auf ${wort} ${p.lvl + 1}${nameZiel(p.lvl + 1)}</h3><div class="kosten">${kostenHtml(k)}<span>${ico('uhr')}${dauer(S.bauzeit(p.b, p.lvl + 1))}</span></div>`;
    h += `<button class="knopf" data-a="ausbau" ${f ? 'disabled' : ''}>${f ? esc(f) : 'Ausbauen'}</button>`;
  } else if (g.kosten) h += `<p class="text ok">Höchste Stufe erreicht.</p>`;
  if (g.arbeiter && p.lvl > 0 && !g.wache) h += `<button class="knopf zweit" data-a="pause">${p.pause ? 'Weiterarbeiten lassen' : 'Pausieren (Arbeiter gehen woanders hin)'}</button>`;
  if (!g.fest && !g.abschnitte) { const f = S.kannAbreissen(s, id); h += `<button class="knopf zweit abriss" data-a="abreissen" ${f ? 'disabled' : ''}>${f && f !== 'Wird gerade gebaut' ? 'Abreißen: ' + esc(f) : 'Abreißen'}</button>`; }
  return h;
}
function kontorHtml() {
  const z = s.zuletzt || {}, cap = S.lagerPlatz(s), C = D.CFG.kontor;
  let h = `<h3>Was soll gekauft werden?</h3><div class="mstufen kopf"><span></span><span>Nie</span><span>Bis halb voll</span><span>Bis voll</span></div>`;
  for (const w in C.preis) {
    const st = s.kontor[w] ?? 1, v = (z.kontorKauf || {})[w];
    h += `<div class="mstufen"><span>${ico(w)}${esc(D.WAREN[w].name)}<small>${komma(C.preis[w])} Gold · im Lager ${zahl(s.waren[w])}${v ? ' · +' + komma(v) + '/min' : ''}</small></span>${[0, 1, 2].map(k => `<button class="${k === st ? 'an' : ''}" data-kontor="${w}:${k}" aria-label="${esc(D.WAREN[w].name)}: ${['nie', 'bis halb voll', 'bis voll'][k]}">${['–', '½', 'voll'][k]}</button>`).join('')}</div>`;
  }
  h += `<p class="text">½ kauft bis ${zahl(cap * C.grenze[1])}, voll bis ${zahl(cap)} Stück. ${s.rang >= D.CFG.reich.ab ? 'Wein und Salz aus deinen Tochterstädten kosten kein Gold.' : 'Als König liefern Tochterstädte billiger.'}</p>`;
  if (s.rang >= D.CFG.reich.ab) {
    h += `<h3>Ochsenkarren</h3>`;
    const ids = Object.keys(D.POSTEN).filter(id => S.postenFertig(s, id));
    if (!ids.length) h += `<p class="text">Gründe zuerst eine Tochterstadt über den Reiter Reich.</p>`;
    for (const id of ids) { const o = S.posten(s, id), f = S.kannKarrenKaufen(s, id); h += `<div class="item haendler"><span>${ico('karren')}${esc(D.POSTEN[id].name)}<small>${o.karren} Karren · ${zahl(S.karrenRate(id, o) * 60)} Waren pro Stunde</small></span><button class="knopf klein" data-karren="${id}" ${f ? 'disabled' : ''}>+1 Karren</button></div>`; }
    if (ids.length) h += `<div class="kosten">Nächster Karren: ${kostenHtml(S.karrenKosten(s))}</div>`;
  }
  return h;
}
function marktHtml(p) {
  const z = s.zuletzt || {}, cap = S.lagerPlatz(s), g = D.GEBAEUDE.markt;
  let h = `<div class="werte"><div class="wert"><span>Verkauft bis zu</span><b>${g.verkauf[p.lvl - 1]}</b><span>Waren pro Minute</span></div><div class="wert"><span>Einnahmen</span><b>+${komma(z.marktGold || 0)}</b><span>Gold pro Minute</span></div></div>`;
  h += `<h3>Was soll verkauft werden?</h3><div class="mstufen kopf"><span></span><span>Nie</span><span>Ab halb voll</span><span>Ab fast voll</span></div>`;
  for (const w in D.WAREN) {
    if ((D.WAREN[w].ab || 0) > s.rang || D.WAREN[w].kauf) continue;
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
  const rs = e.target.closest('[data-reise]'); if (rs) { ortWechseln(rs.dataset.reise); return; }
  const gr = e.target.closest('[data-gruenden]'); if (gr) { const f = S.gruenden(s, gr.dataset.gruenden); toast(f || D.POSTEN[gr.dataset.gruenden].name + ' wird gegründet'); lokalSpeichern(); allesNeu(); return; }
  const hp = e.target.closest('[data-handelpanel]'); if (hp) { ui.handelOrt = hp.dataset.handelpanel; ui.reiter = 'handel'; allesNeu(); return; }
  const hd2 = e.target.closest('[data-hdl]'); if (hd2) { const [o, w, k] = hd2.dataset.hdl.split(':'); S.handelSetzen(s, o, w, +k); blattZeichnen(); return; }
  const kr = e.target.closest('[data-karren]'); if (kr) { const f = S.karrenKaufen(s, kr.dataset.karren); toast(f || 'Neuer Ochsenkarren für ' + D.POSTEN[kr.dataset.karren].name); allesNeu(); return; }
  if (imPosten()) {
    const a = e.target.closest('[data-a]'); if (!a) return;
    if (a.dataset.a === 'postenAuf') return postenAufstieg();
    if (a.dataset.a === 'ausbau') { const f = S.postenAusbauen(s, ui.ort, ui.auswahl); toast(f || 'Ausbau gestartet'); }
    if (a.dataset.a === 'sofort') { const f = S.sofort(s, ui.auswahl, ui.ort); toast(f || 'Fertig!'); }
    if (a.dataset.a === 'pause') { S.postenPause(s, ui.ort, ui.auswahl); toast(PO().plaetze[ui.auswahl].pause ? 'Betrieb pausiert' : 'Betrieb arbeitet wieder'); }
    if (a.dataset.a === 'abreissen') { postenAbrissFragen(ui.auswahl); return; }
    allesNeu(); return;
  }
  const zu = e.target.closest('[data-zu]'); if (zu) { zuGebaeude(zu.dataset.zu); return; }
  const ko = e.target.closest('[data-kontor]'); if (ko) { const [w, k] = ko.dataset.kontor.split(':'); S.kontorSetzen(s, w, +k); blattZeichnen(); return; }
  const hd = e.target.closest('[data-handel]'); if (hd) { const f = S.haendlerHandeln(s, +hd.dataset.handel); toast(f || 'Handel abgeschlossen'); allesNeu(); return; }
  const fs = e.target.closest('[data-fest]'); if (fs) { const f = S.fest(s, fs.dataset.fest); toast(f || festName(fs.dataset.fest) + ' beginnt!'); allesNeu(); return; }
  const pv = e.target.closest('[data-priv]'); if (pv) { const f = S.privilegKaufen(s, pv.dataset.priv); toast(f || D.PRIVILEGIEN[pv.dataset.priv].name + ' erworben'); allesNeu(); return; }
  const mk = e.target.closest('[data-markt]'); if (mk) { const [w, k] = mk.dataset.markt.split(':'); S.marktSetzen(s, w, +k); blattZeichnen(); return; }
  const a = e.target.closest('[data-a]'); if (!a) return;
  if (a.dataset.a === 'ausbau') { const f = S.ausbauen(s, ui.auswahl); toast(f || 'Ausbau gestartet'); }
  if (a.dataset.a === 'sofort') { const f = S.sofort(s, ui.auswahl); toast(f || 'Fertig!'); }
  if (a.dataset.a === 'reparieren') { const f = S.reparieren(s, ui.auswahl); toast(f || 'Repariert'); }
  if (a.dataset.a === 'abreissen') { abrissFragen(ui.auswahl); return; }
  if (a.dataset.a === 'pause') { S.pause(s, ui.auswahl); toast(s.plaetze[ui.auswahl].pause ? 'Betrieb pausiert' : 'Betrieb arbeitet wieder'); }
  allesNeu();
});

// Zeichenfehler im Blatt nie stehen lassen: statt veralteter Ansicht ein Hinweis auf das Spielstandbuch
function blattZeichnen() {
  try { blattZeichnenInnen(); }
  catch (e) { if (ui.reiter === 'buch') throw e; $('blatt').hidden = false; $('teil').hidden = true; $('blattTitel').textContent = 'Etwas stimmt nicht'; if ($('blattInhalt').querySelector('[data-fehler]')) return; $('blattInhalt').innerHTML = '<p class="hinweis" data-fehler="1">Diese Ansicht lässt sich gerade nicht zeigen. Öffne das <b>Spielstandbuch</b>, um eine frühere Seite zu laden.</p><button class="knopf" data-a="buch">Spielstandbuch öffnen</button>'; }
}
function blattZeichnenInnen() {
  const r = ui.reiter, blatt = ['bauen', 'krone', 'gebiet', 'chronik', 'buch'].includes(r), teil = ['lager', 'info', 'haendler', 'stadt', 'handel'].includes(r);
  $('blatt').hidden = !blatt; $('teil').hidden = !teil; document.body.classList.toggle('blattOffen', !!blatt);
  document.body.classList.toggle('geteilt', teil);
  if (blatt) {
    $('blattTitel').textContent = r === 'bauen' ? 'Bauen' : r === 'krone' ? 'Krone' : r === 'chronik' ? 'Chronik deiner Herrschaft' : r === 'buch' ? 'Spielstandbuch' : r === 'gebiet' ? D.GEBIETE[ui.gebiet].name + ' erkunden' : 'Reich';
    const schluessel = [r, ui.ort, ui.platz, ui.gebiet].join('|'), scroll = schluessel === ui.blattStand ? $('blattInhalt').scrollTop : 0; ui.blattStand = schluessel;
    const html = r === 'bauen' ? bauenHtml() : r === 'krone' ? kroneHtml() : r === 'chronik' ? chronikHtml() : r === 'buch' ? buchHtml() : gebietHtml();
    setzeHtml($('blattInhalt'), html);
    $('blattInhalt').scrollTop = scroll;
  }
  if (teil) {
    const p = (imPosten() ? PO().plaetze : s.plaetze)[ui.auswahl];
    $('teilTitel').textContent = r === 'lager' ? (imPosten() ? 'Lager: ' + D.POSTEN[ui.ort].name : 'Lager') : r === 'haendler' ? 'Wanderhändler' : r === 'stadt' ? ortName(ui.stadtWahl) : r === 'handel' ? 'Handel: ' + D.POSTEN[ui.handelOrt].name : !p ? '' : (p.ah ? D.GEBAEUDE[p.b].name6 : p.ph ? D.GEBAEUDE[p.b].name5 : p.sh ? D.GEBAEUDE[p.b].name4 : p.bh ? D.GEBAEUDE[p.b].name3 : p.fw ? D.GEBAEUDE[p.b].name2 : D.GEBAEUDE[p.b].name);
    const schluessel = [r, ui.ort, ui.auswahl, ui.stadtWahl, ui.handelOrt].join('|'), scroll = schluessel === ui.teilStand ? $('teilInhalt').scrollTop : 0; ui.teilStand = schluessel;
    TEIL.html = r === 'lager' ? (imPosten() ? postenLagerHtml() : lagerHtml()) : r === 'haendler' ? haendlerHtml() : r === 'stadt' ? stadtHtml() : r === 'handel' ? handelHtml(ui.handelOrt) : infoHtml();
    $('teilInhalt').scrollTop = scroll;
  }
}
// Die Karte (tausende SVG-Teile) nur neu zeichnen, wenn sich an ihr etwas geändert hat
function allesNeu(karteImmer) { geaendert = true; hudZeichnen(); leisteZeichnen(); blattZeichnen(); zielZeichnen(); if (karteImmer || kartenSignatur() !== kartenStand) karteZeichnen(); ansichtSetzen(); }

// ---------- Reich: Reichskarte und Außenposten ----------
const imPosten = () => ui.ort !== 'haupt' && ui.ort !== 'reich';
const PO = () => S.posten(s, ui.ort);
const ortPlatz = id => imPosten() ? S.postenPlatz(ui.ort, id) : S.platz(id);
const ortName = o => o === 'haupt' ? 'Hauptstadt' : o === 'reich' ? 'Reich' : D.POSTEN[o].name;
function ortWechseln(o) {
  if (o === ui.ort) return;
  ansichten[ui.ort] = { ...ansicht };
  if (o === 'reich' && ui.ort !== 'reich') ui.stadt = ui.ort;
  ui.ort = o; ui.reiter = 'karte'; ui.platz = null; ui.auswahl = null; ui.gebiet = null; ui.setzen = null; ui.stadtWahl = null;
  ansicht = ansichten[o] ? { ...ansichten[o] } : o === 'haupt' ? { x: -55, y: 210, w: 440 } : o === 'reich' ? { x: -20, y: 0, w: 440 } : { x: 0, y: 150, w: 400 };
  hinweis(); allesNeu();
  if (!ansichten[o] && o === 'haupt') zentrieren(165, 480);
  if (!ansichten[o] && imPosten()) zentrieren(200, 420);
  if (!ansichten[o] && o === 'reich') zentrieren(200, 300);
}
const zurHaupt = () => ortWechseln('haupt');
function blaseFuerPosten(o, pid) {
  const z = o.zuletzt, p = o.plaetze[pid]; if (!z || !p || p.lvl < 1) return '';
  const zs = z.zustand[pid] || '';
  if (zs.startsWith('mangel:')) return blase(ICO[zs.slice(7)] || '', true);
  if (zs === 'voll') return blase(ICO.voll, true);
  return '';
}
function postenZeichnen() {
  const id = ui.ort, P = D.POSTEN[id], o = PO();
  Gr.saison(saisonIndex());
  const L = Gr.postenLandschaft(P.karte, P.plaetze, saisonIndex()), teile = L.deko;
  let hoefe = '';
  P.plaetze.forEach((pl, i) => {
    const p = o.plaetze[pl.id];
    if (o.gruendung || !p || !p.b || !(p.lvl > 0 || p.bau)) return;
    const h = Gr.hof(p.b, D.GEBAEUDE[p.b].kat, pl.x, pl.y, i % 2 ? 1 : -1);
    hoefe += h.grund; teile.push(...h.teile);
  });
  const strich = `stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round"`;
  for (const pl of P.plaetze) {
    const p = o.plaetze[pl.id];
    let inner = '';
    if (ui.auswahl === pl.id) inner += `<ellipse cx="0" cy="2" rx="32" ry="14" fill="#ffcf3f88" stroke="#b8432c" stroke-width="2"/>`;
    if (o.gruendung) {
      if (pl.typ === 'vogtei') inner += `<g transform="scale(1.7)">${Gr.geruest(1 - o.gruendung.rest / Math.max(1, o.gruendung.gesamt))}</g>`;
    } else if (p) {
      const lvl = p.bau ? (p.lvl || 0) : p.lvl;
      inner += `<g transform="scale(1.7)">` + (lvl > 0 ? Gr.G[p.b](lvl) : '') + (p.bau ? Gr.geruest(1 - p.bau.rest / Math.max(1, p.bau.gesamt)) : '') + `</g>`;
      if (p.pause) inner += `<g transform="translate(22,-58)"><circle r="10" fill="#fff" stroke="${F.st}" stroke-width="2"/><path d="M-3,-5V5M3,-5V5" stroke="${F.st}" stroke-width="2.6"/></g>`;
      else if (!p.bau) inner += blaseFuerPosten(o, pl.id);
    } else if (!S.postenPlatzOffen(o, pl)) {
      inner += `<g opacity=".6"><ellipse rx="20" ry="10" fill="#ffffff44" stroke="${F.st}" stroke-dasharray="3 3"/><path d="M-4,-2v-3a4,4 0 0 1 8,0v3M-6,-2h12v8h-12z" fill="#fff" stroke="${F.st}" stroke-width="1.4"/></g>`;
    } else {
      const passt = ui.setzen ? D.GEBAEUDE[ui.setzen].platz === pl.typ : false;
      inner += `<g class="${passt ? 'puls' : ''}" opacity="${ui.setzen && !passt ? .35 : 1}">${Gr.platzMarke(pl.typ, passt)}</g>`;
    }
    inner += `<circle r="30" cy="-12" fill="transparent" stroke="none"/>`;
    teile.push([pl.y, `<g class="platz" data-p="${pl.id}" transform="translate(${pl.x},${pl.y})" ${strich}>${inner}</g>`]);
  }
  teile.sort((a, b) => a[0] - b[0]);
  welt.innerHTML = L.grund + hoefe + `<g ${strich}>` + teile.map(t => t[1]).join('') + '</g>';
  Gr.saison(-1);
}
// Reichskarte: Städte, Wege und Karren. Karren fahren im Takt der Spielzeit (nur Anzeige).
function reichZustand(id) {
  const o = S.posten(s, id);
  if (o) return o.gruendung ? 'bau' : 'offen';
  const P = D.POSTEN[id], v = P.voraus && S.posten(s, P.voraus.posten);
  return s.rang < D.CFG.reich.ab || (P.voraus && (!v || v.gruendung || v.stufe < P.voraus.stufe)) ? 'zu' : 'bereit';
}
function reichZeichnen() {
  const staedte = [{ id: 'haupt', name: 'Hauptstadt', farbe: '#ffcf3f', zustand: 'haupt', hier: ui.stadtWahl === 'haupt' }], karren = [];
  for (const id in D.POSTEN) {
    const P = D.POSTEN[id], o = S.posten(s, id), z = reichZustand(id);
    staedte.push({ id, name: P.name, farbe: P.farbe, zustand: z, f: o && o.gruendung ? 1 - o.gruendung.rest / o.gruendung.gesamt : 0, hier: ui.stadtWahl === id });
    if (z !== 'offen') continue;
    const n = Math.min(4, o.karren), zl = o.zuletzt || { aus: {}, ein: {} };
    const aus = Object.keys(zl.aus).find(w => zl.aus[w] > 0.01), ein = Object.keys(zl.ein).find(w => zl.ein[w] > 0.01);
    const beschriftet = {};
    for (let i = 0; i < n; i++) {
      const f = ((s.uhr / (2 * P.fahrt)) + i / n) % 1, hin = f < 0.5, w = hin ? ein : aus, fw = hin ? f * 2 : (1 - f) * 2;
      // Nur ein Schild je Weg und nur unterwegs, damit sich an den Städten nichts überlappt
      const zeigen = w && fw > 0.2 && fw < 0.8 && !beschriftet.da;
      if (zeigen) beschriftet.da = true;
      karren.push({ id, f: fw, text: zeigen ? S.karrenLast(s) + ' ' + warenName(w) : '' });
    }
  }
  welt.innerHTML = Gr.reichKarte(staedte, karren);
}
function stadtTippen(id) {
  ui.stadtWahl = id; ui.reiter = 'stadt'; allesNeu();
  const r = Gr.REICH_ORTE[id]; zentrieren(r.x, r.y + 20);
}
function stadtHtml() {
  const id = ui.stadtWahl;
  if (id === 'haupt') {
    const r = S.raten(s);
    return `<p class="text">Dein Sitz als ${esc(S.rang(s).titel)}. Von hier fahren die Ochsenkarren in die Tochterstädte.</p><div class="werte"><div class="wert"><span>Rang</span><b>${esc(S.rang(s).name)}</b></div><div class="wert"><span>Einwohner</span><b>${r.ew}</b></div></div><button class="knopf" data-reise="haupt">Zur Hauptstadt</button>`;
  }
  const P = D.POSTEN[id], o = S.posten(s, id), z = reichZustand(id);
  let h = `<p class="text">${esc(P.text)}</p>`;
  if (z === 'offen') {
    const zl = o.zuletzt || { aus: {}, ein: {} }, liefert = S.postenAus(id, o).map(w => `+${zahl((zl.aus[w] || 0) * 60)} ${esc(warenName(w))}`).join(', ');
    h += `<div class="werte"><div class="wert"><span>Stufe</span><b>${o.stufe} / 5</b></div><div class="wert"><span>Einwohner</span><b>${S.postenEinwohner(o)}</b></div><div class="wert"><span>Ochsenkarren</span><b>${o.karren}</b><span>Fahrt ${dauer(P.fahrt)}</span></div><div class="wert"><span>Liefert</span><b>${liefert || '–'}</b><span>pro Stunde</span></div></div>`;
    h += `<button class="knopf" data-reise="${id}">Nach ${esc(P.name)}</button><button class="knopf zweit" data-handelpanel="${id}">Handel einstellen</button>`;
  } else if (z === 'bau') {
    h += `<h3>Wird gegründet</h3><div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${(1 - o.gruendung.rest / o.gruendung.gesamt) * 100}%"></i></div><span>noch ${dauer(o.gruendung.rest)}</span></div><p class="text">Siedler und Ochsenkarren sind unterwegs.</p>`;
  } else {
    const f = S.kannGruenden(s, id);
    h += `<h3>Gründen</h3><div class="kosten">${kostenHtml(P.kosten)}<span>${ico('uhr')}${dauer(P.zeit)}</span></div><p class="text">Du bekommst eine Vogtei, eine Kate und einen Ochsenkarren. Gebaut wird mit Gold und Baustoffen aus der Hauptstadt.</p>`;
    h += `<button class="knopf" data-gruenden="${id}" ${f ? 'disabled' : ''}>${f ? esc(f) : 'Gründen'}</button>`;
  }
  return h;
}
// Handel des Außenpostens: wie beim Markt drei Knöpfe je Ware
function handelHtml(id) {
  const o = S.posten(s, id), P = D.POSTEN[id], RC = D.CFG.reich, cap = S.postenLager(o), zl = o.zuletzt || { aus: {}, ein: {} };
  const zeile = (w, st, art) => `<div class="mstufen"><span>${ico(w)}${esc(warenName(w))}<small>im Dorf ${zahl(o.waren[w])}${art === 'aus' ? (zl.aus[w] ? ' · ' + zahl(zl.aus[w] * 60) + '/h' : '') : (zl.ein[w] ? ' · ' + zahl(zl.ein[w] * 60) + '/h' : '')}</small></span>${[0, 1, 2].map(k => `<button class="${k === st ? 'an' : ''}" data-hdl="${id}:${w}:${k}" aria-label="${esc(warenName(w))}: ${(art === 'aus' ? ['nie', 'über halb', 'alles'] : ['nie', 'bis halb voll', 'bis voll'])[k]}">${(art === 'aus' ? ['–', '½', 'alles'] : ['–', '½', 'voll'])[k]}</button>`).join('')}</div>`;
  let h = `<h3>Schickt in die Hauptstadt</h3><div class="mstufen kopf"><span></span><span>Nie</span><span>Über ½</span><span>Alles</span></div>`;
  for (const w of S.postenAus(id, o)) h += zeile(w, S.handelStufe(o, w), 'aus');
  if (P.ware2 && o.stufe < P.ware2Ab) h += `<p class="text">Ab Stufe ${P.ware2Ab} schickt ${esc(P.name)} auch ${esc(warenName(P.ware2))}.</p>`;
  h += `<h3>Holt aus der Hauptstadt</h3><div class="mstufen kopf"><span></span><span>Nie</span><span>Bis ½</span><span>Bis voll</span></div>`;
  for (const w of S.POSTEN_EIN) h += zeile(w, S.handelStufe(o, w), 'ein');
  const k = S.karrenKosten(s), f = S.kannKarrenKaufen(s, id), rate = S.karrenRate(id, o, s);
  h += `<h3>Ochsenkarren</h3><div class="werte"><div class="wert"><span>Karren</span><b>${o.karren}</b><span>je ${S.karrenLast(s)} Waren</span></div><div class="wert"><span>Fahrt</span><b>${dauer(P.fahrt)}</b><span>eine Strecke</span></div><div class="wert"><span>Schaffen</span><b>${zahl(rate * 60)}</b><span>Waren pro Stunde und Richtung</span></div></div>`;
  h += `<div class="kosten">${kostenHtml(k)}</div><button class="knopf" data-karren="${id}" ${f ? 'disabled' : ''}>${f ? esc(f) : 'Karren kaufen'}</button>`;
  h += `<p class="text">Die Karren fahren von selbst. ½ heißt: nur was über ${zahl(cap * .5)} Stück liegt, bzw. auffüllen bis ${zahl(cap * .5)}. Lager im Dorf: ${zahl(cap)} je Ware. Jeder weitere Karren kostet etwas mehr.</p>`;
  return h;
}
function postenAuftragHtml(id) {
  const o = S.posten(s, id), z = S.postenAuftrag(s, id), RC = D.CFG.reich;
  if (o.stufe >= RC.plaetze.length) return `<p class="text ok">${esc(D.POSTEN[id].name)} hat die höchste Stufe erreicht.</p>`;
  let h = `<h3>Auftrag für Stufe ${o.stufe + 1}</h3>`;
  for (const x of z) h += `<div class="ziel"><span>${esc(x.text)}</span><span class="${x.ok ? 'ok' : ''}">${zahl(Math.min(x.wert, x.ziel))} / ${zahl(x.ziel)}${x.ok ? ' ✓' : ''}</span><div class="balken"><i style="width:${Math.min(100, x.wert / x.ziel * 100)}%"></i></div></div>`;
  h += o.auftragFertig ? `<button class="knopf" data-a="postenAuf">Ausbauen zur Stufe ${o.stufe + 1}</button>` : `<p class="text">Stufe ${o.stufe + 1} bringt 1 Bauplatz mehr, und Betriebe lassen sich bis Stufe ${o.stufe + 1} ausbauen.</p>`;
  return h;
}
function postenInfoHtml() {
  const id = ui.ort, o = PO(), pid = ui.auswahl, p = o.plaetze[pid]; if (!p) return '';
  const g = D.GEBAEUDE[p.b], z = o.zuletzt;
  let h = `<div style="display:flex;gap:10px;align-items:center"><div style="width:84px;flex:none">${bild(p.b, Math.max(1, p.lvl))}</div><p class="text">${esc(g.text || '')}</p></div>`;
  const zs = z && p.lvl > 0 && !p.pause ? z.zustand[pid] || '' : '';
  if (zs === 'mangel:werkzeug') h += `<p class="text warnung">Fehlt Werkzeug: die Leute arbeiten nur halb so schnell. Stelle im Handel mehr Werkzeug ein.</p>`;
  else if (zs === 'voll') h += `<p class="text warnung">Lager im Dorf voll: schicke mehr in die Hauptstadt oder kaufe Karren.</p>`;
  else if (zs === 'arbeiter') h += `<p class="text warnung">Keine Arbeiter frei. Baue oder vergrößere Katen.</p>`;
  h += `<div class="werte">`;
  if (p.b === 'vogtei') {
    const belegt = Object.keys(o.plaetze).filter(k => k !== 'v').length, frei = D.POSTEN[id].plaetze.filter(pl => pl.typ !== 'vogtei' && S.postenPlatzOffen(o, pl)).length;
    h += `<div class="wert"><span>Stufe</span><b>${o.stufe} / 5</b></div><div class="wert"><span>Bauplätze</span><b>${belegt} / ${frei}</b></div><div class="wert"><span>Einwohner</span><b>${S.postenEinwohner(o)}</b></div><div class="wert"><span>Zufrieden</span><b>${Math.round(o.zufrieden * 100)} %</b><span>Brot ${Math.round(((z && z.gedeckt.brot) ?? 1) * 100)} %, Wasser ${Math.round(((z && z.gedeckt.wasser) ?? 1) * 100)} %</span></div><div class="wert"><span>Steuern</span><b>+${komma((z && z.gold) || 0)}</b><span>Gold pro Minute</span></div>`;
  }
  const max = S.postenMaxStufe(o, p.b);
  if (p.lvl > 0 && g.kosten) h += `<div class="wert"><span>Stufe</span><b>${p.lvl} / ${S.maxStufe(p.b)}</b>${max < S.maxStufe(p.b) ? `<span>bis ${max} im Dorf</span>` : ''}</div>`;
  if (g.arbeiter && p.lvl > 0) { const a = S.postenVerteilen(o).arbeit[pid] || { hat: 0, bedarf: 0 }; h += `<div class="wert"><span>Arbeiter</span><b>${a.hat} / ${a.bedarf}</b></div><div class="wert"><span>${esc(warenName(g.ware))}</span><b>+${komma((z && z.proBetrieb[pid]) || 0)}</b><span>pro Minute</span></div>`; }
  if (g.einwohner && p.lvl > 0) h += `<div class="wert"><span>Bewohner</span><b>${g.einwohner[p.lvl - 1]}</b></div>`;
  if (g.versorgt && p.lvl > 0) h += `<div class="wert"><span>Versorgt</span><b>${g.versorgt[p.lvl - 1]}</b><span>Einwohner</span></div><div class="wert"><span>Ganzes Dorf</span><b>${S.postenDienst(o, g.dienst)} / ${S.postenEinwohner(o)}</b></div>`;
  h += '</div>';
  if (p.b === 'vogtei') { h += postenAuftragHtml(id); h += `<button class="knopf zweit" data-handelpanel="${id}">Handel und Karren</button>`; return h; }
  if (g.arbeiter) h += `<p class="text">Braucht Werkzeug aus der Hauptstadt: ${komma(D.CFG.reich.werkzeugJeWare * 100)} je 100 ${esc(warenName(g.ware))}.</p>`;
  const wort = 'Stufe';
  if (p.bau) h += `<h3>${p.lvl ? 'Ausbau auf ' + wort + ' ' + p.bau.ziel : 'Wird gebaut'}</h3><div class="zeile" style="grid-template-columns:1fr auto"><div class="balken"><i style="width:${(1 - p.bau.rest / Math.max(1, p.bau.gesamt)) * 100}%"></i></div><span>noch ${dauer(p.bau.rest)}</span></div>` + sofortHtml(pid, ui.ort);
  else if (g.kosten && p.lvl < S.maxStufe(p.b)) {
    const k = S.kosten(p.b, p.lvl + 1, s), f = S.kannPostenAusbauen(s, id, pid);
    h += `<h3>Ausbau auf Stufe ${p.lvl + 1}</h3><div class="kosten">${kostenHtml(k)}<span>${ico('uhr')}${dauer(S.bauzeit(p.b, p.lvl + 1))}</span></div><button class="knopf" data-a="ausbau" ${f ? 'disabled' : ''}>${f ? esc(f) : 'Ausbauen'}</button>`;
  } else if (g.kosten) h += `<p class="text ok">Höchste Stufe erreicht.</p>`;
  if (g.arbeiter && p.lvl > 0) h += `<button class="knopf zweit" data-a="pause">${p.pause ? 'Weiterarbeiten lassen' : 'Pausieren (Arbeiter gehen woanders hin)'}</button>`;
  { const f = S.kannPostenAbreissen(s, id, pid); h += `<button class="knopf zweit abriss" data-a="abreissen" ${f ? 'disabled' : ''}>${f && f !== 'Wird gerade gebaut' ? 'Abreißen: ' + esc(f) : 'Abreißen'}</button>`; }
  return h;
}
function postenLagerHtml() {
  const id = ui.ort, o = PO(), cap = S.postenLager(o), z = o.zuletzt || { prod: {}, aus: {}, ein: {}, verbraucht: {} };
  let h = '';
  for (const w of [...S.postenAus(id, o), ...S.POSTEN_EIN]) {
    const n = (z.prod[w] || 0) + (z.ein[w] || 0) - (z.aus[w] || 0) - (z.verbraucht[w] || 0);
    h += `<div class="zeile"><span style="display:flex;gap:4px;align-items:center">${ico(w)}${esc(warenName(w))}</span><div class="balken"><i class="${n < -0.05 ? 'rot' : ''}" style="width:${Math.min(100, o.waren[w] / cap * 100)}%"></i></div><span>${zahl(o.waren[w])} · ${n >= -0.05 ? '+' : '−'}${komma(Math.abs(n))}/min</span></div>`;
  }
  h += `<p class="text">Platz pro Ware im ${esc(D.POSTEN[id].name)}: ${zahl(cap)}. Gold, Baustoffe und alles andere liegen in der Hauptstadt.</p>`;
  if (o.waren.brot < 1 && S.postenEinwohner(o) > 0) h += `<p class="text warnung">Kein Brot im Dorf: Die Leute sind unzufrieden und arbeiten langsamer.${s.waren.brot < 1 ? ' In der Hauptstadt ist kein Brot übrig: baue dort mehr Bäckereien.' : ''}</p>`;
  return h + handelHtml(id);
}
function postenKroneHtml() {
  const id = ui.ort, o = PO();
  return `<div class="werte"><div class="wert"><span>Ort</span><b>${esc(D.POSTEN[id].name)}</b></div><div class="wert"><span>Stufe</span><b>${o.stufe} / 5</b></div></div>` + postenAuftragHtml(id) + `<p class="text">Den Auftrag der Krone für dein Reich findest du in der Hauptstadt.</p><button class="knopf zweit" data-reise="haupt">Zur Hauptstadt</button>`;
}
// Gründung fertig: kurze Meldung
let gruendungStand = null;
function gruendungPruefen() {
  const jetzt = Object.keys(s.reich.posten).filter(id => !s.reich.posten[id].gruendung).join(',');
  if (gruendungStand !== null && jetzt !== gruendungStand) {
    const neu = jetzt.split(',').filter(x => x && !gruendungStand.split(',').includes(x));
    for (const id of neu) dialog(`${D.POSTEN[id].name} gegründet!`, `<p class="text">Die ersten Siedler sind angekommen. Baue Katen, einen Brunnen und Betriebe. Tippe auf der Reichskarte auf ${esc(D.POSTEN[id].name)}, um hinzureisen.</p>${id === 'fischerdorf' ? '<p class="text">Ab jetzt wünschen sich deine Bürger Fisch. Patrizierhäuser mit Fisch wachsen zum Adelshof.</p>' : ''}`);
  }
  gruendungStand = jetzt;
}

// ---------- Meldungen ----------
let toastZeit;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('zeigen'); clearTimeout(toastZeit); toastZeit = setTimeout(() => el.classList.remove('zeigen'), 2200); }
function abrissFragen(id) {
  const p = s.plaetze[id]; if (!p || S.kannAbreissen(s, id)) return;
  const g = D.GEBAEUDE[p.b], name = p.b === 'huette' ? hausName(p) : g.name, r = S.abrissErstattung(s, id);
  const voll = Object.keys(r).some(w => s.waren[w] + r[w] > S.lagerPlatz(s));
  let h = `<p>Der Platz wird sofort frei. Du bekommst die Hälfte der Baustoffe zurück (kein Gold):</p><div class="kosten">${Object.keys(r).length ? kostenHtml(r) : 'nichts'}</div>`;
  if (p.b === 'huette' && p.lvl > 0) h += `<p class="warnung">${S.hausEinwohner(p)} Bewohner ziehen weg.</p>`;
  if (voll) h += `<p class="warnung">Das Lager ist fast voll: was nicht hineinpasst, geht verloren.</p>`;
  dialog(name + ' abreißen?', h, 'Abreißen', () => {
    const f = S.abreissen(s, id); if (f) { toast(f); return; }
    toast(name + ' abgerissen'); lokalSpeichern(); schliessen();
  });
}
let dlgJa = null;
function dialog(titel, html, ok, ja) {
  $('dlgTitel').textContent = titel; $('dlgText').innerHTML = html; $('dialog').hidden = false;
  dlgJa = ja || null; $('dlgOk').textContent = ok || 'Weiter'; $('dlgOk').classList.toggle('rot', !!ja); $('dlgNein').hidden = !ja;
}
$('dlgOk').onclick = () => { $('dialog').hidden = true; const f = dlgJa; dlgJa = null; if (f) f(); };
$('dlgNein').onclick = () => { $('dialog').hidden = true; dlgJa = null; };
function willkommen(z) {
  if (z.zeit < 60) return;
  const plus = Object.entries(z.plus).filter(([, v]) => Math.abs(v) >= 1).map(([k, v]) => `<span>${ico(k)}${v > 0 ? '+' : '−'}${zahl(Math.abs(v))}</span>`).join('');
  dialog('Willkommen zurück!', `<p>Du warst ${dauer(z.weg)} weg.${z.gekappt ? ` Deine Siedlung hat davon ${D.CFG.offlineMaxStunden} Stunden weitergearbeitet.` : ''}</p><div class="kosten">${plus || 'Nichts Neues.'}</div>`);
}

function postenAufstieg() {
  const id = ui.ort === 'reich' || ui.ort === 'haupt' ? ui.handelOrt : ui.ort, f = S.postenAufsteigen(s, id);
  if (f) return toast(f);
  const o = S.posten(s, id), P = D.POSTEN[id];
  dialog(`${P.name}: Stufe ${o.stufe}!`, `<p class="text">Ein neuer Bauplatz ist frei, und Betriebe lassen sich jetzt bis Stufe ${o.stufe} ausbauen.</p>${P.ware2 && o.stufe === P.ware2Ab ? `<p class="text">Am Berg ist Platz für eine Erzmine: ${esc(P.name)} schickt jetzt auch Erz.</p>` : ''}`);
  lokalSpeichern(); allesNeu();
}
function postenAbrissFragen(pid) {
  const o = PO(), p = o.plaetze[pid]; if (!p || S.kannPostenAbreissen(s, ui.ort, pid)) return;
  const name = D.GEBAEUDE[p.b].name, r = S.postenAbrissErstattung(s, ui.ort, pid);
  dialog(name + ' abreißen?', `<p>Der Platz wird sofort frei. Die Hälfte der Baustoffe kommt zurück in die Hauptstadt (kein Gold):</p><div class="kosten">${Object.keys(r).length ? kostenHtml(r) : 'nichts'}</div>`, 'Abreißen', () => {
    const f = S.postenAbreissen(s, ui.ort, pid); if (f) { toast(f); return; }
    toast(name + ' abgerissen'); lokalSpeichern(); schliessen();
  });
}
function aufstieg() {
  const alt = S.rang(s).name, f = S.aufsteigen(s);
  if (f) return toast(f);
  const R = S.rang(s), neu = Object.values(D.GEBAEUDE).filter(g => g.ab === s.rang).map(g => g.name);
  const land = Object.values(D.GEBIETE).filter(g => g.ab === s.rang && !g.gesperrt).map(g => g.name);
  schliessen();
  dialog(`${['Weiler', 'Dorf', 'Marktflecken'].includes(alt) ? 'Dein' : 'Deine'} ${alt} ist jetzt ${['Dorf', 'Marktflecken'].includes(R.name) ? 'ein' : 'eine'} ${R.name}!`, `<p>Du bist jetzt <b>${esc(R.titel)}</b>.</p>${neu.length ? `<p>Neu zu bauen: ${esc(neu.join(', '))}.</p>` : ''}${land.length ? `<p>Neues Land zum Erkunden: ${esc(land.join(', '))}.</p>` : ''}${s.rang >= 6 ? `<p>Du bist Kaiser! Drei Tochterstädte versorgen deine Hauptstadt, Karren ziehen durch das ganze Reich.</p><p>Jetzt beginnt deine Dynastie: Im Reiter <b>Krone</b> warten die Aufträge des Kaisers, ohne Ende. Jeder bringt Gold und einen Ruhmesstern, Sterne bringen Ehrentitel. Deine Erfolge stehen in der <b>Chronik</b>.</p>` : s.rang >= 5 ? `<p>Die Krone ist dein! Jetzt beginnt das Reich: Über den Reiter <b>Reich</b> gründest du Tochterstädte, zuerst ein Fischerdorf an der Küste. Ochsenkarren bringen Fisch, Wein und Salz in die Hauptstadt.</p><p>Im Norden der Stadt liegt das Königsviertel: Räume dort Plätze für Großbauten, Kathedrale, Turnierplatz oder Königspalast. Für den Kaisertitel muss ein Großbau fertig sein.</p><p>Der neue Auftrag der Krone führt dich zum Kaiser.</p>` : R.haus4 ? `<p>Deine Bewohner wünschen sich jetzt Wein, Salz und ein Badehaus. Damit wachsen Steinhäuser zu Patrizierhäusern.</p><p>Mach den Burghügel frei und baue dort deine Burg. Wein und Salz kaufst du im Kontor bei Fernhändlern. Ab jetzt kann auch ein fremdes Heer heranziehen.</p>` : R.haus3 ? `<p>Deine Bewohner wünschen sich jetzt Kirche und Heiler. Damit wachsen Bürgerhäuser zu Steinhäusern.</p><p>Am Stadttor im Südwesten baust du die Stadtmauer. Ab jetzt ziehen ab und zu Wölfe und Raubritter heran: Mauer, Kaserne und Waffen schützen dich. Ab Stufe 4 brauchen Ausbauten Werkzeug.</p><p>Die Stadtwache will jetzt Sold: Er geht jede Stunde aus der Stadtkasse. Tippe auf dein Gold, um die Kasse im Rathaus zu sehen. Dort kannst du auch Privilegien der Krone kaufen.</p>` : R.haus2 ? `<p>Fachwerkhäuser mit Bier aus der Taverne und Kerzen wachsen zu Bürgerhäusern. Auf dem Marktplatz ist Platz für Markt und Taverne.</p><p>Im Rathaus kannst du jetzt Feste ausrufen. Ab jetzt kann es auch brennen oder eine Missernte geben: Feuerwache und Brunnen schützen davor.</p>` : R.haus ? `<p>Deine Bewohner wünschen sich jetzt ${esc(R.haus.map(warenName).join(' und '))}. Gut versorgte Hütten wachsen zu Fachwerkhäusern.</p><p>Ab jetzt spürst du die Jahreszeiten: Im Winter tragen die Felder weniger und die Häuser heizen mit Holz. Ab und zu kommt ein Wanderhändler an den Markt.</p>` : ''}`);
  lokalSpeichern();
}

// ---------- Speichern: Handy-Browser sofort, Claude-Konto wenn verfügbar ----------
function lokalLaden() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } }
let rettung = false, lokalFehler = false, gesperrt = false, abgleich = false, verbindet = false;
function lokalSpeichern() {
  if (gesperrt) return;
  const alt = s.gespeichert;
  try { s.gespeichert = Date.now(); localStorage.setItem(LS, JSON.stringify(s)); lokalFehler = false; }
  catch (e) { s.gespeichert = alt; if (!lokalFehler) toast(e && e.name === 'QuotaExceededError' ? 'Der Speicher auf dem Handy ist voll. Spielstand nicht gesichert.' : 'Dieser Browser erlaubt kein Speichern auf dem Handy.'); lokalFehler = e && e.name === 'QuotaExceededError' ? 'voll' : 'aus'; }
}
// Nur ein Fenster spielt: Ein neu geöffnetes Fenster übernimmt, die anderen ruhen
const FENSTER = Math.random().toString(36).slice(2), LS_FENSTER = 'burgwerk-fenster';
window.addEventListener('storage', e => {
  if (e.key !== LS_FENSTER || !e.newValue || e.newValue.startsWith(FENSTER) || gesperrt) return;
  lokalSpeichern(); // letzten Stand abgeben, bevor dieses Fenster ruht
  gesperrt = true;
  dialog('Burgwerk ist woanders geöffnet', '<p>Du spielst gerade in einem anderen Fenster weiter. Damit sich die Spielstände nicht gegenseitig überschreiben, ruht dieses Fenster.</p>', 'Hier weiterspielen', () => {
    // Übernehmen und warten, bis das andere Fenster seinen letzten Stand abgelegt hat (höchstens 3 s)
    let vor = null; try { vor = localStorage.getItem(LS); localStorage.setItem(LS_FENSTER, FENSTER + ':' + Date.now()); } catch (x) { }
    const ab = Date.now(), warten = () => { let jetzt = vor; try { jetzt = localStorage.getItem(LS); } catch (x) { } if (jetzt !== vor || Date.now() - ab > 3000) location.reload(); else setTimeout(warten, 100); };
    toast('Einen Moment …'); setTimeout(warten, 100);
  });
  $('dlgOk').classList.remove('rot'); $('dlgNein').hidden = true;
});
let kontoBuch = null, konto = null, kontoBereit = false, kontoZuletzt = 0, kontoStand = 0, kontoRev = 0, kontoFehler = false, kontoLaeuft = false;
// Konto-Aufrufe mit Zeitlimit, damit hängende Antworten auffallen statt sich zu stapeln
const mitZeit = (p, ms = 10000) => Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(new Error('Zeitlimit')), ms))]);
// Welche Konto-Revision der Handy-Stand zuletzt kannte (für den Vergleich beim Start, unabhängig von der Uhr)
const LS_REV = 'burgwerk-konto-rev';
function revMerken() { try { localStorage.setItem(LS_REV, String(kontoRev)); } catch (e) { } }
function revGemerkt() { try { const n = Number(localStorage.getItem(LS_REV)); return Number.isInteger(n) && n > 0 ? n : 0; } catch (e) { return 0; } }
// Jedes Gerät (Browser) hat eine eigene Kennung; daran erkennt das Konto, wer zuletzt gespielt hat
const GERAET = (() => { try { let g = localStorage.getItem('burgwerk-geraet'); if (!g) { g = Math.random().toString(36).slice(2); localStorage.setItem('burgwerk-geraet', g); } return g; } catch (e) { return FENSTER; } })();
// Verbinden mit Zeitlimit: Antwortet das Konto nicht, läuft das Spiel (mit Buch auf dem Handy) weiter
async function kontoVerbinden(lokalZeit) {
  if (verbindet || kontoBereit) return; verbindet = true;
  const vergleich = { zeit: lokalZeit };
  const lauf = kontoAbgleich(vergleich).catch(() => { });
  await Promise.race([lauf, new Promise(r => setTimeout(r, 8000))]);
  // Kommt die Antwort später, zählt weiter der Stand beim Start: ist das Konto neuer, wird es übernommen
  // (der Handy-Stand kommt vorher auf „Vor dem Laden“)
  abgleich = true; buchAuto(); verbindet = false;
}
// Stand aus dem Konto lesen: { daten, zeit } oder null
async function kontoLesen() {
  const snap = await mitZeit(konto.get());
  if (!snap.exists || (snap.metadata && snap.metadata.fromCache)) return { daten: null, zeit: 0, rev: 0, geraet: '', sicher: !(snap.metadata && snap.metadata.fromCache) };
  let daten = null, zeit = 0, rev = 0, geraet = ''; try {
    const d = snap.data(); zeit = Number(d && d.gespeichert); if (!Number.isFinite(zeit) || zeit < 0) zeit = 0;
    rev = Number(d && d.rev); if (!Number.isInteger(rev) || rev < 0) rev = 0; geraet = d && typeof d.geraet === 'string' ? d.geraet : '';
    daten = d && typeof d.stand === 'string' && d.stand.length < 2e6 ? JSON.parse(d.stand) : null;
  } catch (x) { }
  return { daten, zeit, rev, geraet, sicher: true };
}
// Einen fremden Stand übernehmen (Konto): vorher den eigenen auf „Vor dem Laden“ sichern
function standUebernehmen(daten, sichern, meldung) {
  try { standPruefen(daten); } catch (e) { return false; }
  if (sichern) buchSichern('vorher'); rettung = false;
  s = S.pruefen(daten, Date.now()); kartenStand = ""; const z = S.aufholen(s, Date.now()); S.sitzungStart(s);
  ui.ort = 'haupt'; ui.reiter = 'karte'; ui.platz = null; ui.auswahl = null; ui.gebiet = null; gruendungStand = null; ui.kampf = null;
  $('dialog').hidden = true; lokalSpeichern(); allesNeu(true); zentrieren(165, 480);
  willkommen(z); toast(meldung);
  return true;
}
async function kontoAbgleich(vergleich) {
  const db = await window.claude?.use?.('db'), user = await window.claude?.use?.('user');
  if (!db || !user) return;
  const id = await user.id(); if (!id) return;
  konto = db.doc('data/users/' + id + '/spielstand'); kontoBuch = k => db.doc('data/users/' + id + '/buch_' + k);
  if (kontoBereit) return; // ein früherer Versuch war schneller
  const k = await kontoLesen();
  if (!k.sicher) { konto = null; return; }
  if (kontoBereit) return;
  const lokal = vergleich.zeit, lokalRev = revGemerkt();
  // Konto gewinnt, wenn das Handy noch keinen Stand hatte oder das Konto neuer ist: per Revision, wenn das Handy
  // eine kennt (unabhängig von den Uhren der Geräte), sonst per Speicherzeit
  const neuer = !lokal || (k.rev && lokalRev ? k.rev > lokalRev : k.zeit > lokal + 1000);
  if (k.daten && !gesperrt && neuer) standUebernehmen(k.daten, !!lokal, 'Spielstand aus dem Claude-Konto geladen');
  kontoStand = k.zeit; kontoRev = Math.max(k.rev || 0, neuer ? 0 : lokalRev); revMerken();
  kontoBereit = true;
  buchKontoLaden();
}
// Hat ein anderes Gerät inzwischen ins Konto gespeichert? Dann dessen Stand übernehmen und dieses Gerät ruhen lassen
// (wie beim zweiten Fenster), damit sich die Geräte nicht abwechselnd überschreiben. Gezählt wird mit einer
// Revision statt mit der Uhrzeit, weil die Uhren der Geräte abweichen können.
function kontoNeuer(k) { return k.daten && k.geraet !== GERAET && (k.rev ? k.rev > kontoRev : k.zeit > kontoStand + 1000); }
async function kontoPruefen() {
  if (!konto || !kontoBereit || gesperrt) return false;
  const k = await kontoLesen();
  if (!kontoNeuer(k)) return false;
  kontoStand = k.zeit; kontoRev = Math.max(kontoRev, k.rev); revMerken();
  if (!standUebernehmen(k.daten, true, 'Spielstand vom anderen Gerät geladen')) return false;
  geraetRuht();
  return true;
}
function geraetRuht() {
  gesperrt = true;
  dialog('Auf einem anderen Gerät gespielt', '<p>Auf einem anderen Gerät wurde inzwischen weitergespielt. Dieser Stand ist jetzt hier geladen. Dein bisheriger Stand liegt im <b>Spielstandbuch</b> unter „Vor dem Laden“.</p><p>Damit sich die Geräte nicht gegenseitig überschreiben, ruht dieses Gerät.</p>', 'Hier weiterspielen', async () => {
    gesperrt = false;
    try { const k = await kontoLesen(); if (kontoNeuer(k)) { kontoStand = k.zeit; kontoRev = Math.max(kontoRev, k.rev); revMerken(); standUebernehmen(k.daten, false, 'Neuester Stand geladen'); } } catch (e) { }
    kontoSchreiben();
  });
  $('dlgOk').classList.remove('rot'); $('dlgNein').hidden = true;
}
// Schreiben nur nach dem Lesen (kontoSpeichern), damit ein veraltetes Gerät nie einen neueren Stand überschreibt
async function kontoSchreiben() {
  if (!konto || !kontoBereit || gesperrt) return;
  lokalSpeichern();
  const rev = kontoRev + 1;
  try { await mitZeit(konto.set({ stand: JSON.stringify(s), gespeichert: s.gespeichert, rev, geraet: GERAET })); kontoRev = Math.max(kontoRev, rev); revMerken(); kontoStand = s.gespeichert; kontoZuletzt = Date.now(); kontoFehler = false; }
  catch (e) { kontoFehler = true; return; }
  // Gegenprobe: Hat ein anderes Gerät im selben Moment geschrieben, gilt dessen Stand; dieses Gerät ruht
  try {
    const k = await kontoLesen();
    if (k.daten && k.geraet && k.geraet !== GERAET && k.rev >= rev && !gesperrt) { kontoStand = k.zeit; kontoRev = k.rev; revMerken(); if (standUebernehmen(k.daten, true, 'Spielstand vom anderen Gerät geladen')) geraetRuht(); }
  } catch (e) { }
}
async function kontoSpeichern() {
  if (!konto || !kontoBereit || gesperrt || kontoLaeuft) return;
  kontoLaeuft = true;
  try { if (!(await kontoPruefen())) await kontoSchreiben(); } catch (e) { kontoFehler = true; }
  finally { kontoLaeuft = false; }
}
let verstecktSeit = 0;
window.addEventListener('pagehide', () => { lokalSpeichern(); kontoSpeichern(); });
document.addEventListener('visibilitychange', () => { if (gesperrt) return; if (!document.hidden) { if (!kontoBereit) kontoVerbinden(s.gespeichert); else kontoPruefen().catch(() => { }); } if (document.hidden) { verstecktSeit = Date.now(); lokalSpeichern(); kontoSpeichern(); } else { const z = S.aufholen(s, Date.now()); if (Date.now() - verstecktSeit > D.CFG.ereignisse.neueSitzung * 1000) S.sitzungStart(s); willkommen(z); allesNeu(); } });


// ---------- Spielstandbuch: automatische Seite, zwei eigene Seiten, "Vor dem Laden"; dazu Kopieren und Einfügen ----------
const BUCH = { auto: 'Automatisch · jede Stunde', s1: 'Seite 1', s2: 'Seite 2', vorher: 'Vor dem Laden' }, BUCH_LS = 'burgwerk-buch-';
const buch = {};
function standInfo(x) { return { rang: S.rang(x).name, tag: S.spieltag(x.uhr || 0), ew: S.einwohner(x), sterne: x.dynastie ? x.dynastie.sterne : 0 }; }
function infoText(i) { if (!i || i.rang === '?') return 'Seite beschädigt'; return `${i.rang} · Tag ${i.tag} · ${zahl(i.ew)} Einwohner${i.sterne ? ' · ' + i.sterne + ' ★' : ''}`; }
function wann(ms) {
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 1) return 'gerade eben'; if (m < 60) return `vor ${m} Minute${m > 1 ? 'n' : ''}`;
  if (m < 24 * 60) { const h = Math.floor(m / 60); return `vor ${h} Stunde${h > 1 ? 'n' : ''}`; }
  const d = new Date(ms); return `am ${d.getDate()}.${d.getMonth() + 1}.`;
}
// Eine Buchseite nur mit allen Feldern annehmen; Anzeige-Felder auf sichere Werte bringen
function buchEintrag(e, ort) {
  if (!e || typeof e !== 'object' || typeof e.stand !== 'string' || !e.stand) return null;
  const g = Number(e.gespeichert), i = e.info && typeof e.info === 'object' ? e.info : {}, n = x => Number.isFinite(Number(x)) ? Number(x) : 0;
  return { stand: e.stand, gespeichert: Number.isFinite(g) ? g : 0, name: typeof e.name === 'string' ? e.name.slice(0, 30) : '', ort,
    info: { rang: typeof i.rang === 'string' ? i.rang.slice(0, 30) : '?', tag: n(i.tag), ew: n(i.ew), sterne: n(i.sterne) } };
}
function buchLokalLaden() { for (const k in BUCH) { try { const e = buchEintrag(JSON.parse(localStorage.getItem(BUCH_LS + k)), 'handy'); if (e) buch[k] = e; } catch (e) { } } }
async function buchKontoLaden() {
  if (!konto) return;
  for (const k in BUCH) {
    try {
      const snap = await mitZeit(kontoBuch(k).get()); if (!snap.exists) { if (buch[k] && !(snap.metadata && snap.metadata.fromCache)) buchKontoSchreiben(k); continue; }
      const e = buchEintrag(snap.data(), 'konto');
      if (e && (!buch[k] || e.gespeichert >= buch[k].gespeichert)) { buch[k] = e; try { const { ort, ...rest } = e; localStorage.setItem(BUCH_LS + k, JSON.stringify(rest)); } catch (x) { } }
      else if (buch[k] && buch[k].gespeichert > (e.gespeichert || 0)) buchKontoSchreiben(k);
    } catch (e) { }
  }
  if (ui.reiter === 'buch') blattZeichnen();
}
async function buchKontoSchreiben(k) {
  const e = buch[k]; if (!konto || !kontoBereit || !e) return;
  try { await mitZeit(kontoBuch(k).set({ name: e.name, stand: e.stand, gespeichert: e.gespeichert, info: e.info })); if (buch[k] === e) e.ort = 'konto'; } catch (x) { }
  if (ui.reiter === 'buch') blattZeichnen();
}
function buchSichern(k, name, stand) {
  const st = stand || s; lokalSpeichern();
  const e = { name: name || '', stand: JSON.stringify(st), gespeichert: Date.now(), info: standInfo(st), ort: 'handy' };
  buch[k] = e;
  try { localStorage.setItem(BUCH_LS + k, JSON.stringify({ name: e.name, stand: e.stand, gespeichert: e.gespeichert, info: e.info })); } catch (x) { }
  buchKontoSchreiben(k);
}
function buchAuto() { if (!abgleich || gesperrt || rettung) return; if (!buch.auto || Date.now() - buch.auto.gespeichert >= 3600e3) buchSichern('auto'); }
function buchHtml() {
  const ko = konto && kontoBereit, kz = kontoZuletzt;
  let h = `<div class="werte"><div class="wert"><span>Claude-Konto</span>${ko && kontoFehler ? '<b class="aus">Sicherung fehlgeschlagen</b><span>wird gleich wieder versucht</span>' : ko ? (kz ? `<b class="gut">✓ gesichert</b><span>${wann(kz)}</span>` : `<b class="gut">✓ verbunden</b><span>sichert alle paar Minuten</span>`) : `<b class="aus">nicht erreichbar</b><span>Seiten liegen nur auf dem Handy</span>`}</div>`
    + `<div class="wert"><span>Dieses Handy</span>${lokalFehler ? `<b class="aus">nicht gesichert</b><span>${lokalFehler === 'voll' ? 'Speicher ist voll' : 'Browser erlaubt es nicht'}</span>` : `<b class="gut">✓ gesichert</b><span>${wann(s.gespeichert || Date.now())}</span>`}</div></div>`;
  h += `<p class="text">Seiten${ko ? ' im Claude-Konto' : ' auf dem Handy'}. So kannst du zu einem früheren Stand zurück, z. B. nach einem Fehler.</p>`;
  for (const k of ['auto', 's1', 's2', 'vorher']) {
    const e = buch[k]; if (k === 'vorher' && !e) continue;
    const titel = k === 's1' || k === 's2' ? BUCH[k] + (e && e.name ? `: „${esc(e.name)}“` : '') : BUCH[k];
    const unter = e ? `${esc(infoText(e.info))} · ${wann(e.gespeichert)}${e.ort === 'handy' && ko ? ' · nur auf dem Handy' : ''}` : 'leer';
    const kn = (e ? `<button class="knopf klein zweit" data-a="buchLaden" data-seite="${k}">Laden</button>` : '') + (k === 's1' || k === 's2' ? `<button class="knopf klein${e ? ' zweit' : ''}" data-a="buchSichern" data-seite="${k}">${e ? 'Sichern' : 'Hier sichern'}</button>` : '');
    h += `<div class="item buchseite"><span>${titel}<small>${unter}</small></span><span class="knoepfe">${kn}</span></div>`;
  }
  h += `<h2 style="margin-top:14px">Als Text mitnehmen</h2><p class="text">Kopiert den ganzen Spielstand als Text. Leg ihn in eine Notiz oder schick ihn dir selbst.</p>`
    + `<button class="knopf zweit" data-a="kopieren">Spielstand kopieren</button><button class="knopf zweit" data-a="einfuegen">Spielstand einfügen</button>`
    + `<button class="knopf zweit" data-a="zurKrone" style="margin-top:14px">Zurück zur Krone</button>`;
  return h;
}
function buchSeiteSichern(k) {
  const e = buch[k];
  dialog(BUCH[k] + ' sichern', `<p>Speichert deinen jetzigen Stand (${esc(infoText(standInfo(s)))}).${e ? ` Der alte Stand auf dieser Seite wird überschrieben.` : ''}</p><p><label>Name der Seite<input id="buchName" class="feld" maxlength="30" placeholder="${esc(S.rang(s).name)} · Tag ${S.spieltag(s.uhr)}" value="${e && e.name ? esc(e.name) : ''}"></label></p>`, 'Sichern', () => {
    const n = ($('buchName').value || '').trim(); buchSichern(k, n); toast(BUCH[k] + ' gesichert'); blattZeichnen();
  });
  $('dlgOk').classList.remove('rot');
}
function buchSeiteLaden(k) { const e = buch[k]; if (!e) return; try { ladenFragen(JSON.parse(e.stand), BUCH[k] + (e.name ? ` „${e.name}“` : '')); } catch (x) { toast('Seite ist beschädigt'); } }
// Probelauf: wirft, wenn der Stand unbrauchbar ist; sonst die geprüfte Kopie
function standPruefen(daten) {
  if (!daten || typeof daten !== 'object' || !daten.plaetze || typeof daten.plaetze !== 'object' || typeof daten.uhr !== 'number') throw new Error('kein Spielstand');
  if (JSON.stringify(daten).length > 300000) throw new Error('zu groß');
  const probe = S.pruefen(JSON.parse(JSON.stringify(daten)), Date.now()); if (!Object.values(probe.plaetze).some(p => p.b === 'rathaus')) throw new Error('ohne Rathaus');
  S.vorspulen(probe, 60, 5); if (![probe.gold, probe.zufrieden, ...Object.values(probe.waren)].every(Number.isFinite)) throw new Error('kaputte Zahlen');
  return probe;
}
function ladenFragen(daten, woher) {
  let i; try { i = standInfo(standPruefen(daten)); } catch (x) { toast('Spielstand nicht erkannt'); return; }
  dialog('Spielstand laden?', `<p>${esc(woher)}:</p><p><b>${esc(infoText(i))}</b></p><p>Dein jetziger Stand (${esc(infoText(standInfo(s)))}) kommt auf die Seite „Vor dem Laden“. So kannst du es rückgängig machen.</p>`, 'Laden', () => standLaden(daten));
}
function standLaden(daten) {
  rettung = false;
  buchSichern('vorher', '');
  const jetzt = Date.now(); daten = JSON.parse(JSON.stringify(daten)); daten.t = jetzt; daten.gespeichert = jetzt;
  s = S.pruefen(daten, jetzt); kartenStand = ""; S.aufholen(s, jetzt); S.sitzungStart(s);
  ui.ort = 'haupt'; ui.reiter = 'karte'; ui.platz = null; ui.auswahl = null; ui.gebiet = null; gruendungStand = null; ui.kampf = null;
  lokalSpeichern(); kontoSpeichern(); allesNeu(); zentrieren(165, 480);
  toast('Spielstand geladen');
}
async function standText() {
  const json = JSON.stringify(s);
  try {
    const st = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
    const b = new Uint8Array(await new Response(st).arrayBuffer()); let bin = ''; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    return 'BURGWERK1:' + btoa(bin);
  } catch (x) { return 'BURGWERK0:' + btoa(unescape(encodeURIComponent(json))); }
}
async function textLesen(t) {
  t = (t || '').trim(); if (t.length > 400000) throw new Error('zu lang');
  if (t.startsWith('{')) return JSON.parse(t);
  t = t.replace(/\s+/g, '');
  const m = /BURGWERK([01]):([A-Za-z0-9+/=]+)/.exec(t); if (!m) throw new Error('kein Burgwerk-Text');
  const bin = atob(m[2]);
  if (m[1] === '0') return JSON.parse(decodeURIComponent(escape(bin)));
  const b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  // Entpackt höchstens 3 MB lesen (schützt vor „Zip-Bomben“)
  const leser = new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(), teile = []; let n = 0;
  for (;;) { const { done, value } = await leser.read(); if (done) break; n += value.length; if (n > 3e6) { leser.cancel(); throw new Error('zu groß'); } teile.push(value); }
  const alles = new Uint8Array(n); let o = 0; for (const x of teile) { alles.set(x, o); o += x.length; }
  return JSON.parse(new TextDecoder().decode(alles));
}
async function textKopieren() {
  lokalSpeichern(); const t = await standText();
  try { await navigator.clipboard.writeText(t); toast('Spielstand kopiert (' + Math.ceil(t.length / 1000) + ' Tausend Zeichen)'); return; } catch (x) { }
  dialog('Spielstand kopieren', `<p>Halte den Text lange gedrückt, tippe auf „Alle auswählen“ und dann auf „Kopieren“.</p><textarea id="buchText" class="feld text" readonly>${esc(t)}</textarea>`, 'Fertig');
  const ta = $('buchText'); ta.focus(); ta.select();
}
function textEinfuegen() {
  dialog('Spielstand einfügen', `<p>Füge hier den kopierten Text ein (lange drücken, „Einfügen“).</p><textarea id="buchText" class="feld text" placeholder="BURGWERK1:…"></textarea>`, 'Prüfen', async () => {
    const t = $('buchText').value;
    try { ladenFragen(await textLesen(t), 'Im Text gefunden'); } catch (x) { toast('Text nicht erkannt'); }
  });
  $('dlgOk').classList.remove('rot');
}

// ---------- Hauptschleife ----------
let letzte = Date.now(), takt = 0;
let schleifenFehler = 0, schleifeGemeldet = false;
function schleife() {
  // Fehler zählen langsam ab: auch Fehler mit guten Takten dazwischen fallen auf
  try { schleifeInnen(); schleifenFehler = Math.max(0, schleifenFehler - 0.02); }
  catch (e) { schleifenFehler++; if (schleifenFehler >= 8 && !schleifeGemeldet) { schleifeGemeldet = true; dialog('Etwas stimmt nicht', '<p>Das Spiel kommt gerade nicht weiter. Öffne in der <b>Krone</b> das <b>Spielstandbuch</b> und lade eine frühere Seite.</p>'); } }
}
function schleifeInnen() {
  if (gesperrt) return;
  const jetzt = Date.now(), roh = (jetzt - letzte) / 1000;
  letzte = jetzt;
  if (document.hidden) return;
  // Lange Pause ohne Wechsel in den Hintergrund (Takt gedrosselt): Zeit wie offline nachholen
  if (roh > 5) { const z = S.aufholen(s, jetzt); willkommen(z); allesNeu(); return; }
  const dt = Math.max(0, roh) * TEMPO;
  const vorher = JSON.stringify(Object.values(s.plaetze).map(p => [p.lvl, !!p.bau])), schrittVor = s.einstieg.schritt;
  S.vorspulen(s, dt, 5); s.t = jetzt;
  if (s.einstieg.schritt > schrittVor) { const z = D.EINSTIEG[s.einstieg.schritt - 1]; toast(`Ziel erfüllt: +${zahl(z.gold)} Gold`); zielZeichnen(); }
  const nachher = JSON.stringify(Object.values(s.plaetze).map(p => [p.lvl, !!p.bau]));
  if (vorher !== nachher) { allesNeu(); if (ui.reiter === 'info') blattZeichnen(); }
  else if (imPosten() && takt % 4 === 0 && kartenSignatur() !== kartenStand) karteZeichnen();
  takt++;
  // Neuer Überfall-Bericht: kurze Szene am Tor, danach der Bericht
  const u = s.ueberfall;
  if (u && u.ungelesen > 0 && !ui.kampf && $('dialog').hidden && !document.hidden) {
    if (ui.ort === 'haupt') { ui.kampf = Date.now(); const t = TOR(); zentrieren(t.x, t.y + 10); karteZeichnen(); } else ui.kampf = Date.now() - 4000;
  } else if (ui.kampf && Date.now() - ui.kampf > 3500 && $('dialog').hidden) {
    const neu = u.berichte.slice(0, u.ungelesen); u.ungelesen = 0; ui.kampf = null; karteZeichnen();
    if (!neu.length) return;
    dialog(neu.length > 1 ? 'Berichte von der Stadtmauer' : (neu[0].sieg ? 'Angriff abgewehrt!' : 'Überfall!'), neu.slice(0, 3).map(berichtZeile).join('') + (neu.length > 3 ? `<p>… und ${neu.length - 3} weitere Angriffe.</p>` : '') + (neu.some(b => b.schaden) ? '<p>Beschädigte Betriebe stehen still. Tippe sie an, um sie zu reparieren.</p>' : ''));
    lokalSpeichern();
  }
  if (!document.hidden) {
    const ev = $('dialog').hidden && !ui.kampf ? S.ereignisTick(s, dt) : null;
    if (ev) ereignisZeigen(ev);
    else if (takt % 4 === 0 && $('dialog').hidden && !ui.kampf) jahreszeitMelden();
  }
  if (takt % 2 === 0 && !zeigerUnten) hudZeichnen();
  if (takt % 4 === 1 && !zeigerUnten) zielZeichnen();
  if (takt % 4 === 2 && $('dialog').hidden) gruendungPruefen();
  if (takt % 4 === 0) { if (kartenSignatur() !== kartenStand) karteZeichnen(); if (ui.reiter !== 'karte' && !zeigerUnten) blattZeichnen(); }
  if (takt % 40 === 0) lokalSpeichern();
  if (takt % 120 === 0) kontoSpeichern();
  if (takt % 240 === 3) buchAuto();
}

function starten(hot) {
  // Beschädigten Stand nicht überschreiben: Rohtext sichern und Hinweis zeigen
  let roh = null, daten = null, kaputt = false;
  try { roh = localStorage.getItem(LS); } catch (e) { }
  if (hot && hot.s) daten = hot.s; else if (roh) { try { daten = JSON.parse(roh); } catch (e) { kaputt = true; } }
  let z;
  try { s = S.pruefen(daten, Date.now()); kartenStand = ""; if (daten && !Object.values(s.plaetze).some(p => p.b === 'rathaus')) throw new Error('ohne Rathaus'); z = S.aufholen(s, Date.now()); S.vorspulen(JSON.parse(JSON.stringify(s)), 5, 5); }
  catch (e) { kaputt = true; s = S.pruefen(null, Date.now()); kartenStand = ""; z = S.aufholen(s, Date.now()); }
  if (kaputt) { try { localStorage.setItem(LS + '-beschaedigt', roh || ''); } catch (e) { } }
  try { S.sitzungStart(s); allesNeu(); }
  catch (e) { kaputt = true; try { localStorage.setItem(LS + '-beschaedigt', roh || ''); } catch (x) { } s = S.pruefen(null, Date.now()); kartenStand = ""; z = S.aufholen(s, Date.now()); S.sitzungStart(s); try { allesNeu(); } catch (x) { } }
  zentrieren(165, 480);
  if (!hot || !hot.s) willkommen(z);
  if (kaputt) { rettung = true; dialog('Spielstand beschädigt', '<p>Dein gespeicherter Spielstand ließ sich nicht öffnen. Er wurde aufgehoben und nicht überschrieben.</p><p>Öffne in der <b>Krone</b> das <b>Spielstandbuch</b> und lade eine Seite. Bis dahin beginnt hier ein neues Spiel.</p>'); }
  else if (!lokalLaden()) dialog('Willkommen in Burgwerk!', '<p>Du bist Bürgermeister einer frisch gegründeten Siedlung. Tippe auf einen freien Bauplatz <b>(+)</b> und baue zuerst einen <b>Holzfäller</b> am Wald.</p><p>Später versorgst du deine Siedler mit Fleisch und Wasser, damit sie zufrieden sind und Steuern zahlen.</p>');
  const lokalZeit = kaputt ? 0 : (lokalLaden() || {}).gespeichert || 0;
  try { localStorage.setItem(LS_FENSTER, FENSTER + ':' + Date.now()); } catch (e) { }
  lokalSpeichern();
  setInterval(schleife, 250);
  buchLokalLaden();
  kontoVerbinden(lokalZeit);
  window.claude?.hot?.snapshot?.(() => ({ s }));
}
window.BW = { get s() { return s; }, ereignisZeigen, ui, allesNeu, tippen, gebietTippen, zentrieren, oeffnen, ortWechseln, stadtTippen, kontoSpeichern };
window.claude?.hot?.ready ? window.claude.hot.ready(starten) : starten(window.claude?.hot?.data ?? null);
}
