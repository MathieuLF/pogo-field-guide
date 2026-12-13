"""Static release checks for the self-contained PoGO HTML. No browser/game execution."""
import argparse, base64, collections, hashlib, json, pathlib, re, subprocess, tempfile
from html.parser import HTMLParser
from urllib.parse import urlparse

parser=argparse.ArgumentParser()
parser.add_argument('html',type=pathlib.Path)
args=parser.parse_args()
source=args.html.read_text(encoding='utf-8')
class Scan(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.elements=[];self.scripts=[];self.current=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);self.elements.append((tag,a))
        if tag=='script':self.current={'attrs':a,'text':''}
    def handle_data(self,data):
        if self.current is not None:self.current['text']+=data
    def handle_endtag(self,tag):
        if tag=='script' and self.current is not None:self.scripts.append(self.current);self.current=None
scan=Scan();scan.feed(source)
ids=[a['id'] for tag,a in scan.elements if 'id' in a]
assert len(set(ids))==len(ids), 'duplicate static IDs: '+str([k for k,v in collections.Counter(ids).items() if v>1])
for tag,a in scan.elements:
    for attr in ['aria-labelledby','aria-describedby','aria-controls']:
        for ref in a.get(attr,'').split():assert ref in ids,f'{attr} target missing: {ref}'
    if tag=='button':assert a.get('type') in ('button','submit','reset'), 'explicit button type required'
viewport=next(a['content'] for t,a in scan.elements if t=='meta' and a.get('name')=='viewport')
assert 'width=device-width' in viewport
assert 'user-scalable=no' not in viewport and 'maximum-scale=1' not in viewport
assert '@media' in source and 'prefers-reduced-motion' in source, 'reduced motion support required'
for required in ['ui','game','search','builderQuery','builderCopy','creditsDialog','creditsOpen','creditsClose']:
    assert required in ids,'required UI missing: '+required
modal=next(a for t,a in scan.elements if t=='dialog' and a.get('id')=='creditsDialog')
assert modal.get('aria-labelledby') or modal.get('aria-label'), 'modal accessible name required'
links=[a for t,a in scan.elements if t=='a' and 'nethercore' in a.get('href','').lower()]
assert links,'Nethercore Studio footer link required'
assert any(a.get('target')=='_blank' and {'noopener','noreferrer'}.issubset(set(a.get('rel','').split())) for a in links),'safe new-tab link required'
external_scripts=[s for s in scan.scripts if s['attrs'].get('src')]
for s in external_scripts:
    assert s['attrs']['src']=='https://stats.nethercore.dev/script.js','unapproved external script: '+s['attrs']['src']
    assert s['attrs'].get('data-website-id')=='c9ad7d86-5f91-4569-9956-03dc759113f1', 'analytics website ID mismatch'
assert len(external_scripts)<=1,'duplicate analytics load'
data=next(s['text'] for s in scan.scripts if s['attrs'].get('id')=='filter-data')
filters=json.loads(data)
assert len(filters)>50,'catalog unexpectedly small'
assert len(set(f['id'] for f in filters))==len(filters),'duplicate catalog IDs'
for f in filters:
    assert f.get('scope') in ('storage','friends','pokedex'),f'{f["id"]}: unknown scope'
    for language in ('en','fr'):
        for key in ('title','desc','query'):
            assert isinstance(f[key].get(language),str) and f[key][language].strip(),f'{f["id"]}: missing {key}.{language}'
        query=f['query'][language]
        assert not re.search(r'[\r\n\u00a0]',query),f'{f["id"]}: query contains invisible separator'
        assert '&amp;' not in query and 'undefined' not in query,f'{f["id"]}: malformed query'
# Content-Security-Policy: strict, hash-based, and matching the exact inline blocks.
assert not re.search(r'@@[A-Z]+@@',source),'unreplaced build marker'
policy=next((a['content'] for t,a in scan.elements if t=='meta' and a.get('http-equiv','').lower()=='content-security-policy'),None)
assert policy,'CSP meta required'
assert source.index('Content-Security-Policy')<source.index('<script'),'CSP must precede scripts'
directives={d.split()[0]:d.split()[1:] for d in (x.strip() for x in policy.split(';')) if d}
assert directives.get('default-src')==["'none'"],'default-src must be none'
assert all("'unsafe-" not in v for vals in directives.values() for v in vals),'no unsafe-* sources allowed'
digest=lambda text:"'sha256-"+base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode()+"'"
inline=[s['text'] for s in scan.scripts if not s['attrs'].get('src') and s['attrs'].get('type')!='application/json']
assert sorted(digest(t) for t in inline)==sorted(v for v in directives['script-src'] if v.startswith("'sha256-")),'script hashes stale: rebuild'
styles=re.findall(r'<style>(.*?)</style>',source,re.S)
assert [digest(t) for t in styles]==directives['style-src'],'style hash stale: rebuild'
for s in external_scripts:
    src=urlparse(s['attrs']['src']);assert f'{src.scheme}://{src.netloc}' in directives['script-src'],'external script not allowed by CSP'
with tempfile.TemporaryDirectory(prefix='pogo-js-parse-') as tmp:
    checked=0
    for i,s in enumerate(scan.scripts):
        if s['attrs'].get('src') or s['attrs'].get('type')=='application/json':continue
        extension='mjs' if s['attrs'].get('type')=='module' else 'js'
        target=pathlib.Path(tmp)/f'{i}.{extension}';target.write_text(s['text'],encoding='utf-8')
        r=subprocess.run(['node','--check',str(target)],text=True,capture_output=True)
        assert r.returncode==0,r.stderr
        checked+=1
print(json.dumps({'result':'PASS','file':args.html.name,'bytes':len(source.encode('utf-8')),'catalog':len(filters),'scriptsParsed':checked,'externalAnalyticsScripts':len(external_scripts),'csp':'hash-based, '+str(len(inline))+' scripts + '+str(len(styles))+' style','limitations':'Static assertions only. No rendering, game or clipboard test.'},indent=2))
