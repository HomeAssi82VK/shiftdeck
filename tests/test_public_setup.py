"""Exercise the complete integration entrypoint with stubbed HA infrastructure."""
import asyncio, types, sys
from ha_test_support import m

async def run():
    handlers=[];paths=[];platforms=[];tasks=[]
    m.websocket_api.async_register_command=lambda hass,handler:handlers.append(handler)
    class Store:
        def __init__(self,*args):pass
        async def async_load(self):return {}
    m.Store=Store
    http=types.ModuleType('homeassistant.components.http')
    class StaticPathConfig:
        def __init__(self,url,path,cache):self.url=url;self.path=path;self.cache=cache
    http.StaticPathConfig=StaticPathConfig
    sys.modules[http.__name__]=http
    discovery=types.ModuleType('homeassistant.helpers.discovery')
    async def load(hass,platform,domain,info,config):platforms.append((platform,domain))
    discovery.async_load_platform=load;sys.modules[discovery.__name__]=discovery
    async def register(items):paths.extend(items)
    hass=types.SimpleNamespace(data={},http=types.SimpleNamespace(async_register_static_paths=register))
    def create(coro):
        task=asyncio.create_task(coro);tasks.append(task);return task
    hass.async_create_task=create
    assert await m.async_setup(hass,{'shiftdeck':{}})
    await asyncio.gather(*tasks)
    assert {h.__name__ for h in handlers}=={'ws_get_profile','ws_save_profile','ws_save_day','ws_get_statistics','ws_book_day'}
    assert [p.url for p in paths]==['/shiftdeck/shiftdeck-card.js']
    assert set(platforms)=={('sensor','shiftdeck'),('binary_sensor','shiftdeck'),('calendar','shiftdeck')}
    assert set(hass.data['shiftdeck'])=={'store','data','lock'}
    p=m.default_profile()
    assert not p['overrides'] and not p['repeat_rules'] and not p['plans']
    assert p['finance']['accounts']==[] and p['finance']['entries']==[]
    assert p['settings']['calendar_entity']=='' and not p['settings']['calendar_enabled']
    assert all(t['start']==t['end']=='' for t in p['types'])
    print('PASS integration startup: empty profile, five authenticated WS handlers, one static JS route and three entity platforms')

if __name__=='__main__':asyncio.run(run())
