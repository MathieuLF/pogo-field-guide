#!/usr/bin/env python3
"""Build a portable HTML from readable source files. No third-party dependencies."""
import json
from pathlib import Path
root=Path(__file__).resolve().parent
src=root/'src'
text=(src/'template.html').read_text(encoding='utf-8')
labels='const I='+json.dumps(json.loads((src/'labels.json').read_text(encoding='utf-8')),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';'
data=json.loads((src/'commands.json').read_text(encoding='utf-8'))
# Keep provenance in readable source/audit, not repeated in the portable UI.
embedded=[{k:v for k,v in item.items() if k not in ('evidence','sources','checked','liveTested')} for item in data]
replacements={
 '@@STYLE@@':(src/'style.css').read_text(encoding='utf-8'),
 '@@DATA@@':json.dumps(embedded,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c'),
 '@@ENGINE@@':(src/'engine.js').read_text(encoding='utf-8'),
 '@@LABELS@@':labels,
 '@@ANALYTICS@@':(src/'analytics.js').read_text(encoding='utf-8'),
 '@@APP@@':(src/'app.js').read_text(encoding='utf-8'),
}
for key,value in replacements.items():
 if key not in text:raise ValueError(f'Missing build marker: {key}')
 text=text.replace(key,value)
(root/'index.html').write_text(text,encoding='utf-8',newline='\n')
print(f'Built index.html: {len(text.encode("utf-8"))} bytes / {len(data)} commands')
