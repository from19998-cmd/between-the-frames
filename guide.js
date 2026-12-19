(() => {
 const panel=$('#guide'), list=$('#guide-list'), search=$('#guide input');
 const essays={
  pre:{
   label:'序章　/　PROLOGUE', title:'银幕初声', range:'19 世纪 — 1928',
   lead:'在银幕发出声音之前，画家已经学会了画出时间。',
   parts:[
    ['19 世纪　把动作装进圆筒','走马盘的内壁贴着一圈图画，每幅画只改变一点姿势。转动圆筒，透过狭缝看向对面，眼前的小人便跑了起来。这个玩具藏着动画的基本问题：相邻两幅画之间，应该改变多少？'],
    ['1908　线条可以变成任何东西','法国画家埃米尔·科尔在《幻影集》中让人物和物件不断变形。一幅画的轮廓延伸成下一幅画的起点，观众的乐趣来自猜测这根线接下来会变成什么。胶片让这种变化得以脱离圆筒里反复循环的短动作。'],
    ['1912　让实物在镜头前表演','在《摄影师的复仇》中，拉迪斯拉斯·斯塔列维奇逐次改变昆虫模型的姿势，每摆好一次就拍下一格。手绘改变的是纸上的线条，定格改变的是镜头前的实物，两种方法都让创作者能逐格安排时间。'],
    ['1914　恐龙也会闹脾气','温瑟·麦凯在舞台上向银幕中的《恐龙葛蒂》发出指令。葛蒂有时照做，有时迟疑，甚至委屈地掉泪。麦凯把现场说话的时机与预先画好的动作对齐，让观众相信这只恐龙听得懂他的话。'],
    ['1928　把节拍留在胶片上','舞台上的默契需要表演者每晚重新配合。如果音乐、音效和动作可以在每场放映中准时相遇，动画师就能把一个笑点精确地安排在某一拍上。这正是编年主轴从《汽船威利》开始的原因。']
   ],
   refs:[['法国电影资料馆','https://www.cinematheque.fr/film/fantasmagorie-52367'],['美国国会图书馆','https://www.loc.gov/programs/national-film-preservation-board/film-registry/descriptions-and-essays/']],
   action:'进入 1928 · 汽船威利'
  },
  post:{
   label:'尾声　/　EPILOGUE',title:'未完待续',range:'2024 — 2026',
   lead:'下一帧，谁来绘制？',
   parts:[
    ['2024　小团队的虚拟片场','《猫猫的奇幻漂流》用开源软件 Blender 搭建世界，再用 EEVEE 渲染。导演可以在场景里移动摄影机，反复试验一次转弯要跟着猫走多远、什么时候让观众看见洪水。更快看到结果，意味着可以多试几种讲故事的方式。'],
    ['2025　另一条长片制作路径','影片获得奥斯卡最佳动画长片奖。三十年前，《玩具总动员》证明全电脑动画可以撑起一部长片。三十年后，这只猫带来的问题变成了：当工具更容易获得，一支小团队能把有限的时间用在哪里？'],
    ['2026　创作过程也需要被看见','实时渲染根据已经搭建的场景计算画面。生成式 AI 则能依据输入产生新的图像或动作方案。两者是不同的技术。美国电影艺术与科学学院在 2026 年公布的第 99 届奥斯卡规则中明确，学院可要求进一步说明生成式 AI 的使用方式和人的创作贡献。'],
    ['下一帧　把选择权交给你','假设你正为一场告别设计动作。角色走到门口，是立刻回头，还是停上十二格？在每秒 24 格的影片里，半秒就能让果断变成犹豫。即使工具能给出十种动作，选择哪一种，仍取决于你想让观众理解怎样的人物。']
   ],
   refs:[['Blender 制作分享','https://conference.blender.org/2025/presentations/4110/'],['美国电影艺术与科学学院','https://press.oscars.org/news/awards-rules-and-campaign-promotional-regulations-approved-99th-oscarsr']],
   action:'去工作台体验拍数'
  }
 };
 function strip(end){
  const frames=Array.from({length:8},(_,i)=>{
   const x=44+i*88,t=i/7,y=79-55*4*t*(1-t);
   const ball=(cy,color)=>`<circle cx="${x}" cy="${cy}" r="10" fill="${color}"/>`;
   return `<path d="M${x-44} 0v102" stroke="#111" stroke-opacity=".2"/>`+
    (end?ball(79-(79-y)*.5,'#b3afff')+ball(79-(79-y)*.78,'#645eff'):'')+
    ball(y,end?'#302aff':'#ec412b');
  }).join('');
  return `<svg class="essay-strip" aria-hidden="true" viewBox="0 0 704 102">${frames}</svg>`;
 }
 function locate(node,focus=node){
  node.scrollIntoView({behavior:'instant',block:'start'});
  if(focus.tabIndex<0)focus.tabIndex=-1;
  focus.focus({preventScroll:true});
 }
 function film(id){
  $('#timeline').dispatchEvent(new CustomEvent('guide-film',{detail:id}));
  locate($('#timeline'),$('#featured'));
 }
 function essay(key){
  const item=essays[key];
  showArchive(`<div class="essay"><div class="eyebrow">${item.label}</div>
   <h2 id="filmTitle">${item.title} <small>${item.range}</small></h2>
   ${strip(key==='post')}<p class="essay-lead">${item.lead}</p>
   ${item.parts.map(([h,p])=>`<h4>${h}</h4><p>${p}</p>`).join('')}
   ${item.refs.map(([text,url])=>link(url,text)).join('')}
   <button class="essay-go">${item.action}　→</button></div>`);
  $('.essay-go').onclick=async()=>{
   await closeArchive();
   if(key==='pre')film(filmOrder[0]);else locate($('#light-table'));
  };
 }
 all('[data-essay]').forEach(btn=>btn.onclick=()=>essay(btn.dataset.essay));

 // 目录直接读取各展区数据，跳转时复用各展区的渲染和筛选逻辑。
 const groups=['编年主轴','工艺实验室','平行专题','传奇档案'];
 const entries=[];
 function add(section,category,tag,title,go,keywords=''){
  entries.push({section,category,tag,title,go,keywords});
 }
 add(0,'百年编年主轴','序章','银幕初声',()=>essay('pre'),'1908 幻影集 1914 恐龙葛蒂 默片');
 filmOrder.forEach(id=>{
  const [year,title,en,studio]=films[id];
  add(0,'百年编年主轴',year,title,()=>film(id),en+' '+studio);
 });
 add(0,'百年编年主轴','尾声','未完待续',()=>essay('post'),'2026 未来 生成式 AI 人工智能');
 add(1,'动画师工作台','01','帧率与拍数',()=>locate($('#light-table')),'FPS 双屏对比 洋葱皮');
 all('#lab-tabs button').forEach((b,i)=>add(1,'核心工艺',num(i+1),b.querySelector('span').textContent,()=>{
  b.click();locate($('#core-crafts'),b);
 }));
 all('#lab-terms details').forEach((el,i)=>{
  const summary=el.querySelector('summary');
  const name=[...summary.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()).textContent.trim();
  add(1,'术语速查',num(i+1),name,()=>{
   el.open=true;locate(el,summary);
  },el.querySelector('small').textContent);
 });
 parallelBooks.forEach((items,book)=>{
  const visit=(index,study=false)=>$('#tracks').dispatchEvent(new CustomEvent('guide-topic',{detail:{book,index,study}}));
  const title=tracks[book][0];
  add(2,title,'专题','从头阅读',()=>visit(0));
  items.forEach((f,i)=>add(2,title,f.year,f.name,()=>visit(i),f.en));
  const index=items.findIndex(f=>f.id===(book?'king':'pino'));
  add(2,title,'互动',(book?'工艺解析':'幕后解构')+' · '+items[index].name,()=>visit(index,true));
 });
 const studioVisit=detail=>$('#studio').dispatchEvent(new CustomEvent('guide-studio',{detail}));
 studioFiles.forEach((s,studio)=>add(3,'传奇工坊档案柜',studios[studio][0],s.short,()=>studioVisit({studio}),studios[studio][3]));
 portraitFiles.forEach((p,person)=>add(3,'造梦者肖像馆',num(person+1),p.name,()=>studioVisit({person}),p.en+' '+p.film));
 const tabs=$('.guide-tabs');
 tabs.innerHTML=groups.map((name,i)=>`<button>${num(i+1)}<span>${name}</span></button>`).join('');
 let active=0;
 function render(){
  const q=search.value.trim().toLowerCase();
  [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',!q&&active===i));
  list.replaceChildren();
  let last='';
  if(!q){
   const start=document.createElement('button');
   start.className='guide-start';
   start.textContent='进入'+groups[active]+'首页　→';
   start.onclick=()=>{
    panel.close();
    const root=all('main section')[active];
    root.dispatchEvent(new CustomEvent('guide-home'));
    locate(root);
   };
   list.append(start);
  }
  const results=entries.filter(({section,category,tag,title,keywords})=>q?
   [tag,title,category,keywords,groups[section]].join(' ').toLowerCase().includes(q):section===active);
  const exact=results.find(item=>item.title.toLowerCase()===q);
  if(exact)results.sort((a,b)=>Number(b.category===exact.category)-Number(a.category===exact.category));
  results.forEach(({category,tag,title,go})=>{
   if(last!==category){
    const head=document.createElement('h3');
    head.textContent=category;list.append(head);last=category;
   }
   const row=document.createElement('button');
   if(exact && title===exact.title)row.className='guide-exact';
   row.innerHTML=`<span>${tag}</span><b>${title}</b><i aria-hidden="true">↗</i>`;
   row.onclick=()=>{panel.close();go()};
   list.append(row);
  });
  if(!last)list.innerHTML='<p>没有匹配的展项，试试片名或年份。</p>';
  list.scrollTop=0;
 }
 [...tabs.children].forEach((b,i)=>b.onclick=()=>{active=i;search.value='';render()});
 search.oninput=render;
 search.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing)return;
  e.preventDefault();
  if(search.value.trim())(list.querySelector('.guide-exact')||list.querySelector('button'))?.click();
 };
 $('#guide-open').onclick=()=>{
  active=Math.max(0,all('#nav a').findIndex(a=>a.classList.contains('active')));
  search.value='';render();panel.showModal();
  if(matchMedia('(pointer:fine)').matches)search.focus();
 };
 $('#guide-close').onclick=()=>panel.close();
 panel.onclick=e=>{if(e.clientX<panel.getBoundingClientRect().left && e.target===panel)panel.close()};
})();
