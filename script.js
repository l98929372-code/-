"use strict";
/* ===== 6. Assembly ===== */
const tepals=[petalTex(),petalTex(),petalTex(),petalTex()].map(t=>[mat(t,0xe4d4e0,.46),mat(t,0xb07f9c,.36)]);
const filamentM=mat(greenTex("#b9d63e",["#e6f27a","#7fae2c"],"#a8c636"));
const antherM=mat(greenTex("#b85a12",["#e58a1e","#6b2604","#f2a535"],"#6e2b06"));
const stigmaM=mat(greenTex("#67b84a",["#a4e07a","#3d7d2a"],"#559c3c"));
const stemM=mat(greenTex("#1d6b26",["#3c9a3a","#0d3d16"],"#2b8431"),0xffffff,.5);
const budT=greenTex("#8fb32c",["#d3e55c","#4f7d1c","#b8d040"],"#5d8a22"),budM=mat(budT);
const wiltM=mat(wiltTex(),0xd8c4cc,.45);

function bloom(f,n,tepals,hairs){
 const [cx,cy]=f.c,[fm,am,sm]=f.mats||[filamentM,antherM,stigmaM],lean=(x,y)=>f.tilt?f.tilt[0]*(x-cx)+f.tilt[1]*(y-cy):0;
 f.petals.forEach(([x,y,w,z],i)=>{
  const inner=i%2==0, m=tepals[(n+i)%4]; // alternating whorls: 3 broad inner, 3 outer
  blade({base:[cx,cy,f.z-28+(inner?5:-4)],tip:[x,y,f.z+z+(inner?6:-6)+lean(x,y)],width:w*(inner?1.04:.96),
   arch:inner?58:46,curl:88,fold:.48,thick:inner?3.4:2.8,sway:(inner?1:-1)*rnd(10,30),mat:m[0],back:m[1],fuzz:hairs,dim:f.dim});
 });
 const C=P(cx,cy,f.z-12);
 const filament=(x,y,z,r)=>{const E=P(x,y,f.z+z+lean(x,y)),
   M1=C.clone().lerp(E,.35),M2=C.clone().lerp(E,.72);M1.z+=34;M2.z+=24;M2.y-=7;
   tube([C,M1,M2,E],t=>r*(1.5-.8*t),fm);return {E,M2}};
 f.anthers.forEach(([x,y,z])=>{const {E,M2}=filament(x,y,z,3.6);
  const d=E.clone().sub(M2).normalize(),s=new THREE.Vector3(-d.y,d.x,rnd(-.3,.3)).normalize().multiplyScalar(23);
  body(E.clone().sub(s),E.clone().add(s),10.5,am,.22,2);});
 const [sx,sy,sz]=f.stigma,{E,M2}=filament(sx,sy,sz,4.8);
 const d=E.clone().sub(M2).normalize();
 body(E.clone().addScaledVector(d,-6),E.clone().addScaledVector(d,13),11,sm,.18);
 body(P(cx,cy,f.z-34),P(cx,cy,f.z-4),13,fm,.12);
}
/* ===== Radial bouquet: whole flower heads are built facing +z, then rigidly turned outward ===== */
const CORE=new THREE.Vector3(0,80,0),R=320,TIE=-260,SIZE=.63;
const HAIRS=matchMedia("(pointer: coarse)").matches?120:180;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),RAD=Math.PI/180;
const dirOf=(az,el)=>V3(Math.cos(el*RAD)*Math.sin(az*RAD),Math.sin(el*RAD),Math.cos(el*RAD)*Math.cos(az*RAD));
/* run a builder around template pixel (px,py), then apply one rigid transform to all it made */
function rigid(px,py,pos,q,size,build){
 const n=scene.children.length,h=hairPos.length,g=glowPos.length;MID[0]=px;MID[1]=py;build();
 const m=new THREE.Matrix4().compose(pos,q,V3(size,size,size)),v=V3();
 for(let i=n;i<scene.children.length;i++)scene.children[i].geometry.applyMatrix4(m);
 for(const [a,from] of[[hairPos,h],[glowPos,g]])for(let i=from;i<a.length;i+=3){v.set(a[i],a[i+1],a[i+2]).applyMatrix4(m);a[i]=v.x;a[i+1]=v.y;a[i+2]=v.z}
}
const Q=(from,to)=>new THREE.Quaternion().setFromUnitVectors(from.clone().normalize(),to);
/* every stem passes through the tie; lower ends fan out on the opposite side (spiral hand-tie) */
function stem(end,dir,az,phase){SW={phase};const a=az*RAD;
 tube([V3(-52*Math.sin(a+.6),TIE-175,-52*Math.cos(a+.6)),V3(16*Math.sin(a),TIE,16*Math.cos(a)),
  V3(dir.x*85,(TIE+end.y)/2,dir.z*85),end.clone().addScaledVector(dir,-75),end],t=>7-2*t,stemM,80,t=>Math.pow(Math.max(0,t-.3)/.7,1.6))}
// open heads: ring of 6 low, ring of 4 high, 1 on top; bud and fading bloom sit in gaps  [azimuth, elevation]
const SLOTS=[...[0,1,2,3,4,5].map(i=>[i*60,i%2?5:14]),...[0,1,2,3].map(i=>[32+i*90,i%2?47:52]),[0,87],[345,36],[150,-12]];
const BUD_SLOT=11,WILT_SLOT=12;let head=0;
SLOTS.forEach(([az,el],i)=>{
 const dir=dirOf(az,el),pos=CORE.clone().addScaledVector(dir,R),phase=i*1.7;SW={phase};
 if(i===WILT_SLOT){ // fading bloom hangs naturally, turned outward
  rigid(...WILT.c,pos,new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),az*RAD),.8,()=>
   WILT.petals.forEach(([x,y,w,z],k)=>blade({base:[...WILT.c,0],tip:[x,y,z],width:w,arch:k%2?34:20,curl:8,fold:.7,thick:2.6,sway:(k-2)*7,mat:wiltM,fuzz:200})));
 }else if(i===BUD_SLOT){
  rigid(466,200,pos.clone().addScaledVector(dir,-55),Q(V3(70,185,15),dir),.85,()=>{
   body(P(462,204,0),P(533,18,15),39,budM,.14,3);body(P(461,212,0),P(470,180,2),14,stemM)});
 }else{
  const k=head%3,f=BLOOMS[k],q=Q(V3(0,0,1),dir).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0,0,1),head*1.9));head++;
  rigid(...f.c,pos,q,SIZE,()=>bloom({...f,z:0},k,tepals,HAIRS));
 }
 stem(pos.clone().addScaledVector(dir,-18),dir,az,phase);
});
/* Leaves: a collar under the flowers, and leaves filling the gaps between heads (each on its own stalk) */
const leafM=mat(greenTex("#155a22",["#2f8a34","#0a3312","#3f9c40"],"#3a8c38"),0xffffff,.45);
const leaf=(len,width,st)=>blade({base:[0,0,0],tip:[0,-len,0],width,arch:22,curl:30,fold:.55,thick:1.6,mat:leafM,st});
for(let i=0;i<11;i++){const az=i*360/11+13;SW={phase:i*.9};
 rigid(0,0,V3(0,TIE+20,0),new THREE.Quaternion().setFromEuler(new THREE.Euler((i%2?28:33)*RAD,az*RAD,0,"YXZ")),1,
  ()=>leaf(i%2?470:430,72,u=>.55*u*u));}
[...[0,1,2,3,4,5].map(i=>[i*60+30,29]),...[0,1,2,3].map(i=>[77+i*90,66]),
 ...[0,1,2,3,4,5].map(i=>[i*60+22,8])].forEach(([az,el],i)=>{
 const dir=dirOf(az,el),mid=CORE.clone().addScaledVector(dir,R*.77),q=Q(V3(0,0,1),dir);
 const up=V3(0,1,0).applyQuaternion(q),base=mid.clone().addScaledVector(up,-105);SW={phase:i*1.3};
 rigid(0,0,base,q,1,()=>leaf(225,96,()=>.8));
 tube([V3(0,TIE,0),CORE.clone().addScaledVector(dir,R*.25),base],()=>3.5,stemM,40,t=>.8*t*t);
});
MID[0]=0;MID[1]=0;
buildWrap(TIE);

const soft=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
const buf=(p,aw)=>new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(p,3)).setAttribute("aw",new THREE.Float32BufferAttribute(aw,4));
const fx={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
const hairs=buf(hairPos,hairAw).setAttribute("color",new THREE.Float32BufferAttribute(hairCol,3));
scene.add(new THREE.LineSegments(hairs,alive(new THREE.LineBasicMaterial({vertexColors:true,opacity:.48,...fx}))));
const glowM=alive(new THREE.PointsMaterial({color:0xc9aaf5,map:soft,size:11,sizeAttenuation:false,opacity:.05,...fx}));
scene.add(new THREE.Points(buf(glowPos,glowAw),glowM));

/* ===== 7. Lighting, camera, renderer ===== */
scene.add(new THREE.HemisphereLight(0xffffff,0x35102c,.55));
const key=new THREE.DirectionalLight(0xfff1ee,.6);key.position.set(-.4,.6,1);scene.add(key);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setClearColor(0x030106);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));document.body.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(30,1,10,12000);
let yaw=0,pitch=0,zoom=.93;
function render(){
 const a=innerWidth/innerHeight,h=Math.max(1100,900/a);
 renderer.setSize(innerWidth,innerHeight);camera.aspect=a;
 camera.fov=2*Math.atan(h/2/D)*180/Math.PI;camera.updateProjectionMatrix();
 const d=D*zoom,Y=yaw-U.uM.value.x*.09,X=pitch-U.uM.value.y*.05;
 camera.position.set(d*Math.sin(Y)*Math.cos(X),d*Math.sin(X),d*Math.cos(Y)*Math.cos(X));
 camera.lookAt(0,0,0);
 glowM.size=11*renderer.getPixelRatio()*innerHeight/h/zoom; // keep halo scale-independent
key.position.set(camera.position.x-camera.position.z*.4,camera.position.y+D*.5,camera.position.z+camera.position.x*.4); // light follows the viewer
 renderer.render(scene,camera);
}
// drag / pinch / wheel inspection
const el=renderer.domElement,ptr=new Map();let span=0;
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);ptr.set(e.pointerId,e)};
el.onpointerup=el.onpointercancel=e=>{ptr.delete(e.pointerId);span=0};
el.onpointermove=e=>{const o=ptr.get(e.pointerId);if(!o)return;ptr.set(e.pointerId,e);
 if(ptr.size==1){yaw-=(e.clientX-o.clientX)*.006;pitch=Math.max(-1.3,Math.min(1.3,pitch+(e.clientY-o.clientY)*.006))}
 else{const [p,q]=[...ptr.values()],s=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);
  if(span)zoom=Math.max(.3,Math.min(2,zoom*span/s));span=s}
 };
el.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.3,Math.min(2,zoom*Math.exp(e.deltaY*.001)))},{passive:false});
/* ===== 8. Life: spring-damped cursor / tilt response, music ===== */
const aim=new THREE.Vector2(),vel=new THREE.Vector2(),clamp=v=>Math.max(-1,Math.min(1,v));
addEventListener("pointermove",e=>{if(e.pointerType==="mouse")aim.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)});
let home=null,asked=false,musicStarted=false;
const tilt=e=>{if(e.gamma===null)return;home=home||[e.gamma,e.beta];aim.set(clamp((e.gamma-home[0])/25),clamp((home[1]-e.beta)/25))};
function begin(){
 // Browsers require a user gesture before Web Audio can start.
 if(!musicStarted){musicStarted=true;Music.start();}
 if(asked)return;asked=true;const O=window.DeviceOrientationEvent;if(!O)return;
 if(O.requestPermission)O.requestPermission().then(r=>r==="granted"&&addEventListener("deviceorientation",tilt)).catch(()=>{asked=false});
 else addEventListener("deviceorientation",tilt);
}
// Start the existing ambient music on the first interaction; no visible control is needed.
addEventListener("pointerup",begin);
let last=performance.now(),touched=0;
for(const n of["pointerdown","pointerup","wheel"])addEventListener(n,()=>touched=performance.now(),{passive:true});
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.05,(now-last)/1000);last=now;
 U.uT.value+=dt*calm;
 if(!ptr.size&&now-touched>3000)yaw+=dt*.16*calm; // slow turntable when idle
 const m=U.uM.value; // spring with damping gives inertia
 vel.x+=((aim.x*calm-m.x)*9-vel.x*5)*dt;vel.y+=((aim.y*calm-m.y)*9-vel.y*5)*dt;
 m.addScaledVector(vel,dt);render();
});
