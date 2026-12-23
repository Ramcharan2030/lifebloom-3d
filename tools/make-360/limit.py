# ceiling limit of every room from the nearest wall -> jobs.json 'top'
import json;exec(open('plan.py',encoding='utf8').read().split("J=[];sh=[]")[0])
J=json.load(open('jobs.json'));flat=lambda a:[a] if not isinstance(a,list) else [y for x in a for y in flat(x)]
for j in J:
    f=F[j['home']];M=np.zeros((1500,1500),np.uint8);W=f['walls'];sc=1 if max(map(abs,flat(W)))>100 else 1/f['s']
    for w in W:
        for ring in (w if isinstance(w[0][0],list) else [w]):cv2.fillPoly(M,[np.int32([[p[0]*sc+50,p[1]*sc+50] for p in ring])],255)
    for i in D['TYPES'][f['type']]['items']:
        if i[0] in('robe','shelf'):cv2.rectangle(M,(int(i[1])+50,int(i[2])+50),(int(i[3])+50,int(i[4])+50),255,-1)
    d=cv2.distanceTransform(255-M,cv2.DIST_L2,5)[int(j['pz'])+50,int(j['px'])+50]*f['s'];j['top']=round(max(.05,(90-math.degrees(math.atan(1.25/max(d,.2))))/180-.02),3);print(j['k'],round(float(d),2),j['top'],end=' | ')
json.dump(J,open('jobs.json','w'),indent=0)
