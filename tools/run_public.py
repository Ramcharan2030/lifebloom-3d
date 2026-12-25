# the buttons on the live address:  python tools/run_public.py
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True)
    for n,kw in(('pc',dict(viewport={'width':1366,'height':768})),('phone',dict(viewport={'width':390,'height':844},is_mobile=True,has_touch=True))):
        g=b.new_context(**kw).new_page();g.set_default_timeout(12000);e=[];g.on('pageerror',lambda x:e.append(str(x)));g.on('response',lambda r:r.status>=400 and e.append(r.url))
        g.goto('https://lifebloom-3d.vercel.app/#A-20');g.wait_for_selector('body[data-ready]');g.wait_for_timeout(1500)
        W=lambda:g.evaluate("[document.querySelector('#stage').clientWidth,document.querySelector('#stage').clientHeight]")
        off=g.is_visible('#key');a=W();g.click('#full');g.wait_for_timeout(700);c=W();g.click('#full');g.wait_for_timeout(900);g.click('#avail');g.wait_for_timeout(300)
        print(n,a,'->',c,'->',W(),'| colours at start:',off,'| after switch:',g.inner_text('#key').replace('\n',' '),g.evaluate("[...document.querySelectorAll('#hot path')].map(p=>p.dataset.s).join(' ')"),'| errors',e)
    b.close()
