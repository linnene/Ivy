/* Synthesized, event-synchronous interface sounds. No samples or music bed. */
window.ivySound=(()=>{
 const sr=48000, frames=sr*45, tau=Math.PI*2;
 let samples,ctx,source,buffer,enabled=true;
 function build(){
   if(samples)return samples;
   const left=new Float32Array(frames),right=new Float32Array(frames);
   let seed=621;
   function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
   function event(at,secs,pan,generate){
     const start=Math.round(sr*at),n=Math.round(secs*sr);
     const l=Math.sqrt(.5-.42*pan),r=Math.sqrt(.5+.42*pan);
     for(let i=0;i<n&&start+i<frames;i++){
       let value=generate(i/sr,i/n)*Math.min(1,i/65,(n-i)/200);
       left[start+i]+=value*l;right[start+i]+=value*r;
     }
   }
   function pop(at,hz=470,pan=0,amp=.28){
     event(at,.215,pan,(t,u)=>{
       const a=tau*hz*(t+.0042*(1-Math.exp(-t*96)));
       return amp*(Math.sin(a)+.22*Math.sin(a*1.98))*Math.exp(-t*31)*(1-Math.exp(-t*540))
     })
   }
   function glass(at,hz,pan=0,amp=.22){
     event(at,.84,pan,t=>{
       let a=tau*hz*t;
       return amp*(1-Math.exp(-t*355))*(Math.sin(a)*Math.exp(-t*6.8)+
          .24*Math.sin(a*2.026)*Math.exp(-t*15)+.09*Math.sin(a*3.8)*Math.exp(-t*24));
     })
   }
   function click(at,hz=840,pan=0,amp=.21){
     let dark=0;
     event(at,.076,pan,t=>{
       dark+=.41*(noise()-dark);
       return .72*amp*(dark*1.1+Math.sin(tau*hz*t)*.6)*Math.exp(-72*t)
     })
   }
   function air(at,d=.56,pan=0,amp=.24){
     let low=0,high=0;
     event(at,d,pan,(t,u)=>{
       const n=noise();
       low+=(n-low)*(.068+.12*u);high+=(n-high)*.023;
       return .54*amp*Math.sin(Math.PI*u)**2*((low-high)+.11*Math.sin(tau*t*(132-51*u)))
     })
   }
   function confirm(at,pan=0){
     pop(at,390,pan,.21);glass(at+.058,883,pan,.225);glass(at+.169,1320,pan,.118)
   }
   air(.015,.55,0,.28);glass(.18,695,0,.23);pop(.39,340);
   for(const cut of [2.25,6.55,13.25,18.95,24.25,30.65,37.35])air(cut-.22,.54,0,.19);
   pop(2.98,294);
   for(let i=0;i<6;i++)pop(3.15+i*.165,430+[55,91,0,82,42,146][i],.74*Math.cos(i*Math.PI/3),.19);
   confirm(4.87);
   pop(7.27,547,-.29);click(7.98,1100,-.36);air(8.39,.66,.36,.21);
   pop(8.71,278,.51);air(9.24,.59,.32);click(9.8,693,.53);pop(9.89,289,.53);
   glass(10.78,940,-.42,.2);confirm(11.39);
   pop(14.12,339,-.52);air(14.85,1.32,.34,.32);
   for(let i=0;i<3;i++){click(15.26+i*.58,840,.49);pop(15.44+i*.58,435+i*48,.46,.185)}
   glass(16.93,1040,.45,.17);
   pop(19.69,604);click(20.34,1120,-.23);
   air(20.9,.57,.43);pop(21.22,355,.45);
   for(let i=0;i<7;i++)click(21.47+i*.123+i*i*.006,1140+i*40,.32,.105);
   confirm(22.76);
   pop(25.13,489,-.4);air(25.53,.47,.46);
   for(let i=0;i<3;i++){air(25.88+i*.48,.46,.24,.13);pop(26.34+i*.48,346+i*70,.48,.28);click(26.38+i*.48,1100,.46,.125)}
   click(29.10,725,.6);glass(29.24,758,.35,.16);
   pop(31.55,513,-.25);click(32.2,750,.5);pop(32.72,339,.24);
   for(let i=0;i<29;i++)if(i%6!==0)click(32.94+.056*i,650+154*noise(),-.34+i*.024,.072+.04*Math.abs(noise()));
   click(35.99,610,.47);confirm(36.08,.36);
   pop(37.4,241);for(let i=0;i<6;i++)pop(37.57+i*.142,[414,565,490,631,504,675][i],(i%3-1)*.74,.185);
   glass(38.43,824,0,.13);
   air(42.46,.88,0,.36);pop(43.26,276,0,.32);glass(43.4,660,-.14,.24);glass(43.54,992,.19,.18);
   // Early reflections, short enough that there is silence between gestures.
   let peak=0;
   for(let i=0;i<frames;i++){
     if(i>1800){left[i]+=.095*right[i-1573];right[i]+=.105*left[i-1721]}
     peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
   }
   let gain=.69/peak;
   for(let i=0;i<frames;i++){left[i]*=gain;right[i]*=gain}
   return samples=[left,right];
 }
 function stop(){if(source){source.stop();source.disconnect();source=null}}
 function play(at){
   stop();
   if(!enabled||!window.AudioContext)return;
   ctx=ctx||new AudioContext({sampleRate:sr});
   ctx.resume();
   if(!buffer){buffer=ctx.createBuffer(2,frames,sr);build().forEach((p,i)=>buffer.copyToChannel(p,i))}
   source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);source.start(0,at)
 }
 function pcm(second){
    const [l,r]=build(),out=new Int16Array(sr*2);
    for(let i=0;i<sr;i++){
      out[i*2]=Math.round(32767*l[second*sr+i]);out[i*2+1]=Math.round(32767*r[second*sr+i]);
    }
    const raw=new Uint8Array(out.buffer);
    let v="";
    for(let k=0;k<raw.length;k+=8192)v+=String.fromCharCode(...raw.subarray(k,k+8192));
    return btoa(v)
 }
 return {play,stop,pcm,toggle(){enabled=!enabled;return enabled}}
})();
