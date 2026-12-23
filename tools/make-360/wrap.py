# wrap.py files : evens out the tone where the left and right edges of a 360 picture meet (behind you). Run once per file.
import cv2,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
def fix(f):
    i=cv2.imread(f).astype('float32');H,W=i.shape[:2]
    L,R=np.log(i[:,:10].mean(1)+10),np.log(i[:,-10:].mean(1)+10);r=L-R;a=np.abs(r).max(1)
    w=np.exp(-(a/.16)**2)*(a<.35);r=np.stack([cv2.medianBlur(r[:,c:c+1].copy(),5)[:,0] for c in range(3)],1)
    g=lambda v,s:cv2.GaussianBlur(v.astype('float32'),(1,0+1),0) if s==0 else cv2.GaussianBlur(v.astype('float32').reshape(H,-1),(1,int(s*6)|1),sigmaX=1,sigmaY=s)
    y=r.mean(1,keepdims=True);c=r-y;W2=w[:,None];s=(g(y*W2,14)+.15*g(y*W2,70))/(g(w,14)+.15*g(w,70)+.01)[...,None] if 0 else ((g(y*W2,14)+.15*g(y*W2,70))[:,0]/(g(w,14)+.15*g(w,70)+.01)[:,0])[:,None]+g(c*W2,150)/(g(w,150)+.01)
    n=int(W*.11);t=np.arange(n)/n;t=(1-t*t*(3-2*t))[None,:,None]
    i[:,:n]=(i[:,:n]+10)*np.exp(-s[:,None]/2*t)-10;i[:,-n:]=(i[:,-n:]+10)*np.exp(s[:,None]/2*t[:,::-1])-10
    m=4;p,q=i[:,-m-1].copy(),i[:,m].copy()
    for j in range(2*m):
        u=(j+1)/(2*m+1);x=j-m;k=min(1,1.4*(1-abs(j-m+.5)/m));i[:,x]=i[:,x]*(1-k)+(p*(1-u)+q*u)*k      # the hairline itself
    cv2.imwrite(f,np.clip(i,0,255).astype('uint8'))
if __name__=='__main__':
    with ThreadPoolExecutor(3) as x:list(x.map(fix,sys.argv[1:]))
