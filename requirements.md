# Anforderungen: Tridor

Dieses Dokument sammelt alle bisher aufgetauchten Anforderungen an Tridor.
Maßgeblich ist der aktuelle Stand. Frühere Fassungen, die später ersetzt wurden, stehen in Abschnitt 16.

Begriffe folgen dem Glossar der Spielanleitung: Figur, Barrikade, Feld, Zug, Zielfeld, Partie, Partienliste, Startzeitstempel, Analyse, Stand, Fortschrittsbalken, Rangliste.

---

## 1. Ziel und Rahmen

- **R-001** Tridor ist ein lokales Browserspiel nach dem Vorbild von Quoridor für genau drei Personen.
- **R-002** Das Spielfeld ist ein gleichseitiges Dreieck. Jede Figur startet in einer Ecke und muss ein Zielfeld der gegenüberliegenden Seite erreichen.
- **R-003** Drei Personen spielen am selben Gerät nacheinander.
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
- **R-025** Von einem Feld gibt es höchstens drei Nachbarfelder, am Rand weniger, in einer Ecke genau eins.
- **R-026** Es gibt **3 N (N − 1) / 2** innere Kanten. Bei N = 9 sind das 108 innere Kanten.
- **R-027** Die äußeren Kanten sind geschlossen. Figuren bleiben immer auf dem Spielfeld.

---

## 4. Spieler, Start und Ziel

- **R-030** Jeder Spieler hat genau eine Figur in einer eigenen Farbe und **B** Barrikaden.
- **R-031** Die drei Farben sind Rot, Gelb und Blau.
- **R-032** Jedes Feld fasst nur eine Figur.
- **R-033** **1. Spieler**, **2. Spieler** und **3. Spieler** bezeichnen nur die Zugfolge. Der 1. Spieler ist derjenige, der zuerst am Zug ist.
- **R-034** Die Positionen sind links, rechts und oben. Blick auf das Dreieck mit Spitze nach oben:

  | Position | Startecke | Zielseite |
  |----------|-----------|-----------|
  | links | untere linke Ecke | rechte Seite |
  | rechts | untere rechte Ecke | linke Seite |
  | oben | obere Ecke | untere Seite |

- **R-035** Jeder Spieler startet auf dem eindeutigen kleinen Eckdreieck seiner Ecke. Dieses Feld hat genau einen Ausgang ins Innere.
- **R-036** Kein Startfeld ist ein Zielfeld des eigenen Spielers.
- **R-037** Ein **Zielfeld** ist ein Feld, das mit der eigenen Gegenseite eine ganze Kante teilt. Hinter dieser Kante liegt die Ziellinie.
- **R-038** An jeder Außenseite gibt es genau **N** Zielfelder. Ein Feld, das die Gegenseite nur mit einer Spitze berührt, ist kein Zielfeld. Davon gibt es je Seite **N − 1**.
- **R-039** Ein Spieler erreicht das Ziel, sobald seine Figur ein eigenes Zielfeld betritt, auch durch einen Sprung.
- **R-040** Die beiden Ecken der Gegenseite gehören zu den Zielfeldern:
  - Wer links startet, erreicht das Ziel auch auf der oberen Ecke und auf der unteren rechten Ecke.
  - Wer rechts startet, erreicht das Ziel auch auf der oberen Ecke und auf der unteren linken Ecke.
  - Wer oben startet, erreicht das Ziel auch auf beiden unteren Ecken.
- **R-041** Die obere Ecke ist Zielfeld für die Spieler links und rechts. Die untere linke Ecke ist Zielfeld für die Spieler rechts und oben. Die untere rechte Ecke ist Zielfeld für die Spieler links und oben.
- **R-042** Steht eine Figur noch auf ihrem Start, ist dieses Eckfeld für die anderen besetzt.

---

## 5. Spielzug

- **R-050** Die Partie beginnt mit dem 1. Spieler. Gespielt wird immer im Uhrzeigersinn. Die Richtung ist nicht änderbar.
- **R-051** Die Zugfolge ist 1. Spieler → 2. Spieler → 3. Spieler → 1. Spieler → …
- **R-052** Im Uhrzeigersinn folgen die Positionen so: links → oben → rechts → links.
- **R-053** In einem Zug führt der aktive Spieler genau eine Aktion aus: die Figur bewegen, einschließlich Sprung, oder eine Barrikade setzen.
- **R-054** Wer mindestens eine legale Aktion hat, muss eine davon ausführen. Aussetzen ist dann nicht erlaubt.
- **R-055** Ein Zug ist die Figur bewegen oder eine Barrikade setzen. Die Wahl, um den 2. Platz weiterzuspielen, ist eine Entscheidung, aber kein Zug.

### 5.1 Bewegen

- **R-060** Die Figur zieht auf ein benachbartes freies Feld.
- **R-061** Die gemeinsame Kante darf nicht durch eine Barrikade blockiert sein.
- **R-062** Ein Feld mit einer anderen Figur darf nicht einfach betreten werden.
- **R-063** Ein Zug über den äußeren Rand ist unmöglich.

### 5.2 Springen

- **R-070** Steht auf einem kantenbenachbarten Feld eine andere Figur, darf über sie gesprungen werden. Die springende Figur landet auf einem freien Nachbarfeld dieser Figur.
- **R-071** Berührt eine weitere Figur die zuerst berührte Figur direkt, erweitert auch diese zweite Figur den Zug. Die Landung darf dann zusätzlich auf einem freien Nachbarfeld der zweiten Figur liegen. Die zweite Figur muss die ziehende Figur selbst nicht berühren.
- **R-072** Zwischen eigener Figur und der ersten fremden Figur liegt keine Barrikade.
- **R-073** Zwischen der ersten und der zweiten fremden Figur liegt keine Barrikade, wenn der Sprung über die zweite Figur weitergeht.
- **R-074** Das Landefeld ist ein freies Nachbarfeld einer Figur, die auf diesem Weg erreicht wurde. Es ist nicht das Herkunftsfeld und liegt auf dem Spielfeld.
- **R-075** Zwischen der berührten Figur und dem Landefeld liegt keine Barrikade. Besetzte Felder sind keine Landefelder.
- **R-076** Der Spieler wählt eines der erlaubten freien Landefelder.
- **R-077** Ist kein solches Landefeld frei und unversperrt, ist der Sprung unmöglich. Steht die erreichte Figur in einer Ecke, gibt es kein Landefeld hinter ihr.
- **R-078** Ein Sprung zählt als der eine Bewegungszug. Mehrere Sprünge in einem Zug sind nicht erlaubt.
- **R-079** Ein Sprung auf ein eigenes Zielfeld erreicht das Ziel.

### 5.3 Barrikaden

- **R-080** Eine Barrikade hat Kantenlänge 1.
- **R-081** Sie darf nur auf eine noch freie innere Kante gesetzt werden. Auf äußeren Randkanten werden keine Barrikaden gesetzt.
- **R-082** Auf einer Kante liegt höchstens eine Barrikade.
- **R-083** Die Barrikade blockiert den Übergang zwischen den beiden angrenzenden Feldern.
- **R-084** Barrikaden dürfen neben Figuren liegen.
- **R-085** Nach dem Setzen ist die Barrikade verbraucht.
- **R-086** Sind alle eigenen Barrikaden verbraucht, kann der Spieler nur noch ziehen oder aussetzen.
- **R-087** Am Treffpunkt der Kanten bleibt ein Abstand. Dort lässt sich keine Barrikade setzen, damit nicht ein Pixel entscheidet, welche Kante getroffen wird.
- **R-088** Um den Mittelpunkt jedes Feldes bleibt ein Abstand. Dort lässt sich keine Barrikade setzen, damit nicht ein Pixel entscheidet, welche Kante getroffen wird.

### 5.4 Wegregel

- **R-090** Nach dem Setzen einer Barrikade muss für jeden der drei Spieler noch mindestens ein Weg von der aktuellen Position zu einem eigenen Zielfeld existieren.
- **R-091** Eine Barrikade, die einem Spieler alle Wege zu seinen Zielfeldern nimmt, ist verboten und wird abgelehnt.
- **R-092** Für diese Prüfung zählen nur Barrikaden und der Spielfeldrand als blockiert. Figuren werden ignoriert.
- **R-093** Die Wegprüfung verwendet dieselbe Zieldefinition wie der Sieg: nur Felder mit ganzer Kante zur Gegenseite.

### 5.5 Aussetzen

- **R-100** Hat der aktive Spieler keinen legalen Zug und keine legale Barrikade, setzt er aus. Danach ist der nächste Spieler an der Reihe.
- **R-101** Hat der aktive Spieler keine legale Aktion, erscheint ein Hinweis und der Zug geht weiter.

---

## 6. Spielende und Plätze

- **R-110** Die Partie endet zunächst, sobald ein Spieler ein eigenes Zielfeld betritt oder darauf springt. Dieser Spieler gewinnt.
- **R-111** Das Siegfenster nennt den Sieger mit seiner Farbe, zum Beispiel „Gelber Spieler gewinnt“.
- **R-112** Nach dem ersten Sieg kann im selben Siegfenster gewählt werden, um den 2. Platz weiterzuspielen. Diese Wahl erscheint nicht schon beim Spielbeginn.
- **R-113** Wird weitergespielt, belegt der Sieger den 1. Platz. Seine Figur bleibt auf dem Zielfeld stehen und ist nicht mehr am Zug.
- **R-114** Die beiden anderen spielen danach weiter. Der nächste Spieler auf einem eigenen Zielfeld belegt den 2. Platz. Der übrige Spieler belegt den 3. Platz. Danach endet die Partie.
- **R-115** Nach dem Spiel um den 2. Platz zeigt das Endfenster ein Siegerpodest mit den Farbkreisen der Spieler.
- **R-116** Nach **Brett ansehen** bleibt die Wahl zum 2. Platz in der Aktionskarte erreichbar. Ein Klick oder Tippen außerhalb des Sieg- oder Endfensters oder Escape wirkt wie **Brett ansehen**.
- **R-117** Ein Feld, das die Gegenseite nur mit der Spitze berührt, beendet die Partie nicht und vergibt keinen Platz.
- **R-118** Können nach dem 1. Platz die übrigen Spieler nicht mehr ziehen, endet die Partie. Der 2. Platz bleibt dann offen.
- **R-119** Nach dem Spielende bleibt der letzte Stand sichtbar und kann analysiert werden.

---

## 7. Einstellungen und Spielbeginn

- **R-120** Vor jeder Partie gibt es einen Einstellungsdialog.
- **R-121** Einstellbar sind **N**, **B**, Farbe und Position des 1. Spielers sowie die Farbe des 2. Spielers.
- **R-122** Standard ist **N = 9**, **B = 10**, 1. Spieler Blau und oben, 2. Spieler Gelb.
- **R-123** **B** ist einstellbar von **0 bis 100**. B = 0 ergibt ein reines Lauf- und Springspiel. Die Obergrenze hängt nicht von N ab.
- **R-124** Die Position des 2. Spielers ist die nächste Ecke im Uhrzeigersinn. Der 3. Spieler erhält die übrige Farbe und die übrige Position.
- **R-125** Im Einstellungsdialog hat jeder Spieler eine Zeile mit Farbe und Position. Wählbar sind Farbe und Position des 1. Spielers und die Farbe des 2. Spielers. Die übrigen Werte werden angezeigt.
- **R-126** Die Zahlenfelder für N und B haben eigene, größere Auf- und Ab-Tasten nebeneinander im Stil der Oberfläche.
- **R-127** Leere oder ungültige Werte für N und B werden abgelehnt.
- **R-128** **Neue Partie** öffnet den Einstellungsdialog erneut. Ist bereits eine Ansicht vorhanden, kann der Dialog mit Abbrechen, Escape oder einem Klick außerhalb geschlossen werden, ohne die aktuelle Ansicht zu verwerfen.

---

## 8. Bedienung

- **R-130** Ist ein Spieler am Zug, sind alle legalen Zugfelder mit einem kleinen Punkt markiert, also freie Nachbarfelder und erlaubte Sprunglandungen.
- **R-131** Antippen oder Anklicken eines solchen Feldes zieht oder springt. Ein Zugfeld lässt sich auch mit Tab wählen und mit Enter oder Leertaste auslösen.
- **R-132** Eine Barrikade lässt sich per Rechtsklick auf eine innere Kante setzen.
- **R-133** Eine Barrikade lässt sich auch nehmen und per Drag-and-drop auf eine innere Kante legen.
- **R-134** Eine Barrikade lässt sich antippen und danach auf eine innere Kante setzen.
- **R-135** Die eigenen Zielfelder jedes Spielers sind an der jeweiligen Außenseite erkennbar, getrennt von den markierten Zugfeldern.
- **R-136** Rechtsklick auf die freie Fläche um das Spielfeld öffnet **Letzten Zug rückgängig machen**.
- **R-137** Das Rückgängig-Menü erscheint weder auf dem Spielfeld noch in den Kästen Am Zug, Aktion, Spieler und Partien.
- **R-138** Nur der letzte Zug lässt sich zurücknehmen. Zwei Züge hintereinander lassen sich nicht zurücknehmen.
- **R-139** Rückgängig kürzt den Verlauf der laufenden Partie um diesen Zug und spielt mit der Historienspeicherung zusammen.
- **R-140** Rechtsklick auf eine innere Kante setzt weiter eine Barrikade und öffnet dort nicht das Rückgängig-Menü.
- **R-141** Mit Finger oder Stift ersetzt langes Drücken den Rechtsklick. Auf einer inneren Kante setzt es eine Barrikade, auf der freien Fläche um das Spielfeld öffnet es das Rückgängig-Menü. In Infokästen, Dialogen und der Analyse löst es keine Spielaktion aus.
- **R-142** Bei Touch-Bedienung steht **Letzten Zug rückgängig machen** auch im Kasten **Aktion**. Der Knopf ist deaktiviert, wenn keine Rücknahme möglich ist, und in der Analyse ausgeblendet. Knopf und Menü erlauben zusammen nur eine Rücknahme in Folge.
- **R-143** Beim Ziehen mit Finger oder Stift liegt der Zielpunkt 180 CSS-Pixel rechts der Berührung. Loslassen setzt die Barrikade nur auf die angezeigte zulässige Kante. Eine gestrichelte Vorschau kennzeichnet eine unzulässige Kante. Beim Antippen und mit der Maus gibt es keinen Versatz.
- **R-144** Eine Geste löst höchstens eine Aktion aus. Wegbewegen bricht das lange Drücken ab. Ein zweiter Finger, Scrollen, Drehen des Geräts oder Fokusverlust brechen eine laufende Geste ohne Zug ab.
- **R-145** Auf dem iPad zeigt **Aktion** eine greifbare Barrikade mit Restzahl, solange der Vorrat reicht. In Hoch- und Querformat sind beim Ziehen alle inneren Kanten ohne Scrollen erreichbar. Die Partienliste darf den Weg vom Vorrat zum Spielfeld nicht verlängern.
- **R-146** Die Eingabeart bestimmt die Bedienung, nicht die Fensterbreite. Maus und Tastatur behalten ihre bisherige Funktion.

---

## 9. Darstellung

- **R-150** Das Spielfeld füllt das Browserfenster ohne feste Pixel-Obergrenze. Der Abstand zum Rand des Spielfeldbereichs bleibt klein.
- **R-151** Kleine Dreiecke sind als Felder erkennbar.
- **R-152** Normale Felder haben denselben Farbton, ohne Wechsel zwischen Nachbarfeldern.
- **R-153** Das Raster ist kontrastarm, damit die Barrikaden stärker hervortreten.
- **R-154** Barrikaden liegen sichtbar auf der gesperrten Kante und tragen die abgeschwächte Farbe des Spielers, der sie gesetzt hat.
- **R-155** Die drei Figuren stehen mittig auf ihrem Feld und haben keinen schwarzen Rand.
- **R-156** Die Figur des Spielers, der am Zug ist, pulsiert um ihren normalen Radius.
- **R-157** Zielseiten sind farblich den Spielern zugeordnet. Die Zielränder decken die Feldbegrenzungslinie genau ab und überlappen sie nicht unsauber.
- **R-158** Zielfelder tragen die Farbe des Spielers, dessen Ziel sie sind.
- **R-159** Ein Eckfeld, das zwei Spielern als Zielfeld dient, zeigt beide Zielfarben.
- **R-160** Im breiten Mauslayout stehen Am Zug und Aktion links oben im Spielfeldbereich, Spieler rechts oben. Bei Touch-Bedienung stehen Am Zug und Aktion neben oder unmittelbar über dem Spielfeld.
- **R-161** Die Infokästen Am Zug, Aktion und Spieler haben dieselbe eigene Farbe und keinen gemeinsamen Extra-Rahmen.
- **R-162** Die Oberfläche hat keine Schatten, Verläufe und andere 3D-Effekte.
- **R-163** Aktueller Spieler und verbleibende Barrikaden sind sichtbar.
- **R-164** Im Kasten **Am Zug** steht, der wievielte Zug der aktuelle gerade ist. Gezählt werden nur Züge, nicht das Aussetzen und nicht die Wahl zum 2. Platz.
- **R-165** Ist die Partie beendet und wurde der 2. Platz ausgespielt, zeigt der Kasten **Am Zug** die volle Rangliste mit 1., 2. und 3. Platz.
- **R-166** Scrollbalken folgen der Oberfläche: schmal, ohne Pfeiltasten, in den Farben der Kästen.
- **R-167** Die Knöpfe **Anleitung** und **Neue Partie** oben rechts haben dieselbe Fläche und denselben Rand wie die Infokästen.
- **R-168** Die Oberfläche verwendet zwei Schriften: eine Serifenschrift für Marke, Dialogtitel, Am Zug und Podestzahlen, eine serifenlose Schrift für die übrige Bedienung. Fließtext, Knöpfe, Formulare und Kastenüberschriften teilen dieselbe Grundgröße.
- **R-169** Neben dem Namen **Tridor** steht dasselbe Icon wie im Browser-Tab: goldenes Dreieck mit den drei Figurenfarben.
- **R-174** Unter dem Namen **Tridor** steht **Quoridor 4 3**.
- **R-175** Rechts neben Marke und Untertitel stehen Datum und Uhrzeit der geladenen Fassung. Die Zeit steht in der Seite selbst und ist deshalb in jedem Browser und an jedem Ort gleich, auch lokal und bei direkt geöffneter `index.html`. Daran lässt sich erkennen, ob die letzte Version geladen ist.

---

## 10. Spielanleitung

- **R-170** Die Spielanleitung ist über den Knopf **Anleitung** abrufbar, auch vor der Partie, während des Spiels und nach dem Sieg.
- **R-171** Die Anleitung beginnt mit einem Glossar.
- **R-172** Danach erklärt sie Ziel, Ziehen, Springen, Barrikaden, Wegregel, Aussetzen und Bedienung.
- **R-173** Anleitung und Glossar verwenden durchgängig den Begriff Figur.

---

## 11. Partien, Speichern und Analyse

- **R-180** Eine Partie ist Startstand plus Verlauf der Entscheidungen. Eine gespeicherte Partie ist unveränderlich.
- **R-181** Nach jeder Entscheidung wird der Verlauf gespeichert.
- **R-182** Endet die Spielsitzung, wird der Verlauf gespeichert, sofern mindestens eine Entscheidung gespielt wurde. Das gilt bei Spielende, beim Verlassen und beim erneuten Öffnen nach einer Unterbrechung.
- **R-183** Wird das Browserfenster während einer Partie geschlossen, liegt diese Partie nach dem nächsten Öffnen in der Liste und ist bis zum letzten Stand analysierbar.
- **R-184** Im Mauslayout steht die Liste **Partien** unter **Spieler**, bei Touch-Bedienung unter dem Spielfeld. Antippen oder Anklicken lädt die Partie in die Analyse.
- **R-185** Laden öffnet die gespeicherte Partie in der Analyse am letzten Stand. Eine geladene Partie wird nicht fortgesetzt; aus einem Stand entsteht eine neue Partie.
- **R-186** In der Analyse kann der Stand vor, zurück und direkt gewechselt werden. Vor und Zurück gibt es nur in der Analyse.
- **R-187** Die Analyse zeigt den Stand mit einem Fortschrittsbalken und Symboltasten für Anfang, Zurück, Vor und Ende. Ein Klick oder Ziehen auf dem Fortschrittsbalken wählt den Stand direkt.
- **R-188** Aus jedem Analysestand beginnt **Neue Partie mit diesem Stand** eine neue laufende Partie.
- **R-189** Die Partienliste nennt den Startzeitstempel, N, die Zahl der Züge und einen kurzen Status.
- **R-190** Der Status steht kurz als **...**, **1.** oder **1.2.3.** Unvollendet wird an dieser Stelle durch **...** abgekürzt.
- **R-191** Löschen einer gespeicherten Partie ist ein Symbolbutton.
- **R-192** In der Partienliste heißen die Spielaktionen Züge, nicht Entscheidungen.
- **R-193** In der Zeile **Partien** stehen rechts die Symbolbuttons **Exportieren** und **Importieren** für die Partienliste.
- **R-194** Exportieren speichert die Partienliste als Datei. Importieren übernimmt Partien aus einer Datei in die vorhandene Liste.
- **R-195** Beim Importieren werden Partien mit demselben Startzeitstempel ausgelassen. Die übrigen werden dazugenommen.
- **R-196** Jede Entscheidung im Verlauf trägt den Zeitpunkt, zu dem sie gemacht wurde.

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

## 15. Abnahme der ersten Version

Die erste spielbare Version enthält:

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
- Spiel um den 2. Platz und Siegerpodest
- Neustart einer Partie
- Abrufbare Spielanleitung mit Glossar
- Speichern, Laden und Analyse von Partien sowie **Neue Partie mit diesem Stand**
- Rückgängigmachen des letzten Zugs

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
