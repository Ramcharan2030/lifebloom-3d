# plays a few walks and flights on the live address:  python tools/run_live.py <pc|phone> <walks|flights> <from> <to> [light]
import sys,time,os
from playwright.sync_api import sync_playwright
size,kind,a,b=sys.argv[1:5];l=(sys.argv+['day'])[5];U='https://lifebloom-3d.vercel.app';here=os.path.dirname(os.path.abspath(__file__))
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    kw=dict(viewport={'width':1366,'height':768}) if size=='pc' else dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=br.new_context(**kw).new_page();err=[]
    pg.route('**/tools/*',lambda r:r.fulfill(path=os.path.join(here,r.request.url.split('/')[-1]),content_type='text/javascript')) # testers are not published
    pg.on('console',lambda m:m.type=='error' and err.append(m.text[:200]));pg.on('pageerror',lambda e:err.append('PAGE '+str(e)[:200]))
    pg.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
    t=time.time();pg.goto(U+'/#A-20',wait_until='load');ld=time.time()-t;pg.wait_for_timeout(4000)
    D,G=('__done','__log') if kind=='walks' else('__fdone','__flog')
    pg.evaluate(f"import('/tools/test_{kind}.js').then(m=>m.run({'' if kind=='walks' else repr([l])+','}{a},{b}));0");t=time.time()
    while time.time()-t<85 and not pg.evaluate('window.'+D):pg.wait_for_timeout(1000)
    print(size,kind,'page opened in %.1fs'%ld,*[' | '.join(map(str,x)) for x in pg.evaluate('window.'+G)],'errors '+str(err),sep='\n  ',flush=True)
    pg.goto(U+'/#A-12-4-living');pg.wait_for_timeout(7000);pg.screenshot(path=f'../Flow-Production/walks/live-{size}.png');br.close()
