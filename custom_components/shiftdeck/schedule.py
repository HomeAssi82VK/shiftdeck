"""Shared schedule resolver for ShiftDeck entities; no Home Assistant dependency.

Local overrides > same-year repeat rules > same-year legacy plan > calendar.
No implied working/free state from an empty day.
"""
from __future__ import annotations
from datetime import date, datetime, timedelta, time
import re
import unicodedata


def day_key(day):
    return day.isoformat() if isinstance(day,date) else str(day)


def normalized(value):
    return ''.join(c for c in unicodedata.normalize('NFKD',str(value or '').casefold()) if not unicodedata.combining(c)).strip()


def event_day(value, timezone):
    if not value: return None
    try:
        if len(value)==10: return date.fromisoformat(value)
        dt=datetime.fromisoformat(value.replace('Z','+00:00'))
        return (dt.astimezone(timezone) if dt.tzinfo else dt).date()
    except (ValueError,TypeError): return None


def event_clock(value, timezone):
    if not value or len(str(value))==10:return ''
    try:
        dt=datetime.fromisoformat(str(value).replace('Z','+00:00'))
        return (dt.astimezone(timezone) if dt.tzinfo else dt).strftime('%H:%M')
    except (ValueError,TypeError):return ''


def events_index(events, timezone):
    out={}
    for event in events:
        if not isinstance(event,dict):continue
        first=event_day(event.get('start'),timezone)
        if first is None:continue
        last=event_day(event.get('end'),timezone) or first
        duration=(last-first).days if len(str(event.get('start','')))==10 else 1
        duration=max(1,min(366,duration))
        for n in range(duration):out.setdefault((first+timedelta(days=n)).isoformat(),[]).append(event)
    return out


def resolve(profile,day,calendar_index=None,allow_calendar=True,timezone=None):
    key=day_key(day);year=key[:4];types={t['id']:t for t in profile.get('types',[])}
    def result(t,source='',start=None,end=None):
        if not t:return None
        return {'id':t['id'],'name':t['name'],'kind':t['name'],
                'start':t.get('start','') if start is None else start,
                'end':t.get('end','') if end is None else end,
                'color':t.get('color','#607287'),'source':source}
    override=profile.get('overrides',{}).get(key)
    if override:
        if override.get('skip'):return None
        t=types.get(override.get('type_id'))
        if not t:return None
        inherited=override.get('time_mode')=='profile' or (not override.get('time_mode') and (not override.get('start') and not override.get('end')))
        return result(t,'manual',None if inherited else override.get('start',''),None if inherited else override.get('end',''))
    rules=[r for r in profile.get('repeat_rules',[]) if r.get('anchor','')<=key and r.get('anchor','')[:4]==year and (not r.get('until') or key<=r['until']) and isinstance(r.get('every_days'),int) and r['every_days']>0 and (date.fromisoformat(key)-date.fromisoformat(r['anchor'])).days%r['every_days']==0]
    if rules:
        rule=rules[-1];t=types.get(rule.get('type_id'))
        if t:return result(t,'repeat',rule.get('start','') if rule.get('time_mode')=='custom' else None,rule.get('end','') if rule.get('time_mode')=='custom' else None)
    plan=profile.get('plans',{}).get(year)
    if plan is None:
        legacy=profile.get('cycle',{})
        if legacy.get('anchor','')[:4]==year:plan=legacy
    if plan and plan.get('mode')!='calendar' and plan.get('steps'):
        pos=(date.fromisoformat(key)-date.fromisoformat(plan['anchor'])).days%len(plan['steps'])
        t=types.get(plan['steps'][pos]);cyc=result(t,'cycle')
        if plan.get('mode')=='cycle':return cyc
    else:cyc=None
    settings=profile.get('settings',{})
    first_manual=settings.get('yearly_manual_start')
    if isinstance(first_manual,int) and int(year)>=first_manual:allow_calendar=False
    if allow_calendar:
        evs=(calendar_index or {}).get(key,[])
        for ev in evs:
            summary=normalized(ev.get('summary',''))
            matches=[]
            for t in types.values():
                for alias in str(t.get('match') or t['name']).split(','):
                    a=normalized(alias)
                    if a and (summary==a or (len(a)>=3 and a in summary)):matches.append((len(a),t))
            if not matches:continue
            t=max(matches,key=lambda x:x[0])[1]
            s=event_clock(ev.get('start'),timezone);e=event_clock(ev.get('end'),timezone)
            if settings.get('prefer_calendar') and s and e:return result(t,'calendar',s,e)
            return result(t,'calendar',t.get('start') or s,t.get('end') or e)
    return cyc


def start_end(entry,day,tz):
    if not entry or not entry.get('start') or not entry.get('end'):return None
    try:
        start=datetime.combine(day,time.fromisoformat(entry['start']),tzinfo=tz)
        end=datetime.combine(day,time.fromisoformat(entry['end']),tzinfo=tz)
        if end<=start:end+=timedelta(days=1)
        return (start,end)
    except (ValueError,TypeError):return None
