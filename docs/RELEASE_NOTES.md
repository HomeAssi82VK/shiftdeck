# ShiftDeck 1.4.2

Fixes the two runtime issues identified during HACS review.

## Fixes

- Marked the profile update listener with `@callback`, keeping it on the Home Assistant event loop so saves can trigger immediate native entity refreshes without a thread-safety error.
- Applied `calendar_enabled` to the generated shift calendar, matching the runtime. A retained calendar selection no longer causes external calendar requests while the source is disabled.

## Tests

- Added executor-aware regressions with a strict event-loop boundary and a real ShiftDeck day-save operation.
- Added calendar toggle coverage, including retained selections, absent enable flags, and local shifts.
- Added a separate GitHub Actions job using real Home Assistant Core 2026.12.3, its event bus, and its service registry. Check the linked workflow run for its actual result.

Time-account calculations, ledger structure, and stored profile format are unchanged. No balance reset or profile migration is introduced.

## Update

See [README.md](../README.md) or [README_DE.md](../README_DE.md). Back up the integration and `/config/.storage/shiftdeck.profiles`, replace the complete integration folder, and restart Home Assistant. Keep the existing profile store.

Load this resource once as a JavaScript module:

```text
/shiftdeck/shiftdeck-card.js?v=1.4.2
```
