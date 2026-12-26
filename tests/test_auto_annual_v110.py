"""Regression: annual quotas, automatic postings, manual starting balance and corrections."""
from pathlib import Path
import sys,types
from datetime import datetime, timezone, date
sys.path.insert(0,str(Path(__file__).parents[1]/'custom_components'))
# Import pure modules without HA imports.
pkg=types.ModuleType('shiftdeck');pkg.__path__=[str(Path(__file__).parents[1]/'custom_components/shiftdeck')];sys.modules['shiftdeck']=pkg
from shiftdeck.autobook import reconcile
from shiftdeck.finance import calculate,validate_finance
from shiftdeck.schedule import resolve
f={'accounts':[
  {'id':'azk','name':'Arbeitszeitkonto','unit':'h','opening':{'2027':'118'},'cap':'120','paid_shift_hours':'8'},
  {'id':'urlaub','name':'Urlaub','unit':'d','opening':{'2027':'13'},'annual_enabled':True,'annual':{'2027':{'entitlement':'30','carry':'4','correction':'0'}}}],
'rules':[{'id':'direct_ma','type_id':'ma','account_id':'azk','amount':'8','label':'Mehrarbeit'},
         {'id':'direct_abl','type_id':'abl','account_id':'azk','amount':'0,25','label':'Ablöse'},
         {'id':'direct_urlaub','type_id':'u','account_id':'urlaub','amount':'-1','label':'Urlaubstag'}],
'entries':[],'confirmations':{},'auto_enabled':True,'auto_from':'2027-01-01','auto_posted':{}}
typeset=[{'id':tid,'name':name,'start':start,'end':end,'color':'#ffffff'} for tid,name,start,end in [('ma','Mehrarbeit','08:00','16:00'),('abl','Ablöse','09:00','17:00'),('u','Urlaub','','')]]
p={'types':typeset,'overrides':{
 '2027-01-04':{'type_id':'ma','time_mode':'profile'},
 '2027-01-05':{'type_id':'abl','time_mode':'profile'},
 '2027-01-06':{'type_id':'u','time_mode':'profile'}},
 'repeat_rules':[],'plans':{},'cycle':{},'settings':{},'finance':validate_finance(f,{'ma','abl','u'})}
now=datetime(2027,1,7,12,0,tzinfo=timezone.utc)
assert reconcile(p,{},now,timezone.utc), 'First pass must book due shifts'
assert len(p['finance']['entries'])==3,p['finance']['entries']
assert not reconcile(p,{},now,timezone.utc), 'Second pass must be idempotent'
res=calculate(validate_finance(p['finance'],{'ma','abl','u'}),2027)
assert res['accounts'][0]['balance']=='120.0000',res
assert res['accounts'][0]['paid_hours']=='6.25',res
assert res['accounts'][1]['balance']=='33.0000',res
assert res['accounts'][1]['used']=='1',res
# 8 hour booking changed to 4 after the shift ended: automatic postings must be replaced with audit trail
p['finance']['rules'][0]['amount']='4'
assert reconcile(p,{},now,timezone.utc)
res=calculate(p['finance'],2027)
assert res['accounts'][0]['paid_hours']=='2.25',res
assert any(e['void'] for e in p['finance']['entries'])
# Manual receipt from an old system is not added again when automation starts later
p['finance']['auto_from']='2027-01-06'
p['finance']['entries']=[];p['finance']['auto_posted']={}
assert reconcile(p,{},now,timezone.utc)
assert len(p['finance']['entries'])==1
assert p['finance']['entries'][0]['account_id']=='urlaub'
print('PASS auto/annual: signed part-hours, 120h proportional cap, annual 30+4-1, idempotence, changed rule, safe start cutoff')
