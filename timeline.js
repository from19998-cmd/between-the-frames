// 仅管理编年展区。影片编号沿用 catalog.js 的顺序，筛选后不改变原有档案链接。
(() => {
 const section = $('#timeline');
 const reel = $('#reel');
 const slots = [$('#prev'), $('#featured'), $('#next')];
 const years = $('#years');
 const eras = $('#eras');
 const plan = ['工业奠基','东方与作者觉醒','3D 革命与双轨','风格化与平权'];
 let current = 7; // 展览封面选用《千与千寻》
 let matches = [];
 let swipe = null;
 let scrub = null;
 const shortDate = id => films[id][0].slice(0,4);
 years.innerHTML = films.map(([date,name],i) =>
  `<button data-year="${i}" aria-label="${date} ${name}">${shortDate(i)}</button>`
 ).join('');
 eras.innerHTML = plan.map((name,i) =>
  `<button data-era="${i+1}"><span><b>${num(i+1)}</b>${name}</span></button>`
 ).join('');

 const marker=document.createElement('span');
 marker.className='year-marker';
 marker.setAttribute('aria-hidden','true');
 const preview=document.createElement('div');
 preview.className='year-preview';
 preview.setAttribute('aria-hidden','true');
 years.append(marker,preview);
 function locate(button){
  return {x:button.offsetLeft+button.offsetWidth/2,y:button.offsetTop+19};
 }
 function moveMarker(){
  marker.hidden=current<0;
  if(marker.hidden)return;
  const {x,y}=locate(years.children[current]);
  marker.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
 }
 function hidePreview(){preview.classList.remove('visible')}
 function peek(btn){
  if(!btn || btn.disabled || scrub!=null || swipe || dialog.open)return;
  const id=+btn.dataset.year;
  const {x,y}=locate(btn);
  const half=preview.offsetWidth/2;
  const center=Math.max(half,Math.min(years.clientWidth-half,x));
  preview.style.left=center+'px';
  preview.style.top=(y-22)+'px';
  preview.style.setProperty('--tip',(x-center)+'px');
  const [date,title]=films[id];
  preview.innerHTML=photo(id,'')+`<span><b>${date}</b> ${title}</span>`;
  preview.classList.add('visible');
 }
 function hoverYear(e){
  if(e.pointerType!=='mouse')return;
  const btn=e.target.closest('button:enabled');
  if(!btn){hidePreview();return}
  if(e.type==='pointerover' || !preview.classList.contains('visible'))peek(btn);
 }
 years.addEventListener('pointerover',hoverYear);
 years.addEventListener('pointermove',hoverYear);
 years.addEventListener('pointerleave',hidePreview);
 years.addEventListener('focusin',e=>{
  if(e.target.matches('button:focus-visible'))peek(e.target);
 });
 years.addEventListener('focusout',hidePreview);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePreview()});
 window.addEventListener('scroll',hidePreview,{passive:true});
 new ResizeObserver(()=>{moveMarker();hidePreview()}).observe(years);

 function markControls(){
  moveMarker();
  all('#years button').forEach((btn,id) => {
   btn.disabled = !matches.includes(id);
   btn.setAttribute('aria-current',id === current);
  });
  all('#eras button').forEach((btn,i) => {
   btn.disabled = !matches.some(id => films[id][5] === i+1);
   btn.setAttribute('aria-current',films[current]?.[5] === i+1);
  });
  $('#count').value = num(matches.indexOf(current)+1)+' / '+num(matches.length);
 }

 // 保留固定的三个按钮。将新位置上的图片从旧位置平滑移入，快速连续切换时接续当前画面。
 const easing = 'cubic-bezier(.22,.75,.22,1)';
 function animate(node,frames,duration){
  if(!reduced.matches) node.animate(frames,{duration,easing});
 }
 function moveImages(ids,dir){
  const old = new Map();
  for(const slot of slots){
   const holder = slot.querySelector('.still');
   if(!slot.hidden && holder.firstChild) old.set(+slot.dataset.id,holder.getBoundingClientRect());
   holder.getAnimations().forEach(a=>a.cancel());
  }
  clearDrag();
  slots.forEach((slot,index)=>{
   const id = ids[index];
   slot.hidden = id == null;
   if(slot.hidden) return;
   const name = films[id][1];
   const holder = slot.querySelector('.still');
   if(+slot.dataset.id !== id) holder.innerHTML = photo(id,name);
   slot.dataset.id = id;
   if(index===1){
    holder.style.setProperty('--backdrop',`url("assets/${id+1}.webp")`);
    slot.setAttribute('aria-label','打开'+name+'深度档案');
    slot.dataset.film = id;
   }else{
    const date = `<b>${shortDate(id)}</b>`;
    slot.querySelector('.side-name').innerHTML = index===0 ? date+name : name+date;
    slot.setAttribute('aria-label',(index===0?'上一部，':'下一部，')+name);
    slot.title = name;
   }
  });
  if(!dir || reduced.matches) return;
  slots.forEach(slot=>{
   if(slot.hidden) return;
   const holder = slot.querySelector('.still');
   const from = old.get(+slot.dataset.id);
   const to = holder.getBoundingClientRect();
   const travel = from && (matches.length>2 || slot===slots[1]);
   const dx = travel ? from.left-to.left+(from.width-to.width)/2 : dir*to.width*.19;
   const dy = travel ? from.top-to.top+(from.height-to.height)/2 : 0;
   const scale = travel ? from.width/to.width : .93;
   animate(holder,[
    {transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:travel ? .94 : 0},
    {transform:'translate(0,0) scale(1)',opacity:1}
   ],travel?520:375);
  });
  decorations.forEach((node,i)=>{
   node.getAnimations().forEach(a=>a.cancel());
   animate(node,[{translate:dir*[26,58,38][i]+'px 0',opacity:.55},{translate:'0 0',opacity:1}],440+i*65);
  });
 }
 function revealText(oldDate,dir){
  if(!dir || reduced.matches)return;
  all('#reel .side-name,.film-meta,.film-name,.film-intro').forEach((node,i)=>{
   node.getAnimations().forEach(a=>a.cancel());
   const delay=Math.max(0,i-2)*62;
   node.animate([{opacity:0,transform:`translate(${dir*10}px,6px)`},{opacity:1,transform:'none'}],
    {duration:315,delay,easing,fill:'backwards'});
  });
  const date=$('.film-meta b'),value=date.textContent;
  date.setAttribute('aria-label',value);
  date.innerHTML=Array.from(value,(ch,i)=>/\d/.test(ch)&&ch!==oldDate[i] ?
   `<span aria-hidden="true" class="digit"><i>${oldDate[i]||' '}</i><i>${ch}</i></span>` : ch).join('');
  const rolls=[...date.querySelectorAll('.digit')].map((node,i)=>{
   const [before,after]=node.children;
   animate(before,[{translate:'0 0'},{translate:`0 ${-dir*110}%`}],325+i*48);
   return after.animate([{translate:`0 ${dir*110}%`},{translate:'0 0'}],{duration:325+i*48,easing}).finished;
  });
  Promise.allSettled(rolls).then(()=>{date.textContent=value});
 }
 function show(id,dir=Math.sign(id-current)){
  if(!matches.includes(id)) return;
  const oldDate=films[current]?.[0]||'';
  current = id;
  const i = matches.indexOf(id);
  const focus = document.activeElement;
  moveImages([matches[i-1],id,matches[i+1]],dir);
  if(slots.includes(focus) && focus.hidden) slots[1].focus({preventScroll:true});
  const [date,name,en,studio,tech,,,,intro] = films[id];
  const long = name.length>6 || en.length>20;
  $('.film-heading').innerHTML = `<div class="film-meta"><b>${date}</b><span>${studio.replace('吉卜力','吉卜力工作室')}</span></div>
   <div class="film-name${long?' long':''}">${name}<i lang="en">${en}</i></div>`;
  const caption = intro.replace('几乎没人说话，','几乎没人说话，<br>');
  $('.film-intro').innerHTML = `${caption}<small title="${breakthroughs[id]}">${tech}</small>`;
  $('#open-film').dataset.film = id;
  revealText(oldDate,dir);
  markControls();
 }

 function filter(){
  interrupt();hidePreview();
  const [medium,area] = all('#filters select').map(s=>s.value);
  matches = films.map((_,i)=>i).filter(i=>films[i][6].includes(medium) && films[i][7].includes(area));
  section.classList.toggle('no-match',!matches.length);
  $('#empty').hidden = matches.length > 0;
  $('#reset').hidden = !medium && !area;
  if(matches.length) show(matches.includes(current)?current:matches[0],0);
  else {current = -1;markControls()}
 }
 $('#filters').onchange = filter;
 $('#reset').onclick = $('[data-clear]').onclick = ()=>{
  all('#filters select').forEach(s=>s.selectedIndex=0);
  filter();
 };
 function remainingSteps(dir){
  const pos=matches.indexOf(current);
  return pos<0 ? 0 : dir<0 ? pos : matches.length-1-pos;
 }
 function step(dir){
  if(remainingSteps(dir)) show(matches[matches.indexOf(current)+dir],dir);
 }
 $('#prev').onclick = ()=>step(-1);
 $('#next').onclick = ()=>step(1);
 section.addEventListener('keydown',e=>{
  if(e.target.matches('select') || e.altKey || e.ctrlKey || e.metaKey) return;
  if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
  e.preventDefault();
  step(e.key==='ArrowLeft'?-1:1);
  if(years.contains(e.target)) years.children[current]?.focus({preventScroll:true});
 });
 eras.onclick = e=>{
  const button=e.target.closest('button');
  if(!button) return;
  const first = matches.find(id=>films[id][5]===+button.dataset.era);
  if(first!==current) show(first);
 };

 // 拖动直接插值三张图片的位置和大小。终点使用同一组矩形继续过渡。
 let blockClick=false, inertia=0;
 const holders=slots.map(slot=>slot.querySelector('.still'));
 const decorations=all('#featured .sun,#featured .torn,#featured .tape');
 function interrupt(){
  clearTimeout(inertia);
  inertia=0;
 }
 function clearDrag(){
  reel.classList.remove('dragging');
  reel.style.removeProperty('--distance');
  for(const holder of holders){
   holder.style.transform='';
   holder.style.opacity='';
  }
 }
 function startDrag(e){
  swipe.moved=true;
  blockClick=true;
  reel.setPointerCapture(e.pointerId);
  reel.classList.add('dragging');
  holders.forEach(node=>node.getAnimations().forEach(a=>a.cancel()));
  swipe.boxes=holders.map(n=>n.getBoundingClientRect());
  swipe.travel=Math.max(180,swipe.boxes[1].width*.72);
 }
 function dragTo(dx){
  const {boxes,travel}=swipe;
  const dir=Math.sign(dx);
  // 在片头、片尾向外拉时只让主画面轻微跟手，松开后沿用原有归位动画。
  if(!remainingSteps(-dir)){
   const limit=Math.min(36,boxes[1].width*.06);
   const offset=dir*limit*(1-Math.exp(-Math.abs(dx)/110));
   reel.style.setProperty('--distance',offset+'px');
   holders.forEach((holder,i)=>{
    holder.style.transform=i===1 ? `translateX(${offset}px)` : '';
    holder.style.opacity='';
   });
   return;
  }
  const t=Math.min(.96,Math.abs(dx)/travel);
  reel.style.setProperty('--distance',(Math.sign(dx)*t*travel)+'px');
  for(let i=0;i<3;i++){
   const from=boxes[i],to=boxes[i+dir],holder=holders[i];
   if(!from.width)continue;
   if(!to?.width || matches.length===2){
    const scale=1-t*(i===1 ? .16 : .05);
    holder.style.transform=`translateX(${dir*t*from.width*.52}px) scale(${scale})`;
    holder.style.opacity=1-t*.74;
    continue;
   }
   const tx=(to.left+to.width/2-from.left-from.width/2)*t;
   const ty=(to.top+to.height/2-from.top-from.height/2)*t;
   const scale=1+(to.width/from.width-1)*t;
   holder.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;
   holder.style.opacity=1;
  }
 }
 reel.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return;
  interrupt();
  hidePreview();
  blockClick=false;
  if(matches.length<2 || e.target.closest('.reel-edge'))return;
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastTime:e.timeStamp,speed:0,moved:false};
 };
 reel.onpointermove=e=>{
  if(!swipe || e.pointerId!==swipe.id)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.moved){
   if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
   if(Math.abs(dx)<Math.abs(dy)){swipe=null;return}
   startDrag(e);
  }
  const dt=Math.max(8,e.timeStamp-swipe.lastTime);
  const sample=(e.clientX-swipe.lastX)/dt;
  swipe.speed=dt>90 ? sample : .4*swipe.speed+.6*sample;
  swipe.lastX=e.clientX;
  swipe.lastTime=e.timeStamp;
  if(!reduced.matches)dragTo(dx);
 };
 function glide(dir,remaining){
  step(dir);
  if(remaining>1)inertia=setTimeout(()=>glide(dir,remaining-1),remaining===3?205:265);
 }
 function finishSwipe(e){
  if(!swipe || e.pointerId!==swipe.id)return;
  const {x,moved,speed,lastTime,travel}=swipe;
  swipe=null;
  if(!moved)return;
  const dx=e.clientX-x;
  const velocity=(e.timeStamp-lastTime<85 && dx*speed>0)?Math.abs(speed):0;
  const threshold=Math.min(55,reel.clientWidth*.09);
  const dir=dx<0?1:-1, available=remainingSteps(dir);
  if(available && e.type==='pointerup' && (Math.abs(dx)>=threshold || Math.abs(dx)>22 && velocity>1)){
   const fast=!reduced.matches && Math.abs(dx)>Math.max(105,travel*.38);
   const extra=fast ? Number(velocity>1.25)+Number(velocity>2.35) : 0;
   glide(dir,Math.min(available,1+extra));
  }else{
   for(const holder of holders){
    if(holder.style.transform)animate(holder,[
     {transform:holder.style.transform,opacity:holder.style.opacity},{transform:'none',opacity:1}
    ],245);
   }
   clearDrag();
  }
 }
 window.addEventListener('pointerup',finishSwipe);
 window.addEventListener('pointercancel',finishSwipe);
 // 触屏第一次滑动会将指针捕获从子按钮移交给容器，忽略子按钮的释放事件。
 reel.addEventListener('lostpointercapture',e=>{
  if(e.target===reel)finishSwipe(e);
 });
 reel.addEventListener('click',e=>{
  if(blockClick && e.detail){e.preventDefault();e.stopPropagation()}
  blockClick=false;
 },true);
 section.addEventListener('pointerdown',interrupt,true);
 section.addEventListener('keydown',interrupt,true);
 window.addEventListener('blur',()=>{
  interrupt();
  if(swipe){clearDrag();swipe=null}
 });

 // 年份既可点选，也能按住时间线拖动定位。
 years.onclick=e=>{
  const btn=e.target.closest('button');
  if(btn && +btn.dataset.year!==current)show(+btn.dataset.year);
 };
 function nearestYear(x,y){
  let id=current, min=Infinity;
  for(const i of matches){
   const box=years.children[i].getBoundingClientRect();
   const distance=Math.hypot(x-box.left-box.width/2,y-box.top-box.height/2);
   if(distance<min){min=distance;id=i}
  }
  if(id!==current)show(id);
 }
 years.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || matches.length<2 || e.target.disabled) return;
  hidePreview();
  scrub=e.pointerId;
  years.setPointerCapture(scrub);
  nearestYear(e.clientX,e.clientY);
 };
 years.onpointermove=e=>{if(e.pointerId===scrub)nearestYear(e.clientX,e.clientY)};
 years.onlostpointercapture=()=>{scrub=null};
 filter();
})();
