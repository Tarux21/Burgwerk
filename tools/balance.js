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
  // Ab Marktflecken Bauplätze für Betriebe freihalten: neue Häuser nur, solange genug Platz bleibt
  const hausZiel = S.auftrag(s).find(z => ['fachwerk', 'buergerhaus', 'steinhaus'].includes(z.id));
  if (b === 'huette' && s.rang >= 1 && freiePlaetze('frei').length <= 4 && S.hauser(s).length >= (hausZiel ? hausZiel.ziel + 2 : 0) && von(b).some(id => s.plaetze[id].lvl < 5)) {
    const ids = von(b).filter(id => !s.plaetze[id].bau && s.plaetze[id].lvl < 5).sort((a, c) => s.plaetze[a].lvl - s.plaetze[c].lvl);
    if (ids.length && !S.ausbauen(s, ids[0])) { log.push([t, b + ' -> ' + s.plaetze[ids[0]].bau.ziel]); return true; }
    return false;
  }
  const ids = von(b).filter(id => !s.plaetze[id].bau && s.plaetze[id].lvl < S.maxStufe(b)).sort((a, c) => s.plaetze[a].lvl - s.plaetze[c].lvl);
  const p = b === 'steinbruch' && s.rang >= 3 ? null : freiePlaetze(D.GEBAEUDE[b].platz).filter(id => !(id.startsWith('hf') && b !== 'kontor' && b !== 'badehaus' && (!von('kontor').length || !von('badehaus').length)))[0];
  const alle = von(b), neuOk = !alle.length || (!imBau(b) && (!ids.length || s.plaetze[ids[0]].lvl >= neuAb));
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
    const m = von(b).map(id => z.zustand[id] || '').find(x => x.startsWith('mangel:'));
    if (!m) return [b];
    const fehlt = m.slice(7);
    if (!k.includes(fehlt)) return [wer(fehlt)];   // Vorprodukt aus einer anderen Kette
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
    if (s.rang >= 2) {
      for (const x of ['holz', 'stein', 'fleisch', 'wolle']) S.marktSetzen(s, x, 2);
      const tav = S.dienst(s, 'taverne');
      if (tav < r.ew) w.push('taverne');
      const bierBedarf = Math.min(tav, r.ew) * D.CFG.bierProEinwohner * 1.15;
      if ((von('brauerei').some(id => z.zustand[id] === 'mangel:getreide') || von('bauernhof').length < 2) && !imBau('bauernhof')) w.unshift('bauernhof');
      if (!imBau('brauerei') && !imBau('hopfengarten')) w.push(...kette('bier', bierBedarf));
      if (!imBau('kerzenzieher') && !imBau('imkerei')) w.push(...kette('kerzen', (v.kerzen || 0) * 1.15));
      if (!von('markt').length || (s.gesamt.markt < 20000 && !imBau('markt'))) w.push('markt');
    }
    if (s.rang >= 3) {
      for (const x of ['kerzen', 'kleidung', 'brot']) S.marktSetzen(s, x, 2);
      if (S.dienst(s, 'kirche') < r.ew) w.push('kirche');
      if (S.dienst(s, 'heiler') < r.ew) w.push('heiler');
      const ziel = S.auftrag(s).find(z => z.id === 'verteidigung');
      const naechst = s.ueberfall.kommt ? s.ueberfall.kommt.staerke : 0;
      if (S.verteidigung(s) < Math.max(ziel ? ziel.ziel : 0, naechst) || S.verteidigung(s) < r.ew * 0.5) w.push(von('stadtmauer').length && s.plaetze.tor.lvl >= 2 && (!von('kaserne').length || s.plaetze[von('kaserne')[0]].lvl < s.plaetze.tor.lvl - 1) ? 'kaserne' : 'stadtmauer');
      for (const id in s.plaetze) if (s.plaetze[id].kaputt) S.reparieren(s, id);
      const wz = s.waren.werkzeug < 400 ? 4 : 1.5;
      // Eisenkette zuerst: alle Glieder bauen, auch während ein anderes noch im Bau ist
      for (const b of ['koehlerei', 'erzmine', 'schmelze', 'werkzeugschmied']) if (!von(b).length) w.unshift(b);
      const kw = kette('werkzeug', wz).filter(b => !imBau(b)); w.unshift(...kw);
      if (S.wachen(s) && !imBau('waffenschmied')) w.push(...kette('waffen', S.wachen(s) * D.CFG.wache.waffen * 1.2));
      if (freiePlaetze('hang').length === 0 && !s.gebiete.erzberg && !S.erschliessen(s, 'erzberg')) log.push([t, 'erschließt erzberg']);
    }
    if (s.rang >= 4) {
      if (!s.gebiete.huegel && !S.erschliessen(s, 'huegel')) log.push([t, 'erschließt huegel']);
      for (const x of ['wein', 'salz']) S.kontorSetzen(s, x, 2);
      if (!von('kontor').length) w.unshift('kontor');
      else if (z.kontorKauf && Object.values(z.kontorKauf).reduce((a, b) => a + b, 0) >= D.GEBAEUDE.kontor.kauf[s.plaetze[von('kontor')[0]].lvl - 1] * 0.95) w.unshift('kontor');
      const bad = S.dienst(s, 'badehaus');
      if (bad < r.ew) w.unshift('badehaus');
      if (von('badehaus').some(id => z.zustand[id] === 'mangel:kohle') && !imBau('koehlerei')) w.unshift(...kette('kohle', 99));
      if (!von('kontor').length && !freiePlaetze('frei').length) for (const g of ['nord', 'sued', 'west', 'sumpf']) if (!s.gebiete[g] && !S.erschliessen(s, g)) { log.push([t, 'erschließt ' + g]); break; }
      if (s.gebiete.huegel && s.gebiete.huegel.fertig) {
        // Für den nächsten Burgabschnitt fehlende Waren gezielt herstellen
        const bl = s.plaetze.burg ? s.plaetze.burg.lvl : 0, k = D.GEBAEUDE.burg.kosten[bl];
        if (k && !(s.plaetze.burg && s.plaetze.burg.bau)) for (const x in k) if (x !== 'gold' && s.waren[x] < k[x] && D.KETTEN[x] && !imBau(D.KETTEN[x].map(y => Object.keys(D.GEBAEUDE).find(g => D.GEBAEUDE[g].ware === y)).pop())) w.unshift(...kette(x, (z.verbraucht[x] || 0) + 0.1));
        w.unshift('burg');
      }
    }
    const fw = S.auftrag(s).find(z => z.id === 'fachwerk' || z.id === 'buergerhaus' || z.id === 'steinhaus' || z.id === 'patrizierhaus');
    if (fw && S.hauser(s).length < fw.ziel) w.unshift('huette');
    const unter = Object.values(r.arbeit).some(a => a.hat < a.bedarf);
    if (unter || r.frei < 2) w.push('huette');
    if (Object.values(s.waren).some(x => x > S.lagerPlatz(s) * .9)) w.push('lagerhaus');
    w.push('holzfaeller', 'steinbruch', 'huette', 'lagerhaus');
    let ok = false;
    for (const b of w) {
      if (b === 'lagerhaus') { if (!S.ausbauen(s, 'lager')) { log.push([t, 'Lager -> ' + s.plaetze.lager.bau.ziel]); ok = true; break; } continue; }
      if (versuch(b, D.GEBAEUDE[b].platz === 'markt' || ['kirche', 'kaserne', 'stadtmauer', 'burg', 'kontor', 'badehaus'].includes(b) ? 99 : b === 'huette' ? 2 : 5)) { ok = true; break; }
    }
    if (!ok) {
      if (freiePlaetze('frei').length === 0) for (const g of ['nord', 'sued', 'west', 'sumpf', 'erzberg']) if (!S.erschliessen(s, g)) { log.push([t, 'erschließt ' + g]); ok = true; break; }
      if (freiePlaetze('fluss').length === 0 && s.rang >= 1 && !S.erschliessen(s, 'sued')) { log.push([t, 'erschließt sued']); ok = true; }
    }
    if (!ok) break;
  }
}
const ende = 60 * tag;
const zielRang = +(process.argv.find(a => a.startsWith('--rang=')) || '--rang=3').slice(7);
while (t < ende && !(s.rang >= zielRang && s.auftragFertig)) {
  const stunde = (t % tag) / 3600;
  if (stunde < 16) { besuch(); S.vorspulen(s, takt, 10); t += takt; }
  else { S.vorspulen(s, 8 * 3600, 10); t += 8 * 3600; }
}
if (laut) for (const [z, a] of log) console.log(fmt(z).padStart(8), a);
for (const [z, n] of meilen) console.log('Aufstieg zum ' + n + ' nach', fmt(z), '(' + (z / tag).toFixed(1) + ' Tage)');
console.log(s.rang >= zielRang && s.auftragFertig ? 'Auftrag ' + D.AUFTRAEGE[s.rang].name + ' erfüllt nach' : 'Abbruch nach', fmt(t), '(' + (t / tag).toFixed(1) + ' Tage)');
console.log('Einwohner', S.einwohner(s), 'Fachwerk', S.hauser(s).filter(h => s.plaetze[h].fw).length + '/' + S.hauser(s).length, 'Bürgerhaus', S.hauser(s).filter(h => s.plaetze[h].bh).length, 'Steinhaus', S.hauser(s).filter(h => s.plaetze[h].sh).length, 'Patrizier', S.hauser(s).filter(h => s.plaetze[h].ph).length, 'Burg', s.plaetze.burg ? s.plaetze.burg.lvl : 0, 'Verteidigung', S.verteidigung(s), 'Zufriedenheit', Math.round(s.zufrieden * 100) + ' %', 'Unmut', Math.round(s.unmut), 'Gold', Math.round(s.gold));
console.log('Auftrag:', S.auftrag(s).map(z => z.text + ' ' + z.wert + '/' + z.ziel).join(', '));
console.log('Gebäude:', Object.entries(s.plaetze).map(([id, p]) => p.b + p.lvl).join(' '));
if (s.ueberfall && s.ueberfall.zahl) { const B = s.ueberfall.berichte; console.log('Überfälle', s.ueberfall.zahl, 'abgewehrt', s.gesamt.abgewehrt || 0, 'letzte:', B.map(b => b.name + ' ' + b.staerke + '/' + b.verteidigung + (b.sieg ? ' ✓' : ' ✗' + (b.schaden ? ' Schaden' : ''))).join(', ')); }
if (process.argv.includes('-d')) { const z = s.zuletzt; console.log('Erfüllung', JSON.stringify(z.erfuellung), '\nZustand', JSON.stringify(z.zustand), '\nProd', JSON.stringify(z.prod), '\nWaren', JSON.stringify(s.waren), '\nFehlt', JSON.stringify(z.hausFehlt), '\nGebiete', JSON.stringify(s.gebiete), '\nFreie Plätze', D.PLAETZE.filter(p => !s.plaetze[p.id] && S.platzOffen(s, p)).map(p => p.id).join(' ')); }
if (process.argv.includes('-w')) console.log('Waren', JSON.stringify(Object.fromEntries(Object.entries(s.waren).map(([k, v]) => [k, Math.round(v)]))), 'Lager', S.lagerPlatz(s), 'Burg', JSON.stringify(s.plaetze.burg), 'Prod', JSON.stringify(Object.fromEntries(Object.entries(s.zuletzt.prod).map(([k, v]) => [k, +(v * 60).toFixed(1)]))));
