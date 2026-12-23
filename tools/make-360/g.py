# g.py name promptfile img1 [img2..] : one ChatGPT picture -> pic/name.png
import subprocess,sys,os,re,glob,shutil,time
n,pf,*I=sys.argv[1:];X=__import__('os').environ['LOCALAPPDATA']+r'\Programs\OpenAI\Codex\bin\codex.exe'
msg='Use your built-in image generation tool, exactly once, with the attached image(s) as input. Do not run shell commands, do not write scripts, do not read other files. Instruction: '+open(pf,encoding='utf8').read().strip()+' When the image is made, reply with only the word done. If the tool is unavailable or a limit is reached, reply with the exact error.'
a=[];[a.extend(['-i',os.path.abspath(i)]) for i in I];s=time.time()
r=subprocess.run([X,'exec','--skip-git-repo-check','--ignore-user-config','-s','read-only','-C',os.path.abspath('w'),'--json',*a,'--',msg],capture_output=True,text=True,encoding='utf8',stdin=subprocess.DEVNULL,timeout=560)
open(f'log/{n}.jsonl','w',encoding='utf8').write(r.stdout+'\n--ERR--\n'+r.stderr)
m=re.search(r'"thread_id":"([^"]+)"',r.stdout);f=glob.glob(os.path.expanduser(f'~/.codex/generated_images/{m[1]}/*.png')) if m else []
whole=lambda p:os.path.getsize(p)>50000 and open(p,'rb').read()[-8:-4]==b'IEND'
f=[p for p in f if whole(p)]
if f:
    shutil.copy(f[-1],f'pic/{n}.tmp')
    if whole(f'pic/{n}.tmp'):os.replace(f'pic/{n}.tmp',f'pic/{n}.png')
    else:os.remove(f'pic/{n}.tmp');f=[]
if m:
    import tidy
    try:tidy.tidy(m[1])
    except OSError as e:print('tidy',e)
print(n,'ok' if f else 'FAILED '+r.stdout[-400:],round(time.time()-s),'s')
