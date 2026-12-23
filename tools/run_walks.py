# plays the room walks in a background Chrome of its own:  python tools/run_walks.py <from> <to> <pc|phone>
import sys,json,time
from playwright.sync_api import sync_playwright
a,b,size=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    kw=dict(viewport={'width':1366,'height':768}) if size=='pc' else dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=br.new_context(**kw).new_page();err=[]
    pg.on('console',lambda m:m.type=='error' and err.append(m.text[:200]));pg.on('pageerror',lambda e:err.append('PAGE '+str(e)[:200]))
    pg.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
    pg.goto('http://localhost:5192/#A-20');pg.wait_for_timeout(3000)
    pg.evaluate(f"import('/tools/test_walks.js').then(m=>m.run({a},{b}));0");n=0;t=time.time()
    while time.time()-t<1500:
        pg.wait_for_timeout(3000);log,done=pg.evaluate('[window.__log||[],window.__done]')
        for x in log[n:]:print(size,*x,sep=' | ',flush=True)
        n=len(log)
        if done:break
    print(size,a,b,'walks',n,'finished',done,'errors',err,'hidden',pg.evaluate('document.hidden'),flush=True)
    pg.screenshot(path=f'../Flow-Production/walks/last-{size}.png');br.close()
