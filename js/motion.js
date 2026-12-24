"use strict";
/* One wind field for every surface. Per vertex: aw = (flower phase, stem weight, petal flex, hair tip).
   A hair root shares its petal edge's values, so it cannot detach. */
const U={uT:{value:0},uM:{value:new THREE.Vector2()}};
let SW={phase:0};
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1;
function alive(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader="uniform float uT;uniform vec2 uM;attribute vec4 aw;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 float ph=aw.x,st=aw.y,f=aw.z*aw.z;
 transformed.x+=st*(7.*sin(uT*.7+ph)+3.*sin(uT*1.63+ph*2.1)+uM.x*18.);
 transformed.y+=st*(2.5*sin(uT*.9+ph*1.7)+uM.y*11.);
 transformed.z+=st*6.*sin(uT*.55+ph*.6)+f*(5.5*sin(uT*1.15+ph+position.x*.012)+2.*sin(uT*2.1+ph*3.));
 transformed.xy+=aw.w*vec2(1.8*sin(uT*2.6+position.y*.09+ph),1.5*cos(uT*2.1+position.x*.08));`)};return m}
