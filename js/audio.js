"use strict";
/* Ambient atmosphere, synthesized live: one held warm chord, slow breathing, faint air.
   No melody, rhythm or chord changes. */
const Music=(()=>{
 const LEVEL=.09;
 let ctx,master,muted=false,sleep;
 function build(c,dest){
  const hp=c.createBiquadFilter(),lp=c.createBiquadFilter(),bus=c.createGain();
  hp.type="highpass";hp.frequency.value=130;hp.Q.value=.5;lp.type="lowpass";lp.frequency.value=1100;lp.Q.value=.3;
  bus.connect(hp);hp.connect(lp);
  // soft room: generated stereo impulse with a long, dark tail
  const n=c.sampleRate*4|0,ir=c.createBuffer(2,n,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let y=0;
   for(let i=0;i<n;i++){y+=.25*(Math.random()*2-1-y);d[i]=y*Math.pow(1-i/n,2.6)*Math.min(1,i/2000)}}
  const rev=c.createConvolver(),wet=c.createGain(),dry=c.createGain();rev.buffer=ir;wet.gain.value=.6;dry.gain.value=.5;
  lp.connect(dry);dry.connect(dest);lp.connect(rev);rev.connect(wet);wet.connect(dest);
  const breathe=(param,period,depth)=>{const o=c.createOscillator(),g=c.createGain();
   o.frequency.value=1/period;g.gain.value=depth;o.connect(g);g.connect(param);o.start()};
  [[146.83,.07],[220,.11],[293.66,.1],[329.63,.055],[369.99,.05],[440,.028]].forEach(([f,a],i)=>{
   const g=c.createGain(),pan=c.createStereoPanner?c.createStereoPanner():c.createGain();
   g.gain.value=a;if(pan.pan)pan.pan.value=(i%2?1:-1)*(.12+i*.07);
   breathe(g.gain,17+i*4.7,a*.35);
   for(const cents of[-2,2]){const o=c.createOscillator();o.frequency.value=f;o.detune.value=cents;o.connect(g);o.start()}
   g.connect(pan);pan.connect(bus)});
  // air: looped soft noise in a narrow middle band
  const noise=c.createBuffer(1,c.sampleRate*6,c.sampleRate),d=noise.getChannelData(0);let y=0;
  for(let i=0;i<d.length;i++){y+=.12*(Math.random()*2-1-y);d[i]=y}
  const src=c.createBufferSource(),bp=c.createBiquadFilter(),air=c.createGain();
  src.buffer=noise;src.loop=true;bp.type="bandpass";bp.frequency.value=800;bp.Q.value=.6;air.gain.value=.09;
  breathe(air.gain,23,.04);src.connect(bp);bp.connect(air);air.connect(bus);src.start();
 }
 function fade(to,tau){const g=master.gain,t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(to,t,tau)}
 function wake(){clearTimeout(sleep);ctx.resume();fade(LEVEL,2.2)}
 function rest(){fade(0,.45);clearTimeout(sleep);sleep=setTimeout(()=>ctx.suspend(),2600)}
 function start(){
  if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
   ctx=new A({latencyHint:"playback"});master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   build(ctx,master);
   document.addEventListener("visibilitychange",()=>{if(!muted)document.hidden?rest():wake()})}
  if(!muted&&ctx.state!=="running")wake();
 }
 return{start,build,LEVEL,toggle(){
  if(!ctx){muted=false;start();return muted}
  muted=!muted;muted?rest():wake();return muted}}
})();
