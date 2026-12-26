# Entwicklung und Prüfungen

## Aufbau

| Datei/Verzeichnis | Aufgabe |
| --- | --- |
| `custom_components/shiftdeck/__init__.py` | YAML-Setup, Profilspeicher, Validierung und WebSocket-Handler |
| `shiftdeck-card.js` | Alle drei Karten und ihre visuellen Editoren |
| `finance.py` | Dezimalberechnung, Konten, Überlauf und Jahreswerte |
| `schedule.py` | Auflösung von Tagesänderungen, Serien, Zyklen und Kalenderdaten |
| `forecast.py` | Lesende Jahresendprognose |
| `posting.py`, `autobook.py` | Abgleich von Tages- und automatischen Buchungen |
| `runtime.py` | Hintergrundaktualisierung und Prognosehorizont |
| `sensor.py`, `binary_sensor.py`, `calendar.py` | Native HA-Entitäten für `default` |
| `tests/` | Synthetische Regressionen und HA-Infrastruktur-Stubs |
| `scripts/` | Reproduzierbare Tests, Paketprüfung und Installationsarchiv |

## Lokal prüfen

Python ab 3.12, Node.js ab 20 und die Entwicklungsabhängigkeiten verwenden:

```bash
python -m pip install -r requirements-dev.txt
python scripts/check_release.py
python scripts/run_tests.py
python scripts/build_release.py
```

Die Laufzeitintegration benötigt keine zusätzlich deklarierten Pip-Pakete. PyYAML wird ausschließlich für die Prüfung der Beispieldateien und Workflows verwendet. Die eigentliche HA-Installation bringt ihre eigenen Bibliotheken mit.

## Was die Tests abdecken

- Dezimalwerte, positive/negative Zusatzzeit und Stornos.
- Beide Kontogrenz-/Überlaufmodi und direkte bezahlte Mehrarbeit.
- Jahresansprüche, Übernahme von Vorjahreswerten und Prognose ohne Mutationen.
- Wiederholte Buchung ohne doppelte Gutschrift.
- Atomare Tages-/Zusatzbuchung und Rücknahme bei Speicherfehlern.
- Parallele Profiländerung, echte Tageskonflikte und Erhalt des Tagesentwurfs.
- Eine weitere Runtime-Aktualisierung bei Änderungen während eines laufenden Abrufs.
- Integrations-Setup mit leerem Profil, fünf authentifizierten WebSocket-Handlern, einer statischen JS-Ressource und drei Plattformen.
- Registrierung und Rendering der drei Karten, Ansichtsschalter und Schichtartenfenster ohne entfernte Bedienflächen.

Die WebSocket-Handler und Finanz-/Planungsmodule werden als echte Projektmodule verwendet. Home Assistants Infrastruktur wird gestubbt. Jeder Python-Regressionslauf startet in einem eigenen Prozess, damit Stubs und Modulzustände nicht zwischen Tests durchsickern.

## Grenzen

Die Node-Tests prüfen die Frontendlogik, nicht Pixeldarstellung oder echtes Touch-Verhalten. Für CSS, Mobilgeräte und HA-Versionskompatibilität sind zusätzliche Browser-/Integrationstests nötig. Es wird keine vollständige unterstützte Versionsmatrix behauptet.

HACS wird im mitgelieferten GitHub-Workflow gegen das tatsächlich veröffentlichte Repository geprüft. Der erste Live-Lauf kann erst nach dessen Anlage und Upload erfolgen. Es ist keine Aufnahme in die HACS-Standardliste enthalten. Ein vollständiger Core-Hassfest-Lauf gehört nicht zur lokalen Stub-Suite.

## Vorschau mit fiktiven Daten

`docs/demo.html` lokal im entpackten Repository öffnen. Die Seite lädt die enthaltene Kartendatei und verwendet ausschließlich feste synthetische Daten. Es gibt keine HA-Verbindung, keinen lokalen Profilspeicher und keine Speicherung von Änderungen. Sie dient als interaktive Darstellung, nicht als Ersatz für den Installationstest.

## Releases

Manifestversion und JavaScript-Versionskennung gemeinsam ändern. Beispiele, Ressourcenadressen und Änderungsnotizen entsprechend nachziehen. `build_release.py --tag v1.4.1` prüft, ob der Tag zur Manifestversion passt. Das Archiv enthält ausschließlich den Integrationsordner und ist bei identischem Quellstand bytegleich reproduzierbar.
