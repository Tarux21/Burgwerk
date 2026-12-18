// Burgwerk – alle Spielwerte an einer Stelle.
// Zeiten in Sekunden, Produktion und Verbrauch pro Minute.
(function (root) {
const CFG = {
  version: 2,
  offlineMaxStunden: 8,
  steuerProEinwohner: 0.6,          // Gold pro Minute bei 100 % Faktor
  steuerFaktor: [0.3, 0.9],         // Faktor = a + b * Zufriedenheit
  zufriedenheitTraegheit: 60,       // Sekunden, bis sich die Zufriedenheit angleicht
  // Häuser wachsen einzeln: so lange versorgt -> Fachwerkhaus, so lange unversorgt -> zurück zur Hütte
  hausAufstieg: 120, hausAbstieg: 1800,
  // Taverne: Bier pro versorgtem Einwohner und Minute
  bierProEinwohner: 0.06,
  // Markt: Grenze je Stufe als Anteil des Lagerplatzes (0 = nie verkaufen)
  marktGrenze: [null, 0.5, 0.85],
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
  kerzen:   { name: 'Kerzen', ab: 2 }
};
// Verkaufspreis am Markt in Gold je Einheit
const PREISE = { holz: 0.5, stein: 0.8, fleisch: 1, bretter: 1.5, getreide: 0.6, mehl: 1, brot: 1.5, wolle: 0.8, kleidung: 3, hopfen: 0.8, bier: 2, wachs: 1, kerzen: 2.5 };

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
  { name: 'Stadt', titel: 'Graf' },
  { name: 'Residenzstadt', titel: 'Herzog' },
  { name: 'Königsstadt', titel: 'König' }
];
const WUNSCHNAME = { fleisch: 'Fleisch', wasser: 'Brunnen', brot: 'Brot', kleidung: 'Kleidung', kapelle: 'Kapelle', taverne: 'Taverne (Bier)', kerzen: 'Kerzen' };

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
  huette: { name: 'Holzhütte', name2: 'Fachwerkhaus', name3: 'Bürgerhaus', kat: 'wohnen', platz: 'frei',
    text: 'Zuhause für deine Siedler. Bewohner zahlen Steuern und arbeiten in den Betrieben.',
    text2: 'Gut versorgte Bewohner haben ihre Hütte zum Fachwerkhaus ausgebaut.',
    text3: 'Wohlhabende Bewohner mit Bier und Kerzen leben im Bürgerhaus.',
    einwohner: [4, 6, 8, 11, 14], einwohner2: [6, 9, 12, 16, 21], einwohner3: [10, 15, 20, 27, 35],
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
  brunnen: { name: 'Brunnen', kat: 'dienste', platz: 'frei', dienst: 'wasser',
    text: 'Versorgt Einwohner in der ganzen Stadt mit frischem Wasser.',
    versorgt: [12, 25, 45, 70, 100],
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
    arbeiter: [2, 3, 4, 5, 6], prod: [4, 7, 11, 16, 22],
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
    versorgt: [30, 60, 100, 150, 220],
    kosten: [{ gold: 150, holz: 80, stein: 80 }, { gold: 300, holz: 120, stein: 150 }, { gold: 600, bretter: 80, stein: 280 }, { gold: 1300, bretter: 160, stein: 500 }, { gold: 2800, bretter: 320, stein: 900 }],
    zeit: [120, 480, 1800, 5400, 14400] },
  // ---- ab Marktflecken ----
  hopfengarten: { name: 'Hopfengarten', kat: 'nahrung', platz: 'frei', ware: 'hopfen', prio: 5, ab: 2,
    text: 'Zieht Hopfen an hohen Stangen. Die Brauerei braut daraus mit Getreide Bier.',
    arbeiter: [1, 2, 3, 4, 5], prod: [3, 5, 8, 12, 17],
    kosten: [{ gold: 250, bretter: 60, stein: 40 }, { gold: 500, bretter: 110, stein: 80 }, { gold: 1000, bretter: 200, stein: 160 }, { gold: 2000, bretter: 350, stein: 300 }, { gold: 4000, bretter: 600, stein: 550 }],
    zeit: [120, 480, 1800, 5400, 12600] },
  brauerei: { name: 'Brauerei', kat: 'nahrung', platz: 'frei', ware: 'bier', ein: { hopfen: 1, getreide: 1 }, prio: 5, ab: 2,
    text: 'Braut aus 1 Hopfen und 1 Getreide 1 Bier für die Taverne.',
    arbeiter: [2, 3, 4, 5, 6], prod: [2, 3.5, 5.5, 8, 11],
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
    versorgt: [40, 80, 130, 190, 260],
    kosten: [{ gold: 400, bretter: 120, stein: 80 }, { gold: 800, bretter: 200, stein: 160 }, { gold: 1600, bretter: 360, stein: 300 }, { gold: 3200, bretter: 600, stein: 560 }, { gold: 6400, bretter: 1000, stein: 1000 }],
    zeit: [180, 600, 2400, 7200, 16200] }
};

// Ketten für die Anzeige (Sprechblase antippen)
const KETTEN = {
  brot: ['getreide', 'mehl', 'brot'],
  kleidung: ['wolle', 'kleidung'],
  bretter: ['holz', 'bretter'],
  bier: ['hopfen', 'bier'],
  kerzen: ['wachs', 'kerzen']
};

// Vorschau auf spätere Phasen (im Baumenü gesperrt)
const GESPERRT = [
  { name: 'Köhlerei', kat: 'rohstoffe', ab: 'Stadt' },
  { name: 'Kirche', kat: 'dienste', ab: 'Stadt' }
];

// Bauplätze (Welt). gebiet: gehört zu einem Gebiet, das erst erschlossen werden muss. ab: nötiger Rang.
const PLAETZE = [
  { id: 'rathaus', x: 300, y: 430, typ: 'rathaus' },
  { id: 'lager',   x: 405, y: 505, typ: 'lager' },
  { id: 'w1', x: 150, y: 330, typ: 'wald' },
  { id: 'w2', x: 125, y: 470, typ: 'wald' },
  { id: 'w3', x: 215, y: 250, typ: 'wald' },
  { id: 'h1', x: 425, y: 260, typ: 'hang' },
  { id: 'h2', x: 495, y: 345, typ: 'hang' },
  { id: 'fl', x: 470, y: 640, typ: 'fluss', ab: 1 },
  { id: 'f1', x: 250, y: 360, typ: 'frei' },
  { id: 'f2', x: 360, y: 345, typ: 'frei' },
  { id: 'f3', x: 215, y: 530, typ: 'frei' },
  { id: 'f4', x: 310, y: 585, typ: 'frei' },
  { id: 'f5', x: 205, y: 640, typ: 'frei' },
  { id: 'f6', x: 375, y: 660, typ: 'frei' },
  // Nordwald
  { id: 'nw1', x: 85, y: 120, typ: 'wald', gebiet: 'nord' },
  { id: 'nw2', x: 190, y: 75, typ: 'wald', gebiet: 'nord' },
  { id: 'nf1', x: 140, y: 200, typ: 'frei', gebiet: 'nord' },
  { id: 'nf2', x: 270, y: 150, typ: 'frei', gebiet: 'nord' },
  // Südwiesen
  { id: 'sf1', x: 150, y: 800, typ: 'frei', gebiet: 'sued' },
  { id: 'sf2', x: 270, y: 790, typ: 'frei', gebiet: 'sued' },
  { id: 'sf3', x: 380, y: 830, typ: 'frei', gebiet: 'sued' },
  { id: 'sf4', x: 240, y: 900, typ: 'frei', gebiet: 'sued' },
  { id: 'sfl', x: 475, y: 900, typ: 'fluss', gebiet: 'sued' },
  // Westwald
  { id: 'ww1', x: -110, y: 380, typ: 'wald', gebiet: 'west' },
  { id: 'ww2', x: -90, y: 590, typ: 'wald', gebiet: 'west' },
  { id: 'wf1', x: -30, y: 460, typ: 'frei', gebiet: 'west' },
  { id: 'wf2', x: 0, y: 660, typ: 'frei', gebiet: 'west' },
  { id: 'wf3', x: -150, y: 500, typ: 'frei', gebiet: 'west' },
  // Marktplatz (ab Marktflecken)
  { id: 'mp1', x: 258, y: 715, typ: 'markt', ab: 2 },
  { id: 'mp2', x: 332, y: 712, typ: 'markt', ab: 2 },
  // Sumpf
  { id: 'su1', x: -150, y: 830, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su2', x: -80, y: 800, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su3', x: -20, y: 850, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su4', x: -130, y: 920, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su5', x: -60, y: 940, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su6', x: 10, y: 910, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su7', x: -195, y: 875, typ: 'frei', gebiet: 'sumpf' },
  { id: 'su8', x: 50, y: 848, typ: 'frei', gebiet: 'sumpf' }
];
const PLATZNAME = { wald: 'Bauplatz am Wald', hang: 'Bauplatz am Hang', frei: 'Freier Bauplatz', fluss: 'Bauplatz am Fluss', markt: 'Platz am Marktplatz' };

// Gebiete hinter dem Schleier. form: Ellipse, die nach dem Erschließen frei wird. ab: nötiger Rang.
const GEBIETE = {
  nord: { name: 'Nordwald', ab: 0, kosten: { gold: 100, holz: 150 }, zeit: 600, text: '2 Plätze am Wald, 2 freie Plätze',
    form: { x: 175, y: 140, rx: 190, ry: 130 } },
  sued: { name: 'Südwiesen', ab: 1, kosten: { gold: 300, holz: 200, stein: 100 }, zeit: 1800, text: '4 freie Plätze und ein Platz am Fluss',
    form: { x: 300, y: 850, rx: 270, ry: 115 } },
  west: { name: 'Westwald', ab: 1, kosten: { gold: 600, bretter: 150, stein: 150 }, zeit: 3600, text: '2 Plätze am Wald, 3 freie Plätze',
    form: { x: -70, y: 520, rx: 140, ry: 230 } },
  sumpf: { name: 'Sumpf', ab: 2, kosten: { gold: 1500, bretter: 400, stein: 300 }, zeit: 7200, text: 'Trockenlegen: 8 freie Bauplätze',
    form: { x: -70, y: 870, rx: 160, ry: 110 } },
  huegel: { name: 'Burghügel', ab: 4, gesperrt: true, form: { x: 720, y: 260, rx: 130, ry: 150 } }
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
    { id: 'gesamt.markt', text: 'Gold am Markt verdient (gesamt)', ziel: 20000 }] }
];

const DATEN = { CFG, WAREN, PREISE, RAENGE, WUNSCHNAME, GEBAEUDE, KETTEN, GESPERRT, PLAETZE, PLATZNAME, GEBIETE, LICHTUNG, AUFTRAEGE };
if (typeof module !== 'undefined') module.exports = DATEN; else root.DATEN = DATEN;
})(this);
