"""Photos and clips -> web files.  python tools/build_media.py [stills|clips] [force]   (without force it skips what is already built)
Each walk is written forwards and backwards (.r), large and small (-s)."""
import os,sys,json,subprocess,imageio_ffmpeg
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=os.path.join(H,'..','Flow-Production','Finished');FF=imageio_ffmpeg.get_ffmpeg_exe()
P,V=F+'/explore-photos',F+'/videos';what=sys.argv[1:] or ['stills','clips']
# walk: clips joined end to end (the joining frame is kept once)
WALKS={'estate-towerA':['S01'],'towerA-floorA':['S02'],'floorA-flatA4':['S03a','S03b'],'flatA4-living':['S04a','S04b'],'living-study':['S05'],'study-sitout':['S06'],
 'estate-towerB':['TB1'],'towerB-floorB':['TB2'],**{f'floorA-flatA{n}':[f'X{n}a',f'X{n}b'] for n in(1,2,3,5)},'floorA-flatA6':['X6a','X6b','X6c'],
 'drawing-living':['W-drawing-hall','W-hall-living'],'drawing-bedroom-3':['W-drawing-hall','W-hall-bed3door','W-bed3door-bed3'],'living-dining':['W-living-diningdoor','W-diningdoor-dining'],
 'dining-kitchen':['W-dining-kitchendoor','W-kitchendoor-kitchen'],'kitchen-utility':['UT1','UT2'],'study-master':['W-study-master'],'master-master-bath':['BA1','BA2'],
 'study-bedroom-2':['W-study-bed2door','W-bed2door-bed2'],'bedroom-3-toilet-3':['W-bed3-toilet3door','W-toilet3door-toilet3'],
 # Tower B: glides made from the two finished pictures (glide-B1..6); the rest are one clip each, named after the walk
 **{f'floorB-flatB{n}':[f'glide-B{n}'] for n in range(1,7)},
 **{w:[w] for w in ('bs-living-bs-dining','bn-living-bn-dining','bs-dining-bs-kitchen','bs-dining-bs-balcony','bn-dining-bn-balcony','aw-dining-aw-balcony','aw-dining-aw-kitchen','bn-dining-bn-master','bn-living-bn-kitchen','aw-living-aw-dining',
  'aw-living-aw-master','aw-dining-aw-bedroom-3','bn-dining-bn-bedroom-2','bs-living-bs-master','aw2-living-aw-dining')},
 # flights to the club house, the rooftop pool and the entrance (Google Flow)
 'estate-club':['fly-estate-club'],'club-pool':['fly-club-pool'],'estate-entry':['fly-estate-entry']}
G=['club-pickleball']+['entry-'+x for x in('water','pods','loop','garden','kids')] # garden walks
WALKS.update({g:['fly-'+g+('-alt' if g=='entry-loop' else '')+'-sunset'] for g in G})
for w in('estate-club','estate-entry'):
    if os.path.exists(f'{V}/fly-{w}-sunset.mp4'):WALKS[w]=[f'fly-{w}-sunset']
def still(f,P=P):
    n=f[:-4];im=None
    for s,w,q in(('',2200,58),('-s',1200,52)):
        o=f'{H}/media/still/{n}{s}.avif'
        if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f'{P}/{f}'):continue
        im=im or Image.open(f'{P}/{f}').convert('RGB');z=im
        if im.width>w:z=im.resize((w,round(w*9/16)),3)
        z.save(o,quality=q,speed=6)
def walk(a):
    n,cl=a
    if not all(os.path.exists(f'{V}/{c}.mp4') for c in cl):return n+' waiting'
    todo=[(s,w,r) for s,w in(('',1600),('-s',896)) for r in('','.r') if 'force' in what or not os.path.exists(f'{H}/media/clip/{n}{r}{s}.mp4')]
    if not todo:return
    inp=sum((['-i',f'{V}/{c}.mp4'] for c in cl),[]);cut=''.join(f'[{i}:v]trim=start_frame={1 if i else 0},setpts=PTS-STARTPTS[c{i}];' for i in range(len(cl)))+''.join(f'[c{i}]' for i in range(len(cl)))+f'concat=n={len(cl)}:v=1'
    for s,w,r in todo:
        o=f'{H}/media/clip/{n}{r}{s}.mp4';g=cut+f',scale={w}:-2:flags=lanczos'+(',reverse' if r else '')+',format=yuv420p[v]'
        subprocess.run([FF,'-v','error','-y',*inp,'-filter_complex',g,'-map','[v]','-an','-r','24','-c:v','libx264','-preset','medium','-crf','26' if not s else '27','-threads','4','-movflags','+faststart',o+'.tmp.mp4'],check=True);os.replace(o+'.tmp.mp4',o)
    return n
# walks made from the 360 pictures (Flow-Production/walks/render.py): one film for each light, already the right speed
RD=F+'/videos/round'
def rounds():return json.load(open(RD+'/rounds.json')) if os.path.exists(RD+'/rounds.json') else {}
def round_(a):
    n,l=a;src=f'{RD}/{n}-{l}.mp4'
    if not os.path.exists(src):return
    for s,w,q in(('',1600,26),('-s',896,27)):
        for r in('','.r'):
            o=f'{H}/media/clip/{n}{r}-{l}{s}.mp4'
            if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(src):continue
            subprocess.run([FF,'-v','error','-y','-i',src,'-vf',f'scale={w}:-2:flags=lanczos'+(',reverse' if r else '')+',format=yuv420p','-an','-r','24','-c:v','libx264','-preset','medium','-crf',str(q),'-threads','4','-movflags','+faststart',o+'.tmp.mp4'],check=True);os.replace(o+'.tmp.mp4',o)
# day and night films of the flights and glides, one source film per light
LIT={**{g:'fly-'+g for g in G},**{f'floor{h[0]}-flat{h}':f'glide-{h}' for h in[t+str(n) for t in'AB' for n in range(1,7)]},'estate-club':'fly-estate-club','club-pool':'fly-club-pool','estate-entry':'fly-estate-entry',
 'estate-towerA':'fly-estate-towerA','towerA-floorA':'fly-towerA-floorA','estate-towerB':'fly-estate-towerB','towerB-floorB':'fly-towerB-floorB',
 **{n:'fly-'+n for n in('study-sitout','aw-dining-aw-balcony','bs-dining-bs-balcony','bn-dining-bn-balcony')}}
def enc(src,o,w,q,r):
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(src):return
    subprocess.run([FF,'-v','error','-y','-i',src,'-vf',f'scale={w}:-2:flags=lanczos'+(',reverse' if r else '')+',format=yuv420p','-an','-r','24','-c:v','libx264','-preset','medium','-crf',str(q),'-threads','3','-movflags','+faststart',o+'.tmp.mp4'],check=True);os.replace(o+'.tmp.mp4',o)
def lit(a):
    n,l=a;src=f'{V}/{LIT[n]}-{l}.mp4'
    if os.path.exists(src):
        for s,w,q in(('',1600,26),('-s',896,27)):
            for r in('','.r'):enc(src,f'{H}/media/clip/{n}{r}-{l}{s}.mp4',w,q,r)
def lights(n):return [l for l in('day','night') if all(os.path.exists(f'{H}/media/clip/{n}{r}-{l}{s}.mp4') for r in('','.r') for s in('','-s'))]
def manifest():
    S=sorted(f[:-5] for f in os.listdir(H+'/media/still') if f.endswith('.avif') and not f.endswith('-s.avif'))
    C={n:{'lights':lights(n)} for n in WALKS if os.path.exists(f'{H}/media/clip/{n}.r-s.mp4')}
    R=sorted(f[:-5] for f in os.listdir(H+'/media/pano') if f.endswith('.avif') and not f.endswith('-s.avif')) if os.path.isdir(H+'/media/pano') else []
    Q={n:v for n,v in rounds().items() if all(os.path.exists(f'{H}/media/clip/{n}{x}-{l}{z}.mp4') for l in('sunset','day','night') for x in('','.r') for z in('','-s'))}
    json.dump({'stills':S,'clips':C,'panos':R,'rounds':Q},open(H+'/media/media.json','w'))
    return len(S),len(C)
if 'stills' in what:
    with ThreadPoolExecutor(3) as p:list(p.map(still,[f for f in sorted(os.listdir(P)) if f.endswith('.png') and 'alternate' not in f]))
def pano(f): # 360 degree rooms: the whole turn in one 2:1 picture
    for s,w,q in(('',4096,60),('-s',2560,54)):
        o=f'{H}/media/pano/{f[:-4]}{s}.avif';src=f'{F}/explore-360/{f}'
        if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(src):continue
        z=Image.open(src).convert('RGB');z=z if z.width==w else z.resize((w,w//2),3);z.save(o,quality=q,speed=6)
PL=F+'/amenities' # club house and gardens
if 'stills' in what or 'places' in what:
    for f in sorted(os.listdir(PL)):
        if f.endswith('.png'):still(f,PL)
if 'panos' in what or 'stills' in what:
    os.makedirs(H+'/media/pano',exist_ok=True)
    if os.path.isdir(F+'/explore-360'):
        with ThreadPoolExecutor(2) as p:list(p.map(pano,[f for f in sorted(os.listdir(F+'/explore-360')) if f.endswith('.png')]))
if 'clips' in what:
    with ThreadPoolExecutor(2) as p:
        for r in p.map(walk,WALKS.items()):r and (manifest(),print(r,flush=True))
if 'flights' in what:
    for n in('estate-club','club-pool','estate-entry'):print(walk((n,WALKS[n])),flush=True)
if 'gardens' in what:
    with ThreadPoolExecutor(2) as p:list(p.map(lambda j:lit(j) if j[1] else walk((j[0],WALKS[j[0]])),[(g,l) for g in G for l in('','day','night')]))
if 'lit' in what:
    with ThreadPoolExecutor(2) as p:list(p.map(lit,[(n,l) for n in LIT for l in('day','night')]))
if 'rounds' in what:
    for n in rounds():
        for l in('sunset','day','night'):round_((n,l))
        manifest()
S=manifest();sz=sum(os.path.getsize(os.path.join(d,f)) for d,_,fs in os.walk(H+'/media') for f in fs)>>20;print(S[0],'stills',S[1],'walks',sz,'MB')
