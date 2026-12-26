#!/usr/bin/env python3
"""Generate a reproducible, entirely synthetic offline demonstration snapshot."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import json,sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tests'))
from ha_test_support import m
from shiftdeck.finance import calculate
from shiftdeck.forecast import project_year_end
p=m.default_profile()
for t in p['types']:
    if t['id'] in ('f','m','n'):
        t['start'],t['end']={'f':('06:00','14:00'),'m':('14:00','22:00'),'n':('22:00','06:00')}[t['id']]
p['plans']={'2027':{'mode':'cycle','anchor':'2027-01-01','steps':['f','f','m','m','n','n','r','r']}}
p['finance']['accounts']=[
 {'id':'time','name':'Arbeitszeitkonto','unit':'h','opening':{'2027':'20'},'cap':''},
 {'id':'leave','name':'Urlaubstage','unit':'d','annual_enabled':True,'annual':{'2027':{'entitlement':'28','carry':'0','correction':'0'}}}]
p['finance']['rules']=[{'id':'leave_day','type_id':'u','account_id':'leave','amount':'-1','label':'Fiktiver Urlaubstag'}]
for day in ['2027-07-12','2027-07-13']:
    p['overrides'][day]={'type_id':'u','start':'','end':'','time_mode':'profile','note':'Fiktive Demo','next_day':False}
p={**m.validate_payload(p),'revision':0}
now=datetime(2027,1,15,10,tzinfo=ZoneInfo('Europe/Berlin'))
stats=calculate(p['finance'],2027)
stats['year_end_projection']=project_year_end(p,{},now,ZoneInfo('Europe/Berlin'))
stats['diagnostics']={'revision':0,'year':2027,'active_entries':[],'voided_entries':[],'ledger_rows':stats['rows']}
fixture={'notice':'Ausschließlich fiktive Daten; keine Speicherung und keine HA-Verbindung.','clock':'2027-01-15T10:00:00+01:00','profile':p,'statistics':stats}
(ROOT/'docs/demo-data.js').write_text('/* Synthetic offline snapshot. Not loaded by the integration. */\nwindow.SHIFTDECK_DEMO='+json.dumps(fixture,ensure_ascii=False,indent=2)+';\n')
print('Generated deterministic offline demo with empty journal and synthetic 20 h / 28-day accounts.')
