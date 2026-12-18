# CLAUDE.md

Hinweise für Claude Code in diesem Repository.

## Das Projekt

Burgwerk: mittelalterliches Aufbauspiel fürs Handy im Bilderbuch-Stil (Browser, hochkant, Antippen). Vom Bürgermeister eines Weilers zum König; Warenketten, Stadtränge, Burgbau, später Tochterstädte. Vollständiger Plan mit allen Entscheidungen: `PLAN.md`. Aufbau der Dateien: `README.md`.

- Alle Spielwerte stehen in `js/daten.js`. Logik in `js/spiel.js` (ohne Anzeige, läuft auch in Node).
- `js/grafik.js` und Anzeige dürfen keine Spielwerte ändern.
- Das Spiel läuft als Claude-Artifact (claude.ai-Link) und speichert im Claude-Konto (db) und im Browser. Alte Spielstände müssen nach Änderungen weiter laden (`SPIEL.pruefen`).
- Gespielt und weiterentwickelt wird meist vom Handy aus.

## Testen

- `node tools/test.js` muss „Selbsttest OK“ zeigen.
- `node tools/balance.js [Minuten]` zeigt, wie lange ein Bot bis zum Auftrag braucht.
- Optik auf einem nachgebildeten Android-Handy (Playwright, `devices['Pixel 7']`) ansehen.

## Regeln für Claude

1. Vor jeder neuen Funktion oder sichtbaren Änderung 2–3 Varianten zum Anschauen zeigen (Mockup, Testbild oder kurze Szene); erst nach meiner Wahl umsetzen.
2. Bevor du etwas als fertig meldest, selbst prüfen: passende Tests grün, Ergebnis im Bild angeschaut.
3. Keine Entscheidungen selbst treffen, wenn etwas unklar ist: alle offenen Fragen gesammelt am Anfang stellen, dann ohne Unterbrechung arbeiten.
4. Antworten auf Deutsch.
