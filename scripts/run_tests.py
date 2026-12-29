#!/usr/bin/env python3
"""Run each regression in isolation; HA is stubbed only at infrastructure edges."""
from pathlib import Path
import shutil, subprocess, sys
ROOT=Path(__file__).resolve().parents[1]
TESTS=[
 'test_finance.py','test_auto_annual_v110.py','test_v120_yearend.py',
 'test_v130_paid_repeat.py','test_v132_forecast_consistency.py',
 'test_v1313_atomic_booking.py','test_v1313_runtime_refresh.py',
 'test_public_setup.py','test_v142_review.py',
]
for name in TESTS:
    subprocess.run([sys.executable,str(ROOT/'tests'/name)],cwd=ROOT,check=True)
node=shutil.which('node')
if node is None:
    raise SystemExit('Node.js is required for JavaScript syntax and frontend/backend regression checks.')
for name in ['custom_components/shiftdeck/shiftdeck-card.js','docs/demo-data.js','docs/demo.js']:
    subprocess.run([node,'--check',str(ROOT/name)],check=True)
for name in ['test_v1313_frontend.cjs','test_public_frontend.cjs']:
    subprocess.run([node,str(ROOT/'tests'/name)],cwd=ROOT,check=True)
print(f'OK: {len(TESTS)} Python regression scripts, JavaScript syntax and two frontend regression suites.')
