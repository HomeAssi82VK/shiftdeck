"""Exact regression for 10.0h carry-in + 8h completed + 8h next shift.
No Home Assistant dependency needed for calculation tests.
"""
import sys, types
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
root=Path(__file__).resolve().parents[1]/'custom_components'
sys.path.insert(0,str(root))
pkg=types.ModuleType('shiftdeck');pkg.__path__=[str(root/'shiftdeck')];sys.modules.setdefault('shiftdeck',pkg)
from shiftdeck.finance import calculate,validate_finance
from shiftdeck.forecast import project_year_end
from shiftdeck.schedule import events_index

berlin=ZoneInfo('Europe/Berlin')
now=datetime(2026,11,1,0,55,tzinfo=berlin)
base={'types':[{'id':'AZK_M','name':'AZK+ Mittag','short':'AZK+','color':'#223388','match':'AZK+ Mittag','start':'13:45','end':'21:45'}],
      'settings':{'calendar_entity':'','prefer_calendar':False},'plans':{},'cycle':{},
      'overrides':{'2026-10-31':{'type_id':'AZK_M','time_mode':'profile'}, '2026-11-01':{'type_id':'AZK_M','time_mode':'profile'}},'repeat_rules':[],
      'finance':{'accounts':[{'id':'azk','name':'Arbeitszeitkonto','unit':'h','cap':'120','opening':{'2026':'0'},'paid_shift_hours':'8'}],
                 'rules':[{'id':'plus8','type_id':'AZK_M','account_id':'azk','amount':'8','label':'AZK+ Mittag'}],
                 'entries':[{'id':'carry','date':'2026-01-03','account_id':'azk','amount':'10.0','label':'Saldoübernahme','origin':'manual'},
                            {'id':'auto1','date':'2026-10-31','account_id':'azk','amount':'8','label':'AZK+ Mittag','origin':'shift','source_day':'2026-10-31'}],
                 'confirmations':{},'auto_enabled':True,'auto_from':'2026-10-31','auto_posted':{'2026-10-31':'signature'}}}
base['finance']=validate_finance(base['finance'],{'AZK_M'})

def verify(expected_actual,expected_future):
    actual=calculate(base['finance'],2026)['accounts'][0]
    projected=project_year_end(base,events_index([],berlin),now,berlin)
    future=projected['accounts'][0]
    assert float(actual['balance'])==expected_actual,(actual,expected_actual)
    assert float(future['current'])==expected_actual,(future,expected_actual)
    assert float(future['year_end'])==expected_future,(future,expected_future)
    assert round(float(future['year_end'])-float(actual['balance']),4)==round(expected_future-expected_actual,4),future
    return projected

projection=verify(18.0,26.0)
assert projection['planned_bookings']==1,projection
# When a manual posting is cancelled, neither projected balance nor current balance
# may retain it. The underlying 8h worked shift remains posted and the next 8h remains future.
base['finance']['entries'][0]['void']=True
projection=verify(8,16)
assert projection['planned_bookings']==1
# If the synthetic initial manual 10.0h is restored, the year-end becomes 26.0h again.
base['finance']['entries'][0]['void']=False
verify(18.0,26.0)
print('PASS 1.3.2: 10.0+8 booked, +8 future => 18.0/26.0; void => 8/16; restored => 18.0/26.0')
