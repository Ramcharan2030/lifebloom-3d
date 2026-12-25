# full screen button and availability switch, with pictures:  python tools/run_full.py <pc|phone>
import sys
from playwright.sync_api import sync_playwright
size=sys.argv[1];O='../Flow-Production/walks/full-'+size+'-'
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    kw=dict(viewport={'width':1366,'height':768}) if size=='pc' else dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=br.new_context(**kw).new_page();err=[];pg.on('pageerror',lambda e:err.append((e.stack or str(e))[:600]));pg.on('console',lambda m:m.type=='error' and err.append(m.text[:150]))
    pg.goto('http://localhost:5192/#estate');pg.wait_for_selector('body[data-ready]');pg.wait_for_timeout(900)
    shot=lambda n:pg.screenshot(path=O+n+'.png')
    idle=lambda:(pg.wait_for_timeout(700),pg.wait_for_function("!document.querySelector('#stage').classList.contains('moving')",timeout=30000),pg.wait_for_timeout(700))
    info=lambda:pg.evaluate("()=>{const s=document.querySelector('#stage').getBoundingClientRect(),w=document.querySelector('#world').getBoundingClientRect(),p=document.querySelector('#panel');return {stage:[s.width,s.height],world:[Math.round(w.width),Math.round(w.height)],panel:getComputedStyle(p).visibility,button:document.querySelector('#full').innerText,at:location.hash}}")
    print(size,'normal',info())
    pg.click('#full');pg.wait_for_timeout(700);print('full',info());shot('estate')
    pg.click('#pins [data-k="A"]');idle();print('tower by photo, still full',info())
    pg.click('#full');pg.wait_for_timeout(900);print('menu back',info())
    pg.click('#avail');pg.wait_for_timeout(300);shot('tower')
    print('tower legend',pg.inner_text('#key').replace('\n',' '),'| colours',pg.evaluate("[...document.querySelectorAll('#hot path')].map(p=>p.dataset.s||'-').join(' ')"))
    pg.click('#menu [data-k="20"]');idle();shot('floor')
    print('floor 20',pg.inner_text('#key').replace('\n',' '),pg.evaluate("[...document.querySelectorAll('#menu [data-flat]')].map(b=>b.getAttribute('aria-label')).join('; ')"))
    pg.click('[data-step="1"]');pg.wait_for_timeout(200);print('floor 21',pg.inner_text('#key').replace('\n',' '),pg.evaluate("[...document.querySelectorAll('#hot path')].map(p=>p.dataset.s).join(' ')"))
    pg.click('#key [data-s="taken"]');pg.wait_for_timeout(200);print('taken off',pg.evaluate("[...document.querySelectorAll('#hot path')].map(p=>p.dataset.s||'-').join(' ')"));pg.click('#key [data-s="taken"]')
    pg.click('#menu [data-flat="4"]');idle();print('flat',pg.inner_text('#facts').replace('\n',' ')[:60],'|',pg.inner_text('#key').replace('\n',' '))
    pg.evaluate("location.hash='A-12-4-living'");idle();pg.wait_for_timeout(900);pg.click('#full');pg.wait_for_timeout(1200);shot('room')
    print('room full',info(),'turns',pg.evaluate('!!window.__s().look'),'canvas',pg.evaluate("(c=>[c.width,c.height,c.clientWidth])(document.querySelector('#look'))"))
    # press it in the middle of a walk
    pg.evaluate("location.hash='A-12-4-dining'");pg.wait_for_timeout(2000);pg.click('#full');pg.wait_for_timeout(1000);print('during a walk',pg.evaluate("document.querySelector('#stage').classList.contains('moving')"),info());idle();print('arrived',info(),'turns',pg.evaluate('!!window.__s().look'))
    print('errors',err);br.close()
