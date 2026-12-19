(() => {
 const {plate,makeLayers,blue,red}=labArt;
 const limit=(v,min,max)=>Math.min(max,Math.max(min,v));
 function pressed(button,on){button.setAttribute('aria-pressed',on)}
 function active(buttons,n){buttons.forEach((b,i)=>pressed(b,i===n))}
 function progress(range){
  range.style.setProperty('--amount',(range.value-range.min)*100/(range.max-range.min)+'%');
 }
 const modes=[
  ['24 fps','一拍一',1,'每格换一张画，每秒换画 24 次。黑猫迈步时，脚尖的移动最连贯。'],
  ['12 fps','一拍二',2,'一张画停两格，每秒换画 12 次。用一半的画就能跑完同一段动作，时长不变。'],
  ['8 fps','一拍三',3,'一张画停三格，每秒换画 8 次。相邻姿态的差别更大，脚落地时的停顿更明显。'],
  ['混帧','角色 12 / 背景 24',2,'黑猫每两格换一张画，地面线条每格移动。暗格里黑猫保持原姿态，地面仍在滑动。']
 ];
 let rates=[0,2],double=true,loop=true,onion=true,playing=!reduced.matches;
 let time=0,last,visible,raf;
 const play=$('#lab-play'),seek=$('.lab-seek input'),strip=$('#lab-frames');
 $('#desks').innerHTML=['A','B'].map((letter,i)=>`
  <div class="cel" role="group" aria-label="光桌 ${letter}" style="--accent:${i?blue:red}">
   <span class="paper-tape"></span><div class="peg"><i></i></div>
   <div class="cel-tag"><b>${letter}</b><span></span></div>
   <canvas width="1152" height="752" aria-label="黑猫跑步循环"></canvas>
   <div class="cel-rates">${modes.map(([name])=>'<button>'+name+'</button>').join('')}</div>
  </div>`).join('');
 const desks=all('.cel');
 // 两条曝光表共用 24 格放映时钟，各自按拍数标出换画格与停留格。
 const tracks=desks.map((desk,i)=>{
  const row=document.createElement('div'),letter=i?'B':'A';
  row.className='exposure';row.style.setProperty('--accent',i?blue:red);
  row.innerHTML=`<div class="exposure-info"><strong><b>${letter}</b><span></span></strong>
   <p></p></div>
   <div class="exposure-strip" role="group" aria-label="光桌 ${letter} 的 24 格原画"></div>`;
  strip.append(row);
  const frames=row.querySelector('.exposure-strip');
  const cells=Array.from({length:24},(_,f)=>{
   const b=document.createElement('button');
   b.innerHTML='<span>'+num(f+1)+'</span><canvas width="216" height="141" aria-hidden="true"></canvas>';
   b.dataset.frame=f;
   plate(b.lastChild,f,red,false,f,true);
   b.onclick=()=>jump(f);
   frames.append(b);return b;
  });
  return {row,letter,cells};
 });
 function labelTrack(i){
  const {row,letter,cells}=tracks[i],rate=rates[i];
  const [fps,name,step,explanation]=modes[rate];
  row.hidden=i===1&&!double;
  row.querySelector('strong span').textContent=rate===3?'混帧':name+' / '+fps;
  row.querySelector('p').textContent=explanation;
  cells.forEach((cell,f)=>{
   const held=f%step,source=f-held+1;
   cell.classList.toggle('held',held>0);
   const action=held?'沿用第 '+source+' 格原画':'换画';
   cell.title=letter+' · 第 '+(f+1)+' 格，'+action;
   cell.setAttribute('aria-label',cell.title);
  });
 }
 function draw(force=false){
  const f=Math.floor(time);
  desks.forEach((desk,i)=>{
   if(i&&!double)return;
   const mode=rates[i],step=modes[mode][2],pose=f-f%step,ground=mode===3?f:pose;
   if(force||desk.dataset.frame!=ground){
    plate(desk.querySelector('canvas'),pose,i?blue:red,onion,ground,false,step);
    desk.dataset.frame=ground;
   }
  });
  seek.value=f+1;progress(seek);$('.lab-seek output').textContent=num(f+1)+' / 24';
  tracks.forEach(({row,cells},i)=>{
   if(row.hidden)return;
   const step=modes[rates[i]][2],pose=f-f%step;
   row.querySelector('[aria-current]')?.removeAttribute('aria-current');
   row.querySelector('.source')?.classList.remove('source');
   cells[f].setAttribute('aria-current','true');
   cells[pose].classList.add('source');
  });
 }
 function updateDesks(){
  $('#desks').classList.toggle('solo',!double);desks[1].hidden=!double;
  active(all('.lab-modes button'),+double);
  desks.forEach((desk,i)=>{
   const [fps,name]=modes[rates[i]];
   desk.querySelector('.cel-tag span').textContent=(rates[i]===3?'':fps.toUpperCase()+'  /  ')+name;
   active([...desk.querySelectorAll('button')],rates[i]);
  });
  tracks.forEach((_,i)=>labelTrack(i));
  draw(true);
 }
 all('.lab-modes button').forEach((b,i)=>b.onclick=()=>{double=!!i;updateDesks()});
 desks.forEach((desk,i)=>desk.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{rates[i]=j;updateDesks()}));
 function tick(now){
  const before=Math.floor(time);
  if(last!==undefined)time+=Math.min(now-last,125)*.024*$('#lab-rate').value;
  last=now;
  if(time>=24&&!loop){time=23;playback(false);draw();return}
  time%=24;
  if(before!==Math.floor(time))draw();
  raf=requestAnimationFrame(tick);
 }
 function playback(run){
  playing=run;cancelAnimationFrame(raf);last=undefined;
  play.title=playing?'暂停':'播放';play.setAttribute('aria-label',play.title);
  play.querySelector('path').setAttribute('d',playing?'M5 3h5v18H5zm9 0h5v18h-5z':'M6 2L22 12 6 22Z');
  if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
 }
 function jump(f){
  const next=loop?(f+24)%24:limit(f,0,23);
  if(Math.floor(time)!==next)playEffect('tick');
  playback(false);time=next;draw();
 }
 play.onclick=()=>{if(!playing&&time>=23&&!loop)time=0;playback(!playing);draw()};
 $('.lab-steps button:first-child').onclick=()=>jump(Math.floor(time)-1);
 $('.lab-steps button:last-child').onclick=()=>jump(Math.floor(time)+1);
 seek.oninput=()=>jump(seek.value-1);
 $('#lab-onion').onclick=e=>{onion=!onion;pressed(e.currentTarget,onion);draw(true)};
 $('#lab-loop').onclick=e=>{loop=!loop;pressed(e.currentTarget,loop)};
 function scrub(e){
  const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('#lab-frames button');
  if(cell)jump(+cell.dataset.frame);
 }
 strip.onpointerdown=e=>{if(e.button===0){strip.setPointerCapture(e.pointerId);scrub(e)}};
 strip.onpointermove=e=>{if(strip.hasPointerCapture(e.pointerId))scrub(e)};
 new IntersectionObserver(([item])=>{visible=item.isIntersecting;playback(playing)}).observe($('#light-table'));
 document.addEventListener('visibilitychange',()=>playback(playing));
 reduced.addEventListener('change',()=>{if(reduced.matches)playback(false)});
 updateDesks();playback(playing);

 // 工艺切换时保留各实验参数，只有“重置”恢复当前实验。
 const crafts=[
  ['赛璐珞分层','CEL LAYERING','把角色画在透明片上，背景只需绘制一次。左右拖动画片，观察三层图案如何合成。'],
  ['多平面摄影机','MULTIPLANE CAMERA','横向拖动镜头。相同的移动距离下，近处的叶片掠过得快，远山移动得慢。'],
  ['三维物理渲染','PHYSICALLY BASED RENDERING','从线框到白模，再给摄影机加上材质。拖动模型，观察光线怎样在金属表面反射。'],
  ['风格化三渲二','NON-PHOTOREALISTIC RENDERING','把连续的明暗压缩成几块色阶。加上描边与半调网点，试着让红蓝印版错开。']
 ];
 const defaults=[
  {layers:[true,true,true],gap:85,flat:false},
  {camera:50,near:100,mid:60,far:20},
  {view:2,light:30,rough:32,metal:68},
  {bands:3,line:3,dots:55,offset:5}
 ];
 const states=structuredClone(defaults);
 const scene=$('#lab-scene'),panel=$('#craft-panel'),tools=$('#lab-tools');
 const c=scene.getContext('2d'),sheets=makeLayers();
 let id=0,state=states[0],blend=0,transition,auto,drag,renderId;
 const eye='<svg viewBox="0 0 32 24"><path d="M1 12Q16 -7 31 12Q16 31 1 12Z"/><circle cx="16" cy="12" r="4"/><path class="shut" d="M3 1L29 23"/></svg>';
 const stack='<svg viewBox="0 0 32 30"><path d="M1 9L16 1 31 9 16 17ZM1 15L16 23 31 15M1 21L16 29 31 21"/></svg>';
 const reset='<svg viewBox="0 0 32 32"><path d="M3 16a13 13 0 1 1 4 9M3 4v12h12"/></svg>';
 function range(key,label,unit='%',min=0,max=100){
  return `<label class="lab-range">${label}<input aria-label="${label}" type="range" data-key="${key}" min="${min}" max="${max}" value="${state[key]}"><output>${state[key]}${unit}</output></label>`;
 }
 function render(){
  cancelAnimationFrame(renderId);
  if(id>1){renderId=requestAnimationFrame(()=>labModel.draw(scene,state,id===3));return}
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,900,600);
  if(id===1){
   c.save();c.beginPath();c.rect(40,62,820,410);c.clip();
   [0,3,2].forEach((layer,i)=>{
    const speed=[state.far,state.mid,state.near][i];
    const x=40-155-(state.camera-50)*speed*.031;
    c.drawImage(sheets[layer],x,0,1130,565);
   });
   c.restore();c.strokeStyle='#111';c.lineWidth=2;c.strokeRect(40,62,820,410);
   c.fillStyle=blue;c.fillRect(40+state.camera*8.1,494,10,13);c.fillStyle='#111';c.fillRect(40,500,820,1);
   return;
  }
  // 沿用原版斜向错开的透明画片，三层使用同一比例，合拢时精确套准。
  const spread=state.gap/100*(1-blend);
  const width=578+222*blend,height=width/2;
  for(let i=0;i<3;i++){
   const offset=(i-1)*spread;
   c.save();
   c.translate(450+145*offset,300+84*offset);
   c.transform(1,-Math.tan(Math.PI/45)*(1-blend),0,1,0,0);
   const x=-width/2,y=-height/2;
   if(state.layers[i])c.drawImage(sheets[i],x,y,width,height);
   if(i===2||spread>0){
    c.strokeStyle='#151515';c.lineWidth=2;c.strokeRect(x,y,width,height);
   }
   c.restore();
  }
 }

 function setValue(key,value){
  const input=panel.querySelector('[data-key="'+key+'"]');
  input.value=Math.round(value);state[key]=+input.value;progress(input);
  const out=input.nextElementSibling;out.textContent=state[key]+out.textContent.replace(/^\d+/,'');render();
 }
 function stopAuto(){
  cancelAnimationFrame(auto);
  if(id===1)panel.querySelector('.lab-action').textContent='自动运镜';
 }
 function toggleAction(){
  if(!id){
   cancelAnimationFrame(transition);
   state.flat=!state.flat;
   const target=+state.flat,from=blend,start=performance.now();
   panel.querySelector('.lab-action').innerHTML=stack+(state.flat?'拆开图层':'合成画面');
   panel.querySelector('input').disabled=state.flat;
   function move(now){
    const t=reduced.matches?1:limit((now-start)/520,0,1);
    blend=from+(target-from)*t*t*(3-2*t);render();
    if(t<1)transition=requestAnimationFrame(move);
   }
   move(start);
  }else if(id===1){
   const b=panel.querySelector('.lab-action');
   if(b.textContent==='停止运镜'){stopAuto();return}
   b.textContent='停止运镜';
   const start=performance.now(),phase=Math.asin((state.camera-50)/50);
   function pan(now){
    setValue('camera',50+50*Math.sin(phase+(now-start)/1600));auto=requestAnimationFrame(pan);
   }
   pan(start);
  }else{
   const b=panel.querySelector('.lab-action');
   state.compare=!state.compare;
   b.textContent=state.compare?'返回实验':id===2?'对比白模':'对比原渲染';render();
  }
 }
 function show(i){
  cancelAnimationFrame(transition);cancelAnimationFrame(auto);cancelAnimationFrame(renderId);
  id=(i+4)%4;state=states[id];blend=state.flat?1:0;drag=null;
  active(all('#lab-tabs button'),id);$('.craft-nav output').textContent=num(id+1)+' / 04';
  const [name,en,desc]=crafts[id];
  scene.style.touchAction=id<2?'pan-y':'none';
  let body='',action='';
  if(id===0){
   body=[2,1,0].map(n=>`<button class="layer-row" data-layer="${n}" aria-pressed="${state.layers[n]}"><canvas width="288" height="144"></canvas>${num(n+1)}　${['静态背景','角色原画','前景光效'][n]}${eye}</button>`).join('')+range('gap','图层间距');
   action=stack+(state.flat?'拆开图层':'合成画面');
  }else if(id===1){
   body=range('camera','镜头位置')+range('near','近景速度')+range('mid','中景速度')+range('far','远景速度');
   action='自动运镜';
  }else if(id===2){
   body='<div class="lab-material"><button>线框</button><button>白模</button><button>材质</button></div>'+range('light','光源角度','°',0,360)+range('rough','粗糙度')+range('metal','金属度');
   action=state.compare?'返回实验':'对比白模';
  }else{
   body=range('bands','明暗色阶',' 级',2,8)+range('line','轮廓宽度',' px',0,7)+range('dots','网点密度')+range('offset','套色偏移',' px',0,16);
   action=state.compare?'返回实验':'对比原渲染';
  }
  panel.innerHTML=`<div class="craft-copy"><small>${en}</small><h3>${name}</h3><p>${desc.replace('。','。<wbr>')}</p></div>
   <div class="lab-adjust">${body}</div>
   <div class="lab-actions"><button class="lab-action">${action}</button><button class="lab-reset">${reset}重置</button></div>`;
  all('.layer-row').forEach(b=>{
   const n=+b.dataset.layer;
   b.querySelector('canvas').getContext('2d').drawImage(sheets[n],0,0,288,144);
   b.onclick=()=>{state.layers[n]=!state.layers[n];pressed(b,state.layers[n]);render()};
  });
  const material=all('.lab-material button');
  active(material,state.view);
  material.forEach((b,k)=>b.onclick=()=>{
   state.view=k;active(material,k);if(state.compare)toggleAction();render();
  });
  all('#craft-panel input').forEach(input=>{
   progress(input);input.disabled=!!state.flat;
   input.oninput=()=>{
    if(id===1&&input.dataset.key==='camera')stopAuto();
    if(state.compare)toggleAction();
    setValue(input.dataset.key,+input.value);
   };
  });
  scene.setAttribute('aria-label',name+'，'+['左右拖动分合画片','左右拖动移动镜头','拖动旋转模型','拖动旋转模型'][id]+'，也可使用方向键');
  tools.innerHTML=id<2?'':'<button aria-label="缩小">−</button>拖动旋转 · 滚轮缩放<button aria-label="放大">＋</button>';
  all('#lab-tools button').forEach((b,i)=>b.onclick=()=>{labModel.zoom(i?.1:-.1);render()});
  const [era,process]=[
   ['1910s–1990s','背景绘制 → 透明片正面描线、背面上色 → 定位叠放 → 逐格翻拍'],
   ['1937','分绘远山、树林和前景 → 固定在不同高度的玻璃板上 → 移动镜头形成视差'],
   ['1995–2017','建模与骨骼绑定 → 关键帧与模拟 → 材质与灯光 → 渲染'],
   ['2018–NOW','三维底模 → 分色与描边 → 半调网点和印版错位 → 差异化抽帧']
  ][id];
  $('#craft-note').innerHTML='<b>'+era+'</b>'+process;
  $('.lab-action').onclick=toggleAction;
  $('.lab-reset').onclick=()=>{states[id]=structuredClone(defaults[id]);if(id>=2)labModel.reset();show(id)};
  render();
  if(!reduced.matches)for(const el of [panel,scene])el.animate([{opacity:.35,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:270});
 }
 $('#lab-tabs').innerHTML=crafts.map(([name],i)=>`<button>${num(i+1)} <span>${name}</span></button>`).join('');
 all('#lab-tabs button').forEach((b,i)=>b.onclick=()=>show(i));
 all('.craft-nav button').forEach((b,i)=>b.onclick=()=>show(id+(i?1:-1)));
 function adjust(dx,dy){
  if(id===0){if(!state.flat)setValue('gap',state.gap+Math.sign(dx)*5)}
  else if(id===1){stopAuto();setValue('camera',state.camera+dx/6)}
  else{labModel.rotate(dx*.009,dy*.009);render()}
 }
 scene.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  const positive=['ArrowRight','ArrowUp'].includes(e.key);
  if(id<2)adjust(positive?24:-24,positive?-12:12);
  else adjust(e.key==='ArrowLeft'?-24:e.key==='ArrowRight'?24:0,e.key==='ArrowUp'?-24:e.key==='ArrowDown'?24:0);
 };
 scene.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  scene.focus({preventScroll:true});
  if(state.flat){toggleAction();return}
  scene.setPointerCapture(e.pointerId);
  drag={side:e.clientX<scene.getBoundingClientRect().left+scene.clientWidth/2?-1:1,x:e.clientX,y:e.clientY,gap:state.gap,camera:state.camera};
 };
 scene.onpointermove=e=>{
  if(!drag||!scene.hasPointerCapture(e.pointerId))return;
  const scale=900/scene.clientWidth,dx=(e.clientX-drag.x)*scale,dy=(e.clientY-drag.y)*scale;
  if(!id)setValue('gap',drag.gap+drag.side*dx/1.45);
  else if(id===1){stopAuto();setValue('camera',drag.camera+dx/6)}
  else{adjust(dx,dy);drag.x=e.clientX;drag.y=e.clientY}
 };
 scene.onlostpointercapture=()=>drag=null;
 scene.addEventListener('wheel',e=>{
  if(id<2||e.ctrlKey||document.activeElement!==scene)return;
  e.preventDefault();labModel.zoom(-Math.sign(e.deltaY)*.08);render();
 },{passive:false});
 new IntersectionObserver(([item])=>{if(!item.isIntersecting&&id===1)stopAuto()}).observe(scene);
 show(0);

 const glossary=[
 ['一拍一 / 一拍二','On Ones / On Twos',
  '“拍数”表示一张画在银幕上停留几帧。一拍一每帧换画，一拍二让同一张画连续显示两帧。',
  '同样一秒跑完三步，按每秒 24 帧播放，一拍一可以画 24 个姿势，一拍二只需 12 个。跑速相同，后者每次换姿势的幅度更大。'],
 ['动画十二原则','12 Principles of Animation',
  '动画师用来设计动作和表演的十二条经验，帮助观众看懂角色想做什么、用了多大力气。',
  '角色起跳前先屈膝，这是“预备动作”。落地后身体停住，围巾还在往前甩，这是“跟随动作”。两者让同一次跳跃更有重量感。'],
 ['有限动画','Limited Animation',
  '一种有选择地安排运动的制作方法。动画师只重画需要变化的部分，也会重复使用已有的动作，减少每个镜头的绘制量。',
  '拍一段对话时，可以沿用同一张身体画稿，按台词替换嘴形。等角色听到意外消息，才让整个身体突然向后一仰。'],
 ['洋葱皮','Onion Skinning',
  '一种逐帧绘制时的辅助显示功能。当前画面保持清晰，前后几帧像薄纸一样半透明地叠在上面。',
  '画小球弹跳时，画师能同时看到球经过的几个位置，判断弧线是否顺畅、间距是否合理。这些辅助影像不会出现在成片里。'],
 ['CAPS 系统','Computer Animation Production System',
  '迪士尼与皮克斯合作开发的数字制作系统。画师把手绘线稿扫描进电脑，再上色，并把角色、背景和特效合成一个镜头。',
  '要让角色走过雨中的街道，团队可以分别处理人物、街景和雨丝。调整雨量时，只需修改雨景这一层。'],
 ['次表面散射','Subsurface Scattering',
  '光照到皮肤、蜡等材料时，一部分光会进入内部，多次改变方向，再从表面附近的其他位置透出来。',
  '阳光从背后照过来，薄薄的耳廓会透出柔和的红光。制作三维角色时，模拟这种现象能让皮肤显得柔软、有透光感。'],
 ['粒子水墨','Particle Ink-Wash',
  '《深海》团队用来表现水墨晕染的三维动画技术。创作者用大量带颜色的小点模拟颜料在水中的流动。',
  '粒子聚拢时形成浓重的色块，散开时像墨汁化成薄雾。因为这些点分布在三维空间里，镜头还能穿进色彩内部。'],
 ['实时渲染引擎','Real-Time Rendering Engine',
  '渲染引擎根据模型、材质、灯光和摄影机位置计算出画面。“实时”指它能跟上创作者的操作，连续更新画面。',
  '例如用 Blender 的 EEVEE 调整日落场景时，灯光一移动，就能看到树影随之伸长，方便导演边调光边选择机位。']
];

 const diagrams=[
  '<path d="M1 8h12v24H1zM18 8h12v24H18zM35 8h28v24H35z"/>',
  '<path d="M2 32Q29 -22 60 32" stroke-dasharray="3 3"/><circle cx="30" cy="6" r="5"/><ellipse cx="55" cy="33" rx="9" ry="4"/>',
  '<path d="M14 31V7l8 6h16l8 -6v24Z M24 21h2m8 0h2m-9 5h6"/>',
  '<circle cx="15" cy="20" r="12" opacity=".3"/><circle cx="30" cy="20" r="12" opacity=".6"/><circle cx="45" cy="20" r="12"/>',
  '<path d="M5 15L32 3 59 15 32 27ZM5 21L32 33 59 21M5 27L32 39 59 27"/>',
  '<circle cx="31" cy="20" r="16"/><path d="M2 8l20 8 6 12 8 -9 26 10"/>',
  Array.from({length:18},(_,j)=>`<circle cx="${4+j*3.3}" cy="${20+9*Math.sin(j*.42)}" r="${1+j%3}"/>`).join(''),
  '<path d="M15 11L31 3 48 11V28L31 37 15 28ZM15 11L31 20 48 11M31 20V37"/>'
 ];
 $('#lab-terms').innerHTML=glossary.map(([name,en,definition,example],i)=>`
  <details><summary><span>${num(i+1)} <svg viewBox="0 0 66 42" aria-hidden="true">${diagrams[i]}</svg></span>${name}<small>${en}</small></summary>
  <p>${definition}</p><p>${example}</p></details>`).join('');
})();
