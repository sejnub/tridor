# Changelog

## 2026-12-27

### Hinzugefügt

- Rechts neben Marke und Untertitel stehen Datum und Uhrzeit des letzten Commits.
- iPad-Bedienung mit Finger oder Stift: Langes Drücken ersetzt den Rechtsklick auf einer inneren Kante oder auf der freien Fläche um das Spielfeld. **Letzten Zug rückgängig machen** steht auch in **Aktion**.
- Beim Ziehen liegt der Zielpunkt für die Barrikade 90 Pixel rechts vom Finger oder der Stiftspitze. Loslassen setzt die Barrikade auf die markierte Kante. Eine gestrichelte Vorschau kennzeichnet eine unzulässige Kante. Mit der Maus bleibt das Ziel direkt am Zeiger.
- Touch-Layout für Hoch- und Querformat mit größeren Bedienelementen, einer Barrikade mit Restzahl und der Partienliste unter dem Spielfeld.
- Jede Entscheidung im Verlauf trägt den Zeitpunkt, zu dem sie gemacht wurde.
- Unter **Partien** lassen sich Partienlisten exportieren und importieren. Beim Import werden Partien mit demselben Startzeitstempel ausgelassen, die übrigen dazugenommen.
- Ist die Partie beendet und wurde der 2. Platz ausgespielt, zeigt der Kasten **Am Zug** die volle Rangliste.
- In der Analyse wählt ein Klick oder Ziehen auf dem Fortschrittsbalken den Stand direkt.
- Partien speichern, laden und analysieren. Unter Spieler steht die Liste **Partien**.
- Im Kasten **Am Zug** steht, der wievielte Zug der aktuelle gerade ist.
- Nach jeder Entscheidung wird der Verlauf gespeichert. Endet die Sitzung, liegt die Partie unverändert in der Liste.
- In der Analyse kann der Stand vor und zurück gewechselt werden. **Neue Partie mit diesem Stand** beginnt eine neue Partie.
- Eine unterbrochene Partie liegt nach dem nächsten Öffnen in der Liste und ist bis zum letzten Stand analysierbar.
- Nach **Brett ansehen** bleibt die Wahl zum 2. Platz in der Aktionskarte erreichbar.
- Die Analyse zeigt den Stand mit einem Fortschrittsbalken und Symboltasten für Anfang, Zurück, Vor und Ende.
- Die Partienliste nennt Datum und Uhrzeit, N, die Zahl der Züge und den Status. Löschen ist ein Symbolbutton. Der Status steht kurz als ..., 1. oder 1.2.3.
- Plan für Tridor: Quoridor für drei Personen auf einem gleichseitigen Dreieck der Kantenlänge N.
- Spielbare Browser-Version mit HTML, CSS und JavaScript, ohne Framework.
- Einstellungsdialog für N (3–12), B (0–20), Farbe und Position.
- Dreiecksgitter, drei Figuren, Zielseiten, Züge, Sprünge, Barrikaden, Wegprüfung, Aussetzen und Sieg.
- Abrufbare deutsche Spielanleitung mit Glossar.
- Barrikaden in der abgeschwächten Farbe des Spielers, der sie gesetzt hat.
- Zugfelder mit kleinem Punkt; Barrikaden per Rechtsklick, Drag-and-drop oder Antippen und Klick auf eine innere Kante.
- Nach dem ersten Sieg kann im Siegfenster gewählt werden, dass die beiden anderen Spieler um den 2. Platz weiterspielen.
- Nach dem Spiel um den 2. Platz zeigt das Endfenster ein Siegerpodest mit den Farbkreisen der Spieler.
- Anforderungen in `requirements.md`.
- Favicon mit dem goldenen Dreieck und den drei Figurenfarben.
- Das Spiel ist über GitHub Pages unter https://sejnub.github.io/tridor/ erreichbar.
- Das GitHub-Repository ist öffentlich.

### Geändert

- Die Zeit neben der Marke steht in der Seite selbst. Dieselbe Fassung zeigt deshalb in jedem Browser und an jedem Ort dieselbe Zeit, auch lokal und bei direkt geöffneter `index.html`.
- Die Zeit neben der Marke gilt auch lokal. Über einen Server ist es die Änderungszeit der jüngsten Spieldatei, bei direkt geöffneter `index.html` die Änderungszeit dieser Datei.
- Beim Ziehen liegt die Barrikadenvorschau 180 Pixel rechts vom Finger oder der Stiftspitze statt 90 Pixel rechts.
- Um den Mittelpunkt der Felder bleibt ein Abstand. Dort lässt sich keine Barrikade setzen, damit nicht ein Pixel entscheidet, welche Kante getroffen wird.
- Escape schließt das Fenster **Partie beendet** und wirkt wie **Brett ansehen**.
- Ein Klick oder Tippen außerhalb des Fensters **Neue Partie** wirkt wie **Abbrechen**.
- Ein Klick oder Tippen außerhalb des Fensters **Partie beendet** wirkt wie **Brett ansehen**.
- Die Auf- und Ab-Tasten der Zahlenfelder im Einstellungsdialog stehen nebeneinander und sind größer.
- Beim Ziehen liegt die Barrikadenvorschau 90 Pixel rechts vom Finger oder der Stiftspitze statt 45 Pixel rechts und 45 Pixel darunter.
- Beim Ziehen liegt die Barrikadenvorschau 45 Pixel rechts und 45 Pixel unterhalb des Fingers oder der Stiftspitze statt 64 Pixel oberhalb. Der zusätzliche Platz unter dem Spielfeld entfällt.
- Der Untertitel von **Tridor** lautet jetzt **Quoridor 4 3** statt „Quoridor für drei, auf dem Dreieck“.
- Ein zweiter Finger, Scrollen oder Drehen des iPads bricht eine laufende Geste ab, ohne einen Zug auszulösen.
- Bei Touch-Bedienung öffnet sich die Bildschirmtastatur erst beim Antippen eines Zahlenfelds, nicht beim Öffnen von **Neue Partie** oder beim Benutzen der Auf- und Ab-Tasten.
- Beim Einpassen des Spielfelds und des Rückgängig-Menüs misst das Spiel die Infokästen nur einmal pro Platzsuche.
- Neben dem Namen **Tridor** steht dasselbe Icon wie im Browser-Tab.
- Das Spielfeld sitzt näher am Rand des Spielfeldbereichs.
- Schriften sind einheitlich: Serife für Marke, Dialogtitel, Am Zug und Podest, serifenlos für die übrige Bedienung, mit gemeinsamer Grundgröße.
- Die Knöpfe **Anleitung** und **Neue Partie** oben rechts haben dieselbe Fläche und denselben Rand wie die Infokästen.
- Scrollbalken folgen der Oberfläche: schmal, ohne Pfeiltasten, in den Farben der Kästen.
- **Exportieren** und **Importieren** sind Symbolbuttons in der Zeile **Partien**, rechtsbündig.
- Die Partienliste nennt den Startzeitstempel und bleibt danach sortiert.
- Partien, deren Entscheidungen keinen Zeitpunkt tragen, werden beim Öffnen aus der Liste entfernt.
- Das Spielfeld füllt das Browserfenster ohne feste Pixel-Obergrenze.
- Normale Felder haben denselben Farbton, ohne Wechsel zwischen Nachbarfeldern.
- Figuren ohne schwarzen Rand; Zielränder decken die Feldbegrenzungslinie ab.
- „Am Zug“ und „Aktion“ stehen links oben im Spielfeldbereich, „Spieler“ rechts oben.
- Die drei Infokästen haben dieselbe eigene Farbe und keinen gemeinsamen Extra-Rahmen.
- Oberfläche ohne Schatten, Verläufe und andere 3D-Effekte.
- Eckfelder haben dieselbe Farbe wie die gegenüberliegenden Randfelder.
- Springen: eine zweite direkt anliegende Figur erweitert die Landung auf deren freie Nachbarfelder.
- Die Zahlenfelder im Einstellungsdialog haben eigene Auf- und Ab-Tasten im Stil der Oberfläche.
- Der 1. Spieler ist derjenige, der zuerst zieht. Farbe und Position werden vor der Partie gewählt. Gespielt wird immer im Uhrzeigersinn.
- Standard ist 1. Spieler Blau und oben, 2. Spieler Gelb.
- Anleitung und Glossar verwenden durchgängig den Begriff Figur.
- Die Figur des Spielers, der am Zug ist, pulsiert um ihren normalen Radius.
- Die Obergrenze für B ist 100.
- Im Einstellungsdialog hat jeder Spieler eine Zeile mit Farbe und Position. Wählbar sind Farbe und Position des 1. Spielers und die Farbe des 2. Spielers.
- Das Spiel heißt Tridor.
- Das Siegfenster nennt den Sieger mit seiner Farbe.
- Eckfelder, die zwei Spielern als Zielfeld dienen, zeigen beide Zielfarben.
- Barrikaden lassen sich nur mit Abstand zu den Treffpunkten der Kanten setzen.
- Rechtsklick auf die freie Fläche um das Spielfeld öffnet **Letzten Zug rückgängig machen**. Nur der letzte Zug lässt sich zurücknehmen.
- Das Dreieck im Favicon ist größer und lässt weniger Rand.
- Das Menü **Letzten Zug rückgängig machen** bleibt einzeilig und wird vollständig im Fenster platziert.
- Das Apple-Touch-Icon hat wieder einen deckenden Hintergrund.
- Eine gelöschte Partie bleibt nach dem nächsten Öffnen gelöscht, auch wenn sie zuvor in der Analyse offen war.
- Das Glossar nennt den Bereich von N und von B und beschreibt Aussetzen als automatisches Weitergeben.
- Die festen Werte im Einstellungsdialog haben denselben Rahmen wie die anderen Felder.
- Das Rückgängig-Menü sucht bei Bedarf einen freien Platz im Fenster und bleibt weg, wenn keiner passt.
- Gespeicherte Stände werden strenger geprüft, unter anderem auf doppelte Figuren, Barrikaden, Plätze, Zugfolge und letzte Aktion.
- Nach dem Zurücknehmen zeigt **Am Zug** wieder den aktuellen Stand, auch wenn zuvor jemand ausgesetzt hat.
- Ungültige gespeicherte Sitzungen werden beim Öffnen verworfen.
