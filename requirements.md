# Anforderungen: Tridor

Dieses Dokument sammelt alle bisher aufgetauchten Anforderungen an Tridor.
Maßgeblich ist der aktuelle Stand. Frühere Fassungen, die später ersetzt wurden, stehen in Abschnitt 16.

Begriffe folgen dem Glossar der Spielanleitung: Spieler, Position, Zugfolge, Figur, Barrikade, Feld, Zug, Entscheidung, Zielfeld, Partie, Partienliste, Startzeitstempel, Analyse, Stand, Fortschrittsbalken, Rangliste.

---

## 1. Ziel und Rahmen

- **R-001** Tridor ist ein eigenständiges lokales Browserspiel für zwei, drei oder vier Personen mit einer gemeinsamen Partienliste.
- **R-002** Zu dritt gelten die unveränderten Dreiecksregeln. Zu zweit und zu viert gilt dieselbe Tridor-Quadratvariante. Ziel ist jeweils die gegenüberliegende Seite.
- **R-003** Alle Spieler spielen am selben Gerät nacheinander.
- **R-004** Die erste Version hat keine KI und kein Online-Spiel.
- **R-005** Oberfläche und Spielanleitung sind deutsch.
- **R-006** Das Spiel heißt Tridor.

---

## 2. Technik

- **R-010** Die Umsetzung verwendet HTML, CSS und JavaScript ohne Framework.
- **R-011** Die erste Version braucht keinen Build-Schritt.
- **R-012** Das Spiel läuft lokal im Browser. Zum Start genügt `index.html`.
- **R-013** Partien und die laufende Sitzung werden im Browser gespeichert.

---

## 3. Spielfeld

- **R-020** Das große Dreieck zeigt mit der Spitze nach oben.
- **R-021** Die Kantenlänge des großen Dreiecks ist **N**. Standard ist **N = 9**. Erlaubt ist **N von 3 bis 12**.
- **R-022** Das große Dreieck ist in kleine gleichseitige Dreiecke der Kantenlänge 1 unterteilt. Es entstehen **N² Felder**. Bei N = 9 sind das 81 Felder.
- **R-023** Die kleinen Dreiecke haben zwei Ausrichtungen: Spitze nach oben und Spitze nach unten. Ein kleines Dreieck ist ein **Feld**.
- **R-024** Zwei Felder sind benachbart, wenn sie eine gemeinsame Kante haben. Eine gemeinsame Spitze reicht nicht.
- **R-025** Auf dem Dreieck gibt es höchstens drei Nachbarfelder, am Rand weniger, in einer Ecke genau eins.
- **R-026** Das Dreieck hat **3 N (N − 1) / 2** innere Kanten. Bei N = 9 sind das 108 innere Kanten.
- **R-027** Die äußeren Kanten sind geschlossen. Figuren bleiben immer auf dem Spielfeld.
- **R-028** Das Quadrat hat **N × N** quadratische Felder. Erlaubt sind nur **N = 3, 5, 7, 9, 11**, Standard ist **9**.
- **R-029** Auf dem Quadrat hat ein Feld im Inneren vier Nachbarn, am Rand drei, in einer Ecke zwei. Es gibt **2 N (N − 1)** innere Kanten.

---

## 4. Spieler, Start und Ziel

- **R-030** Jeder Spieler hat genau eine Figur in einer eigenen Farbe und **B** Barrikaden.
- **R-031** Auf dem Dreieck stehen Blau, Gelb und Rot zur Wahl, auf dem Quadrat auch Grün. Auch zu zweit sind alle vier Farben wählbar.
- **R-032** Jedes Feld fasst nur eine Figur.
- **R-033** Die Spielernummer bezeichnet nur die Zugfolge, nicht die Position, Farbe oder Platzierung. Der 1. Spieler beginnt.
- **R-034** Auf dem Dreieck mit Spitze nach oben gelten diese Positionen:

  | Position | Startecke | Zielseite |
  |----------|-----------|-----------|
  | links | untere linke Ecke | rechte Seite |
  | rechts | untere rechte Ecke | linke Seite |
  | oben | obere Ecke | untere Seite |

- **R-035** Auf dem Dreieck startet jeder Spieler auf dem kleinen Eckdreieck seiner Ecke. Dieses Feld hat genau einen Ausgang ins Innere.
- **R-036** Kein Startfeld ist ein Zielfeld des eigenen Spielers.
- **R-037** Ein **Zielfeld** ist ein Feld, das mit der eigenen Gegenseite eine ganze Kante teilt. Hinter dieser Kante liegt die Ziellinie.
- **R-038** Jede Zielseite hat genau **N** Zielfelder. Auf dem Dreieck berühren weitere **N − 1** Felder die Seite nur mit einer Spitze und zählen nicht.
- **R-039** Ein Spieler erreicht das Ziel, sobald seine Figur ein eigenes Zielfeld betritt, auch durch einen Sprung.
- **R-040** Die beiden Ecken der Gegenseite gehören zu den Zielfeldern. Auf dem Dreieck gilt:
  - Wer links startet, erreicht das Ziel auch auf der oberen Ecke und auf der unteren rechten Ecke.
  - Wer rechts startet, erreicht das Ziel auch auf der oberen Ecke und auf der unteren linken Ecke.
  - Wer oben startet, erreicht das Ziel auch auf beiden unteren Ecken.
- **R-041** Auf dem Dreieck ist die obere Ecke Zielfeld für die Spieler links und rechts. Die untere linke Ecke ist Zielfeld für die Spieler rechts und oben. Die untere rechte Ecke ist Zielfeld für die Spieler links und oben.
- **R-042** Steht eine Figur noch auf ihrem Start, ist dieses Feld für die anderen besetzt.
- **R-043** Auf dem Quadrat starten die Figuren auf dem mittleren Feld ihrer Seite. Oben und unten sowie rechts und links sind jeweils Start- und Zielseite füreinander.
- **R-044** Zu zweit liegen die Startpositionen einander gegenüber. Zu viert ist jede Seite einmal besetzt.

---

## 5. Spielzug

- **R-050** Die Partie beginnt mit dem 1. Spieler. Gespielt wird immer im Uhrzeigersinn. Die Richtung ist nicht änderbar.
- **R-051** Nach der letzten Spielerzeile folgt wieder die erste. Bereits platzierte Spieler werden übersprungen.
- **R-052** Auf dem Dreieck gilt links → oben → rechts → links, auf dem Quadrat oben → rechts → unten → links → oben. Unbesetzte Positionen entfallen.
- **R-053** In einem Zug führt der aktive Spieler genau eine Aktion aus: die Figur bewegen, einschließlich Sprung, oder eine Barrikade setzen.
- **R-054** Wer mindestens eine legale Aktion hat, muss eine davon ausführen. Aussetzen ist dann nicht erlaubt.
- **R-055** Jeder Zug ist eine Entscheidung. Auch die angenommene Fortsetzung um den nächsten Platz ist eine Entscheidung, aber kein Zug. Automatisches Aussetzen ist weder Zug noch gespeicherte Entscheidung.

### 5.1 Bewegen

- **R-060** Die Figur zieht auf ein benachbartes freies Feld.
- **R-061** Die gemeinsame Kante darf nicht durch eine Barrikade blockiert sein.
- **R-062** Ein Feld mit einer anderen Figur darf nicht einfach betreten werden.
- **R-063** Ein Zug über den äußeren Rand ist unmöglich.

### 5.2 Springen

- **R-070** Steht auf einem kantenbenachbarten Feld eine andere Figur, darf über sie gesprungen werden. Die springende Figur landet auf einem freien Nachbarfeld dieser Figur.
- **R-071** Standardmäßig darf genau eine Figur übersprungen werden. Mit der Option **Kettensprünge** sind zu dritt zusätzlich Sprünge über zwei, zu viert über zwei oder drei Figuren erlaubt.
- **R-072** Zwischen eigener Figur und der ersten fremden Figur liegt keine Barrikade.
- **R-073** Bei einem Kettensprung muss jede weitere Figur direkt an die vorige angrenzen. Jeder Übergang muss frei sein. Zwischen den Figuren liegt kein freies Feld.
- **R-074** Das Landefeld ist ein freies Nachbarfeld einer Figur, die auf diesem Weg erreicht wurde. Es ist nicht das Herkunftsfeld und liegt auf dem Spielfeld.
- **R-075** Zwischen der berührten Figur und dem Landefeld liegt keine Barrikade. Besetzte Felder sind keine Landefelder.
- **R-076** Nach jeder übersprungenen Figur ist eine Landung möglich. Auf dem Quadrat ist seitliches Abbiegen auch bei freiem Weg geradeaus erlaubt.
- **R-077** Ohne freies, unversperrtes Landefeld ist kein Sprung möglich. Eine Dreiecksecke hat keinen weiteren Ausgang. Am Quadratrand bleiben seitliche Landungen möglich, auch wenn es geradeaus kein Feld gibt.
- **R-078** Auch ein Kettensprung zählt als ein Zug. Nach der Landung ist kein weiterer Sprung im selben Zug erlaubt.
- **R-079** Ein Sprung auf ein eigenes Zielfeld erreicht das Ziel.

### 5.3 Barrikaden

- **R-080** Eine Barrikade belegt auf dem Dreieck eine innere Feldkante, auf dem Quadrat zwei unmittelbar aufeinanderfolgende innere Feldkanten in gerader Linie, waagerecht oder senkrecht.
- **R-081** Nur vollständige Platzierungen auf freien inneren Kanten sind erlaubt, auch am Rand.
- **R-082** Barrikaden dürfen sich weder überlappen noch kreuzen.
- **R-083** Die gesamte Barrikade sperrt alle betroffenen Übergänge gleichzeitig. Setzen, Rücknahme und Wiedergabe behandeln sie als Einheit.
- **R-084** Barrikaden dürfen neben Figuren liegen.
- **R-085** Eine zulässige Platzierung verbraucht genau eine eigene Barrikade und einen Zug, unabhängig von der Zahl gesperrter Übergänge.
- **R-086** Sind alle eigenen Barrikaden verbraucht, kann der Spieler nur noch ziehen oder aussetzen.
- **R-087** Auf dem Dreieck bleibt an den Treffpunkten der Kanten ein Abstand ohne Treffer. Auf dem Quadrat entscheidet bei einer geteilten Kante die Nähe zur jeweiligen Barrikadenmitte.
- **R-088** Um Feldmitten und bei nicht eindeutiger Platzierung oder Richtung gibt es weder Vorschau noch Zug.
- **R-089** Eine abgelehnte Platzierung ändert weder Stellung noch Vorrat, Zugfolge oder Verlauf.

### 5.4 Wegregel

- **R-090** Bei vollständiger Sperre durch die vorgeschlagene Barrikade muss für jeden Spieler mindestens ein Weg von der aktuellen Figur zu einem eigenen Zielfeld bleiben. Auf dem Quadrat sind beide Übergänge gemeinsam zu prüfen.
- **R-091** Eine Barrikade, die einem Spieler alle Wege zu seinen Zielfeldern nimmt, ist verboten und wird abgelehnt.
- **R-092** Für diese Prüfung zählen nur Barrikaden und der Spielfeldrand als blockiert. Figuren werden ignoriert.
- **R-093** Die Wegprüfung verwendet dieselbe Zieldefinition wie der Sieg: nur Felder mit ganzer Kante zur Gegenseite.

### 5.5 Aussetzen

- **R-100** Hat der aktive Spieler keinen legalen Zug und keine legale Barrikade, setzt er aus. Danach ist der nächste Spieler an der Reihe.
- **R-101** Das Spiel zeigt das Aussetzen an und wechselt automatisch zum nächsten Spieler mit legaler Aktion. Hat niemand mehr eine, endet die Partie mit den bereits vergebenen Plätzen.

---

## 6. Spielende und Plätze

- **R-110** Die Partie endet zunächst, sobald ein Spieler ein eigenes Zielfeld betritt oder darauf springt. Dieser Spieler gewinnt.
- **R-111** Das Siegfenster nennt den Sieger mit seiner Farbe, zum Beispiel „Gelber Spieler gewinnt“.
- **R-112** Jeder Zieleinlauf vergibt sofort den nächsten Platz. Bleiben mindestens zwei Spieler ohne Platz und ist noch eine legale Aktion möglich, bietet das Endfenster die Fortsetzung mit konkreter Platznummer an.
- **R-113** Platzierte Figuren bleiben auf ihren Zielfeldern stehen. Ihre Spieler sind nicht mehr am Zug.
- **R-114** Der letzte verbleibende Spieler erhält automatisch den letzten Platz. Zu zweit gibt es keine Nachfrage, zu dritt die Wahl um Platz 2, zu viert getrennt um Platz 2 und danach um Platz 3.
- **R-115** Das Endfenster zeigt die vergebenen Plätze mit den Farbkreisen der Spieler.
- **R-116** Nach **Brett ansehen** bleibt die angebotene Fortsetzung unter **Aktion** erreichbar. Ein Klick oder Tippen außerhalb des Sieg- oder Endfensters oder Escape wirkt wie **Brett ansehen**.
- **R-117** Ein Feld, das die Gegenseite nur mit der Spitze berührt, beendet die Partie nicht und vergibt keinen Platz.
- **R-118** Wird nicht weitergespielt oder ist keine Fortsetzung möglich, bleiben noch umkämpfte Plätze offen.
- **R-119** Nach dem Spielende bleibt der letzte Stand sichtbar und kann analysiert werden.

---

## 7. Einstellungen und Spielbeginn

- **R-120** Im Einstellungsdialog für eine neue Partie gibt es bei drei und vier Spielern die Option **Kettensprünge**. In den Standardwerten ist sie ausgeschaltet. Zu zweit ist sie ausgeblendet und inaktiv.
- **R-121** Direkt unter **Neue Partie**, vor **Kantenlänge N**, steht **Spielerzahl** mit den Optionen **2**, **3** und **4** nebeneinander. Vorausgewählt ist die Spielerzahl der zuletzt neu gestarteten Partie, sonst **3**. Darunter stehen die Knöpfe **letzte Partie** und **default**. Beide Knöpfe beziehen sich auf die gerade gewählte Spielerzahl. **letzte Partie** lädt die letzte Startwahl für diese Anzahl. **default** setzt deren Standardwerte. Ohne gespeicherte Startwahl für die gewählte Anzahl ist **letzte Partie** deaktiviert. Beim Öffnen gelten die Einstellungen der zuletzt neu gestarteten Partie, sonst die Standardwerte. Das Laden einer gespeicherten Partie und **Neue Partie mit diesem Stand** ändern die gemerkten Startwahlen nicht. Die Spielerzahl bestimmt die Brettform ohne zweite Auswahl.
- **R-122** Standard ist **N = 9**. Das Dreieck hat **3 × 10**, das Quadrat **2 × 10** oder **4 × 5** Barrikaden als Vorgabe. **B** bezeichnet immer den Vorrat pro Spieler.
- **R-123** **B** ist einstellbar von **0 bis 100**. B = 0 ergibt ein reines Lauf- und Springspiel. Die Obergrenze hängt nicht von N ab.
- **R-124** Der 1. Spieler wählt Position und Farbe. Die übrigen Positionen folgen aus R-044 und R-052. Standard: Blau oben, danach Gelb, bei drei oder vier Spielern zusätzlich Rot, bei vier Spielern zuletzt Grün. Es wird nicht gelost.
- **R-125** Pro Spieler gibt es in Zugfolge eine Zeile mit Farbe und Position. Zur Wahl stehen die noch nicht vergebenen Farben. Bleibt genau eine, wird sie fest angezeigt.
- **R-126** Die großen Auf- und Ab-Tasten neben den Zahlenfeldern führen zum nächsten zulässigen Wert in der jeweiligen Richtung. Für Tasten, Eingabe, Start und gespeicherte Partien gelten dieselben ganzzahligen Wertebereiche und Schrittweiten.
- **R-127** Leere und ungültige Werte verhindern den Start. Ein gerades N bleibt beim Wechsel zum Quadrat sichtbar und muss korrigiert werden.
- **R-128** **Neue Partie** öffnet den Einstellungsdialog erneut. Ist bereits eine Ansicht vorhanden, kann der Dialog mit Abbrechen, Escape oder einem Klick außerhalb geschlossen werden, ohne die aktuelle Ansicht zu verwerfen.
- **R-129** Erst **Partie starten** übernimmt den geprüften Entwurf. Beim Wechsel der Spielerzahl bleiben gültige Zuordnungen erhalten, entfernte Zeilen entfallen. B folgt der Vorgabe nur bis zur ersten eigenen Eingabe per Zahl oder Taste, auch bei 0 oder einem bewusst eingegebenen Standardwert.

---

## 8. Bedienung

- **R-130** Ist ein Spieler am Zug, sind alle legalen Zugfelder mit einem kleinen Punkt markiert, also freie Nachbarfelder und erlaubte Sprunglandungen.
- **R-131** Antippen oder Anklicken eines solchen Feldes zieht oder springt. Ein Zugfeld lässt sich auch mit Tab wählen und mit Enter oder Leertaste auslösen.
- **R-132** Rechtsklick setzt eine Barrikade an der ausgewählten vollständigen Platzierung.
- **R-133** Eine Barrikade lässt sich auch per Drag-and-drop platzieren.
- **R-134** Alternativ lässt sich eine Barrikade antippen und danach die Platzierung auswählen.
- **R-135** Die eigenen Zielfelder jedes Spielers sind an der jeweiligen Außenseite erkennbar, getrennt von den markierten Zugfeldern.
- **R-136** Rechtsklick auf die freie Fläche um das Spielfeld öffnet **Letzten Zug rückgängig machen**.
- **R-137** Das Rückgängig-Menü erscheint weder auf dem Spielfeld noch in den Kästen Am Zug, Aktion, Spieler und Partien.
- **R-138** Nur wenn die unmittelbar letzte Entscheidung ein Zug ist, lässt er sich zurücknehmen. Eine Fortsetzung lässt sich weder zurücknehmen noch überspringen. Nach einer Rücknahme bleibt die Funktion bis zum nächsten Zug gesperrt.
- **R-139** Rückgängig kürzt den Verlauf der laufenden Partie um diesen Zug und spielt mit der Historienspeicherung zusammen.
- **R-140** Rechtsklick auf eine innere Kante setzt weiter eine Barrikade und öffnet dort nicht das Rückgängig-Menü.
- **R-141** Mit Finger oder Stift ersetzt langes Drücken den Rechtsklick. Auf einer inneren Kante setzt es eine Barrikade, auf der freien Fläche um das Spielfeld öffnet es das Rückgängig-Menü. In Infokästen, Dialogen und der Analyse löst es keine Spielaktion aus.
- **R-142** Bei Touch-Bedienung steht **Letzten Zug rückgängig machen** auch im Kasten **Aktion**. Der Knopf ist deaktiviert, wenn keine Rücknahme möglich ist, und in der Analyse ausgeblendet. Knopf und Menü erlauben zusammen nur eine Rücknahme in Folge.
- **R-143** Nur beim Ziehen mit Finger oder Stift liegt der Zielpunkt versetzt, damit der Finger die Vorschau nicht verdeckt. Auf dem iPad und anderen breiten Touch-Geräten liegt er 180 CSS-Pixel rechts der Berührung. Auf dem Smartphone liegt er 88 CSS-Pixel oberhalb der Berührung. Loslassen setzt genau die zuletzt angezeigte zulässige Barrikade. Eine unzulässige Platzierung erscheint gestrichelt, ohne auf eine erlaubte auszuweichen.
- **R-144** Eine Geste löst höchstens eine Aktion aus. Wegbewegen bricht das lange Drücken ab. Ein zweiter Finger, Scrollen, Drehen des Geräts oder Fokusverlust brechen eine laufende Geste ohne Zug ab.
- **R-145** Auf dem iPad zeigt **Aktion** eine greifbare Barrikade mit Restzahl, solange der Vorrat reicht. In Hoch- und Querformat sind beim Ziehen alle Platzierungen ohne Scrollen erreichbar, auch ganz links. Die Partienliste darf den Weg vom Vorrat zum Spielfeld nicht verlängern.
- **R-146** Die Eingabeart bestimmt die Bedienung, nicht die Fensterbreite. Maus und Tastatur behalten ihre bisherige Funktion.
- **R-147** Ziehen, Tippen, Rechtsklick und langes Drücken bestimmen zuerst dieselbe geometrische Platzierung und prüfen erst dann die Zulässigkeit.
- **R-148** Die Spielerzahl ist eine native Radiogruppe mit sichtbarer Auswahl, Tastaturfokus, einem Tabstopp und mindestens 44 CSS-Pixel hohen Touch-Flächen. Die Dialogaktionen bleiben auch bei vier Spielerzeilen erreichbar.

---

## 9. Darstellung

- **R-150** Das Spielfeld füllt das Browserfenster ohne feste Pixel-Obergrenze. Der Abstand zum Rand des Spielfeldbereichs bleibt klein.
- **R-151** Die einzelnen Dreiecke oder Quadrate sind als Felder erkennbar.
- **R-152** Normale Felder haben denselben Farbton, ohne Wechsel zwischen Nachbarfeldern.
- **R-153** Das Raster ist kontrastarm, damit die Barrikaden stärker hervortreten.
- **R-154** Barrikaden sind über ihre gesamte Länge sichtbar und tragen die abgeschwächte Farbe des Spielers, der sie gesetzt hat.
- **R-155** Die Figuren stehen mittig auf ihrem Feld und haben keinen schwarzen Rand.
- **R-156** Die Figur des Spielers, der am Zug ist, pulsiert um ihren normalen Radius.
- **R-157** Zielseiten sind farblich den Spielern zugeordnet. Seiten ohne Ziel bleiben neutral. Die Zielränder decken die Feldbegrenzungslinie genau ab und überlappen sie nicht unsauber.
- **R-158** Zielfelder tragen die Farbe des Spielers, dessen Ziel sie sind.
- **R-159** Ein Eckfeld, das zwei Spielern als Zielfeld dient, zeigt beide Zielfarben.
- **R-160** Im breiten Mauslayout stehen Am Zug und Aktion links oben im Spielfeldbereich, Spieler rechts oben. Bei Touch-Bedienung auf dem iPad stehen Am Zug und Aktion neben oder unmittelbar über dem Spielfeld. Auf dem Smartphone steht das Spielfeld oben. Darüber liegt eine schmale Statuszeile mit aktuellem Spieler und Zugnummer, darunter die kompakten Kästen. Die Barrikade zum Ziehen steht unten links. **Partien** bleibt eingeklappt, bis die Liste oder die Analyse geöffnet wird. In der Analyse folgt **Partien** auf dem Smartphone direkt unter dem Spielfeld.
- **R-161** Die Infokästen Am Zug, Aktion und Spieler haben dieselbe eigene Farbe und keinen gemeinsamen Extra-Rahmen.
- **R-162** Die Oberfläche hat keine Schatten, Verläufe und andere 3D-Effekte.
- **R-163** Aktueller Spieler und verbleibende Barrikaden sind sichtbar.
- **R-164** Im Kasten **Am Zug** steht die aktuelle Zugnummer. Aussetzen und Fortsetzungen zählen nicht mit.
- **R-165** Nach Spielende zeigt **Am Zug** die Rangliste mit den tatsächlich vergebenen Plätzen.
- **R-166** Scrollbalken folgen der Oberfläche: schmal, ohne Pfeiltasten, in den Farben der Kästen.
- **R-167** Die Knöpfe **Anleitung** und **Neue Partie** oben rechts haben dieselbe Fläche und denselben Rand wie die Infokästen.
- **R-168** Die Oberfläche verwendet zwei Schriften: eine Serifenschrift für Marke, Dialogtitel, Am Zug und Podestzahlen, eine serifenlose Schrift für die übrige Bedienung. Fließtext, Knöpfe, Formulare und Kastenüberschriften teilen dieselbe Grundgröße.
- **R-169** Neben dem Namen **Tridor** steht dasselbe Icon wie im Browser-Tab: goldenes Dreieck mit den drei Farben der Dreiecksvariante.
- **R-174** Der Untertitel von **Tridor** berücksichtigt alle drei Spielerzahlen.
- **R-175** Rechts neben Marke und Untertitel stehen Datum und Uhrzeit der geladenen Fassung. Die Zeit steht in der Seite selbst und ist deshalb in jedem Browser und an jedem Ort gleich, auch lokal und bei direkt geöffneter `index.html`. Daran lässt sich erkennen, ob die letzte Version geladen ist.

---

## 10. Spielanleitung

- **R-170** Die Spielanleitung ist über den Knopf **Anleitung** abrufbar, auch vor der Partie, während des Spiels und nach dem Sieg.
- **R-171** Die Anleitung beginnt mit einem Glossar. Es unterscheidet Spieler, Position und Zugfolge sowie Zug und Entscheidung.
- **R-172** Danach erklärt sie Start, Ziel, Ziehen, Springen, Barrikaden, Wegregel, Aussetzen, Plätze und Bedienung. Im Einstellungsdialog folgt sie dem Entwurf, sonst der laufenden oder analysierten Partie.
- **R-173** Anleitung und Glossar verwenden durchgängig den Begriff Figur.

---

## 11. Partien, Speichern und Analyse

- **R-180** Eine Partie ist Startstand plus Verlauf der Entscheidungen. Eine gespeicherte Partie ist unveränderlich.
- **R-181** Nach jeder Entscheidung wird der Verlauf gespeichert.
- **R-182** Endet die Spielsitzung, wird der Verlauf gespeichert, sofern mindestens eine Entscheidung gespielt wurde. Das gilt bei Spielende, beim Verlassen und beim erneuten Öffnen nach einer Unterbrechung.
- **R-183** Beim erneuten Öffnen wird eine unterbrochene Partie mit Verlauf genau einmal archiviert und am letzten Stand in der Analyse geöffnet.
- **R-184** Im Mauslayout steht die Liste **Partien** unter **Spieler**, bei Touch-Bedienung unter dem Spielfeld. Antippen oder Anklicken lädt die Partie in die Analyse.
- **R-185** Laden öffnet die gespeicherte Partie in der Analyse am letzten Stand. Eine geladene Partie wird nicht fortgesetzt; aus einem Stand entsteht eine neue Partie.
- **R-186** In der Analyse kann der Stand vor, zurück und direkt gewechselt werden. Vor und Zurück gibt es nur in der Analyse.
- **R-187** Die Analyse zeigt den Stand mit einem Fortschrittsbalken und Symboltasten für Anfang, Zurück, Vor und Ende. Ein Klick oder Ziehen auf dem Fortschrittsbalken wählt den Stand direkt. Der Replay-Bereich steht am Anfang des Kastens **Partien**. Auf dem Smartphone folgt **Partien** in der Analyse direkt unter dem Spielfeld, damit Spielfeld und Replay zusammen sichtbar bleiben.
- **R-188** **Neue Partie mit diesem Stand** übernimmt den sichtbaren Stand einschließlich Variante, N, B, Kettensprungregel, Besetzung, Vorräten, Plätzen und Phase. Die neue Partie erhält eine eigene Identität und einen leeren Verlauf.
- **R-189** Die gemeinsame Partienliste nennt je Partie Startzeitstempel, Besetzung, N, Zahl der Züge und Status. Die Analyse zählt dagegen Entscheidungen.
- **R-190** Der Status zeigt die vergebenen Plätze in Kurzform, z. B. **1.2.** oder **1.2.3.4.**, ohne Platz **...**.
- **R-191** Löschen einer gespeicherten Partie ist ein Symbolbutton.
- **R-192** In der Partienliste heißen die Spielaktionen Züge, nicht Entscheidungen.
- **R-193** In der Zeile **Partien** stehen rechts die Symbolbuttons **Exportieren** und **Importieren** für die Partienliste.
- **R-194** Exportieren speichert die Partienliste als Datei. Importieren übernimmt Partien aus einer Datei in die vorhandene Liste.
- **R-195** Der Import überspringt doppelte Startzeitstempel und meldet beschädigte oder nicht unterstützte Einträge verständlich. Gültige Partien werden ergänzt. Eine kollidierende interne ID darf keine andere Partie ersetzen.
- **R-196** Jede Entscheidung im Verlauf trägt den Zeitpunkt, zu dem sie gemacht wurde.
- **R-197** Alle Varianten verwenden ausschließlich `tridor.games.v3` und `tridor.session.v3`. Alte Schlüssel bleiben ungelesen und unverändert. Es gibt keine Migration oder automatische Übernahme.
- **R-198** Ein gemeinsamer Prüf- und Wiedergabepfad validiert den Startstand und die Entscheidungen mit den Spielregeln. Variantenkennung und Kettensprungregel sind Pflichtangaben. Aktuelle Einstellungen oder spätere Standardwerte ersetzen keine gespeicherten Daten.
- **R-199** Beim Wechsel zuerst den neuen Stand prüfen, dann die bisherige laufende Partie mit Verlauf erfolgreich archivieren, erst danach die Ansicht wechseln. Bei Speicherfehlern bleibt die bisherige Partie erhalten und der Fehler wird angezeigt.

---

## 12. Qualität der Umsetzung

Diese Anforderungen wurden wiederholt für Plan und Code gestellt:

- **R-200** Es bleibt kein untätiger Altcode zurück.
- **R-201** Es gibt keinen Code nur für Rückwärtskompatibilität.
- **R-202** Der Code ist einfach, elegant, DRY und hält sich an das Glossar.
- **R-203** Der Code ist modular und lose gekoppelt, wo das zutrifft.
- **R-204** Der Code ist belastbar und eine solide Grundlage für spätere Änderungen.
- **R-205** Sonderfälle werden möglichst auf ein allgemeineres Konzept zurückgeführt.
- **R-206** Gefundene Fehler, Lücken und Unstimmigkeiten werden behoben.
- **R-207** Alle Grenzfälle des Spiels sind abgedeckt.
- **R-208** Sonderbehandlungen im Ablauf von Speichern, Laden und Analyse werden vermieden; der Ablauf bleibt logisch zusammenhängend.

---

## 13. Projekt und Veröffentlichung

- **R-210** Es gibt einen verbindlichen Regel- und Umsetzungsplan.
- **R-211** Es gibt ein Changelog. Daten stehen im Format `2026-12-27`.
- **R-212** Das GitHub-Repository liegt unter `https://github.com/sejnub/tridor`.
- **R-213** Das Repository ist öffentlich. Vor dem Öffentlichmachen darf es keine Geheimnisse enthalten.

---

## 14. Noch nicht als umzusetzende Produktanforderung festgehalten

- **R-220** Untersucht wurde, Tridor unter `https://bunjes.net/tridor` bereitzustellen. Das war Recherche, keine Umsetzungsanforderung.

---

## 15. Abnahme für alle Besetzungen

- Dreieck: bei aktivierten Kettensprüngen unveränderte Ergebnisse nach jeder Entscheidung einschließlich Sprung, Aussetzen, Sieg und Fortsetzung.
- Einrichtung: alle Startpositionen, Farbwahl, zulässige N, Wechsel 3 → 4 → 2 → 3, eigene B-Werte, ungültige Eingaben, Abbrechen und Tastaturbedienung.
- Quadrat zu zweit und zu viert: mittige Starts, Zielseiten, freie seitliche Sprünge auch am Rand, Aussetzen und Zielerreichung durch Sprung.
- Zu dritt und zu viert: Kettensprünge nur bei aktivierter Option, freie und gesperrte Übergänge, kürzere Landungen und Wiedergabe mit gespeicherter Regel.
- Barrikaden: beide Richtungen und beide Platzierungen an einer geteilten Kante, Gleichstand, Rand, Kreuzung, Überlappung, gemeinsame Wegprüfung und unveränderter Stand bei Ablehnung.
- Fortsetzung: keine, eine oder zwei getrennte Wahlmöglichkeiten, offene Plätze bei Abbruch, automatische letzte Platzierung, korrekte Rangliste.
- Verlauf: Rücknahme, Wiedergabe jedes Stands, Neustart vor und nach Fortsetzungen, gemischter Export und Import, Unterbrechung, Dubletten, beschädigte Daten und Speicherfehler.
- Bedienung und Anleitung auf Desktop und iPad in beiden Ausrichtungen, direkt über `index.html` und über einen Webserver.

---

## 16. Ersetzte Anforderungen

Diese Punkte sind früher aufgetaucht und später ersetzt worden. Sie gelten nicht mehr.

- **E-001** Zuerst hieß das Spiel Tritor. Danach heißt es Tridor.
- **E-002** Zuerst zählte jedes Feld an der Gegenseite als Ziel. Danach zählt nur ein Feld mit ganzer Kante zur Gegenseite.
- **E-003** Zuerst war der Startspieler zufällig oder wählbar. Danach beginnt immer der 1. Spieler.
- **E-004** Zuerst war die Zugrichtung gegen den Uhrzeigersinn oder wählbar. Danach gilt immer der Uhrzeigersinn.
- **E-005** Zuerst waren Spieler fest mit Ecken und später intern mit Farben verbunden. Danach werden Farbe und Position vor der Partie gewählt; 1. Spieler meint nur die Zugfolge.
- **E-006** Ein Zwischenstand setzte den Standard auf 1. Spieler Rot und oben. Danach ist der Standard 1. Spieler Blau und oben, 2. Spieler Gelb.
- **E-007** Zuerst lag die Obergrenze für B bei 20. Danach liegt sie bei 100.
- **E-008** Zuerst endete die Partie sofort mit dem ersten Sieg. Danach kann nach dem Sieg um den 2. Platz weitergespielt werden.
- **E-009** Zuerst sollte die Wahl zum 2. Platz schon bei Spielbeginn erscheinen. Danach erscheint sie erst im Siegfenster.
- **E-010** Zuerst zeigte das Endfenster die Plätze als Text. Danach zeigt es ein Siegerpodest mit Farbkreisen.
- **E-011** Zuerst sollten legale Zugfelder nur hervorgehoben werden. Danach markiert ein kleiner Punkt die Zugfelder.
- **E-012** Zuerst sollten legale innere Kanten zum Setzen hervorgehoben und angeklickt werden. Danach setzt man Barrikaden per Rechtsklick, Drag-and-drop oder Antippen und Klick.
- **E-013** Ein Zwischenstand färbte Eckfelder wie die gegenüberliegenden Randfelder. Danach zeigen Eckfelder, die zwei Spielern als Zielfeld dienen, beide Zielfarben.
- **E-014** Ein Zwischenstand öffnete das Rückgängig-Menü per Rechtsklick im ganzen Bereich des Spielfelds. Danach gilt Rechtsklick auf eine innere Kante dem Setzen einer Barrikade, und das Rückgängig-Menü öffnet sich nur auf der freien Fläche um das Spielfeld, nicht in den Infokästen.
- **E-015** Zuerst hießen die Spielsteine teils Steine und die Sperren teils Mauern. Danach gelten Figur und Barrikade.
- **E-016** Zuerst lag das GitHub-Repository privat. Danach ist es öffentlich.
