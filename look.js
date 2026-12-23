// Stand in the middle of a room and turn around: one 360 degree picture, drawn on a small WebGL canvas.
const VS='#version 300 es\nin vec2 p;out vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}'
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D a,b;uniform float mixb;uniform vec2 t;uniform vec2 y,x;
void main(){vec3 d=normalize(vec3(q*t,1.));d=vec3(d.x,d.y*x.x+d.z*x.y,d.z*x.x-d.y*x.y);d=vec3(d.x*y.x+d.z*y.y,d.y,d.z*y.x-d.x*y.y);
vec2 u=vec2(atan(d.x,d.z)/6.2831853+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159265);o=mix(texture(a,u),texture(b,u),mixb);}`
const RAD=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export function makeLook(canvas,ways,{calm}){
 let gl,U,prog,tex=[],cur=0,mixb=0,fading=0,yaw=0,pitch=0,fov=66,vy=0,vp=0,doors=[],raf=0,open=false,moved=false,job=0,keys=new Set,last=0,onfirst=null,ease=null
 function start(){gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)return false
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return false
  gl.useProgram(prog);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0)
  U=Object.fromEntries(['a','b','mixb','t','y','x'].map(n=>[n,gl.getUniformLocation(prog,n)]))
  tex=[0,1].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t})
  gl.uniform1i(U.a,0);gl.uniform1i(U.b,1);return true}
 let ready=null;const ok=()=>ready??(ready=start())
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;api.close();canvas.dispatchEvent(new Event('lost'))});canvas.addEventListener('webglcontextrestored',()=>{ready=null})
 // pictures are fetched and unpacked away from the main thread, so nothing freezes; one can be made ready before it is needed
 const early=new Map,get=async src=>{const r=await fetch(src);if(!r.ok)throw Error(r.status);return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})}
 const load=src=>{const p=early.get(src)||get(src);early.delete(src);return p}
 const clear=()=>{for(const p of early.values())p.then(b=>b.close()).catch(()=>{});early.clear()}
 function put(n,img){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);img.close()} // the picture now lives on the canvas: let its unpacked copy go at once
 const drop=n=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
 function size(){const r=Math.min(devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*r),h=Math.round(canvas.clientHeight*r);if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h}}
 function draw(){if(!ready||!canvas.clientHeight)return;size();const tv=Math.tan(fov*RAD/2),th=tv*canvas.width/canvas.height,cy=Math.cos(yaw*RAD),sy=Math.sin(yaw*RAD),cp=Math.cos(pitch*RAD),sp=Math.sin(pitch*RAD)
  gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(U.mixb,mixb);gl.uniform2f(U.t,th,tv);gl.uniform2f(U.y,cy,sy);gl.uniform2f(U.x,cp,sp);gl.drawArrays(gl.TRIANGLES,0,3)
  const W=canvas.clientWidth,H=canvas.clientHeight,on=[]
  for(const d of doors){const l=(d.lon-yaw)*RAD,b=d.lat*RAD,X=Math.cos(b)*Math.sin(l),z0=Math.cos(b)*Math.cos(l),y0=Math.sin(b),Y=y0*cp-z0*sp,Z=z0*cp+y0*sp,x=X/Z/th,y=Y/Z/tv,w=d.el.offsetWidth/2,see=Z>.1&&Math.abs(x)<1.02&&Math.abs(y)<1.02
   d.el.style.visibility=see?'':'hidden';if(see)on.push({d,w,h:d.el.offsetHeight,x:clamp((x+1)/2*W,w+10,W-w-10),y:(1-y)/2*H,o:(1-y)/2*H})}
  // labels that come close slide apart, up and down, before they touch
  for(let n=0;n<6;n++)for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const p=on[i],q=on[j],k=clamp((p.w+q.w+34-Math.abs(p.x-q.x))/30,0,1),need=(p.h+q.h)/2+6,s=p.o<q.o||(p.o===q.o&&i<j)?1:-1,gap=(q.y-p.y)*s;if(k&&gap<need){const m=(need-gap)*k/2;p.y-=m*s;q.y+=m*s}}
  for(const e of on)e.d.el.style.transform=`translate(-50%,-50%) translate(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px)`}
 function tick(t){raf=0;if(!open)return;const dt=clamp(t-last,4,50)/16;last=t;let busy=false
  if(keys.size){const s=1.5*dt*fov/66;if(keys.has('ArrowLeft'))yaw-=s;if(keys.has('ArrowRight'))yaw+=s;if(keys.has('ArrowUp'))pitch+=s;if(keys.has('ArrowDown'))pitch-=s;if(keys.has('+'))fov-=dt;if(keys.has('-'))fov+=dt;busy=true}
  if(!held&&(Math.abs(vy)>.01||Math.abs(vp)>.01)){yaw+=vy*dt;pitch+=vp*dt;const k=Math.pow(.93,dt);vy*=k;vp*=k;busy=true}
  if(ease){const u=clamp((t-ease.t)/ease.ms,0,1),e=u*u*(3-2*u);[yaw,pitch,fov]=ease.a.map((v,i)=>v+(ease.b[i]-v)*e);if(u<1)busy=true;else{const f=ease.done;ease=null;f()}}
  if(fading){mixb+=fading*dt*.05;if(fading>0?mixb>=1:mixb<=0){mixb=clamp(mixb,0,1);fading=0}else busy=true}
  pitch=clamp(pitch,-80,80);fov=clamp(fov,32,84);yaw=((yaw+180)%360+360)%360-180;draw();if(busy)wake()}
 const wake=()=>{if(!raf&&open)raf=requestAnimationFrame(tick)}
 // ---- drag, pinch, wheel, keys
 const stage=canvas.parentElement,pts=new Map;let held=false,lx=0,ly=0,lt=0,gap=0,far=0
 const still=()=>{if(ease){const f=ease.done;ease=null;f()}}
 const used=()=>{still();moved=true;onfirst?.();onfirst=null}
 stage.addEventListener('pointerdown',e=>{far=0;if(!open||e.button>0||!e.target.closest('#look,#ways'))return;pts.set(e.pointerId,[e.clientX,e.clientY]);held=true;vy=vp=0;far=0;[lx,ly]=[e.clientX,e.clientY];lt=e.timeStamp;gap=0})
 addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY])
  if(pts.size===2){const [a,b]=[...pts.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)fov*=gap/g;gap=g;far=99;used();wake();return}
  const dx=e.clientX-lx,dy=e.clientY-ly;far+=Math.hypot(dx,dy);if(far<5)return;if(!stage.classList.contains('turning')){stage.classList.add('turning');try{canvas.setPointerCapture(e.pointerId)}catch{}}
  const k=fov/canvas.clientHeight*1.1,dt=Math.max(4,e.timeStamp-lt);yaw-=dx*k;pitch+=dy*k;vy=.6*vy+.4*(-dx*k*16/dt);vp=.6*vp+.4*(dy*k*16/dt);[lx,ly]=[e.clientX,e.clientY];lt=e.timeStamp;used();wake()})
 const up=e=>{if(!pts.delete(e.pointerId))return;gap=0;if(pts.size){[lx,ly]=[...pts.values()][0];return}held=false;stage.classList.remove('turning');if(calm||e.timeStamp-lt>80)vy=vp=0;vy=clamp(vy,-5,5);vp=clamp(vp,-3,3);wake()}
 addEventListener('pointerup',up);addEventListener('pointercancel',up)
 stage.addEventListener('click',e=>{if(open&&far>=5&&e.detail){e.stopPropagation();e.preventDefault()}far=0},true)
 canvas.addEventListener('wheel',e=>{e.preventDefault();fov+=clamp(e.deltaY*(e.deltaMode?16:1),-120,120)*.06;wake()},{passive:false})
 const key=e=>e.key==='='?'+':e.key==='_'?'-':e.key,TURN=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-']
 canvas.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=key(e);if(TURN.includes(k)){e.preventDefault();keys.add(k);vy=vp=0;used();wake()}else if(k==='Home'){e.preventDefault();yaw=api.home;pitch=-4;fov=66;wake()}})
 addEventListener('keyup',e=>keys.delete(key(e)));canvas.addEventListener('blur',()=>keys.clear())
 new ResizeObserver(wake).observe(canvas)
 // a doorway reached with Tab turns the view towards it
 ways.addEventListener('focusin',e=>{const d=doors.find(d=>d.el===e.target);if(d&&e.target.matches(':focus-visible')){ways.scrollTo?.(0,0);yaw=d.lon;pitch=clamp(d.lat,-20,20);vy=vp=0;wake()}})
 const api={home:0,get open(){return open},get at(){return {yaw,pitch,fov,mixb,held}},
  async show(src,{start,tilt=-4,zoom=66,ways:list,name,first}){const id=++job;if(!ok())return false;let img;try{img=await load(src)}catch{return false}if(id!==job||!ready){img.close();return false}
   drop(1);put(0,img);cur=0;mixb=0;fading=0;still();yaw=api.home=start;pitch=tilt;fov=zoom;vy=vp=0;onfirst=first;ways.innerHTML='';doors=list.map(([lon,lat,el])=>{ways.append(el);return {lon,lat,el}})
   canvas.setAttribute('aria-label',`${name}, all around. Drag, or use the arrow keys, to turn.`);open=true;draw();stage.classList.add('looking');last=performance.now();wake();return true},
  glide(b,ms){still();if(!open)return Promise.resolve();vy=vp=0;b=[yaw+(((b[0]-yaw)%360+540)%360-180),b[1],b[2]];return new Promise(done=>{ease={a:[yaw,pitch,fov],b,ms,t:performance.now(),done};last=performance.now();wake()})},
  quiet(){ways.innerHTML='';doors=[]},
  warm(){ok()}, // start the viewer while nothing moves
  prepare(src){if(early.has(src)||!ok())return;clear();const p=get(src);p.catch(()=>early.delete(src));early.set(src,p)},
  async relight(src){const id=++job;let img;try{img=await load(src)}catch{return false}if(id!==job||!open||!ready){img.close();return false}const n=mixb>.5?0:1;mixb=n?0:1;put(n,img);if(calm){mixb=n;draw()}else{fading=n?1:-1;last=performance.now();wake()}return true},
  close(){job++;still();if(!open)return;open=false;held=false;pts.clear();keys.clear();stage.classList.remove('looking','turning');ways.innerHTML='';doors=[]}}
 return api}
