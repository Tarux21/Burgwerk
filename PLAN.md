# Burgwerk – Spielplan

Ein mittelalterliches Aufbauspiel fürs Handy, hochkant, gesteuert mit Antippen. Du gründest als Bürgermeister eine neue Siedlung, baust Warenketten auf, hältst die Bewohner zufrieden und baust eine Burg. Als König gründest du Außenposten, verbindest sie mit Ochsenkarren und steigst zum Kaiser auf.

## Eckdaten

| Punkt | Entscheidung |
|---|---|
| Plattform | Browser-Spiel, läuft auf dem Android-Handy über einen festen Link; Weiterarbeit vom Handy über die Claude-App |
| Ausrichtung und Steuerung | Hochkant, nur Antippen |
| Grafik | Bilderbuch-Stil, leicht schräg von oben, warme Farben |
| Ton | Vorerst keiner |
| Spielform | Karte mit festen Bauplätzen, verschiebbar und zoombar, dazu Menüs für Lager und Zahlen |
| Zeit | Läuft offline weiter, begrenzt durch Lagerplatz und höchstens 12 Stunden. Ein Spieljahr (4 Wochen) bis zum König |
| Spieldauer bis König | Etwa ein Monat oder länger, bei mehreren kurzen Runden am Tag |
| Speichern | Automatisch im Claude-Konto, zusätzlich eine Sicherung im Handy-Browser |

## Bedienung

- Oben eine Leiste mit Gold, wichtigen Rohstoffen, Einwohnern und Zufriedenheit.
- Unten eine feste Leiste mit fünf Reitern: **Karte, Bauen, Lager, Krone, Reich**.
- **Bauen** und **Krone** öffnen sich als Blatt, das von unten über die Karte geschoben wird.
- **Lager** und **Gebäude-Info** öffnen sich als geteilter Bildschirm: oben die Karte, unten das Menü. In der Gebäude-Info bleibt das angetippte Gebäude oben markiert, unten stehen Stufe, Arbeiter, Produktion, Ausbau und der Pause-Knopf.

## Kernschleife

1. Rohstoffe gewinnen: Holz, Stein, Getreide, Wolle, Erz und so weiter.
2. In Warenketten zu Gütern weiterverarbeiten: Brot, Kleidung, Bier, Werkzeug und so weiter.
3. Die Wünsche der Bewohner erfüllen. Zufriedene Bewohner zahlen mehr Steuern, und Steuern bringen Gold.
4. Mit Gold und Baustoffen neu bauen und ausbauen und neue Gebiete erschließen.
5. Aufträge der Krone erfüllen. Das bringt den nächsten Stadtrang und Titel sowie neue Gebäude und Wünsche.

## Waren (17 in der Hauptstadt)

| Kette | Ablauf |
|---|---|
| Bauholz | Holzfäller → **Holz** → Sägewerk → **Bretter** |
| Kohle | Holz → Köhlerei → **Kohle** |
| Stein | Steinbruch → **Stein** |
| Brot | Bauernhof → **Getreide** → Mühle → **Mehl** → Bäckerei → **Brot** |
| Fleisch | Jägerhütte → **Fleisch** |
| Bier | Hopfengarten → **Hopfen**, zusammen mit Getreide → Brauerei → **Bier** |
| Kleidung | Schäferei → **Wolle** → Weberei → **Kleidung** |
| Kerzen | Imkerei → **Wachs** → Kerzenzieher → **Kerzen** |
| Eisen | Erzmine → **Erz**, zusammen mit Kohle → Schmelze → **Eisen** |
| Werkzeug | Eisen und Kohle → Werkzeugschmied → **Werkzeug** |
| Waffen | Eisen und Kohle → Waffenschmied → **Waffen** |

Gold ist keine Ware im Lager, sondern die Währung. Es kommt aus Steuern und aus dem Verkauf von Überschüssen am Markt.

Diese Waren gibt es **nur in Tochterstädten**: Fisch aus dem Fischerdorf, Salz aus der Bergstadt, Wein aus dem Weinort.

## Stadtränge, Titel und Wünsche

| Rang | Titel | Neue Wünsche | Wohnhaus |
|---|---|---|---|
| Weiler | Bürgermeister | Fleisch, Holz zum Heizen im Winter, Brunnen | Holzhütte |
| Dorf | Vogt | Brot, Kleidung, Kapelle | Fachwerkhaus |
| Marktflecken | Baron | Bier, Kerzen, Markt, Taverne | Fachwerkhaus, groß |
| Stadt | Graf | Fisch, Kirche, Heiler; Tochterstädte werden frei | Steinhaus |
| Residenzstadt | Herzog | Wein, Salz, Badehaus | Patrizierhaus |
| Königsstadt | König | Fertige Burg und letzter Auftrag der Krone | Patrizierhaus |

- Es gibt eine einzige Bevölkerung, keine Bevölkerungsklassen. Jeder neue Rang bringt neue Wünsche für alle.
- Aufstieg: Für den nächsten Titel stellt die Krone einen Auftrag, zum Beispiel „Liefere 200 Brot“, „Baue 3 Türme“ oder „Erreiche 150 Einwohner“.
- Zufriedenheit ist ein Wert pro Stadt, der sich aus den erfüllten Wünschen ergibt. Unzufriedenheit eskaliert in Stufen:
  1. Die Steuern sinken.
  2. Hält es länger an, ziehen Einwohner weg und es fehlen Arbeiter.
  3. Bei langer, starker Unzufriedenheit kommt es zu Streiks: Einzelne Betriebe stehen still. Im äußersten Fall gibt es einen Aufstand mit Schaden in der Stadt. Den Rang verlierst du dabei nicht.

## Gebäude

- **Betriebe:** Holzfäller, Sägewerk, Köhlerei, Steinbruch, Bauernhof, Mühle, Bäckerei, Jägerhütte, Hopfengarten, Brauerei, Schäferei, Weberei, Imkerei, Kerzenzieher, Erzmine, Schmelze, Werkzeugschmied, Waffenschmied.
- **Dienstgebäude:** Brunnen, Kapelle, Kirche, Markt, Taverne, Heiler, Feuerwache, Badehaus, Kaserne mit Stadtwache.
- **Verwaltung:** Rathaus (Zentrum), Lagerhaus (Ausbau erhöht den Lagerplatz pro Ware), Kontor (für Handelsrouten, ab „Stadt“).
- **Wohnhäuser:** Sie bringen Einwohner und Steuern und wachsen mit dem Stadtrang mit.
- **Ausbau:** Jedes Gebäude hat 5 Stufen. Jede Stufe produziert mehr, braucht mehr Arbeiter und sieht anders aus. Beim Bauernhof zum Beispiel: kleines Feld → 2 Felder → mit Scheune → mit Ochsengespann → Gutshof.
- **Ortsbindung:** Manche Gebäude passen nur auf bestimmte Bauplätze. Die Mühle steht am Fluss, Holzfäller und Jäger am Wald, Steinbruch und Erzmine am Hang.
- **Bauen:** Jeder Bau kostet Gold, Baustoffe und Bauzeit. Es gibt beliebig viele Baustellen gleichzeitig. Solange gebaut wird, steht ein Gerüst auf dem Platz.

## Arbeiter

- Jeder Betrieb braucht Arbeiter. Freie Einwohner verteilen sich automatisch nach Wichtigkeit: zuerst Nahrung, dann Baustoffe, dann alles andere.
- Mit dem Pause-Knopf legst du einen Betrieb still. Seine Arbeiter gehen dann woanders hin.

## Karte und Gebiete

- Zu Beginn gibt es nur eine Lichtung am Fluss mit wenigen Bauplätzen.
- Neue Gebiete schaltest du mit Gold und Baustoffen frei: Wald roden, Sumpf trockenlegen, den Hang erschließen, den Burghügel freimachen. Dort entstehen neue Bauplätze.
- Jeder Bau und jeder Ausbau verändert das Bild sichtbar, sodass man die Stadt wachsen sieht.

## Lager

- Alle Waren liegen in einem zentralen Stadtlager mit begrenztem Platz pro Ware. Ausbauen lässt es sich über das Lagerhaus.
- Ist das Lager für eine Ware voll, steht der zugehörige Betrieb still. Das begrenzt auch den Fortschritt, während das Spiel geschlossen ist.

## Feinde und Verteidigung

- Ab und zu ziehen Raubritter, Wölfe oder später feindliche Trupps heran. Ein Countdown kündigt sie an.
- Die Verteidigungsstärke ergibt sich aus Stadtwachen (brauchen Waffen und Fleisch), Mauern und Türmen. Sie wird mit der Stärke des Angriffs verglichen.
- Ist die Verteidigung zu schwach, werden Waren gestohlen oder ein Gebäude wird beschädigt und muss repariert werden. Den Ablauf zeigt eine kurze Szene auf der Karte.

## Die Burg

Sie ist ein Großbau auf dem Burghügel, ab der Residenzstadt, in 6 Abschnitten:
Bergfried → Ringmauer → Torhaus → Palas → Ecktürme → Festsaal und Banner.
Jeder Abschnitt ist sichtbar und erhöht die Verteidigung. Die fertige Burg gehört zum letzten Auftrag der Krone (Königstitel). (Ersetzt den früheren Plan; Palisade, Steinmauer und Türme sind jetzt die Stadtmauer.)

## Ereignisse

- **Jahreszeiten:** Jede dauert eine Woche. Im Winter tragen die Felder weniger und Holz wird zum Heizen gebraucht. Die Karte verändert sich mit.
- **Wanderhändler:** Er kommt für kurze Zeit mit Tauschangeboten und einer Besonderheit.
- **Unglücke:** Missernte, Feuer und Seuche. Brunnen, Feuerwache und Heiler schützen davor.
- **Feste:** Markttag, Turnier oder Erntedank kosten Waren und bringen eine Weile mehr Steuern, Zufriedenheit oder Verteidigung.

Die genauen Regeln stehen unten unter „Entscheidungen für die Ereignisse“.

## Tochterstädte und Handel

- Als König gründest du nacheinander drei Außenposten: Fischerdorf (Fisch), Weinort (Wein), Bergstadt (Salz, ab Stufe 3 auch Erz).
- Jeder Außenposten ist ein kleines Dorf auf eigener Karte mit Vogtei, Katen, Brunnen und seinem Betrieb. Er wächst in 5 Stufen über kleine Aufträge.
- Die Außenposten brauchen Brot und Werkzeug aus der Hauptstadt. Ochsenkarren fahren mit Fahrzeit hin und her, auf der Reichskarte sieht man sie fahren.

## Endspiel (ohne Prestige-Neustart)

- **Tochterstädte**, wie oben beschrieben: Das Reich wächst weiter.
- **Großbauten:** Kathedrale, Turnierplatz und Königspalast im Königsviertel (siehe unten). Später vielleicht Hafen und Bibliothek.
- **Endlose Dynastie:** Ab dem Kaisertitel kommen endlose, nummerierte Aufträge des Kaisers, jeder 20 % größer. Belohnung: Gold und ein Ruhmesstern, mit Ehrentiteln. Dazu gibt es die Chronik deiner Herrschaft mit Zeitleiste und Rekorden (siehe unten).

## Technik

- Ein Browser-Spiel aus HTML, JavaScript und Canvas/SVG. Es läuft im Android-Browser über einen festen Link, ohne Installation.
- Die Gebäude werden im Code gezeichnet (SVG), es braucht keine Bilddateien. So lässt sich jede Ausbaustufe leicht ändern.
- Alle Spielwerte stehen gesammelt oben in einer Datei: Kosten, Produktionszeiten, Wünsche, Ränge. So lässt sich die Balance leicht anpassen.
- Es gibt ein Balance-Testskript, das das Spiel im Schnelldurchlauf simuliert und prüft, ob der Weg zum König ungefähr einen Monat dauert.
- Der Spielstand wird im Claude-Konto gespeichert. Er bleibt bei Updates erhalten, und alte Spielstände werden bei Änderungen umgewandelt.
- Der Quellcode liegt dauerhaft im Repo unter `burgwerk/`.

## Entscheidungen für Phase 2

- **Gebiete:** Die ganze Karte ist sichtbar. Neue Gebiete haben eine gestrichelte Grenze, ein Schild und Bauplätze mit Schloss. Gebiet oder Platz antippen, Kosten bestätigen, nach der Erkundungszeit werden die Bauplätze frei. (Anfangs lag dort ein Pergament-Schleier; auf Wunsch entfernt, damit man alles direkt sieht.)
- **Warenketten:** Sprechblasen auf der Karte zeigen, wo etwas fehlt oder das Lager voll ist. Antippen öffnet unten die Kette mit Zahlen und einem Lösungsvorschlag.
- **Aufstieg zum Dorf:** Häuser wachsen einzeln. Eine Hütte wird zum Fachwerkhaus (mehr Bewohner), sobald sie Brot und Kleidung bekommt. Fehlt das lange, wird sie wieder zur Hütte.
- **Bretter:** Ausbaustufen 4 und 5 und die neuen Dorf-Gebäude kosten Bretter aus dem Sägewerk statt Holz.
- **Volles Lager:** Ein Betrieb stoppt, bis wieder Platz ist.
- **Dienstgebäude** wie Kapelle oder Brunnen zählen für die ganze Stadt, ohne Umkreis.
- **Markt (Phase 2b):** Pro Ware gibt es drei Stufen: Nie, ab halb voll, ab fast voll (85 %). Was über der Grenze liegt, verkauft der Markt nach und nach von selbst.
- **Kerzen** ersetzen Geschirr.
- **Auftrag Dorf → Marktflecken:** 90 Einwohner, 6 Fachwerkhäuser, 75 % Zufriedenheit, 1.500 Brot, 2 Gebiete. (8 Fachwerkhäuser passten nicht auf die Bauplätze, deshalb 6.)
- **Taverne:** Bier gibt es nur über die Taverne. Sie versorgt die ganze Stadt, braucht dafür aber laufend Bier aus der Brauerei (Hopfen und Getreide).
- **Bürgerhaus:** Fachwerkhäuser mit Bier aus der Taverne und Kerzen wachsen zum Bürgerhaus (bis 35 Bewohner auf Stufe 5). Fehlt das lange, werden sie wieder zum Fachwerkhaus.
- **Neuer Platz:** Fester Marktplatz mit 2 Plätzen nur für Markt und Taverne; der Sumpf wird trockengelegt und gibt 8 Bauplätze. (Geplant waren 6, das reichte aber nicht für Häuser und alle Betriebe.)
- **Abreißen** (seit Phase 3): Knopf im Gebäude-Fenster mit Rückfrage. Der Platz ist sofort frei, die Hälfte der Baustoffe aller Stufen kommt zurück (kein Gold, nur bis das Lager voll ist). Bei Häusern ziehen die Bewohner weg. Nicht abreißbar: Rathaus, Lagerhaus, Stadtmauer; nicht während Bau oder Ausbau und nicht, solange ein Betrieb beschädigt ist.
- **Auftrag Marktflecken → Stadt:** 200 Einwohner, 5 Bürgerhäuser, 80 % Zufriedenheit, 6.000 Kerzen, 20.000 Gold aus dem Markt.
- **Dauer laut Balance-Bot:** Wer alle 30 Minuten schaut, ist nach ca. 1,4 Tagen Marktflecken und erfüllt den Auftrag nach ca. 2,5 Tagen; bei Besuchen alle 2 Stunden nach ca. 3,6 und 5,4 Tagen.
- **Reihenfolge:** Phase 2a Dorf (Brot, Kleidung, Bretter, Kapelle, Gebiete, Ketten-Anzeige, Unzufriedenheit), danach Phase 2b Marktflecken (Bier, Kerzen, Markt, Taverne).

## Entscheidungen für Phase 3 (Stadt)

- **Überfälle:** Ab 2 Stunden nach dem Aufstieg zur Stadt, danach alle 4–8 Stunden. Ein Countdown (15 Minuten) kündigt sie an, oben erscheint ein roter Hinweis. Danach wird automatisch abgerechnet: eine kurze Kampfszene am Stadttor und ein Bericht. Die ersten zwei sind Wölfe (stehlen nur Fleisch), dann Raubritter, ab dem 6. Überfall auch Söldnerbanden.
- **Verliert die Stadt,** werden bis zu 50 % der drei häufigsten Waren und Gold geraubt. Ist die Verteidigung unter der halben Angriffsstärke, wird zusätzlich ein Betrieb beschädigt: er steht still, bis er repariert ist (25 % der Baukosten).
- **Verteidigung** = Bürgerwehr (10) + Stadtmauer + Stadtwache. Jede Wache aus der Kaserne zählt 4 mit Waffen, 1,5 ohne, und braucht 1,2 Waffen pro Stunde.
- **Stadtmauer:** Ein fester Platz am Stadttor im Süden. Sie wächst in 6 Abschnitten (Palisade, Holztor, Steinmauer, Tortürme, Wehrtürme, Wehrgang) als Ring um die Stadt. Die Burg auf dem Hügel kommt mit der Residenzstadt. Kaserne und Waffenschmied stehen auf zwei festen Plätzen am Tor.
- **Werkzeug ist Baustoff:** Erzmine → Erz, Köhlerei (Holz) → Kohle, Schmelze → Eisen, Werkzeugschmied → Werkzeug, Waffenschmied → Waffen. Ab der Stadt kosten Stufe 4 und 5 aller älteren Gebäude zusätzlich Werkzeug (1 je 100 Gold). Die neuen Stadt-Gebäude brauchen Werkzeug erst ab Stufe 2.
- **Steinhaus:** Bürgerhäuser mit Kirche und Heiler wachsen zum Steinhaus (bis 54 Bewohner auf Stufe 5).
- **Erzberg:** Neues Gebiet östlich des Flusses, über eine Brücke. 3 Hangplätze für Erzminen und 7 freie Plätze. (Geplant waren 5 freie, das reichte nicht.)
- **Faire Verteilung:** Reicht eine Ware nicht für alle Betriebe, bekommt jeder anteilig etwas (gilt für alle Ränge).
- **Ausgleich für mehr Bewohner:** In der Stadt essen und verbrauchen die Bürger pro Kopf etwas weniger; Brunnen, Kapelle und Taverne versorgen auf Stufe 4 und 5 mehr Leute; Bauernhof und Brauerei liefern mehr; Bier pro Einwohner 0,045 statt 0,06.
- **Auftrag Stadt → Residenzstadt:** 300 Einwohner, 6 Steinhäuser, 80 % Zufriedenheit, 2.500 Werkzeug geschmiedet, Verteidigung 150.
- **Dauer laut Balance-Bot:** Alle 30 Minuten: Stadt nach ca. 2,3 Tagen, Auftrag erfüllt nach ca. 6,2 Tagen. Alle 2 Stunden: 4,4 und 7,0 Tage. Alle 4 Stunden: 8,3 und 12,2 Tage.
- **Später:** Fisch und Tochterstädte (Reich-Reiter) kommen mit einem späteren Update; der Heiler schützt erst mit den Ereignissen (Phase 4) vor Seuchen.

## Entscheidungen für die Residenzstadt

- **Reihenfolge geändert:** Die Residenzstadt kommt vor den Ereignissen. Die Phasen unten sind deshalb nicht mehr streng in Zahlenfolge.
- **Burghügel:** Neues Gebiet nordöstlich, ab Residenzstadt (12.000 Gold, 1.500 Bretter, 1.500 Stein, 150 Werkzeug, 6 Stunden). Ein Weg mit Brücke führt hinauf. Oben der Burgplatz, am Fuß 3 freie Bauplätze.
- **Burg:** 6 Abschnitte, je 4–24 Stunden Bauzeit. Verteidigung nach Abschnitt 1–6: +40, +80, +120, +120, +200, +250. Ab dem Palas +10 % Steuern, der Festsaal bringt +10 % Zufriedenheit. Kosten: Gold, Bretter, Stein, Eisen, Werkzeug und für den Festsaal 1.500 Wein. (Kerzen und Kleidung waren geplant, die verbrauchen die Bürger aber vollständig.)
- **Kontor:** Kauft Wein (6 Gold) und Salz (4 Gold) bei Fernhändlern. Pro Ware einstellbar: nie, bis halbes Lager (Vorgabe) oder bis volles Lager. Stufe 1–5 kauft 6–42 Stück pro Minute, nur solange Gold da ist. Wein und Salz kann man nicht auf dem Markt verkaufen.
- **Badehaus:** Dienstgebäude für die ganze Stadt (80–520 Bürger), heizt mit Kohle (0,012 pro versorgtem Bürger und Minute). Ohne Kohle bleibt es kalt.
- **Patrizierhaus:** Steinhäuser mit Wein, Salz und Badehaus wachsen zum Patrizierhaus (bis 80 Bewohner auf Stufe 5). Fehlt etwas, fallen sie zurück.
- **Fremdes Heer:** Neuer, starker Angreifer ab der Residenzstadt (Stärke 0,45 je Einwohner). Die Burg zählt zur Verteidigung.
- **Auftrag Residenzstadt → Königsstadt:** Burg fertig (6 Abschnitte), 450 Einwohner, 5 Patrizierhäuser, 85 % Zufriedenheit, Verteidigung 400. (6 Patrizierhäuser schaffte der Bot nicht: Bei rund 480 Einwohnern werden Fleisch und Brot knapp, weil die Karte keinen Platz für mehr Nahrungsbetriebe hat.)
- **Dauer laut Balance-Bot (gesamtes Spiel bis König):** Alle 30 Minuten: Residenzstadt nach 6,2 Tagen, König nach 11,1 Tagen. Alle 2 Stunden: 7,0 und 13,3 Tage. Alle 4 Stunden: 12,2 und 18,0 Tage. Der Rest bis etwa einen Monat kommt mit dem Endspiel.
- **Königsstadt:** Der Titel ist erreicht; neue Inhalte für den König kommen mit dem Endspiel.

## Entscheidungen für die Ereignisse

- **Spiellänge:** Lang. Das Spiel ist ein Spieljahr: Start im Frühling, König etwa nach 4 Wochen, bei 1–2 Besuchen am Tag von je etwa 10 Minuten. Länger wird es über die Aufträge, nicht über Bauzeiten.
- **Ohne dich** arbeitet die Stadt bis zu 12 Stunden weiter (vorher 8).
- **Jahreszeiten (ab Dorf):** je eine Woche, das Spiel beginnt im Frühling. Sommer: Felder +15 %. Winter: Felder −30 % (Getreide, Hopfen, Wachs) und Heizholz (0,04 Holz je Einwohner und Minute; fehlt es, sinkt die Zufriedenheit um bis zu 10 %). Frühling und Herbst: normal.
- **Karte je Jahreszeit:** Farben und Details. Frühling Blüten und rosa Bäume, Sommer sattes Grün, Herbst Laub, Winter Schnee auf Boden und Dächern und ein heller Fluss. Oben zeigt ein Feld die Jahreszeit; antippen erklärt die Wirkung.
- **Ankündigung:** 2 Tage vorher ein Fenster („Der Winter naht“), zum Beginn ein großes Titelbild („Winter, Jahr 1, Woche 4“). Verpasste Ankündigungen: nur die neueste.
- **Ereignisse nur beim Spielen:** frühestens 10 Minuten nach dem Öffnen, danach eins alle 10–15 Minuten. Nichts staut sich an. Nach 5 Minuten Pause beginnt eine neue Sitzung.
- **Wanderhändler (ab Dorf):** Karren auf dem Marktplatz, bleibt 1 Stunde, kommt höchstens alle 12 Stunden. 2 Tauschangebote (er will, wovon du viel hast) und 1 Besonderheit für Gold: Baumeister (nächste Baustelle doppelt so schnell), Kornsäcke (Lager +20 % für 1 Tag) oder Spielleute (+10 % Zufriedenheit für 4 Stunden). Preis: 1–1,5 Stunden Steuern.
- **Unglücke (ab Marktflecken):** Feuer (Schutz: Feuerwache), Missernte (Brunnen), ab Stadt Seuche (Heiler). Der Schutz ist der Anteil der abgedeckten Einwohner; mit dieser Wahrscheinlichkeit wird das Unglück abgewendet. Feuer beschädigt einen Betrieb (Reparatur wie nach Überfällen), Missernte halbiert 4 Stunden die Felder, Seuche bremst 4 Stunden alle Betriebe um 20 %. Danach kommt ein Bericht. Das Rathaus zeigt den Schutz.
- **Feuerwache:** neues Dienstgebäude ab Marktflecken, deckt 40–480 Einwohner ab.
- **Feste (ab Marktflecken), im Rathaus:** Markttag +20 % Steuern, Erntedank +15 % Zufriedenheit, Turnier (ab Stadt) +30 % Verteidigung. Ein Fest hält 4 Stunden, danach 1 Tag Pause. Die Kosten wachsen mit den Einwohnern.
- **Überfälle:** auch wenn du weg bist, aber höchstens einer pro Abwesenheit. Abstand 8–16 Stunden (vorher 4–8).
- **Dauer laut Balance-Bot (bis König, mit Jahreszeiten):** 2 Besuche am Tag: Residenzstadt nach 22 Tagen, König nach 30,5 Tagen. Alle 6 Stunden: 18,3 und 28,1 Tage. Alle 2 Stunden: 8,2 und 13,4 Tage. Die Aufträge mussten dafür nicht schwerer werden. Feste und Händler sind im Bot nicht mitgerechnet.

## Entscheidungen für das Reich

- **Form:** Außenposten statt voller Städte; erst ab König; Handel wie beim Markt (pro Ware Nie / ½ / alles); Reichskarte auf Pergament.
- **Reihenfolge:** Fischerdorf → Weinort (ab Fischerdorf Stufe 2) → Bergstadt (ab Weinort Stufe 2). Die Gründung kostet Gold, Bretter, Stein und Werkzeug aus der Hauptstadt und dauert 4–8 Stunden.
- **Stufen:** 5 Stufen, je ein kleiner Auftrag (Einwohner, gelieferte Waren, Zufriedenheit oder Karren). Betriebe können höchstens so hoch ausgebaut werden wie die Stufe des Außenpostens.
- **Versorgung:** Katen brauchen Brot (0,05 je Einwohner und Minute) und Wasser; Betriebe nutzen Werkzeug ab (0,02 je Ware), ohne Werkzeug arbeiten sie halb so schnell. Steuern gehen in die Hauptstadt.
- **Karren:** werden im Kontor gekauft, beliebig viele, jeder weitere teurer. Ein Karren fasst 100 Waren; Durchsatz je nach Fahrzeit (10, 15 oder 20 Minuten).
- **Jahreszeiten** gelten überall; Überfälle und Unglücke nur in der Hauptstadt.
- **Fisch:** neuer Wunsch der Häuser ab König. Mit Fisch wachsen Patrizierhäuser zum **Adelshof**.
- **Ziel von Jahr 2:** der Kaisertitel (Rang Kaiserstadt). Auftrag: drei Außenposten auf Stufe 5, 4 Adelshöfe, 500 Einwohner, 85 % Zufriedenheit, 1 Million Waren aus dem Reich.
- **Dauer laut Balance-Bot:** 2 Besuche am Tag: König nach 30,5 Tagen, Fischerdorf Stufe 5 nach 46, Weinort nach 50, Bergstadt nach 55, Kaiser nach 56,5 Tagen. Alle 6 Stunden: König 28,1, Kaiser 56,2 Tage. Alle 2 Stunden: König 13,4, Kaiser 36 Tage. Der Bot kauft Karren, sobald das Lager im Außenposten voll wird, und verkauft Überschüsse am Markt.

## Entscheidungen für Gold und Großbauten

- **Ziel:** kein riesiger Goldberg im späten Spiel. Gold fließt laufend ab (Stadtkasse) und es gibt große Ausgaben (Großbauten, Privilegien, Sofort fertig).
- **Stadtkasse (ab Stadt):** Sold der Stadtwache (20 Gold je Verteidigungspunkt aus Mauer, Burg und Wache und Stunde), Vögte der Außenposten (100 je Stufe und Stunde), Ochsenkarren (50 je Karren und Stunde). Kein Gebäude-Unterhalt, kein Tribut. Etwa ein Drittel der Steuern.
- **Kasse leer:** sanfte Strafe, kein Minus. Verteidigung bis −50 % und Zufriedenheit bis −10 %, langsam ansteigend und wieder abklingend. Warnfeld oben im Bild.
- **Anzeige:** Die Stadtkasse steht im Rathaus (Einnahmen, Ausgaben, Ergebnis je Stunde); Tippen auf das Gold öffnet sie.
- **Privilegien (ab Stadt):** Urkunden mit 3 Siegeln, je 250.000 / 750.000 / 2 Mio. Gold. Stapelrecht (Lager +10 %), Marktrecht (Marktpreise +10 %), Baurecht (Bauzeit −10 %), Wappenrecht (Zufriedenheit +3 %), Zollrecht (ab König, Karren fassen +20).
- **Sofort fertig:** Knopf in jeder Baustelle (auch in Außenposten), kostet doppelt so viel Gold wie in der Restzeit an Steuern hereinkäme, mindestens 1.000.
- **Großbauten (ab König):** Kathedrale (Zufriedenheit bis +5 %, schützt vor Seuchen), Turnierplatz (Verteidigung bis +15 %), Königspalast (Steuern bis +10 %). Je 5 Abschnitte, 400.000 bis 1 Mio. Gold plus Waren, 8 bis 24 Stunden je Abschnitt. Stil Stein und Schiefer.
- **Königsviertel:** im Norden hinter der Stadtmauer drei Großbau-Plätze. Freischalten wie Gebiete: 300.000 / 800.000 / 1,5 Mio. Gold plus Baustoffe und 8 / 10 / 12 Stunden.
- **Kaisertitel:** braucht zusätzlich einen fertigen Großbau (alle 5 Abschnitte).
- **Bot (2 Besuche am Tag):** Kaiser weiter nach 56,5 Tagen. Gold beim Kaiser etwa 4–6 Mio. statt 21 Mio.; am knappsten um Tag 32 (etwa 0,6 Mio.). Die Kasse kostet als Stadt etwa 14 %, als Residenzstadt etwa 40 %, als König etwa 31 % der Steuern. Alle 6 Stunden: Kaiser nach 56,2 Tagen; alle 2 Stunden: 35,1 Tage.

## Entscheidungen für die größere Karte

- **Variante B „Höfe und Gärten“, über die ganze Fläche:** Die Hauptstadt nutzt jetzt den ganzen Platz innerhalb der Mauer. Die Stadtmitte ist nach Westen und auseinander gerückt (Abstände etwa 1,35 bis 1,8-fach), der Sumpf liegt locker in der Südwest-Ecke. Gebäude bleiben gleich groß.
- **Höfe:** Jedes Gebäude steht auf einem Kieshof mit passendem Zubehör: Häuser mit Beet, Zaun und Blumen; Holzfäller mit Holzstoß, Steinbruch und Mine mit Steinen; Bauernhof und Mühle mit Feld und Heu; Handwerker, Fischer und Winzer mit Fässern; Dienste mit Bank und Blumen. Ohne Hof: Rathaus, Markt, Taverne, Mauer, Burg und Großbauten.
- **Lücken:** Büsche, Obstbäume, Blumen und Tannen, fest verteilt. Wege führen zu jedem zugänglichen Bauplatz.
- **Außenposten** sind 1,35-fach größer, die Fischer am Strand stehen weiter auseinander.
- Man kann weiter herauszoomen, bis die ganze Stadt aufs Handy passt. Spielwerte und Balance ändern sich nicht.

## Entscheidungen für Dynastie und Chronik

- **Variante A „Ruhmessterne“:** Ab Kaiser zeigt die Krone den „Auftrag des Kaisers Nr. X“. Drei Ziele, gezählt ab Auftragsbeginn: Waren aus dem Reich liefern, eine Ware herstellen (wechselt reihum: Brot, Werkzeug, Kleidung, Bier, Kerzen, Waffen, Fleisch) und Gold einnehmen.
- **Belohnung nur Gold und Ehre:** Gold und ein Ruhmesstern. Jeder Auftrag ist 20 % größer, die Belohnung auch. Start: 200.000 Waren aus dem Reich, 2 Mio. Gold, Belohnung 1,5 Mio. Gold.
- **Ehrentitel:** 5 Sterne „der Weise“, 10 „der Große“, 25 „der Unsterbliche“ (z. B. „Kaiser der Weise“).
- **Bot-Messung** (2 Besuche am Tag): Auftrag 1 und 2 je 2,5 Tage, dann 3 / 3,5 / 4,5 / 5,5 Tage. „der Weise“ kommt etwa 16 Tage nach dem Kaisertitel.
- **Variante B „Zeitleiste und Rekorde“:** Die Chronik (Knopf in der Krone) zeigt jeden Aufstieg und jeden Ehrentitel mit Spieltag; kommende Ränge gestrichelt. Rekorde: meiste Einwohner, Steuern pro Stunde, Angriffe abgewehrt, Waren aus dem Reich, Feste, Gold gesamt.
- **Alte Spielstände:** Die Chronik zählt erst ab dem Update („Beginn der Chronik“), Rekorde starten bei 0.
- **Ein Monat:** Bis zum König dauert es weiter etwa 30 Tage; daran ändert sich nichts.

## Entscheidungen für das Spielstandbuch

- **Spielstandbuch mit Kopieren und Einfügen:** Knopf „Spielstandbuch“ in der Krone unter der Chronik. Oben steht, ob der Stand im Claude-Konto und auf dem Handy gesichert ist.
- **Seiten:** eine automatische Seite (jede Stunde), zwei eigene Seiten mit selbst gewähltem Namen (leer: Rang und Tag) und die Seite „Vor dem Laden“.
- **Vor dem Laden** kommt der jetzige Stand automatisch auf die Seite „Vor dem Laden“, so lässt sich das Laden rückgängig machen. Ein geladener Stand bekommt keine Offline-Zeit gutgeschrieben.
- **Ohne Claude-Konto** liegen die Seiten im Speicher des Handys; sobald das Konto erreichbar ist, werden sie dort abgelegt.
- **Als Text:** „Spielstand kopieren“ legt einen gepackten Text (etwa 5.000 Zeichen, beginnt mit BURGWERK1:) in die Zwischenablage. Geht das nicht, erscheint der Text zum Markieren. „Spielstand einfügen“ prüft den Text und zeigt vor dem Laden, was drin steckt.

## Entscheidungen nach der Prüfung (Dezember)

- **Erste Schritte (Ziel-Leiste):** Eine Leiste über der unteren Leiste zeigt das nächste Ziel mit Belohnung und einem Knopf „Zeigen“. Sechs Ziele: Holzfäller (20 Gold), Jägerhütte (20), zweite Holzhütte (30), Steinbruch (30), Brunnen (40), Lagerhaus auf Stufe 2 (50). Danach zeigt die Leiste das nächste offene Ziel des Auftrags. Freie Bauplätze zeigen ihre Art (Baum, Fels, Welle, Haus).
- **Überfälle:** Jeder Überfall raubt Gold und Waren, auch ein abgewehrter. Ohne Verteidigung 30 %, mit wachsender Verteidigung weniger (Anteil = 30 % × (Angriff / (Angriff + Verteidigung))^1,5), nie unter 2 %. Schaden an Gebäuden nur, wenn die Verteidigung unter der halben Angriffsstärke liegt.
- **Hafen mit Fernhandel:** Küstengebiet ab Rang Stadt, Schiffe bringen exotische Waren, die man nur so bekommt. Varianten zum Aussehen folgen.

## Bauphasen

Vor jeder sichtbaren Neuerung gibt es 2–3 Varianten zum Anschauen. Umgesetzt wird erst nach deiner Wahl.

1. **Grundgerüst „Weiler“:** Lichtung mit Bauplätzen, Rathaus, Lager, Holzfäller, Steinbruch, Jägerhütte, Brunnen, Holzhütten, Steuern, Bauzeit, Ausbaustufen, Speichern, Offline-Fortschritt. *Ergebnis: Das erste spielbare Stück.*
2. **Dorf und Marktflecken:** Ketten für Brot, Kleidung, Bier und Kerzen, Sägewerk, Dienstgebäude, Zufriedenheit mit ihren Stufen, Arbeiter mit Pause-Knopf, Aufträge der Krone, Gebietsfreischaltung.
3. **Eisen und Verteidigung:** Erzmine, Köhlerei, Schmelze, Schmiede, Kaserne, Überfälle, Burgabschnitte.
3b. **Residenzstadt (vorgezogen):** Burghügel, Burg als Großbau, Kontor mit Wein und Salz, Badehaus, Patrizierhaus, fremdes Heer, Auftrag zum König.
4. **Ereignisse:** Jahreszeiten, Wanderhändler, Unglücke, Feste, Feuerwache. *Erledigt.*
5. **Reich:** Außenposten, Ochsenkarren, Handel, Reichskarte, Fisch und Adelshof, Kaisertitel. *Erledigt.*
5b. **Gold und Großbauten:** Stadtkasse, Privilegien, Sofort fertig, Königsviertel mit drei Großbauten. *Erledigt.*
6. **Endspiel:** Dynastie und Chronik, Feinabstimmung der Balance auf etwa einen Monat. *Erledigt.*
7. **Spielstandbuch:** Sicherungen im Claude-Konto, Kopieren und Einfügen. *Erledigt.*
8. **Einstieg und Überfälle:** Ziel-Leiste mit ersten Schritten, Raub nach Verteidigung. *Erledigt.*
9. **Hafen mit Fernhandel:** exotische Waren per Schiff. *Varianten folgen.*

## Noch offen, wird später entschieden

- Genaue Zahlen für Kosten, Zeiten und Produktion. Die kommen aus dem Balance-Test.
