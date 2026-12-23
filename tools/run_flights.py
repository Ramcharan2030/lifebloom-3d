# phone-size check of the flights plus pictures:  python tools/run_flights.py <light> <from> <to>
import sys,time
from playwright.sync_api import sync_playwright
l,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=br.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True).new_page();err=[]
    pg.on('console',lambda m:m.type=='error' and err.append(m.text[:200]));pg.on('pageerror',lambda e:err.append('PAGE '+str(e)[:200]))
    pg.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
    pg.goto('http://localhost:5192/#A-20');pg.wait_for_timeout(2500)
    pg.evaluate(f"import('/tools/test_flights.js').then(m=>m.run(['{l}'],{a},{b}));0");t=time.time()
    while time.time()-t<100 and not pg.evaluate('window.__fdone'):pg.wait_for_timeout(1000)
    r=pg.evaluate('window.__flog');print(l,len(r),'moves, bad:',[x for x in r if x[3]!='ok'],'finished',pg.evaluate('window.__fdone'),'errors',err,flush=True)
    for h in('estate','club','B-12-4-kitchen'):
        pg.goto('http://localhost:5192/#'+h);pg.wait_for_timeout(6000 if h!='estate' else 3500);pg.screenshot(path=f'../Flow-Production/walks/phone-{l}-{h}.png')
    br.close()
