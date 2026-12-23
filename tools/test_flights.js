// in the open website: (await import('/tools/test_flights.js')).run(lights, from, to) -> window.__flog, window.__fdone
// every flight, glide and balcony walk, both ways, in each light: right film for the light, no tint, plays to the end
const w=ms=>new Promise(r=>setTimeout(r,ms)),$=q=>document.querySelector(q)
// films are played from memory: remember which file each one came from
const B=new Map,U=new Map;if(!window.__spy){window.__spy=1;const f0=window.fetch,c0=URL.createObjectURL;window.fetch=async(...a)=>{const r=await f0(...a),b0=r.blob.bind(r);r.blob=async()=>{const b=await b0();B.set(b,String(a[0]));return b};return r};URL.createObjectURL=b=>{const u=c0.call(URL,b);U.set(u,B.get(b)||'');return u}}
export const TRIPS=[['estate','A','estate-towerA'],['A','A-12','towerA-floorA'],['estate','B','estate-towerB'],['B','B-12','towerB-floorB'],['estate','club','estate-club'],['club','pool','club-pool'],['estate','entry','estate-entry'],['club','pickleball','club-pickleball'],...['water','pods','loop','garden','kids'].map(k=>['entry',k,'entry-'+k]),
 ...['A','B'].flatMap(t=>[1,2,3,4,5,6].map(n=>[`${t}-12`,`${t}-12-${n}`,`floor${t}-flat${t}${n}`])),
 ['A-12-4-study','A-12-4-sitout','study-sitout'],['A-12-1-dining','A-12-1-balcony','aw-dining-aw-balcony'],['B-12-1-dining','B-12-1-balcony','bs-dining-bs-balcony'],['B-12-4-dining','B-12-4-balcony','bn-dining-bn-balcony']]
async function move(h){let hid=document.hidden;const t=performance.now();location.hash=h;let s=null,at=0,d=0,gap=0,last=-1,q=0,cls='';await w(200)
 while(performance.now()-t<22000){await w(50);hid||=document.hidden;const x=$('#world video.on');if(x){s=x.currentSrc;cls=x.className;at=Math.max(at,x.currentTime);d=x.duration;const n=performance.now();if(x.currentTime!==last){last=x.currentTime;q=n}else if(q&&!x.ended)gap=Math.max(gap,n-q)}
  if(!$('#stage').classList.contains('moving')&&performance.now()-t>900)break}
 return {f:s&&((U.get(s)||s).split('/').pop()),full:d&&at>d-.2,gap:Math.round(gap),tint:/grade/.test(cls),ms:Math.round(performance.now()-t),hid}}
export async function run(lights=['sunset','day','night'],from=0,to=99){const log=window.__flog=[];window.__fdone=0
 for(const l of lights){if(window.__s().time!==l)$(`#light input[value=${l}]`).click();await w(400)
  for(const [a,b,n] of TRIPS.slice(from,to)){location.hash=a;await w(300);for(let k=0;k<200&&$('#stage').classList.contains('moving');k++)await w(60);await w(500)
   for(const [h,r] of [[b,''],[a,'.r']]){const m=await move(h),want=n+r+(l==='sunset'?'':'-'+l),bad=[];if(!m.f)bad.push('no film');else if(m.f.replace('-s.mp4','').replace('.mp4','')!==want)bad.push('film '+m.f);if(!m.full)bad.push('not to the end');if(m.tint)bad.push('tinted');if(m.gap>500)bad.push('stalled '+m.gap);log.push([l,want,m.ms,(m.hid?'TAB HIDDEN ':'')+(bad.join(', ')||'ok')]);await w(450)}}}
 window.__fdone=1;return log}
