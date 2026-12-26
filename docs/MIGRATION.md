# Migration auf 1.4.0

## Von einer manuellen Installation

Den vollständigen neuen Ordner `custom_components/shiftdeck/` verwenden. Ein Backup der bisherigen Installation und von `.storage/shiftdeck.profiles` vorher sichern. Danach nur die neue Ressource `/shiftdeck/shiftdeck-card.js?v=1.4.1` laden und HA neu starten.

Die Profilstruktur, Domain, Speicherkennung und vorhandenen Buchungs-/Berechnungsfunktionen bleiben kompatibel zur enthaltenen 1.3.x-Basis. Die native Entitätskennung verwendet weiterhin `default`. Es wird kein produktiver Plan mitgeliefert und keine bestehende Profildatei absichtlich zurückgesetzt.

## Von Paketen mit Homescreen-Widget

1. Den bisherigen Integrationsordner außerhalb des aktiven `custom_components/`-Verzeichnisses sichern.
2. Den aktiven Integrationsordner durch den vollständigen neuen Ordner ersetzen, statt nur einzelne neue Dateien darüberzukopieren. Damit bleiben entfernte Module nicht versehentlich liegen.
3. Vorhandene Dashboardkarten vom Typ `shiftdeck-card`, `shiftdeck-compact-card` und `shiftdeck-display-card` können weiterverwendet werden.
4. Alte KWGT-Widgets und deren Bild-/Preset-URLs werden von dieser Veröffentlichung nicht mehr unterstützt. Im Cockpit ist die entsprechende Einrichtung entfernt.
5. Ein früherer `sd_slide`-Parameter wird nicht mehr von ShiftDeck ausgewertet. Für Navigation reguläre HA-Dashboard-/View-Pfade oder die Navigation der jeweiligen Custom Card verwenden.

Ein eventuell vorhandener alter Store `shiftdeck.widgets` wird weder geladen noch absichtlich gelöscht. Er ist nicht Teil dieses Pakets. Nach einem vollständigen HA-Neustart registriert diese Version keine alten Widget-Endpunkte mehr. Die private Datei `shiftdeck.profiles` mit Plan und Konten bleibt davon getrennt.

## Von einer alten separaten JavaScript-Datei

Eine `/local/shiftdeck-card.js`-Ressource durch den Integrationspfad ersetzen. Die alte Datei darf als inaktive Sicherung verbleiben, aber nicht zusätzlich registriert sein. Alte Browserregisterkarten neu laden, damit nicht zwei unterschiedliche Kartenversionen gleichzeitig im Speicher bleiben.
