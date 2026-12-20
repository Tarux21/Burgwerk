// Burgwerk – Spiellogik ohne Anzeige. Läuft im Browser und in Node (Tests, Balance).
(function (root) {
const D = typeof module !== 'undefined' ? require('./daten.js') : root.DATEN;
const { EINSTIEG, PRIVILEGIEN, CFG, WAREN, PREISE, RAENGE, GEBAEUDE, PLAETZE, GEBIETE, KETTEN, AUFTRAEGE, POSTEN, POSTEN_AUFTRAEGE } = D;

function neu(jetzt) {
  const s = { v: CFG.version, t: jetzt, gold: CFG.start.gold, waren: {}, plaetze: {}, zufrieden: 0.5, rang: 0,
    gebiete: {}, unmut: 0, gesamt: { gold: 0, markt: 0, kosten: 0, geliefert: 0 }, auftragFertig: false, zuletzt: null, markt: {}, kontor: {},
    uhr: 0, zufall: 12345, ueberfall: { naechster: CFG.ueberfall.erster, zahl: 0, kommt: null, berichte: [], ungelesen: 0 },
    kalender: 0, gemeldet: { vor: -1, beginn: -1 }, ereignis: neuesEreignis(), reich: { posten: {}, karrenGekauft: 0 }, privilegien: {}, kasseFehlt: 0, dynastie: null, chronik: null, einstieg: { schritt: 0 } };
  s.chronik = chronikNeu(s, 'rang');
  for (const id in PRIVILEGIEN) s.privilegien[id] = 0;
  for (const w in WAREN) { s.waren[w] = CFG.start.waren[w] || 0; s.gesamt[w] = 0; }
  for (const id in CFG.start.gebaeude) { const [b, l] = CFG.start.gebaeude[id]; s.plaetze[id] = { b, lvl: l, bau: null, pause: false }; }
  return s;
}

function neuesEreignis() { return { sitzung: 0, naechstes: CFG.ereignisse.erstes, haendler: null, haendlerZuletzt: -1e12, effekte: [], festPause: 0, baumeister: false }; }

// Ausbaustufe und Baustelle eines Platzes absichern
const eigen = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const istBau = b => typeof b === 'string' && eigen(GEBAEUDE, b);
const PLATZ_IDS = new Set(PLAETZE.map(p => p.id));
const ERLAUBT = new Set(['gespeichert', 'waffenOk']);
function platzPruefen(p) {
  const max = maxStufe(p.b); p.lvl = Math.max(GEBAEUDE[p.b].fest ? 1 : 0, Math.min(max, Math.floor(Number.isFinite(p.lvl) ? p.lvl : p.lvl === Infinity ? max : 0)));
  if (p.bau && (typeof p.bau !== 'object' || !Number.isFinite(p.bau.rest) || !Number.isFinite(p.bau.ziel))) p.bau = null;
  if (p.bau) { p.bau.ziel = Math.max(1, Math.min(max, Math.floor(p.bau.ziel))); if (!Number.isFinite(p.bau.gesamt) || p.bau.gesamt <= 0) p.bau.gesamt = Math.max(1, p.bau.rest); }
}
// Alle Zahlen im Stand endlich und in vernünftiger Größe halten
function zahlenBegrenzen(o, tiefe = 0) {
  if (tiefe > 8 || !o || typeof o !== 'object') return;
  for (const k in o) { const v = o[k]; if (typeof v === 'number') { if (!Number.isFinite(v)) o[k] = 0; else if (Math.abs(v) > 1e15) o[k] = Math.sign(v) * 1e15; } else if (v && typeof v === 'object') zahlenBegrenzen(v, tiefe + 1); }
}
// Alte Spielstände auf den neuen Stand bringen
function pruefen(s, jetzt) {
  const n = neu(jetzt);
  if (!s || typeof s !== 'object' || !s.plaetze) return n;
  const ohneChronik = !s.chronik || typeof s.chronik !== 'object';
  for (const k of Object.keys(s)) if (!eigen(n, k) && !ERLAUBT.has(k)) delete s[k]; // Unbekanntes weg (auch __proto__-Schlüssel)
  // Ältere Spielstände kennen die ersten Schritte nicht: wer schon weiter ist, hat sie hinter sich
  if (s.einstieg === undefined && s.plaetze && typeof s.plaetze === 'object' && (s.rang > 0 || Object.keys(s.plaetze).length > 4)) s.einstieg = { schritt: EINSTIEG.length };
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  for (const k in n) if (n[k] && typeof n[k] === 'object' && (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k]) !== Array.isArray(n[k]))) s[k] = n[k];
  // Alte Spielstände: Die Chronik beginnt jetzt (ohne Vergangenheit)
  if (ohneChronik) s.chronik = chronikNeu(s, 'beginn');
  if (!s.waren) s.waren = {};
  if (!s.gesamt) s.gesamt = {};
  for (const w in WAREN) { if (typeof s.waren[w] !== 'number') s.waren[w] = 0; if (typeof s.gesamt[w] !== 'number') s.gesamt[w] = 0; }
  if (typeof s.gesamt.gold !== 'number') s.gesamt.gold = 0;
  if (typeof s.gesamt.markt !== 'number') s.gesamt.markt = 0;
  if (!s.markt || typeof s.markt !== 'object') s.markt = {};
  if (!s.kontor || typeof s.kontor !== 'object') s.kontor = {};
  if (!s.ueberfall || typeof s.ueberfall !== 'object') s.ueberfall = n.ueberfall;
  if (!Array.isArray(s.ueberfall.berichte)) s.ueberfall.berichte = [];
  for (const k of ['naechster', 'zahl', 'ungelesen']) if (!Number.isFinite(s.ueberfall[k])) s.ueberfall[k] = n.ueberfall[k];
  // Zahlen absichern (z. B. aus eingefügtem Text)
  const zahlOk = (k, d, min, max) => { if (!Number.isFinite(s[k])) s[k] = d; if (min !== undefined) s[k] = Math.min(max, Math.max(min, s[k])); };
  zahlOk('gold', n.gold); zahlOk('zufrieden', n.zufrieden, 0, 1); zahlOk('rang', 0, 0, RAENGE.length - 1); s.rang = Math.floor(s.rang); zahlOk('unmut', 0);
  for (const w in s.waren) if (!Number.isFinite(s.waren[w])) s.waren[w] = 0;
  if (!s.chronik.eintraege || !Array.isArray(s.chronik.eintraege)) s.chronik.eintraege = [];
  { const r = chronikNeu(s, 'beginn').rekorde; if (!s.chronik.rekorde || typeof s.chronik.rekorde !== 'object') s.chronik.rekorde = r; for (const k in r) if (!Number.isFinite(s.chronik.rekorde[k])) s.chronik.rekorde[k] = r[k]; }
  if (s.dynastie && (typeof s.dynastie !== 'object' || !Number.isFinite(s.dynastie.nr) || !s.dynastie.start || typeof s.dynastie.start !== 'object')) s.dynastie = dynastieNeu(s, 1, (s.dynastie && Number.isFinite(s.dynastie.sterne)) ? s.dynastie.sterne : 0);
  if (s.dynastie && !Number.isFinite(s.dynastie.sterne)) s.dynastie.sterne = 0;
  if (s.dynastie) { s.dynastie.nr = Math.max(1, Math.min(10000, Math.floor(s.dynastie.nr))); s.dynastie.sterne = Math.max(0, Math.min(10000, Math.floor(s.dynastie.sterne))); }
  if (s.rang >= CFG.dynastie.ab && !s.dynastie) s.dynastie = dynastieNeu(s, 1, 0);
  if (typeof s.uhr !== 'number') s.uhr = 0;
  if (typeof s.zufall !== 'number') s.zufall = 12345;
  if (typeof s.kalender !== 'number') s.kalender = 0;
  if (!s.gemeldet || typeof s.gemeldet !== 'object') s.gemeldet = { vor: -1, beginn: -1 };
  { const n = Number(s.einstieg.schritt); s.einstieg = { schritt: Number.isFinite(n) ? Math.max(0, Math.min(EINSTIEG.length, Math.floor(n))) : 0 }; }
  if (!s.ereignis || typeof s.ereignis !== 'object') s.ereignis = neuesEreignis();
  { const e = neuesEreignis(); for (const k in e) if (s.ereignis[k] === undefined) s.ereignis[k] = e[k]; if (!Array.isArray(s.ereignis.effekte)) s.ereignis.effekte = []; }
  if (!s.reich || typeof s.reich !== 'object') s.reich = { posten: {}, karrenGekauft: 0 };
  if (!s.reich.posten || typeof s.reich.posten !== 'object' || Array.isArray(s.reich.posten)) s.reich.posten = {};
  if (typeof s.reich.karrenGekauft !== 'number') s.reich.karrenGekauft = 0;
  for (const id of Object.keys(s.reich.posten)) if (!eigen(POSTEN, id) || !s.reich.posten[id] || typeof s.reich.posten[id] !== 'object') delete s.reich.posten[id]; else postenPruefen(s.reich.posten[id], id);
  if (typeof s.gesamt.geliefert !== 'number') s.gesamt.geliefert = 0;
  if (typeof s.gesamt.kosten !== 'number') s.gesamt.kosten = 0;
  if (!s.privilegien || typeof s.privilegien !== 'object') s.privilegien = {};
  for (const id in PRIVILEGIEN) if (typeof s.privilegien[id] !== 'number') s.privilegien[id] = 0;
  if (typeof s.kasseFehlt !== 'number') s.kasseFehlt = 0;
  delete s._offline;
  for (const id of Object.keys(s.plaetze)) if (!PLATZ_IDS.has(id) || !s.plaetze[id] || typeof s.plaetze[id] !== 'object' || !istBau(s.plaetze[id].b)) delete s.plaetze[id]; else platzPruefen(s.plaetze[id]);
  if (!Number.isFinite(s.kalender) || s.kalender < 0) s.kalender = 0;
  if (!Number.isFinite(s.uhr) || s.uhr < 0) s.uhr = 0;
  // Überfall-Berichte und Chronik: nur erwartete Felder und Typen (sie werden als Text angezeigt)
  const zl = (x, d = 0) => Number.isFinite(x) ? x : d, tx = x => typeof x === 'string' ? x.slice(0, 60) : '';
  s.ueberfall.berichte = s.ueberfall.berichte.filter(b => b && typeof b === 'object').slice(0, 10).map(b => {
    const raub = {}; if (b.raub && typeof b.raub === 'object') for (const w in b.raub) if ((WAREN[w] || w === 'gold') && Number.isFinite(b.raub[w])) raub[w] = b.raub[w];
    return { uhr: zl(b.uhr), art: tx(b.art), name: tx(b.name), staerke: Math.round(zl(b.staerke)), verteidigung: Math.round(zl(b.verteidigung)), sieg: !!b.sieg, raub, anteil: Number.isFinite(b.anteil) ? Math.max(0, Math.min(1, b.anteil)) : 0, schaden: typeof b.schaden === 'string' && PLATZ_IDS.has(b.schaden) ? b.schaden : null };
  });
  if (s.ueberfall.kommt && (typeof s.ueberfall.kommt !== 'object' || !Number.isFinite(s.ueberfall.kommt.rest))) s.ueberfall.kommt = null;
  if (s.ueberfall.kommt) { const k = s.ueberfall.kommt; k.name = tx(k.name); k.art = tx(k.art); k.staerke = Math.round(zl(k.staerke, 15)); }
  s.chronik.eintraege = s.chronik.eintraege.filter(e => e && typeof e === 'object').map(e => ({ art: tx(e.art), rang: Math.max(0, Math.min(RAENGE.length - 1, Math.floor(zl(e.rang)))), uhr: zl(e.uhr), ...(e.titel !== undefined ? { titel: tx(e.titel) } : {}), ...(e.sterne !== undefined ? { sterne: zl(e.sterne) } : {}) }));
  zahlenBegrenzen(s);
  if (!s.gebiete || typeof s.gebiete !== 'object') s.gebiete = {};
  for (const id of Object.keys(s.gebiete)) if (!eigen(GEBIETE, id) || !s.gebiete[id] || typeof s.gebiete[id] !== 'object') delete s.gebiete[id];
    else { const g = s.gebiete[id]; if (g.fertig) s.gebiete[id] = { fertig: true }; else { if (!Number.isFinite(g.rest)) g.rest = 0; if (!Number.isFinite(g.gesamt) || g.gesamt <= 0) g.gesamt = Math.max(1, g.rest); } }
  s.v = CFG.version;
  return s;
}

const platz = id => PLAETZE.find(p => p.id === id);
const stufe = (arr, lvl) => (arr && lvl > 0 ? arr[Math.min(lvl, arr.length) - 1] : 0);
const rang = s => RAENGE[s.rang] || RAENGE[0];
// Fisch zählt erst als Wunsch, wenn das Fischerdorf steht; die übrigen Wünsche rücken dafür etwas zusammen
function fischAktiv(s) { const o = s.reich && s.reich.posten.fischerdorf; return s.rang >= CFG.reich.ab && !!o && !o.gruendung; }
function wuensche(s) {
  const w = rang(s).wuensche; if (!fischAktiv(s)) return w;
  const fw = CFG.reich.fischWunsch, r = {}; for (const k in w) r[k] = w[k] * (1 - fw); r.fisch = fw; return r;
}

function lagerPlatz(s) { const l = s.plaetze.lager; return stufe(GEBAEUDE.lagerhaus.platzLager, l ? l.lvl : 1) * (1 + effektSumme(s, 'lager') + privileg(s, 'lager')); }

// Zeitlich begrenzte Wirkungen (Feste, Händler, Unglücke)
function effekte(s) { return (s.ereignis && s.ereignis.effekte || []).filter(e => e.bis > s.uhr); }
function effektSumme(s, art) { let w = 0; for (const e of effekte(s)) if (e.art === art) w += e.wert; return w; }
function effektFaktor(s, art) { let f = 1; for (const e of effekte(s)) if (e.art === art) f *= e.wert; return f; }

// Jahreszeiten: s.kalender zählt die Spielzeit seit dem ersten Frühling
const JZ = CFG.jahreszeiten;
function jahreszeit(s) {
  const n = Math.floor((s.kalender || 0) / JZ.dauer);
  return { n, idx: n % 4, name: JZ.namen[n % 4], jahr: Math.floor(n / 4) + 1, woche: n + 1, rest: (n + 1) * JZ.dauer - (s.kalender || 0), aktiv: s.rang >= JZ.ab };
}
function felderFaktor(s) { return (s.rang >= JZ.ab ? JZ.felder[jahreszeit(s).idx] : 1) * effektFaktor(s, 'missernte'); }
function heizen(s) { return s.rang >= JZ.ab && jahreszeit(s).idx === 3; }
function istFachwerk(p) { return p.b === 'huette' && !!p.fw; }
function istBuergerhaus(p) { return p.b === 'huette' && !!p.bh; }
function istSteinhaus(p) { return p.b === 'huette' && !!p.sh; }
function istPatrizierhaus(p) { return p.b === 'huette' && !!p.ph; }
function istAdelshof(p) { return p.b === 'huette' && !!p.ah; }
function hausEinwohner(p) { const g = GEBAEUDE[p.b]; return stufe(p.ah ? g.einwohner6 : p.ph ? g.einwohner5 : p.sh ? g.einwohner4 : p.bh ? g.einwohner3 : p.fw ? g.einwohner2 : g.einwohner, p.lvl); }
const HAUS_F = ['fw', 'bh', 'sh', 'ph', 'ah'], HAUS_HZ = ['hz', 'hz2', 'hz3', 'hz4', 'hz5'];
// Welche Hausstufe gerade zählt: die nächste, die wachsen kann, sonst die höchste erreichte
function hausZiel(p, R) {
  const F = HAUS_F, W = [R.haus, R.haus2, R.haus3, R.haus4, R.haus5];
  for (let k = 0; k < F.length; k++) if (W[k] && !p[F[k]] && (k === 0 || p[F[k - 1]])) return k;
  let k = 0; while (k < F.length - 1 && W[k + 1] && p[F[k + 1]]) k++;
  return k;
}
function maxStufe(b) { const g = GEBAEUDE[b]; return g.kosten ? g.kosten.length : 1; }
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
const tiefe = {};
function kettenStufe(ware) {
  if (tiefe[ware] !== undefined) return tiefe[ware];
  tiefe[ware] = 0;
  const b = Object.keys(GEBAEUDE).find(k => GEBAEUDE[k].ware === ware), ein = b ? GEBAEUDE[b].ein : null;
  tiefe[ware] = ein ? 1 + Math.max(...Object.keys(ein).map(kettenStufe)) : 0;
  return tiefe[ware];
}

// Verteidigung: Bürgerwehr + Stadtmauer + Stadtwache (mit Waffen stärker)
function wachen(s) { const { arbeit } = verteilen(s); let n = 0; for (const id in arbeit) if (GEBAEUDE[s.plaetze[id].b].wache) n += arbeit[id].hat; return n; }
function verteidigungTeile(s) {
  let mauer = 0, burg = 0; for (const id in s.plaetze) { const p = s.plaetze[id], g = GEBAEUDE[p.b]; if (g.schutz && p.lvl > 0) { if (p.b === 'burg') burg += stufe(g.schutz, p.lvl); else mauer += stufe(g.schutz, p.lvl); } }
  const w = wachen(s), ok = s.waffenOk ?? 1, C = CFG.wache;
  return { buerger: s.rang >= 3 ? CFG.buergerwehr : 0, mauer, burg, wachen: w, wache: Math.round(w * (C.ohneWaffen + (C.mitWaffen - C.ohneWaffen) * ok)) };
}
function verteidigung(s) { const v = verteidigungTeile(s); return Math.round((v.buerger + v.mauer + v.burg + v.wache) * (1 + effektSumme(s, 'verteidigung') + grossBonus(s, 'verteidigungBonus')) * (1 - CFG.kasse.strafeVerteidigung * (s.kasseFehlt || 0))); }
// Großbauten: Bonus des erreichten Abschnitts, über alle Großbauten summiert
function grossBonus(s, art) { let w = 0; for (const id in s.plaetze) { const p = s.plaetze[id], g = GEBAEUDE[p.b]; if (g.gross && g[art]) w += stufe(g[art], p.lvl); } return w; }
function grossFertig(s) { return Object.values(s.plaetze).filter(p => GEBAEUDE[p.b].gross && p.lvl >= maxStufe(p.b)).length; }
// Privilegien
function privileg(s, art) { let w = 0; for (const id in PRIVILEGIEN) if (PRIVILEGIEN[id].art === art) w += ((s.privilegien && s.privilegien[id]) || 0) * PRIVILEGIEN[id].wert; return w; }
function privilegPreis(s, id) { const n = (s.privilegien && s.privilegien[id]) || 0; return CFG.privileg.preise[n] ?? null; }
function kannPrivileg(s, id) {
  const P = PRIVILEGIEN[id]; if (!P) return 'Unbekannt';
  const ab = P.ab ?? CFG.privileg.ab; if (s.rang < ab) return 'Ab Rang ' + RAENGE[ab].name;
  const preis = privilegPreis(s, id); if (preis == null) return 'Höchste Stufe erreicht';
  return s.gold >= preis ? null : 'Zu wenig Gold';
}
function privilegKaufen(s, id) { const f = kannPrivileg(s, id); if (f) return f; s.gold -= privilegPreis(s, id); s.privilegien[id]++; return null; }
// Stadtkasse: laufende Kosten in Gold pro Stunde
function kasse(s) {
  const K = CFG.kasse, r = { sold: 0, vogtei: 0, karren: 0, summe: 0 };
  if (s.rang < K.ab) return r;
  const v = verteidigungTeile(s);
  r.sold = (v.mauer + v.burg + v.wache) * K.sold;
  for (const o of Object.values((s.reich && s.reich.posten) || {})) { if (o.gruendung) continue; r.vogtei += o.stufe * K.vogtei; r.karren += o.karren * K.karren; }
  r.summe = r.sold + r.vogtei + r.karren;
  return r;
}
// Vorteile der Burg je nach Abschnitt
function burgStufe(s) { let l = 0; for (const id in s.plaetze) if (s.plaetze[id].b === 'burg') l = Math.max(l, s.plaetze[id].lvl); return l; }
function burgBonus(s, art) { return stufe(GEBAEUDE.burg[art], burgStufe(s)); }
function zufall(s) { s.zufall = (s.zufall * 1103515245 + 12345) % 2147483648; return s.zufall / 2147483648; }

// Arbeiter automatisch verteilen: nach Priorität (Nahrung zuerst). Pausierte Betriebe bekommen keine.
function verteilen(s) {
  let frei = einwohner(s);
  const betriebe = Object.keys(s.plaetze).filter(id => { const p = s.plaetze[id]; return GEBAEUDE[p.b].arbeiter && p.lvl > 0; })
    .sort((a, b) => (GEBAEUDE[s.plaetze[a].b].prio - GEBAEUDE[s.plaetze[b].b].prio) || a.localeCompare(b));
  const out = {};
  for (const id of betriebe) {
    const p = s.plaetze[id], bedarf = stufe(GEBAEUDE[p.b].arbeiter, p.lvl);
    const hat = p.pause || p.kaputt ? 0 : Math.min(bedarf, frei);
    frei -= hat; out[id] = { hat, bedarf };
  }
  return { arbeit: out, frei };
}

// Mögliche Raten pro Minute bei aktueller Besetzung (ohne Rohstoffmangel)
function raten(s) {
  const { arbeit, frei } = verteilen(s);
  const moeglich = {}, f = streik(s) ? CFG.unmut.streikFaktor : 1, ff = felderFaktor(s), seuche = effektFaktor(s, 'seuche');
  for (const id in arbeit) { const p = s.plaetze[id], a = arbeit[id]; if (!GEBAEUDE[p.b].ware) continue; moeglich[id] = a.bedarf && !p.kaputt ? stufe(GEBAEUDE[p.b].prod, p.lvl) * a.hat / a.bedarf * f * (JZ.felderWaren.includes(GEBAEUDE[p.b].ware) ? ff : 1) * seuche : 0; }
  const ew = einwohner(s), verbrauch = {}, v = rang(s).verbrauch || {};
  for (const w in v) verbrauch[w] = ew * v[w];
  if (fischAktiv(s)) verbrauch.fisch = ew * CFG.reich.fischVerbrauch;
  if (heizen(s)) verbrauch.holz = (verbrauch.holz || 0) + ew * JZ.heizholz;
  return { arbeit, frei, ew, moeglich, verbrauch };
}

function steuer(s, ew) { return ew * CFG.steuerProEinwohner * (CFG.steuerFaktor[0] + CFG.steuerFaktor[1] * s.zufrieden) * (1 + burgBonus(s, 'steuerBonus') + grossBonus(s, 'steuerBonus') + effektSumme(s, 'steuer')); }

function schritt(s, dt) {
  const m = dt / 60, cap = lagerPlatz(s);
  // Baustellen und Gebiete
  for (const id in s.plaetze) { const p = s.plaetze[id]; if (p.bau) { p.bau.rest -= dt; if (p.bau.rest <= 0) { p.lvl = p.bau.ziel; p.bau = null; } } }
  for (const id in s.gebiete) { const g = s.gebiete[id]; if (!g.fertig) { g.rest -= dt; if (g.rest <= 0) s.gebiete[id] = { fertig: true }; } }
  // Produktion
  const r = raten(s), prod = {}, proBetrieb = {}, zustand = {};
  for (const w in WAREN) prod[w] = 0;
  const ids = Object.keys(r.moeglich).sort((a, b) => kettenStufe(GEBAEUDE[s.plaetze[a].b].ware) - kettenStufe(GEBAEUDE[s.plaetze[b].b].ware) || a.localeCompare(b));
  // Stufe für Stufe: knappe Vorprodukte werden anteilig auf alle Verarbeiter verteilt
  const stufeVon = id => kettenStufe(GEBAEUDE[s.plaetze[id].b].ware);
  for (let a = 0; a < ids.length;) {
    let e = a; while (e < ids.length && stufeVon(ids[e]) === stufeVon(ids[a])) e++;
    const gruppe = ids.slice(a, e), wunschMenge = {}, bedarf = {};
    a = e;
    for (const id of gruppe) {
      const p = s.plaetze[id], g = GEBAEUDE[p.b];
      if (p.pause) { zustand[id] = 'pause'; proBetrieb[id] = 0; continue; }
      if (p.kaputt) { zustand[id] = 'kaputt'; proBetrieb[id] = 0; continue; }
      let menge = r.moeglich[id] * m;
      const platzFrei = Math.max(0, cap - s.waren[g.ware]);
      if (menge > 0 && platzFrei < menge * 0.999) zustand[id] = 'voll';
      wunschMenge[id] = Math.min(menge, platzFrei);
      for (const w in (g.ein || {})) bedarf[w] = (bedarf[w] || 0) + wunschMenge[id] * g.ein[w];
    }
    const anteil = {}; for (const w in bedarf) anteil[w] = bedarf[w] > 0 ? Math.min(1, s.waren[w] / bedarf[w]) : 1;
    for (const id in wunschMenge) {
      const g = GEBAEUDE[s.plaetze[id].b];
      let menge = wunschMenge[id];
      for (const w in (g.ein || {})) if (anteil[w] < 0.999 && menge > 0) { menge = Math.min(menge, wunschMenge[id] * anteil[w]); zustand[id] = 'mangel:' + w; }
      if (r.moeglich[id] === 0 && !zustand[id]) zustand[id] = 'arbeiter';
      menge = Math.max(0, menge);
      for (const w in (g.ein || {})) s.waren[w] = Math.max(0, s.waren[w] - menge * g.ein[w]);
      s.waren[g.ware] += menge; s.gesamt[g.ware] += menge;
      prod[g.ware] += menge / m; proBetrieb[id] = menge / m;
    }
  }
  // Reich: Außenposten arbeiten, Karren bringen Waren hin und her
  reichSchritt(s, dt, cap);
  // Kontor: Fernhändler verkaufen Wein und Salz bis zur eingestellten Grenze
  let kontorGold = 0; const kontorKauf = {};
  let kauf = 0; for (const id in s.plaetze) { const p = s.plaetze[id]; if (p.b === 'kontor') kauf += stufe(GEBAEUDE.kontor.kauf, p.lvl); }
  if (kauf > 0) {
    const fehlt = {}; let summe = 0;
    for (const w in CFG.kontor.preis) { const g = CFG.kontor.grenze[s.kontor[w] ?? 1]; if (g == null) continue; const f = g * cap - s.waren[w]; if (f > 0) { fehlt[w] = f; summe += f; } }
    const menge = Math.min(kauf * m, summe);
    for (const w in fehlt) {
      let x = menge * fehlt[w] / summe; const preis = CFG.kontor.preis[w];
      x = Math.max(0, Math.min(x, s.gold / preis));
      s.waren[w] += x; s.gold -= x * preis; kontorGold += x * preis; kontorKauf[w] = x / m;
    }
    s.gesamt.kontor = (s.gesamt.kontor || 0) + kontorGold;
  }
  // Verbrauch und Wünsche
  const ew = r.ew, wunsch = wuensche(s), gedeckt = {}, verbraucht = {};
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
  // Badehaus heizt mit Kohle
  let kohleGedeckt = 1;
  const bad = dienst(s, 'badehaus');
  if (bad > 0) {
    const bedarf = Math.min(bad, ew) * CFG.kohleProBadegast * m, genommen = Math.min(bedarf, s.waren.kohle);
    s.waren.kohle -= genommen; verbraucht.kohle = (verbraucht.kohle || 0) + genommen / m;
    kohleGedeckt = bedarf > 0 ? genommen / bedarf : 1;
    if (kohleGedeckt < 0.999) for (const id in s.plaetze) if (s.plaetze[id].b === 'badehaus' && s.plaetze[id].lvl > 0) zustand[id] = 'mangel:kohle';
  }
  // Stadtwache braucht Waffen
  const w = wachen(s);
  if (w > 0) {
    const bedarf = w * CFG.wache.waffen * m, genommen = Math.min(bedarf, s.waren.waffen);
    s.waren.waffen -= genommen; verbraucht.waffen = (verbraucht.waffen || 0) + genommen / m;
    s.waffenOk = bedarf > 0 ? genommen / bedarf : 1;
    if (s.waffenOk < 0.999) for (const id in s.plaetze) if (GEBAEUDE[s.plaetze[id].b].wache && s.plaetze[id].lvl > 0) zustand[id] = 'mangel:waffen';
  } else s.waffenOk = 1;
  const erfuellung = {};
  const istDienst = k => Object.values(GEBAEUDE).some(g => g.dienst === k);
  for (const k in wunsch) {
    if (k === 'taverne') erfuellung[k] = ew ? Math.min(1, tav / ew) * (tav > 0 ? bierGedeckt : 0) : 1;
    else if (k === 'badehaus') erfuellung[k] = ew ? Math.min(1, bad / ew) * (bad > 0 ? kohleGedeckt : 0) : 1;
    else if (istDienst(k)) erfuellung[k] = ew ? Math.min(1, dienst(s, k) / ew) : 1;
    else erfuellung[k] = ew ? (gedeckt[k] ?? 1) : 1;
  }
  let ziel = 0; for (const k in wunsch) ziel += wunsch[k] * erfuellung[k];
  if (heizen(s) && gedeckt.holz !== undefined) ziel -= JZ.frieren * (1 - gedeckt.holz);
  ziel = Math.max(0, Math.min(1, ziel + burgBonus(s, 'zufriedenBonus') + grossBonus(s, 'zufriedenBonus') + privileg(s, 'zufrieden') + effektSumme(s, 'zufrieden') - CFG.kasse.strafeZufrieden * (s.kasseFehlt || 0)));
  s.zufrieden += (ziel - s.zufrieden) * Math.min(1, dt / CFG.zufriedenheitTraegheit);
  // Häuser wachsen einzeln (ab Dorf): die ersten n Häuser sind versorgt.
  // Stufe 1 Fachwerkhaus braucht rang.haus, Stufe 2 Bürgerhaus zusätzlich rang.haus2, Stufe 3 Steinhaus zusätzlich rang.haus3.
  const R = rang(s), hs = hauser(s), versorgtHaus = {}, hausFehlt = {};
  const anteilVon = w => (w in gedeckt ? gedeckt[w] : (erfuellung[w] ?? 0));
  if (R.haus) {
    const F = HAUS_F, HZ = HAUS_HZ, N = F.length, brauch = [];
    let acc = [];
    for (const ws of [R.haus, R.haus2, R.haus3, R.haus4, R.haus5]) { acc = ws && acc ? acc.concat(ws) : null; brauch.push(acc); }
    const n = brauch.map(ws => ws ? Math.floor(Math.min(...ws.map(anteilVon)) * hs.length + 1e-9) : 0);
    const fehlt = (ws, i, k) => i < k ? null : ws.reduce((x, w) => anteilVon(w) < anteilVon(x) ? w : x, ws[0]);
    hs.forEach((id, i) => {
      const p = s.plaetze[id];
      // Stufen, die es im aktuellen Rang nicht gibt, fallen weg
      for (let k = N - 1; k >= 0; k--) if (!brauch[k] && p[F[k]]) { p[F[k]] = false; p[HZ[k]] = 0; }
      for (let k = 0; k < N; k++) {
        if (!brauch[k] || (k > 0 && !p[F[k - 1]]) || (k < N - 1 && p[F[k + 1]])) continue;
        const ok = i < n[k];
        p[HZ[k]] = (p[HZ[k]] || 0) + (ok ? dt : -dt);
        if (!p[F[k]]) { if (p[HZ[k]] >= CFG.hausAufstieg) { p[F[k]] = true; p[HZ[k]] = 0; } else p[HZ[k]] = Math.max(0, p[HZ[k]]); }
        else { if (p[HZ[k]] <= -CFG.hausAbstieg) { p[F[k]] = false; p[HZ[k]] = 0; } else p[HZ[k]] = Math.min(0, p[HZ[k]]); }
      }
      const ziel = hausZiel(p, R);
      versorgtHaus[id] = i < n[ziel];
      hausFehlt[id] = fehlt(brauch[ziel], i, n[ziel]);
    });
  }
  // Markt: verkauft, was über der Grenze liegt
  let marktGold = 0; const marktVerkauf = {};
  let kapaz = 0; for (const id in s.plaetze) { const p = s.plaetze[id]; if (p.b === 'markt') kapaz += stufe(GEBAEUDE.markt.verkauf, p.lvl); }
  if (kapaz > 0) {
    const ueber = {}; let summe = 0;
    for (const w in s.markt) { const g = CFG.marktGrenze[s.markt[w]]; if (g == null || !WAREN[w]) continue; const u = s.waren[w] - g * cap; if (u > 0) { ueber[w] = u; summe += u; } }
    const menge = Math.min(kapaz * m, summe);
    for (const w in ueber) { const x = menge * ueber[w] / summe; s.waren[w] -= x; marktVerkauf[w] = x / m; marktGold += x * (PREISE[w] || 0) * (1 + privileg(s, 'markt')); }
  }
  s.gold += marktGold; s.gesamt.markt += marktGold; s.gesamt.gold += marktGold;
  // Unmut
  const u = CFG.unmut;
  if (s.zufrieden < u.grenze) s.unmut += dt; else if (s.zufrieden >= u.erholung) s.unmut = Math.max(0, s.unmut - 2 * dt);
  // Steuern
  const gold = steuer(s, ew) * m;
  s.gold += gold; s.gesamt.gold += gold;
  if (s.chronik) { const r = s.chronik.rekorde; if (ew > r.einwohner) r.einwohner = ew; const sh = steuer(s, ew) * 60; if (sh > r.steuern) r.steuern = sh; }
  // Stadtkasse: Sold und Unterhalt; was fehlt, schwächt Verteidigung und Zufriedenheit
  const kk = kasse(s), betrag = kk.summe * dt / 3600, bezahlt = Math.max(0, Math.min(s.gold, betrag));
  s.gold -= bezahlt; s.gesamt.kosten += bezahlt;
  const fehlt = betrag > 0 ? 1 - bezahlt / betrag : 0;
  s.kasseFehlt += (fehlt - s.kasseFehlt) * Math.min(1, dt / CFG.kasse.traegheit);
  if (s.kasseFehlt < 1e-4) s.kasseFehlt = 0;
  s.uhr += dt; s.kalender = (s.kalender || 0) + dt;
  if (s.ereignis) { if (s.ereignis.effekte.length) s.ereignis.effekte = s.ereignis.effekte.filter(e => e.bis > s.uhr); if (s.ereignis.haendler && s.ereignis.haendler.bis <= s.uhr) s.ereignis.haendler = null; }
  if (s.rang >= 3) ueberfallSchritt(s, dt, ew);
  s.zuletzt = { prod, proBetrieb, zustand, verbraucht, erfuellung, versorgtHaus, hausFehlt, gold: gold / m, kosten: kk.summe / 60, marktGold: marktGold / m, marktVerkauf, kontorGold: kontorGold / m, kontorKauf };
  if (!s.auftragFertig && auftrag(s).length && auftrag(s).every(z => z.ok)) s.auftragFertig = true;
  if (s.einstieg.schritt < EINSTIEG.length) einstiegPruefen(s);
}

// Überfälle: Ankündigung mit Countdown, dann Vergleich und Bericht
function ueberfallSchritt(s, dt, ew) {
  const u = s.ueberfall, C = CFG.ueberfall;
  if (!u.kommt) {
    if (s._offline != null && s._offline >= C.offlineMax) return;
    u.naechster -= dt;
    if (u.naechster > 0) return;
    if (s._offline != null) s._offline++;
    const arten = C.arten.filter(a => (a.ab || 0) <= u.zahl && (a.abRang || 0) <= s.rang);
    const a = u.zahl < 2 ? C.arten[0] : arten[Math.floor(zufall(s) * arten.length)];
    const staerke = Math.round(Math.max(15, ew * a.faktor) * (0.85 + 0.3 * zufall(s)));
    u.kommt = { art: a.id, name: a.name, staerke, rest: C.vorwarnung };
    return;
  }
  u.kommt.rest -= dt;
  if (u.kommt.rest > 0) return;
  if (s._offline != null) s._offline++; // höchstens ein Überfall pro Abwesenheit
  const k = u.kommt, a = C.arten.find(x => x.id === k.art) || C.arten[0], v = verteidigung(s);
  const b = { uhr: s.uhr, art: k.art, name: k.name, staerke: k.staerke, verteidigung: v, sieg: v >= k.staerke, raub: {}, schaden: null };
  const anteil = raubAnteil(k.staerke, v); b.anteil = anteil;
  {
    const ziele = a.nur || Object.keys(WAREN).filter(w => (WAREN[w].ab || 0) <= s.rang).sort((x, y) => s.waren[y] - s.waren[x]).slice(0, 3);
    for (const w of ziele) { const x = Math.floor(s.waren[w] * anteil); if (x > 0) { s.waren[w] -= x; b.raub[w] = x; } }
    if (!a.nur) { const g = Math.floor(s.gold * anteil); if (g > 0) { s.gold -= g; b.raub.gold = g; } }
    if (!b.sieg && v < k.staerke * C.schadenUnter) {
      const ids = Object.keys(s.plaetze).filter(id => { const p = s.plaetze[id]; return GEBAEUDE[p.b].ware && p.lvl > 0 && !p.bau && !p.kaputt; }).sort();
      if (ids.length) { const id = ids[Math.floor(zufall(s) * ids.length)]; s.plaetze[id].kaputt = true; b.schaden = id; }
    }
  }
  u.berichte.unshift(b); u.berichte = u.berichte.slice(0, 10);
  u.ungelesen = (u.ungelesen || 0) + 1; u.zahl++; u.kommt = null;
  u.naechster = C.abstand[0] + zufall(s) * (C.abstand[1] - C.abstand[0]);
  if (b.sieg) s.gesamt.abgewehrt = (s.gesamt.abgewehrt || 0) + 1;
  if (s.chronik) { s.chronik.rekorde.angriffe++; if (b.sieg) s.chronik.rekorde.abgewehrt++; }
}
// Erste Schritte: ist das aktuelle Ziel erfüllt? Dann Gold gutschreiben und zum nächsten
function einstiegOk(s, i) {
  const z = EINSTIEG[i]; if (!z) return false;
  if (z.platz) { const p = s.plaetze[z.platz]; return !!p && (p.lvl >= z.stufe || !!(p.bau && p.bau.ziel >= z.stufe)); }
  return Object.values(s.plaetze).filter(p => p.b === z.b && (p.lvl > 0 || p.bau)).length >= z.anzahl;
}
function einstiegPruefen(s) {
  const e = s.einstieg; let erfuellt = null;
  while (e.schritt < EINSTIEG.length && einstiegOk(s, e.schritt)) { const z = EINSTIEG[e.schritt]; s.gold += z.gold; erfuellt = z; e.schritt++; }
  return erfuellt;
}
// Anteil der Vorräte, den ein Überfall raubt: sinkt mit der Verteidigung, nie unter raubMin
function raubAnteil(staerke, v) {
  const C = CFG.ueberfall, k = Math.max(1, staerke), q = k / (k + Math.max(0, v));
  return Math.max(C.raubMin, C.raubMax * Math.pow(q, C.raubKurve));
}
function reparaturKosten(s, id) { const p = s.plaetze[id]; if (!p) return {}; const k = kosten(p.b, p.lvl), r = {}; for (const w in k) r[w] = Math.ceil(k[w] * CFG.ueberfall.reparatur); return r; }
function reparieren(s, id) {
  const p = s.plaetze[id]; if (!p || !p.kaputt) return 'Nicht beschädigt';
  const k = reparaturKosten(s, id); if (!bezahlbar(s, k)) return zuWenig(s, k);
  zahlen(s, k); p.kaputt = false; return null;
}

function vorspulen(s, sekunden, schrittweite = 5) {
  while (sekunden > 1e-9) { const d = Math.min(schrittweite, sekunden); schritt(s, d); sekunden -= d; }
}

function kosten(b, lvl, s) {
  const g = GEBAEUDE[b], k = { ...((g.kosten && g.kosten[lvl - 1]) || {}) };
  // Ab Stadt kosten die Stufen 4 und 5 der älteren Gebäude zusätzlich Werkzeug
  if (s && s.rang >= 3 && lvl >= 4 && (g.ab || 0) < 3 && !k.werkzeug && k.gold) k.werkzeug = Math.ceil(k.gold / CFG.werkzeugJeGold);
  return k;
}
function bauzeit(b, lvl) { const g = GEBAEUDE[b]; return (g.zeit && g.zeit[lvl - 1]) || 0; }
function hat(s, r) { return r === 'gold' ? s.gold : (s.waren[r] || 0); }
function bezahlbar(s, k) { for (const r in k) if (hat(s, r) < k[r]) return false; return true; }
function fehlend(s, k) { const f = []; for (const r in k) if (hat(s, r) < k[r]) f.push(r); return f; }
function zahlen(s, k) { for (const r in k) { if (r === 'gold') s.gold -= k[r]; else s.waren[r] -= k[r]; } }
function zuWenig(s, k) {
  const f = fehlend(s, k);
  if (f.includes('bretter') && s.rang < 1) return 'Braucht Bretter (ab Dorf)';
  if (f.includes('werkzeug') && s.rang < 3) return 'Braucht Werkzeug (ab Stadt)';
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
  if (!pl || !g || g.fest || g.nur) return 'Unbekannt';
  if (pl.ab && s.rang < pl.ab) return 'Ab Rang ' + RAENGE[pl.ab].name;
  if (!platzOffen(s, pl)) return 'Gebiet noch nicht erschlossen';
  if (g.ab && s.rang < g.ab) return 'Ab Rang ' + RAENGE[g.ab].name;
  if (s.plaetze[platzId]) return 'Platz ist belegt';
  if (g.platz !== pl.typ) return 'Passt nicht auf diesen Platz';
  if (g.gross && Object.values(s.plaetze).some(p => p.b === b)) return 'Steht schon in deiner Stadt';
  if (!bezahlbar(s, kosten(b, 1))) return zuWenig(s, kosten(b, 1));
  return null;
}
function bauen(s, platzId, b) {
  const f = kannBauen(s, platzId, b); if (f) return f;
  zahlen(s, kosten(b, 1));
  const zt = baumeister(s, bauzeit(b, 1));
  s.plaetze[platzId] = { b, lvl: 0, bau: { ziel: 1, rest: zt, gesamt: zt }, pause: false };
  return null;
}
function kannAusbauen(s, platzId) {
  const p = s.plaetze[platzId]; if (!p) return 'Leer';
  const g = GEBAEUDE[p.b];
  if (!g.kosten) return 'Kann nicht ausgebaut werden';
  if (p.bau) return 'Wird gerade gebaut';
  if (p.lvl >= maxStufe(p.b)) return 'Höchste Stufe erreicht';
  if (p.kaputt) return 'Erst reparieren';
  const k = kosten(p.b, p.lvl + 1, s);
  if (!bezahlbar(s, k)) return zuWenig(s, k);
  return null;
}
function ausbauen(s, platzId) {
  const f = kannAusbauen(s, platzId); if (f) return f;
  const p = s.plaetze[platzId], z = p.lvl + 1;
  zahlen(s, kosten(p.b, z, s));
  const zt = baumeister(s, bauzeit(p.b, z));
  p.bau = { ziel: z, rest: zt, gesamt: zt };
  return null;
}
// Abreißen: Platz wird sofort frei, die Hälfte der Baustoffe aller Stufen kommt zurück (kein Gold)
function abrissErstattung(s, platzId) {
  const p = s.plaetze[platzId], r = {}; if (!p) return r;
  for (let l = 1; l <= p.lvl; l++) { const k = kosten(p.b, l); for (const w in k) if (w !== 'gold') r[w] = (r[w] || 0) + k[w]; }
  for (const w in r) { r[w] = Math.floor(r[w] * CFG.abrissErstattung); if (!r[w]) delete r[w]; }
  return r;
}
function kannAbreissen(s, platzId) {
  const p = s.plaetze[platzId]; if (!p) return 'Leer';
  const g = GEBAEUDE[p.b];
  if (g.fest || g.abschnitte) return 'Kann nicht abgerissen werden';
  if (p.bau) return 'Wird gerade gebaut';
  if (p.kaputt) return 'Erst reparieren';
  return null;
}
function abreissen(s, platzId) {
  const f = kannAbreissen(s, platzId); if (f) return f;
  const r = abrissErstattung(s, platzId), max = lagerPlatz(s);
  for (const w in r) s.waren[w] = Math.max(s.waren[w] || 0, Math.min(max, (s.waren[w] || 0) + r[w]));
  delete s.plaetze[platzId];
  return null;
}
function marktSetzen(s, ware, st) { if (WAREN[ware] && [0, 1, 2].includes(st)) s.markt[ware] = st; }
function kontorSetzen(s, ware, st) { if (CFG.kontor.preis[ware] && [0, 1, 2].includes(st)) s.kontor[ware] = st; }
function pause(s, platzId) { const p = s.plaetze[platzId]; if (p && GEBAEUDE[p.b].arbeiter) p.pause = !p.pause; }

// Gebiete
// Großbau-Plätze werden mit jedem geräumten Platz teurer
function grossPlaetzeBegonnen(s) { return Object.keys(s.gebiete).filter(id => GEBIETE[id] && GEBIETE[id].gross).length; }
function gebietKosten(s, id) { const g = GEBIETE[id]; if (!g.gross) return g.kosten; const C = CFG.grossPlatz.kosten; return C[Math.min(C.length - 1, grossPlaetzeBegonnen(s))]; }
function gebietZeit(s, id) { const g = GEBIETE[id]; if (!g.gross) return g.zeit; const Z = CFG.grossPlatz.zeit; return Z[Math.min(Z.length - 1, grossPlaetzeBegonnen(s))]; }
function kannErschliessen(s, id) {
  const g = GEBIETE[id]; if (!g) return 'Unbekannt';
  if (s.gebiete[id]) return s.gebiete[id].fertig ? 'Schon erschlossen' : 'Wird gerade erkundet';
  if (g.gesperrt || s.rang < g.ab) return 'Ab Rang ' + RAENGE[g.ab].name;
  const k = gebietKosten(s, id);
  if (!bezahlbar(s, k)) return zuWenig(s, k);
  return null;
}
function erschliessen(s, id) {
  const f = kannErschliessen(s, id); if (f) return f;
  const z = gebietZeit(s, id);
  zahlen(s, gebietKosten(s, id));
  s.gebiete[id] = { rest: z, gesamt: z };
  return null;
}

function baumeister(s, zeit) { zeit *= 1 - privileg(s, 'bauzeit'); if (s.ereignis && s.ereignis.baumeister) { s.ereignis.baumeister = false; return zeit / 2; } return zeit; }
// Sofort fertigstellen (Hauptstadt oder Außenposten): kostet das Doppelte der Steuern der Restzeit
function baustelle(s, pid, postenId) { const pl = postenId ? posten(s, postenId) && posten(s, postenId).plaetze : s.plaetze; const p = pl && pl[pid]; return p && p.bau ? p : null; }
function sofortKosten(s, pid, postenId) {
  const p = baustelle(s, pid, postenId); if (!p) return null;
  const C = CFG.sofort; return Math.max(C.min, Math.ceil(C.faktor * steuer(s, einwohner(s)) / 60 * Math.max(0, p.bau.rest) / 100) * 100);
}
function kannSofort(s, pid, postenId) { const k = sofortKosten(s, pid, postenId); if (k == null) return 'Keine Baustelle'; return s.gold >= k ? null : 'Zu wenig Gold'; }
function sofort(s, pid, postenId) { const f = kannSofort(s, pid, postenId); if (f) return f; s.gold -= sofortKosten(s, pid, postenId); const p = baustelle(s, pid, postenId); p.lvl = p.bau.ziel; p.bau = null; return null; }

// ---------- Ereignisse: nur während gespielt wird (die Bedienung ruft ereignisTick) ----------
function sitzungStart(s) {
  const E = s.ereignis, C = CFG.ereignisse;
  E.sitzung = 0; E.naechstes = C.erstes + zufall(s) * (C.abstand[1] - C.abstand[0]);
}
function ereignisTick(s, dt) {
  const E = s.ereignis, C = CFG.ereignisse;
  if (E.haendler && E.haendler.bis <= s.uhr) E.haendler = null;
  E.sitzung += dt;
  if (E.sitzung < E.naechstes) return null;
  E.naechstes = E.sitzung + C.abstand[0] + zufall(s) * (C.abstand[1] - C.abstand[0]);
  const moegl = [];
  if (s.rang >= CFG.haendler.ab && !E.haendler && s.uhr - E.haendlerZuletzt >= CFG.haendler.pause) moegl.push('haendler');
  if (s.rang >= CFG.unglueck.ab) moegl.push('unglueck');
  if (!moegl.length) return null;
  return moegl[Math.floor(zufall(s) * moegl.length)] === 'haendler' ? haendlerKommt(s) : unglueck(s);
}
const rund = (x, r) => Math.max(r, Math.round(x / r) * r);
function haendlerKommt(s) {
  const H = CFG.haendler, E = s.ereignis, cap = lagerPlatz(s);
  const waren = Object.keys(WAREN).filter(w => (WAREN[w].ab || 0) <= s.rang && !WAREN[w].kauf && PREISE[w]);
  const viel = waren.slice().sort((a, b) => s.waren[b] - s.waren[a] || a.localeCompare(b));
  const angebote = [];
  for (let i = 0; i < 2; i++) {
    const will = viel[i], wahl = waren.filter(w => !viel.slice(0, 2).includes(w) && !angebote.some(a => a.gib === w));
    if (!wahl.length) break;
    const gib = wahl[Math.floor(zufall(s) * wahl.length)];
    const willMenge = rund(cap * H.tauschAnteil, 5), gibMenge = rund(willMenge * PREISE[will] / PREISE[gib] / H.aufschlag, 5);
    angebote.push({ typ: 'tausch', gib, gibMenge, will, willMenge, fertig: false });
  }
  const b = H.besonderes[Math.floor(zufall(s) * H.besonderes.length)];
  angebote.push({ typ: 'besonders', id: b.id, gold: rund(steuer(s, einwohner(s)) * 60 * b.steuerStunden, 100), fertig: false });
  E.haendler = { bis: s.uhr + H.dauer, angebote }; E.haendlerZuletzt = s.uhr;
  return { art: 'haendler' };
}
function haendlerHandeln(s, i) {
  const h = s.ereignis.haendler, a = h && h.bis > s.uhr && h.angebote[i];
  if (!a) return 'Der Händler ist weitergezogen';
  if (a.fertig) return 'Schon gehandelt';
  if (a.typ === 'tausch') {
    const k = { [a.will]: a.willMenge }; if (!bezahlbar(s, k)) return zuWenig(s, k);
    if (s.waren[a.gib] >= lagerPlatz(s)) return 'Lager für ' + WAREN[a.gib].name + ' ist voll';
    zahlen(s, k); s.waren[a.gib] = Math.max(s.waren[a.gib], Math.min(lagerPlatz(s), s.waren[a.gib] + a.gibMenge));
  } else {
    const k = { gold: a.gold }; if (!bezahlbar(s, k)) return zuWenig(s, k);
    zahlen(s, k); const b = CFG.haendler.besonderes.find(x => x.id === a.id);
    if (b.effekt) s.ereignis.effekte.push({ art: b.effekt, wert: b.wert, bis: s.uhr + b.dauer, quelle: b.id });
    else s.ereignis.baumeister = true;
  }
  a.fertig = true; return null;
}
function schutz(s, art) { if (art === 'heiler' && Object.values(s.plaetze).some(p => p.b === 'kathedrale' && p.lvl >= maxStufe('kathedrale'))) return 1; const ew = einwohner(s); return ew ? Math.min(1, dienst(s, art) / ew) : 1; }
function unglueck(s) {
  const U = CFG.unglueck, E = s.ereignis;
  const betriebe = Object.keys(s.plaetze).filter(id => { const p = s.plaetze[id]; return GEBAEUDE[p.b].ware && p.lvl > 0 && !p.bau && !p.kaputt; }).sort();
  const felder = betriebe.some(id => JZ.felderWaren.includes(GEBAEUDE[s.plaetze[id].b].ware));
  const arten = U.arten.filter(a => (a.ab || 0) <= s.rang && (a.id !== 'feuer' || betriebe.length) && (a.id !== 'missernte' || felder) && !(a.effekt && effekte(s).some(e => e.art === a.effekt)));
  if (!arten.length) return null;
  const a = arten[Math.floor(zufall(s) * arten.length)], sch = schutz(s, a.schutz);
  const m = { art: 'unglueck', id: a.id, name: a.name, schutz: sch, schutzName: a.schutzName, abgewendet: zufall(s) < sch, ziel: null };
  if (!m.abgewendet) {
    if (a.id === 'feuer') { const id = betriebe[Math.floor(zufall(s) * betriebe.length)]; s.plaetze[id].kaputt = true; m.ziel = id; }
    else E.effekte.push({ art: a.effekt, wert: a.wert, bis: s.uhr + a.dauer, quelle: a.id });
  }
  return m;
}
// Feste im Rathaus
function festKosten(s, id) {
  const f = CFG.feste.arten.find(x => x.id === id), ew = Math.max(20, einwohner(s)), k = {};
  for (const w in f.kosten) k[w] = rund(ew * f.kosten[w], 10);
  return k;
}
function kannFest(s, id) {
  const F = CFG.feste, f = F.arten.find(x => x.id === id);
  if (!f) return 'Unbekanntes Fest';
  if (s.rang < F.ab || (f.ab || 0) > s.rang) return 'Ab Rang ' + RAENGE[Math.max(F.ab, f.ab || 0)].name;
  if (effekte(s).some(e => e.fest)) return 'Es wird schon gefeiert';
  if (s.ereignis.festPause > s.uhr) return 'Das Rathaus braucht noch eine Pause';
  const k = festKosten(s, id); if (!bezahlbar(s, k)) return zuWenig(s, k);
  return null;
}
function fest(s, id) {
  const fe = kannFest(s, id); if (fe) return fe;
  const F = CFG.feste, f = F.arten.find(x => x.id === id);
  zahlen(s, festKosten(s, id));
  s.ereignis.effekte.push({ art: f.effekt, wert: f.wert, bis: s.uhr + F.dauer, quelle: id, fest: true });
  s.ereignis.festPause = s.uhr + F.dauer + F.pause;
  if (s.chronik) s.chronik.rekorde.feste++;
  return null;
}

// ---------- Reich: Außenposten ----------
const RC = CFG.reich;
function postenPruefen(o, id) {
  const P = POSTEN[id];
  if (!o.plaetze || typeof o.plaetze !== 'object') o.plaetze = {};
  if (!o.waren || typeof o.waren !== 'object') o.waren = {};
  for (const w of [P.ware, P.ware2, 'brot', 'werkzeug']) if (w && typeof o.waren[w] !== 'number') o.waren[w] = 0;
  for (const w in o.waren) o.waren[w] = Math.max(0, Math.min(1e9, Number.isFinite(o.waren[w]) ? o.waren[w] : 0));
  if (!o.handel || typeof o.handel !== 'object') o.handel = {};
  if (!o.gesamt || typeof o.gesamt !== 'object') o.gesamt = { geliefert: 0 };
  if (typeof o.gesamt.geliefert !== 'number') o.gesamt.geliefert = 0;
  if (typeof o.stufe !== 'number') o.stufe = 1;
  if (typeof o.karren !== 'number') o.karren = 1;
  if (typeof o.zufrieden !== 'number') o.zufrieden = 0.5;
  o.zufrieden = Math.max(0, Math.min(1, o.zufrieden)); o.stufe = Math.max(1, Math.min(5, Math.floor(o.stufe) || 1)); o.karren = Math.max(0, Math.min(99, Math.floor(o.karren) || 0));
  for (const pid of Object.keys(o.plaetze)) { const p = o.plaetze[pid]; if (!POSTEN[id].plaetze.some(x => x.id === pid) || !p || typeof p !== 'object' || !istBau(p.b)) delete o.plaetze[pid]; else platzPruefen(p); }
  return o;
}
const posten = (s, id) => s.reich && s.reich.posten[id];
const postenFertig = (s, id) => { const o = posten(s, id); return !!o && !o.gruendung; };
function postenPlatz(id, pid) { return POSTEN[id] && POSTEN[id].plaetze.find(p => p.id === pid); }
function postenPlatzOffen(o, pl) { return !pl.ab || o.stufe >= pl.ab; }
function postenLager(o) { return stufe(RC.lager, o.stufe); }
// Was der Posten schickt (aus) und was er holt (ein)
function postenAus(id, o) { const P = POSTEN[id]; return P.ware2 && o && o.stufe >= P.ware2Ab ? [P.ware, P.ware2] : [P.ware]; }
const POSTEN_EIN = ['brot', 'werkzeug'];
function handelStufe(o, w) { return o.handel[w] ?? (POSTEN_EIN.includes(w) ? 1 : 2); }
function postenEinwohner(o) { let n = 0; for (const pid in o.plaetze) { const p = o.plaetze[pid], g = GEBAEUDE[p.b]; if (g.einwohner) n += stufe(g.einwohner, p.lvl); } return n; }
function postenDienst(o, art) { let n = 0; for (const pid in o.plaetze) { const p = o.plaetze[pid], g = GEBAEUDE[p.b]; if (g.dienst === art) n += stufe(g.versorgt, p.lvl); } return n; }
function postenVerteilen(o) {
  let frei = postenEinwohner(o);
  const ids = Object.keys(o.plaetze).filter(pid => GEBAEUDE[o.plaetze[pid].b].arbeiter && o.plaetze[pid].lvl > 0).sort((a, b) => (GEBAEUDE[o.plaetze[a].b].prio - GEBAEUDE[o.plaetze[b].b].prio) || a.localeCompare(b));
  const arbeit = {};
  for (const pid of ids) { const p = o.plaetze[pid], bedarf = stufe(GEBAEUDE[p.b].arbeiter, p.lvl), hat = p.pause ? 0 : Math.min(bedarf, frei); frei -= hat; arbeit[pid] = { hat, bedarf }; }
  return { arbeit, frei };
}
// Karren: jeder trägt "last" Waren je Strecke, hin und zurück. Rate = Waren pro Minute und Richtung.
function karrenLast(s) { return RC.last + (s ? privileg(s, 'last') : 0); }
function karrenRate(id, o, s) { return o.karren * karrenLast(s) / (2 * POSTEN[id].fahrt / 60); }
function karrenKosten(s) { const n = s.reich.karrenGekauft, K = RC.karren; return { gold: K.gold + K.goldPlus * n, bretter: K.bretter + K.brettPlus * n, werkzeug: K.werkzeug + K.werkzeugPlus * n }; }
function kannKarrenKaufen(s, id) { if (!postenFertig(s, id)) return 'Erst gründen'; const k = karrenKosten(s); return bezahlbar(s, k) ? null : zuWenig(s, k); }
function karrenKaufen(s, id) { const f = kannKarrenKaufen(s, id); if (f) return f; zahlen(s, karrenKosten(s)); s.reich.karrenGekauft++; posten(s, id).karren++; return null; }
function handelSetzen(s, id, w, st) { const o = posten(s, id); if (o && (postenAus(id, o).includes(w) || POSTEN_EIN.includes(w)) && [0, 1, 2].includes(st)) o.handel[w] = st; }

// Gründen: nacheinander, bezahlt aus der Hauptstadt
function kannGruenden(s, id) {
  const P = POSTEN[id]; if (!P) return 'Unbekannt';
  if (posten(s, id)) return posten(s, id).gruendung ? 'Wird gerade gegründet' : 'Schon gegründet';
  if (s.rang < RC.ab) return 'Ab Rang ' + RAENGE[RC.ab].name;
  if (P.voraus) { const v = posten(s, P.voraus.posten); if (!v || v.gruendung || v.stufe < P.voraus.stufe) return 'Erst ' + POSTEN[P.voraus.posten].name + ' auf Stufe ' + P.voraus.stufe; }
  if (!bezahlbar(s, P.kosten)) return zuWenig(s, P.kosten);
  return null;
}
function gruenden(s, id) {
  const f = kannGruenden(s, id); if (f) return f;
  zahlen(s, POSTEN[id].kosten);
  s.reich.posten[id] = postenPruefen({ gruendung: { rest: POSTEN[id].zeit, gesamt: POSTEN[id].zeit }, plaetze: { v: { b: 'vogtei', lvl: 1, bau: null, pause: false }, a1: { b: 'kate', lvl: 1, bau: null, pause: false } } }, id);
  return null;
}
// Bauen im Außenposten (bezahlt aus der Hauptstadt)
function postenGebaeudeErlaubt(b) { const g = GEBAEUDE[b]; return !!g && !g.fest && (g.nur === 'posten' || !!g.posten); }
function kannPostenBauen(s, id, pid, b) {
  const o = posten(s, id), pl = postenPlatz(id, pid), g = GEBAEUDE[b];
  if (!o || !pl || !g) return 'Unbekannt';
  if (o.gruendung) return 'Wird gerade gegründet';
  if (!postenGebaeudeErlaubt(b)) return 'Gibt es hier nicht';
  if (!postenPlatzOffen(o, pl)) return 'Ab Stufe ' + pl.ab;
  if (o.plaetze[pid]) return 'Platz ist belegt';
  if (g.platz !== pl.typ) return 'Passt nicht auf diesen Platz';
  if (!bezahlbar(s, kosten(b, 1))) return zuWenig(s, kosten(b, 1));
  return null;
}
function postenBauen(s, id, pid, b) {
  const f = kannPostenBauen(s, id, pid, b); if (f) return f;
  zahlen(s, kosten(b, 1)); const zt = baumeister(s, bauzeit(b, 1));
  posten(s, id).plaetze[pid] = { b, lvl: 0, bau: { ziel: 1, rest: zt, gesamt: zt }, pause: false };
  return null;
}
// Betriebe lassen sich nur bis zur Stufe des Außenpostens ausbauen, Katen und Brunnen immer
function postenMaxStufe(o, b) { return GEBAEUDE[b].ware ? Math.min(maxStufe(b), o.stufe) : maxStufe(b); }
function kannPostenAusbauen(s, id, pid) {
  const o = posten(s, id), p = o && o.plaetze[pid]; if (!p) return 'Leer';
  if (o.gruendung) return 'Wird gerade gegründet';
  const g = GEBAEUDE[p.b];
  if (!g.kosten) return 'Kann nicht ausgebaut werden';
  if (p.bau) return 'Wird gerade gebaut';
  if (p.lvl >= maxStufe(p.b)) return 'Höchste Stufe erreicht';
  if (p.lvl >= postenMaxStufe(o, p.b)) return 'Erst ' + POSTEN[id].name + ' auf Stufe ' + (p.lvl + 1);
  const k = kosten(p.b, p.lvl + 1, s);
  if (!bezahlbar(s, k)) return zuWenig(s, k);
  return null;
}
function postenAusbauen(s, id, pid) {
  const f = kannPostenAusbauen(s, id, pid); if (f) return f;
  const p = posten(s, id).plaetze[pid], z = p.lvl + 1;
  zahlen(s, kosten(p.b, z, s)); const zt = baumeister(s, bauzeit(p.b, z));
  p.bau = { ziel: z, rest: zt, gesamt: zt };
  return null;
}
function postenAbrissErstattung(s, id, pid) {
  const p = posten(s, id).plaetze[pid], r = {}; if (!p) return r;
  for (let l = 1; l <= p.lvl; l++) { const k = kosten(p.b, l); for (const w in k) if (w !== 'gold') r[w] = (r[w] || 0) + k[w]; }
  for (const w in r) { r[w] = Math.floor(r[w] * CFG.abrissErstattung); if (!r[w]) delete r[w]; }
  return r;
}
function kannPostenAbreissen(s, id, pid) {
  const o = posten(s, id), p = o && o.plaetze[pid]; if (!p) return 'Leer';
  if (o.gruendung) return 'Wird gerade gegründet';
  if (GEBAEUDE[p.b].fest) return 'Kann nicht abgerissen werden';
  if (p.bau) return 'Wird gerade gebaut';
  return null;
}
function postenAbreissen(s, id, pid) {
  const f = kannPostenAbreissen(s, id, pid); if (f) return f;
  const r = postenAbrissErstattung(s, id, pid), max = lagerPlatz(s);
  for (const w in r) s.waren[w] = Math.max(s.waren[w] || 0, Math.min(max, (s.waren[w] || 0) + r[w]));
  delete posten(s, id).plaetze[pid];
  return null;
}
function postenPause(s, id, pid) { const o = posten(s, id), p = o && o.plaetze[pid]; if (p && GEBAEUDE[p.b].arbeiter) p.pause = !p.pause; }
// Stufen des Außenpostens: kleiner Auftrag je Stufe
function postenAuftrag(s, id) {
  const o = posten(s, id); if (!o || o.gruendung) return [];
  const a = POSTEN_AUFTRAEGE[o.stufe - 1]; if (!a) return [];
  const wert = k => k === 'einwohner' ? postenEinwohner(o) : k === 'zufrieden' ? Math.round(o.zufrieden * 100) : k === 'karren' ? o.karren : k === 'geliefert' ? Math.floor(o.gesamt.geliefert || 0) : 0;
  return a.map(z => { const w = wert(z.id); return { ...z, wert: w, ok: w >= z.ziel }; });
}
function kannPostenAufsteigen(s, id) {
  const o = posten(s, id); if (!o || o.gruendung) return 'Erst gründen';
  if (o.stufe >= RC.plaetze.length) return 'Höchste Stufe erreicht';
  if (!o.auftragFertig) return 'Auftrag noch nicht erfüllt';
  return null;
}
function postenAufsteigen(s, id) { const f = kannPostenAufsteigen(s, id); if (f) return f; const o = posten(s, id); o.stufe++; o.auftragFertig = false; return null; }

// Ein Spielschritt für alle Außenposten. cap = Lagerplatz der Hauptstadt.
function reichSchritt(s, dt, cap) {
  if (!s.reich) return;
  const m = dt / 60;
  for (const id of Object.keys(s.reich.posten).sort()) {
    const o = s.reich.posten[id];
    if (o.gruendung) { o.gruendung.rest -= dt; if (o.gruendung.rest <= 0) o.gruendung = null; else continue; }
    for (const pid in o.plaetze) { const p = o.plaetze[pid]; if (p.bau) { p.bau.rest -= dt; if (p.bau.rest <= 0) { p.lvl = p.bau.ziel; p.bau = null; } } }
    const ocap = postenLager(o), { arbeit } = postenVerteilen(o), ew = postenEinwohner(o);
    // Produktion: Jahreszeit (Fisch und Wein), Zufriedenheit, Werkzeug
    const saison = s.rang >= JZ.ab ? JZ.felder[jahreszeit(s).idx] : 1;
    const moegl = {}; let summe = 0;
    for (const pid in arbeit) {
      const p = o.plaetze[pid], g = GEBAEUDE[p.b], a = arbeit[pid];
      moegl[pid] = a.bedarf && !p.pause ? stufe(g.prod, p.lvl) * a.hat / a.bedarf * (g.ware === 'fisch' || g.ware === 'wein' ? saison : 1) * (0.5 + 0.5 * o.zufrieden) : 0;
      summe += moegl[pid];
    }
    const wzBedarf = summe * m * RC.werkzeugJeWare, wzAnteil = wzBedarf > 0 ? Math.min(1, o.waren.werkzeug / wzBedarf) : 1;
    const wzFaktor = RC.ohneWerkzeug + (1 - RC.ohneWerkzeug) * wzAnteil;
    const prod = {}, proBetrieb = {}, zustand = {};
    let wzVerbrauch = 0;
    for (const pid of Object.keys(arbeit).sort()) {
      const p = o.plaetze[pid], g = GEBAEUDE[p.b];
      if (p.pause) { zustand[pid] = 'pause'; proBetrieb[pid] = 0; continue; }
      let menge = moegl[pid] * m * wzFaktor;
      const frei = Math.max(0, ocap - (o.waren[g.ware] || 0));
      if (menge > 0 && frei < menge * 0.999) zustand[pid] = 'voll';
      else if (wzAnteil < 0.999 && menge > 0) zustand[pid] = 'mangel:werkzeug';
      else if (moegl[pid] === 0) zustand[pid] = 'arbeiter';
      menge = Math.min(menge, frei);
      o.waren[g.ware] = (o.waren[g.ware] || 0) + menge; prod[g.ware] = (prod[g.ware] || 0) + menge / m; proBetrieb[pid] = menge / m;
      wzVerbrauch += menge * RC.werkzeugJeWare;
    }
    o.waren.werkzeug = Math.max(0, o.waren.werkzeug - wzVerbrauch);
    // Bewohner: Brot und Wasser
    const brotBedarf = ew * RC.brotJeEinwohner * m, brot = Math.min(brotBedarf, o.waren.brot);
    o.waren.brot -= brot;
    const gedeckt = { brot: brotBedarf > 0 ? brot / brotBedarf : 1, wasser: ew ? Math.min(1, postenDienst(o, 'wasser') / ew) : 1 };
    const ziel = 0.6 * gedeckt.brot + 0.4 * gedeckt.wasser;
    o.zufrieden += (ziel - o.zufrieden) * Math.min(1, dt / CFG.zufriedenheitTraegheit);
    const gold = ew * CFG.steuerProEinwohner * (CFG.steuerFaktor[0] + CFG.steuerFaktor[1] * o.zufrieden) * m;
    s.gold += gold; s.gesamt.gold += gold;
    // Ochsenkarren: hin zur Hauptstadt und zurück, in jede Richtung bis zu "rate" Waren
    const rate = karrenRate(id, o, s) * m, aus = {}, ein = {};
    const fahren = (liste, hat, platz) => {
      const will = {}; let n = 0;
      for (const w of liste) { const x = Math.max(0, Math.min(hat(w), platz(w))); if (x > 0) { will[w] = x; n += x; } }
      const f = n > rate ? rate / n : 1, r = {};
      for (const w in will) r[w] = will[w] * f;
      return r;
    };
    const ausListe = postenAus(id, o).filter(w => RC.grenzeAus[handelStufe(o, w)] != null);
    const raus = fahren(ausListe, w => o.waren[w] - RC.grenzeAus[handelStufe(o, w)] * ocap, w => cap - s.waren[w]);
    for (const w in raus) { o.waren[w] -= raus[w]; s.waren[w] += raus[w]; o.gesamt.geliefert += raus[w]; s.gesamt.geliefert = (s.gesamt.geliefert || 0) + raus[w]; aus[w] = raus[w] / m; }
    const einListe = POSTEN_EIN.filter(w => RC.grenzeEin[handelStufe(o, w)] != null);
    const rein = fahren(einListe, w => s.waren[w], w => RC.grenzeEin[handelStufe(o, w)] * ocap - o.waren[w]);
    for (const w in rein) { s.waren[w] -= rein[w]; o.waren[w] += rein[w]; ein[w] = rein[w] / m; }
    o.zuletzt = { prod, proBetrieb, zustand, aus, ein, gedeckt, gold: gold / m, ew, verbraucht: { brot: brot / m, werkzeug: wzVerbrauch / m } };
    if (!o.auftragFertig) { const a = postenAuftrag(s, id); if (a.length && a.every(z => z.ok)) o.auftragFertig = true; }
  }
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
    if (id === 'steinhaus') return hauser(s).filter(h => s.plaetze[h].sh).length;
    if (id === 'patrizierhaus') return hauser(s).filter(h => s.plaetze[h].ph).length;
    if (id === 'adelshof') return hauser(s).filter(h => s.plaetze[h].ah).length;
    if (id === 'grossbau') return grossFertig(s);
    if (id === 'postenStufe5') return Object.values(s.reich.posten).filter(o => !o.gruendung && o.stufe >= 5).length;
    if (id === 'burg') return burgStufe(s);
    if (id === 'verteidigung') return verteidigung(s);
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
  chronikEintrag(s, { art: 'rang', rang: s.rang });
  if (s.rang >= CFG.dynastie.ab && !s.dynastie) s.dynastie = dynastieNeu(s, 1, 0);
  if (s.rang === 3) s.ueberfall = { naechster: CFG.ueberfall.erster, zahl: 0, kommt: null, berichte: [], ungelesen: 0 };
  return null;
}

// ---------- Chronik: Zeitleiste und Rekorde (zählt ab Spielbeginn bzw. ab dem Update) ----------
function chronikNeu(s, art) {
  return { eintraege: [{ art, rang: s.rang || 0, uhr: s.uhr || 0 }],
    rekorde: { einwohner: 0, steuern: 0, angriffe: 0, abgewehrt: 0, feste: 0, geliefert0: (s.gesamt && s.gesamt.geliefert) || 0, gold0: (s.gesamt && s.gesamt.gold) || 0 } };
}
function chronikEintrag(s, e) { if (s.chronik) s.chronik.eintraege.push({ ...e, uhr: s.uhr }); }
function rekorde(s) {
  const r = s.chronik ? s.chronik.rekorde : chronikNeu(s, 'beginn').rekorde;
  return { einwohner: r.einwohner, steuern: Math.round(r.steuern), angriffe: r.angriffe, abgewehrt: r.abgewehrt, feste: r.feste,
    geliefert: Math.floor((s.gesamt.geliefert || 0) - r.geliefert0), gold: Math.floor((s.gesamt.gold || 0) - r.gold0) };
}
function spieltag(uhr) { return Math.floor(uhr / 86400) + 1; }

// ---------- Dynastie: endlose Aufträge des Kaisers ----------
const DY = CFG.dynastie, DY_WAREN = Object.keys(DY.waren);
function schoen(x) { const e = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 1)); return Math.round(x / e) * e; }
function dynastieNeu(s, nr, sterne) {
  const start = { geliefert: s.gesamt.geliefert || 0, gold: s.gesamt.gold || 0 };
  for (const w of DY_WAREN) start[w] = s.gesamt[w] || 0;
  return { nr, sterne, start };
}
function dynastieAuftrag(s) {
  const d = s.dynastie; if (!d) return [];
  const f = Math.pow(DY.wachstum, d.nr - 1), w = DY_WAREN[(d.nr - 1) % DY_WAREN.length];
  const ziele = [
    { id: 'geliefert', text: 'Waren aus dem Reich liefern', ziel: schoen(DY.geliefert * f), wert: (s.gesamt.geliefert || 0) - d.start.geliefert },
    { id: 'ware', ware: w, text: WAREN[w].name + ' herstellen', ziel: schoen(DY.waren[w] * f), wert: (s.gesamt[w] || 0) - (d.start[w] || 0) },
    { id: 'gold', text: 'Gold einnehmen', ziel: schoen(DY.gold * f), wert: (s.gesamt.gold || 0) - d.start.gold }];
  return ziele.map(z => ({ ...z, wert: Math.floor(Math.max(0, z.wert)), ok: z.wert >= z.ziel }));
}
function dynastieBelohnung(s) { return s.dynastie ? schoen(DY.belohnung * Math.pow(DY.wachstum, s.dynastie.nr - 1)) : 0; }
function ehrentitel(sterne) { let t = ''; for (const [n, name] of DY.titel) if (sterne >= n) t = name; return t; }
function naechsterEhrentitel(sterne) { return DY.titel.find(([n]) => sterne < n) || null; }
function kannDynastieAbschliessen(s) {
  if (!s.dynastie) return 'Erst als Kaiser';
  return dynastieAuftrag(s).every(z => z.ok) ? null : 'Auftrag noch nicht erfüllt';
}
function dynastieAbschliessen(s) {
  const f = kannDynastieAbschliessen(s); if (f) return f;
  const d = s.dynastie, alt = ehrentitel(d.sterne);
  s.gold += dynastieBelohnung(s);
  s.dynastie = dynastieNeu(s, d.nr + 1, d.sterne + 1);
  const neuT = ehrentitel(s.dynastie.sterne);
  if (neuT !== alt) chronikEintrag(s, { art: 'titel', titel: neuT, sterne: s.dynastie.sterne });
  return null;
}

// Spiel auf "jetzt" bringen; gibt Offline-Zusammenfassung zurück
function aufholen(s, jetzt) {
  const weg = Math.max(0, (jetzt - s.t) / 1000), max = CFG.offlineMaxStunden * 3600;
  const zeit = Math.min(weg, max);
  const vorher = { gold: s.gold, ...s.waren };
  s._offline = 0;
  vorspulen(s, zeit, 30); // größere Schritte: gleiches Ergebnis, schnellerer Start
  delete s._offline;
  s.t = jetzt;
  const plus = { gold: s.gold - vorher.gold }; for (const w in WAREN) plus[w] = s.waren[w] - vorher[w];
  return { weg, zeit, gekappt: weg > max, plus };
}

const SPIEL = { einstiegOk, einstiegPruefen, raubAnteil, abrissErstattung, kannAbreissen, abreissen, neu, pruefen, schritt, vorspulen, aufholen, raten, verteilen, einwohner, wohnplaetze, wegzug, streik, dienst, lagerPlatz, steuer,
  kosten, bauzeit, bezahlbar, zuWenig, kannBauen, bauen, kannAusbauen, ausbauen, pause, auftrag, platz, platzOffen, rang, hauser, hausEinwohner, istFachwerk, istBuergerhaus, istSteinhaus, istPatrizierhaus, marktSetzen, kontorSetzen, burgStufe, burgBonus, maxStufe, hausZiel,
  wachen, verteidigung, verteidigungTeile, reparaturKosten, reparieren,
  jahreszeit, felderFaktor, heizen, effekte, effektSumme, effektFaktor, sitzungStart, ereignisTick, haendlerKommt, haendlerHandeln, unglueck, schutz, festKosten, kannFest, fest,
  kannErschliessen, erschliessen, kannAufsteigen, aufsteigen, istAdelshof, wuensche, fischAktiv,
  posten, postenFertig, postenPlatz, postenPlatzOffen, postenLager, postenAus, POSTEN_EIN, handelStufe, postenEinwohner, postenDienst, postenVerteilen, karrenRate, karrenKosten, kannKarrenKaufen, karrenKaufen, handelSetzen,
  kannGruenden, gruenden, postenGebaeudeErlaubt, kannPostenBauen, postenBauen, postenMaxStufe, kannPostenAusbauen, postenAusbauen, postenAbrissErstattung, kannPostenAbreissen, postenAbreissen, postenPause,
  postenAuftrag, kannPostenAufsteigen, postenAufsteigen, reichSchritt,
  chronikEintrag, rekorde, spieltag, dynastieAuftrag, dynastieBelohnung, ehrentitel, naechsterEhrentitel, kannDynastieAbschliessen, dynastieAbschliessen,
  grossBonus, grossFertig, privileg, privilegPreis, kannPrivileg, privilegKaufen, kasse, sofortKosten, kannSofort, sofort, gebietKosten, gebietZeit, karrenLast };
if (typeof module !== 'undefined') module.exports = SPIEL; else root.SPIEL = SPIEL;
})(this);
