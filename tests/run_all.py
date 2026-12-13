#!/usr/bin/env python3
"""Rebuild index.html, run every suite, and record the results in docs/verification.json.

Usage: python tests/run_all.py [--no-browser] [--no-record]
The Playwright suite runs only if the `playwright` package is importable.
"""
import argparse, datetime, importlib.util, json, pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument('--no-browser', action='store_true', help='skip the Playwright suite')
ap.add_argument('--no-record', action='store_true', help='do not rewrite docs/verification.json')
args = ap.parse_args()

py, node = sys.executable, 'node'
suites = [
    [py, 'build.py'],
    [node, 'tests/catalog.test.mjs'],
    [node, 'tests/iv.test.mjs'],
    [node, 'tests/iv-independent.test.mjs'],
    [py, 'tests/static.test.py', 'index.html'],
    [node, 'tests/copy-analytics.test.mjs'],
]
browser = not args.no_browser and importlib.util.find_spec('playwright') is not None
if browser:
    suites.append([py, 'tests/browser.test.py', 'index.html'])

checks, failed = [], False
for cmd in suites:
    label = ' '.join(['python' if c == py else c for c in cmd])
    r = subprocess.run(cmd, cwd=root, capture_output=True, text=True, encoding='utf-8')
    status = 'PASS' if r.returncode == 0 else 'FAIL'
    print(f'{status}  {label}')
    if r.returncode:
        failed = True
        print((r.stdout + r.stderr).strip()[-3000:], file=sys.stderr)
    checks.append({'command': label, 'exitCode': r.returncode, 'output': r.stdout.replace('\r\n', '\n')})

version = next(l[3:].split()[0] for l in (root / 'CHANGELOG.md').read_text(encoding='utf-8').splitlines() if l.startswith('## '))
not_performed = ['Live Pokémon GO command execution', 'Real Umami event ingestion']
if not browser:
    not_performed += ['Browser/mobile visual rendering', 'Real clipboard readback']
if not failed and not args.no_record:
    record = {'version': version, 'date': datetime.date.today().isoformat(), 'checks': checks, 'notPerformed': not_performed}
    (root / 'docs' / 'verification.json').write_text(json.dumps(record, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    print('Recorded docs/verification.json')
sys.exit(1 if failed else 0)
