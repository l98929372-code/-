"use strict";
/* ===== 2. Math helpers ===== */
let seed=7;
const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647};
const D=3200, MID=[372,550];
// pixel coordinate + depth -> world, compensated so the front view matches the frame
function P(px,py,z){const k=(D-z)/D;return new THREE.Vector3((px-MID[0])*k,(MID[1]-py)*k,z)}

