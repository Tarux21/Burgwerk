// Balance-Test: Ein Bot spielt und misst die Zeit bis zu jedem Auftrag der Krone.
// node tools/balance.js [Minuten zwischen Besuchen] [-v]
// Tagsüber (16 h) schaut der Bot im Takt vorbei, nachts schläft er 8 h.
const S = require('../js/spiel.js'), D = require('../js/daten.js');
const takt = +(process.argv[2] || 30) * 60, laut = process.argv.includes('-v');
const s = S.neu(0);
let t = 0; const log = [], meilen = [];
const tag = 24 * 3600, fmt = x => (x / 3600).toFixed(1) + ' h';
const freiePlaetze = typ => D.PLAETZE.filter(p => p.typ === typ && !s.plaetze[p.id] && S.platzOffen(s, p)).map(p => p.id);
const von = b => Object.keys(s.plaetze).filter(id => s.plaetze[id].b === b);
const darf = b => !(D.GEBAEUDE[b].ab > s.rang);

// Bauen oder die niedrigste Stufe ausbauen; Neubau, wenn alle schon Stufe >= neuAb haben
function versuch(b, neuAb = 2) {
  if (!darf(b)) return false;
  if (b === 'huette' && !von('brunnen').length && freiePlaetze('frei').length <= 1) return false;
  const ids = von(b).filter(id => !s.plaetze[id].bau && s.plaetze[id].lvl < 5).sort((a, c) => s.plaetze[a].lvl - s.plaetze[c].lvl);
  const p = freiePlaetze(D.GEBAEUDE[b].platz)[0];
  const alle = von(b), neuOk = !alle.length || (!imBau(b) && ids.length && s.plaetze[ids[0]].lvl >= neuAb);
  if (p && neuOk && !S.bauen(s, p, b)) { log.push([t, 'baut ' + b]); return true; }
  if (ids.length && !S.ausbauen(s, ids[0])) { log.push([t, b + ' -> ' + s.plaetze[ids[0]].bau.ziel]); return true; }
  return false;
}
const imBau = b => von(b).some(id => s.plaetze[id].bau);
function kette(ware, need) {
  // Engpass von hinten suchen: fehlt dem Verarbeiter die Vorstufe, dort ausbauen
  const k = D.KETTEN[ware]; const z = s.zuletzt || { prod: {}, zustand: {} };
  if ((z.prod[ware] || 0) >= need) return [];
  const wer = w => Object.keys(D.GEBAEUDE).find(b => D.GEBAEUDE[b].ware === w);
  for (let i = k.length - 1; i >= 0; i--) {
    const b = wer(k[i]); if (!von(b).length) return [b];
    const mangel = von(b).some(id => (z.zustand[id] || '').startsWith('mangel'));
    if (!mangel) return [b];
  }
  return [wer(k[0])];
}
function besuch() {
  if (s.auftragFertig && !S.aufsteigen(s)) { log.push([t, 'Aufstieg: ' + S.rang(s).name]); meilen.push([t, S.rang(s).name]); }
  for (let n = 0; n < 25; n++) {
    const r = S.raten(s), z = s.zuletzt || { prod: {} }, w = [];
    const v = r.verbrauch;
    if ((z.prod.fleisch || 0) < (v.fleisch || 0) * 1.15) w.push('jaeger');
    if (S.dienst(s, 'wasser') < r.ew + 4) w.push('brunnen');
    if (s.rang >= 1) {
      if (S.dienst(s, 'kapelle') < r.ew) w.push('kapelle');
      if (!imBau('baecker') && !imBau('muehle') && !imBau('bauernhof')) w.push(...kette('brot', (v.brot || 0) * 1.15));
      if (!imBau('weberei') && !imBau('schaeferei')) w.push(...kette('kleidung', (v.kleidung || 0) * 1.15));
      if (s.waren.bretter < 150 && !imBau('saegewerk')) w.push('saegewerk');
    }
    const fw = S.auftrag(s).find(z => z.id === 'fachwerk');
    if (fw && S.hauser(s).length < fw.ziel) w.unshift('huette');
    const unter = Object.values(r.arbeit).some(a => a.hat < a.bedarf);
    if (unter || r.frei < 2) w.push('huette');
    if (Object.values(s.waren).some(x => x > S.lagerPlatz(s) * .9)) w.push('lagerhaus');
    w.push('holzfaeller', 'steinbruch', 'huette', 'lagerhaus');
    let ok = false;
    for (const b of w) {
      if (b === 'lagerhaus') { if (!S.ausbauen(s, 'lager')) { log.push([t, 'Lager -> ' + s.plaetze.lager.bau.ziel]); ok = true; break; } continue; }
      if (versuch(b, D.GEBAEUDE[b].dienst ? 5 : 2)) { ok = true; break; }
    }
    if (!ok) {
      if (freiePlaetze('frei').length === 0) for (const g of ['nord', 'sued', 'west']) if (!S.erschliessen(s, g)) { log.push([t, 'erschließt ' + g]); ok = true; break; }
      if (freiePlaetze('fluss').length === 0 && s.rang >= 1 && !S.erschliessen(s, 'sued')) { log.push([t, 'erschließt sued']); ok = true; }
    }
    if (!ok) break;
  }
}
const ende = 60 * tag;
while (t < ende && !(s.rang >= 1 && s.auftragFertig)) {
  const stunde = (t % tag) / 3600;
  if (stunde < 16) { besuch(); S.vorspulen(s, takt, 10); t += takt; }
  else { S.vorspulen(s, 8 * 3600, 10); t += 8 * 3600; }
}
if (laut) for (const [z, a] of log) console.log(fmt(z).padStart(8), a);
for (const [z, n] of meilen) console.log('Aufstieg zum ' + n + ' nach', fmt(z), '(' + (z / tag).toFixed(1) + ' Tage)');
console.log(s.rang >= 1 && s.auftragFertig ? 'Auftrag Dorf -> Marktflecken erfüllt nach' : 'Abbruch nach', fmt(t), '(' + (t / tag).toFixed(1) + ' Tage)');
console.log('Einwohner', S.einwohner(s), 'Fachwerk', S.hauser(s).filter(h => s.plaetze[h].fw).length + '/' + S.hauser(s).length, 'Zufriedenheit', Math.round(s.zufrieden * 100) + ' %', 'Unmut', Math.round(s.unmut), 'Gold', Math.round(s.gold));
console.log('Auftrag:', S.auftrag(s).map(z => z.text + ' ' + z.wert + '/' + z.ziel).join(', '));
console.log('Gebäude:', Object.entries(s.plaetze).map(([id, p]) => p.b + p.lvl).join(' '));
