from playwright.sync_api import sync_playwright
U='http://127.0.0.1:5192/';er=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1280,height=720));pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type in('error','warning') and er.append(m.text))
    at=lambda:pg.evaluate("(()=>{const l=__s().look;return l?[+l.yaw.toFixed(1),+l.pitch.toFixed(1),+l.fov.toFixed(1),+l.mixb.toFixed(2)]:l})()");shot=lambda n:pg.screenshot(path=f't/{n}.png')
    vis=lambda:pg.evaluate("[...document.querySelectorAll('#ways .pin')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.innerText.trim())")
    pg.goto(U+'#A-20-4-living');pg.wait_for_selector('body[data-ready]');pg.wait_for_selector('.looking',timeout=8000);pg.wait_for_timeout(900);print('open',at(),vis());shot('1')
    def drag(dx,dy,n=12):
        pg.mouse.move(420,360);pg.mouse.down()
        for i in range(n):pg.mouse.move(420+dx*(i+1)/n,360+dy*(i+1)/n);pg.wait_for_timeout(16)
        pg.wait_for_timeout(120);pg.mouse.up();pg.wait_for_timeout(300)
    a=at();drag(300,0);print('drag right',a,'->',at(),'hint hidden',pg.evaluate("document.querySelector('#hint').hidden"));tot=0
    for i in range(12):
        y=at()[0];drag(320,0);n=at()[0];tot+=(y-n)%360;
        if i in(2,5,8):shot('d%d'%i);print(at(),vis())
        if tot>=360:break
    print('full turn degrees',round(tot),'after',i+1,'drags; still in',pg.evaluate("location.hash"))
    drag(0,320);drag(0,320);print('up limit',at());shot('up');drag(0,-320);drag(0,-320);drag(0,-320);drag(0,-320);print('down limit',at());shot('down')
    pg.mouse.move(420,360);pg.mouse.wheel(0,-600);pg.wait_for_timeout(300);z=at();pg.mouse.wheel(0,3000);pg.wait_for_timeout(300);print('zoom',z[2],at()[2])
    pg.focus('#look');pg.keyboard.press('Home');pg.wait_for_timeout(200);h=at();pg.keyboard.down('ArrowRight');pg.wait_for_timeout(500);pg.keyboard.up('ArrowRight');pg.wait_for_timeout(100);print('keys',h,at());pg.keyboard.press('Home')
    for t in('day','night'):
        pg.click(f'#light label:has(input[value={t}])');pg.wait_for_timeout(1500);print(t,at());shot(t)
    # flick keeps gliding
    pg.mouse.move(300,360);pg.mouse.down()
    for i in range(6):pg.mouse.move(300+40*i,360);pg.wait_for_timeout(8)
    pg.mouse.up();y=at()[0];pg.wait_for_timeout(500);print('glide',y,at()[0])
    pg.keyboard.press('Home');pg.wait_for_timeout(200);pg.focus('#look');pg.keyboard.press('Home');pg.wait_for_timeout(300);print('labels',vis());pg.click('#ways [data-k=master]');pg.wait_for_function("location.hash.endsWith('master')&&!document.querySelector('#stage').classList.contains('moving')",timeout=20000);pg.wait_for_timeout(600);print('to master',pg.evaluate("[location.hash,document.querySelector('#still').src.split('/').pop(),document.querySelector('#stage').className]"))
    pg.go_back();pg.wait_for_selector('.looking',timeout=20000);print('back',pg.evaluate("location.hash"),at());print('errors',er);b.close()
