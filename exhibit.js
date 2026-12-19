const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const num=n=>String(n).padStart(2,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dialog=$('dialog');
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const archiveStills={12:'arc11-0'};
const filmImage=id=>archiveStills[id] ? `assets/archive/${archiveStills[id]}.webp` : `assets/${id+1}.webp`;
const photo=(id,alt)=>`<img src="${filmImage(id)}" alt="${alt}" draggable="false">`;
const credit=i=>archiveStills[i] ? link(studioSources[archiveStills[i]],"图源 · MUBI") : link(credits[i].page,'图源 · '+creditNames[i]);

const extra={13:tracks[0][3][1],14:tracks[0][3][2],16:['1960','小蝌蚪找妈妈','齐白石画里的虾、蛙和蝌蚪成为银幕角色。水墨的边缘没有硬线，墨点的轻重和小尾巴的摆动，已经能让观众分清每只蝌蚪的去向。']};
const tagName=i=>extra[i]?.[1]||({1:'白雪公主',4:'风之谷',10:'蜘蛛侠：平行宇宙'})[i]||films[i][1];
function openFilm(i,trigger){
 let body='';
 if(extra[i]){
  const [year,title,story]=extra[i];
  body=`<div><div class="eyebrow">PARALLEL TRACKS / ${year}</div><h2 id="filmTitle">${title}</h2><p>${story}</p><h4>关联展签</h4><button class="tag" data-film="${i===16?3:6}">${i===16?'大闹天宫':'玩具总动员'} →</button></div>`;
 }else{
  const [year,title,en,region,tech]=films[i];
  const more=research[i];
  const labels=['时代背景','创作突破','影史地位','作品对照'];
  const [src,caption,source,url]=filmPlates[i];
  const plate=`<figure class="film-plate"><img loading="lazy" src="${src}" alt="${caption}">
   <figcaption>${caption} ${link(url||credits[i].page,source||creditNames[i])}</figcaption></figure>`;
  body=`${photo(i,title)}<div><div class="eyebrow">NO. ${num(filmOrder.indexOf(i)+1)} / ${year}</div>
  <h2 id="filmTitle">${title}</h2><small>${en}</small><p class="meta">${region} ｜ ${tech}</p>
  ${labels.map((l,j)=>`<h4>${l}</h4><p>${films[i][9+j]}</p>${j===(i===0?3:1)?plate:''}`).join('')}
  ${credit(i).replace('图源 ·','主图 ·')}${more?link(more[1],more[0]):''}</div>`;
 }
 showArchive(body,trigger);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-film]');
 if(b)openFilm(Number(b.dataset.film),b);

 if(e.target===dialog)closeArchive();
 if(!e.target.closest('#menu'))menu(false);
});
$('#close').onclick=()=>closeArchive();
dialog.oncancel=e=>{e.preventDefault();closeArchive()};


function menu(open){$('nav').classList.toggle('show',open);$('#menu').setAttribute('aria-expanded',open);$('#menu').textContent=open?'×':'☰'}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('show'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function highlight(){
 const active=all('main section').filter(s=>s.getBoundingClientRect().top<innerHeight*.38).pop();
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active?.id));
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('#full').style.display='none'}
};
document.addEventListener('fullscreenchange',()=>$('#full').title=document.fullscreenElement?'退出全屏':'进入全屏');

// Scott Buckley《Childhood》，首次点击才加载。
const soundButton=$('#sound');
const score=new Audio();
score.loop=true;
score.preload='none';
score.volume=0;
let fadeTimer;
function setMusic(on){
 clearInterval(fadeTimer);
 soundButton.setAttribute('aria-pressed',String(on));
 $('#sound b').textContent=on?'ON':'OFF';
 const start=performance.now(), from=score.volume;
 const target=on ? 0.16 : 0;
 fadeTimer=setInterval(()=>{
  const t=Math.min(1,(performance.now()-start)/(on?850:420));
  score.volume=from+(target-from)*(.5-.5*Math.cos(Math.PI*t));
  if(t===1){
   clearInterval(fadeTimer);
   if(!on)score.pause();
  }
 },25);
}
soundButton.onclick=()=>{
 if(soundButton.getAttribute('aria-pressed')==='true'){
  setMusic(false);
  return;
 }
 if(!score.src)score.src='assets/childhood.mp3';
 setMusic(true);
 score.play().catch(err=>{
  if(err.name!=='AbortError')setMusic(false);
 });
};
