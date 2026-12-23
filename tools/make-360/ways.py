# doorway labels for every room -> ways.json (direction and height in degrees), using the spots in jobs.json
import json,math
src=open('plan.py',encoding='utf8').read().split("J=[];sh=[]")[0];exec(src)
DOOR={'A':[('master','study',515,480),('study','bedroom-2',811,437),('bedroom-3','drawing',811,992),('toilet-3','bedroom-3',921,752),('master-bath','master',373,595),('utility','kitchen',318,1249),('kitchen','dining',582,1249),('study','sitout',664,256)],
'aw':[('master','living',335,480),('bedroom-2','dining',672,623),('bedroom-3','dining',672,986),('toilet-3','bedroom-3',798,932),('master','master-bath',430,331),('utility','kitchen',175,972),('kitchen','dining',378,1055),('dining','balcony',524,1131)],
'bn':[('master','dining',598,505),('bedroom-2','dining',942,460),('bedroom-3','dining',942,637),('toilet-3','bedroom-3',1053,694),('master-bath','master',436,653),('utility','kitchen',333,957),('kitchen','living',598,752),('dining','balcony',770,269)],
'bs':[('master','living',598,456),('bedroom-2','dining',942,470),('bedroom-3','dining',942,560),('toilet-3','bedroom-3',1000,630),('master-bath','master',438,550),('utility','kitchen',333,792),('kitchen','dining',598,788),('dining','balcony',770,871)]}
OPEN={'drawing','living','study','dining'};out={}
import re as _r
TH=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {THROUGH} from 'file:///D:/3d%20website/palma-explore/data.js';console.log(JSON.stringify(THROUGH))"]))
for j in json.load(open('jobs.json')):
    k=j['k']
    if k=='living':continue
    f=F[j['home']];T=D['TYPES'][f['type']];E=D['EXTRA'].get(j['home'],{});u=.3048/f['s'];px,pz=j['px'],j['pz'];me=D['SLUG'][j['room']]
    box={}
    for q in T['rooms']:
        w,d=[ft(z)*u for z in q[7].split('×')];s=D['SLUG'].get(q[0])
        if s:box[s]=(q[1]-w/2,q[2]-d/2,q[1]+w/2,q[2]+d/2,q)
    M=np.zeros((1500,1500),np.uint8);W=f['walls'];flat=lambda a:[a] if not isinstance(a,list) else [y for x in a for y in flat(x)];sc=1 if max(map(abs,flat(W)))>100 else 1/f['s']
    for w in W:
        for ring in (w if isinstance(w[0][0],list) else [w]):cv2.fillPoly(M,[np.int32([[p[0]*sc+50,p[1]*sc+50] for p in ring])],255)
    def see(x,z):
        L=math.hypot(x-px,z-pz);n=int(L/3)+1
        return not any(M[int(pz+(z-pz)*i/n)+50,int(px+(x-px)*i/n)+50] for i in range(n) if L*(1-i/n)>16)
    def near(x,z):
        r=min((math.hypot(max(b[0]-x,0,x-b[2]),max(b[1]-z,0,z-b[3])),s) for s,b in box.items());return r[1] if r[0]<75 else None
    ways={};R={D['SLUG'][q[0]]:q for q in T['rooms'] if q[0] in D['SLUG']};st0=(_r.match(r'(aw|bs|bn)2?-',k) or [None,'A'])[1]
    lim=lambda x,z:math.hypot(x-px,z-pz)*f['s']
    for p,q,x,z in DOOR[st0]:
        for n,o in((p,q),(q,p)):
            hub=n not in OPEN and o in OPEN and me in OPEN and me!=o and see(x,z) and lim(x,z)<6.5
            if n!=me and (o==me or hub) and (n not in ways or lim(x,z)<ways[n][2]):ways[n]=(x,z,lim(x,z))
    if me in OPEN|{'kitchen'}:
        for n in OPEN&set(R):
            q=R[n]
            if n==me or n in ways:continue
            c=[(x,z,lim(x,z)) for x,z in((q[1],q[2]),(q[3],q[4]),((q[1]+px)/2,(q[2]+pz)/2)) if see(x,z)]
            if c and c[0][2]<9.5:ways[n]=c[0]
    box=R
    st=(_r.match(r'(aw|bs|bn)2?-',k) or [None,''])[1];st=st+'-' if st else ''
    need=[r for r in {TH[st].get(me)}|{a for a,b in TH[st].items() if b==me} if r and r!=me and r in box and r not in ways]
    if k=='bs-bedroom-2':ways['dining']=(995,411,lim(995,411))
    if k=='bs-toilet-3':ways['bedroom-3']=(1053,538,lim(1053,538))
    if k in('bs-bedroom-3',):ways['dining']=(980,629,lim(980,629));ways['toilet-3']=(1020,629,lim(1020,629))
    if k.startswith('aw') and me=='master':ways['master-bath']=(389,372,lim(389,372))
    a=sorted([n,math.degrees(math.atan2(x-px,-(z-pz))),L,max(-14,math.degrees(math.atan2(-.3,L)))] for n,(x,z,L) in ways.items())
    for _ in range(40):            # keep neighbouring labels apart
        for p in a:
            for q in a:
                if p[0]<q[0] and abs((p[1]-q[1]+180)%360-180)<17 and abs(p[3]-q[3])<9:
                    lo,hi=(p,q) if (p[2],p[0])<(q[2],q[0]) else (q,p);lo[3]-=1;hi[3]+=1
    out[k]=dict(start=j['look'],ways=[[n,round(y,1),round(h,1)] for n,y,L,h in a]);print(k,out[k]['ways'],'MISSING' if need else '',need or '')
json.dump(out,open('ways.json','w'))
