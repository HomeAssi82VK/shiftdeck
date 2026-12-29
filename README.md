# ShiftDeck

[Deutsch](README_DE.md) · **English**

**Shift planning, work time accounts, and annual leave entitlements for Home Assistant.**

ShiftDeck combines an editable shift schedule with local account calculations. Assign shifts in the yearly planner, repeat them at a set interval, or read them from an existing calendar. Work time balances, annual entitlements, and year-end forecasts are calculated from the same saved profile.

**Version 1.4.2 · MIT License · German/English interface · HACS custom repository**

![Schematic ShiftDeck overview with fictional data](docs/images/overview.svg)

An interactive offline preview using fictional data is available in [docs/demo.html](docs/demo.html). Download and extract the repository to open it locally.

[Installation](docs/INSTALLATION.md) · [User guide](docs/BEDIENUNG.md) · [Dashboard cards](docs/KARTEN.md) · [Time accounts](docs/ZEITKONTEN.md) · [Troubleshooting](docs/FEHLERSUCHE.md)

The detailed documentation linked below is currently in German.

## Features

| Area | Features |
| --- | --- |
| Shift schedule | Weekly, monthly, and yearly views; date picker and yearly planner |
| Shift types | Custom names, abbreviations, colors, matching terms, and default times |
| Daily changes | Different start/end times, notes, extra hours, and individual adjustments |
| Recurring shifts | Entries repeating every X days within the selected calendar year |
| Calendars | Optional external HA calendar and optional public holiday calendar |
| Time accounts | Hours, days, or shifts; carry-over, limits, overflow, and transaction history |
| Annual entitlements | Entitlement, unused balance from the previous year, adjustments, usage, and optional automatic carry-over |
| Forecast | Expected year-end balance based on future plans, separate from the current posted balance |
| Automatic posting | Optional automatic posting of completed shifts from a chosen start date |
| Home Assistant | Sensors, binary sensors, and a read-only shift calendar for the `default` profile |
| Display | Full cockpit, three-day compact card, and read-only display for 3/5/7 days |
| Diagnostics | Data status, annual summary, and a limited runtime error log |

## Three dashboard cards

### Full cockpit

```yaml
type: custom:shiftdeck-card
profile: default
view: week
demo: false
```

### Compact card

```yaml
type: custom:shiftdeck-compact-card
profile: default
```

### Read-only display

```yaml
type: custom:shiftdeck-display-card
profile: default
layout: auto
days: 5
show_times: true
show_allowances: true
show_forecast: true
```

All three cards are included in the same JavaScript file and read the same profile. Complete examples are available in [examples](examples/).

## Quick installation

The target platform is **Home Assistant Core 2026.8 or later** with a current browser. ShiftDeck is installed and enabled as a YAML-based custom integration; there is no setup flow under “Add integration.” HACS is optional.

1. In HACS, add `https://github.com/HomeAssi82VK/shiftdeck` as a custom repository in the **Integration** category and download it. Alternatively, copy `custom_components/shiftdeck/` to `/config/custom_components/shiftdeck/`.
2. Add the following once at the top level of `configuration.yaml`:

   ```yaml
   shiftdeck:
   ```

3. Restart Home Assistant.
4. Under **Settings → Dashboards → Resources**, add this resource once as a **JavaScript module**:

   ```text
   /shiftdeck/shiftdeck-card.js?v=1.4.2
   ```

5. Add the cockpit as a manual card and start with `demo: false`.

The full installation guide covers YAML dashboards, updates, and account setup: [INSTALLATION.md](docs/INSTALLATION.md).

## Create your first shift schedule

1. Open the gear menu in the cockpit and configure your shift types and their times. Leave both time fields empty for days off.
2. Use the statistics icon to create the time accounts and annual entitlements you need.
3. Select a year and month in the yearly planner, choose a shift type, and assign it to dates. Recurrences continue until the end of that calendar year.
4. Open individual days as needed, add notes or extra hours, and save.
5. Confirm/post shifts manually, or enable automatic posting with a carefully chosen start date.

The installation starts with empty schedules and accounts. No personal shift schedules, account balances, or calendar assignments are included.

## Behavior and limitations

- The integration runs locally using Home Assistant’s authenticated WebSocket interfaces. External calendars are read through their respective HA integrations; those integrations may have their own cloud or network access.
- Changes in ShiftDeck are not written back to an external calendar. The generated HA shift calendar is also read-only.
- Creating or displaying a shift does not automatically post a transaction to an account. Automatic posting is disabled by default.
- Local daily changes take precedence over recurrences, yearly cycles, and external calendar entries. Unplanned days are not automatically treated as days off.
- Dashboard cards can use separate `profile` identifiers. In this version, automatically generated HA entities use only `default`. Profiles are not access-control boundaries: authenticated HA users can read profiles; write operations require administrator privileges.
- The forecast is a planning calculation. Incomplete calendar data or later schedule changes affect the result. It is not a payroll system.

## Documentation

The following guides are currently in German.

| Guide | Contents |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | HACS, manual installation, activation, resources, and updates |
| [User guide](docs/BEDIENUNG.md) | Day editor, shift types, recurrences, and calendars |
| [Cards](docs/KARTEN.md) | Complete YAML examples and options |
| [Time accounts](docs/ZEITKONTEN.md) | Transactions, annual entitlements, overflow, and forecasts |
| [Entities](docs/ENTITAETEN.md) | Sensors, binary sensors, and calendar |
| [Troubleshooting](docs/FEHLERSUCHE.md) | Resources, storage, calendars, and diagnostics |
| [Privacy](docs/DATENSCHUTZ.md) | Storage locations and data access |
| [Migration](docs/MIGRATION.md) | Upgrading from older packages |
| [Development](docs/ENTWICKLUNG.md) | Structure, tests, and testing limitations |
| [Publishing](docs/VEROEFFENTLICHEN.md) | Creating a repository, uploading files, and publishing a release |

## Testing and contributing

```bash
python -m pip install -r requirements-dev.txt
python scripts/check_release.py
python scripts/run_tests.py
```

Node.js 20 or later is also required for the JavaScript checks. The Python tests replace HA infrastructure with stubs while testing the actual transaction and calculation logic. They are not a complete test on a running HA installation. GitHub workflows run regression tests and HACS validation on pushes and pull requests.

Please report bugs through [GitHub Issues](https://github.com/HomeAssi82VK/shiftdeck/issues). Contribution guidelines are available in [CONTRIBUTING.md](CONTRIBUTING.md), and changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE). Not part of Home Assistant Core and not an official Home Assistant project.

## Support the project ☕

If you enjoy ShiftDeck, you can support the project with a voluntary contribution. The integration remains free.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/homeassi82vk)
