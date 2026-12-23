# r360.py out tower flat room px pz [eye] -> 6 cube faces and one 360 guide (4096x2048). centre of guide = look towards lx,lz of the room
import sys,json,io,numpy as np,cv2
from playwright.sync_api import sync_playwright
out,tw,fl,room,px,pz=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],float(sys.argv[5]),float(sys.argv[6]);yaw0=float(sys.argv[7]) if len(sys.argv)>7 else 0
F={'f':(0,0),'l':(90,0),'b':(180,0),'r':(-90,0),'u':(0,90),'d':(0,-90)};im={}
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1200,height=1200));pg.goto(f'http://127.0.0.1:5190/#{tw}-12-{fl}-flat');pg.wait_for_function('document.body.dataset.ready==="1"',timeout=30000)
    pg.add_style_tag(content='body>*:not(canvas):not(script){visibility:hidden!important}body>* *:not(canvas){visibility:hidden!important}canvas{visibility:visible!important}')
    pg.evaluate("document.body.classList.contains('folded')||document.querySelector('#fold').click()")
    pg.evaluate("g=>{const p=__palma;p.S.tower=g[0];p.S.flat=g[1];p.go({tower:g[0],floor:12,flat:g[1],view:'walk',room:p.rooms().findIndex(r=>r[0]===g[2])})}",[tw,fl,room]);pg.wait_for_timeout(700)
    pg.wait_for_function('__palma.idle',timeout=15000)
    for n,(y,t) in F.items():
        pg.evaluate("""j=>{const p=__palma,k=p.cam,t=p.towers[j.tw],f=t.d.flats.find(f=>f.n===j.fl),o=t.group.position,s=t.s;p.setTime('sunset');for(const q of Object.values(p.towers))q.mark.visible=false;
          k.position.x=j.px*s+f.x+o.x;k.position.z=j.pz*s+f.z+o.z;k.rotation.set(j.t*Math.PI/180,(j.y+j.y0)*Math.PI/180,0,'YXZ');k.fov=90;k.aspect=1;k.near=.05;k.updateProjectionMatrix()}""",dict(tw=tw,fl=fl,px=px,pz=pz,y=y,t=t,y0=yaw0))
        pg.wait_for_timeout(700)
        try:pg.wait_for_function('__palma.idle',timeout=5000)
        except Exception:print('busy',n)
        im[n]=cv2.imdecode(np.frombuffer(pg.screenshot(),np.uint8),1);cv2.imwrite(f'{out}-{n}.png',im[n])
    b.close()
def equi(im,W=4096):
    H=W//2;lon=((np.arange(W)+.5)/W-.5)*2*np.pi;lat=(.5-(np.arange(H)+.5)/H)*np.pi;lon,lat=np.meshgrid(lon,lat)
    x=np.cos(lat)*np.sin(lon);y=np.sin(lat);z=np.cos(lat)*np.cos(lon);o=np.zeros((H,W,3),np.uint8);N=im['f'].shape[0]
    a=np.maximum(np.maximum(abs(x),abs(y)),abs(z))
    for n,m,u,v,w in(('f',z==a,x,y,z),('b',-z==a,-x,y,-z),('r',x==a,-z,y,x),('l',-x==a,z,y,-x),('u',y==a,x,-z,y),('d',-y==a,x,z,-y)):
        U=((u/np.where(w==0,1,w)+1)/2*N-.5).astype('float32');V=((1-v/np.where(w==0,1,w))/2*N-.5).astype('float32')
        r=cv2.remap(im[n],U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);o[m]=r[m]
    return o
e=equi(im);cv2.imwrite(out+'-360.png',e);cv2.imwrite(out+'-360.jpg',cv2.resize(e,(1800,900),interpolation=3))
