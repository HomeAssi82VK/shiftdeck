# Zeitkonten, Jahresansprüche und Buchungen

## Grundprinzip

Ein Profil enthält Konten, Regeln, einzelne Buchungen und Tagesbestätigungen. Neue Installationen beginnen ohne Konten und Buchungen. Kontostände werden aus Anfangswerten und aktiven Buchungen berechnet. Stornierte Einträge bleiben in der Historie nachvollziehbar, zählen aber nicht zum aktuellen Stand.

Die numerische Berechnung verwendet Dezimalwerte. Konten können Stunden (`h`), Tage (`d`) oder Schichten (`shift`) zählen. Einstellungen und Beispiele sind frei konfigurierbar und bilden keine tarifliche oder arbeitsrechtliche Vorgabe.

## Normales Stundenkonto

In der Statistik ein Konto wie „Arbeitszeitkonto“ anlegen. Für das erste verwendete Jahr einen Anfangswert setzen. Ohne neue ausdrückliche Jahresvorgabe werden normale Kontostände über Jahresgrenzen weitergeführt; eine Jahresansicht darf ein laufendes Zeitkonto nicht still auf null setzen.

Eine Obergrenze ist optional. Bei einem konfigurierten Überlauf können Beträge auf ein anderes Konto umgeleitet beziehungsweise als bezahlte Mehrarbeit ausgewiesen werden. Teilweiser und vollständiger Überlauf unterscheiden sich: Entweder läuft nur der Anteil oberhalb der Grenze über oder die gesamte betreffende Gutschrift. Keine Überlaufketten konfigurieren.

Ein Anzeigeteiler ändert die Darstellung, nicht den ursprünglichen Buchungswert. Beispiel: Ein Teiler von `8` kann Stunden in rechnerische Achtstundenschichten umrechnen.

## Regeln je Schichtart

Nach dem Anlegen der Konten im Zahnrad die Buchungswirkung einer Schichtart festlegen:

- Keine Buchung.
- Gutschrift auf ein Stundenkonto.
- Abzug von einem Stundenkonto.
- Direkt als bezahlte Mehrarbeit zählen, ohne dieselben Stunden noch einmal als normale Kontogutschrift zu erfassen.
- Zusätzlich Verbrauch eines Jahresanspruchs, beispielsweise ein Urlaubstag.

Eine Achtstundenschicht ist keine automatische Achtstundengutschrift. Nur die ausdrücklich eingerichtete Regel bestimmt die Kontenwirkung.

## Zusatzstunden

Im Tageseditor Zusatzbuchung einschalten, einen Grund, einen signierten Dezimalwert und ein Stundenkonto wählen. `0,25` entspricht 15 Minuten. Positive und negative Korrekturen sind möglich.

Bei noch ungebuchten Tagen plant „Tag speichern“ die Änderung. Bei bereits bestätigten Tagen synchronisiert ein erneutes Speichern die Zusatzzeit. Die ausdrückliche Buchungsaktualisierung gleicht die gesamte Tagesbuchung ab. Erneutes Speichern desselben Standes darf keine doppelte Gutschrift erzeugen.

## Jahresansprüche

Für Urlaub oder andere Kontingente ein Konto als Jahresanspruch einrichten. Pro Kalenderjahr werden Anspruch, Vorjahresrest und Korrektur getrennt erfasst. Verbrauch erfolgt über passende Schichtregeln oder manuelle Buchungen.

Vereinfacht: **verfügbar = Anspruch + Vorjahresrest + Korrektur − gebuchter Verbrauch**.

Die Kompakt-/Anzeigekarte zieht zusätzlich bereits geplante künftige Abbuchungen ab, um den Rest bis zum Jahresende darzustellen. Dieser Planungsrest kann deshalb von einem reinen Ist-Kontostand abweichen.

„Automatische Restübernahme“ ist eine ausdrückliche Option. Die Vorjahresübernahme berücksichtigt die Jahresendprognose. Eine manuelle Übertragsvorgabe hat Vorrang, bis diese manuelle Vorgabe wieder ausgeschaltet wird.

## Automatische Buchung

Die Automatik ist anfangs ausgeschaltet. Beim Aktivieren ein Startdatum setzen, das zum übernommenen Anfangskontostand passt. Sonst könnten bereits im Anfangswert enthaltene Tage erneut berücksichtigt werden.

Die Hintergrundberechnung läuft ungefähr alle zwei Minuten. Sie verarbeitet abgeschlossene Schichten und freie Ganztage, soweit passende Regeln existieren. Der rückwirkende Abgleich ist auf ein begrenztes Fenster von 62 Tagen ausgelegt. Ältere Sachverhalte gezielt manuell prüfen/buchen. Manuell bestätigte Tage werden nicht einfach durch Automatik ersetzt.

Für externe Kalender muss zunächst ein erfolgreicher Abruf vorliegen. Die Integration korrigiert geänderte automatische Buchungen nachvollziehbar und verhindert doppelte Verarbeitung desselben Standes.

## Prognose und tatsächlicher Stand

Die Jahresprognose berechnet zukünftige Auswirkungen gespeicherter Schichten, Serien, Kalenderdaten und Regeln. Sie schreibt selbst keine Kontobuchungen. Ist-Stand und erwarteter Stand zum 31. Dezember sind unterschiedliche Werte.

Fehlt der vollständige externe Jahreskalender, kann die Prognose unvollständig sein. Planänderungen, manuelle Korrekturen und veränderte Regeln können sie ändern. Für reale Abrechnungen sind die maßgeblichen betrieblichen Aufzeichnungen entscheidend.
