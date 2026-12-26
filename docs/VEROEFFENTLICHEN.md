# Auf GitHub veröffentlichen

Ziel dieses Pakets ist **https://github.com/HomeAssi82VK/shiftdeck**. Es enthält keine `.git`-Historie und keine lokalen HA-Profildaten. Das Bereitstellen des Pakets allein legt noch kein Repository an und veröffentlicht nichts.

## Repository anlegen

1. Bei GitHub im Konto **HomeAssi82VK** anmelden und **New repository** wählen.
2. Name: **shiftdeck**.
3. Beschreibung aus [GITHUB_BESCHREIBUNG.md](GITHUB_BESCHREIBUNG.md) übernehmen.
4. Für ein öffentlich nutzbares HACS-Custom-Repository **Public** wählen und Issues aktiviert lassen.
5. Keine zusätzliche README oder Lizenz generieren lassen: Beides ist bereits enthalten.

## Upload mit GitHub Desktop

1. Das GitHub-Paket entpacken. Den Projektordner auswählen, in dem `README.md`, `hacs.json` und `custom_components/` direkt nebeneinander liegen.
2. In GitHub Desktop ein lokales Repository aus diesem Ordner erstellen beziehungsweise hinzufügen.
3. Die vollständige Änderungsliste einschließlich `.github/` und `.gitignore` prüfen.
4. Mit einer Nachricht wie `Release ShiftDeck 1.4.1` committen.
5. Als Remote das neue Repository verwenden und auf den Hauptbranch hochladen. Bei einem über GitHub Desktop angelegten Remote im Veröffentlichungsdialog den richtigen Kontoinhaber und die gewünschte Sichtbarkeit wählen.

## Alternativ per Git

Im entpackten Projektordner:

```bash
git init
git branch -M main
git add .
git commit -m "Release ShiftDeck 1.4.1"
git remote add origin https://github.com/HomeAssi82VK/shiftdeck.git
git push -u origin main
```

Die Anmeldung erfolgt über die eigene GitHub-/Git-Credential-Verwaltung. Zugangsdaten gehören nicht in die Remote-URL oder Projektdateien. Für eine Aktualisierung eines bereits bestehenden Repositorys dessen vorhandene Git-Historie verwenden; die Initialisierungsschritte sind nur für ein neues Projekt gedacht.

Ein Browser-Upload ist ebenfalls möglich, sofern alle Unterordner einschließlich `.github/` übernommen werden. Nicht lediglich die ZIP-Datei als einzige Repositorydatei hochladen: HACS benötigt `custom_components/shiftdeck/` direkt im Repository.

## Metadaten

- Beschreibung und empfohlene Topics stehen in [GITHUB_BESCHREIBUNG.md](GITHUB_BESCHREIBUNG.md).
- `manifest.json` enthält die Projekt-/Issue-Adresse und `@HomeAssi82VK` als öffentlichen Maintainer.
- Bei einem anderen Repositorynamen die Links in Manifest, README und dieser Anleitung entsprechend ändern.
- Die `hacs.json` ist für ein Repository der Kategorie **Integration** vorbereitet.

## Release 1.4.1

1. Nach dem Upload die Actions-Prüfungen auf dem Hauptbranch ansehen.
2. In GitHub **Releases → Draft a new release** öffnen.
3. Tag **v1.4.1** auf dem geprüften Commit anlegen.
4. Titel **ShiftDeck 1.4.1** setzen und [RELEASE_NOTES.md](RELEASE_NOTES.md) übernehmen.
5. Release veröffentlichen. Der mitgelieferte Build-Workflow prüft den Tag gegen die Manifestversion und stellt ein Installations-ZIP als Actions-Artefakt bereit. Er veröffentlicht oder verändert keine Releases automatisch.

GitHubs automatisch erzeugte Source-Archive enthalten das vollständige Repository. Ein schlankes manuelles Installationsarchiv lässt sich auch lokal erzeugen:

```bash
python scripts/build_release.py
```

## HACS

Nach der Veröffentlichung kann die Repository-Adresse in HACS als benutzerdefiniertes Repository der Kategorie **Integration** hinzugefügt werden. Das ist keine automatische Aufnahme in die HACS-Standardliste. Dafür gelten eigene Prüf- und Einreichungsregeln.

Die HACS-Prüfung benötigt neben den Dateien auch ein erreichbares Repository mit Beschreibung, Topics, Issues und Lizenz. Vor dem tatsächlichen Hochladen konnte diese Live-Prüfung nicht für das neue Repository ausgeführt werden.
