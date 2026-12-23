import json,os,cv2,glob
J=[j['k'] for j in json.load(open('jobs.json'))]
bad=[]
for f in glob.glob('pic/*.png'):
    b=open(f,'rb').read()
    if b[-8:-4]!=b'IEND': bad.append((f,len(b)))
for f in glob.glob('../Finished/explore-360/*.png'):
    b=open(f,'rb').read()
    if b[-8:-4]!=b'IEND': bad.append((f,len(b)))
print('bad',bad)
import pano
for k in J:
    need=[k]+[f'{k}-{q}' for q in pano.V]+[f'{k}_day',f'{k}_night']
    m=[n for n in need if not os.path.exists(f'pic/{n}.png')]
    print(k,'fin',sum(os.path.exists(f'../Finished/explore-360/{k}-{t}.png') for t in('sunset','day','night')),'missing',len(m),m if len(m)<4 else '')
