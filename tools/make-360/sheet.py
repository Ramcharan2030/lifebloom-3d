# sheet.py out.jpg keys... : 3 lights as rows of panoramas, two rooms a row
import cv2,sys,numpy as np
O='../Finished/explore-360/';R=[]
for k in sys.argv[2:]:
    c=[cv2.resize(cv2.imread(f'{O}{k}-{t}.png'),(900,450),interpolation=3) for t in('sunset','day','night')]
    r=np.hstack(c);cv2.putText(r,k,(8,30),0,1,(0,0,255),2);R.append(r)
cv2.imwrite(sys.argv[1],np.vstack(R),[1,88])
