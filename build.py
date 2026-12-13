#!/usr/bin/env python3
"""Build a portable HTML from readable source files. No third-party dependencies.

- The release version is read from the first "## [x.y.z]" heading of CHANGELOG.md
  and injected wherever @@VERSION@@ appears (template, labels, analytics).
- A strict Content-Security-Policy <meta> is generated from SHA-256 hashes of the
  final inline <style> and executable <script> blocks, so no 'unsafe-inline' is needed.
"""
import base64, hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / 'src'
ANALYTICS_ORIGIN = 'https://stats.nethercore.dev'


def read(path):
    return path.read_text(encoding='utf-8')


def release_version():
    match = re.search(r'^## \[?(\d+\.\d+\.\d+)\]?', read(root / 'CHANGELOG.md'), re.M)
    if not match:
        raise ValueError('CHANGELOG.md needs a "## [x.y.z]" release heading')
    return match.group(1)


def embed_json(value):
    # '<' is escaped so embedded data can never close its <script> element.
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def sha256(text):
    return "'sha256-" + base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode() + "'"


def csp(html):
    styles = re.findall(r'<style>(.*?)</style>', html, re.S)
    scripts = [body for attrs, body in re.findall(r'<script([^>]*)>(.*?)</script>', html, re.S)
               if 'src=' not in attrs and 'application/json' not in attrs]
    if len(styles) != 1 or len(scripts) != 2:
        raise ValueError(f'Unexpected inline blocks: {len(styles)} style / {len(scripts)} script')
    return '; '.join([
        "default-src 'none'",
        'script-src ' + ' '.join(map(sha256, scripts)) + ' ' + ANALYTICS_ORIGIN,
        'style-src ' + sha256(styles[0]),
        'connect-src ' + ANALYTICS_ORIGIN,
        'img-src data:',
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
    ])


def build():
    version = release_version()
    text = read(src / 'template.html')
    labels = json.loads(read(src / 'labels.json').replace('@@VERSION@@', version))
    data = json.loads(read(src / 'commands.json'))
    # Keep provenance in readable source/audit, not repeated in the portable UI.
    embedded = [{k: v for k, v in item.items() if k not in ('evidence', 'sources', 'checked', 'liveTested')} for item in data]
    replacements = {
        '@@STYLE@@': read(src / 'style.css'),
        '@@DATA@@': embed_json(embedded),
        '@@ENGINE@@': read(src / 'engine.js'),
        '@@LABELS@@': 'const I=' + embed_json(labels) + ';',
        '@@ANALYTICS@@': read(src / 'analytics.js').replace('@@VERSION@@', version),
        '@@APP@@': read(src / 'app.js'),
        '@@VERSION@@': version,
    }
    for key, value in replacements.items():
        if key not in text:
            raise ValueError(f'Missing build marker: {key}')
        text = text.replace(key, value)
    if '@@CSP@@' not in text:
        raise ValueError('Missing build marker: @@CSP@@')
    text = text.replace('@@CSP@@', csp(text))
    leftover = re.findall(r'@@[A-Z]+@@', text)
    if leftover:
        raise ValueError(f'Unreplaced build markers: {sorted(set(leftover))}')
    (root / 'index.html').write_text(text, encoding='utf-8', newline='\n')
    print(f'Built index.html v{version}: {len(text.encode("utf-8"))} bytes / {len(data)} commands')


if __name__ == '__main__':
    build()
