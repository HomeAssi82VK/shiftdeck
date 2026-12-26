# Prüfbericht – ShiftDeck 1.4.0

Stand: 26. Dezember 2026. Ziel: vollständige öffentliche GitHub-Ausgabe mit neutralem Auslieferungszustand und ohne die frühere Homescreen-Ausgabe.

## Ergebnis

| Prüfung | Ergebnis |
| --- | --- |
| Öffentliche Repository-/HACS-Struktur | Bestanden: genau eine Integration unter `custom_components/shiftdeck/` |
| JSON, YAML und doppelte YAML-Schlüssel | Bestanden |
| Python-Syntax | Bestanden |
| JavaScript-Syntax einschließlich Offline-Demo | Bestanden |
| Relative Dokumentations-/Beispiellinks | Bestanden |
| Versionsabgleich Manifest/Frontend/Installationsbeispiele | Bestanden: 1.4.0 |
| Registrierung der drei Dashboardkarten | Bestanden |
| Leeres produktives Startprofil | Bestanden: keine Pläne, Konten, Buchungen oder Kalenderquelle voreingestellt |
| Entfernte Komponenten | Kein KWGT-Modul, kein Bildexport-Modul, keine dazugehörigen Setup-Aufrufe oder Bedienflächen im Laufzeitcode |
| Browser-History | Keine globale Navigationserweiterung mehr; Frontendtest bestätigt unveränderte History-Funktionen |
| Gezielte Prüfung auf private Adressen/Identifikatoren | Keine Treffer in den geprüften Textdateien; öffentliche Repository-/Maintainerkennung ist beabsichtigte Projektmetadaten |
| Archivstruktur | Integrations-ZIP und vollständiges Repository getrennt aufbaubar; keine Cache-/Profildateien vorgesehen |

## Ausgeführte Regressionen

Acht Python-Skripte und zwei Node-Frontend-Suiten wurden lokal erfolgreich ausgeführt. Umgebung: Python 3.12.16, Node.js 24.24.0. Die Workflows verwenden Python 3.12 und Node.js 22.

Geprüft wurden exakte Dezimalberechnung, beide Kontogrenzmodi, Jahresüberträge, Jahresansprüche, bezahlte Mehrarbeit, mutierungsfreie Prognose, einmalige Zusatzbuchung, Korrektur/Entfernung, Wiederholung ohne doppelte Gutschrift, Speicherfehler mit Rücknahme, parallele Änderungen, Runtime-Nachaktualisierung und leeres Integrations-Setup.

Die Frontend-/Backend-Suite ruft echte Kartenmethoden und echte Python-WebSocket-Handler auf. Infrastruktur ist gestubbt. Ein weiterer Frontendtest rendert alle drei Karten mit leerem Profil und prüft das Schichtartenfenster sowie Monat/Jahr.

Die Kontowerte in den Rechenregressionen sind synthetische Fixtures. Frühere persönliche Zahlen und ein direkt personalisierter UI-Hinweis wurden neutralisiert.

## Umfang der Quelländerungen

Zehn vorhandene Module der Finanz-, Planungs-, Laufzeit- und Entity-Logik wurden bytegleich übernommen: `autobook.py`, `binary_sensor.py`, `calendar.py`, `const.py`, `finance.py`, `forecast.py`, `posting.py`, `runtime.py`, `schedule.py`, `sensor.py`.

Im Integrationseinstieg wurden ausschließlich Import und Aufruf des entfernten Setup-Moduls gestrichen. Die Frontendänderungen entfernen die frühere Einrichtung, zugehörige Aktionen und spezielle Navigation; zusätzlich wurden die Version und persönliche beziehungsweise veraltete Hilfetexte angepasst. Manifest und Repositorystruktur wurden für die öffentliche Ausgabe vorbereitet.

Alte Schriftdateien und Beispielbilder wurden nicht übernommen. Die neue Produktgrafik ist als schematische Illustration gekennzeichnet; die Offline-Demo verwendet einen fest erzeugten, fiktiven Datenstand und keine HA-Verbindung.

## Ausstehende Live-Prüfungen

- Installation auf einer laufenden Home-Assistant-Instanz und Kontrolle der tatsächlichen Entity-IDs.
- Browserdarstellung, responsive Ansichten und echtes Touch-Verhalten auf den Zielgeräten.
- Erste Ausführung der GitHub Actions nach Anlage/Upload des Repositorys.
- HACS-Livevalidierung der Repository-Metadaten und Erreichbarkeit.
- Vollständige Hassfest-/HA-Versionsmatrix.

Die lokale Testsuite ersetzt diese Prüfungen nicht. Das Repository wurde im Rahmen der Paketvorbereitung nicht angelegt, hochgeladen oder veröffentlicht.
