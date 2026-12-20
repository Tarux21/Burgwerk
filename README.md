# Burgwerk

Mittelalterliches Aufbauspiel fürs Handy (Browser, hochkant, Antippen). Plan: `PLAN.md`.

## Aufbau

- `index.html`, `css/spiel.css`: Seite und Aussehen
- `js/daten.js`: **alle Spielwerte** (Kosten, Bauzeiten, Produktion, Bauplätze, Auftrag)
- `js/spiel.js`: Spiellogik ohne Anzeige (läuft auch in Node)
- `js/grafik.js`: Bilderbuch-Grafik, jedes Gebäude in 5 Stufen; ändert keine Spielwerte
- `js/ui.js`: Karte (Ziehen, Zoomen mit zwei Fingern), Leisten, Menüs, Speichern

## Prüfen

- `node tools/test.js`: Selbsttest der Logik, muss „Selbsttest OK“ zeigen
- `node tools/rauchtest.js`: Rauchtest im Browser (Playwright): Reiter, Spielstandbuch, Kopieren/Einfügen, beschädigte Stände, Claude-Konto, zweites Fenster; muss „Rauchtest OK“ zeigen
- `node tools/balance.js [Minuten] [-v] [-g] [--rang=N]`: Bot spielt bis zum angegebenen Rang und misst die Zeit bis zu den Aufträgen der Krone (`-v` zeigt jeden Zug, `-g` das Gold-Protokoll)

## Speichern

Automatisch im Handy-Browser und, auf claude.ai, im Claude-Konto. Offline läuft die Siedlung bis zu 12 Stunden weiter.

## Stand

Phase 1 „Weiler“: Rathaus, Lagerhaus, Holzhütte, Holzfäller, Steinbruch, Jägerhütte, Brunnen, je 5 Stufen; Zufriedenheit aus Fleisch und Wasser; Steuern; Arbeiter mit Pause; erster Auftrag der Krone.

Phase 2a „Dorf“: Aufstieg zum Dorf (Vogt); Sägewerk (Bretter), Bauernhof → Mühle → Bäckerei (Brot), Schäferei → Weberei (Kleidung), Kapelle; Hütten wachsen einzeln zu Fachwerkhäusern; Gebiete zum Erschließen auf der offenen Karte (Nordwald, Südwiesen, Westwald); Sprechblasen und Ketten-Anzeige; volles Lager stoppt Betriebe; Unmut mit Wegzug und Streik; zweiter Auftrag der Krone.

Phase 2b „Marktflecken“: Aufstieg zum Marktflecken (Baron); Hopfengarten → Brauerei (Bier), Imkerei → Kerzenzieher (Kerzen); Marktplatz mit Markt (Verkauf pro Ware in drei Stufen) und Taverne (schenkt Bier für die ganze Stadt aus); Fachwerkhäuser wachsen zu Bürgerhäusern; Sumpf zum Trockenlegen mit 8 Bauplätzen; dritter Auftrag der Krone.

Phase 3 „Stadt“: Aufstieg zur Stadt (Graf); Erzberg über die Brücke; Erzmine, Köhlerei, Schmelze, Werkzeugschmied (Werkzeug als Baustoff), Waffenschmied; Kirche und Heiler; Bürgerhäuser wachsen zu Steinhäusern; Stadtmauer in 6 Abschnitten und Kaserne mit Stadtwache; angekündigte Überfälle mit Kampfszene, Bericht, Raub und Reparatur; vierter Auftrag der Krone. Gebäude lassen sich abreißen (halbe Baustoffe zurück).

Phase 3b „Residenzstadt“: Aufstieg zur Residenzstadt (Herzog); Burghügel mit Weg und Brücke; Burg als Großbau in 6 Abschnitten (Verteidigung, später mehr Steuern und Zufriedenheit); Kontor kauft Wein und Salz bei Fernhändlern (pro Ware einstellbar); Badehaus heizt mit Kohle; Steinhäuser wachsen zu Patrizierhäusern; fremdes Heer als neuer Angreifer; letzter Auftrag der Krone zum König.

Phase 4 „Ereignisse“: Jahreszeiten (je eine Woche, ab Dorf) mit veränderter Karte, Wirkung auf Felder und Heizholz im Winter, Ankündigung und Titelbild; Wanderhändler mit Tausch und Besonderheiten; Unglücke (Feuer, Missernte, Seuche) mit Schutz durch Feuerwache, Brunnen und Heiler; Feste im Rathaus; Ereignisse nur beim Spielen; Überfälle höchstens einer pro Abwesenheit; die Stadt arbeitet bis zu 12 Stunden ohne dich weiter.

Phase 5 „Reich“: Als König öffnet der Reich-Reiter eine Pergamentkarte. Dort gründest du nacheinander Fischerdorf, Weinort und Bergstadt; jeder Außenposten hat eine eigene kleine Karte mit Vogtei, Katen, Brunnen und Betrieben (Fischer, Winzer, Salzsieder, Erzmine) und wächst über kleine Aufträge in 5 Stufen. Ochsenkarren (im Kontor zu kaufen) bringen Fisch, Wein, Salz und Erz in die Hauptstadt und Brot und Werkzeug zurück; pro Ware einstellbar. Fisch wird ein neuer Wunsch, Patrizierhäuser wachsen damit zum Adelshof. Letzter Auftrag: Aufstieg zum Kaiser.

Gold und Großbauten: Ab Stadt zahlt die Stadtkasse im Rathaus Sold für die Wache, Vögte und Karren (Tippen aufs Gold öffnet sie); ist sie leer, sinken Verteidigung und Zufriedenheit. Privilegien der Krone als Urkunden mit drei Siegeln. Jede Baustelle hat einen Knopf „Sofort fertig“. Als König räumst du im Königsviertel im Norden Plätze für Kathedrale, Turnierplatz und Königspalast (je 5 Abschnitte); ein fertiger Großbau ist Pflicht für den Kaisertitel.

Dynastie und Chronik: Als Kaiser erfüllst du endlose Aufträge des Kaisers (jeder 20 % größer) für Gold und Ruhmessterne; mit 5, 10 und 25 Sternen gibt es Ehrentitel. Die Chronik deiner Herrschaft (in der Krone) zeigt eine Zeitleiste aller Aufstiege und Ehrentitel sowie deine Rekorde.

Spielstandbuch (Krone): automatische Sicherung jede Stunde, zwei eigene Seiten mit Namen und „Vor dem Laden“ zum Rückgängigmachen, im Claude-Konto oder auf dem Handy. Der Spielstand lässt sich auch als Text kopieren und wieder einfügen.

Größere Karte: Die Hauptstadt füllt den ganzen Platz innerhalb der Mauer; jedes Gebäude steht auf einem Hof mit Garten oder Arbeitsplatz, dazwischen Wege, Büsche und Bäume. Auch die Außenposten sind größer.
