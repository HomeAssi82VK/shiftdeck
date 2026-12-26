# Mitwirken

Fehlerberichte bitte mit Version, kleiner fiktiver Beispielplanung, erwarteter Wirkung und tatsächlichem Ergebnis erstellen. Produktive Profildateien, Zugangsdaten und vollständige private Logs weglassen.

Für Änderungen:

1. Einen eigenen Branch erstellen.
2. Änderungen auf den betroffenen Bereich begrenzen und gespeicherte Profilstrukturen kompatibel halten.
3. Bei Buchungs-/Planungsänderungen passende Regressionen hinzufügen; Beispiele bleiben ausdrücklich synthetisch.
4. `python scripts/check_release.py` und `python scripts/run_tests.py` ausführen.
5. Bei Frontendänderungen außerdem im Browser und auf der vorgesehenen Gerätebreite prüfen.
6. Pull Request mit Problem, Ergebnis und tatsächlich ausgeführten Prüfungen erstellen.

Die lokale Testsuite braucht Python ab 3.12, PyYAML und Node.js ab 20. Produktive HA-Bibliotheken werden an Infrastrukturgrenzen gestubbt; Berechnung und WebSocket-Handler werden als echte Projektmodule verwendet.

Beiträge stehen unter der [MIT-Lizenz](LICENSE). Bei einer Änderung fremde Lizenz-/Urheberhinweise erhalten. Screenshots oder Demodaten sollen aus ausdrücklich fiktiven Beispielen stammen.
