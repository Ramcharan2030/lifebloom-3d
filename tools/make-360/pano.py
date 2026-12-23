# pano.py cut name [yaw]  : pic/name.png -> w/name-{0..3,d}.png (100 degree square views)
# pano.py join name [yaw] : pic/name-*.png aligned to the base and blended -> out/name.png (4096x2048)
import cv2,sys,os,numpy as np
FOV=100;N=1254;V={'0':(0,0),'1':(90,0),'2':(180,0),'3':(-90,0),'d':(0,-90)}
def R(y,p):
    y,p=np.radians(y),np.radians(p);return np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]])@np.array([[1,0,0],[0,np.cos(p),np.sin(p)],[0,-np.sin(p),np.cos(p)]])
def cut(b,y,p,n=N):
    H,W=b.shape[:2];t=np.tan(np.radians(FOV/2));u=((np.arange(n)+.5)/n*2-1)*t;x,yy=np.meshgrid(u,-u);d=np.stack([x,yy,np.ones_like(x)],-1)@R(y,p).T;d/=np.linalg.norm(d,axis=-1,keepdims=True)
    lon=np.arctan2(d[...,0],d[...,2]);lat=np.arcsin(d[...,1]);e=cv2.copyMakeBorder(b,0,0,8,8,cv2.BORDER_WRAP)
    return cv2.remap(e,((lon/2/np.pi+.5)*W-.5+8).astype('float32'),np.clip((.5-lat/np.pi)*H-.5,0,H-1).astype('float32'),cv2.INTER_CUBIC)
def gray(i,s=627):
    g=cv2.GaussianBlur(cv2.cvtColor(cv2.resize(i,(s,s),interpolation=3),6).astype('float32'),(0,0),1.2);return cv2.magnitude(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1))
def join(b,F,yaw,W=4096):
    H=W//2;base=cv2.resize(b,(W,H),interpolation=2).astype('float32');lon,lat=np.meshgrid(((np.arange(W)+.5)/W-.5)*2*np.pi,(.5-(np.arange(H)+.5)/H)*np.pi)
    D=np.stack([np.cos(lat)*np.sin(lon),np.sin(lat),np.cos(lat)*np.cos(lon)],-1);A=np.zeros_like(base);wt=np.full((H,W,1),1e-3,'float32');A+=base*1e-3;t=np.tan(np.radians(FOV/2))
    for k,f in F.items():
        y,p=V[k];ref=cut(b,y+yaw,p);f=cv2.resize(f,(N,N),interpolation=3);M=np.eye(2,3,dtype='float32')
        try:c,M=cv2.findTransformECC(gray(ref),gray(f),M,cv2.MOTION_AFFINE,(3,80,1e-6),None,5)
        except cv2.error:c=0
        s=N/627;M[:,2]*=s;q=np.float32([[0,0,1],[N,0,1],[0,N,1],[N,N,1]]);sh=np.abs(q@M.T-q[:,:2]).max();print(k,'match',round(float(c),3),'shift px',round(float(sh),1))
        f=cv2.warpAffine(f,M,(N,N),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE).astype('float32')
        lo=lambda i:cv2.GaussianBlur(i.astype('float32'),(0,0),60);f=np.clip(f+lo(ref)-lo(f),0,255)     # keep the base colours so sections match
        d=D@R(y+yaw,p);z=np.maximum(d[...,2],1e-6);u=d[...,0]/z/t;v=d[...,1]/z/t;ok=(d[...,2]>0)&(abs(u)<1)&(abs(v)<1)
        g=cv2.remap(f,((u+1)/2*N-.5).astype('float32'),((1-v)/2*N-.5).astype('float32'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        e=np.clip((1-np.maximum(abs(u),abs(v)))/.16,0,1);w=np.where(ok,e*e*(3-2*e),0)[...,None].astype('float32');A+=g*w;wt+=w
    return np.clip(A/wt,0,255).astype(np.uint8)
if __name__=='__main__':
    m,n=sys.argv[1:3];yaw=float(sys.argv[3]) if len(sys.argv)>3 else 0;b=cv2.imread(f'pic/{n}.png');os.makedirs('out',exist_ok=True)
    if m=='cut':
        for k,(y,p) in V.items():cv2.imwrite(f'w/{n}-{k}.png',cut(b,y+yaw,p))
    else:cv2.imwrite(f'out/{n}.png',join(b,{k:cv2.imread(f'pic/{n}-{k}.png') for k in V if os.path.exists(f'pic/{n}-{k}.png')},yaw))
