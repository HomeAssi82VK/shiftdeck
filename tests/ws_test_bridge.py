"""JSON bridge for the frontend regression test, using the real Python handlers."""
import asyncio,json,sys
from test_v1313_atomic_booking import setup,current,Conn,m
async def main():
    hass,_=setup()
    routes={'shiftdeck/get_profile':m.ws_get_profile,'shiftdeck/get_statistics':m.ws_get_statistics,
            'shiftdeck/save_day':m.ws_save_day,'shiftdeck/save_profile':m.ws_save_profile}
    for line in sys.stdin:
        request=json.loads(line);ident=request['request_id'];msg=request['message']
        try:
            if msg['type']=='test/change_day':
                current(hass)['overrides'][msg['day']]['note']='Parallel edit';current(hass)['revision']+=1;result={}
            else:
                con=Conn();await routes[msg['type']](hass,con,{**msg,'id':ident})
                if con.error:raise ValueError(con.error[1])
                result=con.result
            print(json.dumps({'request_id':ident,'result':result}),flush=True)
        except Exception as exc:print(json.dumps({'request_id':ident,'error':str(exc)}),flush=True)
asyncio.run(main())
