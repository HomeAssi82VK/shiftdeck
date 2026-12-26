"""ShiftDeck finance ledger: deterministic Decimal math; no Home Assistant imports.

A posting is immutable after booking; corrections are posted by explicitly voiding
old records and adding a replacement. Forecast schedule never changes actual balances.
"""
from __future__ import annotations
from datetime import date
from decimal import Decimal, InvalidOperation, ROUND_DOWN
import re
from typing import Any

ID = re.compile(r'^[A-Za-z0-9_-]{1,40}$')
DAY = re.compile(r'^\d{4}-\d{2}-\d{2}$')
YEAR = re.compile(r'^20\d{2}$')
Q = Decimal('0.0001')


def decimal(value: Any, *, allow_empty=False, limit=10000000) -> Decimal | None:
    if value is None or (allow_empty and value == ''):
        return None
    if isinstance(value, bool) or not isinstance(value, (str, int, float, Decimal)):
        raise ValueError('Ungültiger Zahlenwert')
    try:
        d = Decimal(str(value).strip().replace(',', '.'))
    except (InvalidOperation, ValueError) as exc:
        raise ValueError('Ungültiger Dezimalwert') from exc
    if not d.is_finite() or abs(d) > limit or d != d.quantize(Q):
        raise ValueError('Zahlenwert außerhalb des Bereichs oder mehr als 4 Nachkommastellen')
    return d


def amount(value: Any) -> str:
    d = decimal(value)
    return format(d, 'f')


def datekey(value: Any):
    if not isinstance(value, str) or not DAY.fullmatch(value):
        raise ValueError('Ungültiges Buchungsdatum')
    try:
        dt = date.fromisoformat(value)
    except ValueError as exc:
        raise ValueError('Ungültiges Buchungsdatum') from exc
    if not 2020 <= dt.year <= 2100:
        raise ValueError('Buchungsjahr außerhalb des Bereichs')
    return value


def validate_finance(raw: Any, type_ids: set[str]) -> dict[str, Any]:
    """Safely sanitize untrusted profile.finance. Old profiles become an empty ledger."""
    if raw is None:
        raw = {}
    if not isinstance(raw, dict):
        raise ValueError('Ungültiges Statistikmodul')
    accounts = raw.get('accounts', [])
    rules = raw.get('rules', [])
    entries = raw.get('entries', [])
    confirmations = raw.get('confirmations', {})
    auto_enabled = raw.get('auto_enabled', False)
    auto_from = raw.get('auto_from', '')
    auto_posted = raw.get('auto_posted', {})
    if not isinstance(auto_enabled, bool) or not isinstance(auto_from, str) or not isinstance(auto_posted,dict) or len(auto_posted)>10000:
        raise ValueError('Ungültige automatische Buchungseinstellung')
    if auto_from: datekey(auto_from)
    if auto_enabled and not auto_from:
        raise ValueError('Bitte Startdatum für automatische Buchungen festlegen')
    for day, signature in auto_posted.items():
        datekey(day)
        if not isinstance(signature,str) or len(signature)>512:
            raise ValueError('Ungültiger automatischer Buchungsstatus')
    if not isinstance(accounts, list) or len(accounts)>35:
        raise ValueError('Maximal 35 Zeit- und Freizeitkonten')
    if not isinstance(rules, list) or len(rules)>300:
        raise ValueError('Ungültige Buchungsregeln')
    if not isinstance(entries, list) or len(entries)>12000:
        raise ValueError('Zu viele Buchungen')
    if not isinstance(confirmations, dict) or len(confirmations)>3700:
        raise ValueError('Zu viele bestätigte Tage')
    clean_acc=[]; aids=set()
    for a in accounts:
        if not isinstance(a, dict):
            raise ValueError('Ungültiges Konto')
        aid, name, unit = a.get('id'), a.get('name'), a.get('unit','h')
        if not isinstance(aid,str) or not ID.fullmatch(aid) or aid in aids or not isinstance(name,str) or not 1<=len(name.strip())<=80 or unit not in ('h','d','shift'):
            raise ValueError('Ungültige Kontobezeichnung oder Einheit')
        aids.add(aid)
        opening=a.get('opening',{})
        if not isinstance(opening,dict) or len(opening)>81:
            raise ValueError('Ungültige Jahresüberträge')
        fixed_open={}
        for year, val in opening.items():
            if not isinstance(year,str) or not YEAR.fullmatch(year) or not 2020<=int(year)<=2100:
                raise ValueError('Ungültiges Übertragsjahr')
            fixed_open[year]=amount(val)
        annual_enabled=a.get('annual_enabled',False)
        if not isinstance(annual_enabled,bool):raise ValueError('Ungültige Kontingentart')
        carry_forward=a.get('carry_forward',False)
        if not isinstance(carry_forward,bool):raise ValueError('Ungültige Einstellung zur Restübernahme')
        annual=a.get('annual',{})
        if not isinstance(annual,dict) or len(annual)>81:raise ValueError('Ungültige Jahreskontingente')
        clean_annual={}
        for year,values in annual.items():
            if not isinstance(year,str) or not YEAR.fullmatch(year) or not 2020<=int(year)<=2100 or not isinstance(values,dict):
                raise ValueError('Ungültiges Kontingentjahr')
            clean_annual[year]={**{key:amount(values.get(key,'0')) for key in ('entitlement','carry','correction')},'carry_override': bool(values.get('carry_override',False))}
        cap=a.get('cap','')
        capstr='' if cap in ('',None) else amount(cap)
        if capstr and Decimal(capstr)<0:
            raise ValueError('Kontogrenze darf nicht negativ sein')
        overflow=a.get('overflow_id','') or ''
        mode=a.get('overflow_mode','partial')
        factor=a.get('factor','1')
        display_divisor=a.get('display_divisor','')
        paid_shift_hours=a.get('paid_shift_hours','8')
        f=decimal(factor)
        if f<=0:
            raise ValueError('Umrechnungsfaktor muss positiv sein')
        divisor='' if display_divisor in ('',None) else amount(display_divisor)
        if divisor and Decimal(divisor)<=0:
            raise ValueError('Anzeige-Teiler muss positiv sein')
        paid_shift=decimal(paid_shift_hours)
        if paid_shift<=0:
            raise ValueError('Mehrarbeitsschicht muss mehr als 0 Stunden haben')
        if mode not in ('partial','whole'):
            raise ValueError('Ungültige Überlaufregel')
        clean_acc.append({'id':aid,'name':name.strip(),'unit':unit,'opening':fixed_open,
                          'cap':capstr,'annual':clean_annual,'annual_enabled':annual_enabled,'carry_forward':carry_forward,'overflow_id':overflow,'overflow_mode':mode,
                          'factor':amount(factor),'display_divisor':divisor,'paid_shift_hours':amount(paid_shift_hours)})
    for a in clean_acc:
        if a['overflow_id'] and (a['overflow_id'] not in aids or a['overflow_id']==a['id']):
            raise ValueError('Ungültiges Überlaufkonto')
    # For simplicity, prevent chained overflows; no partial value should vanish.
    for a in clean_acc:
        if a['overflow_id'] and next(x for x in clean_acc if x['id']==a['overflow_id'])['overflow_id']:
            raise ValueError('Überlaufketten sind nicht erlaubt')
    clean_rules=[]; rids=set()
    for r in rules:
        if not isinstance(r,dict):
            raise ValueError('Ungültige Schicht-Buchungsregel')
        rid,tid,aid=r.get('id'),r.get('type_id'),r.get('account_id')
        if not isinstance(rid,str) or not ID.fullmatch(rid) or rid in rids or tid not in type_ids or aid not in aids:
            raise ValueError('Ungültige Buchungsregel-Zuordnung')
        rids.add(rid)
        paid_direct=r.get('paid_direct',False)
        if not isinstance(paid_direct,bool):
            raise ValueError('Ungültige Mehrarbeitseinstellung')
        if paid_direct and (next(a for a in clean_acc if a['id']==aid)['unit']!='h' or decimal(r.get('amount','0'))<0):
            raise ValueError('Direkte Mehrarbeit braucht ein Stundenkonto und eine positive Stundenangabe')
        clean_rules.append({'id':rid,'type_id':tid,'account_id':aid,'amount':amount(r.get('amount','0')),
                            'label':str(r.get('label',''))[:80], 'paid_direct':paid_direct})
    clean_entries=[]; eids=set()
    for e in entries:
        if not isinstance(e,dict) or not isinstance(e.get('id'),str) or not ID.fullmatch(e['id']) or e['id'] in eids:
            raise ValueError('Ungültige Buchungs-ID')
        eids.add(e['id'])
        account_id=e.get('account_id')
        if account_id not in aids:
            raise ValueError('Buchung verweist auf nicht vorhandenes Konto')
        origin=e.get('origin','manual')
        if origin not in ('manual','shift','extra'):
            raise ValueError('Ungültige Buchungsherkunft')
        label=e.get('label','')
        if not isinstance(label,str) or not 1<=len(label.strip())<=120:
            raise ValueError('Ungültiger Buchungsgrund')
        source=e.get('source_day','')
        if source:
            datekey(source)
        clean_entries.append({'id':e['id'],'date':datekey(e.get('date')),
                              'account_id':account_id,'amount':amount(e.get('amount','0')),
                              'label':label.strip(),'origin':origin,'source_day':source,
                              'void':bool(e.get('void',False)),'paid_direct':bool(e.get('paid_direct',False))})
    clean_confirm={}
    for day, info in confirmations.items():
        datekey(day)
        if not isinstance(info,dict):
            raise ValueError('Ungültige Tagesbestätigung')
        tid=info.get('type_id','')
        if tid not in type_ids:
            raise ValueError('Bestätigter Schichttyp existiert nicht mehr')
        clean_confirm[day]={'type_id':tid}
    return {'accounts':clean_acc,'rules':clean_rules,'entries':clean_entries,
            'confirmations':clean_confirm,'auto_enabled':auto_enabled,'auto_from':auto_from,'auto_posted':dict(auto_posted)}


def calculate(raw: dict[str,Any], year: int, *, previous_balances: dict[str,Any] | None = None) -> dict[str,Any]:
    """Return a read-only audited ledger. Overflow is a derived secondary entry."""
    if not 2020<=year<=2100:
        raise ValueError('Ungültiges Statistikjahr')
    accounts=raw.get('accounts',[])
    a_by_id={a['id']:a for a in accounts}
    # Work-time accounts are continuous. Yearly opening values are only
    # migration anchors in the FIRST year with a configured opening value;
    # later years always carry the effective prior balance forward.
    needs_previous = year>2020 and any(
        (a.get('annual_enabled') and a.get('carry_forward')) or
        (not a.get('annual_enabled') and any(int(y)<year for y in a.get('opening',{})))
        for a in accounts
    )
    previous = {}
    if needs_previous:
        previous_result=calculate(raw,year-1)
        previous={a['id']:decimal(a['balance']) for a in previous_result['accounts']}
    if previous_balances:
        previous.update({k:decimal(v) for k,v in previous_balances.items() if k in a_by_id})
    def beginning(a):
        if a.get('annual_enabled'):
            annual=a.get('annual',{}).get(str(year),{})
            # For annual entitlements, only the specifically opted-in rest rolls
            # forward, never the entire new yearly allowance. Negative rest
            # is not treated as a transferable entitlement.
            earlier_annual=any(int(y)<year for y in a.get('annual',{}))
            if a.get('carry_forward') and earlier_annual and not annual.get('carry_override',False):
                inherited=max(Decimal(0),previous.get(a['id'],Decimal(0)))
            else:
                # First configured year may include a manual historical carry-in.
                inherited=decimal(annual.get('carry','0'))
            return decimal(annual.get('entitlement','0'))+inherited+decimal(annual.get('correction','0'))
        # Use one opening anchor. An old 0-hour entry in a later year must
        # never silently wipe a running work-time balance at New Year.
        openings=a.get('opening',{})
        anchor=min((int(y) for y in openings),default=None)
        if anchor is not None and year==anchor:
            return decimal(openings[str(year)])
        if anchor is not None and year<anchor:
            return Decimal(0)
        return previous.get(a['id'],Decimal(0))
    balances={a['id']:beginning(a) for a in accounts}
    start={k:amount(v) for k,v in balances.items()}
    rows=[]; warnings=[]; paid={a['id']:Decimal(0) for a in accounts}
    voided=[e for e in raw.get('entries',[]) if e['date'].startswith(f'{year}-') and e.get('void')]
    dated=[e for e in raw.get('entries',[]) if e['date'].startswith(f'{year}-') and not e.get('void')]
    for e in sorted(dated,key=lambda t:t['date']):
        aid=e['account_id'];acc=a_by_id[aid];v=decimal(e['amount']);applied=v;spill=Decimal(0)
        if e.get('paid_direct'):
            if acc['unit'] != 'h' or v<0:raise ValueError('Direkte Mehrarbeit benötigt ein Stundenkonto und positive Stunden')
            paid[aid]+=v
            rows.append({'id':e['id']+'-paid','date':e['date'],'account_id':'__paid__',
                'source_account_id':aid,'label':'Bezahlte Mehrarbeit: '+e['label'],
                'origin':'paid','amount':amount(v),'balance':'','source_amount':amount(v),
                'overflow':True,'paid_direct':True})
            continue
        cap=decimal(acc['cap'],allow_empty=True)
        if v>0 and cap is not None:
            space=max(Decimal(0),cap-balances[aid])
            if v>space:
                if acc['overflow_mode']=='whole':
                    applied=Decimal(0);spill=v
                else:
                    applied=space;spill=v-space
        balances[aid]+=applied
        rows.append({'id':e['id'],'date':e['date'],'account_id':aid,'label':e['label'],
                     'origin':e['origin'],'amount':amount(applied),'balance':amount(balances[aid]),'source_amount':e['amount'],'overflow':False})
        if spill:
            if acc['unit']=='h': paid[aid]+=spill
            dest_id=acc['overflow_id']
            if dest_id:
                factor=decimal(acc['factor']);dest_val=spill/factor
                # Preserve values beyond the displayed 4 decimals in Decimal accumulator;
                # presentation is rounded only at the boundary.
                balances[dest_id]+=dest_val
                rows.append({'id':e['id']+'-overflow','date':e['date'],'account_id':dest_id,
                             'label':f"Überlauf: {e['label']}",'origin':'overflow',
                             'amount':str(dest_val.quantize(Q)),'balance':str(balances[dest_id].quantize(Q)),
                             'source_amount':str(spill),'overflow':True})
            elif acc['unit']=='h':
                rows.append({'id':e['id']+'-paid','date':e['date'],'account_id':'__paid__',
                    'source_account_id':aid,'label':'Bezahlte Mehrarbeit: '+e['label'],
                    'origin':'paid','amount':amount(spill),'balance':'',
                    'source_amount':amount(spill),'overflow':True})
            else:
                warnings.append({'date':e['date'],'account_id':aid,'hours':amount(spill),
                                 'message':'Kontogrenze erreicht: Für dieses Nicht-Stundenkonto ist kein Zielkonto hinterlegt.'})
    return {'year':year,'accounts':[
        {**a,'opening_value':start[a['id']], 'balance':str(balances[a['id']].quantize(Q)),
         'whole_units':str((balances[a['id']]/decimal(a['display_divisor'])).to_integral_value(rounding=ROUND_DOWN)) if a['display_divisor'] else None,
         'remainder':str((balances[a['id']] % decimal(a['display_divisor'])).quantize(Q)) if a['display_divisor'] else None,
         'annual_values':{**(a.get('annual',{}).get(str(year)) or {}),'carry':amount((max(Decimal(0),previous.get(a['id'],Decimal(0))) if any(int(y)<year for y in a.get('annual',{})) else decimal((a.get('annual',{}).get(str(year)) or {}).get('carry','0'))) if a.get('carry_forward') and not (a.get('annual',{}).get(str(year)) or {}).get('carry_override',False) else decimal((a.get('annual',{}).get(str(year)) or {}).get('carry','0')))} if a.get('annual_enabled') else None,
         'used':amount(sum((-decimal(e['amount']) for e in dated if e['account_id']==a['id'] and decimal(e['amount'])<0), Decimal(0))),
         'paid_hours':amount(paid[a['id']]),
         'paid_shifts':str((paid[a['id']]/decimal(a.get('paid_shift_hours','8'))).to_integral_value(rounding=ROUND_DOWN)),
         'paid_remainder':amount(paid[a['id']] % decimal(a.get('paid_shift_hours','8')))}
        for a in accounts],
        'paid_hours_total': amount(sum(paid.values(),Decimal(0))),
        'rows':rows,'voided_rows':voided,'warnings':warnings,'confirmed_count':sum(1 for d in raw.get('confirmations',{}) if d.startswith(str(year)))}
