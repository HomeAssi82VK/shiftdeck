"""Review regressions with executor dispatch and a strict event-loop boundary.

This lightweight suite models HA's callback/executor distinction. The separate
test_homeassistant_review.py exercises the actual Home Assistant core in CI.
"""
import asyncio
import importlib
import inspect
import sys
import threading
import types
import unittest
from dataclasses import dataclass
from datetime import datetime, timezone

from test_v1313_atomic_booking import setup, current, save, override, EXTRA

util = types.ModuleType('homeassistant.util')
util.__path__ = []
dt = types.ModuleType('homeassistant.util.dt')
dt.UTC = timezone.utc
dt.get_time_zone = lambda _: timezone.utc
dt.now = lambda: datetime(2026, 11, 30, 12, tzinfo=timezone.utc)
util.dt = dt
sys.modules[util.__name__] = util
sys.modules[dt.__name__] = dt
event_helpers = types.ModuleType('homeassistant.helpers.event')
event_helpers.async_track_time_interval = lambda *args: lambda: None
sys.modules[event_helpers.__name__] = event_helpers
calendar_module = types.ModuleType('homeassistant.components.calendar')
calendar_module.CalendarEntity = object

@dataclass
class CalendarEvent:
    start: object
    end: object
    summary: str

calendar_module.CalendarEvent = CalendarEvent
sys.modules[calendar_module.__name__] = calendar_module
Runtime = importlib.import_module('shiftdeck.runtime').ShiftDeckRuntime
Calendar = importlib.import_module('shiftdeck.calendar').ShiftDeckCalendar
DAY = '2026-11-30'

class DispatchBus:
    """Use a real executor for unmarked sync functions, as HA does."""
    def __init__(self):
        self.listeners = {}
        self.tasks = []

    def async_listen(self, name, listener):
        self.listeners.setdefault(name, []).append(listener)
        return lambda: self.listeners[name].remove(listener)

    def async_fire(self, name, data):
        async def dispatch(listener):
            event = types.SimpleNamespace(data=data)
            if inspect.iscoroutinefunction(listener):
                await listener(event)
            elif getattr(listener, '_hass_callback', False):
                listener(event)
            else:
                await asyncio.to_thread(listener, event)
        self.tasks.extend(asyncio.create_task(dispatch(listener))
                          for listener in tuple(self.listeners.get(name, [])))

class ReviewRegressionTests(unittest.IsolatedAsyncioTestCase):
    async def test_real_save_dispatch_refreshes_without_timer_or_wrong_thread(self):
        hass, _ = setup()
        hass.config = types.SimpleNamespace(time_zone='UTC')
        hass.bus = DispatchBus()
        loop_thread = threading.get_ident()
        tasks = []
        scheduling_threads = []
        def strict_create_task(coro):
            thread = threading.get_ident()
            scheduling_threads.append(thread)
            if thread != loop_thread:
                coro.close()
                raise RuntimeError('hass.async_create_task called outside the event loop')
            task = asyncio.create_task(coro)
            tasks.append(task)
            return task
        hass.async_create_task = strict_create_task
        runtime = Runtime(hass)
        observed = []
        runtime.subscribe(lambda: observed.append(runtime.accounts[0]['balance']))
        await runtime.start()
        self.assertEqual(observed, ['10.0000'])
        response = await save(hass, override(EXTRA), book=True)
        self.assertIsNone(response.error)
        for _ in range(4):
            pending = [task for task in hass.bus.tasks + tasks if not task.done()]
            if not pending:
                break
            await asyncio.gather(*pending, return_exceptions=True)
            await asyncio.sleep(0)
        errors = [task.exception() for task in hass.bus.tasks + tasks
                  if task.done() and not task.cancelled() and task.exception()]
        self.assertEqual(errors, [], str(errors))
        self.assertEqual(observed, ['10.0000', '10.2500'])
        self.assertEqual(scheduling_threads, [loop_thread])
        hass.bus.async_fire('shiftdeck_profile_updated', {'profile': 'another-profile'})
        await asyncio.gather(*hass.bus.tasks)
        self.assertEqual(observed, ['10.0000', '10.2500'])
        for cancel in runtime._cancel:
            cancel()

    async def test_generated_calendar_obeys_retained_calendar_switch(self):
        hass, _ = setup(confirmed=False)
        profile = current(hass)
        profile['overrides'] = {}
        calls = []
        async def get_events(*args, **kwargs):
            calls.append(args[2]['entity_id'])
            return {'calendar.test': {'events': [{
                'summary': 'Nachtschicht', 'start': DAY + 'T22:00:00+00:00',
                'end': '2026-12-01T06:00:00+00:00'}]}}
        hass.services = types.SimpleNamespace(async_call=get_events)
        entity = Calendar(types.SimpleNamespace(tz=timezone.utc))
        begin = datetime(2026, 11, 30, tzinfo=timezone.utc)
        end = datetime(2026, 11, 30, 23, 59, tzinfo=timezone.utc)
        profile['settings'].update(calendar_enabled=True, calendar_entity='calendar.test')
        output = await entity.async_get_events(hass, begin, end)
        self.assertEqual([x.summary for x in output], ['Nachtschicht'])
        self.assertEqual(calls, ['calendar.test'])
        profile['settings']['calendar_enabled'] = False
        profile['overrides'][DAY] = override()
        calls.clear()
        output = await entity.async_get_events(hass, begin, end)
        self.assertEqual(calls, [])
        self.assertEqual([x.summary for x in output], ['Mittagschicht'])
        self.assertEqual(profile['settings']['calendar_entity'], 'calendar.test')
        profile['overrides'] = {}
        self.assertEqual(await entity.async_get_events(hass, begin, end), [])
        profile['settings'].pop('calendar_enabled')
        self.assertEqual(await entity.async_get_events(hass, begin, end), [])
        self.assertEqual(calls, [])

if __name__ == '__main__':
    unittest.main(verbosity=2)
