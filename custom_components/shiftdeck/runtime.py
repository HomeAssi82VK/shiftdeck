"""Background schedule calculation powering all native ShiftDeck entities."""
from __future__ import annotations
import logging
import copy
from datetime import timedelta, datetime, date
from homeassistant.core import callback
from homeassistant.util import dt as dt_util
from homeassistant.helpers.event import async_track_time_interval
from .schedule import resolve, events_index, start_end
from .finance import calculate, validate_finance
from .forecast import project_year_end
from .autobook import reconcile
from . import DOMAIN, default_profile, record_diagnostic

_LOGGER=logging.getLogger(__name__)

class ShiftDeckRuntime:
    def __init__(self,hass,profile='default'):
        self.hass=hass;self.profile=profile;self.snapshot={};self.accounts=[];self.listeners=[]
        self._cancel=[];self._running=False;self._refresh_pending=False;self._events=[];self._last_events_at=None;self._source=None
        self._year_events=[];self._year_last_at=None;self._year_complete=False;self.year_projection=None
        self.tz=dt_util.get_time_zone(hass.config.time_zone) or dt_util.UTC

    def subscribe(self,callback):
        self.listeners.append(callback)
        return lambda:self.listeners.remove(callback) if callback in self.listeners else None

    async def start(self):
        async def refresh_timer(now):await self.refresh()
        self._cancel.append(async_track_time_interval(self.hass,refresh_timer,timedelta(minutes=2)))
        self._cancel.append(self.hass.bus.async_listen('shiftdeck_profile_updated',self._on_updated))
        await self.refresh()

    @callback
    def _on_updated(self,event):
        if event.data.get('profile')==self.profile:self.hass.async_create_task(self.refresh(force=True))

    async def refresh(self,force=False):
        if self._running:
            self._refresh_pending=True
            return
        self._running=True
        try:
            profile=self.hass.data[DOMAIN]['data'].get(self.profile,default_profile())
            source=(profile.get('settings',{}).get('calendar_entity','') if profile.get('settings',{}).get('calendar_enabled') else '')
            now=dt_util.now().astimezone(self.tz)
            if source!=self._source:
                self._source=source;self._last_events_at=None;self._events=[]
                self._year_last_at=None;self._year_events=[];self._year_complete=False
            if source and (force or self._last_events_at is None or (now-self._last_events_at)>timedelta(minutes=10)):
                try:
                    begin=(now-timedelta(days=64)).replace(hour=0,minute=0,second=0,microsecond=0)
                    end=(now+timedelta(days=63)).replace(hour=23,minute=59,second=0,microsecond=0)
                    response=await self.hass.services.async_call('calendar','get_events',{
                        'entity_id':source,'start_date_time':begin.isoformat(),
                        'end_date_time':end.isoformat()},blocking=True,return_response=True)
                    self._events=(response.get(source,{}) or {}).get('events',[]) if isinstance(response,dict) else []
                    self._last_events_at=now
                except Exception as err:
                    _LOGGER.warning('ShiftDeck Kalenderabruf fehlgeschlagen: %s',err)
                    record_diagnostic(self.hass,'error','Kalenderabruf fehlgeschlagen: '+str(err))
                    # Do not imply an empty/free day on calendar failure.
                    if self._last_events_at is None:self._events=[]
            # A separate (hourly) future calendar horizon lets the year-end
            # forecast see months beyond the 63-day operational sensor window.
            if source and (force or self._year_last_at is None or
                           self._year_last_at.year!=now.year or
                           (now-self._year_last_at)>timedelta(hours=1)):
                try:
                    begin=now.replace(hour=0,minute=0,second=0,microsecond=0)
                    end=begin.replace(year=now.year+1,month=1,day=1)
                    response=await self.hass.services.async_call('calendar','get_events',{
                        'entity_id':source,'start_date_time':begin.isoformat(),
                        'end_date_time':end.isoformat()},blocking=True,return_response=True)
                    self._year_events=(response.get(source,{}) or {}).get('events',[]) if isinstance(response,dict) else []
                    self._year_last_at=now
                    self._year_complete=True
                except Exception as err:
                    self._year_complete=False
                    _LOGGER.warning('ShiftDeck Jahresprognose: Kalenderabruf unvollständig: %s',err)
                    record_diagnostic(self.hass,'warning','Jahreskalender unvollständig: '+str(err))
            index=events_index(self._events,self.tz)
            # Durable automatic postings, protected by the same profile lock as UI writes.
            manager=self.hass.data[DOMAIN]
            if profile.get('finance',{}).get('auto_enabled'):
                # Calendar source must have been retrieved successfully before posting.
                if not source or self._last_events_at is not None:
                    async with manager['lock']:
                        old=manager['data'].get(self.profile)
                        if old:
                            candidate=copy.deepcopy(old)
                            if reconcile(candidate,index,now,self.tz):
                                candidate['revision']=old.get('revision',0)+1
                                # Validate final state before swapping data into HA storage.
                                candidate['finance']=validate_finance(candidate['finance'],{t['id'] for t in candidate.get('types',[])})
                                manager['data'][self.profile]=candidate
                                try:
                                    await manager['store'].async_save(manager['data'])
                                except Exception as err:
                                    manager['data'][self.profile]=old
                                    record_diagnostic(self.hass,'error','Automatische Buchungen nicht speicherbar: '+str(err))
                                    raise
                                record_diagnostic(self.hass,'info','Automatische Buchungen aktualisiert; Profilversion '+str(candidate['revision']))
            profile=manager['data'].get(self.profile,profile)

            d=now.date();tod=resolve(profile,d,index,timezone=self.tz);tom=resolve(profile,d+timedelta(days=1),index,timezone=self.tz)
            current=None; next_shift=None;next_start=None;next_end=None; current_end=None
            # Check yesterday for an overnight shift, scan future 62 days.
            for offset in range(-1,63):
                day=d+timedelta(days=offset)
                item=resolve(profile,day,index,timezone=self.tz)
                bounds=start_end(item,day,self.tz)
                if not bounds:continue
                a,b=bounds
                if a<=now<b:current=item;current_end=b
                if a>now and (next_start is None or a<next_start):
                    next_shift=item;next_start=a;next_end=b
            free=None
            for offset in range(0,63):
                day=d+timedelta(days=offset);item=resolve(profile,day,index,timezone=self.tz)
                if item and not start_end(item,day,self.tz):free=day.isoformat();break
            types_known=bool(tod)
            self.snapshot={'schicht_heute':tod['name'] if tod else None,'schicht_morgen':tom['name'] if tom else None,
                'aktuelle_schicht':current['name'] if current else None,
                'naechste_schicht':next_shift['name'] if next_shift else None,
                'naechster_beginn':next_start,'naechstes_ende':next_end,
                'aktuelles_ende':current_end,'naechster_freier_tag':free,
                'tageskategorie':('Arbeit' if tod and start_end(tod,d,self.tz) else 'Freizeit' if tod else None),
                'im_dienst': bool(current) if (source or profile.get('overrides') or profile.get('repeat_rules') or profile.get('plans')) else None,
                'arbeitsfrei_heute':bool(tod and not start_end(tod,d,self.tz)) if types_known else None,
                'morgen_arbeitsfrei':bool(tom and not start_end(tom,d+timedelta(days=1),self.tz)) if tom else None,
                'quellkalender':source}
            ids={t['id'] for t in profile.get('types',[])}
            fin=validate_finance(profile.get('finance',{}),ids)
            calculated=calculate(fin,d.year)
            self.accounts=calculated['accounts']
            self.snapshot['bezahlte_mehrarbeit']=float(calculated.get('paid_hours_total','0'))
            # Projection is read-only. It never writes planned earnings to the ledger.
            future_index=events_index(self._year_events,self.tz) if source else index
            self.year_projection=project_year_end({**profile,'finance':fin},future_index,now,self.tz,
                complete_calendar=(not source or self._year_complete))
            main=next((a for a in self.year_projection['accounts'] if a['unit']=='h'
                       and not a['annual_enabled']),None)
            self.snapshot['jahresendstand_prognose']=float(main['year_end']) if main else None
            self.snapshot['jahresendstand_prognose_konto']=main['name'] if main else None
            for cb in tuple(self.listeners):cb()
        except Exception as err:
            record_diagnostic(self.hass,'error','Laufzeitberechnung fehlgeschlagen: '+str(err))
            _LOGGER.exception('Fehler beim Aktualisieren des ShiftDeck-Status')
        finally:
            self._running=False
            if self._refresh_pending:
                self._refresh_pending=False
                self.hass.async_create_task(self.refresh(force=True))

async def get_runtime(hass):
    manager=hass.data[DOMAIN]
    if 'runtime' not in manager:
        runtime=ShiftDeckRuntime(hass)
        manager['runtime']=runtime
        await runtime.start()
    return manager['runtime']
