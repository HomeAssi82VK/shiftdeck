"""Read-only, generated ShiftDeck calendar for Home Assistant automations.

Calendar writes must happen through the ShiftDeck editor; this entity does not
modify Google Calendar.
"""
from __future__ import annotations
from datetime import date, datetime, timedelta
import logging
from homeassistant.components.calendar import CalendarEntity, CalendarEvent
from homeassistant.core import callback
from .runtime import get_runtime
from .schedule import resolve, events_index, start_end
from . import DOMAIN, default_profile

LOGGER=logging.getLogger(__name__)

async def async_setup_platform(hass,config,async_add_entities,discovery_info=None):
    runtime=await get_runtime(hass)
    async_add_entities([ShiftDeckCalendar(runtime)])

class ShiftDeckCalendar(CalendarEntity):
    _attr_name='ShiftDeck Dienstplan'
    _attr_unique_id='shiftdeck_default_calendar'
    _attr_icon='mdi:calendar-clock'
    _attr_should_poll=False

    def __init__(self,runtime):
        self.runtime=runtime

    @property
    def event(self):
        snap=self.runtime.snapshot
        start=snap.get('naechster_beginn');end=snap.get('naechstes_ende')
        if not (start and end):return None
        return CalendarEvent(start=start,end=end,summary=snap.get('naechste_schicht') or 'Schicht')

    async def async_added_to_hass(self):
        self.async_on_remove(self.runtime.subscribe(self._changed))

    @callback
    def _changed(self):
        self.async_write_ha_state()
        # Refresh subscribed calendar/event/subscribe clients when data changes.
        self.async_update_event_listeners()

    async def async_get_events(self,hass,start_date,end_date):
        tz=self.runtime.tz
        begin=start_date.astimezone(tz).date() if isinstance(start_date,datetime) else start_date
        stop=end_date.astimezone(tz).date() if isinstance(end_date,datetime) else end_date
        if (stop-begin).days>400:stop=begin+timedelta(days=400)
        profile=hass.data[DOMAIN]['data'].get('default',default_profile())
        source=(profile.get('settings',{}).get('calendar_entity','') if profile.get('settings',{}).get('calendar_enabled') else '')
        events=[]
        if source and not source.startswith('calendar.shiftdeck'):
            try:
                # Calendar providers expand recurring events themselves.
                s=datetime.combine(begin,datetime.min.time(),tzinfo=tz)
                e=datetime.combine(stop+timedelta(days=1),datetime.min.time(),tzinfo=tz)
                response=await hass.services.async_call('calendar','get_events',{
                    'entity_id':source,'start_date_time':s.isoformat(),
                    'end_date_time':e.isoformat()},blocking=True,return_response=True)
                events=(response.get(source,{}) or {}).get('events',[]) if isinstance(response,dict) else []
            except Exception as err:
                LOGGER.warning('ShiftDeck Kalenderansicht: Quellkalender nicht verfügbar: %s',err)
        index=events_index(events,tz)
        output=[];day=begin
        while day<=stop:
            item=resolve(profile,day,index,timezone=tz)
            if item:
                bounds=start_end(item,day,tz)
                if bounds:
                    start,end=bounds
                else:
                    start,end=day,day+timedelta(days=1)
                output.append(CalendarEvent(start=start,end=end,summary=item['name']))
            day+=timedelta(days=1)
        return output
