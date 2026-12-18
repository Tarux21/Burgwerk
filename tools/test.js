// Selbsttest der Spiellogik: node tools/test.js
const S = require('../js/spiel.js'), D = require('../js/daten.js');
let fehler = 0;
const ok = (b, t) => { if (!b) { fehler++; console.log('FEHLER:', t); } };

let s = S.neu(0);
ok(S.einwohner(s) === 4, 'Start mit 4 Einwohnern');
ok(S.bauen(s, 'w1', 'steinbruch') === 'Passt nicht auf diesen Platz', 'Steinbruch nicht am Wald');
ok(S.bauen(s, 'fl', 'huette') === 'Ab Rang Dorf', 'Flussplatz gesperrt');
ok(S.bauen(s, 'w1', 'holzfaeller') === null, 'Holzfäller bauen');
ok(s.gold === 40, 'Kosten abgezogen');
ok(S.bauen(s, 'w1', 'jaeger') === 'Platz ist belegt', 'Platz belegt');
S.vorspulen(s, 29); ok(s.plaetze.w1.lvl === 0, 'noch im Bau');
S.vorspulen(s, 2); ok(s.plaetze.w1.lvl === 1, 'nach 30 s fertig');
const h0 = s.waren.holz; S.vorspulen(s, 60); ok(Math.abs(s.waren.holz - h0 - 4) < 0.01, 'Holz +4/min bei voller Besetzung');
S.pause(s, 'w1'); const h1 = s.waren.holz; S.vorspulen(s, 60); ok(s.waren.holz === h1, 'Pause stoppt Produktion');
S.pause(s, 'w1');
// Arbeiter-Priorität: Jäger vor Holzfäller
s.waren.holz = 100; s.gold = 500; S.bauen(s, 'w2', 'jaeger'); S.vorspulen(s, 31);
let v = S.verteilen(s); ok(v.arbeit.w2.hat === 1 && v.arbeit.w1.hat === 2 && v.frei === 1, 'Verteilung Jäger 1, Holz 2, frei 1');
S.bauen(s, 'h1', 'steinbruch'); S.vorspulen(s, 41); v = S.verteilen(s);
ok(v.arbeit.h1.hat === 1 && v.arbeit.h1.bedarf === 2, 'Steinbruch nur halb besetzt');
// Lagergrenze
s.waren.holz = 99; S.vorspulen(s, 600); ok(s.waren.holz === 100, 'Lager begrenzt auf 100');
// Ausbau
s.gold = 1000; ok(S.ausbauen(s, 'lager') === null, 'Lager ausbauen'); S.vorspulen(s, 181); ok(S.lagerPlatz(s) === 250, 'Lager Stufe 2 = 250');
ok(S.ausbauen(s, 'rathaus') === 'Kann nicht ausgebaut werden', 'Rathaus fest');
// Brunnen und Zufriedenheit
s.waren.stein = 50; S.bauen(s, 'f1', 'brunnen'); s.waren.fleisch = 200; S.vorspulen(s, 600);
ok(s.zufrieden > 0.95, 'Zufriedenheit fast 100 % mit Fleisch und Brunnen: ' + s.zufrieden.toFixed(2));
s.waren.fleisch = 0; S.pause(s, 'w2'); S.vorspulen(s, 600);
ok(s.zufrieden < 0.55, 'ohne Fleisch sinkt Zufriedenheit: ' + s.zufrieden.toFixed(2));
// Offline begrenzt auf 8 h
const t = S.neu(0); const r = S.aufholen(t, 24 * 3600 * 1000);
ok(r.gekappt && Math.abs(r.zeit - 8 * 3600) < 1, 'Offline auf 8 h begrenzt');
// Alte/leere Spielstände
ok(S.pruefen(null, 5).gold === 60, 'leerer Spielstand -> neu');
const alt = { gold: 5, waren: { holz: 1 }, plaetze: {}, gesamt: {} }; S.pruefen(alt, 0);
ok(alt.waren.fleisch === 0 && alt.gesamt.holz === 0 && alt.zufrieden === 0.5, 'fehlende Felder ergänzt');
// ---------- Phase 2a: Dorf ----------
let d = S.neu(0); d.gold = 1e5; for (const w in d.waren) d.waren[w] = 0; d.waren.holz = 5000; d.waren.stein = 5000;
ok(S.bauen(d, 'f1', 'saegewerk') === 'Ab Rang Dorf', 'Sägewerk erst im Dorf');
ok(S.kannErschliessen(d, 'sued') === 'Ab Rang Dorf', 'Südwiesen erst im Dorf');
ok(S.bauen(d, 'nf1', 'huette') === 'Gebiet noch nicht erschlossen', 'Platz im Nordwald gesperrt');
ok(S.erschliessen(d, 'nord') === null, 'Nordwald erschließen'); S.vorspulen(d, 601);
ok(d.gebiete.nord.fertig && S.bauen(d, 'nf1', 'huette') === null, 'Nordwald erschlossen, Platz nutzbar');
d.plaetze.f2.lvl = 3; ok(S.kannAusbauen(d, 'f2') === 'Braucht Bretter (ab Dorf)', 'Stufe 4 braucht Bretter');
ok(S.aufsteigen(d) === 'Auftrag noch nicht erfüllt', 'Aufstieg erst nach Auftrag');
d.auftragFertig = true; ok(S.aufsteigen(d) === null && d.rang === 1 && !d.auftragFertig, 'Aufstieg zum Dorf');
// Kette Getreide -> Mehl -> Brot mit genug Arbeitern
for (const id of ['f3', 'f4', 'f5', 'f6']) { S.bauen(d, id, 'huette'); }
S.vorspulen(d, 20); for (const id of ['f2', 'f3', 'f4', 'f5', 'f6', 'nf1']) d.plaetze[id].lvl = 3;
S.bauen(d, 'nf2', 'bauernhof'); S.bauen(d, 'fl', 'muehle'); S.bauen(d, 'f1', 'baecker'); S.vorspulen(d, 91);
ok(d.plaetze.fl.lvl === 1 && d.plaetze.f1.lvl === 1, 'Mühle und Bäckerei stehen');
S.vorspulen(d, 120);
ok(d.zuletzt.proBetrieb.nf2 > 3.9 && d.zuletzt.proBetrieb.fl > 3.9 && d.zuletzt.proBetrieb.f1 > 3.9, 'Kette läuft: je 4/min');
ok(d.gesamt.mehl > 0 && d.gesamt.brot > 0, 'Mehl und Brot entstehen');
// Mangel: Bauernhof pausieren -> Mühle meldet fehlendes Getreide
S.pause(d, 'nf2'); d.waren.getreide = 0; S.vorspulen(d, 10);
ok(d.zuletzt.zustand.fl === 'mangel:getreide', 'Mühle meldet Getreidemangel');
S.pause(d, 'nf2');
// Volles Lager stoppt den Betrieb
d.waren.getreide = S.lagerPlatz(d); S.pause(d, 'fl'); S.vorspulen(d, 10);
ok(d.zuletzt.zustand.nf2 === 'voll' && d.waren.getreide <= S.lagerPlatz(d) + 1e-9, 'Volles Lager stoppt Bauernhof');
S.pause(d, 'fl');
// Häuser wachsen einzeln: mit Brot und Kleidung -> Fachwerkhaus
d.waren.brot = 100; d.waren.kleidung = 100; S.vorspulen(d, 125);
const fw = S.hauser(d).filter(h => d.plaetze[h].fw).length;
ok(fw === S.hauser(d).length, 'alle versorgten Hütten werden Fachwerkhäuser: ' + fw);
ok(S.hausEinwohner(d.plaetze.f2) === 12, 'Fachwerkhaus Stufe 3 hat 12 Bewohner');
// Nur halb so viel Kleidung wie nötig -> nur ein Teil der Häuser versorgt
d.waren.brot = 1e4; d.waren.kleidung = 0; S.pause(d, 'f1');
S.vorspulen(d, 1805); ok(S.hauser(d).every(h => !d.plaetze[h].fw), 'ohne Kleidung nach 30 min wieder Hütten');
// Unmut: Wegzug und Streik
const u = S.neu(0); u.unmut = 1800 + 34200 / 2; ok(Math.abs(S.wegzug(u) - 0.15) < 1e-9, 'Wegzug 15 % bei halbem Unmut');
u.unmut = 8000; ok(S.streik(u), 'Streik nach langem Unmut');
// Alter Spielstand aus Phase 1 lädt
const v1 = { v: 1, t: 0, gold: 50, waren: { holz: 10, stein: 2, fleisch: 3 }, plaetze: { rathaus: { b: 'rathaus', lvl: 1 }, lager: { b: 'lagerhaus', lvl: 2 }, f2: { b: 'huette', lvl: 2 } }, zufrieden: 0.6, gesamt: { holz: 10, stein: 0, fleisch: 0, gold: 5 }, auftragFertig: true };
S.pruefen(v1, 0); ok(v1.rang === 0 && v1.waren.brot === 0 && v1.gebiete && v1.unmut === 0 && S.einwohner(v1) === 6, 'Spielstand aus Phase 1 lädt');
ok(S.aufsteigen(v1) === null && v1.rang === 1, 'erfüllter Auftrag aus Phase 1 erlaubt Aufstieg');

// ---------- Phase 2b: Marktflecken ----------
const m = S.neu(0); m.rang = 1; m.gold = 1e5; for (const w in m.waren) m.waren[w] = 0;
Object.assign(m.waren, { holz: 2000, stein: 2000, bretter: 2000, fleisch: 500 }); m.plaetze.lager.lvl = 4;
ok(S.bauen(m, 'mp1', 'taverne') === 'Ab Rang Marktflecken', 'Marktplatz erst ab Marktflecken');
ok(S.kannErschliessen(m, 'sumpf') === 'Ab Rang Marktflecken', 'Sumpf erst ab Marktflecken');
m.auftragFertig = true; ok(S.aufsteigen(m) === null && m.rang === 2 && S.rang(m).titel === 'Baron', 'Aufstieg zum Marktflecken');
ok(S.bauen(m, 'f1', 'taverne') === 'Passt nicht auf diesen Platz', 'Taverne nur am Marktplatz');
ok(S.bauen(m, 'mp1', 'markt') === null && S.bauen(m, 'mp2', 'taverne') === null, 'Markt und Taverne auf dem Marktplatz');
ok(S.bauen(m, 'f1', 'hopfengarten') === null && S.bauen(m, 'f3', 'brauerei') === null && S.bauen(m, 'f4', 'imkerei') === null && S.bauen(m, 'f5', 'kerzenzieher') === null && S.bauen(m, 'f6', 'bauernhof') === null, 'neue Betriebe bauen');
ok(S.erschliessen(m, 'sumpf') === null, 'Sumpf trockenlegen');
S.vorspulen(m, 7201);
ok(D.PLAETZE.filter(p => p.gebiet === 'sumpf').every(p => S.platzOffen(m, p)), 'Sumpf hat 8 offene Bauplätze');
['su1', 'su2', 'su3'].forEach(id => S.bauen(m, id, 'huette')); S.vorspulen(m, 20);
ok(m.gesamt.bier > 0 && m.gesamt.kerzen > 0, 'Bier und Kerzen entstehen');
// Taverne ohne Bier: Wunsch nicht erfüllt, Blase
m.waren.bier = 0; S.pause(m, 'f3'); S.vorspulen(m, 10);
ok(m.zuletzt.erfuellung.taverne === 0 && m.zuletzt.zustand.mp2 === 'mangel:bier', 'Taverne ohne Bier ist leer');
S.pause(m, 'f3');
// Bürgerhaus: Fachwerkhaus + Bier + Kerzen
for (const id of S.hauser(m)) { m.plaetze[id].fw = true; m.plaetze[id].lvl = 3; }
Object.assign(m.waren, { brot: 1000, kleidung: 1000, bier: 1000, kerzen: 1000 }); S.pause(m, 'mp1');
m.plaetze.mp2.lvl = 5; S.vorspulen(m, 125);
ok(S.hauser(m).every(h => m.plaetze[h].bh), 'versorgte Fachwerkhäuser werden Bürgerhäuser');
ok(S.hausEinwohner(m.plaetze.f2) === 20, 'Bürgerhaus Stufe 3 hat 20 Bewohner');
ok(S.auftrag(m).find(z => z.id === 'buergerhaus').wert === S.hauser(m).length, 'Auftrag zählt Bürgerhäuser');
m.waren.kerzen = 0; S.pause(m, 'f5'); S.vorspulen(m, 1805);
ok(S.hauser(m).every(h => !m.plaetze[h].bh && m.plaetze[h].fw), 'ohne Kerzen zurück zum Fachwerkhaus');
S.pause(m, 'f5');
// Markt: drei Stufen
const k = S.neu(0); k.rang = 2; k.plaetze.mp1 = { b: 'markt', lvl: 1, bau: null, pause: false }; k.plaetze.lager.lvl = 2;
k.waren.holz = 250; k.waren.stein = 250; const g0 = k.gold;
S.vorspulen(k, 60); ok(k.waren.holz >= 249 && k.waren.stein >= 249, 'Markt verkauft nichts bei Stufe Nie');
S.marktSetzen(k, 'holz', 1); S.vorspulen(k, 60);
ok(Math.abs(k.gesamt.markt - 4 * 0.5) < 0.2 && k.waren.holz < 250, 'Markt verkauft 4 Holz/min ab halb voll: ' + k.gesamt.markt.toFixed(2));
k.waren.holz = 120; const v0 = k.gesamt.markt; S.vorspulen(k, 60); ok(k.gesamt.markt - v0 < 1e-9, 'unter der Grenze kein Verkauf');
S.marktSetzen(k, 'stein', 2); k.waren.stein = 250; S.vorspulen(k, 60); ok(k.waren.stein > 249 - 1e-9 - 4 && k.waren.stein >= 0.85 * 250 - 1e-9, 'fast voll: verkauft nur über 85 %');
// Alter Dorf-Spielstand ohne Markt lädt
const v2 = JSON.parse(JSON.stringify(d)); delete v2.markt; delete v2.gesamt.markt; S.pruefen(v2, 0); ok(v2.markt && v2.gesamt.markt === 0, 'Dorf-Spielstand lädt mit Markt');
console.log(fehler ? fehler + ' Fehler' : 'Selbsttest OK');
process.exit(fehler ? 1 : 0);
