"""ShiftDeck shared, persistent profile and shift override storage.

Enable with `shiftdeck:` in configuration.yaml. No external calendar writes.
"""
from __future__ import annotations

import asyncio
import copy
import json
import math
import re
import secrets
from pathlib import Path
from .finance import validate_finance, calculate
from typing import Any

try:
    import probatio as vol  # Home Assistant 2026.9+
except ImportError:
    import voluptuous as vol  # HA 2026.8 and older

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType

DOMAIN = "shiftdeck"
STORAGE_VERSION = 1
STORAGE_KEY = "shiftdeck.profiles"
MAX_PAYLOAD_BYTES = 4_000_000
PROFILE_RE = re.compile(r"^[A-Za-z0-9_-]{1,40}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
HEX_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

DEFAULT_TYPES: list[dict[str, Any]] = [
    {"id": "f", "name": "Frühschicht", "short": "F", "color": "#4dd8fa", "match": "Früh,Frueh,Frühschicht,F", "start": "", "end": ""},
    {"id": "m", "name": "Mittagschicht", "short": "M", "color": "#ffbc65", "match": "Mittag,Spät,Spaet,Mittagschicht,M", "start": "", "end": ""},
    {"id": "n", "name": "Nachtschicht", "short": "N", "color": "#bb96ff", "match": "Nacht,Nachtschicht,N", "start": "", "end": ""},
    {"id": "r", "name": "Ruhetag", "short": "R", "color": "#76869f", "match": "Ruhe,Ruhetag,Frei", "start": "", "end": ""},
    {"id": "u", "name": "Urlaub", "short": "U", "color": "#5ee3b5", "match": "Urlaub", "start": "", "end": ""},
]


def default_profile() -> dict[str, Any]:
    """Return a fresh baseline profile."""
    return {"revision": 0, "types": copy.deepcopy(DEFAULT_TYPES),
            "settings": {"prefer_calendar": False, "holiday_calendar": "", "calendar_entity": "", "calendar_enabled": False, "yearly_manual_start": None}, "overrides": {},
            "cycle": {"mode": "calendar", "anchor": "", "steps": []}, "plans": {}, "repeat_rules": [],
            "finance": {"accounts": [], "rules": [], "entries": [], "confirmations": {}, "auto_enabled": False, "auto_from": "", "auto_posted": {}}}


def validate_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """Validate client-supplied data before persisting on disk."""
    if len(json.dumps(payload, ensure_ascii=False)) > MAX_PAYLOAD_BYTES:
        raise ValueError("Profil ist zu groß")
    types = payload.get("types")
    overrides = payload.get("overrides")
    settings = payload.get("settings", {})
    cycle = payload.get("cycle", {"mode": "calendar", "anchor": "", "steps": []})
    plans = payload.get("plans", {})
    repeat_rules = payload.get("repeat_rules", [])
    if not isinstance(types, list) or len(types) > 100:
        raise ValueError("Ungültige Schichttypen (max. 100)")
    if not isinstance(overrides, dict) or len(overrides) > 3700:
        raise ValueError("Ungültige Tageskorrekturen (max. 3700)")
    if not isinstance(settings, dict):
        raise ValueError("Ungültige Einstellungen")
    holiday_calendar = settings.get('holiday_calendar', '')
    if (not isinstance(holiday_calendar, str) or len(holiday_calendar)>128 or
            (holiday_calendar and not re.fullmatch(r'calendar\.[a-z0-9_]+', holiday_calendar))):
        raise ValueError('Ungültiger Feiertagskalender')
    calendar_entity=settings.get('calendar_entity','')
    if not isinstance(calendar_entity,str) or (calendar_entity and not re.fullmatch(r'calendar\.[a-z0-9_]+',calendar_entity)):
        raise ValueError('Ungültiger Schichtkalender')
    if settings.get('calendar_enabled') and not calendar_entity:
        raise ValueError('Externer Schichtkalender ist aktiviert, aber nicht ausgewählt')
    manual_start = settings.get('yearly_manual_start')
    if manual_start is not None and (isinstance(manual_start, bool) or not isinstance(manual_start, int)
                                     or manual_start < 2020 or manual_start > 2100):
        raise ValueError('Ungültiges Startjahr der Jahresplanung')
    cleaned_types = []
    ids = set()
    for t in types:
        if not isinstance(t, dict):
            raise ValueError("Ungültiger Schichttyp")
        ident = t.get("id", "")
        name = t.get("name", "")
        short = t.get("short", "")
        color = t.get("color", "")
        match = t.get("match", "")
        start = t.get("start", "")
        end = t.get("end", "")
        repeat_days=t.get('repeat_days',0)
        if isinstance(repeat_days,bool) or not isinstance(repeat_days,int) or not 0<=repeat_days<=3660:
            raise ValueError('Ungültige Standardwiederholung')
        if (not isinstance(ident, str) or not PROFILE_RE.fullmatch(ident)
                or ident in ids or not isinstance(name, str) or not name.strip()
                or len(name) > 80 or not isinstance(short, str) or len(short) > 12
                or not isinstance(color, str) or not HEX_RE.fullmatch(color)
                or not isinstance(match, str) or len(match) > 500
                or not isinstance(start, str) or (start and not TIME_RE.fullmatch(start))
                or not isinstance(end, str) or (end and not TIME_RE.fullmatch(end))):
            raise ValueError(f"Ungültiger Typ: {ident}")
        ids.add(ident)
        cleaned_types.append({"id": ident, "name": name.strip(), "short": short.strip(),
                              "color": color, "match": match, "start": start, "end": end, "repeat_days": repeat_days})
    cleaned_overrides = {}
    for day, entry in overrides.items():
        if not isinstance(day, str) or not DATE_RE.fullmatch(day) or not isinstance(entry, dict):
            raise ValueError("Ungültige Tageskorrektur")
        if entry.get('skip') is True:
            if entry.get('type_id', '') != '':
                raise ValueError(f'Ungültige Löschmarkierung am {day}')
            cleaned_overrides[day] = {'type_id': '', 'start': '', 'end': '',
                'time_mode': 'profile', 'note': '', 'next_day': False, 'skip': True}
            continue
        kind = entry.get("type_id", "")
        start = entry.get("start", "")
        end = entry.get("end", "")
        note = entry.get("note", "")
        next_day = entry.get("next_day", False)
        # Existing entries without a mode keep their manually entered times.
        # Blank legacy entries inherit their selected shift type defaults.
        inherited_legacy = (not start and not end) or any(
            t["id"] == kind and start == t["start"] and end == t["end"] for t in cleaned_types
        )
        time_mode = entry.get("time_mode", "profile" if inherited_legacy else "custom")
        if (time_mode not in ("profile", "custom")):
            raise ValueError(f"Ungültiger Zeitmodus am {day}")
        if (kind not in ids or not isinstance(start, str) or (start and not TIME_RE.fullmatch(start))
                or not isinstance(end, str) or (end and not TIME_RE.fullmatch(end))
                or not isinstance(note, str) or len(note) > 400
                or not isinstance(next_day, bool)):
            raise ValueError(f"Ungültige Korrektur am {day}")
        extra = entry.get("extra")
        cleaned_extra = None
        if extra is not None:
            if not isinstance(extra, dict):
                raise ValueError(f"Ungültige Zusatzbuchung am {day}")
            label, hours = extra.get("label"), extra.get("hours")
            if (not isinstance(label, str) or not label.strip() or len(label) > 80
                    or isinstance(hours, bool) or not isinstance(hours, (int, float))
                    or not math.isfinite(hours) or abs(hours) > 1000
                    or abs(hours - round(hours, 4)) > 1e-9):
                raise ValueError(f"Ungültige Zusatzbuchung am {day}")
            account_id = extra.get('account_id', '') or ''
            if not isinstance(account_id, str) or (account_id and not PROFILE_RE.fullmatch(account_id)):
                raise ValueError(f'Ungültige Kontozuordnung am {day}')
            cleaned_extra = {"label": label.strip(), "hours": round(float(hours), 4), "account_id": account_id}
        cleaned_overrides[day] = {"type_id": kind, "start": start, "end": end,
                                  "time_mode": time_mode, "note": note, "next_day": next_day}
        if cleaned_extra is not None:
            cleaned_overrides[day]["extra"] = cleaned_extra
    if not isinstance(cycle, dict):
        raise ValueError("Ungültiger Schichtplan")
    mode, anchor, steps = cycle.get("mode", "calendar"), cycle.get("anchor", ""), cycle.get("steps", [])
    if mode not in ("calendar", "cycle", "hybrid") or not isinstance(anchor, str) or (anchor and not DATE_RE.fullmatch(anchor)):
        raise ValueError("Ungültiger Schichtplanmodus oder Startdatum")
    if not isinstance(steps, list) or len(steps) > 366 or any(not isinstance(step, str) or step not in ids for step in steps):
        raise ValueError("Ungültige Schichtfolge")
    if mode != "calendar" and (not anchor or not steps):
        raise ValueError("Ein aktiver Schichtplan benötigt Startdatum und Folge")
    if anchor:
        from datetime import date
        try:
            date.fromisoformat(anchor)
        except ValueError as exc:
            raise ValueError("Ungültiges Startdatum") from exc
    if not isinstance(plans, dict) or len(plans) > 81:
        raise ValueError('Ungültige Jahrespläne')
    checked_plans = {}
    from datetime import date
    for year, item in plans.items():
        if not isinstance(year, str) or not re.fullmatch(r'20\d{2}', year) or not 2020 <= int(year) <= 2100:
            raise ValueError('Ungültiges Planungsjahr')
        if not isinstance(item, dict):
            raise ValueError(f'Ungültiger Jahresplan für {year}')
        p_mode, p_anchor, p_steps = item.get('mode','calendar'), item.get('anchor',''), item.get('steps',[])
        if p_mode not in ('calendar','cycle','hybrid') or not isinstance(p_anchor,str):
            raise ValueError(f'Ungültiger Plan für {year}')
        try:
            date.fromisoformat(p_anchor)
        except (ValueError, TypeError) as exc:
            raise ValueError(f'Ungültiges Referenzdatum für {year}') from exc
        if (not isinstance(p_steps,list) or len(p_steps)>366 or
            any(not isinstance(s,str) or s not in ids for s in p_steps) or
            (p_mode!='calendar' and not p_steps)):
            raise ValueError(f'Ungültige Folge für {year}')
        checked_plans[year] = {'mode':p_mode,'anchor':p_anchor,'steps':p_steps}
    if not isinstance(repeat_rules, list) or len(repeat_rules) > 300:
        raise ValueError("Ungültige Wiederholungen (max. 300)")
    seen_rules = set()
    cleaned_rules = []
    for rule in repeat_rules:
        if not isinstance(rule, dict):
            raise ValueError("Ungültige Wiederholungsregel")
        rid = rule.get("id", "")
        anchor = rule.get("anchor", "")
        kind = rule.get("type_id", "")
        interval = rule.get("every_days", 0)
        until = rule.get('until', '')
        time_mode = rule.get("time_mode", "profile")
        start = rule.get("start", "")
        end = rule.get("end", "")
        if (not isinstance(rid, str) or not PROFILE_RE.fullmatch(rid) or rid in seen_rules
                or (until and (not isinstance(until,str) or not DATE_RE.fullmatch(until) or until<anchor or until[:4]!=anchor[:4]))
                or kind not in ids or isinstance(interval, bool) or not isinstance(interval, int)
                or not 1 <= interval <= 3660 or time_mode not in ("profile", "custom")
                or not isinstance(start, str) or (start and not TIME_RE.fullmatch(start))
                or not isinstance(end, str) or (end and not TIME_RE.fullmatch(end))
                or bool(start) != bool(end)):
            raise ValueError("Ungültige Wiederholungsregel")
        try:
            begin = date.fromisoformat(anchor)
        except (ValueError, TypeError) as exc:
            raise ValueError("Ungültiges Wiederholungsdatum") from exc
        if not 2020 <= begin.year <= 2100:
            raise ValueError("Ungültiges Wiederholungsdatum")
        # Older profiles may contain an 'until' date. It is intentionally
        # ignored: v0.1.9 repeats independently for each day without an end.
        seen_rules.add(rid)
        cleaned_rules.append({"id": rid, "anchor": anchor,
                              "every_days": interval, "type_id": kind,
                              "time_mode": time_mode, "start": start if time_mode == "custom" else "",
                              "end": end if time_mode == "custom" else "", "until":until})
    finance = validate_finance(payload.get('finance', {}), ids)
    for day, e in cleaned_overrides.items():
        if e.get('extra') and e['extra'].get('account_id','') and not any(a['id']==e['extra']['account_id'] for a in finance['accounts']):
            raise ValueError(f'Zusatzzeit am {day} verweist auf ein unbekanntes Konto')
    return {"types": cleaned_types, "overrides": cleaned_overrides,
            "settings": {"prefer_calendar": bool(settings.get("prefer_calendar", False)),
                         "holiday_calendar": holiday_calendar, "calendar_entity": calendar_entity, "calendar_enabled": bool(settings.get("calendar_enabled",False)), "yearly_manual_start": manual_start},
            "cycle": {"mode": mode, "anchor": anchor, "steps": steps},
            "plans": checked_plans, "repeat_rules": cleaned_rules, "finance": finance}


def record_diagnostic(hass, level: str, message: str) -> None:
    # Short, memory-only operational error history: it does not change the
    # persisted profile revision or contain account credentials.
    from datetime import datetime, timezone
    manager=hass.data.get(DOMAIN, {})
    events=manager.setdefault('diagnostic_events', [])
    events.append({'at': datetime.now(timezone.utc).isoformat(),
                   'level': str(level)[:12], 'message': str(message)[:400]})
    del events[:-100]


@websocket_api.websocket_command({
    vol.Required("type"): "shiftdeck/get_profile",
    vol.Required("profile"): str,
})
@websocket_api.async_response
async def ws_get_profile(hass: HomeAssistant, connection: websocket_api.ActiveConnection,
                         msg: dict[str, Any]) -> None:
    """Return persistent profile shared across devices."""
    key = msg["profile"]
    if not PROFILE_RE.fullmatch(key):
        connection.send_error(msg["id"], "invalid_profile", "Ungültige Profilkennung")
        return
    saved = hass.data[DOMAIN]["data"].get(key)
    connection.send_result(msg["id"], copy.deepcopy(saved if saved else default_profile()))


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "shiftdeck/save_profile",
    vol.Required("profile"): str,
    vol.Required("expected_revision"): vol.All(int, vol.Range(min=0)),
    vol.Required("payload"): dict,
})
@websocket_api.async_response
async def ws_save_profile(hass: HomeAssistant, connection: websocket_api.ActiveConnection,
                          msg: dict[str, Any]) -> None:
    """Safely persist changes with optimistic revision checking."""
    key = msg["profile"]
    if not PROFILE_RE.fullmatch(key):
        connection.send_error(msg["id"], "invalid_profile", "Ungültige Profilkennung")
        return
    try:
        data = validate_payload(msg["payload"])
    except (ValueError, TypeError) as exc:
        record_diagnostic(hass, "error", "Profilvalidierung: " + str(exc))
        connection.send_error(msg["id"], "invalid_payload", str(exc))
        return
    manager = hass.data[DOMAIN]
    async with manager["lock"]:
        current = manager["data"].get(key, default_profile())
        if current.get("revision", 0) != msg["expected_revision"]:
            record_diagnostic(hass, "warning", "Speicherkonflikt: parallele Profiländerung")
            connection.send_error(msg["id"], "conflict", "Profil wurde zwischenzeitlich geändert. Bitte neu laden.")
            return
        new_data = {**data, "revision": current["revision"] + 1}
        manager["data"][key] = new_data
        try:
            await manager["store"].async_save(manager["data"])
        except Exception:
            manager["data"][key] = current
            raise
    if getattr(hass,'bus',None) is not None:
        hass.bus.async_fire('shiftdeck_profile_updated', {'profile':key})
    connection.send_result(msg["id"], {"revision": new_data["revision"]})


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required('type'): 'shiftdeck/save_day',
    vol.Required('profile'): str,
    vol.Required('day'): str,
    vol.Required('base_override'): dict,
    vol.Required('override'): dict,
    vol.Optional('book', default=False): bool,
    vol.Optional('manual_year', default=False): bool,
})
@websocket_api.async_response
async def ws_save_day(hass: HomeAssistant, connection: websocket_api.ActiveConnection,
                      msg: dict[str, Any]) -> None:
    """Save a day and its posting in one locked storage transaction."""
    from .finance import datekey
    from .posting import confirm_day, sync_extra
    key, day = msg['profile'], msg['day']
    if not PROFILE_RE.fullmatch(key):
        connection.send_error(msg['id'], 'invalid_profile', 'Ungültige Profilkennung')
        return
    try:
        datekey(day)
    except ValueError as exc:
        connection.send_error(msg['id'], 'invalid_day', str(exc))
        return
    manager = hass.data[DOMAIN]
    async with manager['lock']:
        current = manager['data'].get(key, default_profile())
        actual = current.get('overrides', {}).get(day, {})
        if actual != msg['base_override'] and actual != msg['override']:
            connection.send_error(msg['id'], 'conflict',
                'Dieser Tag wurde parallel geändert. Deine Eingaben bleiben erhalten; bitte den aktuellen Tag vergleichen.')
            return
        candidate = copy.deepcopy(current)
        candidate.setdefault('overrides', {})[day] = msg['override']
        if msg.get('manual_year'):
            settings = candidate.setdefault('settings', {})
            previous = settings.get('yearly_manual_start')
            settings['yearly_manual_start'] = min(previous, int(day[:4])) if isinstance(previous, int) else int(day[:4])
        try:
            new_data = validate_payload(candidate)
            entry = new_data['overrides'][day]
            if entry.get('skip'):
                raise ValueError('Ein gelöschter Tag kann hier nicht gebucht werden')
            finance = new_data['finance']
            if msg.get('book'):
                confirm_day(finance, day, entry['type_id'], entry.get('extra'))
            elif day in finance['confirmations'] or day in finance['auto_posted']:
                # Day saves update extra time without reapplying changed shift rules.
                sync_extra(finance, day, entry.get('extra'))
            new_data['finance'] = validate_finance(finance, {t['id'] for t in new_data['types']})
        except (ValueError, TypeError, KeyError) as exc:
            connection.send_error(msg['id'], 'invalid_day', str(exc))
            return
        new_data['revision'] = current.get('revision', 0) + 1
        manager['data'][key] = new_data
        try:
            await manager['store'].async_save(manager['data'])
        except Exception:
            manager['data'][key] = current
            raise
    if getattr(hass, 'bus', None) is not None:
        hass.bus.async_fire('shiftdeck_profile_updated', {'profile': key})
    connection.send_result(msg['id'], {'revision': new_data['revision'], 'profile': copy.deepcopy(new_data)})


@websocket_api.websocket_command({
    vol.Required('type'): 'shiftdeck/get_statistics',
    vol.Required('profile'): str,
    vol.Required('year'): vol.All(int, vol.Range(min=2020, max=2100)),
})
@websocket_api.async_response
async def ws_get_statistics(hass: HomeAssistant, connection: websocket_api.ActiveConnection,
                            msg: dict[str, Any]) -> None:
    key = msg['profile']
    if not PROFILE_RE.fullmatch(key):
        connection.send_error(msg['id'], 'invalid_profile', 'Ungültige Profilkennung')
        return
    saved = hass.data[DOMAIN]['data'].get(key, default_profile())
    try:
        financial = validate_finance(saved.get('finance',{}), {t['id'] for t in saved.get('types',[])})
        result = calculate(financial, msg['year'])
        runtime=hass.data[DOMAIN].get('runtime')
        # Calculate the live and projected balances from the SAME immutable
        # profile snapshot. Never attach a forecast cached by an earlier runtime
        # refresh: a deleted/voided manual posting would otherwise immediately
        # disappear from 'Ist', but remain inside the old projected balance.
        if runtime:
            from homeassistant.util import dt as dt_util
            from .schedule import events_index
            from .forecast import project_year_end
            now=dt_util.now().astimezone(runtime.tz)
            if msg['year']>=now.year:
                source=(saved.get('settings',{}).get('calendar_entity','') if saved.get('settings',{}).get('calendar_enabled') else '')
                same_source=(runtime._source==source)
                raw_events=(runtime._year_events if source and msg['year']==now.year else runtime._events) if same_source and msg['year']==now.year else []
                index=events_index(raw_events,runtime.tz)
                result['year_end_projection']=project_year_end(
                    {**saved,'finance':financial},index,now,runtime.tz,
                    complete_calendar=bool(not source or (same_source and msg['year']==now.year and runtime._year_complete)),year=msg['year'])
                # The next planning year's 'Rest Vorjahr' must incorporate
                # future scheduled annual deductions from the previous year.
                prior=result['year_end_projection'].get('carry_in_projection') or {}
                if prior:
                    result_current=calculate(financial,msg['year'],previous_balances=prior)
                    result_current['year_end_projection']=result['year_end_projection']
                    result=result_current
        # Auditable breakdown of the SAME finance snapshot used for current and
        # future balances. Voided entries are listed separately, never counted.
        projection=result.get('year_end_projection') or {}
        result['diagnostics']={
            'revision': saved.get('revision',0),
            'year': msg['year'],
            'calendar': (saved.get('settings',{}).get('calendar_entity','') if saved.get('settings',{}).get('calendar_enabled') else ''),
            'auto_enabled': financial.get('auto_enabled',False),
            'auto_from': financial.get('auto_from',''),
            'auto_processed': sorted(k for k in financial.get('auto_posted',{}) if k.startswith(str(msg['year']))),
            'active_entries': [e for e in financial.get('entries',[]) if e['date'].startswith(str(msg['year'])) and not e.get('void')],
            'voided_entries': [e for e in financial.get('entries',[]) if e['date'].startswith(str(msg['year'])) and e.get('void')],
            'ledger_rows': result['rows'],
            'projections': projection.get('accounts',[]),
            'future_bookings': projection.get('future_bookings',[]),
            'skipped_future': projection.get('skipped_future',[]),
            'complete_calendar': projection.get('complete_calendar',False) if projection else None,
            'warnings': result.get('warnings',[]),
            'operational_events': list(hass.data[DOMAIN].get('diagnostic_events',[]))[-100:]
        }
    except (ValueError, TypeError) as exc:
        record_diagnostic(hass, 'error', 'Statistik: '+str(exc))
        connection.send_error(msg['id'], 'invalid_finance', str(exc))
        return
    connection.send_result(msg['id'], result)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required('type'): 'shiftdeck/book_day',
    vol.Required('profile'): str,
    vol.Required('expected_revision'): vol.All(int, vol.Range(min=0)),
    vol.Required('day'): str,
    vol.Required('action'): vol.In(['confirm','cancel']),
    vol.Optional('type_id', default=''): str,
    vol.Optional('extra', default={}): dict,
})
@websocket_api.async_response
async def ws_book_day(hass: HomeAssistant, connection: websocket_api.ActiveConnection,
                      msg: dict[str, Any]) -> None:
    """Confirm snapshot of a particular day; never auto-post forecast time."""
    key = msg['profile']; day = msg['day']
    from .finance import datekey, decimal, amount
    if not PROFILE_RE.fullmatch(key):
        connection.send_error(msg['id'], 'invalid_profile', 'Ungültige Profilkennung')
        return
    try:
        datekey(day)
    except ValueError as exc:
        connection.send_error(msg['id'], 'invalid_day', str(exc))
        return
    manager = hass.data[DOMAIN]
    async with manager['lock']:
        current = manager['data'].get(key, default_profile())
        if current.get('revision', 0) != msg['expected_revision']:
            connection.send_error(msg['id'], 'conflict', 'Profil wurde zwischenzeitlich geändert')
            return
        new_data = copy.deepcopy(current)
        fin = validate_finance(new_data.get('finance',{}), {t['id'] for t in current.get('types',[])})
        # Soft-void old postings: retain an audit trail, without double booking.
        for entry in fin['entries']:
            if entry['source_day'] == day and entry['origin'] in ('shift','extra'):
                entry['void'] = True
        if msg['action'] == 'cancel':
            fin['confirmations'].pop(day,None)
        else:
            tid=msg['type_id']
            if tid not in {t['id'] for t in current.get('types',[])}:
                connection.send_error(msg['id'], 'invalid_type', 'Schichttyp nicht vorhanden')
                return
            fin['confirmations'][day]={'type_id':tid}
            rules=[r for r in fin['rules'] if r['type_id']==tid]
            generated=[{'account_id':r['account_id'],'amount':r['amount'],'label':r['label'] or f'Zeitbuchung {tid}', 'origin':'shift','paid_direct':r.get('paid_direct',False)} for r in rules]
            extra=msg['extra']
            if extra:
                aid=extra.get('account_id','')
                if not aid:
                    connection.send_error(msg['id'], 'unassigned_extra', 'Zusatzzeit hat noch kein zugeordnetes Zeitkonto')
                    return
                if aid:
                    if aid not in {a['id'] for a in fin['accounts'] if a['unit']=='h'}:
                        connection.send_error(msg['id'], 'invalid_account', 'Zusatzzeitkonto nicht vorhanden')
                        return
                    try:
                        delta=amount(extra.get('hours'))
                    except (ValueError,TypeError) as exc:
                        connection.send_error(msg['id'], 'invalid_extra', str(exc))
                        return
                    name=extra.get('label','Zusatzzeit')
                    if not isinstance(name,str) or not 1<=len(name.strip())<=80:
                        connection.send_error(msg['id'], 'invalid_extra', 'Ungültiger Buchungsgrund')
                        return
                    generated.append({'account_id':aid,'amount':delta,'label':name,'origin':'extra'})
            for item in generated:
                fin['entries'].append({'id':'b_'+secrets.token_hex(9),'date':day,
                    'account_id':item['account_id'],'amount':item['amount'],'label':item['label'],
                    'origin':item['origin'],'source_day':day,'void':False,'paid_direct':bool(item.get('paid_direct',False))})
        try:
            new_data['finance']=validate_finance(fin,{t['id'] for t in current.get('types',[])})
        except ValueError as exc:
            connection.send_error(msg['id'],'invalid_finance',str(exc))
            return
        new_data['revision']=current.get('revision',0)+1
        manager['data'][key]=new_data
        try:
            await manager['store'].async_save(manager['data'])
        except Exception:
            manager['data'][key]=current
            raise
    if getattr(hass,'bus',None) is not None:
        hass.bus.async_fire('shiftdeck_profile_updated', {'profile':key})
    connection.send_result(msg['id'],{'revision':new_data['revision']})


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Initialize persistent store and websocket handlers."""
    store = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    loaded = await store.async_load()
    hass.data[DOMAIN] = {"store": store, "data": loaded if isinstance(loaded, dict) else {},
                         "lock": asyncio.Lock()}
    # HACS integration installation also serves the Lovelace JS from the installed
    # custom_components directory; no separate /config/www deployment required.
    from homeassistant.components.http import StaticPathConfig
    static_file=Path(__file__).parent/'shiftdeck-card.js'
    await hass.http.async_register_static_paths([
        StaticPathConfig('/shiftdeck/shiftdeck-card.js',str(static_file),False),
    ])
    websocket_api.async_register_command(hass, ws_get_profile)
    websocket_api.async_register_command(hass, ws_save_profile)
    websocket_api.async_register_command(hass, ws_save_day)
    websocket_api.async_register_command(hass, ws_get_statistics)
    websocket_api.async_register_command(hass, ws_book_day)
    # Native entities, loaded automatically by the existing YAML integration.
    from homeassistant.helpers.discovery import async_load_platform
    hass.async_create_task(async_load_platform(hass,'sensor',DOMAIN,{},config))
    hass.async_create_task(async_load_platform(hass,'binary_sensor',DOMAIN,{},config))
    hass.async_create_task(async_load_platform(hass,'calendar',DOMAIN,{},config))
    return True
