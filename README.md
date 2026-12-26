# ShiftDeck

**Schichtplanung, Arbeitszeitkonten und Jahresansprüche für Home Assistant.**

ShiftDeck verbindet einen bearbeitbaren Dienstplan mit einer lokalen Kontenberechnung. Schichten werden im Jahresplaner eingetragen, als Serie wiederholt oder aus einem vorhandenen Kalender gelesen. Arbeitszeitkonto, Jahresansprüche und Jahresendprognose werden aus demselben gespeicherten Profil berechnet.

**Version 1.4.0 · MIT-Lizenz · Oberfläche Deutsch/Englisch · HACS-Custom-Repository**

![Schematische ShiftDeck-Übersicht mit fiktiven Angaben](docs/images/overview.svg)

Eine interaktive Offline-Vorschau mit ausschließlich fiktiven Daten liegt unter [docs/demo.html](docs/demo.html); zum Öffnen das Repository herunterladen und entpacken.

[Installation](docs/INSTALLATION.md) · [Bedienung](docs/BEDIENUNG.md) · [Dashboardkarten](docs/KARTEN.md) · [Zeitkonten](docs/ZEITKONTEN.md) · [Fehlersuche](docs/FEHLERSUCHE.md)

## Funktionen

| Bereich | Umfang |
| --- | --- |
| Dienstplan | Wochen-, Monats- und Jahresansicht; Datumauswahl und Jahresplaner |
| Schichtarten | Eigene Namen, Kürzel, Farben, Suchbegriffe und Standardzeiten |
| Tagesänderungen | Abweichende Uhrzeiten, Notiz, Zusatzstunden und gezielte Korrekturen |
| Wiederholungen | Einträge alle X Tage innerhalb des gewählten Kalenderjahres |
| Kalender | Optionaler externer HA-Kalender; optionaler Feiertagskalender |
| Zeitkonten | Stunden, Tage oder Schichten; Überträge, Grenzen, Überlauf und Buchungshistorie |
| Jahresansprüche | Anspruch, Vorjahresrest, Korrektur, Verbrauch und optionale automatische Restübernahme |
| Prognose | Voraussichtlicher Jahresendstand anhand der künftigen Planung; getrennt vom gebuchten Ist-Stand |
| Automatik | Optionale automatische Buchung abgeschlossener Schichten ab einem festgelegten Startdatum |
| Home Assistant | Sensoren, Binärsensoren und ein schreibgeschützter Dienstplankalender für das Profil `default` |
| Darstellung | Vollständiges Cockpit, Dreitage-Kompaktkarte und schreibgeschützte Anzeige für 3/5/7 Tage |
| Diagnose | Datenstand, Jahresauswertung und begrenztes Laufzeit-Fehlerprotokoll |

## Drei Dashboardkarten

### Vollständiges Cockpit

```yaml
type: custom:shiftdeck-card
profile: default
view: week
demo: false
```

### Kompaktkarte

```yaml
type: custom:shiftdeck-compact-card
profile: default
```

### Schreibgeschützte Anzeige

```yaml
type: custom:shiftdeck-display-card
profile: default
layout: auto
days: 5
show_times: true
show_allowances: true
show_forecast: true
```

Alle drei Karten sind in derselben JavaScript-Datei enthalten und lesen dasselbe Profil. Vollständige Beispiele liegen in [examples](examples/).

## Installation in Kurzform

Zielplattform ist **Home Assistant Core ab 2026.8** mit einem aktuellen Browser. Installation und Aktivierung erfolgen als YAML-basierte Custom Integration; es gibt keinen Einrichtungsdialog unter „Integration hinzufügen“. HACS ist optional.

1. In HACS `https://github.com/HomeAssi82VK/shiftdeck` als benutzerdefiniertes Repository der Kategorie **Integration** hinzufügen und herunterladen. Alternativ `custom_components/shiftdeck/` nach `/config/custom_components/shiftdeck/` kopieren.
2. In `configuration.yaml` auf oberster Ebene einmal ergänzen:

   ```yaml
   shiftdeck:
   ```

3. Home Assistant neu starten.
4. Unter **Einstellungen → Dashboards → Ressourcen** einmal diese Ressource als **JavaScript-Modul** eintragen:

   ```text
   /shiftdeck/shiftdeck-card.js?v=1.4.0
   ```

5. Das Cockpit als manuelle Karte hinzufügen und mit `demo: false` beginnen.

Die vollständige Anleitung erklärt YAML-Dashboards, Updates und die Einrichtung der Konten: [INSTALLATION.md](docs/INSTALLATION.md).

## Erster eigener Dienstplan

1. Im Cockpit das Zahnrad öffnen und Schichtarten sowie Zeiten einrichten. Für freie Tage beide Zeitfelder leer lassen.
2. Über das Statistik-Symbol die gewünschten Zeitkonten und Jahresansprüche anlegen.
3. Im Jahresplaner Jahr und Monat auswählen, eine Schichtart wählen und Tage belegen. Wiederholungen gelten bis zum Ende desselben Jahres.
4. Einzelne Tage bei Bedarf öffnen, Notizen oder Zusatzstunden ergänzen und speichern.
5. Schichten manuell bestätigen/buchen oder die automatische Buchung mit bewusst gewähltem Startdatum aktivieren.

Die Installation startet mit leeren Plänen und Konten. Es werden keine persönlichen Dienstpläne, Kontostände oder Kalenderzuordnungen mitgeliefert.

## Verhalten und Grenzen

- Die Integration arbeitet lokal mit Home Assistants authentifizierten WebSocket-Schnittstellen. Externe Kalender werden über die jeweilige HA-Integration gelesen; deren eigener Cloud-/Netzwerkzugriff bleibt davon unabhängig.
- Änderungen in ShiftDeck schreiben nicht in einen externen Kalender zurück. Der generierte HA-Dienstplankalender ist ebenfalls schreibgeschützt.
- Das Anlegen oder Anzeigen einer Schicht ist nicht automatisch eine abgeschlossene Kontobuchung. Die Automatik ist anfangs ausgeschaltet.
- Lokale Tagesänderungen haben Vorrang vor Wiederholungen, Jahreszyklen und externen Kalendereinträgen. Ungeplante Tage gelten nicht automatisch als Freizeit.
- Separate `profile`-Kennungen sind für Dashboardkarten möglich. Die automatisch erzeugten HA-Entitäten verwenden in dieser Version ausschließlich `default`. Profile sind keine Berechtigungsgrenzen: angemeldete HA-Nutzer können Profile lesen; Schreibzugriffe erfordern Administratorrechte.
- Die Prognose ist eine Planungsberechnung; unvollständige Kalenderdaten oder spätere Planänderungen beeinflussen sie. Sie ist kein Lohnabrechnungssystem.

## Dokumentation

| Anleitung | Inhalt |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | HACS, manuell, Aktivierung, Ressourcen und Updates |
| [Bedienung](docs/BEDIENUNG.md) | Tageseditor, Schichtarten, Serien und Kalender |
| [Karten](docs/KARTEN.md) | Vollständige YAML-Beispiele und Optionen |
| [Zeitkonten](docs/ZEITKONTEN.md) | Buchungen, Jahresansprüche, Überlauf und Prognose |
| [Entitäten](docs/ENTITAETEN.md) | Sensoren, Binärsensoren und Kalender |
| [Fehlersuche](docs/FEHLERSUCHE.md) | Ressourcen, Speicher, Kalender und Diagnose |
| [Datenschutz](docs/DATENSCHUTZ.md) | Speicherorte und Datenzugriff |
| [Migration](docs/MIGRATION.md) | Wechsel von älteren Paketen |
| [Entwicklung](docs/ENTWICKLUNG.md) | Aufbau, Tests und Grenzen der Prüfungen |
| [Veröffentlichen](docs/VEROEFFENTLICHEN.md) | Repository anlegen, hochladen und Release erstellen |

## Prüfen und Mitwirken

```bash
python -m pip install -r requirements-dev.txt
python scripts/check_release.py
python scripts/run_tests.py
```

Zusätzlich ist Node.js ab Version 20 für die JavaScript-Prüfungen erforderlich. Die Python-Tests ersetzen HA-Infrastruktur durch Stubs und testen die echte Buchungs-/Berechnungslogik. Sie sind kein vollständiger Test auf einer laufenden HA-Installation. GitHub-Workflows führen Regressionen und HACS-Prüfungen aus; deren erste echte Ausführung erfolgt nach dem Hochladen.

Fehler bitte über [GitHub Issues](https://github.com/HomeAssi82VK/shiftdeck/issues) melden. Hinweise zur Mitarbeit stehen in [CONTRIBUTING.md](CONTRIBUTING.md), Änderungen in [CHANGELOG.md](CHANGELOG.md).

## Lizenz

[MIT](LICENSE). Nicht Bestandteil von Home Assistant Core und kein offizielles Home-Assistant-Projekt.

## Projekt unterstützen ☕

Wenn dir Shiftdeck gefällt, kannst du das Projekt freiwillig unterstützen. Die Integration bleibt kostenlos.
[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/homeassi82vk)
