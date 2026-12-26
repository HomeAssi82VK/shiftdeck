# Daten und Zugriff

## Auslieferungszustand

Das Repository enthält Programmcode, Dokumentation, generische YAML-Beispiele und ausdrücklich synthetische Test-/Demodaten. Es enthält keine produktiven Dienstpläne, Konten, privaten HA-Adressen, Gerätezuteilungen oder Zugangsdaten.

Die öffentliche GitHub-Projektadresse und der öffentliche Maintainer-Handle sind Projektmetadaten. Eine lokale Installation wird damit nicht verbunden und lädt keine Profildaten zu GitHub hoch.

## Lokale Speicherung

Pläne, Schichtarten, Notizen, Regeln, Jahresansprüche und Buchungen werden serverseitig unter `/config/.storage/shiftdeck.profiles` gespeichert. Eine Datei mit diesem Namen ist kein Bestandteil des Pakets. Die kurze Diagnosehistorie liegt im Arbeitsspeicher und ist auf 100 Ereignisse begrenzt; ein Neustart verwirft diese Historie.

Home Assistant kann die bereitgestellten Entity-Zustände entsprechend seiner Recorder-/Backup-Einstellungen zusätzlich speichern. Ausgewählte externe Kalender werden von ihren eigenen Integrationen bereitgestellt; deren Datenschutzverhalten ist gesondert zu betrachten.

## Authentifizierung

Profile werden über authentifizierte HA-WebSocket-Aufrufe gelesen. Schreibende Operationen verlangen Administrationsrechte. Profile sind kein Schutzmechanismus zwischen HA-Nutzern: Andere angemeldete Nutzer können die Profile lesen. Eine reine Anzeigekarte ändert das Berechtigungsmodell nicht.

Die öffentlich erreichbare JavaScript-Ressource enthält ausschließlich Programmcode, keine privaten Profildaten. Diese Version registriert keinen Bildfreigabe-/Preset-Endpunkt und benötigt keine separaten Bildzugangsschlüssel.

## Diagnose und Veröffentlichung

Produktive `.storage`-Dateien, Backups, Screenshots mit realen Namen/Zeiten und vollständige Logdateien nicht in öffentliche Issues oder Git-Commits übernehmen. Die `.gitignore` reduziert versehentliche Aufnahme lokaler Daten, ersetzt aber keine Prüfung neu hinzugefügter Dateien.
