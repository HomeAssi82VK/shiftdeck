# Dashboardkarten

Eine Ressource liefert alle drei Karten und ihre visuellen Editoren. Für Produktivpläne beim vollständigen Cockpit `demo: false` verwenden. Die Kompakt-/Anzeigekarte erzwingt echte Profildaten und verwendet keinen Demo-Zyklus.

## Vollständiges Cockpit

```yaml
type: custom:shiftdeck-card
profile: default
view: week
demo: false
time_display: clean
```

| Option | Bedeutung |
| --- | --- |
| `profile` | Gemeinsames gespeichertes Profil; Standard `default` |
| `view` | Startansicht `week`, `month` oder `year` |
| `demo` | Bei `true` synthetische Plananzeige, solange kein echter Plan aktiv ist; keine echten Buchungen |
| `time_display` | `clean` für eine kompakte Daueranzeige, `timeline` für die 24-Stunden-Leiste, `off` zum Ausblenden der Zusatzdarstellung |

Der optionale Kartenparameter `calendar` ist ein Legacy-Rückfall. Neue Kalenderzuordnungen im Zahnrad unter den globalen Kalendereinstellungen hinterlegen.

## Dreitage-Kompaktkarte

```yaml
type: custom:shiftdeck-compact-card
profile: default
```

Zeigt heute und die zwei Folgetage, Jahresrestkontingente, das erste normale Stundenkonto und dessen Jahresendprognose. Im visuellen Editor die anzuzeigenden Jahreskonten wählen.

Ohne `quota_ids` erscheinen alle Jahreskonten; `quota_ids: []` blendet sie aus. Bei einer gezielten Liste müssen die tatsächlich im eigenen Profil gespeicherten Konto-IDs verwendet werden, keine Anzeigenamen oder HA-Entity-IDs. Dafür vorzugsweise den visuellen Editor verwenden.

## Schreibgeschützte Anzeige

```yaml
type: custom:shiftdeck-display-card
profile: default
layout: horizontal
days: 7
show_times: true
show_allowances: true
show_forecast: true
```

| Option | Werte/Standard |
| --- | --- |
| `layout` | `auto` (Standard), `horizontal`, `vertical` |
| `days` | `3`, `5` (Standard), `7` |
| `show_times` | `true` (Standard) |
| `show_allowances` | `true` (Standard) |
| `show_forecast` | `true` (Standard) |
| `quota_ids` | Gleiche Auswahl wie bei der Kompaktkarte |

„Schreibgeschützt“ beschreibt die Bedienoberfläche dieser Karte, nicht ein separates HA-Berechtigungsmodell. Änderungen erfolgen im vollständigen Cockpit.

## Vollständige Dashboard-Rohkonfiguration

```yaml
title: Schichtplanung
views:
  - title: Dienstplan
    path: dienstplan
    icon: mdi:calendar-clock
    panel: true
    cards:
      - type: custom:shiftdeck-card
        profile: default
        view: week
        demo: false
        time_display: clean
  - title: Übersicht
    path: uebersicht
    icon: mdi:view-dashboard
    cards:
      - type: custom:shiftdeck-compact-card
        profile: default
      - type: custom:shiftdeck-display-card
        profile: default
        layout: auto
        days: 5
        show_times: true
        show_allowances: true
        show_forecast: true
```

Dieses Beispiel ist unabhängig von Themes und anderen Custom Cards. Eine Ressource wird separat gemäß Installationsanleitung registriert; sie gehört nicht als Karte in diese `cards:`-Liste.

In einem bestehenden Dashboard wird die gewünschte Karte in dessen vorhandene Struktur eingefügt. Es gibt keine projektspezifische Swipe-Seitennummer und keinen globalen Eingriff in Browser-History oder Dashboardnavigation.
