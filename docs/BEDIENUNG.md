# Dienstplan bedienen

## Oberflächen und Symbole

Das Cockpit enthält Ansichten für Woche, Monat und Jahr. Die Kopfzeile öffnet Statistik/Zeitkonten, Datumauswahl, Jahresplaner, Schichtarten und Diagnose. Die Sprache richtet sich nach der Home-Assistant-Benutzersprache; Deutsch und Englisch sind implementiert.

## Schichtarten einrichten

Im Zahnrad-Fenster lassen sich eigene Schichtarten erstellen. Jede Art hat eine interne Kennung, einen Namen, ein Kürzel, eine Farbe, Suchbegriffe sowie optionale Standardzeiten. Standardmäßig gibt es Früh-, Mittag-, Nacht-, Ruhe- und Urlaubsschichten; ihre Uhrzeiten sind bei einer frischen Installation leer.

Ein fiktives Achtstundenmodell wäre Früh 06:00–14:00, Spät 14:00–22:00 und Nacht 22:00–06:00. Freie Tage erhalten keine Zeiten. Endet eine Schicht vor oder zur Startuhrzeit, wird ihr Ende als Folgetag behandelt. Eigene Zeiten sorgfältig entsprechend der tatsächlichen Arbeitsregelung setzen.

Suchbegriffe werden durch Kommas getrennt. Bei einem externen Kalender werden längere passende Begriffe bevorzugt; kurze Kürzel passen nur bei exaktem Titel. Farben und Kürzel sind frei konfigurierbar.

## Einzelnen Tag ändern

1. Den Tag öffnen und die Schichtart auswählen.
2. Entweder deren Standardzeiten übernehmen oder abweichende Zeiten für diesen Tag eintragen.
3. Optional eine Notiz und eine Zusatzbuchung mit Buchungsgrund, Dezimalstunden und Stundenkonto ergänzen.
4. **Tag speichern** übernimmt den Tag. Bei einem bereits gebuchten Tag wird eine geänderte Zusatzzeit mit dem vorhandenen Buchungsstand abgeglichen.
5. Die Bestätigungs-/Buchungsaktion speichert und bucht die aktuellen Tagesdaten gemeinsam. Bereits vorhandene Buchungen werden nachvollziehbar aktualisiert.

Ein Komma ist bei Zusatzstunden erlaubt: `0,25` bedeutet 15 Minuten, `0,5` 30 Minuten. Eine Zusatzbuchung ohne Kontozuordnung verändert kein Konto. Die bloße Länge der Schicht schreibt nicht automatisch Stunden gut: Dafür sind Buchungsregeln oder eine zugeordnete Zusatzbuchung erforderlich.

## Jahresplaner und Wiederholungen

Im Jahresplaner Jahr und Monat wählen, eine Schichtart auswählen und Tage belegen. Die Wiederholungsfunktion legt dieselbe Schicht alle X Tage an. Eine Serie endet spätestens am 31. Dezember ihres Startjahres. Das nächste Jahr muss ausdrücklich geplant werden; es gibt keine stillschweigende Jahresfortschreibung der Schichten.

Einzelne Tageskorrekturen überlagern die Serie. Das Ändern eines Tages ist deshalb nicht dasselbe wie das Ändern der gesamten Serie. Das Löschen eines Tages kann als gezielte Auslassung hinterlegt werden, sodass ein darunterliegender Serien-/Kalendereintrag nicht sofort wieder erscheint.

Die erweiterten Zyklusfunktionen unterstützen eine explizit gespeicherte Folge von Schichtkennungen und ein Startdatum. Alte gespeicherte Jahreszyklen bleiben lesbar. Nicht jeder Betrieb arbeitet zyklisch; für unregelmäßige Dienste den Monats-/Jahresplaner verwenden.

## Reihenfolge der Datenquellen

1. Lokale Tagesänderung oder explizite Auslassung.
2. Passende Wiederholungsserie desselben Jahres.
3. Expliziter Jahreszyklus beziehungsweise kompatibler Altplan.
4. Passender externer Kalendereintrag, sofern für das betreffende Jahr zugelassen.

Die Einstellung zur internen Jahresplanung kann externe Kalender als Quelle für diese Jahre bewusst ausblenden. Ein fehlender Eintrag bedeutet „nicht geplant“ und nicht automatisch „arbeitsfrei“.

## Optionaler externer Kalender

Im Zahnrad **Globale Kalendereinstellungen → Externen Schichtkalender verwenden** aktivieren und einen vorhandenen `calendar.*` auswählen. Die Auswahl gilt für das gesamte Profil. Die installierte Kalenderintegration liefert die Daten; ShiftDeck benötigt dafür keinen zusätzlichen Zugangsschlüssel.

„Kalenderzeiten bevorzugen“ übernimmt bei passenden Terminen deren Uhrzeiten. Andernfalls haben die Standardzeiten der erkannten Schichtart Vorrang, mit Terminzeiten als Rückfall. Die generierte ShiftDeck-Kalenderentität nicht wieder als eigene Quelle auswählen.

ShiftDeck liest den Kalender. Eine lokale Korrektur schreibt keinen Termin in Google Calendar oder eine andere Kalenderquelle zurück.

## Feiertage

Ein separater Feiertagskalender kann ausgewählt werden. Feiertage werden als Hinweise dargestellt. Sie ersetzen keine geplante Schicht und erzeugen von sich aus keine Zuschlags- oder Kontobuchung.

## Mehrere Ansichten und Profile

Cockpit, Kompaktkarte und Anzeigekarte mit derselben `profile`-Kennung zeigen denselben gespeicherten Plan. Für einen unabhängigen Dashboardplan eine andere Kennung verwenden. Zulässig sind Buchstaben, Ziffern, `_` und `-`, maximal 40 Zeichen.

Die nativen HA-Entitäten verwenden ausschließlich `default`; weitere Dashboardprofile erzeugen in dieser Version keinen eigenen Satz Entitäten. Profile sind keine getrennten Benutzerkonten oder Zugriffsschutzbereiche.
