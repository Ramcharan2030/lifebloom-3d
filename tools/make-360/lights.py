# lights.py name : give the relit panoramas the fine detail of the sharpened sunset one
import cv2,sys,numpy as np
n=sys.argv[1];S=cv2.imread(f'out/{n}.png').astype('float32');H,W=S.shape[:2];up=lambda i:cv2.resize(i,(W,H),interpolation=cv2.INTER_CUBIC).astype('float32')
b=cv2.imread(f'pic/{n}.png');B=up(b);Y=lambda i:cv2.cvtColor(np.clip(i,0,255).astype('uint8'),6).astype('float32')
g=lambda i,s=4:cv2.GaussianBlur(i,(0,0),s);ys,yb=Y(S),Y(B)
det=(ys-g(ys,1.7))-.6*(yb-g(yb,1.7))       # only the finest detail, so sunset light patches do not carry over
for t in('day','night'):
    r=cv2.imread(f'pic/{n}_{t}.png');G=lambda i:cv2.magnitude(cv2.Sobel(cv2.GaussianBlur(cv2.cvtColor(i,6).astype('float32'),(0,0),1.5),5,1,0),cv2.Sobel(cv2.GaussianBlur(cv2.cvtColor(i,6).astype('float32'),(0,0),1.5),5,0,1))
    M=np.eye(2,3,dtype='float32')
    try:c,M=cv2.findTransformECC(G(b),G(r),M,cv2.MOTION_AFFINE,(3,60,1e-6),None,5)
    except cv2.error:c=0
    s=M.copy();r=cv2.warpAffine(r,M,(r.shape[1],r.shape[0]),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_WRAP);R=up(r);yr=Y(R)
    k=np.clip(g(yr,5)/np.maximum(g(yb,5),12),.25,1.35);same=np.exp(-(np.abs((yr-g(yr,9))-(yb-g(yb,9)))/28)**2);same=g(same,3)   # skip where the picture itself changed (sky, lamps)
    o=R+.35*(R-g(R,1.6))+(np.clip(det,-16,16)*k*same)[...,None];cv2.imwrite(f'out/{n}_{t}.png',np.clip(o,0,255).astype('uint8'));print(t,round(float(c),3),np.round(s[:,2],1))
