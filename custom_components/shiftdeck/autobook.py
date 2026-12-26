"""Idempotent time-account postings for *completed* shifts.

No retrospective posting before the user's explicit cutoff. The caller supplies
calendar events, local clock and a bounded history horizon. Manual confirmations
have priority; edits to a completed automatic shift void and replace its posting.
"""
from __future__ import annotations
from datetime import timedelta, datetime, time
from .finance import amount
from .schedule import resolve, start_end
import json
import hashlib


def reconcile(profile, index, now, timezone, history_days=62):
    fin=profile.get('finance',{})
    if not fin.get('auto_enabled') or not fin.get('auto_from'):
        return False
    from datetime import date
    today=now.date()
    earliest=max(date.fromisoformat(fin['auto_from']), today-timedelta(days=history_days))
    rules=fin.get('rules',[])
    posted=fin.setdefault('auto_posted',{})
    modified=False
    for offset in range((today-earliest).days+1):
        day=earliest+timedelta(days=offset)
        daystr=day.isoformat()
        if daystr in fin.get('confirmations',{}):continue
        item=resolve(profile,day,index,timezone=timezone)
        bounds=start_end(item,day,timezone)
        finished=bounds[1]<=now if bounds else datetime.combine(day+timedelta(days=1),time(0),tzinfo=timezone)<=now
        if not finished:continue
        related=[r for r in rules if item and r['type_id']==item['id']]
        extra=profile.get('overrides',{}).get(daystr,{}).get('extra') if item else None
        postings=[(r['account_id'],r['amount'],r.get('label') or item['name'],'shift',bool(r.get('paid_direct'))) for r in related]
        if extra and extra.get('account_id'):
            postings.append((extra['account_id'],amount(extra['hours']),extra['label'],'extra',False))
        # Signature includes effective type, start/end and bookable amounts.
        signature=hashlib.sha256(json.dumps([item and item['id'],item and item['start'],item and item['end'],postings],ensure_ascii=False).encode()).hexdigest()[:32]
        if posted.get(daystr)==signature:continue
        prior=[e for e in fin.get('entries',[]) if e.get('source_day')==daystr and e.get('origin') in ('shift','extra') and e.get('id','').startswith('auto_') and not e.get('void')]
        # Do not overwrite older manually confirmed days, including before auto toggle.
        for e in prior:e['void']=True
        for k,(aid,number,label,origin,paid_direct) in enumerate(postings):
            from uuid import uuid4
            fin.setdefault('entries',[]).append({'id':'auto_'+uuid4().hex[:22], 'date':daystr,
                'account_id':aid,'amount':amount(number),'label':label,'origin':origin,
                'source_day':daystr,'void':False,'paid_direct':paid_direct})
        posted[daystr]=signature
        modified=True
    return modified
