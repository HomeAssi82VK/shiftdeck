# ShiftDeck 1.4.0

Vollständige öffentliche Ausgabe mit lokaler Schichtplanung, Zeitkonten und Dashboardkarten.

## Enthalten

- Wochen-, Monats- und Jahresansicht mit Schichtarten, Tagesänderungen und jahresgebundenen Wiederholungen.
- Arbeitszeitkonten, Jahresansprüche, Zusatzstunden, bezahlte Mehrarbeit und Jahresendprognose.
- Optionale automatische Buchung abgeschlossener Dienste.
- Native Sensoren, Binärsensoren und schreibgeschützter Dienstplankalender für `default`.
- Vollständiges Cockpit, Dreitage-Kompaktkarte und schreibgeschützte 3/5/7-Tage-Anzeige.
- Deutsche Dokumentation, neutrale YAML-Beispiele, MIT-Lizenz, lokale Regressionstests und GitHub-Workflows.

## Bereinigung

Die Veröffentlichung enthält keine persönlichen HA-Adressen, produktiven Kontostände, Dienstpläne oder privaten Dashboarddateien. Homescreen-/KWGT-Ausgabe, Bildfreigabe-Endpunkte, Widget-Einrichtung und fest verdrahtete Swipe-Navigation wurden entfernt. Die Kompakt-/Anzeigekarten im Dashboard bleiben enthalten.

## Installation/Update

`custom_components/shiftdeck/` installieren, `shiftdeck:` in `configuration.yaml` aktivieren, Home Assistant neu starten und die Ressource `/shiftdeck/shiftdeck-card.js?v=1.4.0` als JavaScript-Modul laden. Bestehende Profildateien sichern und beibehalten. Bei einer alten Installation den vollständigen Integrationsordner ersetzen, um entfernte Module nicht mitzuschleppen.

Die mitgelieferten lokalen Tests prüfen unter anderem Kontogrenzen, Jahreswechsel, Zusatzbuchungen, konkurrierende Änderungen und das öffentliche Integrations-Setup. Eine laufende Home-Assistant-Installation und die GitHub-/HACS-Workflows sind zusätzlich nach Installation beziehungsweise Veröffentlichung zu prüfen.
