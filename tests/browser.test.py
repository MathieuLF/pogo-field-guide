"""Actual browser release smoke tests; requires installed Playwright Chromium.
Run: python tests/browser.test.py index.html [--screenshots screenshots]
All requests to external hosts are blocked in this test context, including analytics.
The deployed HTML itself is not edited; clipboard uses the browser API, not a mock.
"""
import argparse, contextlib, http.server, json, pathlib, threading
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

ap=argparse.ArgumentParser();ap.add_argument('html',type=pathlib.Path);ap.add_argument('--screenshots',type=pathlib.Path);ap.add_argument('--executable');args=ap.parse_args()
args.html=args.html.resolve()
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(args.html.parent),**kw)
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
url=origin+'/'+args.html.name
metrics={'cspViolations':None,'viewports':[],'externalRequestsBlocked':[],'clipboard':'not run','modal':'not run'}
try:
    with sync_playwright() as p:
        kw={'headless':True}
        if args.executable:kw['executable_path']=args.executable
        browser=p.chromium.launch(**kw)
        context=browser.new_context(locale='fr-CA',viewport={'width':1440,'height':1000},reduced_motion='reduce')
        context.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
        def routing(route):
            if urlparse(route.request.url).netloc==urlparse(origin).netloc:route.continue_()
            else:metrics['externalRequestsBlocked'].append(route.request.url);route.abort()
        context.route('**/*',routing)
        context.add_init_script("window.__cspViolations=[];document.addEventListener('securitypolicyviolation',e=>window.__cspViolations.push(e.violatedDirective+' '+e.blockedURI))")
        page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url);page.wait_for_selector('.row');expect(page.locator('#ui')).to_have_value('fr');expect(page.locator('#game')).to_have_value('en')
        for ui in ['fr','en']:
            page.select_option('#ui',ui)
            for game in ['en','fr']:
                page.select_option('#game',game)
                page.locator('[data-tab="all"]').click()
                assert page.locator('.row').count()>50
                # Every displayed command copies exactly its text (no prompt marker).
                row=page.locator('.row').first
                query=row.locator('.cmd').inner_text()
                row.locator('.copy').click()
                assert page.evaluate('navigator.clipboard.readText()')==query
        metrics['clipboard']='real Clipboard API readback passed for four UI/game combinations'
        page.select_option('#ui','fr');page.select_option('#game','en')
        row=page.locator('.row').first;row_id=row.get_attribute('id');row.locator('.pin').click()
        page.reload();page.locator('[data-tab="pinned"]').click();assert page.locator('.row').count()>=1
        assert page.locator('[id="'+row_id+'"]').count()==1
        page.locator('[data-tab="all"]').click();page.locator('#search').fill('0attack&0defense&0hp');expect(page.locator('#results .group h2')).to_have_count(1);assert page.locator('.row').count()>0
        page.locator('#search').fill('NO_SUCH_COMMAND_72912');expect(page.locator('.row')).to_have_count(0);expect(page.locator('.empty')).to_be_visible()
        page.locator('#search').fill('')
        page.locator('[data-tab="builder"]').click();page.locator('[data-mode="95"]').click();page.select_option('#game','fr')
        full=page.locator('#builderQuery').inner_text();page.locator('#builderCopy').click();assert page.evaluate('navigator.clipboard.readText()')==full
        page.locator('#today').check();expect(page.locator('#old')).to_be_disabled();assert page.locator('#builderQuery').inner_text().endswith('&âge0')
        page.locator('#today').uncheck();expect(page.locator('#old')).to_be_enabled()
        page.locator('#creditsOpen').click();dialog=page.locator('#creditsDialog');expect(dialog).to_be_visible();assert dialog.evaluate('(d)=>d.open')
        assert page.evaluate('document.getElementById("creditsDialog").contains(document.activeElement)')
        for _ in range(12):
            page.keyboard.press('Tab');assert page.evaluate('document.getElementById("creditsDialog").contains(document.activeElement)')
        page.keyboard.press('/');assert page.evaluate('document.getElementById("creditsDialog").contains(document.activeElement)')
        page.keyboard.press('Escape');expect(dialog).not_to_be_visible();assert page.evaluate('document.activeElement.id')=='creditsOpen'
        metrics['modal']='focus contained, slash ignored, Escape closed, focus returned'
        for width in [320,360,390,430,768,1440]:
            page.set_viewport_size({'width':width,'height':844 if width<768 else 1000})
            for view in ['all','secret','builder']:
                page.locator(f'[data-tab="{view}"]').click()
                overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
                assert overflow<=1,f'{width}/{view}: overflow {overflow}px'
            page.locator('#creditsOpen').click()
            overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth');assert overflow<=1
            box=dialog.bounding_box();assert box['x']>=0 and box['x']+box['width']<=width+1
            page.locator('#creditsClose').click()
            if args.screenshots:
                args.screenshots.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(args.screenshots/f'pogo-{width}.png'))
            metrics['viewports'].append(width)
        assert not errors,errors
        # External requests are aborted by routing (not CSP), so any violation here is a real policy bug.
        violations=page.evaluate('window.__cspViolations');assert not violations,violations
        metrics['cspViolations']=violations
        metrics['pageErrors']=errors;metrics['result']='PASS'
        browser.close()
finally:server.shutdown();server.server_close()
print(json.dumps(metrics,indent=2))
