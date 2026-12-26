/* Synthetic offline snapshot. Not loaded by the integration. */
window.SHIFTDECK_DEMO={
  "notice": "Ausschließlich fiktive Daten; keine Speicherung und keine HA-Verbindung.",
  "clock": "2027-01-15T10:00:00+01:00",
  "profile": {
    "types": [
      {
        "id": "f",
        "name": "Frühschicht",
        "short": "F",
        "color": "#4dd8fa",
        "match": "Früh,Frueh,Frühschicht,F",
        "start": "06:00",
        "end": "14:00",
        "repeat_days": 0
      },
      {
        "id": "m",
        "name": "Mittagschicht",
        "short": "M",
        "color": "#ffbc65",
        "match": "Mittag,Spät,Spaet,Mittagschicht,M",
        "start": "14:00",
        "end": "22:00",
        "repeat_days": 0
      },
      {
        "id": "n",
        "name": "Nachtschicht",
        "short": "N",
        "color": "#bb96ff",
        "match": "Nacht,Nachtschicht,N",
        "start": "22:00",
        "end": "06:00",
        "repeat_days": 0
      },
      {
        "id": "r",
        "name": "Ruhetag",
        "short": "R",
        "color": "#76869f",
        "match": "Ruhe,Ruhetag,Frei",
        "start": "",
        "end": "",
        "repeat_days": 0
      },
      {
        "id": "u",
        "name": "Urlaub",
        "short": "U",
        "color": "#5ee3b5",
        "match": "Urlaub",
        "start": "",
        "end": "",
        "repeat_days": 0
      }
    ],
    "overrides": {
      "2027-07-12": {
        "type_id": "u",
        "start": "",
        "end": "",
        "time_mode": "profile",
        "note": "Fiktive Demo",
        "next_day": false
      },
      "2027-07-13": {
        "type_id": "u",
        "start": "",
        "end": "",
        "time_mode": "profile",
        "note": "Fiktive Demo",
        "next_day": false
      }
    },
    "settings": {
      "prefer_calendar": false,
      "holiday_calendar": "",
      "calendar_entity": "",
      "calendar_enabled": false,
      "yearly_manual_start": null
    },
    "cycle": {
      "mode": "calendar",
      "anchor": "",
      "steps": []
    },
    "plans": {
      "2027": {
        "mode": "cycle",
        "anchor": "2027-01-01",
        "steps": [
          "f",
          "f",
          "m",
          "m",
          "n",
          "n",
          "r",
          "r"
        ]
      }
    },
    "repeat_rules": [],
    "finance": {
      "accounts": [
        {
          "id": "time",
          "name": "Arbeitszeitkonto",
          "unit": "h",
          "opening": {
            "2027": "20"
          },
          "cap": "",
          "annual": {},
          "annual_enabled": false,
          "carry_forward": false,
          "overflow_id": "",
          "overflow_mode": "partial",
          "factor": "1",
          "display_divisor": "",
          "paid_shift_hours": "8"
        },
        {
          "id": "leave",
          "name": "Urlaubstage",
          "unit": "d",
          "opening": {},
          "cap": "",
          "annual": {
            "2027": {
              "entitlement": "28",
              "carry": "0",
              "correction": "0",
              "carry_override": false
            }
          },
          "annual_enabled": true,
          "carry_forward": false,
          "overflow_id": "",
          "overflow_mode": "partial",
          "factor": "1",
          "display_divisor": "",
          "paid_shift_hours": "8"
        }
      ],
      "rules": [
        {
          "id": "leave_day",
          "type_id": "u",
          "account_id": "leave",
          "amount": "-1",
          "label": "Fiktiver Urlaubstag",
          "paid_direct": false
        }
      ],
      "entries": [],
      "confirmations": {},
      "auto_enabled": false,
      "auto_from": "",
      "auto_posted": {}
    },
    "revision": 0
  },
  "statistics": {
    "year": 2027,
    "accounts": [
      {
        "id": "time",
        "name": "Arbeitszeitkonto",
        "unit": "h",
        "opening": {
          "2027": "20"
        },
        "cap": "",
        "annual": {},
        "annual_enabled": false,
        "carry_forward": false,
        "overflow_id": "",
        "overflow_mode": "partial",
        "factor": "1",
        "display_divisor": "",
        "paid_shift_hours": "8",
        "opening_value": "20",
        "balance": "20.0000",
        "whole_units": null,
        "remainder": null,
        "annual_values": null,
        "used": "0",
        "paid_hours": "0",
        "paid_shifts": "0",
        "paid_remainder": "0"
      },
      {
        "id": "leave",
        "name": "Urlaubstage",
        "unit": "d",
        "opening": {},
        "cap": "",
        "annual": {
          "2027": {
            "entitlement": "28",
            "carry": "0",
            "correction": "0",
            "carry_override": false
          }
        },
        "annual_enabled": true,
        "carry_forward": false,
        "overflow_id": "",
        "overflow_mode": "partial",
        "factor": "1",
        "display_divisor": "",
        "paid_shift_hours": "8",
        "opening_value": "28",
        "balance": "28.0000",
        "whole_units": null,
        "remainder": null,
        "annual_values": {
          "entitlement": "28",
          "carry": "0",
          "correction": "0",
          "carry_override": false
        },
        "used": "0",
        "paid_hours": "0",
        "paid_shifts": "0",
        "paid_remainder": "0"
      }
    ],
    "paid_hours_total": "0",
    "rows": [],
    "voided_rows": [],
    "warnings": [],
    "confirmed_count": 0,
    "year_end_projection": {
      "year": 2027,
      "carry_in_projection": {},
      "complete_calendar": true,
      "planned_bookings": 2,
      "future_bookings": [
        {
          "date": "2027-07-12",
          "account_id": "leave",
          "amount": "-1",
          "label": "Fiktiver Urlaubstag",
          "paid_direct": false
        },
        {
          "date": "2027-07-13",
          "account_id": "leave",
          "amount": "-1",
          "label": "Fiktiver Urlaubstag",
          "paid_direct": false
        }
      ],
      "skipped_future": [],
      "accounts": [
        {
          "id": "time",
          "name": "Arbeitszeitkonto",
          "unit": "h",
          "annual_enabled": false,
          "current": "20.0000",
          "year_end": "20.0000",
          "paid_hours_current": "0",
          "paid_hours_year_end": "0"
        },
        {
          "id": "leave",
          "name": "Urlaubstage",
          "unit": "d",
          "annual_enabled": true,
          "current": "28.0000",
          "year_end": "26.0000",
          "paid_hours_current": "0",
          "paid_hours_year_end": "0"
        }
      ]
    },
    "diagnostics": {
      "revision": 0,
      "year": 2027,
      "active_entries": [],
      "voided_entries": [],
      "ledger_rows": []
    }
  }
};
