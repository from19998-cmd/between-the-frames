const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const num=n=>String(n).padStart(2,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dialog=$('dialog');
const link=(url,title)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const photo=(id,alt)=>`<img src="assets/${id+1}.webp" alt="${alt}" draggable="false">`;
const credit=i=>link(credits[i].page,'图源 · '+creditNames[i]);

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
  const labels=['时代转折','核心技术拆解','影史涟漪','同期对照佳作'];
  body=`${photo(i,title)}<div><div class="eyebrow">NO. ${num(i+1)} / ${year}</div>
  <h2 id="filmTitle">${title}</h2><small>${en}</small><p class="meta">${region} ｜ ${tech}</p>
  ${labels.map((l,j)=>`<h4>${l}</h4><p>${films[i][9+j]}</p>`).join('')}
  ${credit(i)}${more?link(more[1],more[0]):''}</div>`;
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

$('#studios').innerHTML=studios.map(([year,title,role,en,names,about,ids],i)=>`<details ${i?'':'open'}><summary><span>${year}</span>${title}<em>${role}</em></summary>
<div><small>${en}</small><p>${about}<br>关键人物 · ${names}</p>
${ids.map(id=>`<button class="tag" data-film="${id}">${tagName(id)} ↗</button>`).join('')}</div></details>`).join('');
$('#masters').innerHTML=authors.map(([name,en,titles,about])=>`<div><h4>${name}</h4><small>${en}</small><p><b>${titles}</b><br>${about}</p></div>`).join('');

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

// 用户开启环境音后，合成一段缓慢循环的钟琴音色。
let audio,timer,beat=0;
function chime(){
 const seq=[60,67,74,76,71,67,64,62,57,64,69,74,76,72,67,64];
 const now=audio.currentTime;
 const tone=audio.createOscillator(),vol=audio.createGain();
 tone.frequency.value=440*2**((seq[beat++%seq.length]-69)/12);
 vol.gain.setValueAtTime(0,now);
 vol.gain.linearRampToValueAtTime(.047,now+.04);
 vol.gain.exponentialRampToValueAtTime(.0001,now+2.5);
 tone.connect(vol).connect(audio.destination);tone.start();tone.stop(now+2.6)
}
$('#sound').onclick=async()=>{
 if(!audio){
  audio=new AudioContext();await audio.resume();chime();timer=setInterval(chime,535);
 }else{clearInterval(timer);audio.close();audio=null}
 $('#sound').setAttribute('aria-pressed',!!audio);
 $('#sound b').textContent=audio?'ON':'OFF';
};
