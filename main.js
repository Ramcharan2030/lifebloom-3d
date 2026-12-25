import {FLATS} from './flats.js'
import {SHAPES,DOORS,INTRO,SLUG,HOMES,THROUGH,PLACES,AVAILABILITY,SAMPLE} from './data.js'
import {PANOS} from './panos.js'
import {makeLook} from './look.js'
const M=await fetch('media/media.json').then(r=>r.json())
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wait=ms=>new Promise(r=>setTimeout(r,ms))
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,upright=matchMedia('(max-aspect-ratio:1/1)')
const stage=$('#stage'),pan=$('#pan'),world=$('#world'),still=$('#still'),next=$('#next'),hot=$('#hot'),pins=$('#pins'),tag=$('#tag')
const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
const NAME=Object.fromEntries(Object.entries(SLUG).map(([n,s])=>[s,n])),sft=v=>v.toLocaleString('en-IN')+' sft'

// ---------- where we are.  estate > tower > floor > flat > room
let S={view:'estate',tower:'A',floor:12,flat:4,room:null},time='sunset',trip=0
const home=s=>HOMES[s.tower+s.flat],shot=(s,r)=>home(s).swap?.[r]||home(s).set+r // which picture shows this room in this home
const photo=s=>s.view==='place'?s.place:s.view==='estate'?'estate':s.view==='tower'?'tower'+s.tower:s.view==='floor'?'floor'+s.tower:s.view==='flat'?'flat'+s.tower+s.flat:shot(s,s.room)
const hash=s=>'#'+({estate:'estate',place:s.place,tower:s.tower,floor:`${s.tower}-${s.floor}`,flat:`${s.tower}-${s.floor}-${s.flat}`,room:`${s.tower}-${s.floor}-${s.flat}-${s.room}`})[s.view]
const place=k=>Object.hasOwn(PLACES,k)&&M.stills.includes(k+'-sunset'),places=()=>Object.keys(PLACES).filter(place) // only places that have a picture
function parse(h){const [t,f,n,...r]=h.replace('#','').split('-'),o={view:'estate',tower:'A',floor:12,flat:4,room:null};if(place(t))return {...o,view:'place',place:t};if(t!=='A'&&t!=='B')return o
 o.tower=t;o.view='tower';if(+f>=1&&+f<=33){o.floor=Math.round(+f);o.view='floor';if(+n>=1&&+n<=6){o.flat=Math.round(+n);o.view='flat';const q=r.join('-');if(NAME[q]&&SHAPES.rooms[t+o.flat].some(z=>z.n===NAME[q])){o.room=q;o.view='room'}}}return o}
const up=s=>({place:place(PLACES[s.place]?.in)?{...s,place:PLACES[s.place].in}:{...s,view:'estate',place:null},room:{...s,view:'flat',room:null},flat:{...s,view:'floor'},floor:{...s,view:'tower'},tower:{...s,view:'estate'}})[s.view]
// inside a home, Back walks to the room you would have come through
const through=s=>THROUGH[home(s).set][s.room]
const before=s=>s.view==='room'&&through(s)?{...s,room:through(s)}:up(s)
// sizes always come from the brochure list of that exact flat
function sizeOf(s,r){const n={'Master bath':'Master toilet','Side balcony':'Balcony'}[r.n]||r.n,l=FLATS[s.tower+s.flat].rooms.filter(q=>q[0]===n);return (l.find(q=>q[1]===r.d)||l.find(q=>q[1].split('×')[0]===r.d.split('×')[0])||l[0]||[0,r.d])[1]}
const rooms=s=>SHAPES.rooms[s.tower+s.flat].map(r=>({...r,d:sizeOf(s,r)}))
// neighbours that have a filmed walk
const VIEWS=new Set(M.stills.map(s=>s.slice(0,s.lastIndexOf('-')))),WALK=new Map
for(const c of Object.keys(M.clips))for(let i=c.indexOf('-');i>0;i=c.indexOf('-',i+1)){const a=c.slice(0,i),b=c.slice(i+1);if(VIEWS.has(a)&&VIEWS.has(b)){const l=M.clips[c].lights;WALK.set(a+'>'+b,{f:c,l,from:a,to:b});WALK.set(b+'>'+a,{f:c+'.r',l,from:b,to:a,back:1})}}
// walks made from the 360 pictures: each light is its own film, and they start and stop on an exact direction of the round view
for(const [c,q] of Object.entries(M.rounds||{})){const [a,b]=q.rooms;WALK.set(a+'>'+b,{f:c,from:a,to:b,g:{a:q.a,b:q.b}});WALK.set(b+'>'+a,{f:c+'.r',from:b,to:a,back:1,g:{a:q.b,b:q.a}})}
const own=w=>w.g||w.l?.includes(time),file=w=>w.g||(own(w)&&time!=='sunset')?`${w.f}-${time}`:w.f,lens=()=>2*Math.atan(Math.tan(33*Math.PI/180)*pan.clientHeight/world.clientHeight)*180/Math.PI
const leg=(a,b)=>WALK.get(a+'>'+b)
// two walks may be joined, but only through a picture that belongs to this home
function legs(a,b,s=S){const d=leg(a,b);if(d)return [d];if(a==='estate'&&place(b)){const m=PLACES[b].in,p=m&&leg(a,m),q=m&&leg(m,b);return p&&q?[p,q]:null}if(b==='estate'&&place(a)){const m=PLACES[a].in,p=m&&leg(a,m),q=m&&leg(m,b);return p&&q?[p,q]:null}const mine=new Set(rooms(s).map(r=>SLUG[r.n]&&shot(s,SLUG[r.n])));for(const w of WALK.values())if(w.from===a&&!w.back&&!w.g&&(/^(estate|tower|floor|flat)/.test(w.to)||mine.has(w.to))){const e=leg(w.to,b);if(e&&!e.back&&!e.g)return [w,e]}return null}

// ---------- pictures
const small=()=>world.clientWidth*Math.min(devicePixelRatio,2)<1150
const has=(p,t)=>M.stills.includes(`${p}-${t}`)
function pic(p){const t=has(p,time)?time:'sunset';return {src:`media/still/${p}-${t}${small()?'-s':''}.avif`,grade:t===time?'':'grade-'+time}}
async function show(p,fade=true){ // swap the still photo, cross-fading when asked
 const q=pic(p),id=show.id=(show.id||0)+1;if(!fade){still.src=q.src;still.className=q.grade;await still.decode().catch(()=>{});return}
 next.src=q.src;next.className=q.grade;await next.decode().catch(()=>{});if(id!==show.id)return
 next.classList.add('on');await wait(calm?0:460);if(id!==show.id)return
 still.src=q.src;still.className=q.grade;await still.decode().catch(()=>{});if(id===show.id){next.style.transition='none';next.classList.remove('on');next.offsetWidth;next.style.transition=''}}
// A film that is already here plays from memory. Otherwise it plays while it is still arriving, and the quiet preloading stops so that it gets the whole line.
const store=new Map,queue=[];let busy=null,speed=(navigator.connection?.downlink||8) // Mbit/s
const lite=()=>small()||navigator.connection?.saveData||speed<5.5,path=f=>`media/clip/${f}${lite()?'-s':''}.mp4`
function preload(list){queue.length=0;queue.push(...list.map(path).filter(u=>!store.has(u)&&busy?.u!==u));if(busy&&!list.map(path).includes(busy.u))busy.c.abort();pump()}
async function pump(){if(busy||!queue.length)return;const u=queue.shift(),c=new AbortController,job=busy={u,c},t=performance.now()
 try{const r=await fetch(u,{signal:c.signal,priority:'low'});if(!r.ok)throw 0;const b=await r.blob(),s=(performance.now()-t)/1000;if(b.size>3e5&&s>.08)speed=speed*.5+b.size*8/1e6/s*.5
  store.set(u,URL.createObjectURL(b));while(store.size>12){const [k,v]=store.entries().next().value;store.delete(k);setTimeout(()=>{if(va.src!==v&&vb.src!==v)URL.revokeObjectURL(v)},20000)}}catch{}
 if(busy===job)busy=null;pump()}
function soon(f){const u=path(f);if(store.has(u)||busy?.u===u)return;queue.unshift(u);if(busy){busy.c.abort()}else pump()} // the visitor points at it: get this one first
const quiet=()=>{queue.length=0;busy?.c.abort();busy=null}
function source(f){const w=path(f),u=[w,`media/clip/${f}.mp4`,`media/clip/${f}-s.mp4`].find(x=>store.has(x))||w,b=store.get(u);if(b){store.delete(u);store.set(u,b);return b}quiet();return u}
// enough has arrived to play to the end without a pause
function enough(v,id){return new Promise((r,x)=>{const t=performance.now(),k=setInterval(()=>{const n=(performance.now()-t)/1000,D=v.duration,L=v.buffered.length?v.buffered.end(v.buffered.length-1):0;if(id!==trip)return go(r)
  if(v.error)return go(()=>x(Error('video')));if(n>14)return go(()=>x(Error('slow')))
  if(D&&v.readyState>=3&&(L>=D-.1||n>.15&&L>.6&&(D-L)/(L/n)<D/v.playbackRate*.8||n>7))go(r)},40),go=f=>{clearInterval(k);f()}})}
const [va,vb]=[$('#va'),$('#vb')];let live=null
// ends with the film. A film that stands still for 1.5 s is asked to go on, after 4 s it is given up and the caller cross-fades
function ending(v,id){return new Promise((r,x)=>{let at=-1,t=performance.now();const src=v.src,stop=f=>{clearInterval(k);f()}
 const k=setInterval(()=>{const n=performance.now();if(id!==trip||v.src!==src||v.ended)return stop(r);if(document.hidden||v.currentTime!==at){at=v.currentTime;t=n;return}if(n-t>6000)stop(()=>x(Error('stalled')));else if(n-t>1500)v.play().catch(()=>{})},250)
 v.onended=()=>stop(r);v.onerror=()=>stop(()=>x(Error('video')))})}
async function film(list,id,ready){ // play the legs back to back; false means the caller should cross-fade instead
 const slow=setTimeout(()=>{if(id===trip)$('#wait').hidden=false},700)
 try{for(let i=0;i<list.length;i++){
  const v=live===va?vb:va,url=source(file(list[i])),g=list[i].g
  v.className=own(list[i])||time==='sunset'?'':'grade-'+time;v.onloadedmetadata=()=>{v.playbackRate=1.25};v.preload='auto';v.src=url;await Promise.all([enough(v,id),i?0:ready]);if(id!==trip)return true;if(list[i+1])preload([file(list[i+1])]);else if(round(list[i].to))look.prepare(panoOf(list[i].to))
  const shown=new Promise(r=>'requestVideoFrameCallback' in v?v.requestVideoFrameCallback(r):v.addEventListener('playing',r,{once:true})),over=ending(v,id);over.catch(()=>{})
  await Promise.race([v.play().then(()=>shown),over]);if(id!==trip){return true}
  clearTimeout(slow);$('#wait').hidden=true;$('#skip').hidden=false;v.style.zIndex=1;if(live)live.style.zIndex=0;v.classList.add('on');const old=live;live=v;leave();if(old)setTimeout(()=>{if(live!==old)old.className=''},80)
  show(list[i].to,false);aim(list[i].to);await over;if(id!==trip)return true
 }return true}catch(e){return id!==trip}finally{clearTimeout(slow);if(id===trip)$('#wait').hidden=true}}
function curtain(){for(const v of [va,vb])if(v.classList.contains('on')){const src=v.src;v.classList.add('off');v.classList.remove('on');setTimeout(()=>{if(v.src===src&&!v.classList.contains('on')){v.pause();v.classList.remove('off')}},320)}live=null}

// ---------- layout: the 16:9 photo covers the stage, or slides sideways on upright screens
let focus=.5
const FOCUS={estate:.52,towerA:.5,towerB:.49,floorA:.55,floorB:.52}
const RISE={estate:0,towerA:.3,towerB:.3},over=p=>Math.max(0,world.clientHeight-pan.clientHeight)*(RISE[p]??.5) // wide windows trim the photo: how much of that comes off the top
function size(){const w=pan.clientWidth,h=pan.clientHeight,k=Math.max(w/16,h/9),W=k*16,H=k*9;world.style.width=W+'px';world.style.height=H+'px';world.style.left=(upright.matches?0:(w-W)/2)+'px';aim(photo(S),false)}
function aim(p,smooth=true){focus=FOCUS[p]??.5;if(!smooth)world.style.transition='none';world.style.translate=`0 ${-over(p)}px`;if(!smooth){world.offsetWidth;world.style.transition=''}
 if(upright.matches)pan.scrollTo({left:world.clientWidth*focus-pan.clientWidth/2,behavior:smooth&&!calm?'smooth':'instant'});else pan.scrollLeft=0}
function zoom(c,k){const W=world.clientWidth,H=world.clientHeight,x=c?c[0]/1000*W:0,y=c?c[1]/1000*H:0;if(!c){world.style.transform='';return}
 const vx=upright.matches?pan.scrollLeft+pan.clientWidth/2:W/2,vy=H/2,tx=clamp(vx-x*k,W-W*k,0),ty=clamp(vy-y*k,H-H*k,0);world.style.transform=`translate(${tx}px,${ty}px) scale(${k})`}
const mid=p=>p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0])

// ---------- moving
async function go(to,{push=true,key=false}={}){
 const from=S,a=photo(from),b=photo(to),id=++trip;S=to;if(push&&hash(to)!==location.hash)history.pushState(null,'',hash(to))
 const l=a!==b&&!calm?legs(a,b):null,g=l?.[0].g&&look.open&&look.of===a?l[0].g:null;let ready
 untag();if(g){look.quiet();$('#hint').hidden=true;const y=Math.abs(((g.a[0]-look.at.yaw)%360+540)%360-180);ready=look.glide([...g.a,lens()],clamp(260+y*3.5,280,750))}else leave();stage.classList.add('moving');$('#skip').hidden=true;panel();if(key)$('#name').focus({preventScroll:true})
 if(to.view==='floor'&&from.view==='tower'&&!calm){stage.classList.remove('moving');light(String(to.floor));await wait(420);if(id!==trip)return;stage.classList.add('moving')}
 if(a!==b){zoom(null);let ok=false;if(l)ok=await film(l,id,ready);if(id!==trip)return
  if(ok&&l.at(-1).g){await show(b,false);if(id!==trip)return;await arrive(l.at(-1).g.b);if(id!==trip)return;await wait(480);if(id!==trip)return;curtain()
   // walking back ends with your back to the room, so turn round to its best side
   if(l.at(-1).back&&PANOS[b]&&look.open){await wait(340);if(id===trip&&look.open)look.glide([PANOS[b].start,PANOS[b].tilt??-4,66],1700)}return}
  leave()
  if(!ok){curtain();if(from.view==='estate'&&to.view==='place'&&PLACES[to.place].shape&&!calm){zoom(mid(PLACES[to.place].shape),2.4);await wait(520);if(id!==trip)return}
   if(from.view==='flat'&&to.view==='room'){const r=rooms(from).find(r=>SLUG[r.n]===to.room);if(r&&!calm&&from.tower+from.flat===to.tower+to.flat){zoom(r.c,1.9);await wait(420);if(id!==trip)return}}
   await show(b);if(id!==trip)return;world.style.transition='none';zoom(null);world.offsetWidth;world.style.transition='';aim(b)}
  else{await show(b,false);if(id!==trip)return;curtain()}}
 arrive()}
function arrive(view){$('#skip').hidden=true;$('#wait').hidden=true;marks();stage.classList.remove('moving');const round=turn(view)
 zoom(null)
 const p=photo(S),alt=$('#name').textContent;still.alt=S.view==='estate'?'Myscape Palma: two white towers above a green district':`${alt}, seen in the photo`
 clearTimeout(arrive.t);arrive.t=setTimeout(()=>{preload(kids());if(!look.open&&S.view!=='estate')look.warm()},250);return round}
const kids=()=>{if(calm)return [];const p=photo(S),b=before(S),l=[...WALK.values()].filter(w=>w.from===p&&!w.back&&S.view!=='floor').slice(0,6).map(file),e=b&&leg(p,photo(b));return e?[...l,file(e)]:l}
$('#skip').onclick=async()=>{const id=++trip;await show(photo(S),false);if(id!==trip)return;curtain();zoom(null);aim(photo(S),false);arrive()}

// ---------- things to click on the photo
const d=p=>'M'+p.map(q=>q.join(' ')).join('L')+'Z'
function marks(){let l=[],cls='';pins.innerHTML=''
 if(S.view==='estate')l=[...Object.entries(SHAPES.estate).map(([t,p])=>[t,p,'Tower '+t,'33 floors, six homes on each']),...places().filter(k=>PLACES[k].shape).map(k=>[k,PLACES[k].shape,PLACES[k].n,PLACES[k].at])]
 else if(S.view==='tower')l=Object.entries(SHAPES['tower'+S.tower]).map(([f,p])=>[f,p,'Floor '+f])
 else if(S.view==='floor'){l=Object.entries(SHAPES['floor'+S.tower]).map(([n,p])=>[n,p,'Flat '+n,`${FLATS[S.tower+n].facing} facing, ${sft(FLATS[S.tower+n].carpet)}`]);cls='outline'}
 else if(S.view==='flat'){l=rooms(S).map(r=>[SLUG[r.n]||r.n,r.p,r.n,r.d]);}
 hot.setAttribute('class',cls);hot.innerHTML=l.map(([k,p])=>`<path data-k="${k}"${tint(k)} d="${d(p)}"/>`).join('');marks.l=Object.fromEntries(l.map(q=>[q[0],q]))
 if(S.view==='estate')for(const [t,p] of Object.entries(SHAPES.estate)){const c=mid(p),y=Math.min(...p.map(q=>q[1]));pin(c[0],y-34,'Tower '+t+(on?`, ${count(t).open} open`:''),t)}
 if(S.view==='estate')for(const k of places().filter(k=>PLACES[k].shape)){const c=mid(PLACES[k].shape);if(inside(c[0]))pin(c[0],Math.min(...PLACES[k].shape.map(q=>q[1]))-36,PLACES[k].n,k)}
 if(S.view==='place')for(const [k,x,y] of PLACES[S.place].ways||[])if(place(k)&&inside(x))pin(x,y,PLACES[k].n,k,true)
 if(S.view==='floor')for(const [n,p] of Object.entries(SHAPES['floor'+S.tower])){const c=mid(p);pin(c[0],c[1],n,n)}
 if(S.view==='room')for(const [r,x,y] of DOORS[photo(S)]||[])pin(x,y,NAME[r],r,true)
 if(S.view!=='floor')part()}
function part(){ // labels that land on each other, or on the back button, move to the nearest free height
 const H=world.clientHeight,cut=over(photo(S)),low=H-pan.clientHeight-cut,top=pan.getBoundingClientRect().top-cut,up=upright.matches,o=world.getBoundingClientRect(),q=$('#back').getBoundingClientRect(),gap=8,free=[],w=$('#full').getBoundingClientRect()
 const box=(b,y)=>{const x=parseFloat(b.style.left),w=b.offsetWidth/2,h=b.offsetHeight/2;return [x-w,y-h,x+w,y+h]},hit=(a,b)=>a[0]<b[2]+gap&&b[0]<a[2]+gap&&a[1]<b[3]+gap&&b[1]<a[3]+gap
 if(!up)for(const e of [q,w])free.push([e.left-o.left,e.top-top,e.right-o.left,e.bottom-top])
 for(const b of [...pins.children].sort((a,b)=>a.offsetTop-b.offsetTop)){const h=b.offsetHeight/2+10,y=clamp(parseFloat(b.style.top)/100*H,cut+h,H-low-h);let to=y
  for(let i=0;i<=H;i+=4){const c=[y+i,y-i].find(v=>v>=cut+h&&v<=H-low-h&&!free.some(f=>hit(box(b,v),f)));if(c!==undefined){to=c;break}}
  b.style.top=to+'px';free.push(box(b,to))}}
const inside=x=>upright.matches||Math.abs(x/1000-.5)*world.clientWidth<pan.clientWidth/2 // is this part of the photo in the frame?
function pin(x,y,label,k,arrow){const b=document.createElement('button');b.type='button';b.className='pin';b.dataset.k=k;b.style.left=x/10+'%';b.style.top=y/10+'%';b.innerHTML=(arrow?ARROW:'')+`<span>${label}</span>`;if(!arrow){b.tabIndex=-1;b.setAttribute('aria-hidden','true');b.style.paddingLeft='14px'}pins.append(b)
 const W=world.clientWidth,cut=upright.matches?0:Math.max(0,(W-pan.clientWidth)/2),h=b.offsetWidth/2+14;b.style.left=clamp(x/1000*W,cut+h,W-cut-h)+'px'}
// ---------- rooms you can turn around in.  The flat photo stays underneath, so any failure just leaves the photo
const look=makeLook($('#look'),$('#ways'),{calm}),round=p=>S.view==='room'&&PANOS[p]&&M.panos?.includes(p+'-sunset')
const panoOf=p=>`media/pano/${p}-${M.panos.includes(`${p}-${time}`)?time:'sunset'}${small()||upright.matches?'-s':''}.avif`,around=p=>{$('#look').className=M.panos.includes(`${p}-${time}`)?'':'grade-'+time;return panoOf(p)}
let seen=false
async function turn(view){const p=photo(S);if(!round(p)||look.open)return;const id=trip,mine=new Set(rooms(S).map(r=>SLUG[r.n]))
 const doors=PANOS[p].ways.filter(w=>mine.has(w[0])).map(([r,x,y])=>{const b=document.createElement('button');b.type='button';b.className='pin';b.dataset.k=r;b.innerHTML=ARROW+`<span>${NAME[r]}</span>`;return [x,y,b]})
 const ok=await look.show(around(p),{start:view?view[0]:PANOS[p].start,tilt:view?view[1]:PANOS[p].tilt,zoom:view?lens():66,ways:doors,name:NAME[S.room],first(){seen=true;$('#hint').hidden=true}});if(id!==trip){look.close();return}if(ok){look.of=p;$('#hint').hidden=seen;if(view&&lens()<65)look.glide([...view,66],900)}}
function leave(){look.close();$('#hint').hidden=true}
$('#look').addEventListener('lost',()=>{$('#hint').hidden=true})
$('#ways').addEventListener('focusin',e=>light(e.target.dataset.k))

const next2=k=>place(k)&&/^(estate|place)$/.test(S.view)?{...S,view:'place',place:k}:S.view==='place'?null:S.view==='estate'?{...S,view:'tower',tower:k}:S.view==='tower'?{...S,view:'floor',floor:+k}:S.view==='floor'?{...S,view:'flat',flat:+k}:NAME[k]?{...S,view:'room',room:k}:null
function pick(k,key){ // one meaning for photo, pins and panel
 const t=next2(k);if(t&&hash(t)!==hash(S))go(t,{key})}
// the films a click on this button would need
function ahead(k,n){const t=n?{...S,view:'flat',flat:+n,room:null}:S.view==='room'?NAME[k]&&{...S,room:k}:next2(k);if(!t||t.view!=='place'&&!SHAPES.rooms[t.tower+t.flat])return;const a=photo(S),b=photo(t),l=a!==b&&legs(a,b,t);if(l)for(const w of [...l].reverse())soon(file(w))}
function light(k){for(const e of $$('#hot path,.pin,#menu [data-k]'))e.classList.toggle('on',k!=null&&e.dataset.k===String(k))}
const untag=()=>{tag.classList.remove('on');light(null)}
stage.addEventListener('pointermove',e=>{const k=e.target.closest?.('[data-k]')?.dataset.k;if(!k||e.pointerType==='touch'||stage.classList.contains('moving')){if(tag.classList.contains('on'))untag();return}
 light(k);const q=marks.l?.[k];if(!q||S.view==='room'||S.view==='place'){tag.classList.remove('on');return}
 tag.innerHTML=q[2]+(q[3]?`<small>${q[3]}</small>`:'')+(says(k)?`<small>${says(k)}</small>`:'');const r=stage.getBoundingClientRect(),w=tag.offsetWidth,x=clamp(e.clientX-r.left+18,8,r.width-w-8),y=clamp(e.clientY-r.top+20,8,r.height-tag.offsetHeight-8);tag.style.transform=`translate(${x}px,${y}px)`;tag.classList.add('on')
 if(k!==light.k){light.k=k;const c=S.view==='estate'?`estate-tower${k}`:S.view==='floor'?`floor${S.tower}-flat${S.tower}${k}`:null;if(c&&M.clips[c]&&!calm)soon(file({f:c,l:M.clips[c].lights}))}})
stage.addEventListener('pointerleave',untag)
stage.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(!k)return
 pick(k,e.detail===0)})

// ---------- which flats are open to book
const WORD={open:'Open to book',booked:'Booked',taken:'Taken'},SAME={open:'open',available:'open',booked:'booked',reserved:'booked',taken:'taken',sold:'taken'}
const list=AVAILABILITY
let units=new Map,on=false;const hidden=new Set
const of=(t,f,n)=>units.get(`${t}-${f}-${n}`)
function count(t,f){const c={open:0,booked:0,taken:0};for(const [k,v] of units){const [a,b]=k.split('-');if((!t||a===t)&&(!f||+b===+f))c[v]++}return c}
// a floor or a tower takes the colour of the best thing in it
function state(k,view=S.view){if(!on)return null;if(view==='floor')return of(S.tower,S.floor,k);if(view!=='tower')return null;const c=count(S.tower,k);return ['open','booked','taken'].find(s=>c[s]&&!hidden.has(s))}
const tint=(k,view)=>{const s=state(k,view);return s&&!hidden.has(s)?` data-s="${s}"`:''}
function says(k,view=S.view){if(!on)return '';if(view==='floor')return WORD[of(S.tower,S.floor,k)]||'';const c=view==='tower'?count(S.tower,k):view==='estate'&&/^[AB]$/.test(k)?count(k):null;return c?`${c.open} of ${c.open+c.booked+c.taken} open to book`:''}
function legend(){const box=$('#key'),v=S.view;box.hidden=!on||v==='place'||v==='room';if(box.hidden)return
 const c=v==='estate'?count():v==='tower'?count(S.tower):v==='floor'?count(S.tower,S.floor):null,one=v==='flat'&&of(S.tower,S.floor,S.flat)
 box.innerHTML=(c?Object.keys(WORD).map(s=>`<button type="button" data-s="${s}" aria-pressed="${!hidden.has(s)}"><i></i><span>${WORD[s].replace(' to book','<u> to book</u>')}</span> <b>${c[s]}</b></button>`).join(''):one?`<p data-s="${one}"><i></i>${WORD[one]}</p>`:'<p>Please ask us about this flat</p>')+(SAMPLE?'<em>Sample data, not real bookings</em>':'')}
const recolour=()=>{panel();if(!stage.classList.contains('moving'))marks()}
$('#key').addEventListener('click',e=>{const s=e.target.closest('button')?.dataset.s;if(!s)return;hidden.has(s)?hidden.delete(s):hidden.add(s);recolour();$(`#key [data-s="${s}"]`).focus({preventScroll:true})})
$('#avail').onclick=()=>{on=!on;$('#avail').setAttribute('aria-checked',on);recolour()}
async function units_(){try{const r=await fetch(list,{cache:'no-store'});if(!r.ok)throw 0;const [h,...l]=(await r.text()).replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(x=>x.split(',').map(y=>y.replace(/"/g,'').trim())),at=['tower','floor','flat','status'].map(n=>h.findIndex(x=>x.toLowerCase()===n));if(at.includes(-1))throw 0
  const m=new Map;for(const x of l){const [t,f,n,s]=at.map(i=>x[i]||''),v=SAME[s.toLowerCase()];if(v&&/^[AB]$/i.test(t)&&+f>=1&&+f<=33&&+n>=1&&+n<=6)m.set(`${t.toUpperCase()}-${+f}-${+n}`,v)}
  if(!m.size)throw 0;const same=m.size===units.size&&[...m].every(([k,v])=>units.get(k)===v);units=m;$('#avail').hidden=false;if(on&&!same)recolour()}catch{}}
if(list){units_();setInterval(()=>{if(!document.hidden)units_()},180000)}

// ---------- full screen: the panel slides away and the photo takes its place
function full(v,key){const b=document.body,w=$('#full');clearTimeout(full.t);full.on=v;w.setAttribute('aria-expanded',!v);w.querySelector('span').textContent=v?'Show menu':'Full screen'
 const fit=()=>{size();if(!stage.classList.contains('moving'))marks();dispatchEvent(new Event('resize'))}
 if(v){b.classList.add('wide');b.offsetWidth;b.classList.add('away');fit()}
 else{b.classList.remove('away');full.t=setTimeout(()=>{b.classList.remove('wide');fit()},calm?0:300)}}
$('#full').onclick=()=>full(!full.on)

// ---------- panel
const row=(k,a,b,cur)=>`<li><button type="button" data-k="${k}"${cur?' aria-current="true"':''}>${a}<span>${b}</span></button></li>`
const stepper=()=>`<div><h2>Floor</h2><div class="step"><button type="button" data-step="-1" aria-label="One floor down"${S.floor<2?' disabled':''}>−</button><output>${S.floor} of 33</output><button type="button" data-step="1" aria-label="One floor up"${S.floor>32?' disabled':''}>+</button></div></div>`
const flats=()=>`<div><h2>Flat</h2><div class="grid three">${[1,2,3,4,5,6].map(n=>`<button type="button" class="key" data-flat="${n}" aria-label="Flat ${n}${on&&of(S.tower,S.floor,n)?', '+WORD[of(S.tower,S.floor,n)]:''}"${tint(n,'floor')}${S.view!=='floor'&&n===S.flat?' aria-current="true"':''}><span>${n}</span></button>`).join('')}</div></div>`
const gardens=()=>places().length?`<div><h2>Club house and gardens</h2><ul class="rows">${places().map(k=>row(k,PLACES[k].n,PLACES[k].at,S.view==='place'&&k===S.place)).join('')}</ul></div>`:''
function panel(){
 legend()
 const F=FLATS[S.tower+S.flat],crumb=[];for(let s=S;s;s=up(s))crumb.unshift(s);const label=s=>({estate:'Estate',place:PLACES[s.place]?.n,tower:'Tower '+s.tower,floor:'Floor '+s.floor,flat:'Flat '+s.flat,room:NAME[s.room]})[s.view]
 $('#path').innerHTML=crumb.map((s,i)=>i<crumb.length-1?`<button type="button" data-up="${hash(s)}">${label(s)}</button><span aria-hidden="true">/</span>`:`<b aria-current="page">${label(s)}</b>`).join('')
 $('#name').textContent=S.view==='estate'?'Explore Palma':label(S);const b=before(S);$('#back').hidden=!b;if(b)$('#back span').textContent=label(b)
 let t='',f='',m=''
 if(S.view==='estate'){t='Choose a tower to see its homes, or look around the club house and gardens. Each tower has 33 floors with six homes on every floor.';m=`<div class="grid two">${['A','B'].map(k=>`<button type="button" class="key" data-k="${k}"><span>Tower ${k}</span></button>`).join('')}</div>`+gardens()}
 if(S.view==='place'){const q=PLACES[S.place];t=q.t;f=(q.f||[]).map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('');m=(q.plan?'<p class="note">Our impression, drawn from the master plan. The brochure has no picture of this place.</p>':'')+(q.l?`<div><h2>Inside</h2><ul class="inside">${q.l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'')+gardens()}
 if(S.view==='tower'){t=S.tower==='A'?'Larger homes with a study or a long living room, from 1,443 to 1,568 sft of carpet area.':'Compact three-bedroom homes with about 1,166 sft of carpet area.';m=`<div><h2>Choose a floor</h2><div class="grid floors">${Array.from({length:33},(_,i)=>`<button type="button" class="key" data-k="${33-i}" aria-label="Floor ${33-i}${on?`, ${says(33-i,'tower')}`:''}"${tint(33-i,'tower')}>${33-i}</button>`).join('')}</div></div>`}
 if(S.view==='floor'){t='The storeys above are lifted away so you can see all six homes.';m=stepper()+flats()+`<p class="note">Every floor has the same layout. The picture shows the view from floor 12.</p>`}
 if(S.view==='flat'){t=S.tower==='B'?'Three bedrooms around an open living and dining room. Choose a room to step inside.':S.flat>3?'Three bedrooms and a study. Choose a room to step inside.':'Three bedrooms, a drawing room and a long living room. Choose a room to step inside.'
  f=[...(on&&of(S.tower,S.floor,S.flat)?[[SAMPLE?'Availability (sample)':'Availability',WORD[of(S.tower,S.floor,S.flat)]]]:[]),['Facing',F.facing],['RERA carpet area',sft(F.carpet)],['Balconies',sft(F.balcony)],['Saleable area',sft(F.saleable)]].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')
  m='<button type="button" class="btn" data-plan>View the floor plan</button>'+`<div><h2>Step inside</h2><ul class="rows">${rooms(S).filter(r=>SLUG[r.n]).map(r=>row(SLUG[r.n],r.n,r.d)).join('')}</ul></div>`+(home(S).own?'':'<p class="note">Homes with the same layout share these room pictures, so the view outside may differ.</p>')+flats()+stepper()}
 if(S.view==='room'){const r=rooms(S).find(r=>SLUG[r.n]===S.room);t=INTRO[photo(S)]||INTRO[home(S).set][S.room];f=`<div><span>Size</span><b>${r.d}</b></div>`;m=`<div><h2>Go to</h2><ul class="rows">${rooms(S).filter(r=>SLUG[r.n]).map(r=>row(SLUG[r.n],r.n,r.d,SLUG[r.n]===S.room)).join('')}</ul></div><button type="button" class="btn line" data-plan>View the floor plan</button>`}
 $('#text').textContent=t;$('#facts').innerHTML=f;$('#menu').innerHTML=m;$('#body').scrollTop=0;document.title=(S.view==='estate'?'':crumb.slice(1).map(label).join(', ')+' | ')+'Myscape Palma'}
$('#menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const key=e.detail===0
 if('plan' in b.dataset)return plan();if(b.dataset.step){S={...S,floor:clamp(S.floor+ +b.dataset.step,1,33)};history.replaceState(null,'',hash(S));const o=b.dataset.step;panel();if(on)marks();($(`[data-step="${o}"]:not(:disabled)`)||$('[data-step]:not(:disabled)')).focus({preventScroll:true});return}
 if(b.dataset.flat){if(S.view==='floor'||+b.dataset.flat!==S.flat)go({...S,view:'flat',flat:+b.dataset.flat,room:null},{key});return}
 const k=b.dataset.k;if(S.view==='room'){if(k!==S.room)go({...S,room:k},{key})}else pick(k,key)})
for(const ev of ['pointerover','focusin'])$('#menu').addEventListener(ev,e=>{const b=e.target.closest('button');light(b?.dataset.k??b?.dataset.flat??null);if(b&&!calm&&!stage.classList.contains('moving')){clearTimeout(ahead.t);const at=hash(S);ahead.t=setTimeout(()=>{if(b.isConnected&&hash(S)===at&&!stage.classList.contains('moving'))ahead(b.dataset.k,b.dataset.flat)},90)}})
$('#menu').addEventListener('pointerleave',()=>light(null))
pins.addEventListener('focusin',e=>light(e.target.dataset.k))
$('#path').addEventListener('click',e=>{const h=e.target.closest('[data-up]')?.dataset.up;if(h)go(parse(h),{key:e.detail===0})})
$('#back').onclick=e=>go(before(S),{key:e.detail===0})
$('.brand').onclick=e=>{e.preventDefault();if(S.view!=='estate')go({...S,view:'estate',room:null})}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#plan').open&&before(S))go(before(S))})
addEventListener('popstate',()=>go(parse(location.hash),{push:false}))
function plan(){const F=FLATS[S.tower+S.flat];$('#plan-name').textContent=`Tower ${S.tower}, Flat ${S.flat}`;$('#drawing').src=`img/plan-${F.plan}.webp`;$('#drawing').alt=`Floor plan of Tower ${S.tower}, Flat ${S.flat}. Room numbers match the list.`;$('#sizes').innerHTML=F.rooms.map(([a,b],i)=>`<li><i>${String(i+1).padStart(2,'0')}</i><span>${a}</span><span>${b}</span></li>`).join('');$('#plan').showModal()}
$('#plan').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()})

// ---------- time of day
$('#light').insertAdjacentHTML('beforeend',['day','sunset','night'].map(t=>`<label><input type="radio" name="light" value="${t}"${t===time?' checked':''}><span>${t[0].toUpperCase()+t.slice(1)}</span></label>`).join(''))
$('#light').addEventListener('change',e=>{time=e.target.value;if(stage.classList.contains('moving'))return;preload(kids());show(photo(S));if(look.open)look.relight(around(photo(S)));else turn()})

let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{size();if(!stage.classList.contains('moving'))arrive()},80)})
S=parse(location.hash);panel();size();await show(photo(S),false);aim(photo(S),false);arrive();document.body.dataset.ready=1;window.__s=()=>({...S,time,trip,look:look.open&&look.at})
