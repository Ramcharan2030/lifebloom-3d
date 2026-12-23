# t3.py part n : every 360 room: right picture in 3 lights, a full turn, labels never overlap at 3 sizes, every label leads to its room and back
import sys,json
from playwright.sync_api import sync_playwright
a,n=int(sys.argv[1]),int(sys.argv[2]);J=json.load(open('jobs.json'));M=json.load(open('D:/3d website/palma-explore/media/media.json'))['panos']
LIM=int(sys.argv[3]) if len(sys.argv)>3 else 99
SL=lambda k:k.split('-',1)[1] if k.split('-')[0] in('a5','a6','aw','aw2','bs','bn') else k
J=[j for j in J if j['k']+'-sunset' in M][a::n];er=[];ok=0
V="[...document.querySelectorAll('#ways .pin')].filter(e=>getComputedStyle(e).visibility!='hidden').map(e=>{const r=e.getBoundingClientRect();return [e.dataset.k,r.left,r.top,r.right,r.bottom]})"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1280,height=720));req=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('request',lambda r:'/pano/' in r.url and req.append(r.url.split('/')[-1]));pg.on('response',lambda r:r.status>=400 and er.append(r.url))
    pg.goto('http://127.0.0.1:5192/');pg.wait_for_selector('body[data-ready]')
    for j in J:
        k,H=j['k'],f"#{j['home'][0]}-20-{j['home'][1]}-{SL(j['k'])}";bad=[]
        try:
            req.clear();pg.evaluate("h=>{location.hash=h}",H);pg.wait_for_function("h=>location.hash==h&&document.querySelector('.looking')&&!document.querySelector('.moving')",arg=H,timeout=25000);pg.wait_for_timeout(350);pg.focus('#look');pg.keyboard.press('Home')
            pg.screenshot(path=f't/r-{k}.jpg',type='jpeg',quality=80)
            seen=set()
            for w,h in((1280,720),(390,844),(844,390)):
                pg.set_viewport_size(dict(width=w,height=h));pg.wait_for_timeout(120);y0=pg.evaluate("__s().look.yaw");pg.keyboard.down('ArrowRight');turn=0;last=y0
                for _ in range(60):
                    pg.wait_for_timeout(70);y=pg.evaluate("__s().look.yaw");turn+=(y-last)%360;last=y;q=pg.evaluate(V);seen|={i[0] for i in q}
                    for x,A in enumerate(q):
                        for B in q[x+1:]:
                            if A[1]<B[3]-2 and B[1]<A[3]-2 and A[2]<B[4]-2 and B[2]<A[4]-2:bad.append(f'{A[0]}/{B[0]} overlap at {w}') if f'{A[0]}/{B[0]} overlap at {w}' not in bad else None
                    if turn>=360:break
                pg.keyboard.up('ArrowRight')
                if turn<360:bad.append(f'only turned {turn:.0f} at {w}')
            pg.set_viewport_size(dict(width=1280,height=720));pg.wait_for_timeout(500)
            for t in('day','night','sunset'):
                pg.click(f'#light label:has(input[value={t}])');pg.wait_for_timeout(600)
                if not any(r==f'{k}-{t}.avif' for r in req):bad.append('no '+t)
            all_=pg.evaluate("[...document.querySelectorAll('#ways .pin')].map(e=>e.dataset.k)")
            if set(all_)-seen:bad.append('never seen '+str(set(all_)-seen))
            for d in all_[:LIM]:
                pg.evaluate("d=>document.querySelector(`#ways [data-k=\"${d}\"]`).click()",d)
                pg.wait_for_function("d=>location.hash.endsWith('-'+d)&&!document.querySelector('.moving')",arg=d,timeout=25000)
                pg.evaluate("h=>{location.hash=h}",H);pg.wait_for_function("h=>location.hash==h&&document.querySelector('.looking')&&!document.querySelector('.moving')",arg=H,timeout=25000)
            if not all_:bad.append('no labels')
        except Exception as e:bad.append(str(e)[:120])
        ok+=not bad;print(k,'OK' if not bad else bad,flush=True)
    print('passed',ok,'of',len(J),'errors',er[:4]);b.close()
