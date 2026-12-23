import cv2,pano,sys,numpy as np
o,p,*N=sys.argv[1:];R=[]
for n in N:
    v=pano.cut(cv2.imread(f'../Finished/explore-360/{n}.png'),180,float(p),900)[150:750,150:750];cv2.putText(v,n,(8,25),0,.7,(0,0,255),2);R.append(v)
cv2.imwrite(o,np.vstack([np.hstack(R[i:i+4]) for i in range(0,len(R),4)]))
