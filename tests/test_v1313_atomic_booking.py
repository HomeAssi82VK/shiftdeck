"""Real WS handlers and finance calculations, with only Home Assistant infrastructure stubbed."""
import asyncio,copy,types
from datetime import datetime,timezone
from ha_test_support import m
from shiftdeck.autobook import reconcile
DAY='2026-11-28'
EXTRA={'label':'Ablösezeit','hours':0.25,'account_id':'azk'}
def override(extra=None):
    value={'type_id':'m','start':'14:00','end':'22:00','time_mode':'profile','note':'Notiz','next_day':False}
    if extra is not None:value['extra']=copy.deepcopy(extra)
    return value
class Store:
    def __init__(self):self.writes=0;self.fail=False
    async def async_save(self,data):
        if self.fail:raise OSError('simulated storage failure')
        self.writes+=1
class Conn:
    def __init__(self):self.result=None;self.error=None
    def send_result(self,ident,result):self.result=result
    def send_error(self,ident,code,info):self.error=(code,info)
def setup(confirmed=True,rules=False):
    p=m.default_profile();p['types'][1].update(start='14:00',end='22:00')
    p['overrides'][DAY]=override();p['finance']['accounts']=[{'id':'azk','name':'Arbeitszeitkonto','unit':'h','opening':{'2026':'10.0'}}]
    if confirmed:p['finance']['confirmations'][DAY]={'type_id':'m'}
    if rules:
        p['finance']['rules']=[{'id':'r_m','type_id':'m','account_id':'azk','amount':'9','label':'Aktuelle Regel'}]
        p['finance']['entries']=[{'id':'historical','date':DAY,'account_id':'azk','amount':'8','label':'Historische Schicht','origin':'shift','source_day':DAY,'void':False}]
    p={**m.validate_payload(p),'revision':2}
    events=[]
    hass=types.SimpleNamespace(data={'shiftdeck':{'data':{'default':p},'lock':asyncio.Lock(),'store':Store()}},bus=types.SimpleNamespace(async_fire=lambda *args:events.append(args)))
    return hass,events
def current(h):return h.data['shiftdeck']['data']['default']
def balance(h):return m.calculate(current(h)['finance'],2026)['accounts'][0]['balance']
async def save(h,value,book=False,base=None):
    c=Conn();await m.ws_save_day(h,c,{'id':1,'profile':'default','day':DAY,'base_override':copy.deepcopy(current(h)['overrides'][DAY]) if base is None else base,'override':value,'book':book,'manual_year':False});return c
async def run():
    h,events=setup();assert balance(h)=='10.0000'
    c=await save(h,override(EXTRA),book=True)
    assert c.error is None,c.error
    assert balance(h)=='10.2500',balance(h)
    assert h.data['shiftdeck']['store'].writes==1 and len(events)==1
    assert c.result['profile']['overrides'][DAY]['extra']['hours']==0.25
    print('PASS one booking update: one disk write/event; 10.0 + 0.25 = 10.25 immediately')
    c=await save(h,override(EXTRA),book=True);assert balance(h)=='10.2500'
    active=[e for e in current(h)['finance']['entries'] if not e['void']]
    assert len(active)==1
    print('PASS repeated update: no duplicate credit')
    h,_=setup();await save(h,override(EXTRA));assert balance(h)=='10.2500'
    writes=h.data['shiftdeck']['store'].writes
    await save(h,override(EXTRA));assert balance(h)=='10.2500';assert len(current(h)['finance']['entries'])==1
    await save(h,override({**EXTRA,'hours':0.5}));assert balance(h)=='10.5000'
    await save(h,override());assert balance(h)=='10.0000'
    print('PASS one day-save on confirmed day: immediate extra credit; correction, repeat and removal preserve totals')
    h,_=setup(rules=True);await save(h,override(EXTRA));assert balance(h)=='18.2500'
    historic=current(h)['finance']['entries'][0];assert historic['amount']=='8' and not historic['void']
    await save(h,override(EXTRA),book=True);assert balance(h)=='19.2500'
    print('PASS extra-only save preserves historical shift amount; explicit update applies the current rule')
    h,_=setup();base=copy.deepcopy(current(h)['overrides'][DAY]);current(h)['revision']+=10
    current(h)['finance']['entries'].append({'id':'unrelated','date':'2026-11-27','account_id':'azk','amount':'2','label':'Background','origin':'manual','source_day':'','void':False,'paid_direct':False})
    c=await save(h,override(EXTRA),book=True,base=base);assert c.error is None;assert balance(h)=='12.2500'
    print('PASS unrelated profile revision: current background posting retained')
    h,_=setup();base=copy.deepcopy(current(h)['overrides'][DAY]);current(h)['overrides'][DAY]['note']='Parallel';before=copy.deepcopy(current(h));c=await save(h,override(EXTRA),book=True,base=base)
    assert c.error[0]=='conflict' and current(h)==before and h.data['shiftdeck']['store'].writes==0
    print('PASS true same-day conflict: no profile or ledger write')
    h,_=setup();before=copy.deepcopy(current(h));c=await save(h,override({**EXTRA,'account_id':''}),book=True)
    assert c.error is not None and current(h)==before and h.data['shiftdeck']['store'].writes==0
    print('PASS invalid extra: no partially saved day or posting')
    h,_=setup();before=copy.deepcopy(current(h));h.data['shiftdeck']['store'].fail=True
    try:await save(h,override(EXTRA),book=True)
    except OSError:pass
    else:raise AssertionError('must fail')
    assert current(h)==before
    print('PASS disk failure: complete rollback of both day and ledger')
    h,_=setup(confirmed=False);await save(h,override(EXTRA));assert balance(h)=='10.0000';assert not current(h)['finance']['entries']
    print('PASS unconfirmed plan stays unposted without explicit confirmation')
    h,_=setup(confirmed=False);p=current(h);p['finance']['auto_enabled']=True;p['finance']['auto_from']=DAY
    now=datetime(2026,11,30,12,tzinfo=timezone.utc);reconcile(p,{},now,timezone.utc)
    c=await save(h,override(EXTRA));assert balance(h)=='10.2500'
    reconcile(current(h),{},now,timezone.utc);assert balance(h)=='10.2500'
    reconcile(current(h),{},now,timezone.utc);assert balance(h)=='10.2500'
    print('PASS automatic day: immediate extra; later automatic reconciliation never duplicates it')
    h,_=setup();await save(h,override({**EXTRA,'hours':-0.25}),book=True);assert balance(h)=='9.7500'
    print('PASS negative quarter hour: exact 9.75 balance')
if __name__=='__main__':asyncio.run(run())
