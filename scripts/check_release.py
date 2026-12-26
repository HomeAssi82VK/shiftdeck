#!/usr/bin/env python3
"""Validate the public repository, examples, local links and frontend exports."""
from pathlib import Path
import ast,json,re,sys
from urllib.parse import unquote,urlsplit
import yaml
ROOT=Path(__file__).resolve().parents[1]
INTEGRATION=ROOT/'custom_components/shiftdeck'
class UniqueLoader(yaml.SafeLoader):pass
def mapping(loader,node,deep=False):
    seen={}
    for key,value in node.value:
        k=loader.construct_object(key,deep=deep)
        if k in seen:raise ValueError(f'duplicate YAML key: {k}')
        seen[k]=loader.construct_object(value,deep=deep)
    return seen
UniqueLoader.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG,mapping)
errors=[]
def check(ok,message):
    if not ok:errors.append(message)
required=['README.md','LICENSE','CHANGELOG.md','hacs.json','custom_components/shiftdeck/manifest.json',
 'custom_components/shiftdeck/shiftdeck-card.js','custom_components/shiftdeck/brand/icon.png',
 'docs/INSTALLATION.md','docs/BEDIENUNG.md','docs/KARTEN.md','docs/ZEITKONTEN.md','docs/FEHLERSUCHE.md',
 'docs/VEROEFFENTLICHEN.md','docs/ENTWICKLUNG.md','examples/dashboard.yaml']
for name in required:check((ROOT/name).is_file(),f'missing file: {name}')
for p in ROOT.rglob('*'):
    if not p.is_file() or any(x in p.parts for x in ('__pycache__','.git','.venv','dist')):continue
    rel=p.relative_to(ROOT)
    if p.suffix=='.py':ast.parse(p.read_text(),filename=str(rel))
    if p.suffix=='.json':json.loads(p.read_text())
    if p.suffix in ('.yaml','.yml'):yaml.load(p.read_text(),Loader=UniqueLoader)
    if p.suffix=='.md':
        for link in re.findall(r'\]\(([^)]+)\)',p.read_text()):
            target=link.split('#')[0].split()[0]
            if not target or urlsplit(target).scheme:continue
            check((p.parent/unquote(target)).exists(),f'broken local link in {rel}: {target}')
m=json.loads((INTEGRATION/'manifest.json').read_text());h=json.loads((ROOT/'hacs.json').read_text())
check(m['domain']=='shiftdeck','manifest domain mismatch')
version=m.get('version','')
check(isinstance(version,str) and re.fullmatch(r'\d+\.\d+\.\d+',version) is not None,'manifest version must use major.minor.patch')
check(m['documentation']=='https://github.com/HomeAssi82VK/shiftdeck','documentation URL mismatch')
check(m['issue_tracker'].endswith('/shiftdeck/issues'),'issue URL mismatch')
check(m['codeowners']==['@HomeAssi82VK'],'public maintainer mismatch')
check(m.get('config_flow') is False,'installation must be described as YAML-based')
check(h['name']=='ShiftDeck','HACS name mismatch')
check(len(list((ROOT/'custom_components').iterdir()))==1,'one integration per repository required')
js=(INTEGRATION/'shiftdeck-card.js').read_text()
for name in ('shiftdeck-card','shiftdeck-compact-card','shiftdeck-display-card'):
    check(f"customElements.define('{name}'" in js,f'missing frontend card: {name}')
for marker in ('kwgt','widget_setup','widget_get','widget_revoke','sd_slide','installMobileNavigation','window.history'):
    check(marker.lower() not in js.lower(),f'removed feature in frontend: {marker}')
for p in INTEGRATION.rglob('*'):
    if p.is_file() and p.suffix in ('.py','.js','.json'):
        s=p.read_text()
        for marker in ('widget_api','widget_render','async_setup_widget','from PIL','192.168.'):
            check(marker not in s,f'unexpected runtime dependency/data: {p.name}: {marker}')
for name in ('fonts','widget_api.py','widget_render.py','kwgt.py'):
    check(not (INTEGRATION/name).exists(),f'excluded component present: {name}')
check(f"const VERSION='{version}'" in js,'frontend version mismatch')
for p in (ROOT/'examples').glob('*.yaml'):
    s=p.read_text()
    check(not re.search(r'\b(?:10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)\b',s),f'private address in example: {p.name}')
check(not list(ROOT.glob('*.profiles')) and not (ROOT/'.storage').exists(),'private store in repository')
if errors:raise SystemExit('\n'.join(errors))
print('OK: public repository layout, JSON/YAML (including duplicate keys), Python syntax, local links, three card exports, metadata and removed runtime modules.')
