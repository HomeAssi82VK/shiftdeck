"""Native binary sensors for live duty status."""
from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import callback
from .runtime import get_runtime

NAMES={'im_dienst':'Im Dienst','arbeitsfrei_heute':'Heute arbeitsfrei','morgen_arbeitsfrei':'Morgen arbeitsfrei'}

async def async_setup_platform(hass,config,async_add_entities,discovery_info=None):
    rt=await get_runtime(hass)
    async_add_entities([ShiftDeckBinary(rt,key,name) for key,name in NAMES.items()])

class ShiftDeckBinary(BinarySensorEntity):
    _attr_should_poll=False
    def __init__(self,rt,key,name):
        self.rt=rt;self.key=key;self._attr_name='ShiftDeck '+name;self._attr_unique_id='shiftdeck_default_'+key
    @property
    def is_on(self):return self.rt.snapshot.get(self.key)
    async def async_added_to_hass(self):self.async_on_remove(self.rt.subscribe(self._changed))
    @callback
    def _changed(self):self.async_write_ha_state()
