"""A profile event during refresh must trigger one more complete runtime refresh."""
import asyncio,sys,types,importlib
from datetime import datetime,timezone
from test_v1313_atomic_booking import setup,current,save,override,EXTRA
util=types.ModuleType('homeassistant.util');util.__path__=[];sys.modules['homeassistant.util']=util
dt=types.ModuleType('homeassistant.util.dt');dt.UTC=timezone.utc;dt.get_time_zone=lambda _:timezone.utc;dt.now=lambda:datetime(2026,11,30,12,tzinfo=timezone.utc);util.dt=dt;sys.modules['homeassistant.util.dt']=dt
event=types.ModuleType('homeassistant.helpers.event');event.async_track_time_interval=lambda *args:lambda:None;sys.modules['homeassistant.helpers.event']=event
Runtime=importlib.import_module('shiftdeck.runtime').ShiftDeckRuntime
async def run():
    hass,_=setup();hass.config=types.SimpleNamespace(time_zone='Europe/Berlin')
    current(hass)['settings'].update(calendar_enabled=True,calendar_entity='calendar.test')
    entered=asyncio.Event();release=asyncio.Event();tasks=[]
    async def fetch(*args,**kwargs):
        entered.set();await release.wait();return {'calendar.test':{'events':[]}}
    hass.services=types.SimpleNamespace(async_call=fetch)
    def schedule(coro):
        task=asyncio.create_task(coro);tasks.append(task);return task
    hass.async_create_task=schedule
    runtime=Runtime(hass);notifications=[];runtime.subscribe(lambda:notifications.append(runtime.accounts[0]['balance']))
    first=asyncio.create_task(runtime.refresh());await entered.wait()
    result=await save(hass,override(EXTRA),book=True);assert result.error is None
    await runtime.refresh(force=True)
    assert runtime._refresh_pending is True
    release.set();await first
    for task in tasks:await task
    assert len(notifications)==2,notifications
    assert notifications[-1]=='10.2500'
    assert not runtime._running and not runtime._refresh_pending
    print('PASS runtime: profile change during refresh queues a second refresh and publishes the exact 10.25 h balance')
asyncio.run(run())
