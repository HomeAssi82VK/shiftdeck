"""Pure, deterministic tests for continuous balances, opt-in annual carry, read-only forecast."""
import sys,types
from pathlib import Path
from datetime import datetime,timezone
root=Path(__file__).parents[1]/'custom_components'
sys.path.insert(0,str(root))
pkg=types.ModuleType('shiftdeck');pkg.__path__=[str(root/'shiftdeck')];sys.modules.setdefault('shiftdeck',pkg)
from shiftdeck.finance import validate_finance,calculate
from shiftdeck.forecast import project_year_end

profile={
 'types':[{'id':'ma','name':'Mehrarbeit','short':'MA','start':'08:00','end':'16:00','color':'#abcd12'},
          {'id':'free','name':'Zeitausgleich','short':'ZA','start':'','end':'','color':'#113355'}],
 'settings':{},'plans':{},'cycle':{},'overrides':{
   '2026-11-01':{'type_id':'ma','time_mode':'profile'},
   '2026-11-02':{'type_id':'free','time_mode':'profile'}},'repeat_rules':[],
 'finance':{'accounts':[
   {'id':'azk','name':'Arbeitszeitkonto','unit':'h','opening':{'2026':'118','2027':'0'},'cap':'120','paid_shift_hours':'8'},
   {'id':'holiday','name':'Urlaub','unit':'d','annual_enabled':True,'carry_forward':True,
    'annual':{'2026':{'entitlement':'30','carry':'2','correction':'0'},'2027':{'entitlement':'30','carry':'0','correction':'0'}}},
   {'id':'special','name':'Sonderfrei','unit':'d','annual_enabled':True,'carry_forward':False,
    'annual':{'2026':{'entitlement':'8','carry':'0','correction':'0'},'2027':{'entitlement':'5','carry':'0','correction':'0'}}},
 ],'rules':[{'id':'r1','type_id':'ma','account_id':'azk','amount':'8','label':'Mehrarbeit'},
            {'id':'r2','type_id':'free','account_id':'azk','amount':'-2,25','label':'Freizeitabbau'}],
 'entries':[{'id':'h1','date':'2026-05-01','account_id':'holiday','amount':'-5','label':'Urlaub','origin':'manual'},
            {'id':'s1','date':'2026-06-01','account_id':'special','amount':'-3','label':'Sonderfrei','origin':'manual'}],
 'confirmations':{},'auto_enabled':False,'auto_from':'','auto_posted':{}}
}
profile['finance']=validate_finance(profile['finance'],{'ma','free'})
r26=calculate(profile['finance'],2026);a26={a['id']:a for a in r26['accounts']}
assert a26['azk']['balance']=='118.0000'
assert a26['holiday']['balance']=='27.0000'
assert a26['special']['balance']=='5.0000'
r27=calculate(profile['finance'],2027);a27={a['id']:a for a in r27['accounts']}
assert a27['azk']['balance']=='118.0000',a27['azk'] # ignores old 2027 zero anchor
assert a27['holiday']['balance']=='57.0000',a27['holiday'] # 30 + 27 carry
assert a27['special']['balance']=='5.0000',a27['special'] # no carry
assert a27['holiday']['annual_values']['carry']=='27.0000',a27['holiday']
forecast=project_year_end(profile,{},datetime(2026,10,31,12,0,tzinfo=timezone.utc),timezone.utc)
f={a['id']:a for a in forecast['accounts']}
assert forecast['planned_bookings']==2,forecast
assert f['azk']['year_end']=='117.7500',f
assert f['azk']['paid_hours_year_end']=='6',f
assert calculate(profile['finance'],2026)['accounts'][0]['balance']=='118.0000','forecast changed ledger'
print('PASS v1.2.0: annual carry selection, time balance across New Year, cap+paid, 2.25h fractions, forecast nonmutating')
