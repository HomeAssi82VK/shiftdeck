#!/usr/bin/env python3
"""Create a deterministic install archive containing only the HA integration."""
from pathlib import Path
import argparse,json,subprocess,sys,zipfile
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--tag');args=parser.parse_args()
version=json.loads((ROOT/'custom_components/shiftdeck/manifest.json').read_text())['version']
if args.tag and args.tag.removeprefix('v')!=version:
    raise SystemExit(f'Tag {args.tag} does not match manifest {version}')
subprocess.run([sys.executable,str(ROOT/'scripts/check_release.py')],check=True,cwd=ROOT)
subprocess.run([sys.executable,str(ROOT/'scripts/run_tests.py')],check=True,cwd=ROOT)
output=ROOT/'dist'/f'ShiftDeck-{version}-Installation.zip';output.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted((ROOT/'custom_components/shiftdeck').rglob('*')):
        if not p.is_file() or '__pycache__' in p.parts or p.suffix in ('.pyc','.pyo'):continue
        info=zipfile.ZipInfo(p.relative_to(ROOT).as_posix(),date_time=(2026,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.create_system=3
        info.external_attr=0o644<<16;z.writestr(info,p.read_bytes())
with zipfile.ZipFile(output) as z:
    if z.testzip() is not None:raise SystemExit('Archive verification failed')
print(output)
