// 短促的木质共鸣与滤波噪声。首次主动打开音效时才创建音频上下文。
const playEffect=(()=>{
 const toggle=document.querySelector('#effects');
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 let ctx,output,enabled=false,last=-Infinity;
 const samples=new Map();
 function make(kind){
  const rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,Math.ceil(rate*.39),rate);
  const data=buffer.getChannelData(0);
  function knock(at,hz,power){
   for(let i=0;i<rate*.087;i++){
    const t=i/rate,angle=2*Math.PI*hz*t;
    data[Math.round(at*rate)+i]+=power*(1-Math.exp(-t*1400))*Math.exp(-t*74)*
     (Math.sin(angle)+.38*Math.sin(angle*1.68)+.22*Math.sin(angle*2.51));
   }
  }
  function brush(at,duration,power,cutoff){
   let slow=0,fast=0;
   const k=1-Math.exp(-2*Math.PI*cutoff/rate);
   for(let i=0;i<duration*rate;i++){
    const t=i/rate;
    fast+=k*(Math.random()*2-1-fast);
    slow+=.05*(fast-slow);
    data[Math.round(at*rate)+i]+=power*(fast-slow)*Math.sin(Math.PI*t/duration)**2*
     (.83+.17*Math.sin(t*158));
   }
  }
  switch(kind){
   case 'tick':knock(0,560,.53);brush(0,.026,.59,2200);break;
   case 'reel':knock(0,395,.76);brush(0,.116,.64,1600);knock(.061,510,.39);break;
   case 'page':brush(0,.19,.86,1350);brush(.115,.18,.55,2400);knock(.245,222,.34);break;
   case 'drawer':brush(0,.31,.86,970);knock(.24,190,.56);break;
   case 'card':brush(0,.105,.78,2000);knock(.068,365,.53);break;
   case 'projector':brush(0,.38,.72,800);[0,.078,.14,.19,.235].forEach((t,i)=>knock(t,248+i*21,.53-i*.09));break;
   case 'pencil':brush(0,.075,.69,2900);brush(.062,.09,.46,2100);break;
   default:knock(0,338,.68);brush(0,.033,.49,1250);
  }
  return buffer;
 }
 function play(kind){
  const now=performance.now();
  if(!enabled||document.hidden||now-last<(kind==='tick'?105:75))return;
  last=now;
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  if(!samples.has(kind))samples.set(kind,make(kind));
  const node=ctx.createBufferSource();
  node.buffer=samples.get(kind);
  node.playbackRate.value=.965+Math.random()*.07;
  node.connect(output);
  node.start();
 }
 if(!AudioEngine)toggle.disabled=true;
 toggle.onclick=async()=>{
  if(!ctx){
   ctx=new AudioEngine();
   output=ctx.createGain();
   output.gain.value=0;
   output.connect(ctx.destination);
  }
  enabled=!enabled;
  toggle.setAttribute('aria-pressed',String(enabled));
  toggle.querySelector('b').textContent=enabled?'ON':'OFF';
  output.gain.setTargetAtTime(enabled ? .065 : 0,ctx.currentTime,.005);
  if(enabled){
   last=-Infinity;
   await ctx.resume();
   play('button');
  }
 };
 document.addEventListener('click',event=>{
  if(!enabled||event.defaultPrevented||!event.isTrusted)return;
  const target=event.target.closest('button,summary,a[href^="#"]');
  if(!target||target.matches('#effects,#sound,:disabled,#next,#prev,[data-year],[data-era],[data-frame],.lab-steps button:not(#lab-play)'))return;
  if(target.matches('nav a,.ctas a,.brand'))play('projector');
  else if(target.matches('[data-person],[data-enter],[data-row]'))play('drawer');
  else if(target.matches('[data-film],[data-work],[data-book],[data-study],[data-feature],[data-home]'))play('page');
  else if(target.matches('summary,[data-fold],[data-return],#close'))play('card');
  else if(target.matches('[data-prev],[data-next],[data-still],[data-step]'))play('tick');
  else if(target.closest('#lab-tabs,.craft-nav,.lab-modes'))play('pencil');
  else play('button');
 });
 document.addEventListener('change',e=>{if(e.target.matches('select'))play('button')});
 return play;
})();
