# estate -> garden place and back, two films joined, plus pictures of the arrows:  python tools/run_places.py <pc|phone> <light> [address]
import sys
from playwright.sync_api import sync_playwright
size,l=sys.argv[1:3];U=(sys.argv+['http://localhost:5192'])[3]
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    kw=dict(viewport={'width':1366,'height':768}) if size=='pc' else dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=br.new_context(**kw).new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('response',lambda r:r.status>=400 and err.append(f'{r.status} {r.url}'))
    pg.goto(U+'/#entry');pg.wait_for_selector('body[data-ready]');pg.wait_for_timeout(1500)
    pg.evaluate("l=>{if(window.__s().time!==l)document.querySelector(`#light input[value=${l}]`).click()}",l);pg.wait_for_timeout(1500)
    pg.screenshot(path=f'../Flow-Production/walks/ways-{size}-{l}.png')
    for k in ('kids','pickleball') if size=='pc' else ('water',):
        for a,b in(('estate',k),(k,'estate')):
            pg.evaluate("h=>location.hash=h",a);pg.wait_for_timeout(600);pg.wait_for_function("!document.querySelector('#stage').classList.contains('moving')",timeout=30000);pg.wait_for_timeout(700)
            r=pg.evaluate("""async h=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),s=[];const t=performance.now();location.hash=h;await w(300);while(performance.now()-t<30000){const v=document.querySelector('#world video.on');if(v){const n=v.id+(/grade/.test(v.className)?' TINTED':'');let e=s.at(-1);if(!e||e.n!==n||v.currentTime<e.at-1)s.push(e={n,at:0});e.at=Math.max(e.at,v.currentTime);e.d=v.duration}if(!document.querySelector('#stage').classList.contains('moving')&&performance.now()-t>900)break;await w(30)}return s.map(e=>e.n+' '+e.at.toFixed(1)+'/'+e.d.toFixed(1))}""",b)
            print(size,l,a,'->',b,r,'at',pg.evaluate('location.hash'))
            if b==k:pg.wait_for_timeout(500);pg.screenshot(path=f'../Flow-Production/walks/place-{size}-{l}-{k}.png')
    print('errors',err);br.close()
