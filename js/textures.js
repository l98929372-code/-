"use strict";
/* ===== 3. Textures ===== */
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
 const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
function dot(g,x,y,rx,ry,col,a=1){g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.globalAlpha=1}
function grain(g,w,h,cols,n){for(let i=0;i<n;i++)dot(g,rnd(0,w),rnd(0,h),rnd(.5,1.5),rnd(.5,1.5),cols[i%cols.length],rnd(.15,.6))}
// canvas x = across the tepal, y = tip(0) to base(h)
function band(g,w,h,u0,u1,half,col,a){ // tapered soft midline wedge
 for(let i=0;i<900;i++){const t=rnd(),u=u0+(u1-u0)*t,s=half*(1-t*.9);
  dot(g,w/2+rnd(-s,s)*w,(1-u)*h,rnd(1,4),rnd(2,7),col,a*(1-t*.6))}}
function petalTex(){return canvasTex(256,512,(g,w,h)=>{
 let l=g.createLinearGradient(0,0,w,0);
 [[0,"#d94a9c"],[.12,"#dc1666"],[.34,"#d00a55"],[.5,"#970638"],[.66,"#d00a55"],[.88,"#dc1666"],[1,"#d94a9c"]].forEach(s=>l.addColorStop(...s));
 g.fillStyle=l;g.fillRect(0,0,w,h);
 grain(g,w,h,["#ff3d88","#8c0431","#f01a6c","#b0063f"],5200);
 band(g,w,h,0,.66,.27,"#d18a24",.72);band(g,w,h,0,.52,.16,"#d3e83a",.94);band(g,w,h,0,.3,.09,"#eaf45a",.94);
 for(let i=0;i<230;i++){const u=rnd(.14,.78),x=w/2+(rnd()-rnd())*w*.42;
  if(Math.abs(x-w/2)>7)dot(g,x,(1-u)*h,rnd(1.5,5.5),rnd(2,7),"#3b001a",rnd(.72,.98))}
 g.strokeStyle="#6d032a";g.lineWidth=3;g.globalAlpha=.8;g.beginPath();g.moveTo(w/2,8);g.lineTo(w/2,h*.55);g.stroke();
 for(const s of[-1,1]){g.lineWidth=1.2;g.globalAlpha=.28;
  for(let k=1;k<6;k++){g.beginPath();g.moveTo(w/2+s*k*3,h);g.quadraticCurveTo(w/2+s*k*26,h*.5,w/2+s*k*4,10);g.stroke()}}
 g.globalAlpha=1;
 for(let i=0;i<1700;i++){const x=rnd()<.5?rnd()*rnd()*22:w-rnd()*rnd()*22;dot(g,x,rnd(0,h),rnd(.7,2),rnd(1,3),"#d8b6ee",.7)}
})}
const greenTex=(base,cols,mid)=>canvasTex(128,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);grain(g,w,h,cols,1800);
 g.strokeStyle=mid;for(const x of[.28,.5,.72]){g.lineWidth=x==.5?4:2;g.beginPath();g.moveTo(w*x,0);g.lineTo(w*x,h);g.stroke()}});
function wiltTex(){return canvasTex(128,256,(g,w,h)=>{g.fillStyle="#a99c62";g.fillRect(0,0,w,h);
 band(g,w,h,0,1,.34,"#c5cf45",.8);grain(g,w,h,["#d8c9a0","#a96a78","#c9d24a","#6e6a2c"],2600);
 for(let i=0;i<800;i++){const x=rnd()<.5?rnd(0,16):w-rnd(0,16);dot(g,x,rnd(0,h),2,3,i%2?"#d9bfd0":"#a9687e",.7)}
 g.strokeStyle="#5f6425";g.lineWidth=3;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()})}

/* ===== 4. Materials ===== */
const mat=(map,color=0xffffff,glow=.58)=>alive(new THREE.MeshLambertMaterial({map,color:new THREE.Color(color).multiplyScalar(.55),
 emissive:new THREE.Color(color).multiplyScalar(glow),emissiveMap:map,side:THREE.DoubleSide}));

