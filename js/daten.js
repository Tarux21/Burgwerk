// Burgwerk – alle Spielwerte an einer Stelle.
// Zeiten in Sekunden, Produktion und Verbrauch pro Minute.
(function (root) {
const CFG = {
  version: 7,
  offlineMaxStunden: 12,
  steuerProEinwohner: 0.6,          // Gold pro Minute bei 100 % Faktor
  steuerFaktor: [0.3, 0.9],         // Faktor = a + b * Zufriedenheit
  zufriedenheitTraegheit: 60,       // Sekunden, bis sich die Zufriedenheit angleicht
  // Häuser wachsen einzeln: so lange versorgt -> Fachwerkhaus, so lange unversorgt -> zurück zur Hütte
  hausAufstieg: 120, hausAbstieg: 1800,
  // Taverne: Bier pro versorgtem Einwohner und Minute
  bierProEinwohner: 0.045,
  // Badehaus heizt mit Kohle: Kohle pro versorgtem Einwohner und Minute
  kohleProBadegast: 0.012,
  // Kontor: Fernhändler verkaufen Wein und Salz. grenze: bis zu welchem Anteil des Lagers gekauft wird
  kontor: { grenze: [null, 0.5, 1], preis: { wein: 6, salz: 4 } },
  // Markt: Grenze je Stufe als Anteil des Lagerplatzes (0 = nie verkaufen)
  marktGrenze: [null, 0.5, 0.85],
  // Ab Stadt: Ausbaustufen 4 und 5 der älteren Gebäude kosten zusätzlich Werkzeug (1 je so viel Gold)
  werkzeugJeGold: 100,
  abrissErstattung: 0.5,
  // Stadtwache: Verteidigung je Wache mit bzw. ohne Waffen, Waffen je Wache und Minute
  wache: { mitWaffen: 4, ohneWaffen: 1.5, waffen: 0.02 },
  buergerwehr: 10,                  // Grundverteidigung durch die Bürger
  // Überfälle ab Stadt: erster nach "erster" Sekunden, dann alle "abstand" (min, max) Sekunden, "vorwarnung" Countdown
  ueberfall: { erster: 7200, abstand: [28800, 57600], vorwarnung: 900, offlineMax: 1, // Jeder Überfall raubt Gold und Waren: höchstens raubMax (ohne Verteidigung), mit wachsender Verteidigung weniger, nie unter raubMin
    raubMax: 0.3, raubMin: 0.02, raubKurve: 1.5, schadenUnter: 0.5, reparatur: 0.25,
    arten: [
      { id: 'woelfe', name: 'Wölfe', faktor: 0.08, nur: ['fleisch'] },
      { id: 'raubritter', name: 'Raubritter', faktor: 0.2, ab: 2 },
      { id: 'soeldner', name: 'Söldnerbande', faktor: 0.32, ab: 6 },
      { id: 'heer', name: 'Fremdes Heer', faktor: 0.45, abRang: 4 }] },
  // Jahreszeiten (ab "ab"): je eine Woche, das Spiel beginnt im Frühling. felder: Faktor für Feldbetriebe je Jahreszeit.
  // Im Winter heizen die Häuser: Holz je Einwohner und Minute; fehlt es, sinkt die Zufriedenheit um bis zu "frieren".
  jahreszeiten: { dauer: 7 * 86400, ab: 1, vorwarnung: 2 * 86400, namen: ['Frühling', 'Sommer', 'Herbst', 'Winter'],
    felder: [1, 1.15, 1, 0.7], felderWaren: ['getreide', 'hopfen', 'wachs'], heizholz: 0.04, frieren: 0.1 },
  // Ereignisse nur beim Spielen: frühestens "erstes" Sekunden nach dem Öffnen, danach mit "abstand" (min, max)
  ereignisse: { erstes: 600, abstand: [600, 900], neueSitzung: 300 },
  // Wanderhändler ab Dorf: bleibt "dauer" Sekunden, kommt frühestens nach "pause" wieder
  haendler: { ab: 1, dauer: 3600, pause: 43200, tauschAnteil: 0.15, aufschlag: 1.25,
    besonderes: [
      { id: 'baumeister', name: 'Baumeister', text: 'Die nächste Baustelle ist doppelt so schnell fertig', steuerStunden: 1.5 },
      { id: 'kornsaecke', name: 'Kornsäcke', text: 'Lager +20 % für 1 Tag', steuerStunden: 1, effekt: 'lager', dauer: 86400, wert: 0.2 },
      { id: 'spielleute', name: 'Spielleute', text: '+10 % Zufriedenheit für 4 Stunden', steuerStunden: 1, effekt: 'zufrieden', dauer: 14400, wert: 0.1 }] },
  // Unglücke ab Marktflecken: Schutz durch Dienstgebäude; mit der Schutz-Quote wird das Unglück abgewendet
  unglueck: { ab: 2,
    arten: [
      { id: 'feuer', name: 'Feuer', schutz: 'feuer', schutzName: 'Feuerwache' },
      { id: 'seuche', name: 'Seuche', ab: 3, schutz: 'heiler', schutzName: 'Heiler', effekt: 'seuche', dauer: 14400, wert: 0.8 },
      { id: 'missernte', name: 'Missernte', schutz: 'wasser', schutzName: 'Brunnen', effekt: 'missernte', dauer: 14400, wert: 0.5 }] },
  // Feste ab Marktflecken, im Rathaus ausgerufen. kosten: je Einwohner. Danach braucht das Rathaus "pause" Sekunden.
  feste: { ab: 2, dauer: 14400, pause: 86400,
    arten: [
      { id: 'markttag', name: 'Markttag', text: '+20 % Steuern', effekt: 'steuer', wert: 0.2, kosten: { gold: 1.5, brot: 0.6, bier: 0.3 } },
      { id: 'erntedank', name: 'Erntedank', text: '+15 % Zufriedenheit', effekt: 'zufrieden', wert: 0.15, kosten: { brot: 1, fleisch: 0.6, kerzen: 0.15 } },
      { id: 'turnier', name: 'Turnier', text: '+30 % Verteidigung', effekt: 'verteidigung', wert: 0.3, ab: 3, kosten: { gold: 5, fleisch: 0.4, waffen: 0.15 } }] },
  // Reich (ab König): Außenposten mit eigenem kleinen Lager. Ochsenkarren fahren hin und zurück und tragen je "last" Waren.
  // Karren kaufen: Gold und Bretter, jeder weitere teurer. Werkzeug nutzt sich in den Betrieben ab, Brot essen die Bewohner.
  // Stadtkasse ab Stadt: laufende Kosten in Gold pro Stunde. Fehlt Gold, sinken Verteidigung und Zufriedenheit anteilig.
  kasse: { ab: 3, sold: 20, vogtei: 100, karren: 50, strafeVerteidigung: 0.5, strafeZufrieden: 0.1, traegheit: 600 },
  // Privilegien im Rathaus: drei Stufen, Preis je Stufe
  privileg: { ab: 3, preise: [250000, 750000, 2000000] },
  // Sofort fertigstellen: kostet das Doppelte der Steuern, die in der Restzeit hereinkämen
  // Dynastie: endlose Aufträge des Kaisers, jeder 20 % größer; Belohnung Gold und ein Ruhmesstern. Ziele zählen ab Auftragsbeginn.
  dynastie: { ab: 6, wachstum: 1.2, geliefert: 200000, gold: 2000000, waren: { brot: 120000, werkzeug: 4000, kleidung: 50000, bier: 40000, kerzen: 32000, waffen: 1000, fleisch: 150000 }, belohnung: 1500000,
    titel: [[5, 'der Weise'], [10, 'der Große'], [25, 'der Unsterbliche']] },
  sofort: { faktor: 2, min: 1000 },
  // Großbau-Plätze: jeder weitere kostet mehr
  grossPlatz: { kosten: [{ gold: 300000, bretter: 2000, stein: 2500, werkzeug: 300 }, { gold: 800000, bretter: 3000, stein: 3500, werkzeug: 500 }, { gold: 1500000, bretter: 4000, stein: 4000, werkzeug: 800 }], zeit: [28800, 36000, 43200] },
  reich: { ab: 5, last: 100, karren: { gold: 5000, goldPlus: 2500, bretter: 200, brettPlus: 50, werkzeug: 20, werkzeugPlus: 10 },
    lager: [300, 500, 800, 1200, 1800], plaetze: [8, 9, 10, 11, 12],
    brotJeEinwohner: 0.05, werkzeugJeWare: 0.02, ohneWerkzeug: 0.5,
    grenzeAus: [null, 0.5, 0], grenzeEin: [null, 0.5, 1], fischWunsch: 0.08, fischVerbrauch: 0.04 },
  // Unzufriedenheit eskaliert: unter "grenze" sammelt sich Unmut (Sekunden)
  unmut: { grenze: 0.4, erholung: 0.5, wegzugAb: 1800, wegzugVoll: 36000, wegzugMax: 0.3, streikAb: 7200, streikFaktor: 0.5 },
  start: {
    gold: 60, waren: { holz: 30, fleisch: 10 },
    gebaeude: { rathaus: ['rathaus', 1], lager: ['lagerhaus', 1], f2: ['huette', 1] }
  }
};

// ab: ab welchem Rang die Ware im Lager angezeigt wird
const WAREN = {
  holz:     { name: 'Holz' },
  stein:    { name: 'Stein' },
  fleisch:  { name: 'Fleisch' },
  bretter:  { name: 'Bretter', ab: 1 },
  getreide: { name: 'Getreide', ab: 1 },
  mehl:     { name: 'Mehl', ab: 1 },
  brot:     { name: 'Brot', ab: 1 },
  wolle:    { name: 'Wolle', ab: 1 },
  kleidung: { name: 'Kleidung', ab: 1 },
  hopfen:   { name: 'Hopfen', ab: 2 },
  bier:     { name: 'Bier', ab: 2 },
  wachs:    { name: 'Wachs', ab: 2 },
  kerzen:   { name: 'Kerzen', ab: 2 },
  kohle:    { name: 'Kohle', ab: 3 },
  erz:      { name: 'Erz', ab: 3 },
  eisen:    { name: 'Eisen', ab: 3 },
  werkzeug: { name: 'Werkzeug', ab: 3 },
  waffen:   { name: 'Waffen', ab: 3 },
  wein:     { name: 'Wein', ab: 4, kauf: true },
  salz:     { name: 'Salz', ab: 4, kauf: true },
  fisch:    { name: 'Fisch', ab: 5, reich: true }
};
// Verkaufspreis am Markt in Gold je Einheit
const PREISE = { holz: 0.5, stein: 0.8, fleisch: 1, bretter: 1.5, getreide: 0.6, mehl: 1, brot: 1.5, wolle: 0.8, kleidung: 3, hopfen: 0.8, bier: 2, wachs: 1, kerzen: 2.5, kohle: 1.2, erz: 1, eisen: 3, werkzeug: 6, waffen: 8, wein: 4, salz: 2.5, fisch: 1.5 };

// Stadtränge. wuensche: Gewichte (zusammen 1). verbrauch: pro Einwohner und Minute.
// haus: Waren, die ein Haus braucht, um zum Fachwerkhaus zu wachsen.
const RAENGE = [
  { name: 'Weiler', titel: 'Bürgermeister',
    wuensche: { fleisch: 0.5, wasser: 0.5 },
    verbrauch: { fleisch: 0.25 } },
  { name: 'Dorf', titel: 'Vogt',
    wuensche: { fleisch: 0.25, wasser: 0.2, brot: 0.25, kleidung: 0.15, kapelle: 0.15 },
    verbrauch: { fleisch: 0.25, brot: 0.15, kleidung: 0.05 },
    haus: ['brot', 'kleidung'] },
  { name: 'Marktflecken', titel: 'Baron',
    wuensche: { fleisch: 0.15, wasser: 0.1, brot: 0.2, kleidung: 0.15, kapelle: 0.1, taverne: 0.15, kerzen: 0.15 },
    verbrauch: { fleisch: 0.25, brot: 0.15, kleidung: 0.05, kerzen: 0.04 },
    haus: ['brot', 'kleidung'], haus2: ['taverne', 'kerzen'] },
  { name: 'Stadt', titel: 'Graf',
    wuensche: { fleisch: 0.1, wasser: 0.05, brot: 0.15, kleidung: 0.1, kapelle: 0.05, taverne: 0.1, kerzen: 0.1, kirche: 0.2, heiler: 0.15 },
    // In der Stadt essen die Leute vielfältiger: pro Kopf weniger Fleisch und Brot
    verbrauch: { fleisch: 0.15, brot: 0.1, kleidung: 0.04, kerzen: 0.03 },
    haus: ['brot', 'kleidung'], haus2: ['taverne', 'kerzen'], haus3: ['kirche', 'heiler'] },
  { name: 'Residenzstadt', titel: 'Herzog',
    wuensche: { fleisch: 0.08, wasser: 0.04, brot: 0.1, kleidung: 0.08, kapelle: 0.04, taverne: 0.08, kerzen: 0.08, kirche: 0.12, heiler: 0.1, wein: 0.1, salz: 0.08, badehaus: 0.1 },
    verbrauch: { fleisch: 0.15, brot: 0.1, kleidung: 0.04, kerzen: 0.03, wein: 0.04, salz: 0.03 },
    haus: ['brot', 'kleidung'], haus2: ['taverne', 'kerzen'], haus3: ['kirche', 'heiler'], haus4: ['wein', 'salz', 'badehaus'] },
  { name: 'Königsstadt', titel: 'König',
    wuensche: { fleisch: 0.08, wasser: 0.04, brot: 0.1, kleidung: 0.08, kapelle: 0.04, taverne: 0.08, kerzen: 0.08, kirche: 0.12, heiler: 0.1, wein: 0.1, salz: 0.08, badehaus: 0.1 },
    verbrauch: { fleisch: 0.15, brot: 0.1, kleidung: 0.04, kerzen: 0.03, wein: 0.04, salz: 0.03 },
    haus: ['brot', 'kleidung'], haus2: ['taverne', 'kerzen'], haus3: ['kirche', 'heiler'], haus4: ['wein', 'salz', 'badehaus'], haus5: ['fisch'] },
  { name: 'Kaiserstadt', titel: 'Kaiser',
    wuensche: { fleisch: 0.08, wasser: 0.04, brot: 0.1, kleidung: 0.08, kapelle: 0.04, taverne: 0.08, kerzen: 0.08, kirche: 0.12, heiler: 0.1, wein: 0.1, salz: 0.08, badehaus: 0.1 },
    verbrauch: { fleisch: 0.15, brot: 0.1, kleidung: 0.04, kerzen: 0.03, wein: 0.04, salz: 0.03 },
    haus: ['brot', 'kleidung'], haus2: ['taverne', 'kerzen'], haus3: ['kirche', 'heiler'], haus4: ['wein', 'salz', 'badehaus'], haus5: ['fisch'] }
];
const WUNSCHNAME = { fleisch: 'Fleisch', wasser: 'Brunnen', brot: 'Brot', kleidung: 'Kleidung', kapelle: 'Kapelle', taverne: 'Taverne (Bier)', kerzen: 'Kerzen', kirche: 'Kirche', heiler: 'Heiler', wein: 'Wein', salz: 'Salz', badehaus: 'Badehaus', fisch: 'Fisch' };

// platz: Bauplatz-Typ. ab: nötiger Rang. arbeiter/prod/einwohner/... je Stufe 1–5.
// ein: verbrauchte Ware je erzeugter Einheit, z. B. { holz: 2 } = 2 Holz für 1 Brett
const GEBAEUDE = {
  rathaus: { name: 'Rathaus', kat: 'fest', platz: 'rathaus', fest: true,
    text: 'Hier regierst du.' },
  lagerhaus: { name: 'Lagerhaus', kat: 'fest', platz: 'lager', fest: true,
    text: 'Mehr Platz für jede Ware.',
    platzLager: [100, 250, 600, 1500, 4000],
    kosten: [{}, { gold: 80, holz: 60 }, { gold: 250, holz: 150, stein: 60 }, { gold: 700, bretter: 200, stein: 200 }, { gold: 2000, bretter: 500, stein: 600 }],
    zeit: [0, 180, 900, 3600, 10800] },
  huette: { name: 'Holzhütte', name2: 'Fachwerkhaus', name3: 'Bürgerhaus', name4: 'Steinhaus', name5: 'Patrizierhaus', name6: 'Adelshof', kat: 'wohnen', platz: 'frei',
    text: 'Zuhause für deine Siedler. Bewohner zahlen Steuern und arbeiten in den Betrieben.',
    text2: 'Gut versorgte Bewohner haben ihre Hütte zum Fachwerkhaus ausgebaut.',
    text3: 'Wohlhabende Bewohner mit Bier und Kerzen leben im Bürgerhaus.',
    text4: 'Mit Kirche und Heiler in der Nähe bauen die Bürger ein Steinhaus mit Laden.',
    text5: 'Mit Wein, Salz und Badehaus leben hier reiche Patrizier: Fachwerk-Obergeschoss, Erker und Garten.',
    text6: 'Mit Fisch aus dem Fischerdorf wird das Patrizierhaus zum Adelshof mit Eckturm und Wappen.',
    einwohner: [4, 6, 8, 11, 14], einwohner2: [6, 9, 12, 16, 21], einwohner3: [10, 15, 20, 27, 35], einwohner4: [16, 24, 32, 42, 54], einwohner5: [24, 36, 50, 64, 80], einwohner6: [30, 45, 62, 80, 100],
    kosten: [{ holz: 10 }, { holz: 25, gold: 20 }, { holz: 50, stein: 15, gold: 60 }, { bretter: 50, stein: 40, gold: 150 }, { bretter: 100, stein: 90, gold: 350 }],
    zeit: [15, 60, 240, 900, 2700] },
  holzfaeller: { name: 'Holzfäller', kat: 'rohstoffe', platz: 'wald', ware: 'holz', prio: 2,
    text: 'Fällt Bäume und liefert Holz.',
    arbeiter: [2, 3, 4, 5, 6], prod: [4, 7, 11, 16, 22],
    kosten: [{ gold: 20 }, { gold: 50, holz: 20 }, { gold: 120, holz: 50, stein: 20 }, { gold: 300, bretter: 60, stein: 60 }, { gold: 700, bretter: 120, stein: 150 }],
    zeit: [30, 120, 480, 1800, 5400] },
  steinbruch: { name: 'Steinbruch', kat: 'rohstoffe', platz: 'hang', ware: 'stein', prio: 3,
    text: 'Bricht Stein aus dem Hang.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2, 4, 6, 9, 13],
    kosten: [{ gold: 30, holz: 20 }, { gold: 70, holz: 40 }, { gold: 160, holz: 80, stein: 20 }, { gold: 380, bretter: 90, stein: 60 }, { gold: 850, bretter: 190, stein: 150 }],
    zeit: [40, 150, 600, 2100, 6000] },
  jaeger: { name: 'Jägerhütte', kat: 'nahrung', platz: 'wald', ware: 'fleisch', prio: 1,
    text: 'Jagt im Wald und liefert Fleisch.',
    arbeiter: [1, 2, 3, 4, 5], prod: [3, 5, 8, 12, 17],
    kosten: [{ gold: 25, holz: 10 }, { gold: 60, holz: 30 }, { gold: 140, holz: 70, stein: 20 }, { gold: 320, bretter: 75, stein: 60 }, { gold: 750, bretter: 160, stein: 140 }],
    zeit: [30, 120, 480, 1800, 5400] },
  brunnen: { name: 'Brunnen', kat: 'dienste', platz: 'frei', dienst: 'wasser', posten: true,
    text: 'Versorgt Einwohner in der ganzen Stadt mit frischem Wasser.',
    versorgt: [12, 25, 45, 90, 140],
    kosten: [{ gold: 20, stein: 15 }, { gold: 50, stein: 35 }, { gold: 120, stein: 80 }, { gold: 280, stein: 170 }, { gold: 600, stein: 350 }],
    zeit: [20, 90, 360, 1200, 3600] },
  // ---- ab Dorf ----
  saegewerk: { name: 'Sägewerk', kat: 'rohstoffe', platz: 'frei', ware: 'bretter', ein: { holz: 2 }, prio: 4, ab: 1,
    text: 'Sägt aus 2 Holz 1 Brett. Bretter brauchst du für größere Bauten.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2, 3.5, 5.5, 8, 11],
    kosten: [{ gold: 80, holz: 60, stein: 20 }, { gold: 160, holz: 100, stein: 40 }, { gold: 320, holz: 180, stein: 80 }, { gold: 700, bretter: 120, stein: 160 }, { gold: 1500, bretter: 260, stein: 320 }],
    zeit: [60, 240, 900, 2700, 7200] },
  bauernhof: { name: 'Bauernhof', kat: 'nahrung', platz: 'frei', ware: 'getreide', prio: 1, ab: 1,
    text: 'Baut Getreide an. Die Mühle mahlt daraus Mehl.',
    arbeiter: [2, 3, 4, 5, 6], prod: [4, 7, 11, 18, 28],
    kosten: [{ gold: 80, holz: 60 }, { gold: 160, holz: 100 }, { gold: 320, holz: 160, stein: 40 }, { gold: 700, bretter: 120, stein: 100 }, { gold: 1500, bretter: 250, stein: 220 }],
    zeit: [60, 240, 900, 2700, 7200] },
  muehle: { name: 'Mühle', kat: 'nahrung', platz: 'fluss', ware: 'mehl', ein: { getreide: 1 }, prio: 1, ab: 1,
    text: 'Mahlt Getreide zu Mehl. Steht am Fluss.',
    arbeiter: [1, 2, 2, 3, 4], prod: [4, 7, 11, 16, 22],
    kosten: [{ gold: 120, holz: 60, stein: 60 }, { gold: 240, holz: 100, stein: 100 }, { gold: 480, holz: 160, stein: 180 }, { gold: 1000, bretter: 150, stein: 300 }, { gold: 2200, bretter: 300, stein: 600 }],
    zeit: [90, 300, 1200, 3600, 9000] },
  baecker: { name: 'Bäckerei', kat: 'nahrung', platz: 'frei', ware: 'brot', ein: { mehl: 1 }, prio: 1, ab: 1,
    text: 'Backt aus Mehl Brot für deine Bewohner.',
    arbeiter: [2, 3, 4, 5, 6], prod: [4, 7, 11, 16, 22],
    kosten: [{ gold: 100, holz: 50, stein: 40 }, { gold: 200, holz: 90, stein: 70 }, { gold: 400, holz: 150, stein: 130 }, { gold: 900, bretter: 130, stein: 250 }, { gold: 2000, bretter: 270, stein: 500 }],
    zeit: [60, 240, 900, 2700, 7200] },
  schaeferei: { name: 'Schäferei', kat: 'handwerk', platz: 'frei', ware: 'wolle', prio: 5, ab: 1,
    text: 'Hält Schafe und liefert Wolle.',
    arbeiter: [1, 2, 3, 4, 5], prod: [3, 5, 8, 12, 17],
    kosten: [{ gold: 70, holz: 50 }, { gold: 140, holz: 90 }, { gold: 280, holz: 150, stein: 30 }, { gold: 650, bretter: 110, stein: 80 }, { gold: 1400, bretter: 230, stein: 180 }],
    zeit: [60, 240, 900, 2700, 7200] },
  weberei: { name: 'Weberei', kat: 'handwerk', platz: 'frei', ware: 'kleidung', ein: { wolle: 2 }, prio: 5, ab: 1,
    text: 'Webt aus 2 Wolle 1 Kleidung.',
    arbeiter: [2, 3, 4, 5, 6], prod: [1.5, 2.5, 4, 6, 8.5],
    kosten: [{ gold: 120, holz: 80, stein: 30 }, { gold: 240, holz: 130, stein: 60 }, { gold: 480, holz: 200, stein: 120 }, { gold: 1000, bretter: 170, stein: 240 }, { gold: 2200, bretter: 350, stein: 480 }],
    zeit: [90, 300, 1200, 3600, 9000] },
  kapelle: { name: 'Kapelle', kat: 'dienste', platz: 'frei', dienst: 'kapelle', ab: 1,
    text: 'Ein Ort der Andacht. Versorgt Einwohner in der ganzen Stadt.',
    versorgt: [30, 60, 100, 190, 300],
    kosten: [{ gold: 150, holz: 80, stein: 80 }, { gold: 300, holz: 120, stein: 150 }, { gold: 600, bretter: 80, stein: 280 }, { gold: 1300, bretter: 160, stein: 500 }, { gold: 2800, bretter: 320, stein: 900 }],
    zeit: [120, 480, 1800, 5400, 14400] },
  // ---- ab Marktflecken ----
  feuerwache: { name: 'Feuerwache', kat: 'dienste', platz: 'frei', dienst: 'feuer', ab: 2,
    text: 'Löscht Brände in der ganzen Stadt. Je mehr Einwohner sie abdeckt, desto seltener brennt es.',
    versorgt: [40, 90, 160, 280, 480],
    kosten: [{ gold: 400, bretter: 120, stein: 120 }, { gold: 900, bretter: 200, stein: 250 }, { gold: 2000, bretter: 350, stein: 500 }, { gold: 5000, bretter: 600, stein: 900 }, { gold: 12000, bretter: 1000, stein: 1500 }],
    zeit: [300, 1200, 3600, 10800, 21600] },
  hopfengarten: { name: 'Hopfengarten', kat: 'nahrung', platz: 'frei', ware: 'hopfen', prio: 5, ab: 2,
    text: 'Zieht Hopfen an hohen Stangen. Die Brauerei braut daraus mit Getreide Bier.',
    arbeiter: [1, 2, 3, 4, 5], prod: [3, 5, 8, 12, 17],
    kosten: [{ gold: 250, bretter: 60, stein: 40 }, { gold: 500, bretter: 110, stein: 80 }, { gold: 1000, bretter: 200, stein: 160 }, { gold: 2000, bretter: 350, stein: 300 }, { gold: 4000, bretter: 600, stein: 550 }],
    zeit: [120, 480, 1800, 5400, 12600] },
  brauerei: { name: 'Brauerei', kat: 'nahrung', platz: 'frei', ware: 'bier', ein: { hopfen: 1, getreide: 1 }, prio: 5, ab: 2,
    text: 'Braut aus 1 Hopfen und 1 Getreide 1 Bier für die Taverne.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2, 4, 6.5, 10, 15],
    kosten: [{ gold: 350, bretter: 80, stein: 80 }, { gold: 700, bretter: 150, stein: 150 }, { gold: 1400, bretter: 260, stein: 280 }, { gold: 2800, bretter: 450, stein: 500 }, { gold: 5500, bretter: 800, stein: 900 }],
    zeit: [180, 600, 2400, 7200, 16200] },
  imkerei: { name: 'Imkerei', kat: 'handwerk', platz: 'frei', ware: 'wachs', prio: 6, ab: 2,
    text: 'Hält Bienen und liefert Wachs.',
    arbeiter: [1, 2, 3, 4, 5], prod: [2, 3.5, 5.5, 8, 11],
    kosten: [{ gold: 200, bretter: 50, stein: 30 }, { gold: 400, bretter: 90, stein: 60 }, { gold: 800, bretter: 160, stein: 120 }, { gold: 1600, bretter: 280, stein: 240 }, { gold: 3200, bretter: 500, stein: 450 }],
    zeit: [120, 480, 1800, 5400, 12600] },
  kerzenzieher: { name: 'Kerzenzieher', kat: 'handwerk', platz: 'frei', ware: 'kerzen', ein: { wachs: 1 }, prio: 6, ab: 2,
    text: 'Zieht aus 1 Wachs 1 Kerze.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2, 3.5, 5.5, 8, 11],
    kosten: [{ gold: 300, bretter: 70, stein: 60 }, { gold: 600, bretter: 130, stein: 120 }, { gold: 1200, bretter: 230, stein: 230 }, { gold: 2400, bretter: 400, stein: 420 }, { gold: 4800, bretter: 700, stein: 780 }],
    zeit: [180, 600, 2400, 7200, 16200] },
  markt: { name: 'Markt', kat: 'dienste', platz: 'markt', ab: 2,
    text: 'Verkauft von selbst nach und nach, was über deiner Grenze liegt, und bringt Gold.',
    verkauf: [4, 8, 14, 22, 32],
    kosten: [{ gold: 400, bretter: 100, stein: 100 }, { gold: 800, bretter: 180, stein: 200 }, { gold: 1600, bretter: 320, stein: 380 }, { gold: 3200, bretter: 550, stein: 700 }, { gold: 6400, bretter: 900, stein: 1300 }],
    zeit: [180, 600, 2400, 7200, 16200] },
  taverne: { name: 'Taverne', kat: 'dienste', platz: 'markt', dienst: 'taverne', ab: 2,
    text: 'Schenkt Bier aus. Versorgt die ganze Stadt, braucht dafür aber laufend Bier.',
    versorgt: [40, 80, 130, 260, 380],
    kosten: [{ gold: 400, bretter: 120, stein: 80 }, { gold: 800, bretter: 200, stein: 160 }, { gold: 1600, bretter: 360, stein: 300 }, { gold: 3200, bretter: 600, stein: 560 }, { gold: 6400, bretter: 1000, stein: 1000 }],
    zeit: [180, 600, 2400, 7200, 16200] },
  // ---- ab Stadt ----
  koehlerei: { name: 'Köhlerei', kat: 'rohstoffe', platz: 'frei', ware: 'kohle', ein: { holz: 2 }, prio: 4, ab: 3,
    text: 'Verkohlt im Meiler aus 2 Holz 1 Kohle. Schmelze und Schmieden brauchen sie.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2, 3.5, 5.5, 8, 11],
    kosten: [{ gold: 600, bretter: 150, stein: 100 }, { gold: 1200, bretter: 260, stein: 180, werkzeug: 10 }, { gold: 2400, bretter: 450, stein: 320, werkzeug: 30 }, { gold: 4800, bretter: 750, stein: 550, werkzeug: 60 }, { gold: 9000, bretter: 1200, stein: 900, werkzeug: 100 }],
    zeit: [300, 900, 3600, 9000, 18000] },
  erzmine: { name: 'Erzmine', kat: 'rohstoffe', platz: 'hang', ware: 'erz', prio: 4, ab: 3, posten: true,
    text: 'Fördert Eisenerz aus dem Berg. Braucht einen Platz am Hang.',
    arbeiter: [2, 3, 4, 6, 8], prod: [2, 3.5, 5.5, 8, 11],
    kosten: [{ gold: 800, bretter: 200, stein: 100 }, { gold: 1600, bretter: 340, stein: 180, werkzeug: 10 }, { gold: 3200, bretter: 600, stein: 320, werkzeug: 30 }, { gold: 6400, bretter: 1000, stein: 550, werkzeug: 60 }, { gold: 12000, bretter: 1600, stein: 900, werkzeug: 100 }],
    zeit: [300, 900, 3600, 9000, 18000] },
  schmelze: { name: 'Schmelze', kat: 'handwerk', platz: 'frei', ware: 'eisen', ein: { erz: 1, kohle: 1 }, prio: 4, ab: 3,
    text: 'Schmilzt aus 1 Erz und 1 Kohle 1 Eisen.',
    arbeiter: [2, 3, 4, 5, 6], prod: [1.5, 2.5, 4, 6, 8.5],
    kosten: [{ gold: 1000, bretter: 200, stein: 250 }, { gold: 2000, bretter: 340, stein: 450, werkzeug: 10 }, { gold: 4000, bretter: 600, stein: 800, werkzeug: 30 }, { gold: 8000, bretter: 1000, stein: 1380, werkzeug: 60 }, { gold: 15000, bretter: 1600, stein: 2250, werkzeug: 100 }],
    zeit: [400, 1200, 4800, 10800, 21600] },
  werkzeugschmied: { name: 'Werkzeugschmied', kat: 'handwerk', platz: 'frei', ware: 'werkzeug', ein: { eisen: 1, kohle: 1 }, prio: 4, ab: 3,
    text: 'Schmiedet aus 1 Eisen und 1 Kohle 1 Werkzeug. Werkzeug brauchst du für Stadt-Bauten und hohe Ausbaustufen.',
    arbeiter: [2, 3, 4, 5, 6], prod: [1, 2, 3, 4.5, 6.5],
    kosten: [{ gold: 1000, bretter: 250, stein: 200 }, { gold: 2000, bretter: 420, stein: 360, werkzeug: 10 }, { gold: 4000, bretter: 750, stein: 640, werkzeug: 30 }, { gold: 8000, bretter: 1250, stein: 1100, werkzeug: 60 }, { gold: 15000, bretter: 2000, stein: 1800, werkzeug: 100 }],
    zeit: [400, 1200, 4800, 10800, 21600] },
  waffenschmied: { name: 'Waffenschmied', kat: 'handwerk', platz: 'tor', ware: 'waffen', ein: { eisen: 1, kohle: 1 }, prio: 6, ab: 3,
    text: 'Schmiedet aus 1 Eisen und 1 Kohle Waffen für die Stadtwache.',
    arbeiter: [2, 3, 4, 5, 6], prod: [0.5, 1, 1.5, 2.5, 3.5],
    kosten: [{ gold: 1200, bretter: 250, stein: 250, werkzeug: 20 }, { gold: 2400, bretter: 420, stein: 450, werkzeug: 30 }, { gold: 4800, bretter: 750, stein: 800, werkzeug: 60 }, { gold: 9600, bretter: 1250, stein: 1380, werkzeug: 100 }, { gold: 18000, bretter: 2000, stein: 2250, werkzeug: 160 }],
    zeit: [400, 1200, 4800, 10800, 21600] },
  kaserne: { name: 'Kaserne', kat: 'dienste', platz: 'tor', wache: true, prio: 5, ab: 3,
    text: 'Hier wohnt die Stadtwache. Wachen kommen aus deinen Bewohnern und brauchen Waffen.',
    arbeiter: [4, 8, 12, 18, 25],
    kosten: [{ gold: 1500, bretter: 300, stein: 400 }, { gold: 3000, bretter: 510, stein: 720, werkzeug: 45 }, { gold: 6000, bretter: 900, stein: 1280, werkzeug: 90 }, { gold: 12000, bretter: 1500, stein: 2200, werkzeug: 150 }, { gold: 22500, bretter: 2400, stein: 3600, werkzeug: 240 }],
    zeit: [600, 1800, 6000, 14400, 28800] },
  kirche: { name: 'Kirche', kat: 'dienste', platz: 'frei', dienst: 'kirche', ab: 3,
    text: 'Das größte Gotteshaus der Stadt. Versorgt Einwohner in der ganzen Stadt.',
    versorgt: [60, 120, 200, 300, 420],
    kosten: [{ gold: 3000, bretter: 300, stein: 600 }, { gold: 6000, bretter: 510, stein: 1080, werkzeug: 60 }, { gold: 12000, bretter: 900, stein: 1920, werkzeug: 120 }, { gold: 24000, bretter: 1500, stein: 2800, werkzeug: 200 }, { gold: 45000, bretter: 2400, stein: 3500, werkzeug: 320 }],
    zeit: [900, 2700, 7200, 18000, 36000] },
  heiler: { name: 'Heiler', kat: 'dienste', platz: 'frei', dienst: 'heiler', ab: 3,
    text: 'Kräuter und Salben für Kranke. Versorgt Einwohner in der ganzen Stadt.',
    versorgt: [50, 100, 170, 260, 360],
    kosten: [{ gold: 1500, bretter: 250, stein: 200 }, { gold: 3000, bretter: 420, stein: 360, werkzeug: 30 }, { gold: 6000, bretter: 750, stein: 640, werkzeug: 60 }, { gold: 12000, bretter: 1250, stein: 1100, werkzeug: 100 }, { gold: 22500, bretter: 2000, stein: 1800, werkzeug: 160 }],
    zeit: [600, 1800, 6000, 14400, 28800] },
  stadtmauer: { name: 'Stadtmauer', kat: 'dienste', platz: 'mauer', ab: 3,
    text: 'Schützt die ganze Stadt. Sie wächst in 6 Abschnitten.',
    abschnitte: ['Palisade', 'Holztor', 'Steinmauer', 'Tortürme', 'Wehrtürme', 'Wehrgang'],
    schutz: [10, 20, 40, 60, 90, 130],
    kosten: [{ gold: 1500, holz: 800 }, { gold: 2500, bretter: 600, werkzeug: 20 }, { gold: 5000, stein: 1500, werkzeug: 60 }, { gold: 8000, stein: 2000, eisen: 80, werkzeug: 100 }, { gold: 12000, stein: 3000, eisen: 150, werkzeug: 150 }, { gold: 18000, stein: 3800, eisen: 250, werkzeug: 250 }],
    zeit: [3600, 7200, 14400, 21600, 28800, 43200] },
  // Residenzstadt
  kontor: { name: 'Kontor', kat: 'dienste', platz: 'frei', ab: 4,
    text: 'Fernhändler bringen Wein und Salz gegen Gold. Du legst fest, bis zu welcher Menge gekauft wird.',
    kauf: [6, 12, 20, 30, 42],
    kosten: [{ gold: 4000, bretter: 500, stein: 600, werkzeug: 40 }, { gold: 8000, bretter: 850, stein: 1080, werkzeug: 60 }, { gold: 16000, bretter: 1500, stein: 1920, werkzeug: 120 }, { gold: 32000, bretter: 2500, stein: 3000, werkzeug: 200 }, { gold: 60000, bretter: 3500, stein: 3800, werkzeug: 320 }],
    zeit: [1200, 3600, 9000, 21600, 43200] },
  badehaus: { name: 'Badehaus', kat: 'dienste', platz: 'frei', dienst: 'badehaus', ab: 4,
    text: 'Warmes Wasser für die ganze Stadt. Heizt laufend mit Kohle aus der Köhlerei.',
    versorgt: [80, 160, 260, 380, 520],
    kosten: [{ gold: 5000, bretter: 600, stein: 800 }, { gold: 10000, bretter: 1000, stein: 1440, werkzeug: 90 }, { gold: 20000, bretter: 1800, stein: 2560, werkzeug: 180 }, { gold: 40000, bretter: 3000, stein: 3500, werkzeug: 300 }, { gold: 75000, bretter: 3800, stein: 3800, werkzeug: 480 }],
    zeit: [1800, 5400, 10800, 25200, 43200] },
  burg: { name: 'Burg', kat: 'dienste', platz: 'burg', ab: 4,
    text: 'Dein Herzogssitz auf dem Hügel. Sie wächst in 6 Abschnitten; jeder bringt Verteidigung oder einen Vorteil. Fertig ist sie Pflicht für den Königstitel.',
    abschnitte: ['Bergfried', 'Ringmauer', 'Torhaus', 'Palas', 'Ecktürme', 'Festsaal und Banner'],
    schutz: [40, 80, 120, 120, 200, 250],
    steuerBonus: [0, 0, 0, 0.1, 0.1, 0.1],
    zufriedenBonus: [0, 0, 0, 0, 0, 0.1],
    kosten: [{ gold: 20000, stein: 2000, werkzeug: 150 }, { gold: 30000, stein: 3000, eisen: 150, werkzeug: 250 }, { gold: 45000, bretter: 2000, stein: 3500, eisen: 300, werkzeug: 350 },
      { gold: 65000, bretter: 3000, stein: 3500, werkzeug: 450, eisen: 450 }, { gold: 90000, stein: 3500, eisen: 600, werkzeug: 600 }, { gold: 130000, bretter: 3500, stein: 3500, werkzeug: 800, eisen: 800, wein: 1500 }],
    zeit: [14400, 21600, 28800, 43200, 57600, 86400] },
  // ---- Großbauten ab König auf eigenen Plätzen, je 5 Abschnitte ----
  kathedrale: { name: 'Kathedrale', kat: 'gross', platz: 'gross', ab: 5, gross: true,
    text: 'Das größte Gotteshaus des Reiches. Jeder Abschnitt macht die Leute zufriedener; fertig schützt sie vor jeder Seuche.',
    abschnitte: ['Fundament und Krypta', 'Kirchenschiff', 'Gewölbe', 'Glockentürme', 'Rosenfenster und Weihe'],
    zufriedenBonus: [0.01, 0.02, 0.03, 0.04, 0.05],
    kosten: [{ gold: 400000, stein: 3000, bretter: 1500, werkzeug: 300 }, { gold: 550000, stein: 3500, bretter: 2000, werkzeug: 400 }, { gold: 700000, stein: 3500, eisen: 800, werkzeug: 500 },
      { gold: 850000, stein: 3500, eisen: 1000, kerzen: 2000, werkzeug: 600 }, { gold: 1000000, stein: 3000, kerzen: 3000, wein: 2000, werkzeug: 800 }],
    zeit: [28800, 43200, 57600, 72000, 86400] },
  turnierplatz: { name: 'Turnierplatz', kat: 'gross', platz: 'gross', ab: 5, gross: true,
    text: 'Ritter aus dem ganzen Reich messen sich hier. Jeder Abschnitt stärkt die Verteidigung.',
    abschnitte: ['Kampfbahn', 'Tribünen', 'Ställe', 'Rüstkammer', 'Königsloge und Banner'],
    verteidigungBonus: [0.03, 0.06, 0.09, 0.12, 0.15],
    kosten: [{ gold: 400000, bretter: 3000, stein: 1500, werkzeug: 300 }, { gold: 550000, bretter: 3500, stein: 2000, werkzeug: 400 }, { gold: 700000, bretter: 3000, eisen: 800, werkzeug: 500 },
      { gold: 850000, waffen: 1500, eisen: 1000, kleidung: 2000, werkzeug: 600 }, { gold: 1000000, waffen: 2000, kleidung: 3000, bier: 3000, werkzeug: 800 }],
    zeit: [28800, 43200, 57600, 72000, 86400] },
  palast: { name: 'Königspalast', kat: 'gross', platz: 'gross', ab: 5, gross: true,
    text: 'Prunk für den Hof. Jeder Abschnitt bringt mehr Steuern.',
    abschnitte: ['Grundmauern', 'Prunkhalle', 'Gärten', 'Thronsaal', 'Kuppel und Wappen'],
    steuerBonus: [0.02, 0.04, 0.06, 0.08, 0.1],
    kosten: [{ gold: 400000, stein: 3000, bretter: 1500, werkzeug: 300 }, { gold: 550000, stein: 3500, bretter: 2000, werkzeug: 400 }, { gold: 700000, stein: 3500, eisen: 800, werkzeug: 500 },
      { gold: 850000, stein: 3000, salz: 2000, fisch: 2000, werkzeug: 600 }, { gold: 1000000, stein: 3000, wein: 3000, kleidung: 2000, werkzeug: 800 }],
    zeit: [28800, 43200, 57600, 72000, 86400] },
  // ---- nur im Außenposten (nur: 'posten'). Bezahlt wird aus der Hauptstadt. ----
  vogtei: { name: 'Vogtei', kat: 'fest', platz: 'vogtei', fest: true, nur: 'posten',
    text: 'Hier sitzt dein Vogt. Er schickt die Waren in die Hauptstadt und holt Brot und Werkzeug.' },
  kate: { name: 'Kate', kat: 'wohnen', platz: 'frei', nur: 'posten',
    text: 'Ein kleines Haus für die Leute im Außenposten. Sie arbeiten in den Betrieben, essen Brot und zahlen Steuern.',
    einwohner: [5, 8, 11, 15, 20],
    kosten: [{ gold: 500, bretter: 80, stein: 40 }, { gold: 1200, bretter: 150, stein: 100 }, { gold: 2500, bretter: 250, stein: 200, werkzeug: 20 }, { gold: 5000, bretter: 400, stein: 350, werkzeug: 40 }, { gold: 9000, bretter: 600, stein: 550, werkzeug: 70 }],
    zeit: [300, 900, 2700, 7200, 14400] },
  fischer: { name: 'Fischer', kat: 'nahrung', platz: 'kueste', ware: 'fisch', prio: 1, nur: 'posten',
    text: 'Fährt mit dem Boot hinaus und trocknet den Fang auf Gestellen.',
    arbeiter: [2, 3, 4, 5, 6], prod: [3, 5, 8, 12, 17],
    kosten: [{ gold: 1000, bretter: 150, stein: 50 }, { gold: 2500, bretter: 280, stein: 120, werkzeug: 20 }, { gold: 5000, bretter: 450, stein: 250, werkzeug: 40 }, { gold: 9000, bretter: 700, stein: 450, werkzeug: 70 }, { gold: 15000, bretter: 1000, stein: 700, werkzeug: 110 }],
    zeit: [600, 1800, 5400, 10800, 21600] },
  winzer: { name: 'Winzer', kat: 'nahrung', platz: 'rebhang', ware: 'wein', prio: 1, nur: 'posten',
    text: 'Pflegt die Reben am Hang und keltert Wein im Presshaus.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2.5, 4, 6.5, 10, 14],
    kosten: [{ gold: 1500, bretter: 200, stein: 100 }, { gold: 3500, bretter: 350, stein: 200, werkzeug: 25 }, { gold: 7000, bretter: 550, stein: 380, werkzeug: 50 }, { gold: 12000, bretter: 850, stein: 600, werkzeug: 90 }, { gold: 20000, bretter: 1200, stein: 900, werkzeug: 140 }],
    zeit: [600, 1800, 5400, 10800, 21600] },
  salzsieder: { name: 'Salzsieder', kat: 'handwerk', platz: 'saline', ware: 'salz', prio: 1, nur: 'posten',
    text: 'Siedet Sole aus der Quelle in großen Pfannen zu Salz.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2.5, 4, 6.5, 10, 14],
    kosten: [{ gold: 1500, bretter: 150, stein: 200 }, { gold: 3500, bretter: 280, stein: 380, werkzeug: 25 }, { gold: 7000, bretter: 450, stein: 650, werkzeug: 50 }, { gold: 12000, bretter: 700, stein: 1000, werkzeug: 90 }, { gold: 20000, bretter: 1000, stein: 1500, werkzeug: 140 }],
    zeit: [600, 1800, 5400, 10800, 21600] }
};

// Ketten für die Anzeige (Sprechblase antippen)
const KETTEN = {
  brot: ['getreide', 'mehl', 'brot'],
  kleidung: ['wolle', 'kleidung'],
  bretter: ['holz', 'bretter'],
  bier: ['hopfen', 'bier'],
  kerzen: ['wachs', 'kerzen'],
  kohle: ['holz', 'kohle'],
  eisen: ['erz', 'eisen'],
  werkzeug: ['eisen', 'werkzeug'],
  waffen: ['eisen', 'waffen']
};

// Vorschau auf spätere Phasen (im Baumenü gesperrt)
const GESPERRT = [];

// Bauplätze (Welt). gebiet: gehört zu einem Gebiet, das erst erschlossen werden muss. ab: nötiger Rang.
const PLAETZE = [
  { id: 'rathaus', x: 165, y: 423, typ: 'rathaus' },
  { id: 'lager', x: 354, y: 524, typ: 'lager' },
  { id: 'w1', x: -105, y: 288, typ: 'wald' },
  { id: 'w2', x: -150, y: 477, typ: 'wald' },
  { id: 'w3', x: 12, y: 180, typ: 'wald' },
  { id: 'h1', x: 390, y: 194, typ: 'hang' },
  { id: 'h2', x: 516, y: 308, typ: 'hang' },
  { id: 'fl', x: 471, y: 707, typ: 'fluss', ab: 1 },
  { id: 'f1', x: 75, y: 329, typ: 'frei' },
  { id: 'f2', x: 273, y: 308, typ: 'frei' },
  { id: 'f3', x: 12, y: 558, typ: 'frei' },
  { id: 'f4', x: 183, y: 632, typ: 'frei' },
  { id: 'f5', x: -6, y: 707, typ: 'frei' },
  { id: 'f6', x: 330, y: 720, typ: 'frei' },
  // Nordwald
  { id: 'nw1', x: -194, y: 4, typ: 'wald', gebiet: 'nord' },
  { id: 'nw2', x: -33, y: -56, typ: 'wald', gebiet: 'nord' },
  { id: 'nf1', x: -123, y: 113, typ: 'frei', gebiet: 'nord' },
  { id: 'nf2', x: 111, y: 45, typ: 'frei', gebiet: 'nord' },
  // Südwiesen
  { id: 'sf1', x: -40, y: 860, typ: 'frei', gebiet: 'sued' },
  { id: 'sf2', x: 111, y: 909, typ: 'frei', gebiet: 'sued' },
  { id: 'sf3', x: 309, y: 963, typ: 'frei', gebiet: 'sued' },
  { id: 'sf4', x: 57, y: 1058, typ: 'frei', gebiet: 'sued' },
  { id: 'sfl', x: 480, y: 1058, typ: 'fluss', gebiet: 'sued' },
  // Westwald
  { id: 'ww1', x: -406, y: 356, typ: 'wald', gebiet: 'west' },
  { id: 'ww2', x: -384, y: 639, typ: 'wald', gebiet: 'west' },
  { id: 'wf1', x: -319, y: 464, typ: 'frei', gebiet: 'west' },
  { id: 'wf2', x: -286, y: 734, typ: 'frei', gebiet: 'west' },
  { id: 'wf3', x: -450, y: 518, typ: 'frei', gebiet: 'west' },
  // Marktplatz (ab Marktflecken)
  { id: 'mp1', x: 89, y: 808, typ: 'markt', ab: 2 },
  { id: 'mp2', x: 223, y: 804, typ: 'markt', ab: 2 },
  // Sumpf
  { id: 'su1', x: -335, y: 825, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su2', x: -210, y: 855, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su3', x: -255, y: 975, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su4', x: -360, y: 925, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su5', x: -310, y: 1055, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su6', x: -175, y: 1055, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su7', x: -460, y: 840, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su8', x: -135, y: 945, typ: 'frei', gebiet: 'sumpf' },
  // Stadttor (ab Stadt): hier wird die Stadtmauer gebaut, daneben Kaserne und Waffenschmied
  { id: 'tor', x: 37, y: 1271, typ: 'mauer', ab: 3 },
  { id: 'tw1', x: -64, y: 1186, typ: 'tor', ab: 3 },
  { id: 'tw2', x: 145, y: 1193, typ: 'tor', ab: 3 },
  // Erzberg am Ostufer
  { id: 'eh1', x: 869, y: 632, typ: 'hang', gebiet: 'erzberg' },
  { id: 'eh2', x: 991, y: 626, typ: 'hang', gebiet: 'erzberg' },
  { id: 'eh3', x: 930, y: 707, typ: 'hang', gebiet: 'erzberg' },
  { id: 'ef1', x: 815, y: 808, typ: 'frei', gebiet: 'erzberg' },
  { id: 'ef2', x: 944, y: 815, typ: 'frei', gebiet: 'erzberg' },
  { id: 'ef3', x: 1072, y: 774, typ: 'frei', gebiet: 'erzberg' },
  { id: 'ef4', x: 863, y: 923, typ: 'frei', gebiet: 'erzberg' },
  { id: 'ef5', x: 1004, y: 916, typ: 'frei', gebiet: 'erzberg' },
  { id: 'ef6', x: 795, y: 1031, typ: 'frei', gebiet: 'erzberg' },
  { id: 'ef7', x: 944, y: 1031, typ: 'frei', gebiet: 'erzberg' },
  // Burghügel (ab Residenzstadt): Burgplatz und 3 freie Plätze am Fuß
  { id: 'burg', x: 910, y: 295, typ: 'burg', gebiet: 'huegel' },
  { id: 'hf1', x: 759, y: 450, typ: 'frei', gebiet: 'huegel' },
  { id: 'hf2', x: 917, y: 488, typ: 'frei', gebiet: 'huegel' },
  { id: 'hf3', x: 1065, y: 443, typ: 'frei', gebiet: 'huegel' },
  { id: 'g1', x: -188, y: -390, typ: 'gross', gebiet: 'koenig1' },
  { id: 'g2', x: 165, y: -430, typ: 'gross', gebiet: 'koenig2' },
  { id: 'g3', x: 543, y: -390, typ: 'gross', gebiet: 'koenig3' }
];
const PLATZNAME = { wald: 'Bauplatz am Wald', hang: 'Bauplatz am Hang', frei: 'Freier Bauplatz', fluss: 'Bauplatz am Fluss', markt: 'Platz am Marktplatz', mauer: 'Stadttor', tor: 'Platz am Stadttor', burg: 'Burgplatz',
  kueste: 'Platz an der Küste', rebhang: 'Platz am Rebhang', saline: 'Platz an der Solequelle', vogtei: 'Vogtei', gross: 'Großbau-Platz' };

// Gebiete hinter dem Schleier. form: Ellipse, die nach dem Erschließen frei wird. ab: nötiger Rang.
const GEBIETE = {
  nord: { name: 'Nordwald', ab: 0, kosten: { gold: 100, holz: 150 }, zeit: 600, text: '2 Plätze am Wald, 2 freie Plätze',
    form: { x: -40, y: 30, rx: 235, ry: 155 } },
  sued: { name: 'Südwiesen', ab: 1, kosten: { gold: 300, holz: 200, stein: 100 }, zeit: 1800, text: '4 freie Plätze und ein Platz am Fluss',
    form: { x: 220, y: 965, rx: 330, ry: 140 } },
  west: { name: 'Westwald', ab: 1, kosten: { gold: 600, bretter: 150, stein: 150 }, zeit: 3600, text: '2 Plätze am Wald, 3 freie Plätze',
    form: { x: -370, y: 545, rx: 170, ry: 250 } },
  sumpf: { name: 'Sumpf', ab: 2, kosten: { gold: 1500, bretter: 400, stein: 300 }, zeit: 7200, text: 'Trockenlegen: 8 freie Bauplätze',
    form: { x: -300, y: 945, rx: 250, ry: 170 } },
  erzberg: { name: 'Erzberg', ab: 3, kosten: { gold: 5000, bretter: 1000, stein: 800 }, zeit: 14400, text: 'Brücke über den Fluss: 3 Hangplätze für Erzminen, 7 freie Plätze',
    form: { x: 935, y: 830, rx: 225, ry: 265 } },
  huegel: { name: 'Burghügel', ab: 4, kosten: { gold: 12000, bretter: 1500, stein: 1500, werkzeug: 150 }, zeit: 21600, text: 'Den Hügel freimachen: Platz für die Burg und 3 freie Bauplätze am Fuß',
    form: { x: 912, y: 370, rx: 225, ry: 220 } },
  // Großbau-Plätze ab König. Kosten und Dauer hängen davon ab, wie viele schon geräumt sind (CFG.grossPlatz).
  koenig1: { name: 'Großbau-Platz West', ab: 5, gross: true, kosten: {}, zeit: 0, text: 'Ein Platz im Königsviertel für einen Großbau: Kathedrale, Turnierplatz oder Königspalast. Jeder weitere Platz kostet mehr.', form: { x: -188, y: -414, rx: 140, ry: 108 } },
  koenig2: { name: 'Großbau-Platz Mitte', ab: 5, gross: true, kosten: {}, zeit: 0, text: 'Ein Platz im Königsviertel für einen Großbau: Kathedrale, Turnierplatz oder Königspalast. Jeder weitere Platz kostet mehr.', form: { x: 165, y: -454, rx: 140, ry: 108 } },
  koenig3: { name: 'Großbau-Platz Ost', ab: 5, gross: true, kosten: {}, zeit: 0, text: 'Ein Platz im Königsviertel für einen Großbau: Kathedrale, Turnierplatz oder Königspalast. Jeder weitere Platz kostet mehr.', form: { x: 543, y: -414, rx: 140, ry: 108 } }
};
const LICHTUNG = { x: 300, y: 465, rx: 280, ry: 305 };

// Aufträge der Krone, je Rang einer
const AUFTRAEGE = [
  { name: 'Vom Weiler zum Dorf', ziele: [
    { id: 'einwohner', text: 'Einwohner', ziel: 30 },
    { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 70 },
    { id: 'lager', text: 'Lagerhaus auf Stufe', ziel: 2 },
    { id: 'gesamt.holz', text: 'Holz geschlagen (gesamt)', ziel: 500 }] },
  { name: 'Vom Dorf zum Marktflecken', ziele: [
    { id: 'einwohner', text: 'Einwohner', ziel: 90 },
    { id: 'fachwerk', text: 'Fachwerkhäuser', ziel: 6 },
    { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 75 },
    { id: 'gesamt.brot', text: 'Brot gebacken (gesamt)', ziel: 1500 },
    { id: 'gebiete', text: 'Gebiete erschlossen', ziel: 2 }] },
  { name: 'Vom Marktflecken zur Stadt', ziele: [
    { id: 'einwohner', text: 'Einwohner', ziel: 200 },
    { id: 'buergerhaus', text: 'Bürgerhäuser', ziel: 5 },
    { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 80 },
    { id: 'gesamt.kerzen', text: 'Kerzen gezogen (gesamt)', ziel: 6000 },
    { id: 'gesamt.markt', text: 'Gold am Markt verdient (gesamt)', ziel: 20000 }] },
  { name: 'Von der Stadt zur Residenzstadt', ziele: [
    { id: 'einwohner', text: 'Einwohner', ziel: 300 },
    { id: 'steinhaus', text: 'Steinhäuser', ziel: 6 },
    { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 80 },
    { id: 'gesamt.werkzeug', text: 'Werkzeug geschmiedet (gesamt)', ziel: 2500 },
    { id: 'verteidigung', text: 'Verteidigung', ziel: 150 }] },
  { name: 'Von der Residenzstadt zur Königsstadt', ziele: [
    { id: 'burg', text: 'Burg fertig (Abschnitte)', ziel: 6 },
    { id: 'einwohner', text: 'Einwohner', ziel: 450 },
    { id: 'patrizierhaus', text: 'Patrizierhäuser', ziel: 5 },
    { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 85 },
    { id: 'verteidigung', text: 'Verteidigung', ziel: 400 }] }
];

// Tochterstädte als Außenposten (ab König, nacheinander). Plätze: ab = nötige Stufe des Außenpostens.
// fahrt: Sekunden für eine Strecke. waren: was der Posten schickt (ware2 erst ab Stufe ware2Ab).
// auftraege[i]: Ziel für den Schritt von Stufe i+1 auf i+2. geliefert = in die Hauptstadt geschickte Waren.
const POSTEN = {
  fischerdorf: { name: 'Fischerdorf', ware: 'fisch', farbe: '#8ccdf0', fahrt: 600, karte: 'kueste',
    text: 'Ein Außenposten an der Küste. Er schickt Fisch in die Hauptstadt.',
    kosten: { gold: 25000, bretter: 1500, stein: 1500, werkzeug: 200 }, zeit: 14400,
    plaetze: [
      { id: 'v', x: 200, y: 298, typ: 'vogtei' },
      { id: 'a1', x: 92, y: 258, typ: 'frei', ab: 1 }, { id: 'a2', x: 315, y: 258, typ: 'frei', ab: 1 }, { id: 'a3', x: 78, y: 420, typ: 'frei', ab: 1 },
      { id: 'a4', x: 322, y: 420, typ: 'frei', ab: 1 }, { id: 'k1', x: 75, y: 585, typ: 'kueste', ab: 1 }, { id: 'k2', x: 325, y: 585, typ: 'kueste', ab: 1 },
      { id: 'a5', x: 200, y: 143, typ: 'frei', ab: 1 }, { id: 'k3', x: -60, y: 560, typ: 'kueste', ab: 1 },
      { id: 'k4', x: 460, y: 560, typ: 'kueste', ab: 2 }, { id: 'a6', x: 31, y: 130, typ: 'frei', ab: 3 }, { id: 'a7', x: 369, y: 123, typ: 'frei', ab: 4 }, { id: 'k5', x: 200, y: 632, typ: 'kueste', ab: 5 }] },
  weinort: { name: 'Weinort', ware: 'wein', farbe: '#c98bd6', fahrt: 900, karte: 'reben', voraus: { posten: 'fischerdorf', stufe: 2 },
    text: 'Ein Außenposten an sonnigen Hängen. Er schickt Wein in die Hauptstadt, billiger als das Kontor.',
    kosten: { gold: 40000, bretter: 2000, stein: 2000, werkzeug: 300 }, zeit: 21600,
    plaetze: [
      { id: 'v', x: 200, y: 460, typ: 'vogtei' },
      { id: 'a1', x: 78, y: 488, typ: 'frei', ab: 1 }, { id: 'a2', x: 322, y: 488, typ: 'frei', ab: 1 }, { id: 'a3', x: 132, y: 636, typ: 'frei', ab: 1 },
      { id: 'a4', x: 281, y: 643, typ: 'frei', ab: 1 }, { id: 'r1', x: 78, y: 298, typ: 'rebhang', ab: 1 }, { id: 'r2', x: 214, y: 258, typ: 'rebhang', ab: 1 },
      { id: 'r3', x: 348, y: 292, typ: 'rebhang', ab: 1 }, { id: 'a5', x: 11, y: 636, typ: 'frei', ab: 1 },
      { id: 'r4', x: 139, y: 136, typ: 'rebhang', ab: 2 }, { id: 'r5', x: 288, y: 123, typ: 'rebhang', ab: 3 }, { id: 'a6', x: 389, y: 650, typ: 'frei', ab: 4 }, { id: 'a7', x: 200, y: 771, typ: 'frei', ab: 5 }] },
  bergstadt: { name: 'Bergstadt', ware: 'salz', ware2: 'erz', ware2Ab: 3, farbe: '#d8d2c4', fahrt: 1200, karte: 'berg', voraus: { posten: 'weinort', stufe: 2 },
    text: 'Ein Außenposten in den Bergen. Er schickt Salz in die Hauptstadt, ab Stufe 3 auch Erz aus eigenen Minen.',
    kosten: { gold: 60000, bretter: 2500, stein: 2500, werkzeug: 400 }, zeit: 28800,
    plaetze: [
      { id: 'v', x: 200, y: 488, typ: 'vogtei' },
      { id: 'a1', x: 78, y: 501, typ: 'frei', ab: 1 }, { id: 'a2', x: 322, y: 501, typ: 'frei', ab: 1 }, { id: 'a3', x: 119, y: 650, typ: 'frei', ab: 1 },
      { id: 'a4', x: 281, y: 656, typ: 'frei', ab: 1 }, { id: 's1', x: 65, y: 326, typ: 'saline', ab: 1 }, { id: 's2', x: 200, y: 312, typ: 'saline', ab: 1 },
      { id: 's3', x: 335, y: 332, typ: 'saline', ab: 1 }, { id: 'a5', x: 4, y: 650, typ: 'frei', ab: 1 },
      { id: 's4', x: 396, y: 663, typ: 'saline', ab: 2 }, { id: 'h1', x: 92, y: 150, typ: 'hang', ab: 3 }, { id: 'h2', x: 308, y: 143, typ: 'hang', ab: 4 }, { id: 'h3', x: 200, y: 69, typ: 'hang', ab: 5 }] }
};
const POSTEN_AUFTRAEGE = [
  [{ id: 'einwohner', text: 'Einwohner', ziel: 20 }, { id: 'geliefert', text: 'Waren in die Hauptstadt geschickt', ziel: 5000 }],
  [{ id: 'einwohner', text: 'Einwohner', ziel: 35 }, { id: 'geliefert', text: 'Waren in die Hauptstadt geschickt', ziel: 50000 }, { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 70 }],
  [{ id: 'einwohner', text: 'Einwohner', ziel: 50 }, { id: 'geliefert', text: 'Waren in die Hauptstadt geschickt', ziel: 200000 }, { id: 'karren', text: 'Ochsenkarren', ziel: 3 }],
  [{ id: 'einwohner', text: 'Einwohner', ziel: 70 }, { id: 'geliefert', text: 'Waren in die Hauptstadt geschickt', ziel: 500000 }, { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 80 }]
];
AUFTRAEGE.push({ name: 'Von der Königsstadt zum Kaiserreich', ziele: [
  { id: 'postenStufe5', text: 'Außenposten auf Stufe 5', ziel: 3 },
  { id: 'grossbau', text: 'Großbau fertig', ziel: 1 },
  { id: 'adelshof', text: 'Adelshöfe', ziel: 4 },
  { id: 'einwohner', text: 'Einwohner der Hauptstadt', ziel: 500 },
  { id: 'zufrieden', text: 'Zufriedenheit in %', ziel: 85 },
  { id: 'gesamt.geliefert', text: 'Waren aus dem Reich (gesamt)', ziel: 2000000 }] });

// Privilegien im Rathaus, je drei Stufen
const PRIVILEGIEN = {
  stapelrecht: { name: 'Stapelrecht', text: 'Lager +10 % je Stufe', art: 'lager', wert: 0.1 },
  marktrecht: { name: 'Marktrecht', text: 'Marktpreise +10 % je Stufe', art: 'markt', wert: 0.1 },
  baurecht: { name: 'Baurecht', text: 'Bauzeit −10 % je Stufe', art: 'bauzeit', wert: 0.1 },
  zollrecht: { name: 'Zollrecht', text: 'Ochsenkarren fassen +20 Waren je Stufe', art: 'last', wert: 20, ab: 5 },
  wappenrecht: { name: 'Wappenrecht', text: 'Zufriedenheit +3 % je Stufe', art: 'zufrieden', wert: 0.03 }
};

// Erste Schritte für neue Spieler (Ziel-Leiste über der unteren Leiste). b/anzahl: so viele Gebäude dieser Art
// gebaut oder im Bau; platz/stufe: dieser Platz auf mindestens dieser Stufe. Danach zeigt die Leiste den Auftrag.
const EINSTIEG = [
  { text: 'Baue einen <b>Holzfäller</b> auf einem Platz am Wald', b: 'holzfaeller', anzahl: 1, gold: 20 },
  { text: 'Baue eine <b>Jägerhütte</b> auf einem Platz am Wald', b: 'jaeger', anzahl: 1, gold: 20 },
  { text: 'Baue eine zweite <b>Holzhütte</b> auf einem freien Platz', b: 'huette', anzahl: 2, gold: 30 },
  { text: 'Baue einen <b>Steinbruch</b> auf einem Platz am Hang', b: 'steinbruch', anzahl: 1, gold: 30 },
  { text: 'Baue einen <b>Brunnen</b> auf einem freien Platz', b: 'brunnen', anzahl: 1, gold: 40 },
  { text: 'Baue das <b>Lagerhaus</b> auf Stufe 2 aus', platz: 'lager', stufe: 2, gold: 50 }
];
const DATEN = { EINSTIEG, PRIVILEGIEN, CFG, WAREN, PREISE, RAENGE, WUNSCHNAME, GEBAEUDE, KETTEN, GESPERRT, PLAETZE, PLATZNAME, GEBIETE, LICHTUNG, AUFTRAEGE, POSTEN, POSTEN_AUFTRAEGE };
if (typeof module !== 'undefined') module.exports = DATEN; else root.DATEN = DATEN;
})(this);
