import json,cv2,numpy as np
from playwright.sync_api import sync_playwright
J={j['k']:j for j in json.load(open('jobs.json'))};K='aw-master-bath aw-toilet-3 aw-utility bn-master-bath bn-toilet-3 bn-utility bs-dining bs-master-bath bs-toilet-3 bs-utility master-bath toilet-3 utility living bs-living'.split();R=[]
SL=lambda k:k.split('-',1)[1] if k.split('-')[0] in('a5','a6','aw','aw2','bs','bn') else k
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True);pg=b.new_page(viewport=dict(width=1280,height=720));er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('http://127.0.0.1:5192/');pg.wait_for_selector('body[data-ready]')
    for k in K:
        h=J[k]['home'];pg.evaluate("h=>{location.hash=h}",f"#{h[0]}-20-{h[1]}-{SL(k)}");pg.wait_for_timeout(300);pg.wait_for_function("document.querySelector('.looking')&&!document.querySelector('.moving')",timeout=25000);pg.wait_for_timeout(1500)
        v=cv2.resize(cv2.imdecode(np.frombuffer(pg.screenshot(),'uint8'),1)[:,:945],(473,360),interpolation=3);cv2.putText(v,k,(150,340),0,.6,(0,0,255),2);R.append(v)
    print(er)
cv2.imwrite('t/start.jpg',np.vstack([np.hstack(R[i:i+5]) for i in(0,5,10)]))
