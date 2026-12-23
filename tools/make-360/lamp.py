# redraw one overhead lamp round: the lamp and anything within a few degrees goes back to plain ceiling first
import cv2,numpy as np
O='../Finished/explore-360/'
def lamp(n,x,y,col,glow):
    f=O+n+'.png';i=cv2.imread(f).astype('float32');H,W=i.shape[:2]
    import pano
    t=np.tan(np.radians(50));v=np.array([(x/200-1)*t,-(y/200-1)*t,1]);v=pano.R(0,90)@v;v/=np.linalg.norm(v);h=int(H*.3)
    lo,la=np.meshgrid((np.arange(W)+.5)/W*2*np.pi-np.pi,np.pi/2-(np.arange(h)+.5)/H*np.pi);P=np.stack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],-1)
    a=np.degrees(np.arccos(np.clip(P@v,-1,1)));u=i[:h];ring=(a>9)&(a<11);w=(np.cos(la)*ring)
    A=np.stack([np.ones(ring.sum()),P[ring][:,0]-v[0],P[ring][:,2]-v[2]],1);sw=np.sqrt(w[ring])[:,None];c=np.linalg.lstsq(A*sw,u[ring]*sw,rcond=None)[0]
    fit=np.stack([np.ones_like(a),P[...,0]-v[0],P[...,2]-v[2]],-1)@c;k=np.clip((9-a)/3,0,1)[...,None];k=k*k*(3-2*k);u[:]=u*(1-k)+(fit+np.random.default_rng(2).normal(0,.8,a.shape)[...,None])*k
    col=np.array(col,'float32');g=np.exp(-(a/4.5)**2)[...,None]*glow;u[:]=u+(col-u)*g;rim=np.exp(-((a-2.6)/.22)**2)[...,None]*.18;u*=1-rim;s=np.clip((2.5-a)/.25,0,1)[...,None];u[:]=u*(1-s)+col*s
    cv2.imwrite(f,np.clip(i,0,255).astype('uint8'))
OFF=(226,230,232);ON=(205,236,255)
lamp('bn-bedroom-3-sunset',200,221,ON,.2)
