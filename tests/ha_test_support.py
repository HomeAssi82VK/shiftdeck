"""Lightweight HA stub: integration validation, data migrations, WS booking and conflicts."""
import asyncio,copy,sys,types,importlib
from pathlib import Path
from unittest.mock import MagicMock

vol=types.ModuleType('voluptuous')
vol.Required=lambda name,*args,**kwargs:name
vol.Optional=lambda name,*args,**kwargs:name
vol.All=lambda *args,**kwargs:args[0]
vol.Range=lambda *args,**kwargs:lambda x:x
vol.In=lambda *args,**kwargs:lambda x:x
sys.modules['voluptuous']=vol
sys.modules['probatio']=vol
ha=types.ModuleType('homeassistant');ha.__path__=[];sys.modules['homeassistant']=ha
comp=types.ModuleType('homeassistant.components');comp.__path__=[];sys.modules['homeassistant.components']=comp
ws=types.ModuleType('homeassistant.components.websocket_api')
ws.websocket_command=lambda schema:lambda fn:fn
ws.async_response=lambda fn:fn
ws.require_admin=lambda fn:fn
ws.async_register_command=lambda *args:None
ws.ActiveConnection=object
sys.modules['homeassistant.components.websocket_api']=ws
comp.websocket_api=ws
core=types.ModuleType('homeassistant.core');core.HomeAssistant=object
def callback(function):
    setattr(function,'_hass_callback',True)
    return function
core.callback=callback;sys.modules['homeassistant.core']=core
helpers=types.ModuleType('homeassistant.helpers');helpers.__path__=[];sys.modules['homeassistant.helpers']=helpers
storage=types.ModuleType('homeassistant.helpers.storage');storage.Store=object;sys.modules['homeassistant.helpers.storage']=storage
typing=types.ModuleType('homeassistant.helpers.typing');typing.ConfigType=dict;sys.modules['homeassistant.helpers.typing']=typing
path=Path(__file__).parents[1]/'custom_components'
sys.path.insert(0,str(path))
m=importlib.import_module('shiftdeck')
