// Burgwerk – Bilderbuch-Grafik als SVG. Reine Anzeige, ändert keine Spielwerte.
// Jedes Gebäude wird um (0,0) = Mitte am Boden gezeichnet und auf der Karte verschoben/skaliert.
(function (root) {
const F = {
  gras: '#9ccf6a', gras2: '#8bc45b', gras3: '#b5dc84', wasser: '#5fb3e6', wasser2: '#8ccdf0', st: '#5a3b22',
  holz: '#b07a46', holzS: '#8d5e33', holzH: '#d39a5e', stroh: '#e7c15a', strohS: '#c89d3a', creme: '#f6e7c8', cremeS: '#d9c39b',
  balken: '#6b4426', rot: '#d4553b', rotS: '#a83e2b', stein: '#c2bdb3', steinS: '#8f8a80', steinH: '#dedad2', schiefer: '#5c6f8f', schieferS: '#46566f',
  blatt: '#4e9a3a', blatt2: '#6fbf4a', blatt3: '#3c7f2c', stamm: '#7a5130', weg: '#e2cf9c', fenster: '#ffe9a8', gruen: '#5f9e3a', gruenS: '#4a7f2c', fahne: '#d4553b',
  hang: '#b9b08f', hang2: '#cdc4a3', huegel: '#a9c47a', huegel2: '#bcd68c', ziegel: '#c9714f', ziegelS: '#a65a3c'
};
// Jahreszeiten färben nur die Karte (Frühling, Sommer, Herbst, Winter). saison(-1) stellt die Grundfarben wieder her.
const BASIS = Object.assign({}, F);
const SAISON = [
  { gras: '#a9dc74', gras2: '#97d063', gras3: '#c8eb98', blatt: '#6fbf4a', blatt2: '#f4b6cc', blatt3: '#4e9a3a', huegel: '#b3d688', huegel2: '#c6e39a' },
  { gras: '#8fcb55', gras2: '#7dbd47', gras3: '#b0d870', stroh: '#f0c445', blatt: '#3f8f2e', blatt2: '#5aae3a' },
  { gras: '#b9c96a', gras2: '#a7b95c', gras3: '#d2d98c', blatt: '#d9822b', blatt2: '#e9a83a', blatt3: '#b8562a', gruen: '#b9a04a', gruenS: '#9a8338', huegel: '#c2b766', huegel2: '#d1c77c' },
  { gras: '#eaf2f4', gras2: '#dbe7ec', gras3: '#ffffff', blatt: '#4f7f5a', blatt2: '#6d9a74', blatt3: '#3d6a48', gruen: '#cfdde2', gruenS: '#b3c5cc', weg: '#d8d2c4',
    rot: '#f3f6f8', rotS: '#d3dde4', schiefer: '#eef2f5', schieferS: '#cbd6de', stroh: '#f6f8f9', strohS: '#d3dde4', wasser: '#a9d3ea', wasser2: '#e8f4fa',
    hang: '#dfe3e3', hang2: '#eef1f1', huegel: '#e3ecef', huegel2: '#f2f6f7' }];
function saison(i) { Object.assign(F, BASIS); if (SAISON[i]) Object.assign(F, SAISON[i]); }
// Kleine Tupfer je Jahreszeit (Blüten, Laub, Schnee); feste Positionen, kein Spiel-Zufall
function saisonTupfer(i) {
  if (!(i >= 0)) return '';
  let s = '<g stroke="none">', r = 17;
  const n = [430, 125, 200, 250][i];
  for (let k = 0; k < n; k++) {
    r = (r * 9301 + 49297) % 233280; const x = -560 + r / 233280 * 1250; r = (r * 9301 + 49297) % 233280; const y = -180 + r / 233280 * 1400;
    if (x > 540 && x < 790) continue;
    if (i === 0) s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.6" fill="${['#ffffff', '#ffe066', '#f4b6cc', '#c98bd6'][k % 4]}"/>`;
    else if (i === 1) s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.2" fill="${['#ffe066', '#ffffff'][k % 2]}"/>`;
    else if (i === 2) s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="5" ry="2.6" transform="rotate(${(k * 47) % 180} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${['#d9822b', '#e9a83a', '#b8562a'][k % 3]}" stroke="${F.st}" stroke-width=".8"/>`;
    else s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4" fill="#ffffff"/>`;
  }
  return s + '</g>';
}
// Wanderhändler: Karren mit gestreifter Plane und Ochse
function haendlerKarren() {
  return `<ellipse cx="2" cy="3" rx="34" ry="6" fill="#00000022" stroke="none"/>
<g><rect x="6" y="-13" width="22" height="12" rx="5" fill="#a07a5a"/><circle cx="30" cy="-12" r="6" fill="#a07a5a"/><path d="M33,-17l4,-3M27,-17l-2,-4" stroke-width="1.6"/><path d="M10,-1v4M24,-1v4" stroke-width="2.4"/></g>
<path d="M-26,-10h30v12h-30z" fill="${F.holz}"/><path d="M4,-4h6" stroke-width="2"/>
<path d="M-28,-10C-28,-34 6,-34 6,-10Z" fill="#7d4f9e"/><path d="M-20,-27C-21,-20 -21,-14 -20,-10M-11,-31V-10M-2,-29C-1,-22 -1,-16 -2,-10" stroke="#ffcf3f" stroke-width="3"/>
<circle cx="-19" cy="2" r="6" fill="${F.balken}"/><circle cx="-1" cy="2" r="6" fill="${F.balken}"/><circle cx="-19" cy="2" r="1.6" fill="${F.holzH}"/><circle cx="-1" cy="2" r="1.6" fill="${F.holzH}"/>
<rect x="-34" y="-8" width="7" height="7" fill="#8e3b52"/><rect x="-36" y="-14" width="9" height="6" fill="#e7c15a"/>`;
}
const pt = a => a.map(p => p.map(n => +n.toFixed(1)).join(',')).join(' ');

// Haus-Körper mit Giebel nach vorn, schräg von oben
function haus(x, y, w, h, d, wand, seite, dach, dachS, r) {
  const dx = d * .7, dy = d * .45, L = x - w / 2, R = x + w / 2, t = y - h;
  return `<polygon points="${pt([[R, y], [R + dx, y - dy], [R + dx, t - dy], [R, t]])}" fill="${seite}"/>` +
    `<polygon points="${pt([[x, t - r], [R + 2, t + 1], [R + 2 + dx, t + 1 - dy], [x + dx, t - r - dy]])}" fill="${dach}"/>` +
    `<polygon points="${pt([[L, y], [R, y], [R, t], [x, t - r], [L, t]])}" fill="${wand}"/>` +
    `<polyline points="${pt([[L - 2, t + 1], [x, t - r], [R + 2, t + 1]])}" fill="none" stroke="${dachS}" stroke-width="3.5" stroke-linecap="round"/>`;
}
const tuer = (x, y, w = 6, h = 9, rund) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" ${rund ? `rx="${w / 2}"` : ''} fill="${F.balken}"/>`;
const fenster = (x, y, s = 4) => `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" fill="${F.fenster}"/>`;
const schatten = (w) => `<ellipse cx="${w * .15}" cy="1" rx="${w * .75}" ry="${w * .22}" fill="#00000022" stroke="none"/>`;
function stamm(x, y, l = 14) { return `<rect x="${x - l / 2}" y="${y - 6}" width="${l}" height="6" rx="3" fill="${F.holz}"/><ellipse cx="${x + l / 2}" cy="${y - 3}" rx="2.2" ry="3" fill="${F.holzH}"/>`; }
function stapel(x, y, n) { let s = ''; const rows = [[0, 0], [7, 0], [14, 0], [3.5, -5], [10.5, -5], [7, -10]]; for (let i = 0; i < n && i < 6; i++) s += stamm(x + rows[i][0], y + rows[i][1], 12); return s; }
function kiste(x, y, s = 8) { return `<rect x="${x - s / 2}" y="${y - s}" width="${s}" height="${s}" fill="${F.holzH}"/><path d="M${x - s / 2},${y - s}L${x + s / 2},${y}M${x + s / 2},${y - s}L${x - s / 2},${y}" stroke-width="1"/>`; }
function fass(x, y) { return `<rect x="${x - 4}" y="${y - 10}" width="8" height="10" rx="3" fill="${F.holz}"/><path d="M${x - 4},${y - 7}H${x + 4}M${x - 4},${y - 3}H${x + 4}" stroke-width="1"/>`; }
function fels(x, y, s = 1) { return `<path d="M${x - 9 * s},${y}L${x - 6 * s},${y - 9 * s}L${x + 2 * s},${y - 12 * s}L${x + 9 * s},${y - 5 * s}L${x + 10 * s},${y}Z" fill="${F.stein}"/><path d="M${x - 3 * s},${y - 9 * s}L${x + 2 * s},${y - 6 * s}" stroke-width="1"/>`; }
function zaun(x1, y1, x2, y2, n) { let s = `<path d="M${x1},${y1 - 4}L${x2},${y2 - 4}" stroke-width="1.4"/>`; for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; s += `<path d="M${x},${y}V${y - 7}" stroke-width="1.6"/>`; } return s; }
function rauch(x, y) { return `<g stroke="none" fill="#ffffffaa" class="rauch"><circle cx="${x}" cy="${y}" r="3"/><circle cx="${x + 3}" cy="${y - 6}" r="4"/><circle cx="${x + 1}" cy="${y - 13}" r="5"/></g>`; }
function fahne(x, y, h = 16, c = F.fahne) { return `<path d="M${x},${y}V${y - h}" stroke-width="1.5"/><path d="M${x},${y - h}L${x + 11},${y - h + 4}L${x},${y - h + 8}Z" fill="${c}"/>`; }
function baum(x, y, k = 1, f) { return `<rect x="${x - 2 * k}" y="${y - 10 * k}" width="${4 * k}" height="${10 * k}" fill="${F.stamm}"/><circle cx="${x}" cy="${y - 17 * k}" r="${9 * k}" fill="${f || F.blatt}"/><circle cx="${x - 3 * k}" cy="${y - 20 * k}" r="${5 * k}" fill="${F.blatt2}"/>`; }
function tanne(x, y, k = 1) { return `<rect x="${x - 1.5 * k}" y="${y - 6 * k}" width="${3 * k}" height="${6 * k}" fill="${F.stamm}"/><path d="M${x},${y - 30 * k}L${x + 10 * k},${y - 6 * k}L${x - 10 * k},${y - 6 * k}Z" fill="${F.blatt3}"/>`; }

// Großbauten: zwei Stile zur Wahl
const GROSS_STIL = { wahl: 'stein',
  stein: { wand: '#c2bdb3', wandH: '#dedad2', seite: '#8f8a80', dach: '#5c6f8f', dachS: '#46566f', glas: '#8ccdf0', boden: '#d8d2c4', akzent: '#ffcf3f', fahne: '#3b6fb6', kuppel: '#6fa3a0' },
  sand: { wand: '#ecd3a0', wandH: '#f6e4bd', seite: '#c9a86c', dach: '#c9714f', dachS: '#a65a3c', glas: '#f2b84b', boden: '#e8d9b4', akzent: '#ffcf3f', fahne: '#b8432c', kuppel: '#e0a83a' } };
// Baugerüst um einen Abschnitt, der noch fehlt (x,y Fußmitte)
function bauGeruest(x, y, w, h) {
  let s = `<g stroke="${F.balken}" stroke-width="1.6" fill="none">`;
  const L = x - w / 2, R = x + w / 2;
  for (let i = 0; i <= 3; i++) { const px = L + w * i / 3; s += `<path d="M${px.toFixed(1)},${y}V${y - h}"/>`; }
  for (let j = 1; j <= 3; j++) { const py = y - h * j / 3; s += `<path d="M${L - 2},${py.toFixed(1)}H${R + 2}"/>`; }
  s += `<path d="M${L},${y}L${x},${y - h * 2 / 3}M${R},${y}L${x},${y - h * 2 / 3}"/></g>`;
  return s;
}

// ---------- Gebäude, je Stufe 1–5 ----------
const G = {
  rathaus() {
    return schatten(30) + haus(0, 0, 34, 26, 22, F.creme, F.cremeS, F.rot, F.rotS, 17) +
      `<path d="M-17,-13H17M-17,-26L-8,-13M17,-26L8,-13" stroke="${F.balken}" stroke-width="1.6"/>` + tuer(0, 0, 8, 12, true) +
      fenster(-10, -19) + fenster(10, -19) + `<rect x="12" y="-58" width="7" height="12" fill="${F.steinS}"/>` + fahne(0, -43, 18) +
      `<rect x="-24" y="-1" width="48" height="3" fill="${F.steinH}" stroke-width="1"/>`;
  },
  huetteHolz(l) {
    const w = [20, 24, 24, 26, 28][l - 1], h = [12, 14, 14, 15, 24][l - 1];
    let s = schatten(w);
    if (l >= 4) s += zaun(-26, 10, -6, 14, 4) + `<ellipse cx="-17" cy="6" rx="8" ry="3.5" fill="${F.gruen}" stroke-width="1"/>`;
    if (l >= 3) s += haus(w / 2 + 6, -2, 12, 9, 10, F.holz, F.holzS, F.stroh, F.strohS, 6);
    s += haus(0, 0, w, h, 14 + l, F.holz, F.holzS, F.stroh, F.strohS, 10 + l);
    s += tuer(-w / 4 + 2, 0);
    if (l >= 2) s += fenster(w / 4, -h / 2 - 1) + stapel(-w / 2 - 15, 12, l >= 3 ? 3 : 2);
    if (l >= 5) s += fenster(-w / 4 + 2, -h + 5) + fenster(w / 4, -h + 5) + `<rect x="3" y="${-h - 22}" width="5" height="12" fill="${F.steinS}"/>` + rauch(6, -h - 26);
    return s;
  },
  holzfaeller(l) {
    let s = schatten(26);
    if (l >= 5) s += haus(26, -6, 20, 12, 14, F.holz, F.holzS, F.holzS, F.balken, 8);
    s += haus(0, 0, 22, 13, 15, F.holz, F.holzS, F.holzS, F.balken, 9) + tuer(-3, 0) + fenster(6, -8);
    s += stapel(14, 12, [2, 3, 4, 5, 6][l - 1]);
    s += `<rect x="-24" y="4" width="8" height="5" fill="${F.holzH}"/><path d="M-20,4L-16,-6" stroke-width="1.6"/><path d="M-18,-7L-13,-5L-15,-2Z" fill="${F.steinS}" stroke-width="1"/>`;
    if (l >= 3) s += `<path d="M-30,14L-26,6M-22,14L-26,6M-34,9H-18" stroke-width="1.6"/>` + stamm(-26, 8, 16);
    if (l >= 4) s += `<g transform="translate(36,20)"><rect x="-10" y="-8" width="20" height="7" fill="${F.holz}"/><circle cx="-6" cy="0" r="3.5" fill="${F.balken}"/><circle cx="6" cy="0" r="3.5" fill="${F.balken}"/>${stamm(0, -8, 16)}</g>`;
    return s;
  },
  steinbruch(l) {
    let s = `<path d="M-30,2L-24,-22L-6,-34L14,-30L30,-14L32,2Z" fill="${F.steinS}"/><path d="M-20,-4L-14,-20L2,-26L18,-18L22,-2Z" fill="${F.stein}"/><path d="M-8,-18L6,-12M4,-22L12,-14" stroke-width="1.2"/>`;
    s += fels(26, 12, .7) + fels(-24, 12, .6);
    if (l >= 2) s += `<rect x="-6" y="0" width="12" height="9" fill="${F.steinH}"/><rect x="6" y="3" width="10" height="7" fill="${F.steinH}"/>`;
    if (l >= 3) s += `<path d="M-30,10V-34L-12,-30" stroke-width="2.2" fill="none"/><path d="M-14,-30V-14" stroke-width="1"/><rect x="-17" y="-14" width="6" height="5" fill="${F.stein}"/>`;
    if (l >= 4) s += `<g transform="translate(38,18)"><rect x="-10" y="-8" width="20" height="7" fill="${F.holz}"/><circle cx="-6" cy="0" r="3.5" fill="${F.balken}"/><circle cx="6" cy="0" r="3.5" fill="${F.balken}"/><rect x="-6" y="-13" width="7" height="5" fill="${F.steinH}"/><rect x="1" y="-12" width="6" height="4" fill="${F.steinH}"/></g>`;
    if (l >= 5) s += haus(-44, 14, 18, 11, 12, F.holz, F.holzS, F.holzS, F.balken, 8) + tuer(-46, 14);
    return s;
  },
  jaeger(l) {
    let s = schatten(24);
    if (l >= 4) s += `<g transform="translate(-28,6)"><path d="M-6,0V-34M6,0V-34M-6,-10L6,-22M6,-10L-6,-22" stroke-width="1.6"/><rect x="-9" y="-40" width="18" height="7" fill="${F.holz}"/><path d="M-10,-40L0,-48L10,-40Z" fill="${F.gruen}"/></g>`;
    const w = l >= 5 ? 28 : 20;
    s += haus(0, 0, w, l >= 5 ? 16 : 12, 14, F.holz, F.holzS, F.gruen, F.gruenS, 10) + tuer(0, 0);
    s += `<path d="M-5,${l >= 5 ? -20 : -16}l-3,-5m3,5l3,-5m-3,5l0,-6M5,${l >= 5 ? -20 : -16}" stroke-width="1.3" fill="none"/>`;
    if (l >= 2) s += `<g transform="translate(22,10)"><path d="M-8,0V-14M8,0V-14M-9,-14H9" stroke-width="1.6"/><rect x="-6" y="-13" width="5" height="8" fill="#c9a27a" stroke-width="1"/><rect x="1" y="-13" width="5" height="9" fill="#a87d55" stroke-width="1"/></g>`;
    if (l >= 3) s += `<g transform="translate(-14,16)"><rect x="-7" y="-7" width="14" height="7" fill="${F.holz}"/><path d="M-8,-7L0,-12L8,-7Z" fill="${F.holzS}"/><circle cx="0" cy="-3" r="2" fill="${F.balken}"/></g>`;
    return s;
  },
  brunnen(l) {
    const r = [9, 10, 11, 13, 15][l - 1];
    let s = schatten(r * 1.3);
    if (l >= 4) s += `<ellipse cx="0" cy="2" rx="${r + 8}" ry="${(r + 8) * .45}" fill="${F.steinH}"/>`;
    s += `<rect x="${-r}" y="-10" width="${2 * r}" height="10" fill="${F.stein}"/><ellipse cx="0" cy="0" rx="${r}" ry="${r * .4}" fill="${F.stein}"/><ellipse cx="0" cy="-10" rx="${r}" ry="${r * .4}" fill="${F.wasser}"/>`;
    s += `<path d="M${-r + 3},-6H${r - 3}" stroke-width="1"/>`;
    if (l >= 2) s += `<path d="M${-r + 1},-10V-30M${r - 1},-10V-30" stroke-width="2"/><path d="M${-r - 4},-28L0,-38L${r + 4},-28Z" fill="${l >= 3 ? F.rot : F.stroh}"/>`;
    if (l >= 3) s += `<path d="M${-r + 1},-24H${r - 1}" stroke-width="1.6"/><path d="M0,-24V-15" stroke-width="1"/><rect x="-3" y="-16" width="6" height="5" fill="${F.holz}" stroke-width="1"/><rect x="${r + 2}" y="-4" width="14" height="6" fill="${F.holz}"/><rect x="${r + 3}" y="-4" width="12" height="2" fill="${F.wasser}" stroke="none"/>`;
    if (l >= 5) s += fahne(0, -38, 14) + `<path d="M${-r - 6},4q4,-4 8,0M${r - 2},6q4,-4 8,0" stroke="${F.blatt}" stroke-width="2"/>`;
    return s;
  },
  lagerhaus(l) {
    let s = schatten(30);
    const stein = l >= 4;
    if (l >= 3) s += haus(-24, -6, 22, 14, 14, stein ? F.stein : F.holz, stein ? F.steinS : F.holzS, F.rot, F.rotS, 9);
    s += haus(0, 0, l >= 2 ? 30 : 24, l >= 4 ? 20 : 15, 18, stein ? F.stein : F.holz, stein ? F.steinS : F.holzS, l >= 4 ? F.schiefer : F.rot, l >= 4 ? F.schieferS : F.rotS, 12);
    s += `<rect x="-7" y="-12" width="14" height="12" fill="${F.balken}"/><path d="M-7,-12L7,0M7,-12L-7,0" stroke="${F.holzH}" stroke-width="1.2"/>`;
    s += kiste(20, 10) + kiste(28, 12, 7);
    if (l >= 2) s += fass(-18, 12) + fass(-9, 14);
    if (l >= 3) s += kiste(24, 3, 7);
    if (l >= 5) s += `<path d="M30,10V-44L48,-44" stroke-width="2.4" fill="none"/><path d="M30,-30L44,-44" stroke-width="1.4"/><path d="M46,-44V-26" stroke-width="1"/>${kiste(46, -20, 6)}` + fahne(0, -32, 14);
    return s;
  },
  // ---------- ab Dorf ----------
  // Holzhütte, (fw) Fachwerkhaus oder (bh) Bürgerhaus
  huette(l, fw, bh, sh, ph, ah) {
    if (ah) return G.adelshof(l);
    if (ph) return G.patrizierhaus(l);
    if (sh) return G.steinhaus(l);
    if (bh) return G.buergerhaus(l);
    if (!fw) return G.huetteHolz(l);
    const w = [24, 26, 28, 30, 32][l - 1], h = [16, 18, 20, 22, 30][l - 1];
    let s = schatten(w);
    if (l >= 3) s += zaun(-w / 2 - 22, 12, -w / 2 - 2, 15, 4) + `<circle cx="${-w / 2 - 12}" cy="4" r="4" fill="${F.blatt2}" stroke-width="1"/><circle cx="${-w / 2 - 6}" cy="6" r="3" fill="#e57a8a" stroke-width="1"/>`;
    if (l >= 4) s += haus(w / 2 + 8, -2, 14, 11, 10, F.creme, F.cremeS, F.rot, F.rotS, 7) + `<path d="M${w / 2 + 1},-7.5H${w / 2 + 15}" stroke="${F.balken}" stroke-width="1.2"/>`;
    s += haus(0, 0, w, h, 16 + l, F.creme, F.cremeS, F.rot, F.rotS, 11 + l);
    const L = -w / 2, R = w / 2, m = -h / 2;
    s += `<path d="M${L},${m}H${R}M${L},${-h}L${L + 7},${m}M${R},${-h}L${R - 7},${m}M${L},0L${L + 6},${m}M${R},0L${R - 6},${m}" stroke="${F.balken}" stroke-width="1.6" fill="none"/>`;
    if (l >= 5) s += `<path d="M${L},${m - 7}H${R}" stroke="${F.balken}" stroke-width="1.4"/>` + fenster(-6, -h + 4) + fenster(6, -h + 4) + `<rect x="4" y="${-h - 22}" width="5" height="12" fill="${F.steinS}"/>` + rauch(7, -h - 26);
    s += tuer(-w / 4 + 2, 0, 6, 9, true) + fenster(w / 4, m - 4, 5);
    if (l >= 2) s += `<rect x="${w / 4 - 4}" y="${m - 1}" width="8" height="2.5" fill="${F.blatt}" stroke-width="1"/>`;
    return s;
  },
  saegewerk(l) {
    let s = schatten(30);
    if (l >= 4) s += `<path d="M-34,14V-40L-14,-40" stroke-width="2.2" fill="none"/><path d="M-34,-26L-20,-40" stroke-width="1.3"/><path d="M-16,-40V-24" stroke-width="1"/>` + stamm(-16, -18, 12);
    // offene Halle
    const w = l >= 3 ? 36 : 28;
    s += `<path d="M${-w / 2},0V-16M${w / 2},0V-16M0,0V-16" stroke-width="2"/>`;
    s += `<polygon points="${pt([[-w / 2 - 3, -14], [0, -28 - l], [w / 2 + 3, -14], [w / 2 + 12, -20], [10, -33 - l]])}" fill="${F.holzS}"/>`;
    s += `<polyline points="${pt([[-w / 2 - 4, -13], [0, -28 - l], [w / 2 + 4, -13]])}" fill="${F.holz}" stroke-width="2"/>`;
    s += `<rect x="-12" y="-6" width="24" height="5" fill="${F.holzH}"/>` + `<circle cx="2" cy="-7" r="6" fill="${F.steinH}"/><path d="M-4,-7H8M2,-13V-1" stroke-width="1"/>`;
    s += stapel(-w / 2 - 16, 12, [2, 3, 4, 5, 6][l - 1]);
    const br = [1, 2, 3, 4, 5][l - 1];
    for (let i = 0; i < br; i++) s += `<rect x="${w / 2 - 2}" y="${10 - i * 3}" width="18" height="3" fill="${F.holzH}" stroke-width="1"/>`;
    if (l >= 2) s += `<rect x="${w / 2 + 18}" y="${4}" width="3" height="10" fill="${F.balken}" stroke="none"/>`;
    if (l >= 3) s += `<g transform="translate(-6,18)"><rect x="-10" y="-8" width="20" height="7" fill="${F.holz}"/><circle cx="-6" cy="0" r="3.5" fill="${F.balken}"/><circle cx="6" cy="0" r="3.5" fill="${F.balken}"/><rect x="-8" y="-11" width="16" height="3" fill="${F.holzH}" stroke-width="1"/></g>`;
    if (l >= 5) s += haus(w / 2 + 22, -10, 20, 13, 12, F.holz, F.holzS, F.rot, F.rotS, 8) + fahne(0, -30 - l, 12);
    return s;
  },
  bauernhof(l) {
    const reihen = [5, 6, 7, 8, 9][l - 1], fw = [38, 44, 50, 54, 58][l - 1];
    let s = `<polygon points="${pt([[-fw - 12, 16], [-14, 16], [-4, -2], [-fw + 2, -2]])}" fill="#e9c75a"/>`;
    for (let i = 0; i < reihen; i++) { const k = i / (reihen - 1); s += `<path d="M${-fw - 10 + k * (fw - 6)},15L${-fw + 4 + k * (fw - 10)},-1" stroke="#c9a23c" stroke-width="1"/>`; }
    if (l >= 4) s += `<polygon points="${pt([[-fw - 8, 34], [-10, 34], [-12, 20], [-fw - 10, 20]])}" fill="#b6d36a"/>` + `<path d="M${-fw - 4},30H-14M${-fw - 6},25H-13" stroke="#8ab04a" stroke-width="1.2"/>`;
    s += `<g transform="translate(16,4)">${schatten(22)}</g>`;
    s += haus(16, 4, 26, 17, 16, F.rot, F.rotS, F.holzS, F.balken, 11) + `<rect x="10" y="-8" width="11" height="12" fill="${F.balken}"/><path d="M10,-8L21,4M21,-8L10,4" stroke="${F.holzH}" stroke-width="1"/>`;
    if (l >= 2) s += `<path d="M36,14c0,-10 12,-10 12,0z" fill="${F.stroh}"/><path d="M38,8c3,-2 6,-2 8,0" stroke="${F.strohS}" stroke-width="1" fill="none"/>`;
    if (l >= 3) s += `<g transform="translate(-24,-8)"><path d="M0,0V-16M-6,-11H6" stroke-width="1.6"/><circle cx="0" cy="-18" r="3" fill="#f2c9a0" stroke-width="1"/><path d="M-4,-20H4L0,-25Z" fill="${F.stroh}" stroke-width="1"/></g>`;
    if (l >= 4) s += `<g transform="translate(46,-4)"><rect x="-6" y="-26" width="12" height="26" fill="${F.stein}"/><path d="M-7,-26a7,6 0 0 1 14,0z" fill="${F.rot}"/></g>`;
    if (l >= 5) s += haus(-56, 2, 18, 12, 12, F.creme, F.cremeS, F.rot, F.rotS, 8) + tuer(-58, 2) + rauch(-52, -20);
    return s;
  },
  muehle(l) {
    const h = [24, 28, 30, 34, 38][l - 1], stein = l >= 2;
    let s = schatten(20);
    if (l >= 4) {
      // Wasserrad zum Fluss hin
      s += `<g transform="translate(17,-6)"><circle r="11" fill="none" stroke-width="2.4"/>${[0, 45, 90, 135].map(a => `<path transform="rotate(${a})" d="M-11,0H11" stroke-width="1.6"/>`).join('')}<circle r="2" fill="${F.balken}"/></g>`;
    }
    s += haus(0, 0, 22, h, 14, stein ? F.stein : F.holz, stein ? F.steinS : F.holzS, F.rot, F.rotS, 12);
    s += tuer(0, 0, 6, 9, true) + fenster(0, -h + 6);
    const n = -h - 4, lang = [24, 26, 28, 30, 32][l - 1];
    s += [0, 90, 180, 270].map(a => `<g transform="rotate(${a + 20} 0 ${n})"><rect x="-1.8" y="${n - lang}" width="3.6" height="${lang}" fill="${F.holz}"/><rect x="2" y="${n - lang + 2}" width="7" height="${lang - 6}" fill="${F.creme}"/></g>`).join('');
    s += `<circle cx="0" cy="${n}" r="2.5" fill="${F.balken}"/>`;
    if (l >= 3) s += `<g transform="translate(-20,10)"><path d="M-5,0c-1,-8 1,-10 5,-10s6,2 5,10z" fill="#f1e6cf"/><path d="M4,2c-1,-7 1,-9 5,-9s6,2 5,9z" fill="#f1e6cf"/></g>`;
    if (l >= 5) s += haus(-28, 0, 18, 12, 10, F.creme, F.cremeS, F.rot, F.rotS, 8) + fahne(-28, -20, 12);
    return s;
  },
  baecker(l) {
    let s = schatten(26);
    if (l >= 4) s += haus(-24, -4, 18, 12, 12, F.creme, F.cremeS, F.rot, F.rotS, 8) + `<path d="M-33,-10H-15" stroke="${F.balken}" stroke-width="1.2"/>`;
    const w = l >= 3 ? 28 : 24, h = l >= 5 ? 22 : 15;
    s += haus(0, 0, w, h, 16, F.creme, F.cremeS, F.rot, F.rotS, 11);
    s += `<path d="M${-w / 2},${-h / 2}H${w / 2}M${-w / 2},${-h}L${-w / 2 + 8},${-h / 2}M${w / 2},${-h}L${w / 2 - 8},${-h / 2}" stroke="${F.balken}" stroke-width="1.4" fill="none"/>`;
    s += tuer(-4, 0, 6, 8) + fenster(6, -4);
    s += `<rect x="6" y="${-h - 22}" width="5" height="12" fill="${F.steinS}"/>` + rauch(9, -h - 26);
    s += `<path d="M${w / 2 + 2},${-h + 2}H${w / 2 + 9}" stroke-width="1.4"/><circle cx="${w / 2 + 9}" cy="${-h + 6}" r="4" fill="#d9a45a"/>`;
    if (l >= 2) s += `<g transform="translate(${w / 2 + 8},12)"><path d="M-8,0a8,8 0 0 1 16,0z" fill="${F.steinH}"/><path d="M-3,0a3,3 0 0 1 6,0z" fill="#f08a3c"/></g>`;
    if (l >= 3) s += `<g transform="translate(-${w / 2 + 6},12)"><path d="M-5,0c-1,-8 1,-10 5,-10s6,2 5,10z" fill="#f1e6cf"/></g>`;
    if (l >= 5) s += `<g transform="translate(6,22)"><rect x="-12" y="-6" width="24" height="6" fill="${F.holz}"/><path d="M-13,-6L-10,-14H10L13,-6" fill="${F.rot}"/><ellipse cx="-5" cy="-7" rx="4" ry="2.4" fill="#d9a45a" stroke-width="1"/><ellipse cx="4" cy="-7" rx="4" ry="2.4" fill="#d9a45a" stroke-width="1"/></g>`;
    return s;
  },
  schaeferei(l) {
    let s = `<ellipse cx="-14" cy="6" rx="${[26, 30, 34, 38, 42][l - 1]}" ry="12" fill="${F.gras3}" stroke="none"/>`;
    const fw = [26, 30, 34, 38, 42][l - 1];
    s += zaun(-14 - fw, 8, -14 + fw - 6, 16, 6);
    s += haus(18, -2, 20, 12, 14, F.holz, F.holzS, F.stroh, F.strohS, 9) + tuer(18, -2, 7, 8);
    const schafe = [[-22, 2], [-8, 6], [-30, 10], [-14, 12], [-36, 2], [0, 12], [-22, 14]].slice(0, [2, 3, 4, 5, 7][l - 1]);
    for (const [x, y] of schafe) s += `<g transform="translate(${x},${y})"><ellipse cx="0" cy="-4" rx="5.5" ry="4" fill="#fbf7ee" stroke-width="1.2"/><circle cx="5" cy="-6" r="2.2" fill="#4a3020" stroke="none"/><path d="M-3,-1V1M2,-1V1" stroke-width="1.2"/></g>`;
    if (l >= 3) s += `<g transform="translate(36,10)"><path d="M-6,0c0,-7 12,-7 12,0z" fill="#fbf7ee"/><path d="M2,0c0,-6 10,-6 10,0z" fill="#f1e6cf"/></g>`;
    if (l >= 4) s += haus(36, -10, 16, 10, 10, F.holz, F.holzS, F.holzS, F.balken, 7);
    if (l >= 5) s += `<g transform="translate(-48,0)"><path d="M0,0V-16" stroke-width="1.5"/><circle cx="0" cy="-18" r="3" fill="#f2c9a0" stroke-width="1"/><path d="M-4,-14H4V-4H-4Z" fill="${F.gruen}" stroke-width="1"/><path d="M6,0V-20q0,-4 -3,-4" fill="none" stroke-width="1.3"/></g>`;
    return s;
  },
  weberei(l) {
    let s = schatten(26);
    if (l >= 4) s += `<g transform="translate(-28,10)"><rect x="-7" y="-9" width="14" height="9" rx="3" fill="${F.holz}"/><ellipse cx="0" cy="-9" rx="7" ry="2.5" fill="#6b8fd4"/></g><g transform="translate(-28,22)"><rect x="-6" y="-8" width="12" height="8" rx="3" fill="${F.holz}"/><ellipse cx="0" cy="-8" rx="6" ry="2.2" fill="#d4553b"/></g>`;
    const w = l >= 3 ? 30 : 26, h = l >= 5 ? 24 : 16;
    s += haus(0, 0, w, h, 16, F.holzH, F.holz, F.schiefer, F.schieferS, 11);
    if (l >= 5) s += `<path d="M${-w / 2},${-h / 2}H${w / 2}" stroke="${F.balken}" stroke-width="1.4"/>` + fenster(-6, -h + 5) + fenster(6, -h + 5);
    s += tuer(-6, 0, 6, 9);
    // Webrahmen im Fenster
    s += `<rect x="1" y="-12" width="10" height="9" fill="${F.fenster}"/><path d="M3,-12V-3M5,-12V-3M7,-12V-3M9,-12V-3M1,-8H11" stroke="#6b8fd4" stroke-width=".8"/>`;
    s += `<path d="M${w / 2 + 4},4V-14M${w / 2 + 16},4V-14M${w / 2 + 2},-14H${w / 2 + 18}" stroke-width="1.6"/>`;
    const tuch = ['#6b8fd4', '#d4553b', '#e7c15a', '#5f9e3a', '#9b6bd4'].slice(0, Math.min(l, 3));
    tuch.forEach((c, i) => { s += `<rect x="${w / 2 + 5 + i * 4}" y="-13" width="3.5" height="${10 + (i % 2) * 3}" fill="${c}" stroke-width=".8"/>`; });
    if (l >= 2) s += `<g transform="translate(${w / 2 + 2},14)"><path d="M0,0c0,-7 10,-7 10,0z" fill="#fbf7ee"/></g>`;
    return s;
  },
  feuerwache(l) {
    let s = schatten(26);
    const ziegel = l >= 3, wand = ziegel ? F.ziegel : F.holz, seite = ziegel ? F.ziegelS : F.holzS, dach = l >= 5 ? F.schiefer : F.rot, dachS = l >= 5 ? F.schieferS : F.rotS;
    const w = [18, 22, 26, 28, 30][l - 1], h = [13, 15, 17, 19, 21][l - 1];
    // Steigerturm ab Stufe 3, hinten rechts
    if (l >= 3) {
      const th = [0, 0, 30, 38, 48][l - 1], tx = w / 2 - 1, top = -h - th + 12;
      s += `<rect x="${tx - 5}" y="${top}" width="10" height="${th}" fill="${wand}"/><path d="M${tx + 5},${top + th}l5,-3v${-th}l-5,3z" fill="${seite}"/>`;
      s += `<path d="M${tx - 7},${top}L${tx + 1},${top - 10}L${tx + 10},${top - 3}L${tx + 7},${top}Z" fill="${dach}"/><rect x="${tx - 2}" y="${top + 5}" width="4" height="6" rx="2" fill="#3a2a1e"/>`;
      if (l >= 4) s += `<path d="M${tx - 2},${top + 16}a2,2.5 0 0 1 4,0v2h-4z" fill="${F.stroh}" stroke-width="1"/>`;
      if (l >= 5) s += `<path d="M${tx + 1},${top - 10}V${top - 22}" stroke-width="1.5"/><path d="M${tx + 1},${top - 22}L${tx + 12},${top - 18}L${tx + 1},${top - 14}Z" fill="${F.fahne}"/>`;
    }
    s += haus(0, 0, w, h, 20, wand, seite, dach, dachS, 10);
    if (ziegel) s += `<path d="M${-w / 2},${-h * .35}H${w / 2}M${-w / 2},${-h * .7}H${w / 2}" stroke-width=".6" opacity=".5"/>`;
    // Tor mit Bogen
    const dh = h - 3;
    s += `<path d="M-6,0v${-(dh - 6)}a6,6 0 0 1 12,0v${dh - 6}z" fill="#a83e2b"/><path d="M0,0v${-dh}" stroke-width="1"/>`;
    // Eimer am Tor, ab Stufe 2 eine Leiter, ab Stufe 4 ein Wasserfass
    const eimer = x => `<path d="M${x - 3.5},-6h7l-1.2,6h-4.6z" fill="#c2bdb3" stroke-width="1.2"/><path d="M${x - 2.5},-4.5h5" stroke="#5fb3e6" stroke-width="1.6"/>`;
    s += eimer(-w / 2 - 5) + (l >= 2 ? eimer(-w / 2 - 12) : '');
    if (l >= 4) s += `<rect x="${w / 2 + 6}" y="-9" width="8" height="9" rx="2" fill="${F.holz}"/><path d="M${w / 2 + 6},-6h8M${w / 2 + 6},-3h8" stroke-width=".8"/>`;
    return s;
  },
  kapelle(l) {
    let s = schatten(24);
    const stein = l >= 3, wand = stein ? F.stein : F.creme, seite = stein ? F.steinS : F.cremeS;
    const w = [18, 20, 24, 26, 30][l - 1], h = [14, 16, 18, 20, 24][l - 1];
    if (l >= 4) s += zaun(-w / 2 - 20, 14, w / 2 + 16, 18, 8) + `<path d="M${-w / 2 - 14},10v-6M${-w / 2 - 17},7h6" stroke-width="1.4"/>`;
    s += haus(0, 0, w, h, 22, wand, seite, l >= 5 ? F.schiefer : F.rot, l >= 5 ? F.schieferS : F.rotS, 12);
    s += tuer(0, 0, 7, 10, true) + `<circle cx="0" cy="${-h + 2}" r="3" fill="#8fc6ef"/>`;
    // Glockenturm
    const tx = -w / 2 + 3, th = [10, 16, 22, 28, 36][l - 1];
    s += `<rect x="${tx - 4}" y="${-h - th}" width="8" height="${th}" fill="${wand}"/><path d="M${tx - 6},${-h - th}L${tx},${-h - th - 12}L${tx + 6},${-h - th}Z" fill="${l >= 5 ? F.schiefer : F.rot}"/>`;
    s += `<path d="M${tx},${-h - th - 12}v-6M${tx - 2.5},${-h - th - 15.5}h5" stroke-width="1.4"/>`;
    if (l >= 2) s += `<path d="M${tx - 2},${-h - th + 6}a2,2.5 0 0 1 4,0v2h-4z" fill="${F.stroh}" stroke-width="1"/>`;
    if (l >= 3) s += `<path d="M${w / 2 + 4},14q4,-6 8,0" stroke="${F.blatt}" stroke-width="2" fill="none"/>`;
    if (l >= 5) s += fenster(-6, -6, 3) + fenster(6, -6, 3);
    return s;
  }
,
  // ---------- ab Marktflecken ----------
  buergerhaus(l) {
    const w = [30, 32, 34, 36, 40][l - 1], h = [30, 32, 34, 36, 42][l - 1], unten = [14, 14, 15, 16, 18][l - 1];
    let s = schatten(w);
    if (l >= 3) s += zaun(-w / 2 - 22, 14, -w / 2 - 2, 17, 4) + `<circle cx="${-w / 2 - 12}" cy="6" r="4" fill="${F.blatt2}" stroke-width="1"/>`;
    if (l >= 4) s += haus(w / 2 + 9, -2, 14, 14, 10, F.stein, F.steinS, F.schiefer, F.schieferS, 7);
    s += haus(0, 0, w, h, 20 + l, F.creme, F.cremeS, F.schiefer, F.schieferS, 14 + l);
    const L = -w / 2, R = w / 2;
    s += `<rect x="${L}" y="${-unten}" width="${w}" height="${unten}" fill="${F.stein}"/><path d="M${L},${-unten / 2}H${R}M${L + 8},${-unten}V${-unten / 2}M${R - 10},${-unten}V${-unten / 2}M${L + 14},${-unten / 2}V0M${R - 4},${-unten / 2}V0" stroke-width=".8"/>`;
    const m = -(unten + h) / 2;
    s += `<path d="M${L},${m}H${R}M${L},${-h}L${L + 7},${m}M${R},${-h}L${R - 7},${m}" stroke="${F.balken}" stroke-width="1.4" fill="none"/>`;
    s += `<rect x="-4" y="${-unten + 3}" width="8" height="${unten - 3}" rx="4" fill="${F.balken}"/>`;
    s += fenster(-w / 4, m + (h - unten) / 4 - 2, 5) + fenster(w / 4, m + (h - unten) / 4 - 2, 5);
    if (l >= 2) s += `<rect x="${w / 4 - 4}" y="${m + (h - unten) / 4 + 1}" width="8" height="2.5" fill="#e57a8a" stroke-width="1"/>`;
    if (l >= 5) s += fenster(-w / 4, m - 4, 4) + fenster(w / 4, m - 4, 4) + fahne(R - 4, -h - 6, 12);
    s += `<rect x="4" y="${-h - 24}" width="5" height="12" fill="${F.steinS}"/>` + (l >= 2 ? rauch(7, -h - 28) : '');
    return s;
  },
  hopfengarten(l) {
    const n = [4, 5, 6, 7, 8][l - 1], hoch = [30, 32, 34, 36, 38][l - 1];
    let s = `<ellipse cx="-10" cy="6" rx="${20 + n * 5}" ry="13" fill="${F.gras3}" stroke="none"/>`;
    for (let i = 0; i < n; i++) {
      const x = -14 - n * 5 + i * 11, y = 8 - i * 1.4;
      s += `<path d="M${x},${y}V${y - hoch}" stroke-width="1.6"/><path d="M${x},${y - hoch + 4}c4,4 -4,8 0,12c4,4 -4,8 0,12" stroke="${F.blatt}" stroke-width="3" fill="none"/>`;
      if (l >= 2) s += `<circle cx="${x + 3}" cy="${y - hoch + 12}" r="2.4" fill="#b6d36a" stroke-width="1"/><circle cx="${x - 3}" cy="${y - hoch + 22}" r="2.4" fill="#b6d36a" stroke-width="1"/>`;
    }
    s += `<path d="M${-16 - n * 5},${8 - hoch + 3}H${-14 - n * 5 + (n - 1) * 11 + 2}" stroke-width="1.2"/>`;
    s += haus(30, 4, 16, 11, 12, F.holz, F.holzS, F.gruen, F.gruenS, 8);
    if (l >= 3) s += `<g transform="translate(36,20)"><path d="M-6,0c0,-6 12,-6 12,0z" fill="#b6d36a"/><path d="M2,0c0,-5 9,-5 9,0z" fill="#b6d36a"/></g>`;
    if (l >= 4) s += haus(44, -8, 14, 16, 10, F.holz, F.holzS, F.holzS, F.balken, 8) + `<path d="M40,-20h8" stroke-width="1"/>`;
    if (l >= 5) s += `<g transform="translate(-44,22)"><rect x="-10" y="-8" width="20" height="7" fill="${F.holz}"/><circle cx="-6" cy="0" r="3.5" fill="${F.balken}"/><circle cx="6" cy="0" r="3.5" fill="${F.balken}"/><path d="M-8,-8c0,-5 16,-5 16,0" fill="#b6d36a"/></g>`;
    return s;
  },
  brauerei(l) {
    let s = schatten(30);
    const w = [30, 32, 34, 36, 40][l - 1], h = [18, 20, 22, 24, 28][l - 1];
    if (l >= 4) s += haus(-30, -4, 20, 16, 12, F.stein, F.steinS, F.rot, F.rotS, 9);
    s += haus(0, 0, w, h, 18, F.stein, F.steinS, F.rot, F.rotS, 12);
    s += `<rect x="-5" y="-11" width="10" height="11" fill="${F.balken}"/><rect x="${w / 2 - 10}" y="${-h - 24}" width="6" height="14" fill="#c07a3a"/>` + rauch(w / 2 - 7, -h - 28);
    s += `<path d="M${w / 2 + 1},-12h7M${w / 2 + 8},-12v6" stroke-width="1.4"/><path d="M${w / 2 + 4},-6h8l-1,7h-6z" fill="#e7c15a" stroke-width="1.2"/>`;
    const faesser = [1, 2, 3, 4, 5][l - 1];
    for (let i = 0; i < faesser; i++) s += `<g transform="translate(${-w / 2 - 10 + (i % 3) * 9},${14 - Math.floor(i / 3) * 9})"><ellipse cx="0" cy="-6" rx="5" ry="6" fill="${F.holz}"/><path d="M-5,-6H5M-4,-10H4M-4,-2H4" stroke-width=".8"/></g>`;
    if (l >= 2) s += fenster(-w / 4, -h + 6) + fenster(w / 4, -h + 6);
    if (l >= 3) s += `<g transform="translate(${w / 2 + 16},16)"><rect x="-10" y="-8" width="20" height="7" fill="${F.holz}"/><circle cx="-6" cy="0" r="3.5" fill="${F.balken}"/><circle cx="6" cy="0" r="3.5" fill="${F.balken}"/><ellipse cx="-3" cy="-11" rx="4" ry="4" fill="${F.holz}"/><ellipse cx="5" cy="-11" rx="4" ry="4" fill="${F.holz}"/></g>`;
    if (l >= 5) s += fahne(0, -h - 12, 12);
    return s;
  },
  imkerei(l) {
    let s = `<ellipse cx="-14" cy="8" rx="${24 + l * 4}" ry="12" fill="${F.gras3}" stroke="none"/>` + haus(20, 0, 18, 11, 12, F.holz, F.holzS, F.stroh, F.strohS, 8);
    const koerbe = [[-30, 10], [-16, 12], [-24, 0], [-38, 2], [-8, 4], [-44, 12], [-2, 14]].slice(0, [3, 4, 5, 6, 7][l - 1]);
    for (const [x, y] of koerbe) s += `<g transform="translate(${x},${y})"><path d="M-7,0c0,-12 14,-12 14,0z" fill="${F.stroh}"/><path d="M-6,-3h12M-5,-6h10" stroke="${F.strohS}" stroke-width="1"/><circle cx="0" cy="-1" r="1.5" fill="${F.st}"/></g>`;
    [[-8, -22], [-28, -18], [2, -16], [-40, -14], [-18, -26]].slice(0, l).forEach(([x, y]) => s += `<g stroke="none"><ellipse cx="${x}" cy="${y}" rx="2.6" ry="2" fill="#e7c15a"/><ellipse cx="${x - 1}" cy="${y - 2}" rx="2" ry="1.3" fill="#fff"/></g>`);
    [[-50, 18], [-20, 20], [34, 14], [12, 20], [-60, 8]].slice(0, 2 + l).forEach(([x, y], i) => s += `<circle cx="${x}" cy="${y}" r="2.5" fill="${['#e57a8a', '#ffe9a8', '#9b6bd4', '#fbf7ee', '#f08a3c'][i]}" stroke="none"/>`);
    if (l >= 3) s += `<g transform="translate(36,12)"><rect x="-5" y="-8" width="10" height="8" rx="2" fill="#e7c15a"/><path d="M-5,-4H5" stroke-width=".8"/></g>`;
    if (l >= 4) s += haus(38, -10, 14, 10, 10, F.creme, F.cremeS, F.rot, F.rotS, 7);
    if (l >= 5) s += `<g transform="translate(-54,-2)"><path d="M0,0V-16" stroke-width="1.5"/><circle cx="0" cy="-18" r="3" fill="#f2c9a0" stroke-width="1"/><path d="M-5,-20h10v-4h-10z" fill="#fbf7ee" stroke-width="1"/><path d="M-4,-14H4V-4H-4Z" fill="#fbf7ee" stroke-width="1"/></g>`;
    return s;
  },
  kerzenzieher(l) {
    let s = schatten(26);
    const w = [24, 26, 28, 30, 32][l - 1], h = [16, 17, 18, 20, 26][l - 1];
    if (l >= 4) s += haus(-28, -4, 16, 12, 10, F.creme, F.cremeS, F.schiefer, F.schieferS, 8);
    s += haus(0, 0, w, h, 16, F.creme, F.cremeS, F.schiefer, F.schieferS, 11);
    s += `<path d="M${-w / 2},${-h / 2}H${w / 2}M${-w / 2},${-h}L${-w / 2 + 8},${-h / 2}M${w / 2},${-h}L${w / 2 - 8},${-h / 2}" stroke="${F.balken}" stroke-width="1.4" fill="none"/><rect x="-4" y="-8" width="6" height="8" fill="${F.balken}"/>`;
    s += `<path d="M${w / 2 + 2},${-h + 2}H${w / 2 + 10}" stroke-width="1.4"/><rect x="${w / 2 + 6}" y="${-h + 4}" width="4" height="10" fill="#fbf7ee" stroke-width="1"/><ellipse cx="${w / 2 + 8}" cy="${-h + 1}" rx="1.5" ry="2.5" fill="#ffcf3f" stroke="none"/>`;
    const n = [3, 4, 5, 6, 8][l - 1];
    s += `<g transform="translate(${-w / 2 - 14},12)"><path d="M-12,0V-16M${-12 + n * 4 + 2},0V-16M-13,-16H${-12 + n * 4 + 3}" stroke-width="1.6"/>${Array.from({ length: n }, (_, i) => `<rect x="${-10 + i * 4}" y="-15" width="2.4" height="${8 + (i % 2) * 2}" fill="#fbf7ee" stroke-width=".8"/>`).join('')}</g>`;
    if (l >= 2) s += fenster(w / 4, -4);
    if (l >= 3) s += `<g transform="translate(${w / 2 + 8},14)"><rect x="-6" y="-8" width="12" height="8" fill="${F.holzH}"/><path d="M-6,-8L6,0M6,-8L-6,0" stroke-width=".8"/></g>`;
    if (l >= 5) s += `<rect x="4" y="${-h - 22}" width="5" height="12" fill="${F.steinS}"/>` + rauch(7, -h - 26) + fenster(-6, -h + 5) + fenster(6, -h + 5);
    return s;
  },
  markt(l) {
    const staende = [[-22, 0, '#d4553b'], [12, 6, '#5c6f8f'], [-4, -12, '#5fa83a'], [30, -6, '#e7c15a'], [-38, -10, '#9b6bd4']].slice(0, [2, 3, 3, 4, 5][l - 1]);
    let s = `<ellipse cx="-4" cy="2" rx="${40 + l * 4}" ry="${14 + l}" fill="${F.steinH}" stroke-width="1.4"/>`;
    staende.sort((a, b) => a[1] - b[1]).forEach(([x, y, c]) => {
      s += `<g transform="translate(${x},${y})"><rect x="-13" y="-10" width="26" height="10" fill="${F.holz}"/><path d="M-12,-10V-24M12,-10V-24" stroke-width="1.6"/><path d="M-16,-24H16L13,-16H-13Z" fill="${c}"/><path d="M-8,-24l-2,8M0,-24v8M8,-24l2,8" stroke="#fff" stroke-width="2.4"/><circle cx="-6" cy="-12" r="3" fill="#d9a45a" stroke-width="1"/><circle cx="1" cy="-12" r="3" fill="#e57a8a" stroke-width="1"/><circle cx="7" cy="-12" r="3" fill="#b6d36a" stroke-width="1"/></g>`;
    });
    s += `<g transform="translate(34,16)"><rect x="-5" y="-9" width="10" height="9" fill="${F.holzH}"/></g><g transform="translate(-40,16)"><rect x="-4" y="-10" width="8" height="10" rx="3" fill="${F.holz}"/></g>`;
    if (l >= 2) s += `<g transform="translate(-14,18)"><circle cy="-14" r="3" fill="#f2c9a0" stroke-width="1"/><path d="M-3,0V-10H3V0" fill="${F.rot}" stroke-width="1"/></g>`;
    if (l >= 4) s += `<g transform="translate(46,10)"><path d="M0,0V-34" stroke-width="2"/><path d="M0,-34L12,-30L0,-26Z" fill="${F.fahne}"/></g>`;
    if (l >= 5) s += `<g transform="translate(2,24)"><rect x="-6" y="-4" width="12" height="4" fill="${F.stein}"/><path d="M-4,-4V-12H4V-4" fill="${F.steinH}"/><ellipse cx="0" cy="-12" rx="5" ry="2" fill="${F.wasser}"/></g>`;
    return s;
  },
  taverne(l) {
    let s = schatten(30);
    const w = [30, 32, 34, 36, 40][l - 1], h = [24, 26, 28, 30, 36][l - 1];
    if (l >= 4) s += haus(w / 2 + 10, -2, 16, 14, 10, F.holz, F.holzS, F.stroh, F.strohS, 8);
    s += haus(0, 0, w, h, 20, F.creme, F.cremeS, F.rot, F.rotS, 14);
    const L = -w / 2, R = w / 2;
    s += `<path d="M${L},${-h / 2}H${R}M${L},${-h}L${L + 9},${-h / 2}M${R},${-h}L${R - 9},${-h / 2}M${L},0L${L + 7},${-h / 2}M${R},0L${R - 7},${-h / 2}" stroke="${F.balken}" stroke-width="1.5" fill="none"/>`;
    s += `<rect x="-4" y="-10" width="8" height="10" rx="4" fill="${F.balken}"/>` + fenster(-w / 4, -h + 6, 5) + fenster(w / 4, -h + 6, 5);
    s += `<path d="M${R + 2},${-h + 4}H${R + 12}M${R + 9},${-h + 4}v3" stroke-width="1.4"/><rect x="${R + 4}" y="${-h + 7}" width="10" height="9" rx="2" fill="${F.holzH}" stroke-width="1.2"/><path d="M${R + 6},${-h + 9}h4v5h-4zM${R + 10},${-h + 10}h2v3h-2" fill="#e7c15a" stroke-width=".8"/>`;
    s += `<g transform="translate(${L - 14},12)"><rect x="-10" y="-5" width="20" height="3" fill="${F.holz}"/><path d="M-8,-2v4M8,-2v4" stroke-width="1.4"/></g>`;
    if (l >= 2) s += `<g transform="translate(${R + 6},14)"><rect x="-5" y="-10" width="10" height="10" rx="3" fill="${F.holz}"/><path d="M-5,-6H5" stroke-width="1"/></g>`;
    if (l >= 3) s += `<g transform="translate(${L - 14},24)"><rect x="-10" y="-5" width="20" height="3" fill="${F.holz}"/><path d="M-8,-2v4M8,-2v4" stroke-width="1.4"/></g>` + `<rect x="4" y="${-h - 22}" width="5" height="12" fill="${F.steinS}"/>` + rauch(7, -h - 26);
    if (l >= 5) s += `<path d="M${L - 24},-2Q${L - 4},-16 ${L + 4},-2" fill="none" stroke-width="1"/>${[[-26, -6, '#d4553b'], [-18, -10, '#ffcf3f'], [-10, -9, '#5c6f8f']].map(([x, y, c]) => `<path d="M${L + x + 4},${y}l3,6h-6z" fill="${c}" stroke-width=".8"/>`).join('')}`;
    return s;
  }
,
  // ---------- ab Stadt ----------
  koehlerei(l) {
    let s = schatten(30);
    const meiler = [[-14, 4, 1], [-34, 12, .8], [6, 14, .8]].slice(0, [1, 1, 2, 2, 3][l - 1]);
    s += haus(26, -2, 16, 11, 12, F.holz, F.holzS, F.stroh, F.strohS, 8);
    for (const [x, y, k0] of meiler) {
      const k = k0 * (0.8 + l * 0.08);
      s += `<g transform="translate(${x},${y}) scale(${k.toFixed(2)})"><path d="M-18,0Q0,-30 18,0Z" fill="#6b4c36"/><path d="M-12,-6Q0,-20 12,-6" stroke="#4a3426" stroke-width="1" fill="none"/><path d="M0,-15v-4" stroke-width="2"/></g>` + rauch(x + 1, y - 20 * k);
    }
    s += `<g transform="translate(-38,-6)">${stapel(0, 0, Math.min(6, 2 + l))}</g>`;
    if (l >= 3) s += `<g transform="translate(14,22)"><path d="M-8,-8h16l-2,7h-12z" fill="${F.holz}"/><circle cx="-5" cy="0" r="2" fill="#555" stroke-width="1"/><circle cx="5" cy="0" r="2" fill="#555" stroke-width="1"/><circle cx="-3" cy="-10" r="3" fill="#3a3a3a" stroke-width="1"/><circle cx="3" cy="-10" r="3" fill="#3a3a3a" stroke-width="1"/></g>`;
    if (l >= 4) s += haus(40, 10, 14, 10, 10, F.holz, F.holzS, F.holzS, F.balken, 7);
    if (l >= 5) s += fahne(26, -24, 10);
    return s;
  },
  erzmine(l) {
    const erz = '#9a5a3a';
    let s = `<path d="M-34,8L-26,-18L-8,-30L14,-26L30,-8L34,8Z" fill="#b9b08f"/><path d="M-26,-18L-8,-30L14,-26" fill="none" stroke-width="1.2"/>`;
    s += `<path d="M-10,8V-8Q-2,-17 6,-8V8Z" fill="#3a2a1e"/><path d="M-12,8V-9H8V8M-13,-10H9" fill="none" stroke="${F.balken}" stroke-width="3"/>`;
    [[-22, -6], [18, -14], [-14, -20], [24, 0]].slice(0, 1 + l % 5).forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="2" fill="${erz}" stroke="none"/>`);
    if (l >= 2) s += `<path d="M-2,8l28,8" stroke-width="1.2" stroke-dasharray="3 2"/><g transform="translate(26,18)"><path d="M-7,-7h14l-2,6h-10z" fill="${F.holz}"/><circle cx="-4" cy="0" r="2" fill="#555" stroke-width="1"/><circle cx="4" cy="0" r="2" fill="#555" stroke-width="1"/><circle cx="-2" cy="-9" r="2.6" fill="${erz}" stroke-width="1"/><circle cx="3" cy="-9" r="2.6" fill="${erz}" stroke-width="1"/></g>`;
    if (l >= 3) s += `<g transform="translate(-30,16)"><circle cx="0" cy="-3" r="4" fill="${erz}" stroke-width="1"/><circle cx="6" cy="-2" r="3.5" fill="${erz}" stroke-width="1"/><circle cx="3" cy="-8" r="3" fill="${erz}" stroke-width="1"/></g>`;
    if (l >= 4) s += `<g transform="translate(14,-26)"><path d="M-8,0L-3,-24M8,0L3,-24M-6,-8H6M-4,-16H4" stroke="${F.balken}" stroke-width="2" fill="none"/><circle cx="0" cy="-26" r="5" fill="none" stroke="${F.balken}" stroke-width="2"/><path d="M0,-26V0" stroke-width="1"/></g>`;
    if (l >= 5) s += haus(-24, 22, 18, 12, 12, F.stein, F.steinS, F.schiefer, F.schieferS, 8) + fahne(-24, 2, 10);
    return s;
  },
  schmelze(l) {
    let s = schatten(30);
    const th = [30, 34, 38, 42, 48][l - 1];
    if (l >= 4) s += `<path d="M24,0V${-th + 8}L29,${-th + 5}L35,${-th + 8}V0Z" fill="${F.stein}"/><path d="M26,0v-5a3,3 0 0 1 6,0v5z" fill="#ff8a2a"/>` + rauch(30, -th + 2);
    s += haus(-10, 0, 26 + l, 18, 16, F.stein, F.steinS, F.rot, F.rotS, 10);
    s += `<path d="M8,0V${-th}L14,${-th - 4}L22,${-th}V0Z" fill="${F.stein}"/><path d="M8,-10H22M8,-20H22M15,0V-10M11,-10V-20M18,-10V-20" stroke-width=".8"/><path d="M11,0v-6a4,4 0 0 1 8,0v6z" fill="#ff8a2a"/><rect x="12" y="${-th - 12}" width="5" height="9" fill="${F.steinS}"/>` + rauch(14, -th - 16);
    s += `<rect x="-15" y="-10" width="8" height="10" fill="${F.balken}"/>`;
    const barren = [1, 2, 3, 4, 6][l - 1];
    for (let i = 0; i < barren; i++) s += `<rect x="${-36 + (i % 3) * 8}" y="${14 - Math.floor(i / 3) * 5}" width="9" height="4" fill="#8b8f99" stroke-width="1"/>`;
    if (l >= 3) s += `<g transform="translate(-36,-2)"><path d="M-6,0h12v-6l-6,-4l-6,4z" fill="${F.holz}"/></g>`;
    if (l >= 5) s += fahne(-10, -32, 12);
    return s;
  },
  werkzeugschmied(l) {
    let s = schatten(28);
    const w = [28, 30, 32, 34, 38][l - 1], h = [18, 19, 20, 22, 28][l - 1];
    if (l >= 4) s += haus(-w / 2 - 12, -4, 16, 12, 10, F.holz, F.holzS, F.schiefer, F.schieferS, 7);
    s += haus(0, 0, w, h, 18, F.creme, F.cremeS, F.schiefer, F.schieferS, 12);
    s += `<path d="M${-w / 2},${-h / 2}H${w / 2}" stroke="${F.balken}" stroke-width="1.4"/><rect x="${-w / 2 + 2}" y="-12" width="10" height="12" fill="${F.balken}"/><rect x="${-w / 2 + 4}" y="-8" width="6" height="4" fill="#ff8a2a" stroke="none"/>` + fenster(w / 4, -h + 6, 5);
    s += `<path d="M${w / 2 + 2},${-h + 2}h8M${w / 2 + 8},${-h + 2}v3" stroke-width="1.2"/><g transform="translate(${w / 2 + 8},${-h + 10})"><circle r="5" fill="${F.holzH}" stroke-width="1"/><path d="M-3,3L2,-2M0,-4l4,4" stroke-width="1.4"/></g>`;
    s += `<g transform="translate(${-w / 2 - 10},14)"><path d="M-7,-8h14l-3,3h-8zM-2,-5h4v5h-4z" fill="#6c6f78" stroke-width="1"/></g>`;
    if (l >= 2) s += `<rect x="4" y="${-h - 20}" width="5" height="11" fill="${F.steinS}"/>` + rauch(7, -h - 24);
    if (l >= 3) s += `<g transform="translate(${w / 2 + 12},14)"><rect x="-8" y="-6" width="16" height="6" fill="${F.holz}"/><path d="M-5,-6V-14M0,-6V-12M5,-6V-15" stroke-width="1.4"/></g>`;
    if (l >= 5) s += fenster(-w / 4 + 4, -h + 6, 5) + fahne(w / 2 - 2, -h - 8, 10);
    return s;
  },
  waffenschmied(l) {
    let s = schatten(28);
    const w = [28, 30, 32, 34, 38][l - 1], h = [18, 19, 20, 22, 28][l - 1];
    if (l >= 4) s += haus(w / 2 + 12, -4, 16, 12, 10, F.stein, F.steinS, F.rot, F.rotS, 7);
    s += haus(0, 0, w, h, 18, F.stein, F.steinS, F.rot, F.rotS, 12);
    s += `<rect x="-4" y="-11" width="8" height="11" fill="${F.balken}"/>` + fenster(-w / 4, -h + 6, 5);
    s += `<g transform="translate(${w / 2 - 2},${-h + 6})"><path d="M-6,-6h12v6q0,6 -6,8q-6,-2 -6,-8z" fill="${F.fahne}" stroke-width="1.2"/><path d="M0,-6v14" stroke="#fff" stroke-width="1.6"/></g>`;
    const n = [2, 3, 4, 5, 6][l - 1];
    s += `<g transform="translate(${-w / 2 - 12},14)"><path d="M-10,0V-16M${-10 + n * 4},0V-16M-11,-14H${-9 + n * 4}" stroke-width="1.4"/>${Array.from({ length: n }, (_, i) => `<path d="M${-8 + i * 4},-1V-15" stroke-width="1.2"/><path d="M${-8 + i * 4},-15l-1.5,-3h3z" fill="#c2bdb3" stroke-width=".8"/>`).join('')}</g>`;
    if (l >= 2) s += `<rect x="${-w / 4}" y="${-h - 20}" width="5" height="11" fill="${F.steinS}"/>` + rauch(-w / 4 + 3, -h - 24);
    if (l >= 3) s += `<g transform="translate(${w / 2 + 6},16)"><circle r="6" fill="#8b8f99" stroke-width="1.2"/><circle r="2" fill="${F.st}" stroke="none"/></g>`;
    if (l >= 5) s += fahne(0, -h - 12, 12);
    return s;
  },
  kaserne(l) {
    const len = [40, 48, 56, 62, 70][l - 1], stein = l >= 3, L = -len / 2, R = len / 2;
    let s = schatten(len * .7);
    s += `<rect x="${L}" y="-16" width="${len}" height="16" fill="${stein ? F.stein : F.holz}"/><path d="M${R},0l12,-8v-16l-12,8z" fill="${stein ? F.steinS : F.holzS}"/><path d="M${L - 2},-15L${L + 10},-25H${R + 12}L${R},-15Z" fill="${F.schiefer}"/>`;
    for (let x = L + 6; x < R - 6; x += 12) s += `<rect x="${x}" y="-12" width="5" height="5" fill="${F.fenster}"/>`;
    s += `<rect x="-4" y="-10" width="8" height="10" fill="${F.balken}"/>` + fahne(L + 4, -25, 16);
    s += `<path d="M${L},12H${R}" stroke="${F.weg}" stroke-width="6" stroke-linecap="round"/>`;
    const mann = (x, y) => `<g transform="translate(${x},${y})"><path d="M-3,0L-3,-8Q0,-11 3,-8L3,0Z" fill="#5c6f8f" stroke-width="1"/><circle cx="0" cy="-12" r="3" fill="#f3d2a8" stroke-width="1"/><path d="M5,1V-18" stroke-width="1.2"/><path d="M5,-18l-2,4h4z" fill="#c2bdb3" stroke-width=".8"/></g>`;
    const leute = [[L - 8, 14], [R + 10, 16], [L + 12, 16], [R - 12, 18]].slice(0, [1, 2, 2, 3, 4][l - 1]);
    for (const [x, y] of leute) s += mann(x, y);
    if (l >= 4) s += `<g transform="translate(${R + 16},-4)"><rect x="-6" y="-30" width="12" height="30" fill="${F.stein}"/><path d="M-7,-30v-5h4v3h3v-3h3v3h4v-3h-1v5z" fill="${F.stein}"/></g>`;
    if (l >= 5) s += fahne(R + 16, -38, 12) + fahne(0, -25, 14);
    return s;
  },
  kirche(l) {
    const len = [30, 34, 38, 42, 48][l - 1], th = [40, 46, 52, 58, 66][l - 1];
    let s = schatten(34);
    if (l >= 4) s += haus(len / 2 + 14, -2, 14, 14, 12, F.stein, F.steinS, F.schiefer, F.schieferS, 8);
    s += haus(6, 0, len, 22, 26, F.stein, F.steinS, F.schiefer, F.schieferS, 14);
    s += `<path d="M-20,0V${-th}H-6V0Z" fill="${F.stein}"/><path d="M-6,0l8,-5v${-th}l-8,5z" fill="${F.steinS}"/><path d="M-22,${-th}L-13,${-th - 24}L-4,${-th}Z" fill="${F.schiefer}"/><path d="M-4,${-th}L-13,${-th - 24}L2,${-th - 5}Z" fill="${F.schieferS}"/>`;
    s += `<path d="M-13,${-th - 24}v-7M-16,${-th - 28}h6" stroke-width="1.4"/><path d="M-15,${-th + 10}a2,3 0 0 1 4,0v5h-4z" fill="${F.stroh}" stroke-width="1"/><path d="M-16,0v-8a3,3 0 0 1 6,0v8z" fill="${F.balken}"/>`;
    s += `<path d="M14,-6v-6a2,2 0 0 1 4,0v6z" fill="#8fc6ef" stroke-width="1"/>`;
    if (l >= 2) s += `<path d="M${len / 2},-6v-6a2,2 0 0 1 4,0v6z" fill="#8fc6ef" stroke-width="1"/>`;
    if (l >= 3) s += `<circle cx="6" cy="-14" r="4" fill="#8fc6ef"/><path d="M2,-14h8M6,-18v8" stroke-width=".8"/>`;
    if (l >= 5) s += `<g transform="translate(-30,14)">${zaun(0, 0, 60 + len, 4, 10)}</g>` + `<path d="M${len / 2 + 6},-22v-10M${len / 2 + 3},-28h6" stroke-width="1.4"/>`;
    return s;
  },
  heiler(l) {
    let s = schatten(26);
    const w = [24, 26, 28, 30, 32][l - 1], h = [16, 17, 18, 20, 26][l - 1];
    if (l >= 4) s += haus(w / 2 + 14, -2, 14, 11, 10, F.creme, F.cremeS, F.gruen, F.gruenS, 7);
    s += haus(6, 0, w, h, 16, F.creme, F.cremeS, F.gruen, F.gruenS, 11);
    s += `<rect x="2" y="-10" width="7" height="10" rx="3" fill="${F.balken}"/>` + fenster(-2, -h + 5, 4);
    s += `<path d="M${w / 2 + 8},${-h + 2}h7M${w / 2 + 13},${-h + 2}v3" stroke-width="1.2"/><g transform="translate(${w / 2 + 13},${-h + 9})"><path d="M-4,-2h8l-1,6h-6z" fill="${F.holzH}" stroke-width="1"/><path d="M2,-2l4,-5" stroke-width="1.4"/></g>`;
    const beete = [1, 1, 2, 2, 3][l - 1], farben = ['#9b6bd4', '#ffe9a8', '#e57a8a', '#fbf7ee'];
    for (let b = 0; b < beete; b++) s += `<g transform="translate(${-24 - b * 6},${10 + b * 8})"><rect x="-12" y="-3" width="24" height="7" rx="2" fill="#8b6a45"/>${[-8, -3, 2, 7].map((x, i) => `<path d="M${x},-2v-6" stroke="${F.blatt}" stroke-width="2"/><circle cx="${x}" cy="-9" r="2" fill="${farben[(i + b) % 4]}" stroke="none"/>`).join('')}</g>`;
    if (l >= 3) s += `<rect x="${6 - 3}" y="${-h - 20}" width="5" height="11" fill="${F.steinS}"/>` + rauch(6, -h - 24);
    if (l >= 5) s += fenster(10, -h + 5, 4) + zaun(-44, 34, -6, 30, 6);
    return s;
  },
  steinhaus(l) {
    const w = [34, 36, 38, 40, 44][l - 1], h = [36, 38, 40, 42, 50][l - 1], L = -w / 2, R = w / 2;
    let s = schatten(w);
    if (l >= 3) s += zaun(L - 22, 14, L - 2, 17, 4) + `<circle cx="${L - 12}" cy="6" r="4" fill="${F.blatt2}" stroke-width="1"/>`;
    if (l >= 4) s += haus(R + 9, -2, 14, 16, 10, F.stein, F.steinS, F.rot, F.rotS, 7);
    s += haus(0, 0, w, h, 22 + l, F.stein, F.steinS, F.rot, F.rotS, 15 + l);
    s += `<path d="M${L},-12H${R}M${L},-24H${R}M-6,-12V0M8,-12V0M-12,-24V-12M2,-24V-12M12,-24V-12" stroke-width=".7" opacity=".7"/>`;
    s += `<path d="M${L + 2},0v-8a5,5 0 0 1 10,0v8z" fill="${F.holzH}"/><path d="M${L + 3},-6h8" stroke-width="1"/><rect x="3" y="-11" width="7" height="11" rx="3.5" fill="${F.balken}"/>`;
    if (l >= 2) s += `<path d="M${L},-14H${L + 14}L${L + 12},-10H${L + 2}Z" fill="#5fa83a"/><path d="M${L + 4},-14l-1,4M${L + 8},-14v4M${L + 12},-14l-1,4" stroke="#fff" stroke-width="1.4"/>`;
    [-w / 4, w / 4].forEach(x => s += `<rect x="${x - 3}" y="-22" width="6" height="7" fill="${F.fenster}"/><path d="M${x - 4},-15h8" stroke-width="1.2"/>`);
    s += `<rect x="-3" y="${-h + 2}" width="6" height="6" fill="${F.fenster}"/>`;
    if (l >= 5) s += `<path d="M${L},-36H${R}" stroke-width=".7" opacity=".7"/>` + [-w / 4, w / 4].map(x => `<rect x="${x - 3}" y="-34" width="6" height="6" fill="${F.fenster}"/>`).join('') + fahne(R - 4, -h - 8, 12);
    s += `<rect x="6" y="${-h - 26}" width="5" height="12" fill="${F.steinS}"/>` + (l >= 2 ? rauch(9, -h - 30) : '');
    return s;
  },
  // Stadttor (Mitte der Stadtmauer)
  stadtmauer(l) {
    let s = schatten(30);
    if (l <= 2) {
      s += `<path d="M-30,0V-18M30,0V-18" stroke-width="1"/>` + [-30, -24, -18, 18, 24, 30].map(x => `<path d="M${x - 3},0V-16L${x},-20L${x + 3},-16V0Z" fill="${F.holz}" stroke-width="1"/>`).join('');
      s += `<rect x="-14" y="-18" width="28" height="18" fill="${F.holzS}"/><path d="M-14,-9H14M-7,-18V0M0,-18V0M7,-18V0" stroke-width="1"/>`;
      if (l === 2) s += haus(0, -18, 34, 10, 10, F.holz, F.holzS, F.stroh, F.strohS, 8) + `<rect x="-14" y="-18" width="28" height="3" fill="${F.holz}" stroke="none"/>`;
      return s;
    }
    const turm = x => `<rect x="${x - 9}" y="-40" width="18" height="40" fill="${F.stein}"/><path d="M${x + 9},0l6,-4v-40l-6,4z" fill="${F.steinS}"/><path d="M${x - 10},-40v-6h4v3h4v-3h4v3h4v-3h4v6z" fill="${F.stein}"/><rect x="${x - 2}" y="-30" width="4" height="7" fill="#3a2a1e"/>`;
    if (l >= 4) s += turm(-22);
    s += `<rect x="-14" y="-28" width="28" height="28" fill="${F.stein}"/><path d="M14,0l6,-4v-28l-6,4z" fill="${F.steinS}"/><path d="M-15,-28v-5h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v5z" fill="${F.stein}"/>`;
    s += `<path d="M-8,0v-12a8,8 0 0 1 16,0v12z" fill="${F.balken}"/><path d="M-8,-6H8M-4,0V-17M0,0V-19M4,0V-17" stroke-width=".8"/>`;
    if (l >= 4) s += turm(22);
    if (l >= 5) s += fahne(-22, -46, 12) + fahne(22, -46, 12);
    if (l >= 6) s += `<path d="M-14,-33L0,-44L14,-33Z" fill="${F.rot}"/>` + fahne(0, -44, 12);
    return s;
  },
  // ---------- ab Residenzstadt ----------
  patrizierhaus(l) {
    const w = [38, 40, 44, 46, 50][l - 1], u = [26, 28, 30, 32, 34][l - 1], o = [16, 18, 20, 22, 24][l - 1], L = -w / 2, R = w / 2;
    let s = schatten(w);
    if (l >= 3) s += zaun(L - 26, 13, L - 2, 16, 5) + `<circle cx="${L - 18}" cy="5" r="5" fill="${F.blatt2}" stroke-width="1"/><circle cx="${L - 8}" cy="7" r="4" fill="${F.blatt}" stroke-width="1"/><circle cx="${L - 13}" cy="9" r="2.5" fill="#e57a8a" stroke-width="1"/>`;
    s += haus(0, 0, w, u, 24, F.stein, F.steinS, F.rot, F.rotS, 2);
    s += haus(0, -u, w, o, 24, F.creme, F.cremeS, F.rot, F.rotS, 14 + l);
    s += `<path d="M${L},${-u}H${R}" stroke-width="2"/><path d="M${L},${-u - o / 2}H${R}M${-w / 4},${-u - o}V${-u}M${w / 4},${-u - o}V${-u}M${L},${-u}L${-w / 4},${-u - o / 2}M${w / 4},${-u - o / 2}L${R},${-u}" stroke="${F.balken}" stroke-width="1.6"/>`;
    [-w / 3, -w / 9, w / 9].forEach(x => s += `<rect x="${x - 2.5}" y="${-u + 6}" width="5" height="7" rx="2.5" fill="${F.fenster}"/>`);
    s += `<rect x="${R - 12}" y="-12" width="8" height="12" rx="4" fill="${F.balken}"/><path d="M${R - 14},-12h12" stroke-width="1.4"/>`;
    if (l >= 2) s += `<rect x="${-6}" y="${-u - o + 2}" width="12" height="${o - 4}" fill="${F.creme}"/><path d="M-6,${-u + 2}l2,4h8l2,-4" fill="${F.cremeS}"/><rect x="-3.5" y="${-u - o + 5}" width="7" height="${o - 10}" fill="#8ccdf0"/>`;
    if (l >= 4) s += `<path d="M${L - 3},${-u}h${w + 6}" stroke="${F.balken}" stroke-width="2.5"/>` + [L + 4, R - 4].map(x => `<circle cx="${x}" cy="${-u + 4}" r="2.5" fill="#e57a8a" stroke-width=".8"/>`).join('');
    s += `<rect x="${w / 6}" y="${-u - o - 22 - l}" width="5" height="11" fill="${F.steinS}"/>` + rauch(w / 6 + 3, -u - o - 26 - l);
    if (l >= 5) s += fahne(L + 4, -u - o - 4, 12);
    return s;
  },
  kontor(l) {
    const w = [30, 32, 34, 36, 38][l - 1], h = [22, 24, 26, 28, 30][l - 1];
    let s = schatten(w + 10);
    if (l >= 3) s += haus(-w / 2 - 10, -1, 18, 16, 12, F.holz, F.holzS, F.stroh, F.strohS, 8) + `<rect x="${-w / 2 - 14}" y="-11" width="7" height="10" fill="${F.balken}"/>`;
    s += haus(0, 0, w, h, 20, F.creme, F.cremeS, l >= 4 ? F.schiefer : F.rot, l >= 4 ? F.schieferS : F.rotS, 13);
    s += `<path d="M${-w / 2},${-h / 2}H${w / 2}M${-w / 4},${-h}V0M${w / 4},${-h}V0" stroke="${F.balken}" stroke-width="1.6"/><rect x="-4" y="-11" width="8" height="11" fill="${F.balken}"/>`;
    s += `<rect x="${-w / 2 + 2}" y="${-h + 4}" width="5" height="5" fill="${F.fenster}"/><rect x="${w / 2 - 7}" y="${-h + 4}" width="5" height="5" fill="${F.fenster}"/>`;
    s += `<path d="M${w / 2 + 2},${-h - 8}h14v${h + 12}" fill="none" stroke="${F.balken}" stroke-width="2.2"/><path d="M${w / 2 + 14},${-h - 8}v12" stroke-width="1"/><rect x="${w / 2 + 10}" y="${-h + 4}" width="8" height="6" fill="${F.holzH}"/>`;
    const fass = (x, y) => `<rect x="${x - 4}" y="${y - 10}" width="8" height="10" rx="3" fill="#8e3b52"/><path d="M${x - 4},${y - 7}h8M${x - 4},${y - 3}h8" stroke-width="1"/>`;
    s += fass(-w / 2 - 4, 6);
    if (l >= 2) s += fass(w / 2 + 6, 8) + `<path d="M${w / 2 + 12},8v-8h9v8z" fill="#f4f1ea"/><path d="M${w / 2 + 12},3h9" stroke-width="1"/>`;
    if (l >= 4) s += fass(-w / 2 + 4, 10);
    if (l >= 5) s += fahne(0, -h - 13, 12, '#3b6fb6') + `<g transform="translate(${-w / 2 - 24},10)"><rect x="-8" y="-8" width="16" height="6" fill="${F.holz}"/>${fass(-3, -8)}<circle cx="-5" cy="-1" r="2.5" fill="${F.balken}"/><circle cx="5" cy="-1" r="2.5" fill="${F.balken}"/></g>`;
    return s;
  },
  badehaus(l) {
    const w = [30, 32, 36, 38, 42][l - 1], h = [18, 20, 22, 24, 26][l - 1];
    let s = schatten(w + 8);
    if (l >= 2) s += `<ellipse cx="${-w / 2 - 10}" cy="6" rx="12" ry="5" fill="${F.stein}"/><ellipse cx="${-w / 2 - 10}" cy="5" rx="9" ry="3.2" fill="${F.wasser}" stroke-width="1"/>`;
    if (l >= 3) s += haus(w / 2 + 8, -1, 14, 14, 10, F.stein, F.steinS, F.rot, F.rotS, 7);
    s += haus(0, 0, w, h, 20, F.steinH, F.stein, F.rot, F.rotS, 12);
    if (l >= 4) s += `<path d="M${-w / 3},${-h - 4}a${w / 3},${w / 3.2} 0 0 1 ${w / 1.5},0z" fill="#5fae8c"/><path d="M0,${-h - 4 - w / 3.2}v-6" stroke-width="1.4"/><circle cx="0" cy="${-h - 11 - w / 3.2}" r="2" fill="#ffcf3f" stroke-width="1"/>`;
    s += `<path d="M-6,0v-9a6,6 0 0 1 12,0v9z" fill="${F.balken}"/>` + [-w / 3, w / 3].map(x => `<rect x="${x - 3}" y="${-h + 5}" width="6" height="7" rx="3" fill="#8ccdf0"/>`).join('');
    if (l >= 5) s += [-w / 2 + 3, w / 2 - 3].map(x => `<rect x="${x - 2}" y="${-h}" width="4" height="${h}" fill="#fff"/>`).join('') + fahne(-w / 2 + 3, -h - 4, 12);
    s += rauch(w / 4, -h - 10) + (l >= 3 ? rauch(-w / 4, -h - 8) : '');
    return s;
  },
  // Burg auf dem Hügel: 6 Abschnitte
  burg(l) {
    const zinnen = (x1, x2, y) => { let z = `<path d="M${x1},${y}`; for (let x = x1; x < x2 - 1; x += 6) z += `v-4h3v4h3`; return z + `V${y}z" fill="${F.stein}"/>`; };
    const turm = (x, y, w, h, dach, fl) => {
      let z = `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="${F.stein}"/><path d="M${x + w / 2},${y}l${w * .35},-${w * .25}v-${h}l-${w * .35},${w * .25}z" fill="${F.steinS}"/>`;
      z += `<rect x="${x - 2}" y="${y - h * .7}" width="4" height="7" rx="2" fill="#3a2a1e"/><rect x="${x - 2}" y="${y - h * .4}" width="4" height="6" rx="2" fill="#3a2a1e"/>`;
      if (dach) z += `<path d="M${x - w / 2 - 2},${y - h}L${x + w * .17},${y - h - w * 1.1}L${x + w / 2 + w * .35 + 1},${y - h - w * .25}L${x + w / 2 + 2},${y - h}Z" fill="${F.schiefer}"/>` + (fl ? fahne(x + w * .17, y - h - w * 1.1, 14, '#3b6fb6') : '');
      else z += zinnen(x - w / 2 - 1, x + w / 2 + 1, y - h) + (fl ? fahne(x, y - h - 4, 14) : '');
      return z;
    };
    const mauer = (x1, x2, y, h) => `<rect x="${x1}" y="${y - h}" width="${x2 - x1}" height="${h}" fill="${F.stein}"/><path d="M${x1},${y - h / 2}H${x2}" stroke-width=".6" opacity=".6"/>` + zinnen(x1, x2, y - h);
    let s = `<ellipse cx="6" cy="3" rx="70" ry="16" fill="#00000022" stroke="none"/>`;
    if (l >= 2) s += mauer(-58, 58, -26, 18);
    s += turm(-22, -20, 22, l >= 6 ? 78 : 70, l >= 6, l >= 6);
    if (l >= 4) { s += haus(24, -22, 40, 26, 18, F.creme, F.cremeS, F.rot, F.rotS, 16) + [12, 24, 36].map(x => `<rect x="${x - 3}" y="-38" width="6" height="8" rx="3" fill="${F.fenster}"/>`).join(''); if (l >= 6) s += `<circle cx="24" cy="-50" r="4" fill="#8ccdf0"/>` + fahne(30, -58, 12, '#3b6fb6'); }
    if (l >= 2) s += mauer(-62, -14, 0, 16) + mauer(14, 62, 0, 16) + `<path d="M62,0l12,-9v-16l-12,9z" fill="${F.steinS}"/>`;
    if (l >= 5) s += turm(-64, 2, 16, 34, l >= 6, true) + turm(66, 2, 16, 34, l >= 6, true);
    if (l >= 3) s += `<rect x="-14" y="-30" width="28" height="30" fill="${F.stein}"/>` + zinnen(-15, 15, -30) + `<path d="M-8,0v-13a8,8 0 0 1 16,0v13z" fill="${F.balken}"/><path d="M-8,-6H8M-4,0V-18M0,0V-20M4,0V-18" stroke-width=".8"/>` + (l >= 6 ? fahne(0, -34, 12, '#3b6fb6') : '');
    else if (l >= 2) s += `<path d="M-14,0v-12h28v12" fill="none" stroke-width="1"/>`;
    return `<g transform="scale(.78)">${s}</g>`;
  },
  // ---------- Großbauten (ab König), je 5 Abschnitte. stil: 'stein' (grau/Schiefer) oder 'sand' (Sandstein/Ziegel) ----------
  kathedrale(l, stil = GROSS_STIL.wahl) {
    const P = GROSS_STIL[stil], S = [];
    const geruestAn = l < 5;
    let s = `<ellipse cx="8" cy="4" rx="92" ry="22" fill="#00000022" stroke="none"/>`;
    // Fundament: Grundriss als Steinkante
    s += `<path d="M-70,6L58,6L86,-12L-42,-12Z" fill="${P.boden}"/>`;
    if (l === 1) {
      s += `<path d="M-60,4h110v-8h-110z" fill="${P.wand}"/><path d="M50,4l26,-16v-8l-26,16z" fill="${P.seite}"/><path d="M-60,-4h110l26,-16h-110z" fill="${P.wandH}"/>` +
        `<rect x="-20" y="-24" width="22" height="20" fill="${P.wand}"/><path d="M-20,-24h22" stroke-width="1"/>` + kiste(30, 2, 9) + kiste(40, 0, 7) + stapel(-70, 8, 3);
      return s + bauGeruest(-10, -4, 60, 30);
    }
    // Schiff (Langhaus) mit Dach
    const h = l >= 3 ? 44 : 30;
    s += haus(8, 0, 100, h, 40, P.wand, P.seite, P.dach, P.dachS, 18);
    // Strebepfeiler an der Seite
    if (l >= 3) for (let i = 0; i < 4; i++) { const x = 60 + i * 7, y = -4 - i * 4.5; s += `<path d="M${x},${y}l4,-2v-${h - 10}l-4,2z" fill="${P.wand}"/>`; }
    // Spitzbogenfenster an der Front
    for (const x of [-26, -4, 20, 42]) s += `<path d="M${x - 4},-8v-${h - 22}a4,5 0 0 1 8,0v${h - 22}z" fill="${P.glas}"/>`;
    // Türme an der Frontseite links
    if (l >= 4) {
      for (const [x, th] of [[-52, 92], [-30, 84]]) {
        s += `<rect x="${x - 11}" y="${-th}" width="22" height="${th}" fill="${P.wand}"/><path d="M${x + 11},0l8,-5v-${th}l-8,5z" fill="${P.seite}"/>` +
          `<path d="M${x - 4},${-th + 30}v-14a4,5 0 0 1 8,0v14z" fill="${P.glas}"/><path d="M${x - 3},${-th + 56}v-10a3,4 0 0 1 6,0v10z" fill="${P.glas}"/>` +
          `<path d="M${x - 13},${-th}L${x + 2},${-th - 38}L${x + 20},${-th - 5}L${x + 11},${-th}Z" fill="${P.dach}"/><path d="M${x + 2},${-th - 38}v-6M${x - 1},${-th - 42}h6" stroke-width="1.6"/>`;
      }
      s += `<rect x="-63" y="-40" width="44" height="40" fill="${P.wand}"/><path d="M-50,0v-20a9,11 0 0 1 18,0v20z" fill="${F.balken}"/>`;
      if (l >= 5) s += `<circle cx="-41" cy="-56" r="9" fill="${P.glas}"/><path d="M-41,-65v18M-50,-56h18M-47,-62l12,12M-35,-62l-12,12" stroke-width="1"/><circle cx="-41" cy="-56" r="3" fill="${P.akzent}"/>` + fahne(-52, -136, 14, P.fahne) + fahne(-30, -128, 14, P.fahne);
      else s += bauGeruest(-41, 0, 34, 70);
    } else s += `<rect x="-58" y="-30" width="34" height="30" fill="${P.wand}"/><path d="M-48,0v-14a7,8 0 0 1 14,0v14z" fill="${F.balken}"/>` + bauGeruest(-41, 0, 34, l >= 3 ? 60 : 44);
    return s;
  },
  turnierplatz(l, stil = GROSS_STIL.wahl) {
    const P = GROSS_STIL[stil];
    let s = `<ellipse cx="6" cy="4" rx="96" ry="24" fill="#00000018" stroke="none"/>`;
    // Kampfbahn: Sandoval mit Schranke (Tilt) in der Mitte
    s += `<ellipse cx="0" cy="-10" rx="80" ry="26" fill="#e8d59a"/><path d="M-56,-10H56" stroke="${F.balken}" stroke-width="3"/>` + [-48, -24, 0, 24, 48].map(x => `<path d="M${x},-10v-6" stroke="${F.balken}" stroke-width="2"/>`).join('');
    const pfosten = []; for (let a = 0; a < 24; a++) { const w = a / 24 * Math.PI * 2; pfosten.push([Math.cos(w) * 82, -10 + Math.sin(w) * 28]); }
    s += `<ellipse cx="0" cy="-10" rx="82" ry="28" fill="none" stroke="${F.holz}" stroke-width="2.2"/>` + pfosten.filter(p => p[1] > -12).map(p => `<path d="M${p[0].toFixed(1)},${p[1].toFixed(1)}v-6" stroke-width="1.4"/>`).join('');
    if (l >= 2) { // Tribünen hinten mit Streifendach
      for (const [x, w] of [[-46, 44], [6, 40], [52, 34]]) {
        s += `<path d="M${x - w / 2},-34h${w}v-16h-${w}z" fill="${F.holz}"/><path d="M${x - w / 2},-42h${w}M${x - w / 2},-46h${w}" stroke-width=".8"/>`;
        let st = ''; for (let i = 0; i < w; i += 8) st += `<path d="M${x - w / 2 + i},-58h8l-1,8h-6z" fill="${(i / 8) % 2 ? '#fff' : P.fahne}" stroke-width="1"/>`;
        s += st + `<path d="M${x - w / 2},-50v16M${x + w / 2},-50v16" stroke-width="1.4"/>`;
      }
    }
    if (l >= 3) s += `<g transform="translate(78,12)">${haus(0, 0, 34, 14, 14, F.holz, F.holzS, F.stroh, F.strohS, 9)}<path d="M-12,0v-9h8v9M2,0v-9h8v9" fill="${F.balken}"/></g>`; // Ställe
    if (l >= 4) s += `<g transform="translate(-82,12)">${haus(0, 0, 28, 16, 14, P.wand, P.seite, P.dach, P.dachS, 9)}${tuer(0, 0, 7, 10, true)}</g>` + // Rüstkammer
      `<g transform="translate(-30,-6)"><circle r="4" fill="${F.st}" cy="-14"/><path d="M-6,0l3,-12h6l3,12z" fill="${P.fahne}"/><path d="M4,-10l26,-4" stroke-width="2"/></g>` +
      `<g transform="translate(30,-14) scale(-1,1)"><circle r="4" fill="${F.st}" cy="-14"/><path d="M-6,0l3,-12h6l3,12z" fill="#3b6fb6"/><path d="M4,-10l26,4" stroke-width="2"/></g>`;
    if (l >= 5) s += `<path d="M-12,-62h24v-14h-24z" fill="${P.akzent}"/><path d="M-16,-76L0,-92L16,-76Z" fill="${P.fahne}"/>` + fahne(-70, -40, 18, P.fahne) + fahne(70, -40, 18, '#3b6fb6') + fahne(0, -92, 12, P.akzent);
    if (l < 5) s += bauGeruest(l >= 4 ? 0 : -20, -40, 28, 24);
    return s;
  },
  palast(l, stil = GROSS_STIL.wahl) {
    const P = GROSS_STIL[stil];
    let s = `<ellipse cx="8" cy="4" rx="94" ry="22" fill="#00000022" stroke="none"/>`;
    if (l >= 3) { // Gärten vorn: Hecken und Brunnen
      s += `<path d="M-80,14h56v6h-56zM24,14h56v6h-56z" fill="${F.blatt}"/>` + [-70, -50, -34, 34, 50, 70].map(x => `<circle cx="${x}" cy="12" r="5" fill="${F.blatt2}"/>`).join('') +
        `<ellipse cx="0" cy="16" rx="14" ry="5" fill="${F.wasser2}"/><path d="M0,14v-10" stroke="${F.wasser}" stroke-width="2"/>`;
    }
    if (l === 1) return s + `<path d="M-70,4h140v-10h-140z" fill="${P.wand}"/><path d="M70,4l20,-12v-10l-20,12z" fill="${P.seite}"/>` + stapel(-80, 8, 4) + kiste(60, 0, 8) + bauGeruest(0, -6, 70, 26);
    // Mittelbau
    s += haus(0, 0, 64, 46, 30, P.wand, P.seite, P.dach, P.dachS, 16);
    for (const x of [-18, 0, 18]) s += `<path d="M${x - 4},-24v-10a4,4 0 0 1 8,0v10z" fill="${P.glas}"/>`;
    s += `<path d="M-9,0v-14a9,9 0 0 1 18,0v14z" fill="${F.balken}"/>`;
    // Flügel (Thronsaal) ab 4
    if (l >= 4) for (const x of [-56, 56]) s += haus(x, 4, 40, 30, 20, P.wand, P.seite, P.dach, P.dachS, 10) + [x - 10, x + 10].map(fx => `<path d="M${fx - 3},-8v-10a3,3 0 0 1 6,0v10z" fill="${P.glas}"/>`).join('');
    // Kuppel ab 5
    if (l >= 5) s += `<path d="M-18,-62a18,20 0 0 1 36,0z" fill="${P.kuppel}"/><path d="M-20,-62h40" stroke-width="2"/><path d="M0,-82v-8" stroke-width="2"/><circle cx="0" cy="-92" r="3" fill="${P.akzent}"/>` + fahne(-56, -48, 14, P.fahne) + fahne(56, -48, 14, P.fahne);
    else s += bauGeruest(l >= 4 ? 0 : 50, l >= 4 ? -46 : 0, l >= 4 ? 40 : 30, l >= 4 ? 30 : 34);
    return s;
  },


  // ---------- Reich ----------
  // Adelshof: Patrizierhaus mit rundem Eckturm und Wappen
  adelshof(l) {
    const w = [40, 42, 46, 48, 52][l - 1], u = [28, 30, 32, 34, 36][l - 1], o = [18, 20, 22, 24, 26][l - 1], L = -w / 2, R = w / 2;
    let s = schatten(w + 8);
    if (l >= 2) s += zaun(L - 28, 13, L - 4, 16, 5) + `<circle cx="${L - 20}" cy="5" r="5" fill="${F.blatt2}" stroke-width="1"/><circle cx="${L - 10}" cy="7" r="4" fill="${F.blatt}" stroke-width="1"/>`;
    s += haus(0, 0, w, u, 24, F.stein, F.steinS, F.schiefer, F.schieferS, 2);
    s += haus(0, -u, w, o, 24, F.creme, F.cremeS, F.schiefer, F.schieferS, 16 + l);
    s += `<path d="M${L},${-u}H${R}" stroke-width="2"/><path d="M${L},${-u - o / 2}H${R}M${-w / 4},${-u - o}V${-u}M${w / 4},${-u - o}V${-u}" stroke="${F.balken}" stroke-width="1.6"/>`;
    [-w / 3, -w / 9, w / 9].forEach(x => s += `<rect x="${x - 2.5}" y="${-u + 6}" width="5" height="8" rx="2.5" fill="${F.fenster}"/>`);
    s += `<rect x="${R - 13}" y="-13" width="9" height="13" rx="4.5" fill="${F.balken}"/><path d="M${R - 15},-13h13" stroke-width="1.4"/>`;
    // Eckturm
    const th = 44 + l * 4, tx = L - 2;
    s += `<rect x="${tx - 8}" y="${-th}" width="16" height="${th}" fill="${F.stein}"/><path d="M${tx - 8},${-th * .55}h16" stroke-width="1"/><rect x="${tx - 2}" y="${-th + 10}" width="4" height="7" rx="2" fill="${F.fenster}"/>`;
    s += `<path d="M${tx - 11},${-th}L${tx},${-th - 20}L${tx + 11},${-th}Z" fill="${F.schiefer}"/>` + fahne(tx, -th - 20, 12, '#3f5fa8');
    // Wappen über der Tür
    s += `<path d="M-6,${-u + 18}h12v5c0,4 -3,6 -6,7c-3,-1 -6,-3 -6,-7z" fill="#3f5fa8"/><path d="M0,${-u + 19}v10" stroke="#ffcf3f" stroke-width="1.6"/>`;
    if (l >= 3) s += `<path d="M${L - 3},${-u}h${w + 6}" stroke="${F.balken}" stroke-width="2.5"/>` + [L + 6, R - 6].map(x => `<circle cx="${x}" cy="${-u + 4}" r="2.5" fill="#e57a8a" stroke-width=".8"/>`).join('');
    if (l >= 4) s += `<rect x="${R + 6}" y="-14" width="5" height="14" fill="${F.steinS}"/><circle cx="${R + 8.5}" cy="-17" r="4" fill="${F.blatt}" stroke-width="1"/>`;
    s += `<rect x="${w / 6}" y="${-u - o - 24 - l}" width="5" height="11" fill="${F.steinS}"/>` + rauch(w / 6 + 3, -u - o - 28 - l);
    if (l >= 5) s += fahne(R - 4, -u - o - 6, 12, '#3f5fa8');
    return s;
  },
  vogtei() {
    return schatten(28) + haus(0, 0, 30, 22, 20, F.creme, F.cremeS, F.holzS, F.balken, 14) +
      `<path d="M-15,-11H15M-15,-22L-8,-11M15,-22L8,-11" stroke="${F.balken}" stroke-width="1.6"/>` + tuer(0, 0, 8, 11, true) +
      fenster(-9, -16) + fenster(9, -16) + fahne(0, -36, 16) + `<rect x="-22" y="-1" width="44" height="3" fill="${F.steinH}" stroke-width="1"/>` + stapel(20, 12, 3);
  },
  kate(l) { return G.huetteHolz(l); },
  fischer(l) {
    let s = schatten(24);
    const gestell = x => `<path d="M${x - 10},0V-16M${x},0V-16M${x - 11},-15H${x + 1}" stroke="${F.balken}" stroke-width="1.6"/><path d="M${x - 8},-14v6M${x - 5},-14v7M${x - 2},-14v6" stroke="#8a7a60" stroke-width="1"/><path d="M${x - 9},-8c1,-2 2,-2 3,0c-1,2 -2,2 -3,0zM${x - 3.5},-7c1,-2 2,-2 3,0c-1,2 -2,2 -3,0z" fill="#8ccdf0" stroke-width=".8"/>`;
    if (l >= 5) s += `<path d="M14,22h40v-4h-40z" fill="${F.holz}"/><path d="M18,22v6M30,22v6M42,22v6M52,22v6" stroke-width="1.6"/><g transform="translate(40,16)"><path d="M-10,0h20l-4,5h-12z" fill="${F.holz}"/><path d="M0,0V-20" stroke-width="1.4"/><path d="M1,-19L10,-4H1z" fill="#fbf7ee"/></g>`;
    if (l >= 4) s += haus(24, -4, 16, 12, 10, F.holzS, F.balken, F.holzS, F.balken, 8) + `<rect x="27" y="-26" width="4" height="10" fill="${F.steinS}"/>` + rauch(29, -30);
    s += haus(0, 0, l >= 3 ? 24 : 20, l >= 3 ? 14 : 12, 16, F.holz, F.holzS, F.stroh, F.strohS, 9) + tuer(-3, 0) + fenster(6, -7);
    s += gestell(-14);
    if (l >= 3) s += gestell(-28) + fass(14, 12) + fass(22, 13);
    if (l >= 2) s += `<g transform="translate(-6,18)"><path d="M-12,0h24l-4,5h-16z" fill="${F.holz}"/><path d="M-4,-1l10,-6" stroke-width="1.4"/></g>`;
    return s;
  },
  winzer(l) {
    let s = schatten(28);
    const reihe = (y, n, x0) => { let r = `<path d="M${x0},${y}h${n * 9}" stroke-width="1"/>`; for (let i = 0; i < n; i++) r += `<path d="M${x0 + i * 9 + 4},${y}v-10" stroke="${F.balken}" stroke-width="1.4"/><circle cx="${x0 + i * 9 + 4}" cy="${y - 10}" r="4" fill="${F.blatt2}" stroke-width="1"/><circle cx="${x0 + i * 9 + 6}" cy="${y - 6}" r="1.8" fill="#7d3f8e" stroke="none"/>`; return r; };
    const n = [3, 4, 4, 5, 5][l - 1];
    s += reihe(-18, n, -34) + reihe(-6, n, -38);
    if (l >= 3) s += reihe(6, n, -42);
    if (l === 1) s += `<path d="M16,8v-12h14v12z" fill="${F.holz}"/><path d="M14,-4l9,-7 9,7z" fill="${F.holzS}"/>` + fass(36, 12);
    if (l >= 2) s += haus(22, 2, 20, l >= 4 ? 16 : 13, 14, l >= 4 ? F.stein : F.creme, l >= 4 ? F.steinS : F.cremeS, F.ziegel, F.ziegelS, 9) + tuer(19, 2, 6, 9, true) + fenster(26, -7);
    if (l >= 3) s += fass(34, 14) + fass(40, 16) + `<path d="M8,16c0,-5 8,-5 8,0z" fill="${F.holz}"/><circle cx="11" cy="11" r="1.6" fill="#7d3f8e" stroke="none"/><circle cx="13" cy="12" r="1.6" fill="#7d3f8e" stroke="none"/>`;
    if (l >= 5) s += fahne(22, -24, 14, '#8e3b52') + reihe(18, 4, -30);
    return s;
  },
  salzsieder(l) {
    let s = schatten(28);
    // Gradierwerk: Wand aus Reisig, über die die Sole rieselt
    if (l >= 3) { const gw = l >= 5 ? 44 : 34; s += `<rect x="${-gw / 2 - 18}" y="-30" width="${gw}" height="24" fill="#8a7a60"/><path d="M${-gw / 2 - 18},-30h${gw}M${-gw / 2 - 18},-6h${gw}" stroke-width="1.6"/>` + Array.from({ length: Math.floor(gw / 6) }, (_, i) => `<path d="M${-gw / 2 - 15 + i * 6},-28v20" stroke="#6b5a40" stroke-width="1"/>`).join('') + `<path d="M${-gw / 2 - 18},-6v8M${gw / 2 - 18},-6v8" stroke-width="1.6"/>`; }
    s += haus(10, 4, l >= 4 ? 26 : 22, l >= 4 ? 16 : 13, 16, l >= 4 ? F.stein : F.holz, l >= 4 ? F.steinS : F.holzS, F.holzS, F.balken, 9) + tuer(7, 4);
    s += `<rect x="16" y="${l >= 4 ? -30 : -26}" width="5" height="10" fill="${F.steinS}"/>` + `<g stroke="none" fill="#ffffffcc" class="rauch"><circle cx="18" cy="${l >= 4 ? -34 : -30}" r="4"/><circle cx="22" cy="${l >= 4 ? -41 : -37}" r="5"/><circle cx="19" cy="${l >= 4 ? -49 : -45}" r="6"/></g>`;
    s += `<ellipse cx="-16" cy="12" rx="11" ry="4" fill="#d8e8ef"/><path d="M-27,12a11,4 0 0 0 22,0" fill="none" stroke-width="1.4"/>`;
    if (l >= 2) s += `<path d="M28,14c-3,0 -4,-7 0,-8h6c4,1 3,8 0,8z" fill="#f4f1ea"/><path d="M27,7h8" stroke-width="1"/>`;
    if (l >= 5) s += `<path d="M38,15c-3,0 -4,-7 0,-8h6c4,1 3,8 0,8z" fill="#f4f1ea"/>` + fahne(10, -26, 12, '#5c6f8f');
    return s;
  },
};

// Gerüst über einer Baustelle mit Fortschritt
function geruest(f) {
  return `<g stroke="${F.balken}" stroke-width="2" fill="none" opacity=".95"><path d="M-20,2V-34M20,2V-34M-2,2V-40M-22,-12H22M-22,-26H22M-20,2L-2,-26M20,2L-2,-26"/></g>` +
    `<rect x="-20" y="-50" width="40" height="6" rx="3" fill="#00000055" stroke="none"/><rect x="-20" y="-50" width="${40 * Math.max(0, Math.min(1, f))}" height="6" rx="3" fill="#ffcf3f" stroke="none"/>`;
}

// Freier Bauplatz: gestrichelter Kreis mit Zeichen für die Art (Wald, Hang, Fluss, frei), sonst ein Plus
const PLATZ_ICON = {
  wald: `<path d="M0,-13l-7,9h4l-5,7h16l-5,-7h4z" fill="#5fa83a" stroke="${F.st}" stroke-width="1.3" stroke-linejoin="round"/><rect x="-1.2" y="3" width="2.4" height="3" fill="#7a5f45" stroke="none"/>`,
  hang: `<path d="M-8,5l5,-11 4,5 3,-3 5,9z" fill="#b9b2a6" stroke="${F.st}" stroke-width="1.3" stroke-linejoin="round"/>`,
  fluss: `<path d="M-8,-2q4,-4 8,0t8,0M-8,3q4,-4 8,0t8,0" fill="none" stroke="#3d8fd1" stroke-width="2"/>`,
  frei: `<path d="M-6,5v-7l6,-5 6,5v7z" fill="#fbf3df" stroke="${F.st}" stroke-width="1.3" stroke-linejoin="round"/>`
};
function platzMarke(typ, hell) {
  const f = hell ? '#ffcf3fcc' : '#ffffffaa', r = hell ? '#b8432c' : F.st;
  const ic = PLATZ_ICON[typ] ? `<g transform="translate(0,-4)">${PLATZ_ICON[typ]}</g>` : `<path d="M-5,0H5M0,-5V5" stroke="${r}" stroke-width="2"/>`;
  return `<ellipse cx="0" cy="0" rx="20" ry="10" fill="${f}" stroke="${r}" stroke-dasharray="4 3" stroke-width="1.8"/>${ic}`;
}

// ---------- Stadtmauer rund um die Stadt ----------
const MAUER = { x: 97.5, y: 517.5, rx: 702, ry: 756, von: 48, bis: 322, tor: 95 };
const mauerPunkt = g => [MAUER.x + Math.cos(g * Math.PI / 180) * MAUER.rx, MAUER.y + Math.sin(g * Math.PI / 180) * MAUER.ry];
// Teile [y, svg] zum Einsortieren auf der Karte
function mauerRing(l) {
  const teile = [], stein = l >= 3, zinnen = l >= 6;
  for (let g = MAUER.von; g < MAUER.bis; g += 5) {
    if (Math.abs(g + 2.5 - MAUER.tor) < 6) continue;
    const [x1, y1] = mauerPunkt(g), [x2, y2] = mauerPunkt(Math.min(MAUER.bis, g + 5));
    let s = '';
    if (!stein) {
      const n = 5;
      for (let i = 0; i < n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; s += `<path d="M${(x - 5).toFixed(1)},${y.toFixed(1)}V${(y - 24).toFixed(1)}L${x.toFixed(1)},${(y - 30).toFixed(1)}L${(x + 5).toFixed(1)},${(y - 24).toFixed(1)}V${y.toFixed(1)}Z" fill="${F.holz}" stroke-width="1.2"/>`; }
    } else {
      const d = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      let z = ''; if (zinnen) for (let x = 0; x < d - 4; x += 12) z += `<rect x="${x.toFixed(1)}" y="-34" width="7" height="7" fill="${F.stein}"/>`;
      s = `<g transform="translate(${x1.toFixed(1)},${y1.toFixed(1)}) rotate(${a.toFixed(1)})"><rect x="0" y="-27" width="${(d + 1).toFixed(1)}" height="27" fill="${F.stein}"/><path d="M0,-13H${d.toFixed(1)}" stroke-width=".8"/>${z}</g>`;
    }
    teile.push([Math.max(y1, y2), s]);
  }
  if (l >= 5) for (const g of [55, 140, 190, 240, 290]) {
    const [x, y] = mauerPunkt(g);
    teile.push([y + 1, `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(1.7)"><rect x="-9" y="-36" width="18" height="36" fill="${F.stein}"/><path d="M9,0l6,-4v-36l-6,4z" fill="${F.steinS}"/><path d="M-10,-36v-6h4v3h4v-3h4v3h4v-3h4v6z" fill="${F.stein}"/><rect x="-2" y="-28" width="4" height="7" fill="#3a2a1e"/>${zinnen ? fahne(0, -42, 12) : ''}</g>`]);
  }
  return teile;
}

// ---------- Landschaft ----------
// Die Hauptstadt-Karte ist groß: Die Mauer umschließt -600..800 x -240..1270, Königsviertel im Norden, Erzberg und Burghügel östlich des Flusses.
function bruecke(x, y) {
  return `<g stroke="${F.st}" stroke-width="1.6" transform="translate(${x},${y}) scale(1.35) translate(-578,-600)"><path d="M548,606h60v-10h-60z" fill="${F.holz}"/><path d="M548,596q30,-18 60,0" fill="none" stroke-width="2"/>${[556, 568, 578, 588, 600].map(x => `<path d="M${x},${x < 578 ? 593 - (x - 548) * .4 : 593 - (608 - x) * .4}v-6" stroke-width="1.4"/>`).join('')}</g>`;
}
function landschaft(o = {}) {
  let s = `<rect x="-1100" y="-1100" width="2800" height="2900" fill="${F.gras2}"/>`;
  s += `<ellipse cx="120" cy="515" rx="690" ry="745" fill="${F.gras}"/><ellipse cx="110" cy="500" rx="430" ry="360" fill="${F.gras3}" opacity=".45"/>`;
  // Hang oben rechts
  s += `<path d="M273,4C381,-36 561,-9 705,86L777,410C687,382 597,356 471,369C399,288 345,194 273,4Z" fill="${F.hang}"/><path d="M309,45C399,18 525,45 633,112L687,328C615,315 543,308 480,315C435,234 381,153 309,45Z" fill="${F.hang2}"/>`;
  // Fluss
  const fluss = 'M849,-590C836,-428 808,-320 777,-238C633,4 741,194 633,410S705,706 561,922C516,1030 606,1112 633,1192C660,1300 687,1462 705,1624C715,1700 720,1800 725,1900';
  s += `<path d="${fluss}" fill="none" stroke="${F.wasser}" stroke-width="62"/><path d="${fluss}" fill="none" stroke="${F.wasser2}" stroke-width="13" opacity=".5"/>`;
  // Sumpf unten links (nach dem Trockenlegen eine Wiese mit Graben)
  if (o.sumpfTrocken) {
    s += `<ellipse cx="-300" cy="950" rx="245" ry="165" fill="${F.gras}"/><path d="M-520,960C-420,935 -260,975 -60,925" stroke="${F.wasser}" stroke-width="7" fill="none"/>`;
  } else {
    s += `<ellipse cx="-300" cy="950" rx="245" ry="165" fill="#7fa86a"/>`;
    [[-385, 895, 55, 20], [-235, 965, 66, 24], [-330, 1050, 48, 17], [-165, 880, 34, 12], [-440, 1000, 40, 14], [-110, 1000, 36, 13]].forEach(([x, y, rx, ry]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#5d8f7a" stroke="#4a6b52" stroke-width="2"/>`; });
    [[-450, 950], [-300, 920], [-175, 1000], [-370, 1080], [-135, 935], [-490, 880], [-260, 1050], [-420, 1040], [-90, 960]].forEach(([x, y]) => { s += `<path d="M${x},${y}v-14M${x + 4},${y}v-10M${x - 4},${y}v-9" stroke="#4a6b52" stroke-width="2" stroke-linecap="round"/><ellipse cx="${x}" cy="${y - 16}" rx="2" ry="4" fill="${F.balken}"/>`; });
  }
  // Burghügel jenseits des Flusses
  s += `<path d="M723,410C741,248 836,72 916,45C998,32 1052,180 1078,410Z" fill="${F.huegel}"/><path d="M795,396C815,274 862,140 923,119C984,112 1018,234 1038,396Z" fill="${F.huegel2}"/>`;
  // Erzberg am Ostufer, nach dem Erschließen mit Brücke
  s += `<ellipse cx="937" cy="680" rx="169" ry="97" fill="${F.hang}"/><ellipse cx="923" cy="666" rx="128" ry="70" fill="${F.hang2}"/>`;
  [[862, 652], [984, 639], [944, 713], [1024, 686], [890, 706]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="4" fill="#9a5a3a"/>`; });
  // Wege: zu jedem Bauplatz der Stadt
  s += `<path d="${wegeNetz(o.plaetze || [])}" fill="none" stroke="${F.weg}" stroke-width="11" stroke-linecap="round"/>`;
  if (o.erzberg) s += `<path d="M560,640C633,652 723,659 777,680C800,690 810,705 815,720" fill="none" stroke="${F.weg}" stroke-width="11" stroke-linecap="round"/>` + bruecke(633, 652);
  // Burghügel nach dem Freimachen: Weg mit Brücke von der Stadt hinauf
  if (o.huegel) s += `<path d="M381,518C471,477 543,450 606,439M687,436C777,431 849,410 910,308" fill="none" stroke="${F.weg}" stroke-width="11" stroke-linecap="round"/>` + bruecke(647, 438);
  s += saisonTupfer(o.saison);
  // Höfe unter den Gebäuden
  if (o.hoefe) s += o.hoefe;
  // Marktplatz
  s += `<ellipse cx="156" cy="806" rx="148" ry="44" fill="${F.steinH}" stroke="${F.st}" stroke-width="1.6"/><path d="M39,806h234M156,768v76" stroke="${F.steinS}" stroke-width="1" opacity=".6"/>`;
  return s;
}
// Wege als Baum (nur zu den übergebenen, schon zugänglichen Plätzen): jeder Platz (ohne Erzberg, Burghügel, Großbauten) hängt am nächsten schon verbundenen, vom Rathaus aus
let wegeCache = null;
function wegeNetz(plaetze) {
  const key = plaetze.map(p => p.id).join();
  if (wegeCache && wegeCache.key === key) return wegeCache.d;
  const pts = plaetze.filter(p => p.typ !== 'gross' && p.gebiet !== 'erzberg' && p.gebiet !== 'huegel');
  const start = pts.find(p => p.typ === 'rathaus') || pts[0];
  let d = '';
  if (start) {
    const drin = [start], rest = pts.filter(p => p !== start);
    while (rest.length) {
      let best = null;
      for (const a of drin) for (const b of rest) { const e = Math.hypot(a.x - b.x, a.y - b.y); if (!best || e < best[0]) best = [e, a, b]; }
      const [, a, b] = best; drin.push(b); rest.splice(rest.indexOf(b), 1);
      const qx = (a.x + b.x) / 2 + (a.y - b.y) * .15, qy = (a.y + b.y) / 2 + (b.x - a.x) * .15;
      d += `M${a.x},${a.y + 8}Q${qx.toFixed(0)},${qy.toFixed(0)} ${b.x},${b.y + 8}`;
    }
  }
  wegeCache = { key, d };
  return d;
}
// ---------- Kleinteile für Höfe und Gärten (nur Optik) ----------
const KS = () => `stroke="${F.st}" stroke-width="1.5" stroke-linejoin="round"`;
function busch(x, y, g = 1) { return `<g ${KS()}><circle cx="${x - 7 * g}" cy="${y - 6 * g}" r="${8 * g}" fill="${F.blatt}"/><circle cx="${x + 6 * g}" cy="${y - 7 * g}" r="${9 * g}" fill="${F.blatt2}"/><circle cx="${x}" cy="${y - 13 * g}" r="${7 * g}" fill="${F.blatt}"/></g>`; }
function blumen(x, y) { return `<g stroke="none">${[0, 8, 16, 4, 12].map((d, i) => `<circle cx="${x + d - 8}" cy="${y + (i > 2 ? 5 : 0)}" r="3" fill="${['#e57a8a', '#ffe9a8', '#fbf7ee', '#f4b6cc', '#e57a8a'][i]}"/>`).join('')}</g>`; }
const HOF = {
  zaun: (x, y, w = 44) => `<g ${KS()}><path d="M${x},${y}h${w}M${x},${y - 6}h${w}" fill="none"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${x + i * w / 4},${y + 2}v-12" fill="none" stroke-width="2.4"/>`).join('')}</g>`,
  beet: (x, y) => `<g ${KS()}><rect x="${x - 20}" y="${y - 8}" width="40" height="16" rx="3" fill="#a87a4e"/>${[-12, 0, 12].map(d => `<circle cx="${x + d}" cy="${y - 1}" r="4" fill="${F.blatt2}" stroke-width="1"/>`).join('')}</g>`,
  holzstoss: (x, y) => `<g ${KS()}>${[[-8, 0], [0, 0], [8, 0], [-4, -7], [4, -7], [0, -14]].map(([a, c]) => `<circle cx="${x + a}" cy="${y + c - 4}" r="4.5" fill="${F.holzH}"/>`).join('')}</g>`,
  steine: (x, y) => `<g ${KS()}><rect x="${x - 14}" y="${y - 10}" width="14" height="10" fill="${F.steinH}"/><rect x="${x + 1}" y="${y - 10}" width="14" height="10" fill="${F.stein}"/><rect x="${x - 7}" y="${y - 19}" width="14" height="9" fill="${F.steinH}"/></g>`,
  feld: (x, y) => `<g ${KS()}><path d="M${x - 30},${y + 8}L${x - 20},${y - 12}H${x + 30}L${x + 20},${y + 8}Z" fill="${F.stroh}"/>${[-6, -1, 4].map(d => `<path d="M${x - 26 + (d + 12) * .4},${y + d}H${x + 22 + (d + 12) * .4}" stroke="${F.strohS}" fill="none"/>`).join('')}</g>`,
  heu: (x, y) => `<g ${KS()}><path d="M${x - 12},${y}q0,-20 12,-20q12,0 12,20z" fill="${F.stroh}"/></g>`,
  faesser: (x, y) => `<g ${KS()}><rect x="${x - 15}" y="${y - 14}" width="12" height="14" rx="3" fill="${F.holz}"/><rect x="${x - 1}" y="${y - 14}" width="12" height="14" rx="3" fill="${F.holzS}"/><rect x="${x + 12}" y="${y - 11}" width="11" height="11" fill="${F.holzH}"/><path d="M${x + 12},${y - 11}l11,11M${x + 23},${y - 11}l-11,11" fill="none" stroke-width="1"/></g>`,
  bank: (x, y) => `<g ${KS()}><rect x="${x - 14}" y="${y - 8}" width="28" height="5" fill="${F.holzH}"/><path d="M${x - 11},${y - 3}v5M${x + 11},${y - 3}v5" fill="none" stroke-width="2"/></g>`,
  blumen
};
// Hof für ein Gebäude: Untergrund (Kies) und Zubehör als [y, svg]. seite: 1 rechts, -1 links
const OHNE_HOF = ['rathaus', 'stadtmauer', 'burg', 'markt', 'taverne'];
function hof(b, kat, x, y, seite) {
  if (OHNE_HOF.includes(b)) return { grund: '', teile: [] };
  const grund = `<ellipse cx="${x}" cy="${y + 4}" rx="64" ry="27" fill="#e9dcae" stroke="${F.cremeS}" stroke-width="2"/>`;
  const r = seite, hx = x + r * 52, hy = y + 20, t = [];
  const add = (f, dx = 0, dy = 0, w) => t.push([hy + dy, f(hx + dx, hy + dy, w)]);
  if (b === 'fischer' || b === 'winzer') { add(HOF.faesser); if (b === 'fischer') add(HOF.zaun, -r * 96, 0, 30); }
  else if (kat === 'wohnen') { add(HOF.beet); add(HOF.zaun, -r * 8 - 22, 16); add(HOF.blumen, -r * 92, -4); }
  else if (kat === 'rohstoffe') { add(['steinbruch', 'erzmine'].includes(b) ? HOF.steine : HOF.holzstoss); add(HOF.holzstoss, -r * 96, -2); }
  else if (kat === 'nahrung') { add(HOF.feld, r * 6, 0); add(HOF.heu, -r * 96, 0); }
  else if (kat === 'handwerk') add(HOF.faesser);
  else { add(HOF.bank); add(HOF.blumen, -r * 96, -2); }
  return { grund, teile: t };
}
// Wald und Deko, nach Höhe sortiert zum Mischen mit Gebäuden. Bäume weichen den Bauplätzen aus.
function deko(plaetze = []) {
  const d = [], frei = (x, y, r = 50) => plaetze.every(p => Math.hypot(p.x - x, (p.y - y) * 1.3) > r);
  const tannen = [[-243, 58], [-199, 4], [-141, -36], [-33, -50], [75, -63], [165, -36], [-221, 153], [-177, 112], [-254, 248], [-210, 356], [-243, 450], [-221, 572], [-264, 680], [-199, 788], [-33, 86], [-105, 86], [57, 58], [237, -63],
    // Nordwald
    [-264, -76], [-221, -117], [-155, -130], [39, -144], [165, -117], [-243, -23], [-123, 32], [30, -9], [219, 32], [-297, 112], [-275, 18],
    // Westwald
    [-352, 288], [-450, 288], [-493, 410], [-395, 464], [-472, 626], [-428, 720], [-330, 598], [-504, 518], [-308, 382], [-417, 207], [-540, 600], [-520, 340]];
  tannen.forEach(([x, y], i) => { if (frei(x, y)) d.push([y, tanne(x, y, 1.1 + (i % 3) * .15)]); });
  [[-166, 220], [-60, 396], [93, 870], [381, 868], [255, 880], [471, 450], [597, 544], [84, 86], [219, 1112], [417, 909], [-33, 1138]].forEach(([x, y], i) => { if (frei(x, y)) d.push([y, baum(x, y, 1 + (i % 2) * .2)]); });
  [[444, 112], [588, 194], [327, 86], [633, 288]].forEach(([x, y]) => d.push([y, fels(x, y, 1.2)]));
  [[330, 175], [470, 140], [610, 215], [665, 345], [425, 290], [575, 350], [715, 270], [540, 245], [375, 70]].forEach(([x, y], i) => { if (frei(x, y, 60)) d.push([y, fels(x, y, .9 + (i % 3) * .25)]); });
  // Blumen auf den Südwiesen
  [[-15, 963], [201, 1017], [-100, 1130], [363, 1030], [147, 950]].forEach(([x, y]) => { if (frei(x, y, 40)) d.push([y, blumen(x, y)]); });
  // Grün in den Lücken innerhalb der Mauer: Büsche, Obstbäume, Blumen und Tannen (fest verteilt, ohne Spiel-Zufall)
  let r = 7; const z = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  for (let gx = -620; gx < 760; gx += 68) for (let gy = -230; gy < 1280; gy += 68) {
    const x = gx + z() * 30, y = gy + z() * 30, w = z(), g = z();
    const dx = (x - 97.5) / 650, dy = (y - 517.5) / 690;
    if (dx * dx + dy * dy > 1 || x > 600 || (x > 260 && y < 400) || (Math.abs(x - 156) < 170 && Math.abs(y - 806) < 60) || !frei(x, y, 72)) continue;
    d.push([y, w < .35 ? busch(x, y, .8 + g * .3) : w < .6 ? baum(x, y, .9 + g * .3) : w < .8 ? blumen(x, y) : tanne(x, y, 1 + g * .2)]);
  }
  return d;
}

// Pergament über unerforschtem Land. offen: Ellipsen {x,y,rx,ry}, die frei bleiben.
function schleier(offen) {
  const loch = offen.map(e => `<ellipse cx="${e.x}" cy="${e.y}" rx="${e.rx}" ry="${e.ry}" fill="#000"/>`).join('');
  const rand = offen.map(e => `<ellipse cx="${e.x}" cy="${e.y}" rx="${e.rx}" ry="${e.ry}"/>`).join('');
  return `<defs><pattern id="schraffur" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0,0V9" stroke="#b9a678" stroke-width="2"/></pattern>` +
    `<mask id="schleierMaske"><rect x="-600" y="-600" width="2000" height="2200" fill="#fff"/>${loch}</mask>` +
    `<clipPath id="schleierRand"><rect x="-600" y="-600" width="2000" height="2200"/></clipPath></defs>` +
    `<g mask="url(#schleierMaske)" style="pointer-events:none"><rect x="-600" y="-600" width="2000" height="2200" fill="#e9dcb4" opacity=".94"/><rect x="-600" y="-600" width="2000" height="2200" fill="url(#schraffur)" opacity=".55"/>` +
    `<g fill="none" stroke="${F.st}" stroke-width="2.5" stroke-dasharray="9 7">${rand}</g></g>`;
}
// Grenze eines noch nicht erschlossenen Gebiets
function gebietGrenze(e) {
  return `<ellipse cx="${e.x}" cy="${e.y}" rx="${e.rx}" ry="${e.ry}" fill="#fff8e0" fill-opacity=".18" stroke="${F.st}" stroke-width="2.5" stroke-dasharray="9 7" stroke-opacity=".7" style="pointer-events:none"/>`;
}
// Schild für ein Gebiet: Name, Zustand ("?" , Fortschritt, Schloss)
function gebietSchild(name, art, f) {
  const w = Math.max(70, name.length * 8 + 34);
  let s = `<path d="M0,0V-22" stroke-width="3"/><rect x="${-w / 2}" y="-48" width="${w}" height="28" rx="6" fill="${art === 'zu' ? '#d9cfb4' : F.holzH}"/>`;
  s += `<text x="0" y="-29" font-size="13" text-anchor="middle" fill="${F.st}" stroke="none" font-weight="800">${name}</text>`;
  if (art !== 'erkunden') s += `<g transform="translate(${w / 2 - 2},-46)"><path d="M-4,0v-3a4,4 0 0 1 8,0v3M-6,0h12v8h-12z" fill="#fff" stroke-width="1.4"/></g>`;
  if (art === 'erkunden') s += `<rect x="${-w / 2 + 6}" y="-18" width="${w - 12}" height="6" rx="3" fill="#00000055" stroke="none"/><rect x="${-w / 2 + 6}" y="-18" width="${(w - 12) * Math.max(0, Math.min(1, f))}" height="6" rx="3" fill="#ffcf3f" stroke="none"/>`;
  return s;
}

// ---------- Außenposten: kleine eigene Karte (Welt 0..400 x 0..760) ----------
function wellen(x0, y0, w, h, n, r = 3) {
  let s = '';
  for (let i = 0; i < n; i++) { r = (r * 9301 + 49297) % 233280; const x = x0 + r / 233280 * w; r = (r * 9301 + 49297) % 233280; const y = y0 + r / 233280 * h; s += `<path d="M${x.toFixed(0)},${y.toFixed(0)}q4,-3 8,0q4,3 8,0" fill="none" stroke="${F.wasser2}" stroke-width="1.6"/>`; }
  return s;
}
function berg(x, y, k = 1) { return `<path d="M${x - 40 * k},${y}L${x - 4 * k},${y - 62 * k}L${x + 8 * k},${y - 50 * k}L${x + 40 * k},${y}Z" fill="${F.hang}" stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - 15 * k},${y - 38 * k}L${x - 4 * k},${y - 62 * k}L${x + 8 * k},${y - 50 * k}L${x + 2 * k},${y - 40 * k}L${x - 6 * k},${y - 44 * k}Z" fill="#ffffff" stroke="${F.st}" stroke-width="1.2" stroke-linejoin="round"/>`; }
// art: kueste, reben, berg. Gibt Untergrund und Deko-Teile [y, svg] zurück.
function postenLandschaft(art, plaetze, saisonIdx) {
  let s = `<rect x="-400" y="-300" width="1200" height="1400" fill="${F.gras2}"/><ellipse cx="200" cy="420" rx="250" ry="300" fill="${F.gras}"/><ellipse cx="200" cy="440" rx="150" ry="170" fill="${F.gras3}" opacity=".4"/>`;
  // Entwurf in 0..400 x 0..760, gezeigt 1,35-fach um (200,420): Boden als Ganzes, Bäume und Boote nur versetzt
  const M = (x, y) => [Math.round(200 + (x - 200) * 1.35), Math.round(420 + (y - 420) * 1.35)];
  const d = [], frei = (x, y, r = 40) => { const [mx, my] = M(x, y); return plaetze.every(p => Math.hypot(p.x - mx, (p.y - my) * 1.3) > r * 1.35); };
  let wege = '';
  if (art === 'kueste') {
    s += `<path d="M-400,575C-100,560 80,600 200,585S420,560 800,580V1100H-400Z" fill="#f1dca0"/><path d="M-400,612C-100,600 80,640 200,622S420,598 800,612V1100H-400Z" fill="${F.wasser}"/>` + wellen(-200, 640, 800, 240, 40);
    s += `<g stroke="${F.st}" stroke-width="1.6"><path d="M186,600h28v70h-28z" fill="${F.holz}"/><path d="M188,620h24M188,640h24M188,660h24" stroke-width="1"/></g>`;
    wege = `M200,330C200,420 205,500 200,600M200,330C150,360 120,400 110,420M200,330C250,360 280,400 290,420M200,330C170,300 140,300 120,300M200,330C230,300 260,300 285,300M200,330V215`;
    [[20, 120], [60, 80], [110, 40], [340, 70], [380, 120], [30, 300], [370, 330], [15, 420], [385, 430], [260, 60], [150, 90]].forEach(([x, y], i) => { if (frei(x, y)) d.push([M(x, y)[1], tanne(...M(x, y), 1.2 + (i % 3) * .12)]); });
    [[60, 380], [350, 250], [150, 150]].forEach(([x, y]) => { if (frei(x, y)) d.push([M(x, y)[1], baum(...M(x, y), 1)]); });
    d.push([M(0, 680)[1], `<g transform="translate(${M(110, 700)}) scale(1.5)" stroke="${F.st}" stroke-width="1.4"><path d="M-14,0h28l-5,6h-18z" fill="${F.holz}"/><path d="M0,0V-22"/><path d="M1,-21L12,-4H1z" fill="#fbf7ee"/></g>`]);
    d.push([M(0, 720)[1], `<g transform="translate(${M(300, 730)}) scale(1.4)" stroke="${F.st}" stroke-width="1.4"><path d="M-14,0h28l-5,6h-18z" fill="${F.holz}"/></g>`]);
  } else if (art === 'reben') {
    s += `<path d="M-400,390C-100,330 0,120 200,110S500,320 800,380V-300H-400Z" fill="${F.huegel}"/><path d="M-60,360C40,240 100,160 200,150S360,240 460,360Z" fill="${F.huegel2}"/>`;
    for (let y = 175; y < 370; y += 22) s += `<path d="M${-40 + (370 - y) * .5},${y}H${440 - (370 - y) * .5}" stroke="${F.gruenS}" stroke-width="2" stroke-dasharray="2 5" opacity=".7"/>`;
    s += `<path d="M-400,720C-100,700 100,740 200,725S500,700 800,720" fill="none" stroke="${F.wasser}" stroke-width="34"/><path d="M-400,720C-100,700 100,740 200,725S500,700 800,720" fill="none" stroke="${F.wasser2}" stroke-width="8" opacity=".5"/>`;
    wege = `M200,450C200,520 200,600 200,690M200,450C160,460 130,465 110,470M200,450C240,460 270,465 290,470M200,450C180,500 160,550 150,580M200,450C220,500 250,550 260,585M200,450C190,380 200,330 210,300`;
    [[20, 520], [380, 520], [30, 650], [370, 670], [350, 420], [50, 420], [120, 690], [290, 690]].forEach(([x, y], i) => { if (frei(x, y)) d.push([M(x, y)[1], baum(...M(x, y), 1 + (i % 2) * .2)]); });
    [[-10, 300], [410, 300], [360, 150], [40, 150]].forEach(([x, y]) => { if (frei(x, y)) d.push([M(x, y)[1], tanne(...M(x, y), 1.3)]); });
  } else {
    s += `<path d="M-400,300C-100,280 0,240 200,250S500,270 800,290V-300H-400Z" fill="${F.hang}"/><path d="M-60,280C40,230 100,200 200,195S360,220 460,280Z" fill="${F.hang2}"/>`;
    s += `<ellipse cx="200" cy="395" rx="60" ry="16" fill="#d8e8ef" stroke="${F.st}" stroke-width="1.6"/><ellipse cx="200" cy="393" rx="40" ry="9" fill="#eef6f9"/>`;
    wege = `M200,470C200,430 200,410 200,400M200,470C160,475 130,478 110,480M200,470C240,475 270,478 290,480M200,470C180,520 160,560 140,590M200,470C220,520 240,560 260,595M200,400C170,380 130,365 100,350M200,400C240,380 270,370 300,355M200,400V250`;
    [[40, 110], [130, 80], [270, 70], [360, 110], [10, 200], [390, 210]].forEach(([x, y], i) => { if (frei(x, y, 55)) d.push([M(x, y)[1], berg(...M(x, y), .9 + (i % 3) * .15)]); });
    [[20, 420], [380, 430], [40, 680], [370, 690], [130, 690], [280, 690]].forEach(([x, y], i) => { if (frei(x, y)) d.push([M(x, y)[1], tanne(...M(x, y), 1.2 + (i % 3) * .12)]); });
    [[60, 300], [340, 290]].forEach(([x, y]) => { if (frei(x, y)) d.push([M(x, y)[1], fels(...M(x, y), 1.4)]); });
  }
  s += `<path d="${wege}" fill="none" stroke="${F.weg}" stroke-width="9" stroke-linecap="round"/>`;
  s += saisonTupferIn(saisonIdx, -100, 600, 150, 650);
  return { grund: `<g transform="translate(${200 * -0.35},${420 * -0.35}) scale(1.35)">${s}</g>`, deko: d };
}
function saisonTupferIn(i, x0, w, y0, h) {
  if (!(i >= 0)) return '';
  let s = '<g stroke="none">', r = 29;
  const n = [90, 30, 50, 60][i];
  for (let k = 0; k < n; k++) {
    r = (r * 9301 + 49297) % 233280; const x = x0 + r / 233280 * w; r = (r * 9301 + 49297) % 233280; const y = y0 + r / 233280 * h;
    if (i === 0) s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.6" fill="${['#ffffff', '#ffe066', '#f4b6cc', '#c98bd6'][k % 4]}"/>`;
    else if (i === 1) s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.2" fill="${['#ffe066', '#ffffff'][k % 2]}"/>`;
    else if (i === 2) s += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="5" ry="2.6" transform="rotate(${(k * 47) % 180} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${['#d9822b', '#e9a83a', '#b8562a'][k % 3]}" stroke="${F.st}" stroke-width=".8"/>`;
    else s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="4" fill="#ffffff"/>`;
  }
  return s + '</g>';
}

// ---------- Reichskarte auf Pergament (400 x 600) ----------
const REICH_ORTE = { haupt: { x: 200, y: 290 }, fischerdorf: { x: 115, y: 460 }, weinort: { x: 320, y: 345 }, bergstadt: { x: 335, y: 140 } };
// Wege als Kurven von der Hauptstadt (Kontrollpunkt c)
const REICH_WEGE = { fischerdorf: { x: 150, y: 370 }, weinort: { x: 270, y: 300 }, bergstadt: { x: 300, y: 230 } };
function reichPunkt(id, f) {
  const a = REICH_ORTE.haupt, b = REICH_ORTE[id], c = REICH_WEGE[id], u = 1 - f;
  return { x: u * u * a.x + 2 * u * f * c.x + f * f * b.x, y: u * u * a.y + 2 * u * f * c.y + f * f * b.y, dx: 2 * u * (c.x - a.x) + 2 * f * (b.x - c.x) };
}
function ochsenKarren(plane = F.creme) {
  return haendlerKarren().replace('#7d4f9e', plane).replace(/stroke="#ffcf3f" stroke-width="3"/, `stroke="${F.cremeS}" stroke-width="2"`);
}
// staedte: [{ id, name, farbe, zustand: 'haupt'|'offen'|'bau'|'bereit'|'zu', f, hier }], karren: [{ id, f, text }]
function reichKarte(staedte, karren) {
  let s = `<rect x="-600" y="-600" width="1600" height="1800" fill="#e8d3a2"/><rect x="0" y="0" width="400" height="600" rx="12" fill="#f3e3bb"/><rect x="6" y="6" width="388" height="588" rx="10" fill="none" stroke="#c9a96a" stroke-width="3"/>`;
  s += `<path d="M0,430C70,410 110,470 160,520S230,600 260,600H12Q0,600 0,588Z" fill="#9fd0ea"/><path d="M30,470q6,-4 12,0q6,4 12,0M80,520q6,-4 12,0q6,4 12,0M40,550q6,-4 12,0q6,4 12,0" fill="none" stroke="#fff" stroke-width="2"/>`;
  s += `<path d="M250,6C240,80 280,140 250,220S200,330 190,430C185,480 200,540 215,600" fill="none" stroke="#9fd0ea" stroke-width="10"/>`;
  [[300, 95], [362, 88], [318, 120], [360, 170], [280, 150]].forEach(([x, y]) => s += `<path d="M${x - 18},${y}L${x},${y - 28}L${x + 18},${y}Z" fill="#c9bfa5" stroke="${F.st}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x - 6},${y - 19}L${x},${y - 28}L${x + 6},${y - 19}Z" fill="#fff"/>`);
  [[60, 120], [80, 145], [45, 165], [100, 110], [70, 195], [130, 180], [340, 440], [362, 470], [318, 478], [60, 300], [40, 330]].forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="10" fill="#9cc47a" stroke="${F.st}" stroke-width="1.4"/>`);
  [[292, 372], [314, 386], [338, 380]].forEach(([x, y]) => s += `<path d="M${x - 12},${y}q12,-18 24,0z" fill="#b8a0c8" stroke="${F.st}" stroke-width="1.4"/>`);
  for (const st of staedte) if (st.id !== 'haupt') {
    const a = REICH_ORTE.haupt, b = REICH_ORTE[st.id], c = REICH_WEGE[st.id];
    s += `<path d="M${a.x},${a.y}Q${c.x},${c.y} ${b.x},${b.y}" fill="none" stroke="#a5703f" stroke-width="3" stroke-dasharray="7 6" ${st.zustand === 'zu' ? 'opacity=".35"' : ''}/>`;
  }
  let schilder = '';
  for (const k of karren) {
    const p = reichPunkt(k.id, k.f), spiegel = p.dx < 0 ? -1 : 1;
    s += `<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)})" stroke="${F.st}"><g transform="scale(${(spiegel * .5).toFixed(2)},.5)" stroke-width="2.6">${ochsenKarren()}</g>`;
    if (k.text) { const w = k.text.length * 6.4 + 14; schilder += `<g transform="translate(${p.x.toFixed(1)},${(p.y - 26).toFixed(1)})" stroke="${F.st}"><rect x="${-w / 2}" y="-10" width="${w}" height="19" rx="9.5" fill="#fff" stroke-width="1.4"/><text y="4" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="11.5" fill="${F.st}" stroke="none">${k.text}</text></g>`; }
    s += `</g>`;
  }
  s += schilder;
  for (const st of staedte) {
    const o = REICH_ORTE[st.id], gross = st.id === 'haupt', r = gross ? 21 : 16, zu = st.zustand === 'zu';
    s += `<g class="platz" data-stadt="${st.id}" transform="translate(${o.x},${o.y})" ${zu ? 'opacity=".6"' : ''}>`;
    s += `<circle r="44" fill="transparent"/>`;
    if (st.hier) s += `<circle r="${r + 7}" fill="#ffcf3f66" stroke="#b8432c" stroke-width="2.2" stroke-dasharray="5 4"/>`;
    s += `<circle r="${r}" fill="${st.farbe}" stroke="${F.st}" stroke-width="2.2"/>`;
    s += gross ? `<path d="M-10,7v-11h4v-4h4v4h4v-4h4v4h4v11z" fill="#fff" stroke="${F.st}" stroke-width="1.5"/>` : `<path d="M-7,6v-7l7,-6 7,6v7z" fill="#fff" stroke="${F.st}" stroke-width="1.5"/>`;
    if (zu || st.zustand === 'bereit') s += `<g transform="translate(13,-13) scale(.9)" stroke="${F.st}" stroke-width="1.3">${zu ? `<path d="M-4,0v-3a4,4 0 0 1 8,0v3M-6,0h12v8h-12z" fill="#e9dcbc"/>` : `<circle r="7" fill="#ffcf3f"/><path d="M0,-4v8M-4,0h8" stroke-width="2"/>`}</g>`;
    if (st.zustand === 'bau') s += `<rect x="-20" y="${r + 4}" width="40" height="6" rx="3" fill="#00000055"/><rect x="-20" y="${r + 4}" width="${(40 * Math.max(0, Math.min(1, st.f || 0))).toFixed(1)}" height="6" rx="3" fill="#ffcf3f"/>`;
    s += `<text y="${r + (st.zustand === 'bau' ? 26 : 18)}" text-anchor="middle" font-family="'Lilita One',sans-serif" font-size="${gross ? 17 : 15}" fill="${F.st}" stroke="#f3e3bb" stroke-width="4" paint-order="stroke">${st.name}</text>`;
    s += `</g>`;
  }
  s += `<g transform="translate(355,545)" stroke="${F.st}" stroke-width="1.4"><circle r="20" fill="#fbf3df"/><path d="M0,-18L5,0L0,18L-5,0Z" fill="#d4553b"/><text y="-23" text-anchor="middle" font-family="'Lilita One',sans-serif" font-size="12" fill="${F.st}" stroke="none">N</text></g>`;
  return s;
}

const GRAFIK = { hof, busch, wegeNetz, GROSS_STIL, postenLandschaft, reichKarte, reichPunkt, ochsenKarren, REICH_ORTE, F, G, saison, haendlerKarren, mauerRing, MAUER, geruest, platzMarke, landschaft, deko, schleier, gebietGrenze, gebietSchild, haus, baum, tanne, fels };
root.GRAFIK = GRAFIK;
})(this);
