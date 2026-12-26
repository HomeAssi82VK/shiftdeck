# Installation und Updates

## Voraussetzungen

- Zielplattform: Home Assistant Core ab **2026.8**. Lokale Regressionstests prüfen die enthaltene Logik; eine Versionsmatrix mit echten HA-Installationen ist nicht enthalten.
- Zugriff auf `/config/configuration.yaml`, etwa mit File Editor, Studio Code Server oder einer Dateifreigabe.
- Administrationsrechte in Home Assistant für Einrichtung und Schreibaktionen.
- Aktueller Browser oder aktuelle Companion-Webansicht. HACS wird nur für die bequeme Paketverwaltung benötigt.

Andere Custom Cards, Browser Mod, Google-Kalender, kostenpflichtige Dienste und zusätzliche Python-Pakete sind für die interne Planung nicht erforderlich.

## Variante A: HACS

1. HACS öffnen und im Menü **⋮ → Benutzerdefinierte Repositories** auswählen.
2. `https://github.com/HomeAssi82VK/shiftdeck` eintragen, Kategorie **Integration** wählen und hinzufügen.
3. ShiftDeck suchen, herunterladen und den Download abschließen.
4. In `/config/configuration.yaml` auf oberster Ebene einmal eintragen:

   ```yaml
   shiftdeck:
   ```

5. Die YAML-Konfiguration über das zur installierten HA-Version gehörende Prüfwerkzeug prüfen und Home Assistant vollständig neu starten.
6. Die JavaScript-Ressource wie unten beschrieben eintragen.

HACS lädt die Dateien, aktiviert diese YAML-Integration jedoch nicht automatisch. Ein zusätzlicher Dialog unter „Integration hinzufügen“ ist nicht vorgesehen.

## Variante B: Manuell

1. Repository-/Release-Archiv entpacken.
2. Den vollständigen Ordner `custom_components/shiftdeck/` nach `/config/custom_components/shiftdeck/` kopieren. Danach muss `/config/custom_components/shiftdeck/manifest.json` direkt existieren.
3. `shiftdeck:` wie oben eintragen, Konfiguration prüfen und HA neu starten.
4. Die Ressource registrieren.

Der Ordner `config/` ist keine zusätzliche Zwischenebene. Dokumentation, Tests und `.github/` müssen nicht auf die HA-Installation kopiert werden.

## JavaScript-Ressource

Bei UI-verwalteten Ressourcen unter **Einstellungen → Dashboards → Ressourcen** diesen Eintrag anlegen:

- URL: `/shiftdeck/shiftdeck-card.js?v=1.4.0`
- Typ: **JavaScript-Modul**

Falls die Ressourcenverwaltung verborgen ist, den erweiterten Modus im HA-Benutzerprofil aktivieren. Bei einer vollständig YAML-verwalteten Ressourcenliste stattdessen in den bereits bestehenden `lovelace:`-Abschnitt integrieren:

```yaml
lovelace:
  resources:
    - url: /shiftdeck/shiftdeck-card.js?v=1.4.0
      type: module
```

Bestehende `lovelace:`- und `resources:`-Einträge zusammenführen, nicht doppelt anlegen. Ein reines YAML-Dashboard kann weiterhin eine UI-verwaltete Ressourcenliste verwenden; maßgeblich ist die Ressourcenverwaltung der konkreten Installation.

Eine bereits registrierte alte `/local/shiftdeck-card.js`-Ressource ersetzen. Es darf nur eine Version derselben Kartendefinition geladen werden. Die Integration liefert die JS-Datei selbst aus; eine Kopie unter `/config/www/` wird nicht benötigt.

## Erste Karte

Eine manuelle Dashboardkarte anlegen und vollständig einsetzen:

```yaml
type: custom:shiftdeck-card
profile: default
view: week
demo: false
```

Nach dem Laden erscheint das Cockpit. Ein leerer Plan ist beim ersten Start normal. Ein einmaliges Speichern einer Schicht und erneutes Laden prüft, ob der Server das Profil dauerhaft speichert.

## Updates

1. Ein HA-Backup erstellen, das `/config/.storage/shiftdeck.profiles` einschließt.
2. Über HACS aktualisieren oder den Integrationsordner durch den neuen vollständigen Ordner ersetzen.
3. Die Versionsangabe der bestehenden Ressource auf die neue Release-Version ändern.
4. HA neu starten und Browser/Companion-Ansicht vollständig neu laden; am PC hilft Strg+F5.
5. Gespeicherte Schichten und Konten prüfen. Bestehende Profile werden aus der lokalen Speicherung übernommen.

Private `.storage`-Dateien gehören nie in das Repository oder in ein öffentliches Fehlerprotokoll. Die Integration bietet derzeit keinen eigenen Profil-Import/-Export-Dialog; vollständige HA-Backups sind der vorgesehene Sicherungsweg.

## Reverse Proxy und Cloudflare

Bei externem Zugriff muss `/shiftdeck/shiftdeck-card.js` erreichbar sein und JavaScript statt einer HTML-Anmelde-/Challenge-Seite liefern. Home Assistants WebSocket-Verbindung `/api/websocket` muss ebenfalls funktionieren. Vorhandene Schutzregeln für `/local/` allein decken diesen anderen Ressourcenpfad nicht ab.

Die Integration benötigt keine öffentliche Freigabe privater Planungsdaten. Proxy-/Access-Regeln gezielt auf die bestehende Authentifizierung abstimmen; nicht pauschal den HA-API-Bereich freigeben. Für Diagnose zunächst denselben Dashboardaufruf im lokalen Netz vergleichen.
