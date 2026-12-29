"""Exercise the two review fixes against the real Home Assistant core.

Run in a separate process with Home Assistant 2026.12.3 and Python >=3.14.2.
Do not import ha_test_support: this suite must not replace core or its event bus.
"""
import asyncio
from datetime import datetime, timedelta
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
import threading
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from homeassistant.core import HomeAssistant, SupportsResponse
from homeassistant.util import dt as dt_util
from custom_components.shiftdeck import DOMAIN, default_profile
from custom_components.shiftdeck.runtime import ShiftDeckRuntime
from custom_components.shiftdeck.calendar import ShiftDeckCalendar

class HomeAssistantReviewTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.directory = TemporaryDirectory(prefix='shiftdeck-review-')
        self.addCleanup(self.directory.cleanup)
        self.hass = HomeAssistant(self.directory.name)
        self.addAsyncCleanup(self.hass.async_stop, force=True)
        self.profile = default_profile()
        self.hass.data[DOMAIN] = {
            'data': {'default': self.profile}, 'lock': asyncio.Lock(),
        }
        self.runtime = ShiftDeckRuntime(self.hass)
        self.source_calls = []
        self.day = dt_util.now().astimezone(self.runtime.tz).date()

        async def calendar_source(call):
            source = call.data['entity_id']
            self.source_calls.append(source)
            begin = datetime.combine(self.day, datetime.min.time(), tzinfo=self.runtime.tz)
            return {source: {'events': [{
                'summary': 'Nachtschicht',
                'start': (begin + timedelta(hours=22)).isoformat(),
                'end': (begin + timedelta(days=1, hours=6)).isoformat(),
            }]}}

        self.hass.services.async_register(
            'calendar', 'get_events', calendar_source,
            supports_response=SupportsResponse.ONLY,
        )

    async def asyncTearDown(self):
        for cancel in reversed(self.runtime._cancel):
            cancel()
        await self.hass.async_block_till_done()

    def set_local_shift(self):
        self.profile['overrides'][self.day.isoformat()] = {
            'type_id': 'f', 'start': '06:00', 'end': '14:00',
            'time_mode': 'custom', 'next_day': False, 'note': '',
        }

    async def test_real_event_bus_refreshes_on_profile_save_event(self):
        observed = []
        self.runtime.subscribe(lambda: observed.append((
            self.runtime.snapshot.get('schicht_heute'), threading.get_ident())))
        await self.runtime.start()
        observed.clear()
        self.set_local_shift()
        self.hass.bus.async_fire('shiftdeck_profile_updated', {'profile': 'default'})
        await self.hass.async_block_till_done()
        self.assertEqual(self.runtime.snapshot['schicht_heute'], 'Frühschicht')
        self.assertEqual(observed, [('Frühschicht', threading.get_ident())])
        self.assertEqual(self.source_calls, [])

        self.hass.bus.async_fire('shiftdeck_profile_updated', {'profile': 'other'})
        await self.hass.async_block_till_done()
        self.assertEqual(len(observed), 1)

    async def test_calendar_toggle_with_real_service_registry(self):
        entity = ShiftDeckCalendar(self.runtime)
        begin = datetime.combine(self.day, datetime.min.time(), tzinfo=self.runtime.tz)
        end = begin + timedelta(hours=23, minutes=59)
        self.profile['settings'].update(
            calendar_enabled=True, calendar_entity='calendar.review_source')
        events = await entity.async_get_events(self.hass, begin, end)
        self.assertEqual([event.summary for event in events], ['Nachtschicht'])
        self.assertEqual(self.source_calls, ['calendar.review_source'])

        self.profile['settings']['calendar_enabled'] = False
        self.set_local_shift()
        self.source_calls.clear()
        events = await entity.async_get_events(self.hass, begin, end)
        self.assertEqual([event.summary for event in events], ['Frühschicht'])
        self.assertEqual(self.source_calls, [])
        self.assertEqual(self.profile['settings']['calendar_entity'], 'calendar.review_source')

        self.profile['overrides'].clear()
        self.assertEqual(await entity.async_get_events(self.hass, begin, end), [])
        self.profile['settings'].pop('calendar_enabled')
        self.assertEqual(await entity.async_get_events(self.hass, begin, end), [])
        self.assertEqual(self.source_calls, [])

if __name__ == '__main__':
    unittest.main(verbosity=2)
