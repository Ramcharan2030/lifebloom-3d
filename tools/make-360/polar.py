# polar.py file limit : smooth only the plain ceiling overhead, above the highest wall or door (limit = share of the height), leaving lamps untouched
import cv2,sys,numpy as np
f,L=sys.argv[1],float(sys.argv[2]);i=cv2.imread(f).astype('float32');H,W=i.shape[:2];y=int(H*L);z=i[:y+4]
g=cv2.GaussianBlur(z,(0,0),6).mean(2);dv=np.abs(g-np.median(g,1)[:,None]);lamp=(g-np.median(g,1)[:,None]>26)|(dv>48)
# lamps almost straight overhead come out egg shaped: take them out here and draw them round again below
near=[];fix=np.zeros(lamp.shape,bool);n,lb=cv2.connectedComponents(np.concatenate([lamp]*2,1).astype('uint8'));lonw=(np.arange(2*W)+.5)/W*2*np.pi-np.pi
for c in range(1,n):
    yy,xx=np.nonzero(lb==c)
    if yy.size<300 or yy.mean()>H*.075 or yy.max()>H*.1 or xx.min()==0 or xx.max()==2*W-1 or xx.min()>=W or xx.max()-xx.min()>W*.35:continue
    la=np.pi/2-(yy+.5)/H*np.pi;w_=np.cos(la);v=np.array([(w_*np.cos(la)*np.sin(lonw[xx])).sum(),(w_*np.sin(la)).sum(),(w_*np.cos(la)*np.cos(lonw[xx])).sum()]);near.append((v/np.linalg.norm(v),np.percentile(z[yy,xx%W],85,0)));fix[yy,xx%W]=1
soft=cv2.GaussianBlur(cv2.dilate(np.concatenate([fix]*3,1).astype('float32'),np.ones((25,61),np.uint8)),(0,0),8)[:,W:2*W,None]
k=cv2.dilate(np.concatenate([lamp]*3,1).astype('uint8'),cv2.getStructuringElement(2,(61,41)))[:,W:2*W].astype('float32')
wt=1-k;wrap=lambda a:np.concatenate([a[:,-W//2:],a,a[:,:W//2]],1)
def bl(a):
    for _ in range(3):a=cv2.blur(a,(W//5|1,1))
    return cv2.GaussianBlur(a,(0,0),min(14,max(3,y/12)))[:,W//2:W//2+W]
q=bl(wrap(wt));b=bl(wrap(z*wt[...,None]))/np.maximum(q,.05)[...,None]
e=int(min(H*.1,y*.7));s0=np.clip(np.arange(y+4)/e,0,1);s0=(s0*s0*(3-2*s0))[:,None,None];b=b*s0+b[e:e+3].mean((0,1))*(1-s0)      # one even tone straight overhead
r=np.arange(y+4);m=np.clip((y-r)/(y*.3),0,1);m=(m*m*(3-2*m))[:,None]*(1-cv2.GaussianBlur(k,(0,0),12))*np.clip(q*2,0,1);m=np.maximum(m[...,None],soft*(near!=[])).astype('float32')
n=np.random.default_rng(1).normal(0,.8,z.shape[:2])[...,None];i[:y+4]=z*(1-m)+(b+n)*m
lo,la=np.meshgrid((np.arange(W)+.5)/W*2*np.pi-np.pi,np.pi/2-(np.arange(y+4)+.5)/H*np.pi);P=np.stack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],-1)
for v,col in near:
    a=np.degrees(np.arccos(np.clip(P@v,-1,1)));s=np.clip((2.5-a)/.25,0,1)[...,None];rim=np.exp(-((a-2.6)/.22)**2)[...,None]*.22;gl=np.exp(-(a/4.5)**2)[...,None]*.18;u=i[:y+4];u=u*(1-rim)+col*.75*rim;u=u+(col-u)*gl;i[:y+4]=u*(1-s)+col*s
cv2.imwrite(f,np.clip(i,0,255).astype('uint8'))
