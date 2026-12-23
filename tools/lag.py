# measures lag like a visitor feels it:  python tools/lag.py <address> <pc|phone> <Mbit/s or 0> [seconds a visitor looks before clicking]
import sys,statistics as st
from playwright.sync_api import sync_playwright
U,size,mb=sys.argv[1],sys.argv[2],float(sys.argv[3]);look=float((sys.argv+['1.5'])[4])
JS="""()=>{const L=window.__L={long:[],fr:[]};new PerformanceObserver(l=>{for(const e of l.getEntries())L.long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true});
 for(const v of document.querySelectorAll('#world video')){const f=(n,m)=>{L.fr.push([v.id,n,m.presentedFrames,m.mediaTime]);v.requestVideoFrameCallback(f)};v.requestVideoFrameCallback(f)}
 window.__step=async(q)=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),b=document.querySelector(q);if(!b)return {q,miss:1};L.fr=[];const n0=L.long.length,t=performance.now();b.click();let film=0,end=0,look=0;
  while(performance.now()-t<45000){const v=document.querySelector('#world video.on'),n=performance.now();if(v&&!film)film=n;const s=window.__s();if(!document.querySelector('#stage').classList.contains('moving')&&n-t>1600){end=end||n;if(s.view!=='room'||s.look){look=n;break}if(n-end>9000)break}await w(10)}
  const fr=L.fr.filter(f=>f[1]>=film-50&&film),g=[];for(let i=1;i<fr.length;i++)if(fr[i][0]===fr[i-1][0])g.push(fr[i][1]-fr[i-1][1]);g.sort((a,b)=>a-b);const md=g[g.length>>1]||0;let skip=0;for(let i=1;i<fr.length;i++)if(fr[i][0]===fr[i-1][0])skip+=Math.max(0,Math.round((fr[i][3]-fr[i-1][3])*24)-1);
  const at=[];for(let i=1;i<fr.length;i++)if(fr[i][0]===fr[i-1][0]&&fr[i][1]-fr[i-1][1]>80)at.push(Math.round(fr[i-1][1]-film)+':'+Math.round(fr[i][1]-fr[i-1][1]));return {q,at:at.join(' '),wait:film?Math.round(film-t):null,film:film?Math.round(end-film):0,frames:fr.length,skip,worst:Math.round(g.at(-1)||0),pause:g.filter(x=>x>100).length,uneven:md?+(Math.sqrt(g.reduce((s,x)=>s+(x-g.reduce((a,b)=>a+b,0)/g.length)**2,0)/g.length)).toFixed(1):0,turn:look?Math.round(look-end):null,long:Math.max(0,...L.long.slice(n0).map(x=>x[1]))}}
 window.__drag=async()=>{const c=document.querySelector('#look'),r=c.getBoundingClientRect(),g=[];let x=r.left+r.width*.8,y=r.top+r.height*.4;const e=(t,o)=>(t==='pointerdown'?c:window).dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:x,clientY:y,button:0,...o}));e('pointerdown');let l=performance.now();for(let i=0;i<90;i++){await new Promise(requestAnimationFrame);const n=performance.now();g.push(n-l);l=n;x-=r.width*.007;e('pointermove')}e('pointerup');g.sort((a,b)=>a-b);return {median:+g[45].toFixed(1),slowest5pc:+g[85].toFixed(1),worst:+g[89].toFixed(1)}}}"""
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    kw=dict(viewport={'width':1366,'height':768}) if size=='pc' else dict(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=br.new_context(**kw).new_page();c=pg.context.new_cdp_session(pg);err=[];pg.on('pageerror',lambda e:err.append(str(e)[:150]));pg.on('console',lambda m:m.type=='error' and err.append(m.text[:150]))
    c.send('Network.enable')
    if mb:c.send('Network.emulateNetworkConditions',{'offline':False,'latency':50,'downloadThroughput':mb*125000,'uploadThroughput':250000})
    if size=='phone':c.send('Emulation.setCPUThrottlingRate',{'rate':4})
    pg.goto(U,wait_until='commit');pg.wait_for_selector('body[data-ready]',timeout=60000);t0=pg.evaluate('performance.now()');pg.evaluate(JS);R=[]
    for q in ['#menu [data-k="A"]','#menu [data-k="12"]','#menu [data-flat="4"]','#menu [data-k="living"]','#menu [data-k="dining"]','#menu [data-k="bedroom-3"]','#menu [data-k="dining"]','#menu [data-k="kitchen"]','#menu [data-k="living"]']:
        pg.wait_for_timeout(look*1000);R.append(pg.evaluate('q=>window.__step(q)',q))
    d=pg.evaluate('window.__drag()')
    print(f'== {size} {mb or "full speed"} Mbit/s, looks {look}s | first picture {t0/1000:.1f}s | turning: {d} | errors {err}')
    for r in R:print('  ',{k:v for k,v in r.items()})
    br.close()
