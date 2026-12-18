// Burgwerk – Spiellogik ohne Anzeige. Läuft im Browser und in Node (Tests, Balance).
(function (root) {
const D = typeof module !== 'undefined' ? require('./daten.js') : root.DATEN;
const { CFG, WAREN, PREISE, RAENGE, GEBAEUDE, PLAETZE, GEBIETE, KETTEN, AUFTRAEGE } = D;

function neu(jetzt) {
  const s = { v: CFG.version, t: jetzt, gold: CFG.start.gold, waren: {}, plaetze: {}, zufrieden: 0.5, rang: 0,
    gebiete: {}, unmut: 0, gesamt: { gold: 0, markt: 0 }, auftragFertig: false, zuletzt: null, markt: {} };
  for (const w in WAREN) { s.waren[w] = CFG.start.waren[w] || 0; s.gesamt[w] = 0; }
  for (const id in CFG.start.gebaeude) { const [b, l] = CFG.start.gebaeude[id]; s.plaetze[id] = { b, lvl: l, bau: null, pause: false }; }
  return s;
}

// Alte Spielstände auf den neuen Stand bringen
function pruefen(s, jetzt) {
  const n = neu(jetzt);
  if (!s || typeof s !== 'object' || !s.plaetze) return n;
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  if (!s.waren) s.waren = {};
  if (!s.gesamt) s.gesamt = {};
  for (const w in WAREN) { if (typeof s.waren[w] !== 'number') s.waren[w] = 0; if (typeof s.gesamt[w] !== 'number') s.gesamt[w] = 0; }
  if (typeof s.gesamt.gold !== 'number') s.gesamt.gold = 0;
  if (typeof s.gesamt.markt !== 'number') s.gesamt.markt = 0;
  if (!s.markt || typeof s.markt !== 'object') s.markt = {};
  for (const id in s.plaetze) if (!GEBAEUDE[s.plaetze[id].b]) delete s.plaetze[id];
  s.v = CFG.version;
  return s;
}

const platz = id => PLAETZE.find(p => p.id === id);
const stufe = (arr, lvl) => (arr && lvl > 0 ? arr[Math.min(lvl, arr.length) - 1] : 0);
const rang = s => RAENGE[s.rang] || RAENGE[0];

function lagerPlatz(s) { const l = s.plaetze.lager; return stufe(GEBAEUDE.lagerhaus.platzLager, l ? l.lvl : 1); }
function istFachwerk(p) { return p.b === 'huette' && !!p.fw; }
function istBuergerhaus(p) { return p.b === 'huette' && !!p.bh; }
function hausEinwohner(p) { const g = GEBAEUDE[p.b]; return stufe(p.bh ? g.einwohner3 : p.fw ? g.einwohner2 : g.einwohner, p.lvl); }
function hauser(s) { return Object.keys(s.plaetze).filter(id => s.plaetze[id].b === 'huette' && s.plaetze[id].lvl > 0).sort(); }

// Anteil der Einwohner, die wegen Unzufriedenheit weggezogen sind
function wegzug(s) {
  const u = CFG.unmut;
  if (s.unmut <= u.wegzugAb) return 0;
  return Math.min(u.wegzugMax, u.wegzugMax * (s.unmut - u.wegzugAb) / (u.wegzugVoll - u.wegzugAb));
}
function wohnplaetze(s) { let n = 0; for (const id of hauser(s)) n += hausEinwohner(s.plaetze[id]); return n; }
function einwohner(s) { return Math.floor(wohnplaetze(s) * (1 - wegzug(s))); }
function streik(s) { return s.unmut > CFG.unmut.streikAb; }

function dienst(s, art) {
  let n = 0;
  for (const id in s.plaetze) { const p = s.plaetze[id], g = GEBAEUDE[p.b]; if (g.dienst === art) n += stufe(g.versorgt, p.lvl); }
  return n;
}

// Reihenfolge: Rohstoffe vor Weiterverarbeitung, damit Waren im selben Schritt weiterfließen
function kettenStufe(ware) { for (const k in KETTEN) { const i = KETTEN[k].indexOf(ware); if (i >= 0) return i; } return 0; }

// Arbeiter automatisch verteilen: nach Priorität (Nahrung zuerst). Pausierte Betriebe bekommen keine.
function verteilen(s) {
  let frei = einwohner(s);
  const betriebe = Object.keys(s.plaetze).filter(id => { const p = s.plaetze[id]; return GEBAEUDE[p.b].arbeiter && p.lvl > 0; })
    .sort((a, b) => (GEBAEUDE[s.plaetze[a].b].prio - GEBAEUDE[s.plaetze[b].b].prio) || a.localeCompare(b));
  const out = {};
  for (const id of betriebe) {
    const p = s.plaetze[id], bedarf = stufe(GEBAEUDE[p.b].arbeiter, p.lvl);
    const hat = p.pause ? 0 : Math.min(bedarf, frei);
    frei -= hat; out[id] = { hat, bedarf };
  }
  return { arbeit: out, frei };
}

// Mögliche Raten pro Minute bei aktueller Besetzung (ohne Rohstoffmangel)
function raten(s) {
  const { arbeit, frei } = verteilen(s);
  const moeglich = {}, f = streik(s) ? CFG.unmut.streikFaktor : 1;
  for (const id in arbeit) { const p = s.plaetze[id], a = arbeit[id]; moeglich[id] = a.bedarf ? stufe(GEBAEUDE[p.b].prod, p.lvl) * a.hat / a.bedarf * f : 0; }
  const ew = einwohner(s), verbrauch = {}, v = rang(s).verbrauch || {};
  for (const w in v) verbrauch[w] = ew * v[w];
  return { arbeit, frei, ew, moeglich, verbrauch };
}

function steuer(s, ew) { return ew * CFG.steuerProEinwohner * (CFG.steuerFaktor[0] + CFG.steuerFaktor[1] * s.zufrieden); }

function schritt(s, dt) {
  const m = dt / 60, cap = lagerPlatz(s);
  // Baustellen und Gebiete
  for (const id in s.plaetze) { const p = s.plaetze[id]; if (p.bau) { p.bau.rest -= dt; if (p.bau.rest <= 0) { p.lvl = p.bau.ziel; p.bau = null; } } }
  for (const id in s.gebiete) { const g = s.gebiete[id]; if (!g.fertig) { g.rest -= dt; if (g.rest <= 0) s.gebiete[id] = { fertig: true }; } }
  // Produktion
  const r = raten(s), prod = {}, proBetrieb = {}, zustand = {};
  for (const w in WAREN) prod[w] = 0;
  const ids = Object.keys(r.moeglich).sort((a, b) => kettenStufe(GEBAEUDE[s.plaetze[a].b].ware) - kettenStufe(GEBAEUDE[s.plaetze[b].b].ware) || a.localeCompare(b));
  for (const id of ids) {
    const p = s.plaetze[id], g = GEBAEUDE[p.b];
    if (p.pause) { zustand[id] = 'pause'; proBetrieb[id] = 0; continue; }
    let menge = r.moeglich[id] * m;
    const platzFrei = Math.max(0, cap - s.waren[g.ware]);
    if (menge > 0 && platzFrei < menge * 0.999) zustand[id] = 'voll';
    menge = Math.min(menge, platzFrei);
    for (const w in (g.ein || {})) {
      const moeglichEin = s.waren[w] / g.ein[w];
      if (moeglichEin < menge * 0.999) { menge = moeglichEin; zustand[id] = 'mangel:' + w; }
    }
    if (r.moeglich[id] === 0 && !zustand[id]) zustand[id] = 'arbeiter';
    menge = Math.max(0, menge);
    for (const w in (g.ein || {})) s.waren[w] = Math.max(0, s.waren[w] - menge * g.ein[w]);
    s.waren[g.ware] += menge; s.gesamt[g.ware] += menge;
    prod[g.ware] += menge / m; proBetrieb[id] = menge / m;
  }
  // Verbrauch und Wünsche
  const ew = r.ew, wunsch = rang(s).wuensche, gedeckt = {}, verbraucht = {};
  for (const w in r.verbrauch) {
    const bedarf = r.verbrauch[w] * m, genommen = Math.min(bedarf, s.waren[w]);
    s.waren[w] -= genommen; verbraucht[w] = genommen / m;
    gedeckt[w] = bedarf > 0 ? genommen / bedarf : 1;
  }
  // Taverne schenkt Bier aus: versorgt bis zu ihrer Größe, solange Bier da ist
  let bierGedeckt = 1;
  const tav = dienst(s, 'taverne');
  if (tav > 0) {
    const bedarf = Math.min(tav, ew) * CFG.bierProEinwohner * m, genommen = Math.min(bedarf, s.waren.bier);
    s.waren.bier -= genommen; verbraucht.bier = (verbraucht.bier || 0) + genommen / m;
    bierGedeckt = bedarf > 0 ? genommen / bedarf : 1;
    if (bierGedeckt < 0.999) for (const id in s.plaetze) if (s.plaetze[id].b === 'taverne' && s.plaetze[id].lvl > 0) zustand[id] = 'mangel:bier';
  }
  const erfuellung = {};
  for (const k in wunsch) {
    if (k === 'taverne') erfuellung[k] = ew ? Math.min(1, tav / ew) * (tav > 0 ? bierGedeckt : 0) : 1;
    else if (k === 'wasser' || k === 'kapelle') erfuellung[k] = ew ? Math.min(1, dienst(s, k) / ew) : 1;
    else erfuellung[k] = ew ? (gedeckt[k] ?? 1) : 1;
  }
  let ziel = 0; for (const k in wunsch) ziel += wunsch[k] * erfuellung[k];
  s.zufrieden += (ziel - s.zufrieden) * Math.min(1, dt / CFG.zufriedenheitTraegheit);
  // Häuser wachsen einzeln (ab Dorf): die ersten n Häuser sind versorgt.
  // Stufe 1 Fachwerkhaus braucht rang.haus, Stufe 2 Bürgerhaus zusätzlich rang.haus2.
  const R = rang(s), hs = hauser(s), versorgtHaus = {}, hausFehlt = {};
  const anteilVon = w => (w === 'taverne' ? (erfuellung.taverne ?? 0) : (gedeckt[w] ?? 0));
  if (R.haus) {
    const a1 = Math.min(...R.haus.map(anteilVon)), n1 = Math.floor(a1 * hs.length + 1e-9);
    const w2 = R.haus2 ? R.haus.concat(R.haus2) : null;
    const a2 = w2 ? Math.min(...w2.map(anteilVon)) : 0, n2 = w2 ? Math.floor(a2 * hs.length + 1e-9) : 0;
    const fehlt = (ws, i, n) => i < n ? null : ws.reduce((x, w) => anteilVon(w) < anteilVon(x) ? w : x, ws[0]);
    hs.forEach((id, i) => {
      const p = s.plaetze[id], ok1 = i < n1, ok2 = i < n2;
      // Stufe 1
      if (!p.bh) {
        p.hz = (p.hz || 0) + (ok1 ? dt : -dt);
        if (!p.fw) { if (p.hz >= CFG.hausAufstieg) { p.fw = true; p.hz = 0; } else p.hz = Math.max(0, p.hz); }
        else { if (p.hz <= -CFG.hausAbstieg) { p.fw = false; p.hz = 0; } else p.hz = Math.min(0, p.hz); }
      }
      // Stufe 2 (nur Fachwerkhäuser)
      if (w2 && p.fw) {
        p.hz2 = (p.hz2 || 0) + (ok2 ? dt : -dt);
        if (!p.bh) { if (p.hz2 >= CFG.hausAufstieg) { p.bh = true; p.hz2 = 0; } else p.hz2 = Math.max(0, p.hz2); }
        else { if (p.hz2 <= -CFG.hausAbstieg) { p.bh = false; p.hz2 = 0; } else p.hz2 = Math.min(0, p.hz2); }
      } else if (!w2 && p.bh) { p.bh = false; p.hz2 = 0; }
      const ziel2 = w2 && p.fw;
      versorgtHaus[id] = ziel2 ? ok2 : ok1;
      hausFehlt[id] = ziel2 ? fehlt(w2, i, n2) : fehlt(R.haus, i, n1);
    });
  }
  // Markt: verkauft, was über der Grenze liegt
  let marktGold = 0; const marktVerkauf = {};
  let kapaz = 0; for (const id in s.plaetze) { const p = s.plaetze[id]; if (p.b === 'markt') kapaz += stufe(GEBAEUDE.markt.verkauf, p.lvl); }
  if (kapaz > 0) {
    const ueber = {}; let summe = 0;
    for (const w in s.markt) { const g = CFG.marktGrenze[s.markt[w]]; if (g == null || !WAREN[w]) continue; const u = s.waren[w] - g * cap; if (u > 0) { ueber[w] = u; summe += u; } }
    const menge = Math.min(kapaz * m, summe);
    for (const w in ueber) { const x = menge * ueber[w] / summe; s.waren[w] -= x; marktVerkauf[w] = x / m; marktGold += x * (PREISE[w] || 0); }
  }
  s.gold += marktGold; s.gesamt.markt += marktGold; s.gesamt.gold += marktGold;
  // Unmut
  const u = CFG.unmut;
  if (s.zufrieden < u.grenze) s.unmut += dt; else if (s.zufrieden >= u.erholung) s.unmut = Math.max(0, s.unmut - 2 * dt);
  // Steuern
  const gold = steuer(s, ew) * m;
  s.gold += gold; s.gesamt.gold += gold;
  s.zuletzt = { prod, proBetrieb, zustand, verbraucht, erfuellung, versorgtHaus, hausFehlt, gold: gold / m, marktGold: marktGold / m, marktVerkauf };
  if (!s.auftragFertig && auftrag(s).length && auftrag(s).every(z => z.ok)) s.auftragFertig = true;
}

function vorspulen(s, sekunden, schrittweite = 5) {
  while (sekunden > 1e-9) { const d = Math.min(schrittweite, sekunden); schritt(s, d); sekunden -= d; }
}

function kosten(b, lvl) { const g = GEBAEUDE[b]; return (g.kosten && g.kosten[lvl - 1]) || {}; }
function bauzeit(b, lvl) { const g = GEBAEUDE[b]; return (g.zeit && g.zeit[lvl - 1]) || 0; }
function hat(s, r) { return r === 'gold' ? s.gold : (s.waren[r] || 0); }
function bezahlbar(s, k) { for (const r in k) if (hat(s, r) < k[r]) return false; return true; }
function fehlend(s, k) { const f = []; for (const r in k) if (hat(s, r) < k[r]) f.push(r); return f; }
function zahlen(s, k) { for (const r in k) { if (r === 'gold') s.gold -= k[r]; else s.waren[r] -= k[r]; } }
function zuWenig(s, k) {
  const f = fehlend(s, k);
  if (f.includes('bretter') && s.rang < 1) return 'Braucht Bretter (ab Dorf)';
  return 'Zu wenig ' + f.map(r => r === 'gold' ? 'Gold' : WAREN[r].name).join(', ');
}

// Ist der Bauplatz nutzbar?
function platzOffen(s, pl) {
  if (pl.ab && s.rang < pl.ab) return false;
  if (pl.gebiet && !(s.gebiete[pl.gebiet] && s.gebiete[pl.gebiet].fertig)) return false;
  return true;
}
function kannBauen(s, platzId, b) {
  const pl = platz(platzId), g = GEBAEUDE[b];
  if (!pl || !g || g.fest) return 'Unbekannt';
  if (pl.ab && s.rang < pl.ab) return 'Ab Rang ' + RAENGE[pl.ab].name;
  if (!platzOffen(s, pl)) return 'Gebiet noch nicht erschlossen';
  if (g.ab && s.rang < g.ab) return 'Ab Rang ' + RAENGE[g.ab].name;
  if (s.plaetze[platzId]) return 'Platz ist belegt';
  if (g.platz !== pl.typ) return 'Passt nicht auf diesen Platz';
  if (!bezahlbar(s, kosten(b, 1))) return zuWenig(s, kosten(b, 1));
  return null;
}
function bauen(s, platzId, b) {
  const f = kannBauen(s, platzId, b); if (f) return f;
  zahlen(s, kosten(b, 1));
  s.plaetze[platzId] = { b, lvl: 0, bau: { ziel: 1, rest: bauzeit(b, 1), gesamt: bauzeit(b, 1) }, pause: false };
  return null;
}
function kannAusbauen(s, platzId) {
  const p = s.plaetze[platzId]; if (!p) return 'Leer';
  const g = GEBAEUDE[p.b];
  if (!g.kosten) return 'Kann nicht ausgebaut werden';
  if (p.bau) return 'Wird gerade gebaut';
  if (p.lvl >= 5) return 'Höchste Stufe erreicht';
  const k = kosten(p.b, p.lvl + 1);
  if (!bezahlbar(s, k)) return zuWenig(s, k);
  return null;
}
function ausbauen(s, platzId) {
  const f = kannAusbauen(s, platzId); if (f) return f;
  const p = s.plaetze[platzId], z = p.lvl + 1;
  zahlen(s, kosten(p.b, z));
  p.bau = { ziel: z, rest: bauzeit(p.b, z), gesamt: bauzeit(p.b, z) };
  return null;
}
function marktSetzen(s, ware, st) { if (WAREN[ware] && [0, 1, 2].includes(st)) s.markt[ware] = st; }
function pause(s, platzId) { const p = s.plaetze[platzId]; if (p && GEBAEUDE[p.b].arbeiter) p.pause = !p.pause; }

// Gebiete
function kannErschliessen(s, id) {
  const g = GEBIETE[id]; if (!g) return 'Unbekannt';
  if (s.gebiete[id]) return s.gebiete[id].fertig ? 'Schon erschlossen' : 'Wird gerade erkundet';
  if (g.gesperrt || s.rang < g.ab) return 'Ab Rang ' + RAENGE[g.ab].name;
  if (!bezahlbar(s, g.kosten)) return zuWenig(s, g.kosten);
  return null;
}
function erschliessen(s, id) {
  const f = kannErschliessen(s, id); if (f) return f;
  zahlen(s, GEBIETE[id].kosten);
  s.gebiete[id] = { rest: GEBIETE[id].zeit, gesamt: GEBIETE[id].zeit };
  return null;
}

// Aufträge und Aufstieg
function auftrag(s) {
  const a = AUFTRAEGE[s.rang]; if (!a) return [];
  const wert = id => {
    if (id === 'einwohner') return einwohner(s);
    if (id === 'zufrieden') return Math.round(s.zufrieden * 100);
    if (id === 'lager') return s.plaetze.lager ? s.plaetze.lager.lvl : 0;
    if (id === 'fachwerk') return hauser(s).filter(h => s.plaetze[h].fw).length;
    if (id === 'buergerhaus') return hauser(s).filter(h => s.plaetze[h].bh).length;
    if (id === 'gebiete') return Object.values(s.gebiete).filter(g => g.fertig).length;
    if (id.startsWith('gesamt.')) return Math.floor(s.gesamt[id.slice(7)] || 0);
    return 0;
  };
  return a.ziele.map(z => { const w = wert(z.id); return { ...z, wert: w, ok: w >= z.ziel }; });
}
function kannAufsteigen(s) {
  if (!s.auftragFertig) return 'Auftrag noch nicht erfüllt';
  const n = RAENGE[s.rang + 1];
  if (!n || !n.wuensche) return 'Der nächste Rang kommt mit dem nächsten Update';
  return null;
}
function aufsteigen(s) {
  const f = kannAufsteigen(s); if (f) return f;
  s.rang++; s.auftragFertig = false;
  return null;
}

// Spiel auf "jetzt" bringen; gibt Offline-Zusammenfassung zurück
function aufholen(s, jetzt) {
  const weg = Math.max(0, (jetzt - s.t) / 1000), max = CFG.offlineMaxStunden * 3600;
  const zeit = Math.min(weg, max);
  const vorher = { gold: s.gold, ...s.waren };
  vorspulen(s, zeit, 10);
  s.t = jetzt;
  const plus = { gold: s.gold - vorher.gold }; for (const w in WAREN) plus[w] = s.waren[w] - vorher[w];
  return { weg, zeit, gekappt: weg > max, plus };
}

const SPIEL = { neu, pruefen, schritt, vorspulen, aufholen, raten, verteilen, einwohner, wohnplaetze, wegzug, streik, dienst, lagerPlatz, steuer,
  kosten, bauzeit, bezahlbar, kannBauen, bauen, kannAusbauen, ausbauen, pause, auftrag, platz, platzOffen, rang, hauser, hausEinwohner, istFachwerk, istBuergerhaus, marktSetzen,
  kannErschliessen, erschliessen, kannAufsteigen, aufsteigen };
if (typeof module !== 'undefined') module.exports = SPIEL; else root.SPIEL = SPIEL;
})(this);
