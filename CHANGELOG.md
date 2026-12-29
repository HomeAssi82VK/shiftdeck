# Änderungen

## 1.4.2 – 2026-12-29

Korrekturen aus dem HACS-Review.

- Runtime-Profilereignis mit `@callback` markiert, damit HA den Listener im Ereignisloop ausführt und native Entitäten nach dem Speichern sofort aktualisiert werden.
- Der erzeugte Dienstplankalender berücksichtigt `calendar_enabled`; eine gespeicherte, aber deaktivierte Quelle wird nicht mehr abgerufen.
- Regressionen mit echtem Executor und strikter Thread-Grenze ergänzt; beide ursprünglichen Fehler werden dadurch erkannt.
- Separaten CI-Test mit echtem Home Assistant Core 2026.12.3, Ereignisbus und Service-Registry ergänzt.
- Keine Änderung am Kontenmodell oder der Buchungs-/Prognoseberechnung; keine Profilmigration.

## 1.4.1 – 2026-12-26

Vorbereitung der Einreichung in den öffentlichen HACS-Katalog.

- Hassfest-Workflow ergänzt; HACS-Prüfung und Regressionstests bleiben aktiv.
- Release-Prüfung vergleicht die Frontendversion mit der Manifestversion, statt eine feste Versionsnummer zu verlangen.
- Englische Haupt-README, deutsche README und Projekt-Unterstützungslink enthalten.
- Versionsangaben und Ressourcenbeispiele auf 1.4.1 aktualisiert.
- Keine Änderung an Planung, Profilspeicherung oder Buchungs-/Berechnungslogik.

## 1.4.0 – 2026-12-26

Öffentliche, datenneutrale Gesamtausgabe auf Basis der bestehenden 1.3.x-Planungs- und Buchungsfunktionen.

### Entfernt

- Homescreen-/KWGT-Bildausgabe, Preset-Export und separate Bildfreigaben.
- Zugehörige HTTP-/WebSocket-Endpunkte und Widget-Bedienflächen.
- Globale Browser-History-Eingriffe und fest verdrahtete Swipe-Ziele.
- Persönliche Dashboarddateien, Handy-Anleitungen und alte Beispielbilder.
- Durch den Bildexport benötigte Schriftdateien und Pillow-Nutzung.

### Ergänzt

- Repositorystruktur mit `custom_components/shiftdeck` direkt im Stammverzeichnis.
- Vollständige deutsche Dokumentation und eigenständige YAML-Beispiele.
- Öffentliche Projektmetadaten, Markenassets und MIT-Lizenz.
- Wiederholbare lokale Tests, Release-Prüfung, HACS-Workflow und Build-Workflow.
- Dokumentierter Update-/Sicherungsweg und klar beschriebene Berechtigungs-/Profilgrenzen.

### Übernommen

- Atomare Tages-/Zusatzbuchung, Revisionsschutz und nachvollziehbare Stornos.
- Kontogrenzen, direkte bezahlte Mehrarbeit, Jahresansprüche und Jahresendprognose.
- Hintergrundberechnung und Aktualisierung vorhandener Dashboardkarten.
- Alle drei Dashboardkarten einschließlich ihrer visuellen Editoren.

Es ist keine Migration oder Zurücksetzung produktiver Profildaten vorgesehen. Die frühere Homescreen-Funktion wird von dieser Veröffentlichung nicht mehr bereitgestellt.
