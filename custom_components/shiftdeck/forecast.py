"""Read-only year-end projection from booked ledger and known future shifts.

If a linked calendar has not loaded to December 31, `complete_calendar` is false;
missing events never cause invented shifts. Booked values are never modified.
"""
from __future__ import annotations
from datetime import timedelta, datetime, time, date
from decimal import Decimal
from .finance import calculate, amount
from .schedule import resolve, start_end


def project_year_end(profile, event_index, now, timezone, *, complete_calendar=True, year=None):
    year=now.year if year is None else year
    fin=profile.get('finance',{})
    prior_balances=None
    if year>now.year:
        # The carry-in for a future year follows the PROJECTED end of the previous
        # year, including still planned time off, never today's unspent balance.
        prior=project_year_end(profile,event_index,now,timezone,complete_calendar=complete_calendar,year=year-1)
        prior_balances={a['id']:a['year_end'] for a in prior['accounts']}
    current=calculate(fin,year,previous_balances=prior_balances)
    projected={**fin,'entries':list(fin.get('entries',[]))}
    existing={e.get('source_day') for e in fin.get('entries',[])
              if not e.get('void') and e.get('source_day') and e.get('origin') in ('shift','extra')}
    confirmed=set(fin.get('confirmations',{}))
    posted=set(fin.get('auto_posted',{}))
    rules=fin.get('rules',[])
    # Forecast future years with the remaining current-year shifts included:
    # continuous AZK and explicitly transferable annual balances depend on them.
    first=now.date()
    total_days=max(0,(date(year+1,1,1)-first).days)
    added=0
    future_bookings=[]
    skipped_future=[]
    for offset in range(total_days):
        day=first+timedelta(days=offset)
        key=day.isoformat()
        if key in existing or key in confirmed or key in posted:
            if day.year==year and len(skipped_future)<150:
                skipped_future.append({'date':key,'reason':'bereits gebucht/bestätigt'})
            continue
        item=resolve(profile,day,event_index,timezone=timezone)
        if not item:continue
        bounds=start_end(item,day,timezone)
        end=bounds[1] if bounds else datetime.combine(day+timedelta(days=1),time.min,tzinfo=timezone)
        if end<=now:continue
        candidates=[(r['account_id'],r['amount'],r.get('label') or item['name'],bool(r.get('paid_direct')))
                    for r in rules if r['type_id']==item['id']]
        extra=profile.get('overrides',{}).get(key,{}).get('extra')
        if extra and extra.get('account_id'):
            candidates.append((extra['account_id'],amount(extra['hours']),extra['label'],False))
        for i,(aid,qty,label,paid_direct) in enumerate(candidates):
            projected['entries'].append({'id':f'projection_{key}_{i}',
                'date':key,'account_id':aid,'amount':qty,'label':label,'origin':'shift',
                'source_day':key,'void':False,'paid_direct':paid_direct})
            if day.year==year:added+=1
            if day.year==year and len(future_bookings)<500:
                future_bookings.append({'date':key,'account_id':aid,'amount':str(qty),
                     'label':label,'paid_direct':paid_direct})
    result=calculate(projected,year,previous_balances=prior_balances)
    now_accounts={a['id']:a for a in current['accounts']}
    return {
        'year':year,'carry_in_projection':prior_balances or {},'complete_calendar':bool(complete_calendar),'planned_bookings':added,
        'future_bookings':future_bookings,'skipped_future':skipped_future,
        'accounts':[{ 'id':a['id'],'name':a['name'],'unit':a['unit'],
            'annual_enabled':a.get('annual_enabled',False),
            'current':now_accounts[a['id']]['balance'], 'year_end':a['balance'],
            'paid_hours_current':now_accounts[a['id']].get('paid_hours','0'),
            'paid_hours_year_end':a.get('paid_hours','0')}
          for a in result['accounts']]
    }
