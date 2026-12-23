# phone touch, landscape, reduced motion, broken picture, no WebGL, lights in quick succession, B tower unaffected
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:5192/';er=[]
A=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'];L="(()=>{const l=__s().look;return l?[+l.yaw.toFixed(1),+l.pitch.toFixed(1),+l.fov.toFixed(1),l.mixb]:l})()"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=A)
    def page(w=1280,h=720,**k):
        c=b.new_context(viewport=dict(width=w,height=h),**k);pg=c.new_page();pg.on('pageerror',lambda e:er.append(str(e)));return pg
    pg=page();pg.goto(U+'#A-7-5-living');pg.wait_for_selector('.looking');px="(async()=>{const s=document.querySelector('#look');return await new Promise(r=>requestAnimationFrame(()=>r(__s().time)))})()"
    pg.wait_for_timeout(700)
    for t in('day','night','day','sunset','night','sunset','day'):pg.click(f'#light label:has(input[value={t}])');pg.wait_for_timeout(130)
    pg.wait_for_timeout(1500);pg.screenshot(path='t/quick.png');print('quick lights end',pg.evaluate(px),pg.evaluate(L));pg.close()
    pg=page(390,844,has_touch=True,is_mobile=True,device_scale_factor=2);pg.goto(U+'#A-20-4-living');pg.wait_for_selector('.looking');pg.wait_for_timeout(800);a=pg.evaluate(L);c=pg.context.new_cdp_session(pg)
    T=lambda k,*q:c.send('Input.dispatchTouchEvent',dict(type=k,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(q)]))
    pg.screenshot(path='t/ph1.png');T('touchStart',(300,250))
    for i in range(12):T('touchMove',(300-20*i,250));pg.wait_for_timeout(16)
    pg.wait_for_timeout(120);T('touchEnd');pg.wait_for_timeout(300);m=pg.evaluate(L);T('touchStart',(150,250),(240,250))
    for i in range(10):T('touchMove',(150-6*i,250),(240+6*i,250));pg.wait_for_timeout(16)
    T('touchEnd');pg.wait_for_timeout(200);print('phone',a,'swipe',m,'pinch',pg.evaluate(L),'page moved',pg.evaluate('scrollX+scrollY'));pg.screenshot(path='t/ph2.png');pg.close()
    pg=page(844,390,has_touch=True);pg.goto(U+'#A-20-4-living');pg.wait_for_selector('.looking');pg.wait_for_timeout(700);pg.screenshot(path='t/land.png');pg.close()
    pg=page(reduced_motion='reduce');pg.goto(U+'#A-20-4-living');pg.wait_for_selector('.looking');pg.click('#light label:has(input[value=night])');pg.wait_for_timeout(700);print('calm',pg.evaluate(L));pg.close()
    pg=page();pg.route('**/pano/**',lambda r:r.abort());pg.goto(U+'#A-20-4-living');pg.wait_for_selector('body[data-ready]');pg.wait_for_timeout(800);print('picture blocked -> photo',pg.evaluate("[__s().look,document.querySelector('#stage').className,document.querySelectorAll('#pins .pin').length,document.querySelector('#hint').hidden]"));pg.close()
    pg=page();pg.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null");pg.goto(U+'#A-20-4-living');pg.wait_for_selector('body[data-ready]');pg.wait_for_timeout(800);print('no WebGL -> photo',pg.evaluate("[__s().look,document.querySelectorAll('#pins .pin').length]"));pg.close()
    pg=page()
    for h in('A-20-6-living','A-20-1-living','B-20-4-living','A-20-4-dining','A-20-4','estate'):pg.goto('about:blank');pg.goto(U+'#'+h);pg.wait_for_selector('body[data-ready]');pg.wait_for_timeout(500);print(h,'360' if pg.evaluate('!!__s().look') else 'photo')
    # walk in through the filmed walk, click labels, Escape, Back button right after a drag
    pg.goto('about:blank');pg.goto(U+'#A-20-4');pg.wait_for_selector('body[data-ready]');pg.click('#menu [data-k=living]');pg.wait_for_selector('.looking',timeout=20000);print('walked in',pg.evaluate(L));pg.wait_for_timeout(500)
    pg.mouse.move(500,300);pg.mouse.down();pg.mouse.move(700,300,steps=8);pg.mouse.up();pg.wait_for_timeout(300);pg.click('#back');pg.wait_for_function("location.hash==='#A-20-4'",timeout=5000);print('back button after a drag ok');b.close()
print('errors',er)
