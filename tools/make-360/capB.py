# cap360.py part n : guides for jobs.json (part of n) -> g/<key>-360.png, facing north in the middle
import sys,json,os,numpy as np,cv2
from playwright.sync_api import sync_playwright
J=[j for j in json.load(open('jobs.json')) if j['k']!='living' and not os.path.exists(f"g/{j['k']}-360.png")];J=[j for j in J if j['home']==sys.argv[1]]
F={'f':(0,0),'l':(90,0),'b':(180,0),'r':(-90,0),'u':(0,90),'d':(0,-90)}
def equi(im,W=4096):
    H=W//2;lon=((np.arange(W)+.5)/W-.5)*2*np.pi;lat=(.5-(np.arange(H)+.5)/H)*np.pi;lon,lat=np.meshgrid(lon,lat)
    x=np.cos(lat)*np.sin(lon);y=np.sin(lat);z=np.cos(lat)*np.cos(lon);o=np.zeros((H,W,3),np.uint8);N=im['f'].shape[0]
    a=np.maximum(np.maximum(abs(x),abs(y)),abs(z))
    for n,m,u,v,w in(('f',z==a,x,y,z),('b',-z==a,-x,y,-z),('r',x==a,-z,y,x),('l',-x==a,z,y,-x),('u',y==a,x,-z,y),('d',-y==a,x,z,-y)):
        U=((u/np.where(w==0,1,w)+1)/2*N-.5).astype('float32');V=((1-v/np.where(w==0,1,w))/2*N-.5).astype('float32')
        r=cv2.remap(im[n],U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);o[m]=r[m]
    return o

with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1100,height=1100));pg.goto(f"http://127.0.0.1:5190/#{J[0]['home'][0]}-12-{J[0]['home'][1]}-flat");pg.wait_for_function('document.body.dataset.ready==="1"',timeout=40000)
    pg.add_style_tag(content='body>*:not(canvas):not(script){visibility:hidden!important}body>* *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}')
    pg.evaluate("document.body.classList.contains('folded')||document.querySelector('#fold').click()")
    for j in J:
        tw,fl,k=j['home'][0],int(j['home'][1]),j['k'];im={}
        pg.evaluate("g=>{const p=__palma;p.go({tower:g[0],floor:12,flat:g[1],view:'walk',room:p.rooms().findIndex(r=>r[0]===g[2])})}",[tw,fl,j['room']]);pg.wait_for_timeout(3500 if j is J[0] else 900)
        try:pg.wait_for_function('__palma.idle',timeout=15000)
        except Exception:print('busy',k)
        for n,(y,t) in [('f',F['f']),*F.items()]:
            pg.evaluate("""j=>{const p=__palma,k=p.cam,t=p.towers[j.tw],f=t.d.flats.find(f=>f.n===j.fl),o=t.group.position,s=t.s;p.setTime('sunset');for(const q of Object.values(p.towers))q.mark.visible=false;
              k.position.x=j.px*s+f.x+o.x;k.position.z=j.pz*s+f.z+o.z;k.rotation.set(j.t*Math.PI/180,j.y*Math.PI/180,0,'YXZ');k.fov=90;k.aspect=1;k.near=.05;k.updateProjectionMatrix()}""",dict(tw=tw,fl=fl,px=j['px'],pz=j['pz'],y=y,t=t))
            pg.wait_for_timeout(450)
            try:pg.wait_for_function('__palma.idle',timeout=5000)
            except Exception:print('busy',k,n)
            im[n]=cv2.imdecode(np.frombuffer(pg.screenshot(),np.uint8),1)
        if os.environ.get('ONE'):cv2.imwrite('t/B1.png',equi(im,1536));break
        cv2.imwrite(f'g/{k}-360.png',equi(im,3072));print(k,end=' ',flush=True)
    b.close()
