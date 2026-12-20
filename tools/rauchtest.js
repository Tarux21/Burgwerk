// Rauchtest im Browser (Handy-Ansicht): node tools/rauchtest.js  → „Rauchtest OK“
// Braucht Playwright mit Chromium. Prüft Reiter, Spielstandbuch, Kopieren/Einfügen,
// beschädigte Stände, Claude-Konto-Abgleich und die Sperre für zweite Fenster.
const { chromium, devices } = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fehler = 0;
const ok = (b, t) => { if (!b) { fehler++; console.log('FEHLER: ' + t); } };

(async () => {
  const browser = await chromium.launch();
  const jsFehler = [];
  async function seite({ stand, roh, konto, ctx, haengt, spaet } = {}) {
    const c = ctx || await browser.newContext({ ...devices['Pixel 7'], permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await c.newPage();
    p.on('pageerror', e => jsFehler.push(e.message));
    await p.addInitScript(([stand, roh, konto, haengt, spaet]) => {
      if (roh != null && !sessionStorage.getItem('gesetzt')) { localStorage.setItem('burgwerk-spielstand', roh); sessionStorage.setItem('gesetzt', '1'); }
      if (stand && !sessionStorage.getItem('gesetzt')) { stand.gespeichert = Date.now(); stand.t = Date.now(); localStorage.setItem('burgwerk-spielstand', JSON.stringify(stand)); sessionStorage.setItem('gesetzt', '1'); }
      if (konto) {
        window.__db = konto;
        const db = { doc: pfad => ({ get: () => { const a = () => ({ exists: pfad in window.__db, data: () => window.__db[pfad], metadata: { fromCache: false } }); return haengt ? new Promise(() => { }) : spaet && !window.__spaetDurch ? new Promise(r => setTimeout(() => { window.__spaetDurch = true; r(a()); }, spaet)) : Promise.resolve(a()); }, set: async v => { window.__db[pfad] = JSON.parse(JSON.stringify(v)); } }) };
        window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null };
      }
    }, [stand, roh, konto, haengt, spaet]);
    await p.goto(URL); await p.waitForTimeout(1500);
    return p;
  }
  const zu = p => p.evaluate(() => { document.getElementById('dialog').hidden = true; const t = document.getElementById('titelkarte'); if (t) t.remove(); });

  // 1) Neues Spiel: alle Reiter öffnen sich, automatische Buchseite entsteht auch ohne Konto
  let p = await seite();
  ok(await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Willkommen in Burgwerk!', 'Begrüßung im neuen Spiel');
  await zu(p);
  for (const r of ['bauen', 'lager', 'krone', 'chronik', 'buch', 'karte']) {
    await p.evaluate(r => BW.oeffnen(r), r); await p.waitForTimeout(150);
    ok(await p.evaluate(() => BW.ui.reiter) === r, 'Reiter ' + r);
  }
  ok(await p.evaluate(() => !!localStorage.getItem('burgwerk-buch-auto')), 'Automatische Buchseite ohne Konto');
  // Ziel-Leiste: erstes Ziel sichtbar, „Zeigen“ wählt den Holzfäller zum Setzen
  await p.evaluate(() => { BW.oeffnen('karte'); document.getElementById('dialog').hidden = true; }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.getElementById('ziel').hidden && document.getElementById('ziel').textContent.includes('Ziel 1 von 6')), 'Ziel-Leiste zeigt Ziel 1');
  await p.click('#ziel button'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => BW.ui.setzen === 'holzfaeller' && document.getElementById('ziel').hidden), 'Zeigen wählt den Holzfäller');
  await p.evaluate(() => { document.getElementById('abbruch').click(); });

  // 2) Kopieren und Einfügen: hin und zurück
  await p.evaluate(() => { BW.s.gold = 12345; BW.oeffnen('buch'); });
  await p.click('[data-a="kopieren"]'); await p.waitForTimeout(400);
  const text = await p.evaluate(() => navigator.clipboard.readText());
  ok(text.startsWith('BURGWERK1:'), 'Kopierter Text');
  await p.evaluate(() => { BW.s.gold = 1; });
  await p.click('[data-a="einfuegen"]'); await p.fill('#buchText', text); await p.click('#dlgOk'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Spielstand laden?', 'Rückfrage vor dem Laden');
  await p.click('#dlgOk'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => BW.s.gold > 12000), 'Stand aus Text geladen');
  ok(await p.evaluate(() => !!localStorage.getItem('burgwerk-buch-vorher')), 'Seite „Vor dem Laden“ angelegt');
  await p.evaluate(() => BW.oeffnen('buch')); await p.click('[data-a="einfuegen"]'); await p.fill('#buchText', '{"plaetze":{"x":{"b":"gibtsnicht"}},"uhr":1}'); await p.click('#dlgOk'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById('toast').textContent) === 'Spielstand nicht erkannt', 'Unbrauchbarer Text abgelehnt');
  await p.context().close();

  // 3) Eingefügte Texte werden nie als HTML ausgeführt
  const boese = JSON.parse(JSON.stringify(await (async () => { const S = require('../js/spiel.js'); const s = S.neu(0); s.rang = 3; S.pruefen(s, 0); return s; })()));
  boese.ueberfall.berichte = [{ uhr: 0, art: 'woelfe', name: '<img src=x onerror="window.__xss=1">', staerke: '<img src=x onerror="window.__xss=1">', verteidigung: 1, sieg: true, raub: {} }];
  p = await seite({ stand: boese }); await zu(p);
  await p.evaluate(() => BW.oeffnen('krone')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__xss === undefined), 'Kein eingeschleuster Code');
  await p.context().close();

  // 4) Beschädigter Speicher wird gesichert statt überschrieben
  p = await seite({ roh: '{kaputt' });
  ok(await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Spielstand beschädigt', 'Hinweis bei beschädigtem Stand');
  ok(await p.evaluate(() => localStorage.getItem('burgwerk-spielstand-beschaedigt')) === '{kaputt', 'Beschädigter Stand aufgehoben');
  await p.context().close();

  // 5) Claude-Konto: neuerer Konto-Stand gewinnt, der Handy-Stand kommt auf „Vor dem Laden“
  const S = require('../js/spiel.js');
  const handy = S.neu(0); handy.gold = 111;
  const imKonto = S.neu(0); imKonto.gold = 99999; imKonto.gespeichert = Date.now() + 60000; imKonto.t = Date.now();
  p = await seite({ stand: handy, konto: { 'data/users/u1/spielstand': { stand: JSON.stringify(imKonto), gespeichert: imKonto.gespeichert } } });
  await p.waitForTimeout(800);
  ok(await p.evaluate(() => BW.s.gold > 99000), 'Neuerer Konto-Stand geladen');
  ok(await p.evaluate(() => JSON.parse(JSON.parse(localStorage.getItem('burgwerk-buch-vorher')).stand).gold < 1000), 'Handy-Stand gesichert');

  // 6) Zweites Fenster: das ältere ruht
  const p2 = await seite({ ctx: p.context() });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Burgwerk ist woanders geöffnet', 'Älteres Fenster ruht');
  ok(await p2.evaluate(() => document.getElementById('dialog').hidden || document.getElementById('dlgTitel').textContent !== 'Burgwerk ist woanders geöffnet'), 'Neues Fenster spielt');

  await p.context().close();

  // 7) Zwei Geräte: hat ein anderes Gerät neuer ins Konto gespeichert, wird das übernommen statt überschrieben
  const einsKonto = S.neu(0); einsKonto.gold = 500; einsKonto.gespeichert = Date.now() - 60000; einsKonto.t = Date.now();
  p = await seite({ stand: handy, konto: { 'data/users/u1/spielstand': { stand: JSON.stringify(einsKonto), gespeichert: einsKonto.gespeichert } } });
  await p.waitForTimeout(500); await zu(p);
  await p.evaluate(() => { const s = JSON.parse(window.__db['data/users/u1/spielstand'].stand); s.gold = 77777; s.gespeichert = Date.now() + 5000; window.__db['data/users/u1/spielstand'] = { stand: JSON.stringify(s), gespeichert: s.gespeichert }; document.dispatchEvent(new Event('visibilitychange')); });
  await p.waitForTimeout(800);
  ok(await p.evaluate(() => BW.s.gold > 77000), 'Stand des anderen Geräts übernommen');
  ok(await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Auf einem anderen Gerät gespielt', 'Dieses Gerät ruht');
  ok(await p.evaluate(() => JSON.parse(window.__db['data/users/u1/spielstand'].stand).gold > 77000), 'Konto nicht überschrieben');
  await p.context().close();

  // 8) Konto antwortet nicht: nach dem Zeitlimit entsteht trotzdem die automatische Buchseite
  p = await seite({ stand: handy, konto: {}, haengt: true });
  await p.waitForTimeout(8000);
  ok(await p.evaluate(() => !!localStorage.getItem('burgwerk-buch-auto')), 'Buchseite trotz hängendem Konto');
  await p.context().close();

  // 9) Eingefügter Text mit __proto__ und fremden Bauplätzen: nichts sickert in Objekte durch
  p = await seite(); await zu(p);
  const gift = JSON.stringify(S.neu(0)).replace('"plaetze":{', '"__proto__":{"gold":1},"plaetze":{"__proto__":{"b":"rathaus","lvl":9},"fremd":{"b":"constructor","lvl":1},');
  await p.evaluate(() => BW.oeffnen('buch')); await p.click('[data-a="einfuegen"]'); await p.fill('#buchText', gift); await p.click('#dlgOk'); await p.waitForTimeout(300);
  if (await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Spielstand laden?') { await p.click('#dlgOk'); await p.waitForTimeout(400); }
  ok(await p.evaluate(() => ({}).b === undefined && ({}).gold === undefined && !('fremd' in BW.s.plaetze) && !Object.prototype.hasOwnProperty.call(BW.s.plaetze, '__proto__')), 'Kein __proto__ und keine fremden Plätze');
  ok(await p.evaluate(() => Object.values(BW.s.plaetze).some(p => p.b === 'rathaus')), 'Spiel läuft weiter');

  await p.context().close();

  // 10) Konto antwortet erst nach dem Zeitlimit mit einem neueren Stand: wird übernommen, Handy-Stand gesichert
  const altHandy = S.neu(0); altHandy.gold = 111;
  altHandy.gespeichert = altHandy.t = Date.now() - 3 * 86400e3;
  const neuKonto = S.neu(0); neuKonto.gold = 999999; neuKonto.gespeichert = neuKonto.t = Date.now() - 12 * 3600e3;
  p = await seite({ roh: JSON.stringify(altHandy), spaet: 10000, konto: { 'data/users/u1/spielstand': { stand: JSON.stringify(neuKonto), gespeichert: neuKonto.gespeichert } } });
  await p.waitForTimeout(10500);
  ok(await p.evaluate(() => BW.s.gold > 900000), 'Spät antwortendes, neueres Konto übernommen');
  ok(await p.evaluate(() => !!localStorage.getItem('burgwerk-buch-vorher')), 'Handy-Stand vor spätem Konto gesichert');
  await p.context().close();

  // 11) Beschädigte Buchseiten legen das Spielstandbuch nicht lahm
  p = await seite({ stand: handy }); await zu(p);
  await p.evaluate(() => { localStorage.setItem('burgwerk-buch-s1', '{"stand":"{}","gespeichert":1}'); localStorage.setItem('burgwerk-buch-s2', '{"stand":"x","info":"<b>","name":5}'); });
  await p.reload(); await p.waitForTimeout(1200); await zu(p);
  await p.evaluate(() => BW.oeffnen('buch')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.querySelector('[data-a="kopieren"]')), 'Buch trotz kaputter Seiten');
  await p.context().close();

  // 12) Lokaler Stand ohne Rathaus gilt als beschädigt
  const ohne = S.neu(0); ohne.plaetze = {};
  p = await seite({ stand: ohne });
  ok(await p.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Spielstand beschädigt', 'Stand ohne Rathaus abgefangen');
  await p.context().close();

  // 13) Fensterwechsel: das bisher aktive Fenster gibt seinen letzten Stand ab
  p = await seite({ stand: handy }); await zu(p);
  const p3 = await seite({ ctx: p.context() }); await p.waitForTimeout(400);
  await p3.evaluate(() => { document.getElementById('dialog').hidden = true; BW.s.gold = 22222; });
  await p.waitForFunction(() => document.getElementById('dlgTitel').textContent === 'Burgwerk ist woanders geöffnet' && !document.getElementById('dialog').hidden, null, { timeout: 5000 }).catch(() => ok(false, 'Sperr-Dialog im alten Fenster'));
  await p.click('#dlgOk'); await p.waitForTimeout(4500);
  { const g = await p.evaluate(() => [BW.s.gold, document.getElementById('dlgTitel').textContent, document.getElementById('dialog').hidden]); ok(g[0] >= 22222, 'Letzter Stand des anderen Fensters übernommen ' + JSON.stringify(g)); }

  await p.context().close();

  // 14) Zwei Geräte mit gemeinsamem Konto: das zuletzt gespielte gewinnt, das andere ruht; „Hier weiterspielen“ dreht das um
  const gemein = {};
  async function geraet(vorher) {
    const c = await browser.newContext({ ...devices['Pixel 7'] });
    if (vorher) await c.addInitScript(vorher);
    await c.exposeFunction('__dbGet', pfad => gemein[pfad] === undefined ? null : gemein[pfad]);
    await c.exposeFunction('__dbSet', (pfad, v) => { gemein[pfad] = v; });
    const g = await c.newPage(); g.on('pageerror', e => jsFehler.push(e.message));
    await g.addInitScript(() => {
      const db = { doc: pfad => ({ get: async () => { const d = await window.__dbGet(pfad); return { exists: d !== null, data: () => d, metadata: { fromCache: false } }; }, set: async v => { if (window.__haengSet) return new Promise(() => { }); if (window.__verz) await new Promise(r => setTimeout(r, window.__verz)); return window.__dbSet(pfad, JSON.parse(JSON.stringify(v))); } }) };
      window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null };
    });
    await g.goto(URL); await g.waitForTimeout(1500); await zu(g); return g;
  }
  const A = await geraet(), B = await geraet();
  await A.evaluate(async () => { BW.s.gold = 1111; await BW.kontoSpeichern(); });
  await B.evaluate(async () => { BW.s.gold = 2222; await BW.kontoSpeichern(); }); await B.waitForTimeout(300);
  ok(await B.evaluate(() => BW.s.gold > 1100 && BW.s.gold < 1200), 'Gerät B übernimmt den Stand von A');
  ok(await B.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Auf einem anderen Gerät gespielt', 'Gerät B ruht');
  ok(await B.evaluate(() => JSON.parse(JSON.parse(localStorage.getItem('burgwerk-buch-vorher')).stand).gold > 2200), 'Stand von B gesichert');
  await B.evaluate(async () => { BW.s.gold = 3333; await BW.kontoSpeichern(); });
  ok(JSON.parse(gemein['data/users/u1/spielstand'].stand).gold < 1200, 'Ruhendes Gerät schreibt nicht');
  await B.click('#dlgOk'); await B.waitForTimeout(500);
  ok(JSON.parse(gemein['data/users/u1/spielstand'].stand).gold > 1100, 'Hier weiterspielen schreibt ins Konto');
  await A.evaluate(async () => { await BW.kontoSpeichern(); }); await A.waitForTimeout(300);
  { const x = await A.evaluate(() => [document.getElementById('dlgTitel').textContent, document.getElementById('dialog').hidden, BW.s.gold]); ok(x[0] === 'Auf einem anderen Gerät gespielt' && !x[1], 'Jetzt ruht Gerät A ' + JSON.stringify(x) + ' ' + JSON.stringify({ rev: gemein['data/users/u1/spielstand'].rev })); }
  await A.context().close(); await B.context().close();

  // 15) Veraltetes Gerät geht in den Hintergrund: liest erst, übernimmt und ruht, statt den neueren Stand zu überschreiben
  for (const k in gemein) delete gemein[k];
  const C = await geraet(), D2 = await geraet();
  await C.evaluate(async () => { BW.s.gold = 50000; await BW.kontoSpeichern(); });
  await D2.evaluate(() => { BW.s.gold = 1000; Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await D2.waitForTimeout(600);
  ok(JSON.parse(gemein['data/users/u1/spielstand'].stand).gold >= 50000, 'Verstecken überschreibt keinen neueren Stand');
  ok(await D2.evaluate(() => document.getElementById('dlgTitel').textContent) === 'Auf einem anderen Gerät gespielt', 'Veraltetes Gerät ruht');
  await C.context().close(); await D2.context().close();

  // 16) Uhr des Handys geht vor: beim Start entscheidet die Revision, nicht die Uhrzeit
  const alt16 = S.neu(0); alt16.gold = 5; alt16.gespeichert = alt16.t = Date.now() + 86400e3;
  const kontoStand16 = S.neu(0); kontoStand16.gold = 60000; kontoStand16.gespeichert = kontoStand16.t = Date.now();
  gemein['data/users/u1/spielstand'] = { stand: JSON.stringify(kontoStand16), gespeichert: kontoStand16.gespeichert, rev: 3, geraet: 'anderes' };
  const E = await (async () => { const c = await browser.newContext({ ...devices['Pixel 7'] }); await c.exposeFunction('__dbGet', pfad => gemein[pfad] === undefined ? null : gemein[pfad]); await c.exposeFunction('__dbSet', (pfad, v) => { gemein[pfad] = v; });
    await c.addInitScript(st => { localStorage.setItem('burgwerk-spielstand', st); localStorage.setItem('burgwerk-konto-rev', '1');
      const db = { doc: pfad => ({ get: async () => { const d = await window.__dbGet(pfad); return { exists: d !== null, data: () => d, metadata: { fromCache: false } }; }, set: async v => window.__dbSet(pfad, JSON.parse(JSON.stringify(v))) }) };
      window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null }; }, JSON.stringify(alt16));
    const g = await c.newPage(); g.on('pageerror', e => jsFehler.push(e.message)); await g.goto(URL); await g.waitForTimeout(1500); return g; })();
  ok(await E.evaluate(() => BW.s.gold > 59000), 'Neuere Revision gewinnt trotz vorgehender Uhr');
  ok(await E.evaluate(() => JSON.parse(JSON.parse(localStorage.getItem('burgwerk-buch-vorher')).stand).gold < 100), 'Handy-Stand dabei gesichert');
  await E.context().close();

  // 17) Konto-Schreiben hängt: Zeitlimit, ehrliche Anzeige im Spielstandbuch
  const F = await geraet();
  await F.evaluate(() => { window.__haengSet = true; });
  await F.evaluate(() => BW.kontoSpeichern());
  await F.evaluate(() => BW.oeffnen('buch')); await F.waitForTimeout(300);
  ok(await F.evaluate(() => document.getElementById('blatt').textContent.includes('Sicherung fehlgeschlagen')), 'Hängendes Schreiben wird angezeigt');
  await F.context().close();


  // 18) Gleichzeitiges Speichern zweier Geräte: danach ruht genau eins, das Konto hält den Stand des anderen
  for (const k in gemein) delete gemein[k];
  const G1 = await geraet(), G2 = await geraet();
  await G1.evaluate(() => { BW.s.gold = 50000; window.__verz = 700; }); await G2.evaluate(() => { BW.s.gold = 7; window.__verz = 700; });
  await Promise.all([G1.evaluate(() => BW.kontoSpeichern()), G2.evaluate(() => BW.kontoSpeichern())]); await G1.waitForTimeout(300);
  const ruht = async g => (await g.evaluate(() => document.getElementById('dlgTitel').textContent === 'Auf einem anderen Gerät gespielt' && !document.getElementById('dialog').hidden));
  const r1 = await ruht(G1), r2 = await ruht(G2), kg = JSON.parse(gemein['data/users/u1/spielstand'].stand).gold;
  ok(r1 !== r2, 'Genau ein Gerät ruht nach gleichzeitigem Speichern ' + JSON.stringify([r1, r2]));
  ok(r1 ? kg < 100 : kg > 49000, 'Konto hält den Stand des aktiven Geräts');
  await G1.context().close(); await G2.context().close();

  // 19) Manipulierter Überfallbericht (Schaden an „constructor“) legt die Krone nicht lahm
  const kr = S.neu(0); kr.rang = 3; S.pruefen(kr, 0); kr.ueberfall.berichte = [{ uhr: 0, art: 'woelfe', name: 'x', staerke: 1, verteidigung: 1, sieg: false, raub: {}, schaden: 'constructor' }]; kr.ueberfall.ungelesen = 1;
  p = await seite({ stand: kr }); await zu(p);
  await p.evaluate(() => BW.oeffnen('krone')); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.getElementById('blattTitel').textContent !== 'Etwas stimmt nicht' && document.getElementById('blattInhalt').textContent.length > 50), 'Krone trotz manipuliertem Bericht');
  await p.context().close();

  ok(jsFehler.length === 0, 'JS-Fehler: ' + jsFehler.join(' | '));
  await browser.close();
  console.log(fehler ? fehler + ' Fehler' : 'Rauchtest OK');
  process.exit(fehler ? 1 : 0);
})();
