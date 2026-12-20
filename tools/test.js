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
// Offline begrenzt auf 12 h
const t = S.neu(0); const r = S.aufholen(t, 24 * 3600 * 1000);
ok(r.gekappt && Math.abs(r.zeit - 12 * 3600) < 1, 'Offline auf 12 h begrenzt');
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

// ---------- Phase 3: Stadt ----------
const c = S.neu(0); c.rang = 2; c.gold = 1e6; for (const w in c.waren) c.waren[w] = 3000; c.plaetze.lager.lvl = 5;
ok(S.kannErschliessen(c, 'erzberg') === 'Ab Rang Stadt', 'Erzberg erst ab Stadt');
ok(S.bauen(c, 'f1', 'koehlerei') === 'Ab Rang Stadt' && S.bauen(c, 'tor', 'stadtmauer') === 'Ab Rang Stadt', 'Stadt-Gebäude erst ab Stadt');
ok(!S.kosten('baecker', 4, c).werkzeug, 'Marktflecken: Stufe 4 ohne Werkzeug');
c.auftragFertig = true; ok(S.aufsteigen(c) === null && c.rang === 3 && S.rang(c).titel === 'Graf', 'Aufstieg zur Stadt');
ok(S.kosten('baecker', 4, c).werkzeug === 9 && !S.kosten('baecker', 3, c).werkzeug, 'Stadt: Stufe 4 kostet Werkzeug (9)');
ok(S.kosten('kaserne', 2, c).werkzeug === 45 && !S.kosten('kirche', 1, c).werkzeug && !S.kosten('koehlerei', 1, c).werkzeug, 'Kaserne kostet Werkzeug, Köhlerei Stufe 1 nicht');
ok(S.bauen(c, 'f1', 'stadtmauer') === 'Passt nicht auf diesen Platz' && S.bauen(c, 'tor', 'stadtmauer') === null, 'Stadtmauer nur am Stadttor');
ok(S.erschliessen(c, 'erzberg') === null, 'Erzberg erschließen'); S.vorspulen(c, 14401);
ok(D.PLAETZE.filter(p => p.gebiet === 'erzberg').every(p => S.platzOffen(c, p)) && D.PLAETZE.filter(p => p.gebiet === 'erzberg' && p.typ === 'hang').length === 3, 'Erzberg: 10 Plätze, 3 am Hang');
ok(S.bauen(c, 'ef1', 'erzmine') === 'Passt nicht auf diesen Platz' && S.bauen(c, 'eh1', 'erzmine') === null, 'Erzmine nur am Hang');
['f2', 'f3', 'f4', 'f5', 'f6'].forEach(id => delete c.plaetze[id]);
ok(S.bauen(c, 'f3', 'koehlerei') === null && S.bauen(c, 'f4', 'schmelze') === null && S.bauen(c, 'f5', 'werkzeugschmied') === null && S.bauen(c, 'tw2', 'waffenschmied') === null, 'Eisen-Betriebe bauen');
for (const w of ['kohle', 'erz', 'eisen', 'werkzeug', 'waffen']) c.waren[w] = 0;
['nf1', 'nf2', 'sf1', 'sf2', 'sf3'].forEach(id => { c.gebiete.nord = c.gebiete.sued = { fertig: true }; c.plaetze[id] = { b: 'huette', lvl: 5, bau: null, pause: false, fw: true, bh: true }; });
S.vorspulen(c, 7200);
ok(c.gesamt.kohle > 0 && c.gesamt.erz > 0 && c.gesamt.eisen > 0 && c.gesamt.werkzeug > 0 && c.gesamt.waffen > 0, 'Kohle, Erz, Eisen, Werkzeug, Waffen entstehen');
// Verteidigung: Bürgerwehr 10, Mauer Stufe 1 +10, Wachen mit Waffen 4 je Wache
ok(S.verteidigung(c) === 20, 'Verteidigung Bürgerwehr + Palisade = 20: ' + S.verteidigung(c));
ok(S.bauen(c, 'ef2', 'kaserne') === 'Passt nicht auf diesen Platz', 'Kaserne nur am Stadttor');
c.gebiete.west = { fertig: true }; ok(S.bauen(c, 'tw1', 'kaserne') === null, 'Kaserne bauen'); S.vorspulen(c, 601);
c.waren.waffen = 100; S.vorspulen(c, 10);
ok(S.wachen(c) === 4 && S.verteidigung(c) === 36, 'Kaserne: 4 Wachen mit Waffen = +16: ' + S.verteidigung(c));
c.waren.waffen = 0; S.pause(c, 'tw2'); S.vorspulen(c, 10);
ok(S.verteidigung(c) === 26 && c.zuletzt.zustand.tw1 === 'mangel:waffen', 'ohne Waffen nur 1,5 je Wache: ' + S.verteidigung(c));
S.pause(c, 'tw2');
// Steinhaus: Bürgerhaus + Kirche + Heiler
Object.assign(c.waren, { brot: 3000, kleidung: 3000, kerzen: 3000, bier: 3000, fleisch: 3000 });
c.plaetze.mp2 = { b: 'taverne', lvl: 5, bau: null, pause: false }; c.plaetze.f1 = { b: 'brunnen', lvl: 5, bau: null, pause: false };
c.plaetze.ww1 = { b: 'kapelle', lvl: 5, bau: null, pause: false };
S.vorspulen(c, 130);
ok(S.hauser(c).every(h => c.plaetze[h].bh && !c.plaetze[h].sh), 'ohne Kirche und Heiler kein Steinhaus');
c.plaetze.wf2 = { b: 'kirche', lvl: 5, bau: null, pause: false }; c.plaetze.wf3 = { b: 'heiler', lvl: 5, bau: null, pause: false };
S.vorspulen(c, 125);
ok(S.hauser(c).every(h => c.plaetze[h].sh), 'mit Kirche und Heiler werden Bürgerhäuser zu Steinhäusern');
ok(S.hausEinwohner(c.plaetze.nf1) === 54 && S.auftrag(c).find(z => z.id === 'steinhaus').wert === 5, 'Steinhaus Stufe 5 hat 54 Bewohner, Auftrag zählt');
delete c.plaetze.wf3; S.vorspulen(c, 1805);
ok(S.hauser(c).every(h => !c.plaetze[h].sh && c.plaetze[h].bh), 'ohne Heiler zurück zum Bürgerhaus');
// Überfälle: Ankündigung, Countdown, Bericht
const o = S.neu(0); o.rang = 2; o.auftragFertig = true; S.aufsteigen(o); o.plaetze.f2.lvl = 5; o.plaetze.w1 = { b: 'holzfaeller', lvl: 3, bau: null, pause: false };
ok(o.ueberfall.naechster === 7200 && !o.ueberfall.kommt, 'erster Überfall in 2 Stunden');
S.vorspulen(o, 7201); ok(o.ueberfall.kommt && o.ueberfall.kommt.art === 'woelfe' && o.ueberfall.kommt.rest > 800, 'Wölfe angekündigt mit Countdown');
o.ueberfall.kommt.staerke = 5; S.vorspulen(o, 901);
ok(!o.ueberfall.kommt && o.ueberfall.berichte[0].sieg && o.ueberfall.ungelesen === 1 && o.gesamt.abgewehrt === 1, 'schwacher Angriff abgewehrt, Bericht da');
ok(o.ueberfall.naechster >= 28800 - 901 && o.ueberfall.naechster <= 57600, 'nächster Überfall in 8 bis 16 Stunden');
o.ueberfall.naechster = 1; o.ueberfall.zahl = 3; S.vorspulen(o, 5); o.ueberfall.kommt.staerke = 100; o.ueberfall.kommt.art = 'raubritter';
o.waren.holz = 1000; o.gold = 1000; S.vorspulen(o, 901);
const b = o.ueberfall.berichte[0];
ok(!b.sieg && b.raub.holz > 0 && b.raub.gold > 0 && b.schaden === 'w1' && o.plaetze.w1.kaputt, 'starker Angriff: Raub und Schaden: ' + JSON.stringify(b.raub));
{ // Verlust sinkt mit der Verteidigung, nie unter 2 %, höchstens 30 %
  const R = S.raubAnteil; ok(Math.abs(R(100, 0) - 0.3) < 1e-9 && R(100, 100) < R(100, 50) && R(100, 400) < R(100, 100) && R(100, 1e6) === 0.02 && R(100, 100) > 0.09 && R(100, 100) < 0.12, 'Raubkurve: ' + [R(100, 0), R(100, 100), R(100, 400)].map(x => x.toFixed(3)));
  ok(Math.abs(b.anteil - R(100, b.verteidigung)) < 1e-9 && b.raub.gold >= Math.floor(1000 * b.anteil), 'Raub nach Kurve, Gold mit vollem Anteil');
  const w = o.ueberfall.berichte[1]; ok(w.sieg && w.anteil >= 0.02 && w.raub.gold === undefined, 'auch abgewehrte Angriffe rauben etwas (Wölfe nur Fleisch)');
}
S.vorspulen(o, 10); ok(o.zuletzt.zustand.w1 === 'kaputt' && !o.zuletzt.proBetrieb.w1, 'beschädigter Betrieb steht still');
o.gold = 1e5; o.waren.bretter = 1e4; o.waren.stein = 1e4; o.waren.holz = 1e4;
ok(S.reparieren(o, 'w1') === null && !o.plaetze.w1.kaputt, 'Reparieren');
// Stadtmauer hat 6 Abschnitte
ok(S.maxStufe('stadtmauer') === 6 && S.maxStufe('baecker') === 5, 'Stadtmauer 6 Abschnitte');
// Marktflecken-Spielstand ohne Überfall-Daten lädt
const v3 = JSON.parse(JSON.stringify(m)); delete v3.ueberfall; delete v3.uhr; S.pruefen(v3, 0); ok(v3.ueberfall && v3.ueberfall.berichte && v3.uhr === 0, 'Marktflecken-Spielstand lädt');
// ---------- Phase 4: Residenzstadt ----------
{
const rz = S.neu(0); rz.rang = 3; rz.auftragFertig = true; rz.gold = 1e6; for (const w in rz.waren) rz.waren[w] = 3000;
rz.plaetze.lager.lvl = 5;
ok(S.kannErschliessen(rz, 'huegel'), 'Burghügel erst ab Residenzstadt');
ok(S.kannBauen(rz, 'f3', 'kontor') && S.kannBauen(rz, 'f3', 'badehaus'), 'Kontor und Badehaus erst ab Residenzstadt');
ok(S.aufsteigen(rz) === null && rz.rang === 4 && D.RAENGE[4].wuensche.wein, 'Aufstieg zur Residenzstadt');
ok(S.erschliessen(rz, 'huegel') === null, 'Burghügel freimachen'); S.vorspulen(rz, 21601, 60);
ok(D.PLAETZE.filter(p => p.gebiet === 'huegel').length === 4 && S.platzOffen(rz, S.platz('burg')), 'Burghügel: Burgplatz und 3 Plätze');
ok(S.kannBauen(rz, 'hf1', 'burg') === 'Passt nicht auf diesen Platz' && S.kannBauen(rz, 'burg', 'kontor') === 'Passt nicht auf diesen Platz', 'Burg nur auf dem Burgplatz');
for (const w in rz.waren) rz.waren[w] = 3000;
ok(S.bauen(rz, 'burg', 'burg') === null, 'Burg bauen');
ok(S.maxStufe('burg') === 6 && !S.kannAbreissen(rz, 'burg') === false, 'Burg hat 6 Abschnitte, nicht abreißbar');
// Burg-Vorteile
const vb0 = S.verteidigung(rz), st0 = S.steuer(rz, 100);
rz.plaetze.burg.bau = null; rz.plaetze.burg.lvl = 4;
ok(S.verteidigung(rz) === vb0 + 120 && Math.abs(S.steuer(rz, 100) - st0 * 1.1) < 1e-9, 'Burg Abschnitt 4: Verteidigung +120, Steuern +10 %');
ok(S.auftrag(rz).find(z => z.id === 'burg').wert === 4, 'Auftrag zählt Burg-Abschnitte');
// Kontor kauft Wein und Salz bis zur Grenze
rz.waren.wein = 0; rz.waren.salz = 0; rz.plaetze.hf1 = { b: 'kontor', lvl: 1, bau: null, pause: false };
const g0 = rz.gold; S.vorspulen(rz, 600, 10);
ok(rz.waren.wein > 0 && rz.waren.salz > 0 && rz.gold < g0 + 1e5, 'Kontor kauft Wein und Salz');
S.kontorSetzen(rz, 'wein', 0); const w0 = rz.waren.wein; S.vorspulen(rz, 60, 10);
ok(rz.waren.wein <= w0, 'Kontor: Wein auf Nie kauft nichts');
S.kontorSetzen(rz, 'salz', 1); rz.waren.salz = 0; rz.gesamt.kontor = 0; rz.plaetze.hf1.lvl = 5; S.vorspulen(rz, 7200, 10);
ok(rz.waren.salz <= S.lagerPlatz(rz) * 0.5 + 1 && rz.waren.salz > S.lagerPlatz(rz) * 0.4, 'Kontor kauft bis halb voll: ' + Math.round(rz.waren.salz));
const arm = S.neu(0); arm.rang = 4; arm.gold = 10; arm.plaetze.f3 = { b: 'kontor', lvl: 3, bau: null, pause: false }; S.vorspulen(arm, 60, 10);
ok(arm.gold >= -1e-9 && arm.waren.wein <= 10 / 6 + 1e-9 + 5, 'Kontor kauft nur mit Gold');
// Badehaus braucht Kohle
rz.plaetze.hf2 = { b: 'badehaus', lvl: 3, bau: null, pause: false }; rz.waren.kohle = 0; S.vorspulen(rz, 30, 10);
ok(rz.zuletzt.zustand.hf2 === 'mangel:kohle' && rz.zuletzt.erfuellung.badehaus === 0, 'Badehaus ohne Kohle wirkt nicht');
rz.waren.kohle = 1000; S.vorspulen(rz, 30, 10);
ok(rz.zuletzt.erfuellung.badehaus > 0 && rz.waren.kohle < 1000, 'Badehaus heizt mit Kohle');
// Patrizierhaus: Steinhäuser mit Wein, Salz und Badehaus
const pz = S.neu(0); pz.rang = 4; pz.gold = 1e6; for (const w in pz.waren) pz.waren[w] = 4000; pz.plaetze.lager.lvl = 5; pz.kontor = { wein: 2, salz: 2 };
pz.plaetze.f2 = { b: 'huette', lvl: 5, bau: null, pause: false, fw: true, bh: true, sh: true };
for (const [id, b] of [['f1', 'brunnen'], ['f3', 'kapelle'], ['f4', 'taverne'], ['f5', 'kirche'], ['f6', 'heiler'], ['w1', 'badehaus']]) pz.plaetze[id] = { b, lvl: 5, bau: null, pause: false };
pz.gebiete.huegel = { fertig: true };
S.vorspulen(pz, 125, 5);
ok(pz.plaetze.f2.ph && S.hausEinwohner(pz.plaetze.f2) === 80, 'Steinhaus wächst zum Patrizierhaus mit 80 Bewohnern');
ok(S.auftrag(pz).find(z => z.id === 'patrizierhaus').wert === 1, 'Auftrag zählt Patrizierhäuser');
pz.waren.wein = 0; pz.kontor.wein = 0; S.vorspulen(pz, 1805, 5);
ok(!pz.plaetze.f2.ph && pz.plaetze.f2.sh, 'ohne Wein zurück zum Steinhaus');
// Fremdes Heer nur ab Residenzstadt
const hz = S.neu(0); hz.rang = 3; hz.ueberfall.zahl = 20; let heer = false;
for (let i = 0; i < 200; i++) { hz.ueberfall.kommt = null; hz.ueberfall.naechster = 0; S.schritt(hz, 1); if (hz.ueberfall.kommt && hz.ueberfall.kommt.art === 'heer') heer = true; }
ok(!heer, 'kein fremdes Heer in der Stadt');
hz.rang = 4; for (let i = 0; i < 200; i++) { hz.ueberfall.kommt = null; hz.ueberfall.naechster = 0; S.schritt(hz, 1); if (hz.ueberfall.kommt && hz.ueberfall.kommt.art === 'heer') heer = true; }
ok(heer, 'fremdes Heer in der Residenzstadt');
// Markt verkauft keinen Wein; Königsstadt erreichbar
ok(D.WAREN.wein.kauf && D.WAREN.salz.kauf, 'Wein und Salz sind Kaufwaren');
const kg = S.neu(0); kg.rang = 4; kg.auftragFertig = true; ok(S.aufsteigen(kg) === null && kg.rang === 5 && S.auftrag(kg).length === 6, 'Aufstieg zum König mit Auftrag zum Kaiser');
S.vorspulen(kg, 60, 10); ok(S.kannAufsteigen(kg), 'nach dem König kein weiterer Rang');
// Stadt-Spielstand ohne Kontor lädt
const v4 = JSON.parse(JSON.stringify(rz)); delete v4.kontor; S.pruefen(v4, 0); ok(v4.kontor && typeof v4.kontor === 'object', 'Stadt-Spielstand lädt');
}
// ---------- Ereignisse und Jahreszeiten ----------
{
const P = (st, id, b, l, x) => st.plaetze[id] = Object.assign({ b, lvl: l, bau: null, pause: false }, x || {});
const tag = 86400;
// Jahreszeiten
const j = S.neu(0);
ok(S.jahreszeit(j).name === 'Frühling' && S.jahreszeit(j).woche === 1 && !S.jahreszeit(j).aktiv, 'Spiel beginnt im Frühling, im Weiler noch ohne Wirkung');
j.rang = 1; S.vorspulen(j, 7 * tag, 600);
ok(S.jahreszeit(j).name === 'Sommer' && S.jahreszeit(j).woche === 2, 'nach einer Woche ist Sommer');
ok(Math.abs(S.felderFaktor(j) - 1.15) < 1e-9, 'Sommer: Felder +15 %');
const jw = S.neu(0); jw.rang = 1; jw.kalender = 21 * tag + 10;
ok(S.jahreszeit(jw).name === 'Winter' && S.heizen(jw) && Math.abs(S.felderFaktor(jw) - 0.7) < 1e-9, 'Winter: Felder −30 %, Heizen');
P(jw, 'sf1', 'bauernhof', 2); P(jw, 'w1', 'holzfaeller', 1);
for (const h of ['f3', 'f4', 'f5']) P(jw, h, 'huette', 3);
const rw = S.raten(jw), rs = S.raten(Object.assign(JSON.parse(JSON.stringify(jw)), { kalender: 7 * tag }));
ok(Math.abs(rw.moeglich.sf1 / rs.moeglich.sf1 - 0.7 / 1.15) < 1e-9 && rw.moeglich.w1 === rs.moeglich.w1, 'Winter trifft nur Felder');
ok(Math.abs(rw.verbrauch.holz - rw.ew * D.CFG.jahreszeiten.heizholz) < 1e-9 && !rs.verbrauch.holz, 'Heizholz nur im Winter');
const kalt = JSON.parse(JSON.stringify(jw)), warm = JSON.parse(JSON.stringify(jw));
kalt.waren.holz = 0; delete kalt.plaetze.w1; warm.waren.holz = 500; for (const x of [kalt, warm]) { x.waren.fleisch = 500; x.zufrieden = 0.5; S.vorspulen(x, 300); }
ok(warm.zufrieden - kalt.zufrieden > 0.05, 'ohne Heizholz frieren die Bürger: ' + kalt.zufrieden.toFixed(2) + ' < ' + warm.zufrieden.toFixed(2));
// Ereignisse nur beim Spielen, frühestens nach 10 Minuten
const e = S.neu(0); e.rang = 1; S.sitzungStart(e);
let ev = null; for (let i = 0; i < 599; i++) ev = ev || S.ereignisTick(e, 1);
ok(!ev, 'kein Ereignis in den ersten 10 Minuten');
for (let i = 0; i < 400 && !ev; i++) ev = S.ereignisTick(e, 1);
ok(ev && ev.art === 'haendler' && e.ereignis.haendler.angebote.length === 3, 'im Dorf kommt der Wanderhändler mit 3 Angeboten');
const e0 = S.neu(0); S.sitzungStart(e0); let ev0 = null; for (let i = 0; i < 60; i++) ev0 = ev0 || S.ereignisTick(e0, 60);
ok(!ev0, 'im Weiler keine Ereignisse');
const vorher = e.ereignis.naechstes - e.ereignis.sitzung; ok(vorher >= 600 && vorher <= 900, 'nächstes Ereignis frühestens 10 Minuten später');
S.vorspulen(e, 7200, 60); ok(!e.ereignis.haendler, 'kein Ereignis im Hintergrund, Händler zieht weiter') ;
e.ereignis.haendler = null; S.ereignisTick(e, 0); ok(!e.ereignis.haendler, 'Händler zieht nach einer Stunde weiter');
// Händler handeln
const hd = S.neu(0); hd.rang = 1; P(hd, 'lager', 'lagerhaus', 3); for (const w in hd.waren) hd.waren[w] = 100; hd.waren.holz = 500; hd.waren.stein = 400; hd.gold = 99999;
S.haendlerKommt(hd); const an = hd.ereignis.haendler.angebote;
ok(an[0].will === 'holz' && an[1].will === 'stein' && an.every(a => a.typ !== 'tausch' || (a.gib !== 'holz' && a.gib !== 'stein')), 'Händler will, wovon du viel hast');
const g0 = hd.waren[an[0].gib], h0 = hd.waren.holz;
ok(S.haendlerHandeln(hd, 0) === null && hd.waren.holz === h0 - an[0].willMenge && hd.waren[an[0].gib] === Math.min(S.lagerPlatz(hd), g0 + an[0].gibMenge), 'Tausch klappt');
ok(S.haendlerHandeln(hd, 0) === 'Schon gehandelt', 'jedes Angebot nur einmal');
an[2].id = 'baumeister'; ok(S.haendlerHandeln(hd, 2) === null && hd.ereignis.baumeister, 'Baumeister gekauft');
S.bauen(hd, 'f3', 'brunnen'); ok(hd.plaetze.f3.bau.rest === S.bauzeit('brunnen', 1) / 2 && !hd.ereignis.baumeister, 'Baumeister halbiert die nächste Baustelle');
S.bauen(hd, 'f4', 'brunnen'); ok(hd.plaetze.f4.bau.rest === S.bauzeit('brunnen', 1), 'danach wieder normal');
const sp = S.neu(0); sp.rang = 1; sp.gold = 99999; S.haendlerKommt(sp); sp.ereignis.haendler.angebote[2].id = 'kornsaecke'; const l0 = S.lagerPlatz(sp);
S.haendlerHandeln(sp, 2); ok(Math.abs(S.lagerPlatz(sp) - l0 * 1.2) < 1e-9, 'Kornsäcke: Lager +20 %'); S.vorspulen(sp, 86401, 600); ok(S.lagerPlatz(sp) === l0, 'nach einem Tag wieder normal');
const arm = S.neu(0); arm.rang = 1; arm.gold = 0; S.haendlerKommt(arm); ok(S.haendlerHandeln(arm, 2) !== null, 'ohne Gold kein Kauf');
// Unglücke
const u = S.neu(0); u.rang = 2; P(u, 'w1', 'holzfaeller', 2); for (const h of ['f3', 'f4']) P(u, h, 'huette', 3);
let m = null; for (let i = 0; i < 20 && !(m && m.id === 'feuer'); i++) { for (const id in u.plaetze) u.plaetze[id].kaputt = false; m = S.unglueck(u); }
ok(m && m.id === 'feuer' && !m.abgewendet && u.plaetze[m.ziel].kaputt, 'Feuer ohne Feuerwache beschädigt einen Betrieb');
P(u, 'f5', 'feuerwache', 5); u.plaetze.w1.kaputt = false; let fe = null;
for (let i = 0; i < 30; i++) { const x = S.unglueck(u); if (x && x.id === 'feuer') { fe = x; break; } }
ok(fe && fe.abgewendet && fe.schutz === 1 && !u.plaetze.w1.kaputt, 'mit voller Feuerwache wird das Feuer gelöscht');
ok(!D.CFG.unglueck.arten.filter(a => a.id === 'seuche').some(a => a.ab > 2) || [...Array(40)].every(() => { const x = S.unglueck(u); return !x || x.id !== 'seuche'; }), 'keine Seuche vor der Stadt');
const ms = S.neu(0); ms.rang = 2; P(ms, 'sf1', 'bauernhof', 2); for (const h of ['f3', 'f4']) P(ms, h, 'huette', 3);
let mx = null; for (let i = 0; i < 40 && !(mx && mx.id === 'missernte' && !mx.abgewendet); i++) { ms.plaetze.sf1.kaputt = false; ms.ereignis.effekte = []; mx = S.unglueck(ms); }
const r0 = S.raten(ms).moeglich.sf1; ok(mx && mx.id === 'missernte' && Math.abs(S.felderFaktor(ms) - 0.5) < 1e-9, 'Missernte halbiert die Felder');
S.vorspulen(ms, 14401, 600); ok(Math.abs(S.felderFaktor(ms) - 1) < 1e-9, 'Missernte vorbei nach 4 Stunden');
// Feste
const f = S.neu(0); f.rang = 1; ok(S.kannFest(f, 'markttag') === 'Ab Rang Marktflecken', 'Feste ab Marktflecken');
f.rang = 2; for (const h of ['f3', 'f4', 'f5']) P(f, h, 'huette', 3); for (const w in f.waren) f.waren[w] = 9999; f.gold = 99999; P(f, 'lager', 'lagerhaus', 5);
ok(S.kannFest(f, 'turnier') === 'Ab Rang Stadt', 'Turnier ab Stadt');
const st0 = S.steuer(f, 100), gf = f.gold, k = S.festKosten(f, 'markttag');
ok(S.fest(f, 'markttag') === null && Math.abs(S.steuer(f, 100) - st0 * (1.2)) < 1e-6 && f.gold === gf - k.gold, 'Markttag: +20 % Steuern, Kosten bezahlt');
ok(S.kannFest(f, 'erntedank') === 'Es wird schon gefeiert', 'nur ein Fest gleichzeitig');
S.vorspulen(f, 14401, 600); ok(Math.abs(S.steuer(f, 100) - 100 * D.CFG.steuerProEinwohner * (D.CFG.steuerFaktor[0] + D.CFG.steuerFaktor[1] * f.zufrieden)) < 1e-6 && S.kannFest(f, 'erntedank') === 'Das Rathaus braucht noch eine Pause', 'nach dem Fest Pause');
S.vorspulen(f, 86400, 600); for (const w in f.waren) f.waren[w] = 3000; ok(S.kannFest(f, 'erntedank') === null, 'nach einem Tag wieder feiern');
const tu = S.neu(0); tu.rang = 3; for (const w in tu.waren) tu.waren[w] = 9999; tu.gold = 99999; P(tu, 'lager', 'lagerhaus', 5); const v0 = S.verteidigung(tu);
S.fest(tu, 'turnier'); ok(S.verteidigung(tu) === Math.round(v0 * 1.3), 'Turnier: +30 % Verteidigung');
// Überfälle während man weg ist: höchstens einer
const ov = S.neu(0); ov.rang = 3; ov.ueberfall.naechster = 10; ov.ueberfall.zahl = 3; for (const h of ['f3', 'f4', 'f5']) P(ov, h, 'huette', 5);
S.aufholen(ov, 12 * 3600 * 1000); ok(ov.ueberfall.berichte.length === 1 && !ov.ueberfall.kommt && ov._offline === undefined, 'in 12 h Abwesenheit nur ein Überfall');
ov.ueberfall.naechster = 10; S.vorspulen(ov, 1000); ok(ov.ueberfall.berichte.length === 2, 'beim Spielen geht es normal weiter');
// Alter Spielstand bekommt Kalender
const alt = S.neu(0); delete alt.kalender; delete alt.ereignis; delete alt.gemeldet; S.pruefen(alt, 0);
ok(alt.kalender === 0 && alt.ereignis.effekte && alt.gemeldet.beginn === -1, 'alter Spielstand startet im Frühling');
}
// Abreißen: halbe Baustoffe zurück, kein Gold, Platz frei
const ab = S.neu(0); ab.plaetze.f3 = { b: 'holzfaeller', lvl: 2, bau: null, pause: false };
const erw = {}; for (const l of [1, 2]) for (const [w, n] of Object.entries(S.kosten('holzfaeller', l))) if (w !== 'gold') erw[w] = (erw[w] || 0) + n;
const er = S.abrissErstattung(ab, 'f3');
ok(Object.keys(erw).every(w => er[w] === Math.floor(erw[w] / 2)) && !er.gold, 'Erstattung = halbe Baustoffe ohne Gold: ' + JSON.stringify(er));
const holz0 = ab.waren.holz, gold0 = ab.gold;
ok(S.abreissen(ab, 'f3') === null && !ab.plaetze.f3 && ab.waren.holz === Math.min(S.lagerPlatz(ab), holz0 + (er.holz || 0)) && ab.gold === gold0, 'Abreißen macht den Platz frei');
ok(S.kannBauen(ab, 'f3', 'brunnen') !== 'Platz ist belegt', 'Platz wieder bebaubar');
ok(S.kannAbreissen(ab, 'rathaus') && S.kannAbreissen(ab, 'lager'), 'Rathaus und Lagerhaus nicht abreißbar');
ab.plaetze.f4 = { b: 'brunnen', lvl: 1, bau: { ziel: 2, rest: 10, gesamt: 10 }, pause: false }; ok(S.kannAbreissen(ab, 'f4') === 'Wird gerade gebaut', 'im Bau nicht abreißbar');
ab.plaetze.f4.bau = null; ab.plaetze.f4.kaputt = true; ok(S.kannAbreissen(ab, 'f4') === 'Erst reparieren', 'beschädigt nicht abreißbar');
ab.plaetze.tor = { b: 'stadtmauer', lvl: 1, bau: null }; ok(S.kannAbreissen(ab, 'tor'), 'Stadtmauer nicht abreißbar');
ab.waren.holz = S.lagerPlatz(ab) - 1; ab.plaetze.f5 = { b: 'holzfaeller', lvl: 3, bau: null, pause: false }; S.abreissen(ab, 'f5');
ok(ab.waren.holz === S.lagerPlatz(ab), 'Erstattung nur bis Lager voll');
// ---------- Reich ----------
{
  const r = S.neu(0); r.rang = 4; r.gold = 1e6; for (const w in r.waren) r.waren[w] = 3000;
  ok(S.kannGruenden(r, 'fischerdorf') === 'Ab Rang Königsstadt', 'Reich erst als König');
  r.rang = 5;
  ok(S.kannGruenden(r, 'weinort').startsWith('Erst Fischerdorf'), 'Weinort erst nach dem Fischerdorf');
  ok(!S.fischAktiv(r) && !('fisch' in S.wuensche(r)), 'Fisch ist erst mit dem Fischerdorf ein Wunsch');
  const g0 = r.gold; ok(S.gruenden(r, 'fischerdorf') === null && r.gold === g0 - D.POSTEN.fischerdorf.kosten.gold, 'Fischerdorf gründen kostet Gold');
  ok(S.kannPostenBauen(r, 'fischerdorf', 'k1', 'fischer') === 'Wird gerade gegründet', 'während der Gründung nichts bauen');
  S.vorspulen(r, D.POSTEN.fischerdorf.zeit + 5, 10);
  const o = S.posten(r, 'fischerdorf');
  ok(!o.gruendung && o.plaetze.v.b === 'vogtei' && o.karren === 1, 'Gründung fertig: Vogtei und 1 Karren');
  ok(S.fischAktiv(r) && Math.abs(Object.values(S.wuensche(r)).reduce((a, b) => a + b, 0) - 1) < 1e-9, 'Wünsche mit Fisch zusammen 1');
  ok(S.kannPostenBauen(r, 'fischerdorf', 'k1', 'jaeger') === 'Gibt es hier nicht', 'Jäger nicht im Außenposten');
  ok(S.kannPostenBauen(r, 'fischerdorf', 'a1', 'fischer') === 'Platz ist belegt', 'Platz der Kate belegt');
  ok(S.kannPostenBauen(r, 'fischerdorf', 'a2', 'fischer') === 'Passt nicht auf diesen Platz', 'Fischer nur an der Küste');
  ok(S.kannPostenBauen(r, 'fischerdorf', 'k4', 'fischer') === 'Ab Stufe 2', 'Platz k4 erst ab Stufe 2');
  const b0 = r.waren.bretter; ok(S.postenBauen(r, 'fischerdorf', 'k1', 'fischer') === null && r.waren.bretter === b0 - 150, 'Fischer bauen, Bretter aus der Hauptstadt');
  ok(S.bauen(r, 'f1', 'fischer') !== null, 'Fischer nicht in der Hauptstadt');
  S.postenBauen(r, 'fischerdorf', 'a2', 'brunnen'); S.vorspulen(r, 700, 10);
  ok(o.plaetze.k1.lvl === 1, 'Fischer fertig');
  ok(S.kannPostenAusbauen(r, 'fischerdorf', 'k1') === 'Erst Fischerdorf auf Stufe 2', 'Ausbau nur bis zur Stufe des Postens');
  // Handel: Fisch in die Hauptstadt, Brot und Werkzeug ins Dorf
  r.waren.fisch = 0; o.waren.fisch = 0; o.waren.brot = 0; o.waren.werkzeug = 0;
  S.vorspulen(r, 600, 10);
  ok(o.waren.brot > 0 && o.waren.werkzeug > 0, 'Karren bringen Brot und Werkzeug');
  ok(o.waren.brot <= S.postenLager(o) * 0.5 + 1, 'Brot nur bis halb voll (Vorgabe)');
  ok(o.gesamt.geliefert > 0 && r.gesamt.geliefert === o.gesamt.geliefert, 'Fisch kommt in der Hauptstadt an');
  // Karren begrenzen: 1 Karren schafft last/(2*fahrt) je Minute
  o.waren.fisch = 300; const f0 = o.gesamt.geliefert; S.vorspulen(r, 60, 10);
  const rate = D.CFG.reich.last / (2 * D.POSTEN.fischerdorf.fahrt / 60);
  ok(Math.abs(o.gesamt.geliefert - f0 - rate) < 0.01, 'Karren schaffen ' + rate + ' Fisch je Minute: ' + (o.gesamt.geliefert - f0).toFixed(2));
  const k0 = S.karrenKosten(r); ok(S.karrenKaufen(r, 'fischerdorf') === null && o.karren === 2 && S.karrenKosten(r).gold > k0.gold, 'Karren kaufen, der nächste kostet mehr');
  const f1 = o.gesamt.geliefert; S.vorspulen(r, 60, 10); ok(Math.abs(o.gesamt.geliefert - f1 - 2 * rate) < 0.01, '2 Karren schaffen doppelt so viel');
  S.handelSetzen(r, 'fischerdorf', 'fisch', 0); const f2 = o.gesamt.geliefert; S.vorspulen(r, 120, 10); ok(o.gesamt.geliefert === f2, 'Handel auf Nie: nichts wird geschickt');
  S.handelSetzen(r, 'fischerdorf', 'fisch', 1); o.waren.fisch = 100; S.vorspulen(r, 60, 10); ok(o.waren.fisch >= 100 && o.gesamt.geliefert === f2, 'Über ½: unter halb bleibt alles im Dorf');
  S.handelSetzen(r, 'fischerdorf', 'fisch', 2);
  // Ohne Werkzeug arbeiten die Betriebe langsamer
  S.handelSetzen(r, 'fischerdorf', 'werkzeug', 0); o.waren.werkzeug = 0; S.vorspulen(r, 30, 10);
  ok(o.zuletzt.zustand.k1 === 'mangel:werkzeug', 'ohne Werkzeug: Mangel beim Fischer');
  S.handelSetzen(r, 'fischerdorf', 'werkzeug', 1);
  // Auftrag und Stufe
  o.gesamt.geliefert = 5500; o.plaetze.a3 = { b: 'kate', lvl: 4, bau: null, pause: false }; S.vorspulen(r, 10, 10);
  ok(o.auftragFertig && S.postenAufsteigen(r, 'fischerdorf') === null && o.stufe === 2, 'Fischerdorf steigt auf Stufe 2');
  ok(S.kannPostenBauen(r, 'fischerdorf', 'k4', 'fischer') === null, 'neuer Platz ab Stufe 2');
  for (const w in r.waren) r.waren[w] = 3000; ok(S.gruenden(r, 'weinort') === null, 'Weinort nach Fischerdorf Stufe 2');
  // Adelshof mit Fisch, Auftrag zum Kaiser
  const h = { b: 'huette', lvl: 5, fw: true, bh: true, sh: true, ph: true, ah: true }; ok(S.hausEinwohner(h) === 100 && S.istAdelshof(h), 'Adelshof 100 Bewohner');
  ok(S.auftrag(r).map(z => z.id).join() === 'postenStufe5,grossbau,adelshof,einwohner,zufrieden,gesamt.geliefert', 'Auftrag zum Kaiser');
  // Speichern und Laden
  const kopie = S.pruefen(JSON.parse(JSON.stringify(r)), 0); ok(S.posten(kopie, 'fischerdorf').stufe === 2 && S.posten(kopie, 'weinort').gruendung, 'Reich bleibt beim Laden erhalten');
  const alt2 = S.pruefen({ gold: 5, waren: {}, plaetze: {}, gesamt: {} }, 0); ok(alt2.reich && alt2.reich.karrenGekauft === 0, 'alter Spielstand bekommt ein leeres Reich');
  // Abreißen im Außenposten erstattet in die Hauptstadt
  const br = r.waren.bretter; ok(S.postenAbreissen(r, 'fischerdorf', 'k1') === null && r.waren.bretter >= br && !o.plaetze.k1, 'Abriss im Dorf');
  ok(S.kannPostenAbreissen(r, 'fischerdorf', 'v') === 'Kann nicht abgerissen werden', 'Vogtei bleibt');
}
// Stadtkasse, Privilegien, Sofort fertig, Großbauten
{
  const k = S.neu(0); k.rang = 2; k.gold = 1000;
  k.plaetze.m1 = { b: 'stadtmauer', lvl: 3, bau: null, pause: false };
  ok(S.kasse(k).summe === 0, 'Keine Kosten vor der Stadt');
  k.rang = 3; const ks = S.kasse(k); ok(ks.sold === S.verteidigungTeile(k).mauer * D.CFG.kasse.sold && ks.sold > 0, 'Sold je Verteidigungspunkt');
  const g0 = k.gold, v0 = S.verteidigung(k); k.gesamt.kosten = 0;
  const st = S.steuer(k, S.einwohner(k)); S.vorspulen(k, 3600, 10);
  ok(Math.abs(k.gesamt.kosten - ks.summe) < 1 || k.gold < 1, 'Sold wird stündlich bezahlt');
  k.gold = 0; for (let i = 0; i < 20; i++) { k.gold = 0; S.vorspulen(k, 600, 10); }
  ok(k.kasseFehlt > 0.9 && S.verteidigung(k) < v0 * 0.6, 'Ohne Gold sinkt die Verteidigung');
  k.gold = 1e7; S.vorspulen(k, 7200, 10); ok(k.kasseFehlt < 0.01 && S.verteidigung(k) === v0, 'Mit Gold erholt sich die Verteidigung');
  // Privilegien
  const pv = S.neu(0); pv.rang = 3; pv.gold = 3e6; const l0 = S.lagerPlatz(pv);
  ok(S.kannPrivileg(pv, 'zollrecht') === 'Ab Rang Königsstadt', 'Zollrecht erst als König');
  ok(S.privilegKaufen(pv, 'stapelrecht') === null && pv.gold === 3e6 - 250000 && Math.abs(S.lagerPlatz(pv) - l0 * 1.1) < 1e-6, 'Stapelrecht vergrößert Lager');
  ok(S.privilegPreis(pv, 'stapelrecht') === 750000, 'Zweite Stufe teurer');
  S.privilegKaufen(pv, 'stapelrecht'); S.privilegKaufen(pv, 'stapelrecht');
  ok(S.kannPrivileg(pv, 'stapelrecht') === 'Höchste Stufe erreicht', 'Drei Stufen');
  ok(S.privilegKaufen(pv, 'baurecht') === 'Zu wenig Gold', 'Privileg braucht Gold');
  pv.gold = 1e6; S.privilegKaufen(pv, 'baurecht'); pv.waren.holz = 999; pv.waren.stein = 999;
  S.bauen(pv, 'f1', 'brunnen'); ok(Math.abs(pv.plaetze.f1.bau.gesamt - D.GEBAEUDE.brunnen.zeit[0] * 0.9) < 1e-6, 'Baurecht verkürzt Bauzeit');
  // Sofort fertig
  const sk = S.sofortKosten(pv, 'f1'); pv.gold = sk - 1; ok(S.sofort(pv, 'f1') === 'Zu wenig Gold', 'Sofort braucht Gold');
  pv.gold = sk + 5; ok(S.sofort(pv, 'f1') === null && pv.plaetze.f1.lvl === 1 && !pv.plaetze.f1.bau && pv.gold === 5, 'Sofort fertig');
  ok(S.sofortKosten(pv, 'f1') === null, 'Keine Baustelle mehr');
  // Großbau
  const gb = S.neu(0); gb.rang = 5; gb.gold = 1e8; for (const w in gb.waren) gb.waren[w] = 4000;
  ok(S.kannBauen(gb, 'g1', 'kathedrale') === 'Gebiet noch nicht erschlossen', 'Großbau-Platz erst räumen');
  ok(S.erschliessen(gb, 'koenig2') === null && gb.gebiete.koenig2.gesamt === D.CFG.grossPlatz.zeit[0] && gb.gold === 1e8 - 300000, 'Erster Platz');
  ok(S.gebietKosten(gb, 'koenig1').gold === 800000, 'Zweiter Platz teurer');
  S.vorspulen(gb, D.CFG.grossPlatz.zeit[0] + 10, 60);
  for (const w in gb.waren) gb.waren[w] = 4000;
  ok(S.kannBauen(gb, 'g2', 'kirche') === 'Passt nicht auf diesen Platz' && S.bauen(gb, 'g2', 'palast') === null, 'Palast auf Großbau-Platz');
  gb.plaetze.g2 = { b: 'palast', lvl: 5, bau: null, pause: false };
  ok(S.grossFertig(gb) === 1 && Math.abs(S.grossBonus(gb, 'steuerBonus') - 0.1) < 1e-9, 'Palast fertig bringt Steuern');
  ok(S.auftrag(gb).find(z => z.id === 'grossbau').ok, 'Großbau im Kaiser-Auftrag');
  ok(S.kannAbreissen(gb, 'g2') === 'Kann nicht abgerissen werden', 'Großbau bleibt');
  gb.plaetze.g2 = { b: 'kathedrale', lvl: 5, bau: null, pause: false }; ok(S.schutz(gb, 'heiler') === 1, 'Kathedrale schützt vor Seuche');
  // Chronik und Dynastie
  const ch = S.neu(0); ok(ch.chronik.eintraege[0].art === 'rang' && ch.dynastie === null, 'Neues Spiel: Chronik ab Beginn, keine Dynastie');
  const alt2 = JSON.parse(JSON.stringify(gb)); delete alt2.chronik; delete alt2.dynastie; alt2.gesamt.geliefert = 5000; alt2.gesamt.gold = 9000;
  const mc = S.pruefen(alt2, 0); const rk = S.rekorde(mc);
  ok(mc.chronik.eintraege[0].art === 'beginn' && rk.geliefert === 0 && rk.gold === 0 && rk.feste === 0, 'Alter Stand: Chronik zählt erst ab Update');
  ok(mc.dynastie === null, 'König hat noch keine Dynastie');
  const ky = S.pruefen(JSON.parse(JSON.stringify(alt2)), 0); ky.rang = 6; S.pruefen(ky, 0);
  ok(ky.dynastie && ky.dynastie.nr === 1 && ky.dynastie.sterne === 0, 'Kaiser-Stand bekommt Auftrag 1');
  const za = S.dynastieAuftrag(ky); ok(za.length === 3 && za.every(z => z.wert === 0 && !z.ok), 'Ziele zählen ab Auftragsbeginn');
  ok(S.dynastieAbschliessen(ky) === 'Auftrag noch nicht erfüllt', 'Erst erfüllen');
  const erfuellen = () => { for (const z of S.dynastieAuftrag(ky)) { const k = z.id === 'ware' ? z.ware : z.id; ky.gesamt[k] = (ky.gesamt[k] || 0) + z.ziel; } };
  erfuellen(); const kg0 = ky.gold, bel = S.dynastieBelohnung(ky);
  ok(bel === D.CFG.dynastie.belohnung && S.dynastieAbschliessen(ky) === null && ky.gold === kg0 + bel && ky.dynastie.nr === 2 && ky.dynastie.sterne === 1, 'Auftrag abschließen: Gold und Stern');
  ok(S.dynastieAuftrag(ky)[0].ziel === Math.round(D.CFG.dynastie.geliefert * 1.2) && S.dynastieAuftrag(ky)[1].ware !== za[1].ware, 'Nächster Auftrag 20 % größer, andere Ware');
  for (let i = 0; i < 4; i++) { erfuellen(); S.dynastieAbschliessen(ky); }
  ok(ky.dynastie.sterne === 5 && S.ehrentitel(5) === 'der Weise' && ky.chronik.eintraege.some(e => e.art === 'titel' && e.titel === 'der Weise'), 'Fünf Sterne: der Weise in der Chronik');
  ok(S.naechsterEhrentitel(5)[1] === 'der Große' && S.ehrentitel(4) === '', 'Nächster Titel');
  const n0 = ky.chronik.eintraege.length; ky.rang = 5; ky.auftragFertig = true; S.aufsteigen(ky);
  ok(ky.chronik.eintraege.length === n0 + 1 && ky.chronik.eintraege[n0].art === 'rang', 'Aufstieg kommt in die Chronik');
  // Laden alter Stand
  const alt = JSON.parse(JSON.stringify(gb)); delete alt.privilegien; delete alt.kasseFehlt; delete alt.gesamt.kosten;
  const neuS = S.pruefen(alt, 0); ok(neuS.privilegien.stapelrecht === 0 && neuS.kasseFehlt === 0 && neuS.gesamt.kosten === 0, 'Migration Kasse und Privilegien');
}

// Robustheit: zufällig beschädigte Spielstände dürfen weder abstürzen noch NaN erzeugen
{
  let z = 7; const zuf = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const basis = S.neu(0); basis.rang = 6; S.pruefen(basis, 0); basis.reich.posten.fischerdorf = { plaetze: { a1: { b: 'kate', lvl: 1 } } }; S.pruefen(basis, 0);
  basis.ueberfall.berichte = [{ uhr: 1, art: 'woelfe', name: 'Wölfe', staerke: 10, verteidigung: 20, sieg: true, raub: {} }];
  const pfade = o => { const r = []; (function lauf(x, p, t) { if (t > 4 || !x || typeof x !== 'object') return; for (const k in x) { r.push(p.concat(k)); lauf(x[k], p.concat(k), t + 1); } })(o, [], 0); return r; };
  const werte = [null, undefined, 'x', -1, 1e308, -1e308, NaN, Infinity, {}, [], true, '<img src=x onerror=alert(1)>'];
  let abst = 0, nan = 0;
  for (let i = 0; i < 400; i++) {
    const x = JSON.parse(JSON.stringify(basis)), ps = pfade(x), pf = ps[Math.floor(zuf() * ps.length)];
    let o = x; for (const k of pf.slice(0, -1)) o = o[k]; o[pf[pf.length - 1]] = werte[Math.floor(zuf() * werte.length)];
    try {
      const st = S.pruefen(x, 0); S.vorspulen(st, 120, 10); S.auftrag(st); S.dynastieAuftrag(st); S.rekorde(st);
      const zahlen = [st.gold, st.zufrieden, st.uhr, ...Object.values(st.waren)];
      for (const o2 of Object.values(st.reich.posten)) zahlen.push(o2.zufrieden, ...Object.values(o2.waren));
      if (!zahlen.every(Number.isFinite)) { nan++; if (nan < 3) console.log('  NaN bei', pf.join('.'), JSON.stringify(o[pf[pf.length - 1]])); }
      if (st.ueberfall.berichte.some(b => typeof b.staerke !== 'number' || typeof b.verteidigung !== 'number')) nan++;
    } catch (e) { abst++; if (abst < 3) console.log('  Absturz bei', pf.join('.'), e.message); }
  }
  ok(abst === 0 && nan === 0, `Beschädigte Stände: ${abst} Abstürze, ${nan} mit NaN`);
  const k = JSON.parse(JSON.stringify(basis)); k.plaetze.rathaus.lvl = Infinity; k.kalender = -1e9; k.gold = '100';
  const kp = S.pruefen(k, 0); ok(kp.plaetze.rathaus.lvl === 1 && kp.kalender === 0 && Number.isFinite(kp.gold), 'Stufe, Kalender und Gold abgesichert');
}
// Erste Schritte (Ziel-Leiste): Belohnung je Ziel, alte Stände überspringen sie
{
  const e = S.neu(0); ok(e.einstieg.schritt === 0, 'neues Spiel beginnt mit Ziel 1');
  const g0 = e.gold; ok(!S.bauen(e, 'w1', 'holzfaeller'), 'Holzfäller bauen'); const g1 = e.gold; S.vorspulen(e, 1);
  ok(e.einstieg.schritt === 1 && Math.round(e.gold - g1) >= 20, 'Ziel 1 erfüllt, +20 Gold');
  const alt = JSON.parse(JSON.stringify(e)); alt.rang = 2; delete alt.einstieg; ok(S.pruefen(alt, 0).einstieg.schritt === D.EINSTIEG.length, 'älterer Stand ohne erste Schritte');
  const neuAlt = S.neu(0); delete neuAlt.einstieg; ok(S.pruefen(neuAlt, 0).einstieg.schritt === 0, 'frischer Stand ohne Feld beginnt bei Ziel 1');
  const kaputt = S.neu(0); kaputt.einstieg = { schritt: 'x' }; ok(S.pruefen(kaputt, 0).einstieg.schritt === 0, 'kaputter Schritt repariert');
  const ganz = S.neu(0); ganz.gold = 1e6; ganz.waren.holz = 1e5; ganz.waren.stein = 1e5;
  for (const [id, b] of [['w1', 'holzfaeller'], ['w2', 'jaeger'], ['f1', 'huette'], ['h1', 'steinbruch'], ['f3', 'brunnen']]) S.bauen(ganz, id, b);
  ganz.plaetze.lager.lvl = 2; S.vorspulen(ganz, 1); ok(ganz.einstieg.schritt === D.EINSTIEG.length, 'alle ersten Schritte auf einmal: ' + ganz.einstieg.schritt);
}
console.log(fehler ? fehler + ' Fehler' : 'Selbsttest OK');
process.exit(fehler ? 1 : 0);
