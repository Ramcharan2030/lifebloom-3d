import sys,time
from playwright.sync_api import sync_playwright
args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'] if sys.argv[1]=='gpu' else []
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=args);pg=b.new_page(viewport=dict(width=1280,height=720));pg.on('crash',lambda *_:print('CRASH',flush=True));pg.on('console',lambda m:print('  log',m.text[:100]))
    pg.goto('http://127.0.0.1:5192/');pg.wait_for_selector('body[data-ready]')
    H='#A-20-4-living'
    for h in(H,*sum([[f'>{d}',H] for d in('master','sitout','study','kitchen','dining')],[])):
        try:
            if h[0]=='>':pg.evaluate("d=>document.querySelector(`#ways [data-k=\"${d}\"]`).click()",h[1:]);pg.wait_for_function("d=>location.hash.endsWith('-'+d)&&!document.querySelector('.moving')",arg=h[1:],timeout=12000)
            else:pg.evaluate("h=>{location.hash=h}",h);pg.wait_for_function("h=>location.hash==h&&document.querySelector('.looking')&&!document.querySelector('.moving')",arg=h,timeout=12000)
            print(sys.argv[1],h,'ok',flush=True)
        except Exception as e:print(sys.argv[1],h,str(e)[:70],flush=True);break
    b.close()
