# Plan: Tridor

Dieses Dokument ist die verbindliche Regel- und Umsetzungsgrundlage für Tridor mit **zwei, drei oder vier Spielern**.

---

## 1. Ziel des Projekts

Tridor ist ein lokales Browserspiel am selben Gerät. Zu dritt bleibt das Dreieck unverändert. Zu zweit und zu viert gilt dieselbe eigenständige Quadratvariante mit freien Tridor-Sprüngen. Die Spielerzahl bestimmt die Brettform.

Alle Varianten teilen einen Spielkern, eine Oberfläche und eine Partienliste. Wer zuerst ein Zielfeld der gegenüberliegenden Seite erreicht, gewinnt.

---

## 2. Spielfeld

### 2.1 Form und Größe

- **N** ist die Zahl der Felder entlang einer Außenseite. Sie ist vor der Partie einstellbar, Standard **N = 9**.
- **Dreieck:** gleichseitig mit Spitze nach oben, jedes ganzzahlige N von **3 bis 12**.
- **Quadrat:** nur **3, 5, 7, 9 oder 11**. Jede Seite hat so ein eindeutiges mittleres Feld.

### 2.2 Unterteilung

Beide Formen haben **N² Felder**, bei N = 9 also **81**. Auf dem Dreieck sind es kleine gleichseitige Dreiecke mit Spitze nach oben oder unten, auf dem Quadrat N Reihen mit jeweils N quadratischen Feldern.

### 2.3 Nachbarschaft

Zwei Felder sind benachbart, wenn sie **eine gemeinsame Kante** haben.

Punktkontakt reicht nicht. Auf dem Quadrat sind also nur Felder direkt oberhalb, unterhalb, links oder rechts benachbart.

- Dreieck: höchstens drei Nachbarn, in einer Ecke einer. **3 N (N − 1) / 2** innere Kanten, bei N = 9 sind es 108.
- Quadrat: vier Nachbarn im Inneren, drei am Rand, zwei in einer Ecke. **2 N (N − 1)** innere Kanten, bei N = 9 sind es 144.

### 2.4 Rand

Die äußeren Kanten sind geschlossen. Figuren bleiben immer auf dem Spielfeld.

---

## 3. Spieler, Start und Ziel

### 3.1 Spieler

- Jeder Spieler hat **eine Figur** in einer eigenen Farbe.
- Jeder Spieler hat **B Barrikaden**.
- Jedes Feld fasst nur **eine Figur**.
- Die Spielernummer bezeichnet die **Zugfolge**. Die **Position** legt Start und Ziel fest. Die **Platzierung** ergibt sich erst im Spiel.
- Der 1. Spieler wählt Farbe und Position. Die übrigen wählen in Zugfolge aus den noch freien Farben. Bleibt nur eine, steht sie fest. Es wird nicht gelost.
- Auf dem Dreieck stehen Blau, Gelb und Rot zur Wahl. Auf dem Quadrat kommt Grün hinzu, auch zu zweit.

### 3.2 Start

**Dreieck:** Jede Figur startet auf dem kleinen Eckdreieck ihrer Position mit genau einem Ausgang ins Innere.

| Position | Startecke | Zielseite |
|----------|-----------|-----------|
| links | untere linke Ecke | rechte Seite |
| rechts | untere rechte Ecke | linke Seite |
| oben | obere Ecke | untere Seite |

**Quadrat:** Jede Figur startet auf dem mittleren Feld ihrer Seite. Zu zweit liegen die Startseiten einander gegenüber. Zu viert ist jede Seite einmal besetzt. Oben spielt nach unten, rechts nach links und jeweils umgekehrt.

Beispiele für die Standardbesetzung bei N = 9, mit Spalten A–I von links nach rechts und Reihen 1–9 von oben nach unten:

- **Zu zweit:** Blau startet oben auf E1 und spielt auf die gesamte Reihe 9. Gelb startet unten auf E9 und spielt auf Reihe 1. Beginnt stattdessen der 1. Spieler rechts auf I5, startet der 2. Spieler links auf A5.
- **Zu dritt:** Blau oben, Gelb rechts, Rot links auf den drei Eckdreiecken.
- **Zu viert:** Blau startet auf E1 mit Ziel Reihe 9, Gelb auf I5 mit Ziel Spalte A, Rot auf E9 mit Ziel Reihe 1 und Grün auf A5 mit Ziel Spalte I.

Kein Startfeld ist ein eigenes Zielfeld. Ein besetztes Startfeld ist wie jedes besetzte Feld kein Landefeld.

### 3.3 Zielfelder

Ein **Zielfeld** teilt mit der eigenen Gegenseite eine **ganze Kante**. Hinter dieser Kante liegt die Ziellinie.

- An jeder Zielseite gibt es genau **N Zielfelder**, einschließlich beider Ecken.
- Auf dem Dreieck berühren weitere **N − 1** Felder die Gegenseite nur mit einer **Spitze**. Sie zählen nicht.
- Ein Spieler hat das Ziel erreicht, sobald seine Figur ein eigenes Zielfeld betritt, auch durch einen Sprung. Der erste Spieler auf einem eigenen Zielfeld gewinnt.

Auf dem Dreieck ergeben sich folgende Eckziele:

- Wer links startet, gewinnt auf jedem Feld mit ganzer Kante zur rechten Seite, also auch auf der oberen Ecke und auf der unteren rechten Ecke.
- Wer rechts startet, gewinnt auf jedem Feld mit ganzer Kante zur linken Seite, also auch auf der oberen Ecke und auf der unteren linken Ecke.
- Wer oben startet, gewinnt auf jedem Feld mit ganzer Kante zur unteren Seite, also auch auf beiden unteren Ecken.

Die obere Ecke ist damit Zielfeld für die Spieler links und rechts. Die untere linke Ecke ist Zielfeld für die Spieler rechts und oben. Die untere rechte Ecke ist Zielfeld für die Spieler links und oben.

Auf dem Quadrat zu viert gehört beispielsweise A9 zu den Zielen von Blau und Gelb in der Standardbesetzung. Zu zweit gehört A9 dann nur zum Ziel von Blau. Die beiden Seiten ohne Ziel bleiben neutral.

---

## 4. Spielzug

### 4.1 Reihenfolge

Die Partie beginnt mit dem **1. Spieler**. Gespielt wird immer **im Uhrzeigersinn**. Die Richtung ist nicht änderbar.

Die Spielerzeilen geben die Reihenfolge vor. Nach der letzten Zeile folgt wieder die erste. Bereits platzierte Spieler werden übersprungen.

- Dreieck: **links → oben → rechts → links**.
- Quadrat: **oben → rechts → unten → links → oben**. Zu zweit entfallen die beiden unbesetzten Seiten.

### 4.2 Wahl der Aktion

In einem Zug führt der aktive Spieler **genau eine** Aktion aus:

1. Figur bewegen, einschließlich Sprung, oder
2. eine Barrikade setzen.

Wer mindestens eine legale Aktion hat, muss eine davon ausführen. Aussetzen ist dann nicht erlaubt. Jeder Zug ist eine **Entscheidung**. Auch die angenommene Fortsetzung zählt als Entscheidung, aber nicht als Zug.

### 4.3 Bewegen

- Die Figur zieht auf ein **benachbartes freies** Feld.
- Die gemeinsame Kante darf **nicht** durch eine Barrikade blockiert sein.
- Ein Feld mit einer anderen Figur darf nicht einfach betreten werden.
- Ein Zug über den äußeren Rand ist unmöglich.

### 4.4 Springen

Steht auf einem kantenbenachbarten Feld eine andere Figur, darf über sie gesprungen werden. Jede überquerte Kante muss frei sein, auch die zur Nachbarfigur. Das Landefeld muss frei sein, auf dem Brett liegen und darf nicht das Herkunftsfeld sein. Ohne gültige Landung gibt es keinen Sprung. Ein Sprung ist ein einziger Bewegungszug und kann das Ziel erreichen.

**Standard:** Der Sprung führt über genau eine Figur. Zur Wahl stehen alle über eine freie Kante erreichbaren freien Nachbarfelder dieser Figur. Auf dem Quadrat darf man seitlich abbiegen, auch wenn geradeaus frei ist. Eine Figur in einer Dreiecksecke bietet keinen weiteren Ausgang.

**Kettensprünge:** Mit dieser Option darf man zu dritt über zwei, zu viert über zwei oder drei Figuren springen. Jede weitere Figur muss direkt neben der vorigen stehen, ohne Barrikade dazwischen. Nach jeder übersprungenen Figur darf man landen. Erst die Landung beendet den Zug.

Beispiele auf dem Quadrat ohne Kettensprünge:

- Von E5 über eine Figur auf E4 sind D4, E3 und F4 gleichberechtigt. Ist E3 besetzt, bleiben D4 und F4; E2 kommt nicht hinzu.
- Am Rand kann Blau zu zweit von E8 über Gelb auf E9 nach D9 oder F9 springen und damit gewinnen. Zu viert gilt dasselbe über Rot auf E9: Ist D9 besetzt, bleibt nur F9. Ist auch der Übergang E9–F9 gesperrt, entfällt dieser Sprung.

### 4.5 Barrikaden setzen

- Auf dem **Dreieck** sperrt eine Barrikade eine innere Feldkante.
- Auf dem **Quadrat** sperrt sie zwei unmittelbar aufeinanderfolgende innere Feldkanten in gerader Linie, waagerecht oder senkrecht. Beispiel: Eine waagerechte Barrikade sperrt D4–D5 und E4–E5 zusammen.
- Nur vollständige Platzierungen sind erlaubt. Eine Barrikade darf neben Figuren liegen, aber keine andere Barrikade kreuzen oder auch nur teilweise überlappen. Randkanten sind ausgeschlossen.
- Eine gültige Platzierung verbraucht **einen Zug und eine eigene Barrikade**. Ohne Vorrat ist kein Setzen möglich. Bei Ablehnung bleiben Stellung, Vorrat, Zugfolge und Verlauf unverändert.

### 4.6 Wegregel

Vor dem Setzen wird die **vollständige** Sperre geprüft. Auf dem Quadrat können beide Übergänge zusammen einen Weg abschneiden, obwohl jeder für sich zulässig wäre. Für **jeden Spieler** muss von seiner aktuellen Figur mindestens ein Weg zu einem eigenen Zielfeld bleiben. Es zählen ausschließlich Barrikaden und Rand als Hindernisse, keine Figuren. Wer schon im Ziel steht, erfüllt die Wegregel bereits.

### 4.7 Aussetzen

Wer weder ziehen noch springen noch eine zulässige Barrikade setzen kann, setzt automatisch aus. Es erscheint ein Hinweis, danach ist der nächste Spieler mit einer legalen Aktion an der Reihe. Aussetzen ist weder Zug noch gespeicherte Entscheidung. Kann niemand mehr handeln, endet die Partie.

Beispiel auf dem Quadrat: Blau steht auf A1 mit Ziel unten und hat keine Barrikaden mehr. Eine senkrechte Barrikade sperrt A1–B1 und A2–B2. Der Weg entlang Spalte A ist offen.

- **Zu zweit** steht Gelb auf A2. Blau muss nicht aussetzen: Der Sprung nach A3 ist möglich. Allgemein sichert die Wegregel zu zweit mindestens einen Schritt oder Sprung, weil nur eine fremde Figur auf dem Weg stehen kann.
- **Zu viert** stehen Rot auf A2 und Grün auf A3, Gelb weiter entfernt. Blau kann weder nach B1 noch über Rot auf das besetzte A3 springen. Ohne Kettensprünge setzt Blau aus. Mit Kettensprüngen kann Blau über beide Figuren nach A4 springen, wenn Feld und Übergang frei sind.

---

## 5. Spielende

Jeder Zieleinlauf vergibt sofort den nächsten Platz. Der erste gewinnt. Platzierte Figuren bleiben auf dem Zielfeld und können weiterhin übersprungen werden. Ihre Spieler scheiden aus der Zugfolge aus. Bleibt nur ein Spieler ohne Platz, erhält er automatisch den letzten Platz.

Sind noch mindestens zwei Plätze umkämpft und ist mindestens eine legale Aktion möglich, bietet das Endfenster die Fortsetzung mit konkreter Platznummer an:

- **Zu zweit:** Nach dem Sieg steht auch Platz 2 fest. Keine Nachfrage.
- **Zu dritt:** Nach Platz 1 kann um Platz 2 weitergespielt werden. Danach wird Platz 3 automatisch vergeben.
- **Zu viert:** Nach Platz 1 ist **Um den 2. Platz weiterspielen** möglich. Nach Platz 2 gibt es eine neue, unabhängige Wahl **Um den 3. Platz weiterspielen**. Nach Platz 3 steht Platz 4 fest.

Wird nicht weitergespielt oder ist keine Fortsetzung möglich, bleiben noch umkämpfte Plätze offen. Das Endfenster zeigt die vergebenen Plätze mit Farbkreisen. **Brett ansehen**, Escape und Klick oder Tippen außerhalb schließen das Fenster. Eine angebotene Fortsetzung bleibt unter **Aktion** erreichbar. Der letzte Stand bleibt sichtbar und analysierbar.

---

## 6. Parameter und Spielbeginn

Direkt unter **Neue Partie**, vor **Kantenlänge N**, steht **Spielerzahl** mit den Optionen **2**, **3** und **4** nebeneinander. Vorausgewählt ist die Spielerzahl der zuletzt neu gestarteten Partie, sonst **3**. Darunter stehen **letzte Partie** und **default**. Beide Knöpfe beziehen sich auf die gerade gewählte Spielerzahl. Beim Öffnen gelten die Einstellungen der zuletzt neu gestarteten Partie, sonst die Standardwerte. **letzte Partie** lädt die letzte Startwahl für die gewählte Anzahl, **default** deren Standardwerte. Ohne Startwahl für die gewählte Anzahl ist **letzte Partie** deaktiviert. Die native Radiogruppe hat einen Tabstopp, sichtbaren Tastaturfokus und mindestens 44 CSS-Pixel hohe Touch-Flächen. Die zweispaltigen Spielerzeilen und die Dialogaktionen bleiben auch zu viert erreichbar.

- **N:** Grenzen und Schrittweiten aus Abschnitt 2 gelten für Eingabe, Auf- und Ab-Tasten, Start und gespeicherte Partien. Ein beim Wechsel zum Quadrat ungültiges gerades N bleibt sichtbar. Die Tasten führen zum nächsten zulässigen Wert in der jeweiligen Richtung.
- **B:** 0 bis 100 Barrikaden pro Spieler, unabhängig von N. Bei 0 wird nur gezogen und gesprungen. Standard auf dem Dreieck: **3 × 10**. Standard auf dem Quadrat: insgesamt 20, also **2 × 10** oder **4 × 5**. Bis zur ersten eigenen Eingabe folgt B der Spielerzahl. Auch die Eingabe von 0, des Standardwerts oder eine Änderung per Auf-/Ab-Taste zählt als eigene Eingabe.
- **Kettensprünge:** in den Standardwerten ausgeschaltet. Die Option erscheint nur bei drei oder vier Spielern.
- **Spielerzeilen:** Standard ist Blau oben, danach Gelb, Rot und Grün, soweit besetzt. Farbe und Position des 1. Spielers sind wählbar, die weiteren Positionen ergeben sich aus Abschnitt 4.1. Beim Wechsel gültige Eingaben behalten, nur unzulässige Zuordnungen ersetzen und entfernte Zeilen nicht auswerten.
- **Entwurf:** Erst **Partie starten** übernimmt die geprüften Werte. Leere und ungültige Felder müssen korrigiert werden. Bei vorhandener Ansicht verwerfen Abbrechen, Escape oder ein Klick außerhalb nur den Entwurf, ohne die Partie oder den Analysestand zu ändern.

---

## 7. Browser-Umsetzung

### 7.1 Technik

- HTML, CSS und JavaScript ohne Framework
- Kein Build-Schritt, direktes Öffnen von `index.html` oder Betrieb über einen Webserver

### 7.2 Modus

- Zwei, drei oder vier Personen spielen am selben Gerät, ohne KI oder Online-Spiel.

### 7.3 Gemeinsamer Spielkern

- `js/variants.js` legt Positionen, Reihenfolgen, Farben und Einstellungen fest. Die geordnete Besetzung mit Position und Farbe bleibt während der Partie unverändert. Die vergebenen Plätze bestimmen, wer noch am Zug sein kann.
- `js/board.js` leitet aus Feldpolygonen Kanten, Nachbarn und mögliche vollständige Barrikadenplatzierungen ab. Die Geometrie liefert Umriss, Starts und Ziele. Kennungen beruhen auf Gitterkoordinaten, nicht auf Pixeln oder Zeichenreihenfolge. Jede Platzierung liefert Endpunkte und gesperrte Übergänge.
- `js/game.js` prüft Vorrat, Konflikte und Wege ohne Zustandsänderung. Vorschau, Zugauswahl, Setzen und Wiedergabe verwenden dieselbe Prüfung. `js/app.js` übersetzt den Ablehnungsgrund in Text. Erst nach erfolgreicher Prüfung wird die ganze Barrikade übernommen.

### 7.4 Bedienung

- Ist ein Spieler am Zug, sind alle legalen **Zugfelder** mit einem kleinen Punkt markiert, also freie Nachbarfelder und erlaubte Sprunglandungen. Antippen oder Anklicken eines solchen Feldes zieht oder springt.
- Rechtsklick oder langes Drücken (etwa eine halbe Sekunde) setzt eine Barrikade. Alternativ eine eigene Barrikade auswählen und danach die Platzierung antippen oder anklicken. Erneutes Auswählen hebt die Auswahl auf.
- Alle Eingabearten wählen zuerst die vollständige Platzierung, dann wird sie geprüft. Auf dem Dreieck bleiben die Treffpunkte der Kanten ausgespart. Auf dem Quadrat entscheidet bei geteilter Kante die Nähe zur Barrikadenmitte. Bei Gleichstand zwischen Platzierungen oder Richtungen sowie um die Feldmitten gibt es weder Vorschau noch Zug.
- Nur beim Ziehen aus **Aktion** mit Finger oder Stift liegt der Zielpunkt versetzt. Auf dem iPad liegt er 180 CSS-Pixel rechts der Berührung, auf dem Smartphone 88 CSS-Pixel oberhalb. Eine unzulässige Platzierung erscheint gestrichelt und weicht keiner anderen aus. Loslassen übernimmt genau die zuletzt angezeigte zulässige Platzierung. Bei gestrichelter oder fehlender Vorschau gibt es keinen Zug.
- Wegbewegen bricht langes Drücken ab. Ein zweiter Finger, Scrollen, Drehen oder Fokusverlust brechen eine laufende Geste ab. Ein nachfolgender Klick darf keinen weiteren Zug auslösen.
- Rechtsklick oder langes Drücken auf die freie Fläche um das Spielfeld öffnet **Letzten Zug rückgängig machen**. Bei Touch-Bedienung gibt es dafür auch einen Knopf in **Aktion**. Nur ein unmittelbar letzter Zug lässt sich aus dem Verlauf entfernen. Eine Fortsetzung lässt sich weder zurücknehmen noch überspringen. Nach der Rücknahme sind Menü und Knopf bis zum nächsten Zug gesperrt.
- Die eigenen Zielfelder jedes Spielers sind an der jeweiligen Außenseite erkennbar, getrennt von den markierten Zugfeldern.
- Hat der aktive Spieler keine legale Aktion, erscheint ein Hinweis und der Zug geht weiter.
- **Anleitung** ist jederzeit abrufbar. Sie beschreibt im Dialog den Entwurf, sonst die laufende oder analysierte Partie. Das Glossar unterscheidet Spieler, Position und Zugfolge sowie Zug und Entscheidung. Danach folgen Start, Ziel, Ziehen, Springen, Barrikaden, Wegregel, Aussetzen, Plätze und Bedienung.
- Unter **Partien** lädt Antippen oder Anklicken eine gespeicherte Partie in die Analyse. In der Analyse steht der Replay-Bereich am Anfang des Kastens. Anfang, Zurück, Vor und Ende wechseln den Stand. Antippen, Anklicken oder Ziehen auf dem Fortschrittsbalken wählt den Stand direkt.
- In der Zeile **Partien** stehen rechts die Symbolbuttons **Exportieren** und **Importieren**. **Exportieren** speichert die Partienliste als Datei. **Importieren** übernimmt Partien aus einer Datei. Partien mit demselben Startzeitstempel werden ausgelassen, die übrigen dazugenommen.
- Aus jedem Analysestand beginnt **Neue Partie mit diesem Stand** eine neue laufende Partie.

### 7.5 Darstellung

- SVG, Spielfeldgrenze, Menüplatzierung und Einpassen zwischen den Infokästen verwenden denselben Brettumriss. Beim Einpassen bleibt links vom Ziel genug Platz für den Finger.
- Auf dem iPad steht **Aktion** direkt über oder neben dem Spielfeld. Eine große Schaltfläche zeigt eine Barrikade mit der Restzahl. Die separat scrollbare Liste **Partien** folgt unter dem Spielfeld.
- Auf dem Smartphone steht das Spielfeld oben. Darüber liegt eine schmale Statuszeile, darunter **Aktion** mit der Barrikade unten links, die kompakte Spielerliste und die eingeklappte Liste **Partien**. In der Analyse folgt **Partien** direkt unter dem Spielfeld. Der Replay-Bereich mit dem Fortschrittsbalken steht am Anfang von **Partien**, damit Spielfeld und Replay zusammen auf den Bildschirm passen.
- Die Felder sind einzeln erkennbar. Alle Figuren stehen mittig auf ihren Feldern.
- Barrikaden zeigen über ihre gesamte Länge die abgeschwächte Farbe ihres Besitzers.
- Zielseiten tragen die zugeordneten Spielerfarben, ungenutzte Seiten bleiben neutral.
- Zielfelder tragen die Farbe des Spielers, dessen Ziel sie sind. Ein Eckfeld, das zwei Spielern als Zielfeld dient, zeigt beide Farben.
- **Am Zug** zeigt die Zugnummer, nach Spielende die vergebenen Plätze. Endfenster, Rangliste und Partienliste verwenden dasselbe Ergebnis aus dem Spielkern.
- Scrollbalken folgen der Oberfläche: schmal, ohne Pfeiltasten, in den Farben der Kästen.
- Die Knöpfe **Anleitung** und **Neue Partie** oben rechts haben dieselbe Fläche und denselben Rand wie die Infokästen.
- Die Oberfläche verwendet eine Serifenschrift für Marke, Dialogtitel, Am Zug und Podestzahlen und eine serifenlose Schrift für die übrige Bedienung. Fließtext, Knöpfe, Formulare und Kastenüberschriften teilen dieselbe Grundgröße.
- Neben dem Namen **Tridor** steht dasselbe Icon wie im Browser-Tab: goldenes Dreieck mit den drei Farben der Dreiecksvariante. Der Untertitel berücksichtigt alle drei Spielerzahlen.
- Rechts neben Marke und Untertitel stehen Datum und Uhrzeit der geladenen Fassung. Die Zeit steht in der Seite selbst und ist deshalb in jedem Browser und an jedem Ort gleich, auch lokal und bei direkt geöffneter `index.html`. Daran lässt sich erkennen, ob die letzte Version geladen ist.

---

## 8. Partieformat und Wiedergabe

Eine Partie hat die Form `{ id, savedAt, startSnapshot, actions }`. Der Startstand enthält Variantenkennung, tatsächliche Werte von N und B, die Kettensprungregel (`chainJumps`), geordnete Besetzung und den nicht ableitbaren Spielzustand. Dazu gehören die Figurenpositionen, die gesetzten Barrikaden mit Platzierungskennung und Besitzer, die Reihenfolge der Zieleinläufe und die Spielphase. Den Restvorrat bestimmt die Anzahl eigener Barrikaden, nicht die Anzahl ihrer Kanten.

Jede Entscheidung trägt `playedAt`. Beim Setzen genügt neben Typ und Zeitpunkt die Platzierungskennung. Eine angenommene Fortsetzung wird als `continue` gespeichert. Automatisches Aussetzen ergibt sich aus den Regeln. Die Analyse zählt Entscheidungen, die Partienliste nur Züge.

`js/store.js` prüft die äußere Datenform und speichert. `gameAt(record, k)` in `js/game.js` prüft den Startstand und spielt die ersten k Entscheidungen nach denselben Regeln wie im Spiel ab. Laden, Analyse und Neustart verwenden nur die gespeicherten Daten, keine aktuellen Dialogwerte oder späteren Vorgaben.

Alle Varianten nutzen ausschließlich `tridor.games.v3` und `tridor.session.v3`. Alte Schlüssel bleiben unverändert und werden nicht gelesen. Der Startstand muss die Variante und die Kettensprungregel ausdrücklich enthalten. Nur beim Erstellen einer neuen Partie gelten Standardwerte.

---

## 9. Partienliste und Sitzungswechsel

- Nach jeder Entscheidung die Sitzung speichern. Bei einem Wechsel zuerst den neuen Stand prüfen, dann die bisherige laufende Partie mit mindestens einer Entscheidung erfolgreich archivieren, erst danach die Ansicht wechseln. Bei Speicherfehlern die bisherige Partie erhalten und den Fehler anzeigen.
- Eine unterbrochene Sitzung mit Verlauf beim nächsten Öffnen genau einmal archivieren und am letzten Stand in der Analyse öffnen. Archivierte Partien sind unveränderlich.
- Beim Einlesen oder Ersetzen den Verlauf einmal vollständig prüfen. Startzeitstempel, Besetzung, N, Zugzahl und tatsächliche Plätze für die Liste im Arbeitsspeicher bereithalten. `renderGames` zeichnet ohne erneute Wiedergabe. Beim Löschen auch die Listenangaben entfernen.
- Beim Import doppelte Startzeitstempel überspringen, beschädigte oder nicht unterstützte Einträge verständlich melden und gültige Partien ergänzen. Eine kollidierende interne ID darf keine andere Partie ersetzen.
- **Neue Partie mit diesem Stand** übernimmt den sichtbaren Analysestand samt Variante, N, B, Besetzung, Vorräten, Plätzen und Phase. Sie erhält eine neue Identität und einen leeren Verlauf. Das gilt auch unmittelbar vor oder nach einer Fortsetzung.

---

## 10. Abnahme

1. Zuerst das Dreieck in `tests/replay.test.js` absichern. Nach jeder Entscheidung Figuren, Barrikaden, Vorräte, Spieler am Zug, Aussetzen, Sieg und Rangliste vergleichen, nicht das frühere Speicherformat.
2. Für jede Startposition Farben und Reihenfolge prüfen. Bei 3 → 4 → 2 → 3 muss B ohne eigene Eingabe 10 → 5 → 10 → 10 folgen. Mit eigenem B, 0, bewusst eingegebenem Standardwert und leeren Feldern wiederholen. Alle fünf Quadratgrößen und den Wechsel mit N = 8 oder 12 einschließlich Tasten und Import prüfen.
3. Zu zweit und zu viert die Sprung- und Randbeispiele prüfen. Bei Barrikaden beide Richtungen und beide Platzierungen an einer geteilten Kante testen. Erfolg: zwei Übergänge, ein Zug, eine Barrikade weniger. Rücknahme und Wiedergabe behandeln beide zusammen. Bei Gleichstand, unvollständiger Randlage, Kreuzung, Überlappung oder gemeinsamer Wegverletzung bleibt der Stand unverändert.
4. Für alle Besetzungen Zieleinlauf, Aussetzen, fehlende Aktionen, **Brett ansehen**, Beenden und jede angebotene Fortsetzung prüfen. Die Wiedergabe muss jeden Stand einschließlich automatischer letzter Platzierung wiederherstellen.
5. Gemischten Export und Import, Unterbrechung, Neustart aus der Analyse mit eigenem B, beschädigte Einträge, unbekannte Varianten, Dubletten und Speicherfehler prüfen.
6. Auf Desktop und iPad in beiden Ausrichtungen Fokus, Abbrechen, einmaligen Start, Erreichbarkeit aller Platzierungen und Übereinstimmung von Vorschau und Loslassen prüfen. Direktes Öffnen und Webserver testen.
7. Regeln, Glossar, Anleitung, Tests und Änderungsprotokoll abgleichen. Für R-200 bis R-208 insbesondere ersetzte Funktionen, feste Dreierannahmen, doppelte Prüfungen und ungenutzte Stile oder Dialogelemente entfernen.
