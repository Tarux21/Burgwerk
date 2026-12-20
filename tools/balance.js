// Balance-Test: Ein Bot spielt und misst die Zeit bis zu jedem Auftrag der Krone.
// node tools/balance.js [Minuten zwischen Besuchen] [-v] [--rang=N] [--dynastie=N] [--load=] [--save=]
// Tagsüber (16 h) schaut der Bot im Takt vorbei, nachts schläft er 8 h.
const S = require('../js/spiel.js'), D = require('../js/daten.js');
const takt = +(process.argv[2] || 30) * 60, laut = process.argv.includes('-v');
const laden = (process.argv.find(a => a.startsWith('--load=')) || '').slice(7), stand = laden ? JSON.parse(require('fs').readFileSync(laden, 'utf8')) : null;
const s = stand ? S.pruefen(stand.s, 0) : S.neu(0);
let t = stand ? stand.t : 0; const log = [], meilen = stand ? stand.meilen : [];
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
// Reich: gründen, Außenposten ausbauen, Karren kaufen
const RC = D.CFG.reich;
function reichBesuch() {
  for (const id of Object.keys(D.POSTEN)) if (!S.posten(s, id) && !S.kannGruenden(s, id)) { S.gruenden(s, id); log.push([t, 'gründet ' + id]); meilen.push([t, 'Gründung ' + D.POSTEN[id].name]); }
  for (const id of Object.keys(D.POSTEN)) {
    const o = S.posten(s, id); if (!o || o.gruendung) continue;
    const P = D.POSTEN[id];
    if (o.auftragFertig && !S.postenAufsteigen(s, id)) { log.push([t, id + ' Stufe ' + o.stufe]); meilen.push([t, P.name + ' Stufe ' + o.stufe]); }
    const vonP = b => Object.keys(o.plaetze).filter(k => o.plaetze[k].b === b);
    const freiP = typ => P.plaetze.filter(pl => pl.typ === typ && !o.plaetze[pl.id] && S.postenPlatzOffen(o, pl)).map(pl => pl.id);
    const imBauP = b => vonP(b).some(k => o.plaetze[k].bau);
    const versuchP = (b, neuAb) => {
      const ids = vonP(b).filter(k => !o.plaetze[k].bau && o.plaetze[k].lvl < S.postenMaxStufe(o, b)).sort((a, c) => o.plaetze[a].lvl - o.plaetze[c].lvl);
      const frei = freiP(D.GEBAEUDE[b].platz);
      if (frei.length && (!vonP(b).length || !ids.length || o.plaetze[ids[0]].lvl >= neuAb) && !imBauP(b) && !S.postenBauen(s, id, frei[0], b)) { log.push([t, id + ': baut ' + b]); return true; }
      if (ids.length && !S.postenAusbauen(s, id, ids[0])) { log.push([t, id + ': ' + b + ' -> ' + o.plaetze[ids[0]].bau.ziel]); return true; }
      return false;
    };
    for (let n = 0; n < 6; n++) {
      const v = S.postenVerteilen(o), ew = S.postenEinwohner(o), w = [];
      const unter = Object.values(v.arbeit).some(a => a.hat < a.bedarf);
      if (S.postenDienst(o, 'wasser') < ew + 2) w.push('brunnen');
      if (unter || v.frei < 3) w.push('kate');
      const prodB = P.ware === 'fisch' ? 'fischer' : P.ware === 'wein' ? 'winzer' : 'salzsieder';
      w.push(prodB); if (P.ware2 && o.stufe >= P.ware2Ab) w.push('erzmine');
      w.push('kate');
      let ok = false;
      for (const b of w) if (versuchP(b, b === 'kate' ? 2 : b === 'brunnen' ? 5 : 3)) { ok = true; break; }
      if (!ok) break;
    }
    // Karren kaufen, wenn sie das Lager im Dorf nicht leer bekommen
    const aus = S.postenAus(id, o), cap = S.postenLager(o);
    const knapp = aus.some(x => o.waren[x] > cap * 0.6) && o.karren < 8;
    const kz = (D.POSTEN_AUFTRAEGE[o.stufe - 1] || []).find(z => z.id === 'karren'), fehlt = kz ? kz.ziel - o.karren : 0;
    for (let k = 0; k < Math.max(fehlt, knapp ? 3 : 0) && !S.karrenKaufen(s, id); k++) log.push([t, id + ': Karren ' + o.karren]);
  }
}
const GROSS = { gebiet: 'koenig1', platz: 'g1', b: (process.argv.find(a => a.startsWith('--gross=')) || '--gross=palast').slice(8) };
const PRIV_REIHE = ['stapelrecht', 'baurecht', 'marktrecht', 'wappenrecht', 'zollrecht'], sofortNutzen = process.argv.includes('--sofort');
function besuch() {
  // Privilegien kaufen, wenn reichlich Gold da ist
  for (const id of PRIV_REIHE) { const pr = S.privilegPreis(s, id); if (pr != null && !S.kannPrivileg(s, id) && s.gold > 3 * pr) { S.privilegKaufen(s, id); log.push([t, 'Privileg ' + id + ' ' + s.privilegien[id]]); } }
  // Mit --sofort: Großbau-Abschnitte sofort fertigstellen, wenn mehr als 3 Mio. übrig bleiben
  if (sofortNutzen) for (const id in s.plaetze) { const k = S.sofortKosten(s, id); if (k != null && D.GEBAEUDE[s.plaetze[id].b].gross && s.gold - k > 3e6) { S.sofort(s, id); log.push([t, 'sofort ' + id]); } }
  if (s.auftragFertig && !S.aufsteigen(s)) { log.push([t, 'Aufstieg: ' + S.rang(s).name]); meilen.push([t, S.rang(s).name]); }
  // Dynastie: erfüllte Kaiser-Aufträge sofort abholen
  if (s.dynastie && !S.dynastieAbschliessen(s)) { log.push([t, 'Kaiser-Auftrag ' + (s.dynastie.nr - 1) + ' erfüllt']); meilen.push([t, 'Kaiser-Auftrag ' + (s.dynastie.nr - 1)]); }
  if (s.rang >= RC.ab) reichBesuch();
  for (let n = 0; n < 25; n++) {
    const r = S.raten(s), z = s.zuletzt || { prod: {} }, w = [];
    const v = { ...r.verbrauch };
    for (const o of Object.values(s.reich.posten)) if (o.zuletzt) { v.brot = (v.brot || 0) + S.postenEinwohner(o) * RC.brotJeEinwohner; v.werkzeugReich = (v.werkzeugReich || 0) + (o.zuletzt.ein.werkzeug || 0); }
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
      for (const x of ['kerzen', 'kleidung', 'brot']) S.marktSetzen(s, x, x === 'brot' && s.rang >= RC.ab ? 1 : 2);
      if (S.dienst(s, 'kirche') < r.ew) w.push('kirche');
      if (S.dienst(s, 'heiler') < r.ew) w.push('heiler');
      const ziel = S.auftrag(s).find(z => z.id === 'verteidigung');
      const naechst = s.ueberfall.kommt ? s.ueberfall.kommt.staerke : 0;
      if (S.verteidigung(s) < Math.max(ziel ? ziel.ziel : 0, naechst) || S.verteidigung(s) < r.ew * 0.5) w.push(von('stadtmauer').length && s.plaetze.tor.lvl >= 2 && (!von('kaserne').length || s.plaetze[von('kaserne')[0]].lvl < s.plaetze.tor.lvl - 1) ? 'kaserne' : 'stadtmauer');
      for (const id in s.plaetze) if (s.plaetze[id].kaputt) S.reparieren(s, id);
      const wz = (s.waren.werkzeug < 400 ? 4 : 1.5) + (v.werkzeugReich || 0);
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
    if (s.rang >= 5) {
      for (const x of ['wein', 'salz', 'fisch', 'erz']) S.marktSetzen(s, x, 1);
      // Großbau: Platz räumen, dann Abschnitt für Abschnitt; nötige Waren nicht verkaufen und gezielt herstellen
      if (!s.gebiete[GROSS.gebiet] && !S.erschliessen(s, GROSS.gebiet)) { log.push([t, 'räumt ' + GROSS.gebiet]); meilen.push([t, 'Großbau-Platz']); }
      if (s.gebiete[GROSS.gebiet] && s.gebiete[GROSS.gebiet].fertig) {
        const gp = s.plaetze[GROSS.platz], gl = gp ? gp.lvl : 0, k = D.GEBAEUDE[GROSS.b].kosten[gl];
        if (k && !(gp && gp.bau)) for (const x in k) if (x !== 'gold') { S.marktSetzen(s, x, 0); if (s.waren[x] < k[x] && D.KETTEN[x] && !imBau(D.KETTEN[x].map(y => Object.keys(D.GEBAEUDE).find(g => D.GEBAEUDE[g].ware === y)).pop())) w.unshift(...kette(x, (z.verbraucht[x] || 0) + 0.1)); }
        w.unshift(GROSS.b);
      }
    }
    const fw = S.auftrag(s).find(z => z.id === 'fachwerk' || z.id === 'buergerhaus' || z.id === 'steinhaus' || z.id === 'patrizierhaus' || z.id === 'adelshof');
    if (fw && S.hauser(s).length < fw.ziel) w.unshift('huette');
    const unter = Object.values(r.arbeit).some(a => a.hat < a.bedarf);
    if (unter || r.frei < 2) w.push('huette');
    if (Object.values(s.waren).some(x => x > S.lagerPlatz(s) * .9)) w.push('lagerhaus');
    w.push('holzfaeller', 'steinbruch', 'huette', 'lagerhaus');
    let ok = false;
    for (const b of w) {
      if (b === 'lagerhaus') { if (!S.ausbauen(s, 'lager')) { log.push([t, 'Lager -> ' + s.plaetze.lager.bau.ziel]); ok = true; break; } continue; }
      if (versuch(b, D.GEBAEUDE[b].platz === 'markt' || ['kirche', 'kaserne', 'stadtmauer', 'burg', 'kontor', 'badehaus', 'kathedrale', 'turnierplatz', 'palast'].includes(b) ? 99 : b === 'huette' ? 2 : 5)) { ok = true; break; }
    }
    if (!ok) {
      if (freiePlaetze('frei').length === 0) for (const g of ['nord', 'sued', 'west', 'sumpf', 'erzberg']) if (!S.erschliessen(s, g)) { log.push([t, 'erschließt ' + g]); ok = true; break; }
      if (freiePlaetze('fluss').length === 0 && s.rang >= 1 && !S.erschliessen(s, 'sued')) { log.push([t, 'erschließt sued']); ok = true; }
    }
    if (!ok) break;
  }
}
const ende = 120 * tag;
const goldLog = process.argv.includes('-g'), goldZeilen = []; let goldTag = -1;
const zielRang = +(process.argv.find(a => a.startsWith('--rang=')) || '--rang=3').slice(7);
const speichern = (process.argv.find(a => a.startsWith('--save=')) || '').slice(7);
const dynZiel = +(process.argv.find(a => a.startsWith('--dynastie=')) || '--dynastie=0').slice(11);
const fertig = () => dynZiel ? !!(s.dynastie && s.dynastie.nr > dynZiel) : s.rang >= zielRang && s.auftragFertig;
while (t < ende && !fertig()) {
  const stunde = (t % tag) / 3600;
  if (goldLog && Math.floor(t / tag) !== goldTag) { goldTag = Math.floor(t / tag); const v = S.verteidigungTeile(s); goldZeilen.push([goldTag, s.rang, Math.round(s.gold), Math.round(s.gesamt.gold - s.gesamt.markt), Math.round(s.gesamt.markt), Math.round(s.gesamt.kontor || 0), Math.round(s.gesamt.kosten || 0), Math.round(v.wache), S.verteidigung(s), Object.values(s.reich.posten).reduce((a, o) => a + o.karren, 0), S.einwohner(s)]); }
  if (stunde < 16) { besuch(); S.vorspulen(s, takt, 10); t += takt; }
  else { S.vorspulen(s, 8 * 3600, 10); t += 8 * 3600; }
}
if (speichern) require('fs').writeFileSync(speichern, JSON.stringify({ s, t, meilen }));
if (goldLog) { console.log('Tag Rang Gold Steuern(ges) Markt(ges) Kontor(ges) Kosten(ges) Wache Verteidigung Karren Einwohner'); for (const z of goldZeilen) console.log(z.join(' ')); }
if (laut) for (const [z, a] of log) console.log(fmt(z).padStart(8), a);
for (const [z, n] of meilen) console.log((n.startsWith('Gründung') || n.includes('Stufe') || n.startsWith('Kaiser-Auftrag') ? n : 'Aufstieg: ' + n) + ' nach', fmt(z), '(' + (z / tag).toFixed(1) + ' Tage)');
console.log(dynZiel ? (fertig() ? dynZiel + ' Kaiser-Aufträge erfüllt nach' : 'Abbruch nach') : s.rang >= zielRang && s.auftragFertig ? 'Auftrag ' + D.AUFTRAEGE[s.rang].name + ' erfüllt nach' : 'Abbruch nach', fmt(t), '(' + (t / tag).toFixed(1) + ' Tage)');
console.log('Einwohner', S.einwohner(s), 'Fachwerk', S.hauser(s).filter(h => s.plaetze[h].fw).length + '/' + S.hauser(s).length, 'Bürgerhaus', S.hauser(s).filter(h => s.plaetze[h].bh).length, 'Steinhaus', S.hauser(s).filter(h => s.plaetze[h].sh).length, 'Patrizier', S.hauser(s).filter(h => s.plaetze[h].ph).length, 'Burg', s.plaetze.burg ? s.plaetze.burg.lvl : 0, 'Verteidigung', S.verteidigung(s), 'Zufriedenheit', Math.round(s.zufrieden * 100) + ' %', 'Unmut', Math.round(s.unmut), 'Gold', Math.round(s.gold));
if (s.dynastie) console.log('Kaiser-Auftrag', s.dynastie.nr, S.dynastieAuftrag(s).map(z => z.text + ' ' + z.wert + '/' + z.ziel).join(', '), 'Sterne', s.dynastie.sterne);
console.log('Auftrag:', S.auftrag(s).map(z => z.text + ' ' + z.wert + '/' + z.ziel).join(', '));
console.log('Gebäude:', Object.entries(s.plaetze).map(([id, p]) => p.b + p.lvl).join(' '));
for (const id in s.reich.posten) { const o = s.reich.posten[id]; console.log(id, 'Stufe', o.stufe, 'Einwohner', S.postenEinwohner(o), 'Zufrieden', Math.round(o.zufrieden * 100) + ' %', 'Karren', o.karren, 'geliefert', Math.round(o.gesamt.geliefert), 'Waren', JSON.stringify(Object.fromEntries(Object.entries(o.waren).map(([k, v]) => [k, Math.round(v)]))), 'Gebäude', Object.values(o.plaetze).map(p => p.b + p.lvl).join(' ')); }
if (s.ueberfall && s.ueberfall.zahl) { const B = s.ueberfall.berichte; console.log('Überfälle', s.ueberfall.zahl, 'abgewehrt', s.gesamt.abgewehrt || 0, 'letzte:', B.map(b => b.name + ' ' + b.staerke + '/' + b.verteidigung + (b.sieg ? ' ✓' : ' ✗' + (b.schaden ? ' Schaden' : ''))).join(', ')); }
if (process.argv.includes('-d')) { const z = s.zuletzt; console.log('Erfüllung', JSON.stringify(z.erfuellung), '\nZustand', JSON.stringify(z.zustand), '\nProd', JSON.stringify(z.prod), '\nWaren', JSON.stringify(s.waren), '\nFehlt', JSON.stringify(z.hausFehlt), '\nGebiete', JSON.stringify(s.gebiete), '\nFreie Plätze', D.PLAETZE.filter(p => !s.plaetze[p.id] && S.platzOffen(s, p)).map(p => p.id).join(' ')); }
if (process.argv.includes('-w')) console.log('Waren', JSON.stringify(Object.fromEntries(Object.entries(s.waren).map(([k, v]) => [k, Math.round(v)]))), 'Lager', S.lagerPlatz(s), 'Burg', JSON.stringify(s.plaetze.burg), 'Prod', JSON.stringify(Object.fromEntries(Object.entries(s.zuletzt.prod).map(([k, v]) => [k, +(v * 60).toFixed(1)]))));
