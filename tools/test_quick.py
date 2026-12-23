# clicks the next room at the worst moment, just after the last film has closed: every click must still play its film
import sys
from playwright.sync_api import sync_playwright
light,start,h,k=sys.argv[1:5]
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=br.new_context(viewport={'width':1366,'height':768}).new_page()
    for after in(20,120,200,280,400):
        pg.goto('about:blank');pg.goto('http://localhost:5192/#'+start);pg.wait_for_timeout(2500);pg.evaluate(f"document.querySelector('#light input[value={light}]').click()");pg.wait_for_timeout(1500)
        r=pg.evaluate("""async([h,k,after])=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),on=()=>document.querySelector('#world video.on');location.hash=h;let t=performance.now(),first=false;while(performance.now()-t<12000&&!(first&&!on())){first||=!!on();await w(5)}
          await w(after);document.querySelector(`#menu [data-k="${k}"]`).click();t=performance.now();let v=null,at=0;while(performance.now()-t<10000){const x=on();if(x){v=x;at=Math.max(at,x.currentTime)}else if(v||performance.now()-t>3000)break;await w(30)}
          return [first,!!v&&at>v.duration-.2]}""",[h,k,after])
        print(light,h,k,'click',after,'ms after close | first film',r[0],'| next film',r[1],flush=True)
    br.close()
