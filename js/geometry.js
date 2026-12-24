"use strict";
/* ===== 5. Geometry ===== */
const scene=new THREE.Scene();
function mesh(pos,uv,idx,m,aw){const g=new THREE.BufferGeometry();
 g.setAttribute("aw",new THREE.Float32BufferAttribute(aw,4));
 g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,m))}
const hairPos=[],hairCol=[],hairAw=[],glowPos=[],glowAw=[];
/* A thick, cupped, recurved, ruffled blade between two measured points. */
function blade(o){
 const NU=70,NV=28,[bx,by,bz]=o.base,[tx,ty,tz]=o.tip,B=P(bx,by,bz),T=P(tx,ty,tz);
 const dx=T.x-B.x,dy=T.y-B.y,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,ph=rnd(0,6);
 function at(u,v){
  const half=o.width/2*(.13*(1-u)+Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(u,.9))),.64)*1.02);
  const wav=1+.045*Math.sin(u*29+ph+v*2)*v*v, off=v*half*wav, sway=(o.sway||0)*Math.sin(Math.PI*u)*u;
  const z=bz+(tz-bz)*u + o.arch*Math.sin(Math.PI*u) - o.curl*Math.pow(u,3)
   + v*v*half*o.fold + 9*Math.sin(u*25+ph+(v>0?2:0))*Math.pow(Math.abs(v),3)*Math.sin(Math.PI*u)
   - 12*Math.exp(-v*v/.008)*(1-u*.7) + 2.5*Math.exp(-Math.pow((Math.abs(v)-.2)/.07,2));
  return new THREE.Vector3(B.x+dx*u+nx*(off+sway),B.y+dy*u+ny*(off+sway),z);
 }
 for(const s of[1,-1]){const pos=[],uv=[],idx=[],aw=[];
  for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){const u=i/NU,v=j/NV*2-1,p=at(u,v);
   p.z+=s*(.5+o.thick*(1-v*v)*(1-u*.75));pos.push(p.x,p.y,p.z);uv.push(j/NV,u);aw.push(SW.phase,o.st?o.st(u):1,u,0)}
  for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1,c=a+1,d=b+1;
   s>0?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)}
  mesh(pos,uv,idx,s>0?o.mat:o.back||o.mat,aw);}
 if(o.fuzz)for(let i=0;i<o.fuzz;i++){ // curved tapering filaments rooted exactly on the margin
  const u=rnd(.08,1),side=i%2?1:-1,p=at(u,side),d=p.clone().sub(at(u,side*.9)).setZ(0).normalize(),
   t=at(Math.min(1,u+.02),side).sub(p).normalize(),len=3+Math.pow(rnd(),1.8)*15,lean=rnd(-.3,.9),curl=rnd(-.6,.6),lift=rnd(-.5,.7);
  const q=k=>new THREE.Vector3(p.x+len*k*(d.x+t.x*lean*k-d.y*curl*k),p.y+len*k*(d.y+t.y*lean*k+d.x*curl*k),p.z+len*k*lift);
  const bright=rnd(.45,1)*(o.dim||1);
  for(let n=0;n<3;n++)for(const k of[n/3,(n+1)/3]){const v=q(k),c=bright*(1-.82*k);
   hairPos.push(v.x,v.y,v.z);hairCol.push(c*.93,c*.86,c);hairAw.push(SW.phase,o.st?o.st(u):1,u,k)}
  if(i%3===0){glowPos.push(p.x,p.y,p.z);glowAw.push(SW.phase,o.st?o.st(u):1,u,0)}
 }
}
/* Tube with varying radius along a spline. */
function tube(points,radius,m,seg=60,weight=()=>1){
 const aw=[],c=new THREE.CatmullRomCurve3(points),R=10,g=new THREE.TubeGeometry(c,seg,1,R,false),a=g.attributes.position;
 for(let i=0;i<=seg;i++){const o=c.getPointAt(i/seg),r=radius(i/seg);
  for(let j=0;j<=R;j++){aw.push(SW.phase,weight(i/seg),0,0);const k=i*(R+1)+j;a.setXYZ(k,o.x+(a.getX(k)-o.x)*r,o.y+(a.getY(k)-o.y)*r,o.z+(a.getZ(k)-o.z)*r)}}
 g.setAttribute("aw",new THREE.Float32BufferAttribute(aw,4));scene.add(new THREE.Mesh(g,m));
}
/* Lathed body (anther, stigma, bud, ovary) with optional longitudinal ridges. */
function body(A,B,r,m,ridge=0,lobes=3){
 const dir=B.clone().sub(A),L=dir.length(),pts=[];
 for(let i=0;i<=32;i++){const t=i/32;pts.push(new THREE.Vector2(r*Math.pow(Math.sin(Math.PI*t),.7)*(1-.25*t)+.2,t*L))}
 const g=new THREE.LatheGeometry(pts,36),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),k=1+ridge*Math.cos(Math.atan2(z,x)*lobes);a.setX(i,x*k);a.setZ(i,z*k)}
 g.computeVertexNormals();
 g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize())));g.translate(A.x,A.y,A.z);
 const aw=[];for(let i=0;i<a.count;i++)aw.push(SW.phase,1,0,0);
 g.setAttribute("aw",new THREE.Float32BufferAttribute(aw,4));scene.add(new THREE.Mesh(g,m));
}

