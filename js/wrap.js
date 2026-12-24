"use strict";
/* Kraft paper cone, the same all the way round, tied with a cord. */
function buildWrap(tie){
 SW={phase:.8};
 const paper=canvasTex(512,512,(g,w,h)=>{g.fillStyle="#b89470";g.fillRect(0,0,w,h);
  grain(g,w,h,["#d9bd9a","#8d6b4d","#a9825e"],9000);
  for(let i=0;i<34;i++){g.strokeStyle=i%2?"#e2c8a6":"#86644a";g.globalAlpha=.22;g.lineWidth=rnd(1,3);g.beginPath();
   const x=rnd(0,w);g.moveTo(w/2+(x-w/2)*.3,h);g.lineTo(x,rnd(0,h*.5));g.stroke()}g.globalAlpha=1});
 // two sheets: six soft points rising between the lower blooms, pleats, and a skirt under the cord
 const rim=[],NA=240,NH=56;
 function sheet(tex,glow,shift,inset,lift){
  const pos=[],uv=[],idx=[],aw=[];
  for(let i=0;i<=NA;i++){const a=i/NA*(Math.PI*2+.4),point=Math.pow(Math.abs(Math.sin(a*3+shift)),2.4),
    top=262+128*point+lift,low=-112-18*Math.pow(Math.abs(Math.sin(a*4+shift)),2);
   for(let j=0;j<=NH;j++){const t=j/NH,y=low+(top-low)*t,h=Math.max(0,y)/390,
     r=(y<0?44+68*Math.pow(y/low,1.1):44+258*Math.pow(h,.75))-inset+i/NA*5
       +(y<0?9:13)*Math.sin(a*12)*.7*Math.min(1,Math.abs(y)/120),
     p=new THREE.Vector3(r*Math.sin(a),tie+y,r*Math.cos(a));
    pos.push(p.x,p.y,p.z);uv.push(i/NA*2,t);aw.push(SW.phase,.08+.24*Math.max(0,h),0,0);if(j===NH&&!inset)rim.push(p)}}
  for(let i=0;i<NA;i++)for(let j=0;j<NH;j++){const k=i*(NH+1)+j,n=k+NH+1;idx.push(k,n,k+1,n,n+1,k+1)}
  mesh(pos,uv,idx,mat(tex,0xffffff,glow),aw);
 }
 paper.wrapS=THREE.RepeatWrapping;
 sheet(paper,.36,0,0,0);
 const tissue=canvasTex(256,256,(g,w,h)=>{g.fillStyle="#e9dccb";g.fillRect(0,0,w,h);grain(g,w,h,["#fff6e8","#cdbba4"],2500)});
 sheet(tissue,.3,1.35,9,-6);
 const solid=(hex,glow)=>mat(canvasTex(8,8,g=>{g.fillStyle=hex;g.fillRect(0,0,8,8)}),0xffffff,glow);
 tube(rim,()=>2.2,solid("#d8bd98",.4),260,()=>.4);
 const cord=solid("#efe3cf",.5),V=(x,y,z)=>new THREE.Vector3(x,tie+y,z),still=()=>.1;
 for(const dy of[-8,7]){const ring=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;ring.push(V(51*Math.sin(a),dy,51*Math.cos(a)))}
  tube(ring,()=>4,cord,90,still)}
 for(const s of[-1,1]){
  tube([V(0,0,53),V(s*42,30,62),V(s*68,3,58),V(s*36,-17,58),V(0,-3,55)],()=>4,cord,60,still);
  tube([V(0,-3,55),V(s*18,-45,66),V(s*42,-105,70)],t=>4-1.5*t,cord,40,still)}
 body(V(-8,-2,56),V(8,-2,56),9,cord);
}
