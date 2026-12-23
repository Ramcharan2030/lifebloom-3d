# standing spot, facing and visible doorways of every room -> jobs.json, spots.jpg
import json,re,math,subprocess,numpy as np,cv2
from playwright.sync_api import sync_playwright
P='D:/3d website/palma/js/plans.js';D=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{TYPES,EXTRA}} from 'file:///{P.replace(' ','%20')}';import {{SLUG,HOMES}} from 'file:///D:/3d%20website/palma-explore/data.js';console.log(JSON.stringify({{TYPES,EXTRA,SLUG,HOMES}}))"]))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True);pg=b.new_page();pg.goto('http://127.0.0.1:5190/');pg.wait_for_function('document.body.dataset.ready==="1"',timeout=40000)
    F=pg.evaluate("Object.fromEntries(Object.entries(__palma.towers).flatMap(([t,o])=>o.d.flats.map(f=>[t+f.n,{type:f.type,walls:f.walls,s:o.s}])))");b.close()
ft=lambda q:sum(float(x)/d for x,d in zip(re.findall(r'[\d.]+',q),(1,12)))
HOME={'':'A4','a5-':'A5','a6-':'A6','aw-':'A1','aw2-':'A2','bs-':'B1','bn-':'B4'};S=json.load(open('D:/3d website/palma-explore/media/media.json'))['stills']
R=sorted({s.rsplit('-',1)[0] for s in S}-{s.rsplit('-',1)[0] for s in S if re.match('estate|tower|floor|flat',s)});J=[];sh=[]
for k in R:
    m=re.match(r'(a5-|a6-|aw2-|aw-|bs-|bn-)?(.*)',k);st,slug=m[1] or '',m[2];h=HOME[st];f=F[h];T=D['TYPES'][f['type']];E=D['EXTRA'].get(h,{})
    rooms=T['rooms'];r=next(r for r in rooms if D['SLUG'].get(r[0])==slug);u=.3048/f['s'];box={}
    for q in rooms:
        w,d=[ft(z)*u for z in q[7].split('×')];box[q[0]]=(q[1]-w/2,q[2]-d/2,q[1]+w/2,q[2]+d/2)
    M=np.zeros((1500,1500),np.uint8)
    W=f['walls'];flat=lambda a:[a] if not isinstance(a,list) else [y for x in a for y in flat(x)];mx=max(map(abs,flat(W)));sc=1 if mx>100 else 1/f['s']
    for w in W:cv2.fillPoly(M,[np.int32([[p[0]*sc+50,p[1]*sc+50] for p in ring]) for ring in (w if isinstance(w[0][0],list) else [w])],255)
    for w in T['win']+E.get('open',[]):
        if len(w)>=4:x0,z0,x1,z1=w[:4];cv2.rectangle(M,(int(x0)+50,int(z0)+50),(int(x1)+50,int(z1)+50),255,-1)
    O=M.copy();out='balcony' in slug or slug=='sitout'
    for a in T['rail']:cv2.line(O,(int(a[0])+50,int(a[1])+50),(int(a[2])+50,int(a[3])+50),255,8)
    for i in T['items']:
        if i[0]!='plant' or 1:cv2.rectangle(O,(int(i[1])+50,int(i[2])+50),(int(i[3])+50,int(i[4])+50),255,-1)
    dt=cv2.distanceTransform(255-O,cv2.DIST_L2,5);x0,z0,x1,z1=[int(v)+50 for v in box[r[0]]];best=None
    for z in range(z0,z1,6):
        for x in range(x0,x1,6):
            if not(0<=x<1500 and 0<=z<1500):continue
            v=min(dt[z,x],66)-.10*math.hypot(x-50-r[1],z-50-r[2])
            if best is None or v>best[0]:best=(v,x-50,z-50,float(dt[z,x]))
    px,pz=best[1:3];look=math.degrees(math.atan2(r[5]-r[3],-(r[6]-r[4])))
    def see(x,z):
        n=int(math.hypot(x-px,z-pz)/3)+1
        return not any(M[int(pz+(z-pz)*i/n)+50,int(px+(x-px)*i/n)+50] for i in range(n) if math.hypot(x-px,z-pz)*(1-i/n)>14)
    inb=lambda b,x,z,g=0:b[0]-g<=x<=b[2]+g and b[1]-g<=z<=b[3]+g
    ways={}
    for d in T['door']+[w[:4]+['D'] for w in T['win'] if w[4]=='D']:
        cx,cz=(d[0]+d[2])/2,(d[1]+d[3])/2;al=d[2]-d[0]>d[3]-d[1];side=[(cx,cz-38),(cx,cz+38)] if al else [(cx-38,cz),(cx+38,cz)];N=[next((n for n,b in box.items() if inb(b,*q,6)),None) for q in side]
        if d[4]=='E' or not see(cx,cz) or N[0]==N[1]:continue
        for n,o in((N[0],N[1]),(N[1],N[0])):
            if n and n!=r[0] and (o is None or o==r[0]) and D['SLUG'].get(n):ways.setdefault(n,(cx,cz))
    opn={'Drawing room','Living room','Study','Dining room','Kitchen'}
    for n in opn&set(box):
        if n!=r[0] and n not in ways and D['SLUG'].get(n):
            q=next(q for q in rooms if q[0]==n)
            for x,z in((q[1],q[2]),(q[3],q[4])):
                if see(x,z):ways[n]=(x,z);break
    j=dict(k=k,home=h,room=r[0],px=px,pz=pz,free=round(best[3]*f['s'],2),look=round(look),out=out,ways=[[D['SLUG'][n],round(math.degrees(math.atan2(x-px,-(z-pz))),1),round(math.hypot(x-px,z-pz)*f['s'],1)] for n,(x,z) in ways.items()]);J.append(j)
    v=cv2.cvtColor(255-O//3,8);v[M>0]=(60,60,60);c=(int(px)+50,int(pz)+50);cv2.circle(v,c,14,(0,0,255),-1);a=math.radians(look);cv2.line(v,c,(int(c[0]+80*math.sin(a)),int(c[1]-80*math.cos(a))),(0,0,255),5)
    for n,(x,z) in ways.items():cv2.line(v,c,(int(x)+50,int(z)+50),(0,150,0),4)
    cv2.putText(v,k,(20,60),0,2,(200,0,0),5);sh.append(cv2.resize(v,(280,280),interpolation=3))
    print(k,h,(px,pz),j['free'],look.__round__(),j['ways'])
while len(sh)%7:sh.append(sh[0]*0)
cv2.imwrite('spots.jpg',np.vstack([np.hstack(sh[i:i+7]) for i in range(0,len(sh),7)]),[1,88]);json.dump(J,open('jobs.json','w'),indent=0)
