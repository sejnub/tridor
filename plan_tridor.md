# Plan: Tridor

Browser-Spiel nach dem Vorbild von Quoridor, für **3 Personen**, auf einem **dreieckigen Spielfeld**.

Dieses Dokument ist die verbindliche Regel- und Umsetzungsgrundlage für die erste Version.

---

## 1. Ziel des Projekts

Ein lokales Browserspiel, in dem drei Spieler auf einem gleichseitigen Dreieck gegeneinander antreten.

Jeder Spieler startet in einer Ecke und muss ein Zielfeld der gegenüberliegenden Seite erreichen. Unterwegs darf man ziehen oder Barrikaden setzen.

Die erste Version ist ein Spiel am selben Gerät im Browser: drei Personen spielen nacheinander.

---

## 2. Spielfeld

### 2.1 Form und Größe

- Das Spielfeld ist ein **gleichseitiges Dreieck** mit Spitze nach oben.
- Die **Kantenlänge** des großen Dreiecks ist **N**.
- Standardwert: **N = 9**.
- Erlaubt ist **N von 3 bis 12**.
- N ist vor dem Spiel einstellbar.

### 2.2 Unterteilung

Das große Dreieck ist in **kleine gleichseitige Dreiecke** der Kantenlänge 1 unterteilt.

Dabei entstehen **N² kleine Dreiecke**. Bei N = 9 sind das **81 Felder**.

Die kleinen Dreiecke haben zwei Ausrichtungen:

- Spitze nach oben
- Spitze nach unten

Ein kleines Dreieck ist ein **Feld**. Auf diesen Feldern stehen die Figuren.

### 2.3 Nachbarschaft

Zwei Felder sind benachbart, wenn sie **eine gemeinsame Kante** haben.

Von einem Feld aus gibt es höchstens **drei** Nachbarfelder. Am Rand sind es weniger, in einer Ecke genau **eins**.

Die Bewegung erfolgt über Kanten. Zwei Dreiecke, die sich nur an einem Punkt berühren, sind keine Nachbarn.

Innere Kanten: **3 N (N − 1) / 2**. Bei N = 9 sind das **108 innere Kanten**.

### 2.4 Rand

Die äußeren Kanten des großen Dreiecks sind geschlossen. Figuren bleiben immer auf dem Spielfeld.

---

## 3. Spieler, Start und Ziel

### 3.1 Spieler

- Es spielen **genau 3 Personen**.
- Jeder Spieler hat **eine Figur** in einer eigenen Farbe.
- Jeder Spieler hat **B Barrikaden**.
- Jedes Feld fasst nur **eine Figur**.
- **1. Spieler**, **2. Spieler** und **3. Spieler** bezeichnen nur die Zugfolge. Der 1. Spieler ist derjenige, der zuerst am Zug ist.

Feste Zuordnung der Positionen, Blick auf das Dreieck mit Spitze nach oben:

| Position | Startecke | Zielseite |
|----------|-----------|-----------|
| links | untere linke Ecke | rechte Seite |
| rechts | untere rechte Ecke | linke Seite |
| oben | obere Ecke | untere Seite |

Die drei Farben sind Rot, Gelb und Blau.

Vor der Partie werden Farbe und Position des 1. Spielers gewählt, außerdem die Farbe des 2. Spielers. Die Position des 2. Spielers ist die nächste Ecke im Uhrzeigersinn. Der 3. Spieler erhält die übrige Farbe und die übrige Position.

Standard: 1. Spieler Blau und oben, 2. Spieler Gelb. Daraus folgt: 2. Spieler sitzt rechts, 3. Spieler ist Rot und sitzt links.

### 3.2 Start

- Jeder Spieler startet auf dem **eindeutigen kleinen Eckdreieck** seiner Ecke.
- Dieses Eckdreieck hat genau einen Ausgang ins Innere.
- Kein Startfeld ist ein Zielfeld des eigenen Spielers.

### 3.3 Zielfelder

Ein **Zielfeld** ist ein kleines Dreieck, das mit der eigenen Gegenseite eine **ganze Kante** teilt. Hinter dieser Kante liegt die Ziellinie.

- An jeder Außenseite gibt es genau **N Zielfelder**.
- Ein Feld, das die Gegenseite nur mit einer **Spitze** berührt, ist **kein** Zielfeld. Davon gibt es je Seite **N − 1**.
- Ein Spieler hat das Ziel erreicht, sobald seine Figur ein eigenes Zielfeld betritt, auch durch einen Sprung. Der erste Spieler auf einem eigenen Zielfeld gewinnt.

Jede Ecke teilt Kanten mit zwei Außenseiten. Deshalb gehören die beiden Ecken der Gegenseite zu den Zielfeldern:

- Wer links startet, gewinnt auf jedem Feld mit ganzer Kante zur rechten Seite, also auch auf der oberen Ecke und auf der unteren rechten Ecke.
- Wer rechts startet, gewinnt auf jedem Feld mit ganzer Kante zur linken Seite, also auch auf der oberen Ecke und auf der unteren linken Ecke.
- Wer oben startet, gewinnt auf jedem Feld mit ganzer Kante zur unteren Seite, also auch auf beiden unteren Ecken.

Die obere Ecke ist damit Zielfeld für die Spieler links und rechts. Die untere linke Ecke ist Zielfeld für die Spieler rechts und oben. Die untere rechte Ecke ist Zielfeld für die Spieler links und oben.

Steht eine Figur noch auf ihrem Start, ist dieses Eckfeld für die anderen besetzt und kann von ihnen nicht betreten werden.

---

## 4. Spielzug

### 4.1 Reihenfolge

Die Partie beginnt mit dem **1. Spieler**. Gespielt wird immer **im Uhrzeigersinn**. Die Richtung ist nicht änderbar.

Folge:

**1. Spieler → 2. Spieler → 3. Spieler → 1. Spieler → …**

Im Uhrzeigersinn folgen die Positionen so aufeinander: **links → oben → rechts → links**.

### 4.2 Wahl der Aktion

In einem Zug führt der aktive Spieler **genau eine** Aktion aus:

1. Figur bewegen, einschließlich Sprung, oder
2. eine Barrikade setzen.

Wer mindestens eine legale Aktion hat, muss eine davon ausführen. Aussetzen ist dann nicht erlaubt.

### 4.3 Bewegen

- Die Figur zieht auf ein **benachbartes freies** Feld.
- Die gemeinsame Kante darf **nicht** durch eine Barrikade blockiert sein.
- Ein Feld mit einer anderen Figur darf nicht einfach betreten werden.
- Ein Zug über den äußeren Rand ist unmöglich.

### 4.4 Springen

Steht auf einem kantenbenachbarten Feld eine andere Figur, darf über sie gesprungen werden. Die fremde Figur erweitert den Zug: die springende Figur darf auf ein freies Nachbarfeld dieser Figur landen.

Berührt eine weitere Figur die zuerst berührte Figur direkt, erweitert auch diese zweite Figur den Zug. Die springende Figur darf dann zusätzlich auf ein freies Nachbarfeld der zweiten Figur landen. Die zweite Figur muss die ziehende Figur selbst nicht berühren. Es reicht die Kette über gemeinsame Kanten.

Bedingungen:

- Zwischen eigener Figur und der ersten fremden Figur liegt **keine Barrikade**.
- Zwischen der ersten und der zweiten fremden Figur liegt **keine Barrikade**, wenn der Sprung über die zweite Figur weitergeht.
- Das Landefeld ist ein **freies Nachbarfeld** einer Figur, die auf diesem Weg erreicht wurde.
- Das Landefeld ist nicht das Herkunftsfeld.
- Zwischen der berührten Figur und dem Landefeld liegt **keine Barrikade**.
- Das Landefeld liegt auf dem Spielfeld.
- Besetzte Felder sind keine Landefelder.

Eine Figur hat neben den besetzten Nachbarfeldern noch bis zu **zwei** weitere Nachbarfelder. Der Spieler wählt eines der erlaubten freien Landefelder.

Ist kein solches Landefeld frei und unversperrt, ist der Sprung unmöglich. Steht die erreichte Figur in einer Ecke, gibt es kein Landefeld hinter ihr.

Ein Sprung zählt als der eine Bewegungszug. Mehrere Sprünge in einem Zug sind nicht erlaubt.

Ein Sprung auf ein eigenes Zielfeld erreicht das Ziel. Der erste solche Sprung gewinnt die Partie.

### 4.5 Barrikaden setzen

- Eine Barrikade hat **Kantenlänge 1**.
- Sie darf nur auf eine **noch freie innere Kante** gesetzt werden.
- Auf äußeren Randkanten werden keine Barrikaden gesetzt.
- Auf einer Kante liegt höchstens eine Barrikade.
- Die Barrikade blockiert den Übergang zwischen den beiden angrenzenden Feldern.
- Barrikaden dürfen neben Figuren liegen.
- Nach dem Setzen ist die Barrikade verbraucht.
- Sind alle eigenen Barrikaden verbraucht, kann der Spieler nur noch ziehen oder aussetzen.

### 4.6 Wegregel

Nach dem Setzen einer Barrikade muss für **jeden der drei Spieler** noch mindestens ein Weg von der aktuellen Position zu **einem eigenen Zielfeld** existieren.

Eine Barrikade, die einem Spieler alle Wege zu seinen Zielfeldern nimmt, ist verboten.

Für diese Prüfung zählen nur Barrikaden und der Spielfeldrand als blockiert. Figuren werden ignoriert, weil sie sich weiterbewegen und springen können.

Die Wegprüfung verwendet dieselbe Zieldefinition wie der Sieg: nur Felder mit ganzer Kante zur Gegenseite.

### 4.7 Aussetzen

Hat der aktive Spieler **keinen legalen Zug** und **keine legale Barrikade**, setzt er aus. Danach ist der nächste Spieler an der Reihe.

Das kann vorkommen, wenn alle offenen Nachbarfelder besetzt sind, kein Sprung möglich ist und keine Barrikade mehr gesetzt werden darf.

---

## 5. Spielende

- Die Partie endet zunächst, sobald ein Spieler ein eigenes Zielfeld betritt oder darauf springt. Dieser Spieler gewinnt.
- Nach dem ersten Sieg kann gewählt werden, **um den 2. Platz weiterzuspielen**. Dann belegt der Sieger den 1. Platz. Seine Figur bleibt auf dem Zielfeld stehen und ist nicht mehr am Zug.
- Die beiden anderen spielen danach weiter. Der nächste Spieler auf einem eigenen Zielfeld belegt den 2. Platz. Der übrige Spieler belegt den 3. Platz. Danach endet die Partie. Das Endfenster zeigt ein Siegerpodest mit den Farbkreisen der Spieler. **Brett ansehen**, ein Klick außerhalb des Fensters oder Escape schließt das Sieg- oder Endfenster und lässt den letzten Stand sichtbar.
- Ein Feld, das die Gegenseite nur mit der Spitze berührt, beendet die Partie nicht und vergibt keinen Platz.
- Können nach dem 1. Platz die übrigen Spieler nicht mehr ziehen, endet die Partie. Der 2. Platz bleibt dann offen.
- Nach dem Spielende bleibt der letzte Stand sichtbar und kann analysiert werden.
- Ist die Partie beendet und wurde der 2. Platz ausgespielt, zeigt der Kasten **Am Zug** die volle Rangliste.
- Eine Partie ist Startstand plus Verlauf der Entscheidungen. Eine gespeicherte Partie ist unveränderlich. Jede Entscheidung im Verlauf trägt den Zeitpunkt, zu dem sie gemacht wurde.
- Endet die Spielsitzung, wird der Verlauf gespeichert, sofern mindestens eine Entscheidung gespielt wurde. Das gilt bei Spielende, beim Verlassen und beim erneuten Öffnen nach einer Unterbrechung.
- Laden öffnet die gespeicherte Partie in der Analyse am letzten Stand. Vor und Zurück gibt es nur in der Analyse. Ein Klick oder Ziehen auf dem Fortschrittsbalken wählt den Stand direkt.
- **Neue Partie mit diesem Stand** beginnt eine neue Partie mit dem sichtbaren Analysestand.

---

## 6. Parameter und Spielbeginn

Vor jeder Partie gibt es einen Einstellungsdialog.

| Parameter | Bedeutung | Standard | Bereich |
|-----------|-----------|----------|---------|
| **N** | Kantenlänge des großen Dreiecks | **9** | **3 bis 12** |
| **B** | Barrikaden pro Spieler | **10** | **0 bis 100** |
| **1. Spieler** | Farbe und Position des zuerst ziehenden Spielers | **Blau, oben** | Rot, Gelb oder Blau; Position links, rechts oder oben |
| **2. Spieler** | Farbe des als Zweiten ziehenden Spielers | **Gelb** | eine der beiden übrigen Farben |
| **3. Spieler** | Farbe und Position ergeben sich | übrige Farbe und Position | nicht wählbar |

Im Einstellungsdialog hat jeder Spieler eine Zeile mit Farbe und Position. Wählbar sind Farbe und Position des 1. Spielers und die Farbe des 2. Spielers. Die Position des 2. Spielers sowie Farbe und Position des 3. Spielers werden angezeigt.

Die Zahlenfelder für N und B haben eigene, größere Auf- und Ab-Tasten nebeneinander.

B = 0 ist erlaubt und ergibt ein reines Lauf- und Springspiel.

---

## 7. Browser-Umsetzung

### 7.1 Technik

- HTML, CSS und JavaScript ohne Framework
- Kein Build-Schritt für die erste Version
- Spiel läuft lokal im Browser

### 7.2 Modus

- Drei Personen spielen am selben Gerät
- Keine KI in der ersten Version
- Kein Online-Spiel in der ersten Version

### 7.3 Erste spielbare Version

Die erste Version enthält:

- Einstellung von N, B, Farbe und Position
- Zeichnen des Dreiecksgitters
- Drei Figuren in den Ecken
- Markierung der drei Zielseiten
- Normale Züge und Sprünge
- Setzen von Barrikaden auf freie innere Kanten
- Wegprüfung über die eigenen Zielfelder
- Aussetzen, wenn keine legale Aktion existiert
- Anzeige von aktuellem Spieler und verbleibenden Barrikaden
- Siegerkennung einschließlich Sprung auf ein Zielfeld
- Neustart einer Partie
- Abrufbare Spielanleitung über den Knopf **Anleitung**, auch vor der Partie, während des Spiels und nach dem Sieg
- Speichern, Laden und Analyse von Partien sowie **Neue Partie mit diesem Stand**

### 7.4 Bedienung

- Ist ein Spieler am Zug, sind alle legalen **Zugfelder** mit einem kleinen Punkt markiert, also freie Nachbarfelder und erlaubte Sprunglandungen. Antippen oder Anklicken eines solchen Feldes zieht oder springt.
- Rechtsklick oder langes Drücken (etwa eine halbe Sekunde) auf eine innere Kante setzt eine Barrikade. Alternativ eine eigene Barrikade auswählen und danach die Kante antippen oder anklicken. Erneutes Auswählen hebt die Auswahl auf. Am Treffpunkt der Kanten und um den Mittelpunkt der Felder lässt sich keine Barrikade setzen.
- Beim Ziehen aus **Aktion** liegt der Zielpunkt mit Finger oder Stift 180 CSS-Pixel rechts der Berührung, mit der Maus direkt am Zeiger. Loslassen setzt die Barrikade auf die markierte Kante. Ist die Vorschau gestrichelt oder fehlt sie, wird keine Barrikade gesetzt.
- Wegbewegen bricht langes Drücken ab. Ein zweiter Finger, Scrollen, Drehen oder Fokusverlust brechen eine laufende Geste ab. Ein nachfolgender Klick darf keinen weiteren Zug auslösen.
- Rechtsklick oder langes Drücken auf die freie Fläche um das Spielfeld öffnet das Menü **Letzten Zug rückgängig machen**. Bei Touch-Bedienung gibt es dafür auch einen Knopf in **Aktion**. Nur der letzte Zug lässt sich zurücknehmen, auch beim Wechsel zwischen Menü und Knopf. Die Rücknahme kürzt den Verlauf der laufenden Partie um diesen Zug.
- Ungültige Barrikaden, die einem Spieler den Weg zu allen eigenen Zielfeldern nehmen, werden abgelehnt.
- Die eigenen Zielfelder jedes Spielers sind an der jeweiligen Außenseite erkennbar, getrennt von den markierten Zugfeldern.
- Hat der aktive Spieler keine legale Aktion, erscheint ein Hinweis und der Zug geht weiter.
- Die Spielanleitung beginnt mit einem Glossar und erklärt danach Ziel, Ziehen, Springen, Barrikaden, Wegregel, Aussetzen und Bedienung.
- Neue Partie öffnet den Einstellungsdialog erneut. Ist bereits eine Ansicht vorhanden, kann der Dialog mit Abbrechen, Escape oder einem Klick außerhalb geschlossen werden, ohne die aktuelle Ansicht zu verwerfen. Leere oder ungültige Werte für N und B werden abgelehnt.
- Unter **Partien** lädt Antippen oder Anklicken eine gespeicherte Partie in die Analyse. In der Analyse wechseln Anfang, Zurück, Vor und Ende den Stand. Antippen, Anklicken oder Ziehen auf dem Fortschrittsbalken wählt den Stand direkt.
- In der Zeile **Partien** stehen rechts die Symbolbuttons **Exportieren** und **Importieren**. **Exportieren** speichert die Partienliste als Datei. **Importieren** übernimmt Partien aus einer Datei. Partien mit demselben Startzeitstempel werden ausgelassen, die übrigen dazugenommen.
- Aus jedem Analysestand beginnt **Neue Partie mit diesem Stand** eine neue laufende Partie.

### 7.5 Darstellung

- Das große Dreieck zeigt nach oben. Der Abstand zum Rand des Spielfeldbereichs bleibt klein.
- Auf dem iPad steht **Aktion** direkt über oder neben dem Spielfeld. Eine große Schaltfläche zeigt eine Barrikade mit der Restzahl. Die separat scrollbare Liste **Partien** folgt unter dem Spielfeld.
- Kleine Dreiecke sind als Felder erkennbar.
- Barrikaden liegen sichtbar auf der gesperrten Kante und tragen die abgeschwächte Farbe des Spielers, der sie gesetzt hat.
- Die drei Figuren stehen mittig auf ihrem Feld.
- Zielseiten sind farblich den Spielern zugeordnet.
- Zielfelder tragen die Farbe des Spielers, dessen Ziel sie sind. Ein Eckfeld, das zwei Spielern als Zielfeld dient, zeigt beide Farben.
- Im Kasten **Am Zug** steht, der wievielte Zug der aktuelle gerade ist. Ist die Partie beendet und wurde der 2. Platz ausgespielt, steht dort die volle Rangliste.
- Scrollbalken folgen der Oberfläche: schmal, ohne Pfeiltasten, in den Farben der Kästen.
- Die Knöpfe **Anleitung** und **Neue Partie** oben rechts haben dieselbe Fläche und denselben Rand wie die Infokästen.
- Die Oberfläche verwendet eine Serifenschrift für Marke, Dialogtitel, Am Zug und Podestzahlen und eine serifenlose Schrift für die übrige Bedienung. Fließtext, Knöpfe, Formulare und Kastenüberschriften teilen dieselbe Grundgröße.
- Neben dem Namen **Tridor** steht dasselbe Icon wie im Browser-Tab: goldenes Dreieck mit den drei Figurenfarben.
- Unter dem Namen **Tridor** steht **Quoridor 4 3**.
- Rechts neben Marke und Untertitel stehen Datum und Uhrzeit der geladenen Fassung. Die Zeit steht in der Seite selbst und ist deshalb in jedem Browser und an jedem Ort gleich, auch lokal und bei direkt geöffneter `index.html`. Daran lässt sich erkennen, ob die letzte Version geladen ist.

---

## 8. Abbildung von Quoridor auf Tridor

| Quoridor | Tridor |
|----------|--------|
| 9×9-Quadratgitter | gleichseitiges Dreieck mit N = 9, also 81 Felder |
| 2 oder 4 Spieler | genau 3 Spieler |
| Start in der Mitte der eigenen Seite | Start auf dem Eckdreieck |
| Ziel: gegenüberliegende Seite | eigenes Zielfeld mit ganzer Kante zur Gegenseite betreten |
| Zug um ein Feld orthogonal | Zug auf ein kantenbenachbartes freies Feld |
| Springen über Nachbarfigur | Sprung auf ein freies Nachbarfeld der erreichten Figur; eine zweite direkt anliegende Figur erweitert die Landung weiter |
| Mauer der Länge 2 | Barrikade der Kantenlänge 1 |
| 10 bzw. 5 Mauern pro Spieler | Standard B = 10, vor dem Spiel änderbar |
| Weg zum Ziel muss erhalten bleiben | für alle drei Spieler muss ein Weg zu einem eigenen Zielfeld bleiben |
| Zug: laufen oder Mauer setzen | Zug: laufen, springen oder Barrikade setzen |

Ohne Barrikaden braucht jeder Spieler bei N = 9 mindestens **16** eigene Züge bis zum Ziel. Der 1. Spieler hätte in einem reinen Rennen den Vorteil, weil die Partie mit ihm beginnt. Die Barrikaden sind der Ausgleich.

---

## 9. Getroffene Entscheidungen

1. Standard **N = 9**, einstellbar von 3 bis 12
2. Standard **B = 10**, einstellbar von 0 bis 100
3. Start auf dem eindeutigen Eckdreieck. Positionen sind links, rechts und oben; die Farbe wird vor der Partie zugeordnet
4. Sieg auf einem Zielfeld mit ganzer Kante zur Gegenseite; Spitzenkontakt zählt nicht
5. Die beiden Ecken der Gegenseite sind Zielfelder
6. Ein Feld fasst nur eine Figur
7. Springen auf ein freies Nachbarfeld der erreichten Figur, außer zurück; eine zweite direkt anliegende Figur erweitert die Landung auf deren freie Nachbarfelder
8. Sprung auf ein eigenes Zielfeld erreicht das Ziel
9. Figuren verlassen das Spielfeld nicht
10. Barrikaden nur auf freien inneren Kanten, eine Barrikade pro Kante
11. Wegprüfung: jeder Spieler braucht einen Weg zu einem eigenen Zielfeld; Figuren zählen dabei nicht
12. Der 1. Spieler zieht zuerst. Gespielt wird immer im Uhrzeigersinn.
13. Keine legale Aktion: aussetzen
14. Der erste Spieler auf einem eigenen Zielfeld gewinnt. Im Siegfenster kann gewählt werden, dass die beiden anderen um den 2. Platz weiterspielen
15. Drei Personen spielen am selben Gerät
16. HTML, CSS und JavaScript ohne Framework
17. Erste Version: Kernspiel plus Einstellung von N, B, Farbe und Position
18. Abrufbare Spielanleitung im Spiel
19. Partien speichern, laden, analysieren und von einem Stand neu beginnen

---

## 10. Stand der Umsetzung

Die erste Browser-Version ist umgesetzt:

1. Projekt mit HTML, CSS und JavaScript
2. Einstellungsdialog für N, B, Farbe und Position
3. Dreiecksgitter mit Parameter N
4. Drei Figuren in den Ecken
5. Züge, Sprünge und Aussetzen
6. Barrikaden mit Wegprüfung zu den Zielfeldern
7. Zielerreichung und Sieganzeige
8. Abrufbare Spielanleitung mit Glossar
9. Partien speichern, laden, analysieren und von einem Stand neu beginnen

Zum Start `index.html` im Browser öffnen.
