"""No HA installation necessary: deterministic ledger and validation checks."""
from importlib.util import spec_from_file_location, module_from_spec
from pathlib import Path
spec=spec_from_file_location('finance',Path(__file__).parents[1]/'custom_components/shiftdeck/finance.py')
f=module_from_spec(spec);spec.loader.exec_module(f)


def sample(mode='partial'):
    return f.validate_finance({'accounts':[
        {'id':'azk','name':'Arbeitszeitkonto','unit':'h','opening':{'2027':'118,25'},'cap':'120','overflow_id':'ma','overflow_mode':mode,'factor':'1'},
        {'id':'ma','name':'Mehrarbeit','unit':'h','opening':{'2027':'0'},'display_divisor':'8'},
        {'id':'urlaub','name':'Resturlaub','unit':'d','opening':{'2027':'5'},'cap':''}
    ],'rules':[{'id':'r1','type_id':'m','account_id':'azk','amount':'0,25','label':'Ablöse'}],
    'entries':[
        {'id':'tx1','date':'2027-01-05','account_id':'azk','amount':'8','label':'Mehrarbeit','origin':'manual'},
        {'id':'tx2','date':'2027-02-08','account_id':'azk','amount':'-1,5','label':'Abbau','origin':'manual'},
        {'id':'tx3','date':'2027-04-01','account_id':'urlaub','amount':'-1','label':'Urlaub','origin':'manual'},
        {'id':'tx4','date':'2027-01-01','account_id':'azk','amount':'100','label':'Alt storniert','origin':'manual','void':True}
    ],'confirmations':{'2027-01-05':{'type_id':'m'}}},{'f','m','n'})

p=sample();out=f.calculate(p,2027)
acc={a['id']:a for a in out['accounts']}
assert acc['azk']['balance']=='118.5000',out
assert acc['ma']['balance']=='6.2500'
assert acc['urlaub']['balance']=='4.0000'
assert acc['ma']['whole_units']=='0' and acc['ma']['remainder']=='6.2500'
assert out['confirmed_count']==1 and len(out['rows'])==4
p=sample('whole');out=f.calculate(p,2027);acc={a['id']:a for a in out['accounts']}
assert acc['azk']['balance']=='116.7500' and acc['ma']['balance']=='8.0000'
# Work-time accounts are continuous; annual allowances need opt-in carry.
out=f.calculate(p,2028);a28={a['id']:a for a in out['accounts']};assert a28['azk']['balance']=='116.7500' and a28['ma']['balance']=='8.0000' and a28['urlaub']['balance']=='4.0000',out
# Error cases
for bad in ['NaN','Infinity','1.23456','100000000']:
    try:f.decimal(bad)
    except ValueError:pass
    else:raise AssertionError('Accepted invalid input '+bad)
try:f.validate_finance({'accounts':[{'id':'self','name':'Self','overflow_id':'self'}]},set())
except ValueError:pass
else:raise AssertionError('Self overflow allowed')
print('PASS: precise decimals, both cap modes, carry-over, voids, continuous work-time years, display divisor, validation')
