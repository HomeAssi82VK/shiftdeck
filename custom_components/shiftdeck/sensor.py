"""ShiftDeck native Home Assistant sensors (updated independently of the dashboard)."""
from __future__ import annotations
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass
from homeassistant.core import callback
from .runtime import get_runtime

TEXT={
 'bezahlte_mehrarbeit':('Bezahlte Mehrarbeit','mdi:cash-clock'),
 'jahresendstand_prognose':('Zeitkonto Jahresende (Prognose)','mdi:calendar-clock'),
 'schicht_heute':('Schicht heute','mdi:calendar-today'),
 'schicht_morgen':('Schicht morgen','mdi:calendar-arrow-right'),
 'aktuelle_schicht':('Aktuelle Schicht','mdi:briefcase-clock'),
 'naechste_schicht':('Nächste Schicht','mdi:calendar-clock'),
 'tageskategorie':('Tageskategorie','mdi:calendar-check'),
 'naechster_freier_tag':('Nächster freier Tag','mdi:beach'),
 'naechster_beginn':('Nächster Schichtbeginn','mdi:clock-start'),
 'naechstes_ende':('Nächstes Schichtende','mdi:clock-end'),
 'aktuelles_ende':('Aktuelles Schichtende','mdi:clock-outline'),
}

async def async_setup_platform(hass,config,async_add_entities,discovery_info=None):
    runtime=await get_runtime(hass)
    entities=[ShiftDeckSensor(runtime,key,*description) for key,description in TEXT.items()]
    added=set()
    @callback
    def add_accounts():
        fresh=[]
        for acc in runtime.accounts:
            if acc['id'] not in added:
                added.add(acc['id']);fresh.append(ShiftDeckAccount(runtime,acc['id']))
        if fresh:async_add_entities(fresh)
    async_add_entities(entities)
    add_accounts()
    runtime.subscribe(add_accounts)

class ShiftDeckSensor(SensorEntity):
    _attr_should_poll=False
    def __init__(self,runtime,key,name,icon):
        self.runtime=runtime;self.key=key;self._attr_name='ShiftDeck '+name;self._attr_unique_id='shiftdeck_default_'+key
        self._attr_icon=icon
        if key in ('naechster_beginn','naechstes_ende','aktuelles_ende'):
            self._attr_device_class=SensorDeviceClass.TIMESTAMP
    @property
    def native_value(self):return self.runtime.snapshot.get(self.key)
    @property
    def native_unit_of_measurement(self):return 'h' if self.key in ('bezahlte_mehrarbeit','jahresendstand_prognose') else None
    @property
    def extra_state_attributes(self):
        if self.key=='jahresendstand_prognose':
            projected=self.runtime.year_projection or {}
            name=self.runtime.snapshot.get('jahresendstand_prognose_konto')
            account=next((a for a in projected.get('accounts',[]) if a['name']==name and a['unit']=='h'
                and not a['annual_enabled']),None)
            return {'konto':name,'jahr':projected.get('year'),
                'aktueller_stand':(account or {}).get('current'),
                'prognose_31_dezember':(account or {}).get('year_end'),
                'geplante_buchungen':projected.get('planned_bookings'),
                'bezahlte_mehrarbeit_jahresende':(account or {}).get('paid_hours_year_end'),
                'kalenderabfrage_erfolgreich':projected.get('complete_calendar',False),
                'hinweis':'Prognose, kein gebuchter Kontostand'}
        return {'kalender':self.runtime.snapshot.get('quellkalender')} if self.key in ('schicht_heute','naechste_schicht') else None
    async def async_added_to_hass(self):self.async_on_remove(self.runtime.subscribe(self._changed))
    @callback
    def _changed(self):self.async_write_ha_state()

class ShiftDeckAccount(SensorEntity):
    _attr_should_poll=False
    def __init__(self,runtime,aid):
        self.runtime=runtime;self.aid=aid;self._attr_unique_id='shiftdeck_default_account_'+aid
        self._attr_icon='mdi:wallet-clock'
    @property
    def account(self):return next((a for a in self.runtime.accounts if a['id']==self.aid),None)
    @property
    def name(self):return 'ShiftDeck '+(self.account or {}).get('name','Zeitkonto')
    @property
    def available(self):return self.account is not None
    @property
    def native_value(self):return float(self.account['balance']) if self.account else None
    @property
    def native_unit_of_measurement(self):return {'h':'h','d':'d','shift':'Schichten'}.get(self.account['unit']) if self.account else None
    @property
    def extra_state_attributes(self):
        if not self.account:return {}
        a=self.account
        forecast=self.runtime.year_projection or {}
        projected=next((item for item in forecast.get('accounts',[]) if item['id']==self.aid),None)
        return {'prognose_jahresende':(projected or {}).get('year_end'),
                'jahr_prognose':forecast.get('year'),
                'kalenderabfrage_erfolgreich':forecast.get('complete_calendar',False),
                'jahresuebertrag':a['opening_value'],'obergrenze':a['cap'] or None,
                'bezahlte_mehrarbeit_stunden':a.get('paid_hours','0'),
                'bezahlte_mehrarbeit_schichten':a.get('paid_shifts','0'),
                'bezahlte_mehrarbeit_reststunden':a.get('paid_remainder','0'),
                'jahreskontingent':bool(a.get('annual_enabled')),
                'jahresanspruch':(a.get('annual_values') or {}).get('entitlement') if a.get('annual_enabled') else None,
                'rest_vorjahr':(a.get('annual_values') or {}).get('carry') if a.get('annual_enabled') else None,
                'korrektur':(a.get('annual_values') or {}).get('correction') if a.get('annual_enabled') else None,
                'verbraucht':a.get('used','0') if a.get('annual_enabled') else None}
    async def async_added_to_hass(self):self.async_on_remove(self.runtime.subscribe(self._changed))
    @callback
    def _changed(self):self.async_write_ha_state()
