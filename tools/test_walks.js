// run in the open website:  (await import('/tools/test_walks.js')).run()  -> results in window.__log, window.__done
// walks every filmed room walk forwards and back, like a visitor using the room list, and checks the film, the arrival and the direction
import {HOMES,SLUG,SHAPES} from '/data.js'
const w=ms=>new Promise(r=>setTimeout(r,ms)),$=q=>document.querySelector(q),near=(a,b)=>Math.abs(((a-b)%360+540)%360-180)
let hid=false;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=true})
const seenNow=async()=>{while(document.hidden)await w(500)}
async function move(f){const t=performance.now();f();let v=null,at=0,q=0,gap=0,last=0,black=0;await w(250)
 while(performance.now()-t<20000){await w(60);const x=$('#world video.on');if(x){v=x;at=Math.max(at,x.currentTime);const n=performance.now();if(x.currentTime!==last){last=x.currentTime;q=n}else if(q&&!x.ended)gap=Math.max(gap,n-q)}
  if(!$('#stage').classList.contains('moving')&&performance.now()-t>900)break}
 const ms=Math.round(performance.now()-t);for(let k=0;k<100&&!window.__s().look;k++)await w(20) // the round view opens a moment after the film
 return {ms,film:!!v,full:!!v&&at>v.duration-.15,gap:Math.round(gap),yaw:window.__s().look?.yaw}}
export async function run(from=0,to=999,done=[]){const M=await(await fetch('/media/media.json',{cache:'no-store'})).json(),log=window.__log=[],seen=new Set;window.__done=0;let i=-1
 const L=['sunset','day','night']
 for(const id of Object.keys(HOMES)){const T=id[0],F=id.slice(1),pic=r=>HOMES[id].swap?.[r]||HOMES[id].set+r,rs=SHAPES.rooms[id].map(r=>SLUG[r.n]).filter(Boolean)
  for(const a of rs)for(const b of rs){const n=pic(a)+'-'+pic(b),q=M.rounds[n];if(a===b||!q||q.rooms[0]!==pic(a)||q.rooms[1]!==pic(b)||seen.has(n))continue;seen.add(n);i++;if(i<from||i>=to||done.includes(n))continue
   const l=L[i%3];if(window.__s().time!==l)$(`#light input[value=${l}]`).click();await w(300)
   let tries=0;for(;;){await seenNow();hid=false;tries++
   await move(()=>location.hash=`${T}-12-${F}-${a}`);await w(500)
   const go=await move(()=>$(`#menu [data-k="${b}"]`).click()),d1=near(go.yaw??999,q.b[0]);await w(600)
   const back=await move(()=>location.hash=`${T}-12-${F}-${a}`),d2=near(back.yaw??999,q.a[0]);await w(2300)
   if(hid&&tries<6)continue
   const bad=[];if(hid)bad.push('TAB HIDDEN');if(!go.film||!go.full)bad.push('no full film');if(!back.film||!back.full)bad.push('no full film back');if(!(d1<2))bad.push('faces '+d1);if(!(d2<2))bad.push('back faces '+d2);if(Math.max(go.gap,back.gap)>500)bad.push('stalled '+go.gap+'/'+back.gap)
   log.push([n,l,`${T}${F}`,go.ms,back.ms,bad.join(', ')||'ok']);break}}}
 window.__done=1;return log}
