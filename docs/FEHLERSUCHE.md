# Fehlersuche

## „Custom element doesn't exist: shiftdeck-card“

1. Prüfen, ob `/config/custom_components/shiftdeck/manifest.json` und `shiftdeck-card.js` vorhanden sind.
2. Sicherstellen, dass `shiftdeck:` in `configuration.yaml` steht und HA danach neu gestartet wurde.
3. Im angemeldeten Browser `/shiftdeck/shiftdeck-card.js?v=1.4.2` auf derselben HA-Adresse aufrufen. Erwartet wird JavaScript, keine HTML-Challenge und kein 404.
4. Ressourcentyp **JavaScript-Modul** prüfen und eine doppelte alte `/local/`-Ressource entfernen.
5. Browser/Companion-Ansicht neu laden. Bei Reverse Proxy zusätzlich lokal im Heimnetz testen.

## Cockpit sichtbar, Speichern nicht möglich

- Die Karte allein ersetzt die Python-Integration nicht. Installation plus `shiftdeck:` und Neustart sind erforderlich.
- Schreibaktionen verlangen HA-Administratorrechte.
- Ein Speicherkonflikt bedeutet, dass sich derselbe Datenstand parallel geändert hat. Neu laden und die Änderung gezielt erneut durchführen. Die Schutzprüfung nicht durch Dateimanipulation umgehen.
- HA-Logs und das Diagnosefenster auf Speicherfehler prüfen.

## Kalender bleibt leer

- Externen Kalender in den globalen Kalendereinstellungen ausdrücklich aktivieren und den richtigen `calendar.*` auswählen.
- In der Kalenderintegration prüfen, ob sie für den gewünschten Zeitraum Termine liefert.
- Die Suchbegriffe der Schichtarten mit Termintiteln vergleichen.
- Standardzeiten beziehungsweise „Kalenderzeiten bevorzugen“ prüfen.
- Interne Jahresplanung und lokale Tagesänderungen können die Kalenderquelle absichtlich überlagern.
- Feiertage sind eine separate Kennzeichnung; sie erzeugen keine Dienste.

## Keine Kontoänderung nach dem Eintragen einer Schicht

Eine Planung ist nicht automatisch eine Buchung. Konto, Schichtregel und Bestätigung prüfen. Alternativ die Automatik mit richtigem Startdatum aktivieren. Für Zusatzzeit ist ein Stundenkonto zuzuordnen. Eine Tagesschicht erzeugt ohne passende Regel keinen Stundenbetrag.

## Ist-Stand und Prognose unterscheiden sich

Das ist bei künftigen Gutschriften oder Abwesenheiten normal. Die Prognose enthält zukünftige Planwirkungen, der Ist-Stand nur bereits gebuchte Einträge. Restkontingente in Übersichtskarten können bereits künftige Abbuchungen berücksichtigen.

## Andere Karten zeigen kurz den alten Stand

Karten im selben Browser reagieren auf Profiländerungsereignisse. Andere Geräte verwenden zusätzlich ihre Abrufintervalle. Prüfen, ob beide Karten dieselbe `profile`-Kennung benutzen. Bei laufendem Abruf kann eine weitere Aktualisierung folgen.

## Diagnose weitergeben

Die Diagnose kann Kontonamen, Buchungsgründe, Schichtzeiten und Fehlermeldungen enthalten. Vor einer öffentlichen Fehlermeldung solche Angaben sowie Adressen und Zugangsdaten entfernen. Ein kleines fiktives Beispiel mit erwarteter und tatsächlicher Berechnung ist meist hilfreicher als eine komplette private Profildatei.

## Rückweg

Den gesicherten Integrationsordner und die bisherige Ressource wiederherstellen, HA neu starten und den gesicherten Datenstand kontrollieren. `/config/.storage/shiftdeck.profiles` nicht als allgemeine Reparaturmaßnahme löschen.
