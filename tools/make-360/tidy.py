# moves what one of my own ChatGPT runs left on C: to D: (sess/ and old/), checking sizes first
import glob,os,shutil
h=os.path.expanduser('~/.codex')
def mv(a,b):
    shutil.copy2(a,b)
    if os.path.getsize(a)==os.path.getsize(b):os.remove(a)
def tidy(i):
    if len(i)<30:return
    for s in glob.glob(f'{h}/sessions/2026/**/*{i}*.jsonl',recursive=True):mv(s,'sess/'+os.path.basename(s))
    d=f'{h}/generated_images/{i}'
    if os.path.isdir(d):
        for p in glob.glob(d+'/*'):mv(p,f'old/{i}-'+os.path.basename(p))
        if not os.listdir(d):os.rmdir(d)
