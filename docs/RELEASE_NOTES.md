# ShiftDeck 1.4.1

Maintenance release preparing ShiftDeck for submission to the public HACS catalog.

## Changes

- Added the official Hassfest workflow alongside HACS validation and regression tests.
- Updated release validation to check that the frontend version matches the integration manifest, instead of requiring a fixed version number.
- Included the English main README, German README, and voluntary project support link.
- Updated version references and dashboard resource examples to 1.4.1.

Shift planning, profile storage, work time calculations, posting, annual entitlements, and forecasts are unchanged from 1.4.0. No profile migration or balance reset is introduced.

## Installation and update

See [README.md](../README.md) or [README_DE.md](../README_DE.md).

For a manual update, back up the existing integration folder and `/config/.storage/shiftdeck.profiles`, then replace the complete `custom_components/shiftdeck/` folder and restart Home Assistant. Keep the existing profile store.

Load the resource once as a JavaScript module:

```text
/shiftdeck/shiftdeck-card.js?v=1.4.1
```

Submitting to the HACS catalog does not mean the repository has already been accepted. It remains available as a custom repository while the submission is reviewed.
