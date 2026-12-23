import re,glob,os,shutil
h=os.path.expanduser('~/.codex');ok=[];no=[]
for f in sorted(glob.glob('pic/*.png')):
    if os.path.getsize(f):continue
    n=os.path.basename(f)[:-4];L=f'log/{n}.jsonl'
    t=open(L,encoding='utf8',errors='ignore').read() if os.path.exists(L) else ''
    m=re.search(r'"thread_id":"([^"]+)"',t)
    g=[p for p in glob.glob(f'{h}/generated_images/{m[1]}/*.png') if open(p,'rb').read()[-8:-4]==b'IEND'] if m else []
    s=glob.glob(f'{h}/sessions/2026/**/*{m[1]}*',recursive=True) if m else []
    (ok if g else no).append((n,len(t),bool(m),[os.path.getsize(x) for x in s]))
    if g:shutil.copy(g[-1],f)
print('recovered',len(ok));print('not',len(no),no)
