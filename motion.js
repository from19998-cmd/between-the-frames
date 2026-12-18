// 首页只引用原海报。所有裁剪都在 1402 × 1122 的原画坐标中进行。
(() => {
 const cover=$('.cover'), original=cover.querySelector('.art');
 const pointer=matchMedia('(hover:hover) and (pointer:fine)');
 const cat=`M441 44L449 168L515 167L660 52L636 279L708 275L672 333L704 338L603 436
 Q760 290 879 389C910 365 936 394 937 413Q1018 429 995 506Q995 537 969 553
 Q961 576 941 574Q870 633 851 567Q791 560 819 485Q800 452 828 424
 Q753 347 620 496Q748 545 743 619Q846 702 898 709Q924 695 970 641
 Q959 555 1041 571C1080 550 1117 502 1190 569C1295 663 1296 835 1183 830
 Q1094 828 1116 721Q1076 755 1076 692Q1030 716 1012 686
 C941 792 903 833 700 685Q649 701 579 668Q463 631 433 759Q478 803 420 856
 Q435 900 392 928C384 1067 285 1151 165 979C89 891 -44 824 17 714
 C66 588 174 610 260 710Q257 633 348 700Q412 560 536 590L491 530
 Q458 583 419 530Q261 616 181 581Q120 626 87 562Q-24 540 48 391
 Q86 319 196 355Q210 367 205 396Q259 407 219 483L224 522
 Q292 542 376 499Q322 472 286 417L241 433L280 411L274 401L218 396L270 394
 Q213 302 309 211L441 44Z
 M774 340Q845 301 839 168C843 4 1056 -28 1098 84Q1123 158 1036 139
 C979 102 914 114 902 205Q893 291 825 345Z`;
 const film=`M925 285C979 204 1178 163 1323 0H1379L1402 173Q1379 222 1210 322
 Q1392 364 1347 529L1330 624L1217 682L1160 596L1248 555Q1212 527 999 482
 L962 416L949 412Z M0 1028L160 968Q340 977 534 858Q782 701 989 624L939 775
 Q903 806 853 933Q653 1102 148 1122H0Z`;
 const svg=`<svg class="art" role="img" aria-label="${original.alt}" viewBox="0 0 1402 1122" preserveAspectRatio="xMaxYMid meet">
  <defs>
   <image id="print" href="assets/cover.webp" width="1402" height="1122"/>
   <clipPath id="ink-cat"><path d="${cat}"/></clipPath>
   <clipPath id="ink-film"><path d="${film}"/></clipPath>
   <mask id="paper-base"><rect width="1402" height="1122" fill="white"/><path d="${cat}"/><path d="${film}"/></mask>
   <mask id="behind-cat"><rect width="1402" height="1122" fill="white"/><path d="${cat}"/></mask>
  </defs>
  <g class="paper"><use href="#print" mask="url(#paper-base)"/></g>
  <g class="strip"><use href="#print" clip-path="url(#ink-film)" mask="url(#behind-cat)"/></g>
  <g class="runner"><use href="#print" clip-path="url(#ink-cat)"/></g>
 </svg>`;
 // 移动设备保留原图。桌面端图层以同一原点移动，视差只改变层间距离。
 if(pointer.matches && !reduced.matches){
  original.insertAdjacentHTML('afterend',svg);
  original.remove();
  const layers=all('.art g');
  function offset(x,y){
   layers.forEach((node,i)=>{
    const depth=[-6,4,13][i];
    node.style.transform=`translate(${x*depth}px,${y*depth}px)`;
   });
  }
  cover.addEventListener('pointermove',e=>{
   if(reduced.matches || e.pointerType!=='mouse')return;
   const b=cover.getBoundingClientRect();
   offset(2*(e.clientX-b.x)/b.width-1,2*(e.clientY-b.y)/b.height-1);
  });
  cover.addEventListener('pointerleave',()=>offset(0,0));
  reduced.addEventListener('change',()=>offset(0,0));
 }
 const art=$('.art'),copy=$('.copy');
 let pending=false;
 function scrollCover(){
  pending=false;
  const amount=reduced.matches?0:Math.min(scrollY,innerHeight);
  art.style.translate='0 '+amount*.13+'px';
  copy.style.translate='0 '+amount*.045+'px';
 }
 function schedule(){
  if(!pending){pending=true;requestAnimationFrame(scrollCover)}
 }
 const watch=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){window.addEventListener('scroll',schedule,{passive:true});schedule()}
  else window.removeEventListener('scroll',schedule);
 });
 watch.observe(cover);
 reduced.addEventListener('change',schedule);

 const stats=$('.stats');
 const counter=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  counter.disconnect();
  if(reduced.matches)return;
  const numbers=all('.stats strong');
  const values=numbers.map(node=>Number(node.textContent));
  const start=performance.now();
  function count(now){
   const t=reduced.matches?1:Math.max(0,Math.min(1,(now-start)/870));
   numbers.forEach((node,i)=>node.textContent=num(Math.round(values[i]*(1-(1-t)**3))));
   if(t<1)requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
 },{threshold:.25});
 counter.observe(stats);
})();

// 主展区的箭头吸附只对鼠标启用。
(() => {
 const reel=$('#reel');
 const arrows=all('.neighbor i');
 const release=()=>arrows.forEach(arrow=>arrow.style.translate='');
 $('#timeline').addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches||e.buttons)return;
  for(const arrow of arrows){
   const b=arrow.getBoundingClientRect();
   if(!b.width)continue;
   const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
   const weight=.32*Math.max(0,1-Math.hypot(dx,dy)/86);
   arrow.style.translate=weight ? `${dx*weight}px ${dy*weight}px` : '';
  }
 });
 $('#timeline').addEventListener('pointerleave',release);
 reel.addEventListener('pointerdown',release);
})();

// 用主展区的实际画框计算放大、归位路径。由工坊标签进入时没有对应的可见画框。
let sourceStill=null;
let closing=false;
const archiveCurve='cubic-bezier(.21,.78,.21,1)';
function stillTransform(from,to){
 const x=from.left+from.width/2-to.left-to.width/2;
 const y=from.top+from.height/2-to.top-to.height/2;
 return `translate(${x}px,${y}px) scale(${from.width/to.width})`;
}
function sourceBox(){
 const box=sourceStill?.getBoundingClientRect();
 return box && box.width && box.bottom>0 && box.top<innerHeight ? box : null;
}
function showArchive(html,trigger){
 if(closing)return;
 const article=dialog.querySelector('article');
 const opening=!dialog.open;
 if(opening)sourceStill=trigger?.closest('#timeline') ? $('#featured .still') : null;
 article.innerHTML=html;
 if(opening)dialog.showModal();
 dialog.scrollTop=0;
 $('#close').focus({preventScroll:true});
 const img=article.querySelector('img');
 const from=sourceBox();
 const to=img?.getBoundingClientRect();
 dialog.classList.add('shown');
 if(reduced.matches)return;
 if(img){
  const start=from ? stillTransform(from,to) : 'translateY(20px) scale(.97)';
  img.animate([{transform:start,opacity:from?1:0},{transform:'none',opacity:1}],
   {duration:450,easing:archiveCurve});
 }
 const copy=article.querySelector('div');
 copy.animate([{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],
  {duration:330,delay:img?110:0,easing:archiveCurve,fill:'backwards'});
 [...copy.children].forEach((node,i)=>{
  node.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
   {duration:255,delay:(img?160:0)+Math.min(i,10)*32,easing:archiveCurve,fill:'backwards'});
 });
}
async function closeArchive(){
 if(closing || !dialog.open)return;
 closing=true;
 dialog.classList.remove('shown');
 const img=dialog.querySelector('article>img');
 const dest=sourceBox();
 if(!reduced.matches){
  const copy=dialog.querySelector('article>div');
  const exit=copy.animate({opacity:0,transform:'translateY(18px)'},{duration:188,fill:'forwards'});
  let flight;
  if(img && dest){
   const now=img.getBoundingClientRect();
   img.getAnimations().forEach(animation=>animation.cancel());
   const frame=img.getBoundingClientRect();
   const visible=now.bottom>now.height*.15;
   const start=visible ? stillTransform(now,frame) : stillTransform(new DOMRect(dest.left,0,dest.width,dest.height),frame);
   flight=img.animate([
    {transform:start,opacity:visible?1:0},
    {opacity:1,offset:.6},
    {transform:stillTransform(dest,frame),opacity:1}
   ],{duration:365,easing:archiveCurve,fill:'forwards'});
  }else if(img){
   flight=img.animate({opacity:0,transform:'scale(.97)'},{duration:205,fill:'forwards'});
  }
  await Promise.allSettled([exit.finished,flight?.finished]);
 }
 dialog.close();
 sourceStill=null;
 closing=false;
}
