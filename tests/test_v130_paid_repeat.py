"""v1.3: direct MA must never credit AZK; overflow only on AZK+."""
from pathlib import Path
import importlib.util
from datetime import datetime,date
from zoneinfo import ZoneInfo
import sys,types
root=Path(__file__).parents[1]/'custom_components/shiftdeck'
# No HA dependency: load finance as independent calculation module.
spec=importlib.util.spec_from_file_location('shiftdeck_finance_v130',root/'finance.py')
f=importlib.util.module_from_spec(spec);spec.loader.exec_module(f)
account={'id':'azk','name':'Arbeitszeitkonto','unit':'h','opening':{'2026':'118'},'cap':'120',
 'overflow_id':'','overflow_mode':'partial','factor':'1','display_divisor':'','paid_shift_hours':'8',
 'annual_enabled':False,'annual':{},'carry_forward':False}
rules=[{'id':'direct_azkp','type_id':'azkp','account_id':'azk','amount':'8','label':'AZK+', 'paid_direct':False},
 {'id':'direct_ma','type_id':'ma','account_id':'azk','amount':'8','label':'MA','paid_direct':True}]
entries=[{'id':'tx_azk','date':'2026-11-01','account_id':'azk','amount':'8','label':'AZK+',
 'origin':'shift','source_day':'2026-11-01','void':False,'paid_direct':False},
 {'id':'tx_ma','date':'2026-11-02','account_id':'azk','amount':'8','label':'MA',
 'origin':'shift','source_day':'2026-11-02','void':False,'paid_direct':True}]
finance=f.validate_finance({'accounts':[account],'rules':rules,'entries':entries,'confirmations':{}},{'azkp','ma'})
r=f.calculate(finance,2026)
assert r['accounts'][0]['balance']=='120.0000',r
assert r['paid_hours_total']=='14',r  # 6 hours cap + 8 hours direct MA
assert r['accounts'][0]['paid_shifts']=='1',r
assert r['accounts'][0]['paid_remainder']=='6',r
assert any(v['account_id']=='__paid__' and v.get('paid_direct') for v in r['rows'])
# Year boundary: balance flows into 2027 without a reset.
r2=f.calculate(finance,2027)
assert r2['accounts'][0]['balance']=='120.0000',r2
print('PASS v1.3 paid: MA +8 only paid; AZK +8 => +2 AZK, +6 paid; total 14h paid; 2027 carries forward')
