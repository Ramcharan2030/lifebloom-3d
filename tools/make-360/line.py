# line.py base|finish [keys...] : makes the ChatGPT pictures two at a time, resumable. Waits out the 5-hour allowance, stops at 85% of the week
import shutil,json,os,re,sys,glob,time,subprocess,threading,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
import pano
stage,keys=sys.argv[1],sys.argv[2:];J={j['k']:j for j in json.load(open('jobs.json'))}
ORD='living dining drawing study master bedroom kitchen balcony sitout master-bath toilet utility'.split()
rank=lambda k:next((i for i,o in enumerate(ORD) if (k.endswith(o) or o in k) and not(o=='master' and 'bath' in k)),99)
keys=sorted(keys or [k for k in J if k!='living'],key=rank);E='D:/3d website/Flow-Production/Finished/explore-photos/';OUT='D:/3d website/Flow-Production/Finished/explore-360/'
halt=[None];lock=threading.Lock()
def used():
    for f in sorted(glob.glob(os.path.expanduser('~/.codex/sessions/2026/**/*.jsonl'),recursive=True)+glob.glob('sess/*.jsonl'),key=os.path.getmtime)[::-1][:8]:
        t=open(f,encoding='utf8').read();a=re.findall(r'"primary":\{"used_percent":([\d.]+),"window_minutes":\d+,"resets_at":(\d+)\},"secondary":\{"used_percent":([\d.]+)',t)
        if a:return float(a[-1][0]),int(a[-1][1]),float(a[-1][2])
    return 0,0,0
def say(*a):print(time.strftime('%H:%M'),*a,flush=True)
def gen(name,pf,*imgs):
    if os.path.exists(f'pic/{name}.png'):return True
    for a in range(4):
        with lock:
            p,r,w=used()
            free=min(shutil.disk_usage(d).free for d in('C:/','D:/'))/1e6
            if free<600:halt[0]='disk space low: %d MB'%free
            elif w>=85:halt[0]='weekly allowance at %d%%'%w
            elif p>=92 and r>time.time():say('5-hour allowance at',p,'- waiting until',time.strftime('%H:%M',time.localtime(r)));time.sleep(r-time.time()+60)
        if halt[0]:return False
        o=subprocess.run([sys.executable,'g.py',name,pf,*imgs],capture_output=True,text=True).stdout
        if os.path.exists(f'pic/{name}.png'):return True
        say('retry',name,o[-260:].replace('\n',' '))
        if re.search('usage limit|usage_limit',o,re.I):
            p,r,w=used();t=max(300,min(r-time.time()+60,5*3600)) if r else 1800;say('limit reached, waiting',round(t/60),'min');time.sleep(t)
        else:time.sleep(60)
    say('GAVE UP',name);return False
KIND={'balcony':'balcony','sitout':'balcony','bath':'bathroom','toilet':'bathroom','utility':'utility and laundry room','kitchen':'kitchen','master':'master bedroom','bedroom':'bedroom','dining':'dining room','drawing':'drawing room','study':'study area open to a living room','living':'living room'}
kind=lambda k:next(v for q,v in KIND.items() if q in k)
def prompt(k):
    o=J[k]['out'];n=kind(k);t=open('p1.txt',encoding='utf8').read().replace('of a living room.','of a '+n+'.').replace('sofa, chair, table, cabinet, television, lamp, plant and picture','and every piece of furniture, fitting, appliance, lamp, plant and picture')
    if n in('master bedroom','bedroom') or o:t=t.replace('plain polished pale travertine floor at the bottom','plain warm timber plank floor at the bottom exactly as in the FIRST image').replace('polished pale stone floor','floor material as shown in each part of the FIRST image')
    if o:t=t.replace('Plain smooth ceiling at the top and plain warm timber plank floor at the bottom exactly as in the FIRST image, with no objects added at the poles.','Plain smooth balcony ceiling or open sky at the top exactly as in the FIRST image, and a plain timber deck floor at the bottom, with no objects added at the poles. The view beyond the railing is a real green tree canopy with a distant city skyline under a warm sunset sky.')
    if n=='bathroom':t+=' Any small window is frosted glass with a plain soft warm glow and no view through it. Mirrors reflect only plain walls.'
    f=f'w/{k}-p.txt';open(f,'w',encoding='utf8').write(t);return f
def grad(i,s=(1100,550)):
    g=cv2.cvtColor(cv2.resize(i,s,interpolation=3),6);g=cv2.createCLAHE(3,(8,8)).apply(g);g=cv2.GaussianBlur(g,(0,0),2);m=cv2.magnitude(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1));return cv2.GaussianBlur(np.minimum(m,np.percentile(m,94)),(0,0),2).astype('float32')
def match(a,b):
    M=np.eye(2,3,dtype='float32')
    try:c,M=cv2.findTransformECC(grad(a),grad(b),M,cv2.MOTION_AFFINE,(3,60,1e-5),None,5)
    except cv2.error:c=0
    q=np.float32([[0,0,1],[1100,0,1],[0,550,1],[1100,550,1]]);return round(float(c),2),round(float(np.abs(q@M.T-q[:,:2]).max()),1)
def base(k):
    if os.path.exists(f'pic/{k}.png'):return
    for _ in range(90):
        if os.path.exists(f'g/{k}-360.png'):break
        time.sleep(10)
    g=cv2.imread(f'g/{k}-360.png')
    if g is None:say('no guide',k);return
    cv2.imwrite(f'w/{k}.jpg',g,[1,93]);cv2.imwrite(f'w/{k}-s.jpg',cv2.resize(cv2.imread(E+k+'-sunset.png'),(1600,900),interpolation=3),[1,92])
    if gen(k,prompt(k),f'w/{k}.jpg',f'w/{k}-s.jpg'):
        b=cv2.imread(f'pic/{k}.png');say('base',k,b.shape[:2],'match',*match(g,b),'used',used()[::2])
def light(k,t):
    s=open(f'p-{t}.txt',encoding='utf8').read()
    if kind(k)=='bathroom':s+=' The small window is frosted glass: keep it fully frosted and opaque, only a plain soft '+('white daylight glow' if t=='day' else 'dark blue glow')+', with no view through it.'
    f=f'w/{k}-{t}.txt';open(f,'w',encoding='utf8').write(s);return f
def finish(k):
    b=cv2.imread(f'pic/{k}.png')
    if b is None or os.path.exists(OUT+k+'-night.png'):return
    for q,(y,p) in pano.V.items():cv2.imwrite(f'w/{k}-{q}.png',pano.cut(b,y,p))
    return [(f'{k}-{q}','p2.txt',f'w/{k}-{q}.png') for q in pano.V]+[(f'{k}_{t}',light(k,t),f'pic/{k}.png') for t in('day','night')]
if __name__=='__main__':
    if stage=='base':
        with ThreadPoolExecutor(2) as x:list(x.map(base,keys))
    else:
        with ThreadPoolExecutor(2) as x,ThreadPoolExecutor(1) as y:
            def stitch(k,F):
                if not all(f.result() for f in F):say('incomplete',k);return
                r=''.join(subprocess.run([sys.executable,*c],capture_output=True,text=True).stdout for c in(['pano.py','join',k],['lights.py',k])).replace('\n',' ')
                for a,t in(('','sunset'),('_day','day'),('_night','night')):cv2.imwrite(OUT+f'{k}-{t}.png',cv2.imread(f'out/{k}{a}.png'));subprocess.run([sys.executable,'polar.py',OUT+f'{k}-{t}.png',str(J[k]['top'])])
                say('DONE',k,re.sub(r'match |shift px ','',r),'used',used()[::2])
            for k in keys:
                T=finish(k)
                if T:y.submit(stitch,k,[x.submit(gen,*t) for t in T])
    say('END',halt[0] or '')
