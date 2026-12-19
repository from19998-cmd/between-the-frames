(() => {
  const root = $('#studio');
  const one = s => root.querySelector(s);
  const list = s => [...root.querySelectorAll(s)];
  const src = k => typeof k === 'number' ? `assets/${k+1}.webp` :
    `assets/${parallelSources[k] ? 'parallel' : 'archive'}/${k}.webp`;
  const source = k => typeof k === 'number' ? credits[k].page : studioSources[k] || parallelSources[k]?.[0];
  const attribution = k => k === 'arz0' ? link(source(k),'Akonnchiroll · 已缩放')+' · '+link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0') : link(source(k),'图源');
  const img = (key,alt='') => `<img draggable="false" src="${src(key)}" alt="${alt}">`;
  const zoom = (key,alt,css='') => `<button class="sa-photo ${css}" data-enlarge="${key}" aria-label="放大${alt}">${img(key,alt)}<span>⛶</span></button>`;
  const modal = document.createElement('dialog');
  modal.id = 'sa-view';
  modal.setAttribute('aria-label','查看档案');
  document.body.append(modal);
  let locked = 3, selected = -1, group = 0, active = null;
  const cycle = (n,len) => (n+len)%len;
  const homeTitle = (text,side) => `<div class="sa-head"><div><div class="eyebrow">SECTION 04 &nbsp; / &nbsp; STUDIOS & MASTERS</div>
    <h2 tabindex="-1">传奇工坊与造梦者<small>/　${text}</small></h2></div>${side}</div>`;
  const arrows = (name,label) => `<div class="sa-paging"><b>${label}</b><button data-${name}="-1" aria-label="上一${name==='turn'?'组工坊':'组肖像'}">←</button><button data-${name}="1" aria-label="下一${name==='turn'?'组工坊':'组肖像'}">→</button></div>`;
  const go = el => el.scrollIntoView({behavior:'instant',block:'start'});
  function home(scroll=true) {
    active = null;
    selected = -1;
    root.innerHTML = homeTitle('传奇工坊档案柜',arrows('turn',''))+`
      <div class="sa-index">
        <div class="sa-menu"><h3>工坊索引　<small>INDEX</small></h3>
          ${studioFiles.map((s,i)=>`<button data-row="${i}"><time>${studios[i][0]}</time><b>${s.short}</b><span>→</span></button>`).join('')}
        </div>
        <div class="sa-focus"><button class="sa-cover" data-enter aria-label="查看选中工坊档案"></button>
          <div class="sa-title"><strong></strong><small></small><button class="sa-black" data-enter>查看档案 ↗</button></div>
        </div>
      </div>
      <div class="sa-masters"><div class="sa-bar"><h3>造梦者肖像馆　<small>THE MASTERS</small></h3>${arrows('page','')}</div>
        <div class="sa-gallery"></div>
      </div>`;
    preview(locked);
    portraits();
    const menu = one('.sa-menu');
    menu.onpointerover = e => {
      const row = e.target.closest('[data-row]');
      if(row && e.pointerType==='mouse') preview(+row.dataset.row);
    };
    menu.onpointerleave = () => preview(locked);
    const cover = one('.sa-cover');
    cover.onpointermove = e => {
      if(reduced.matches || e.pointerType!=='mouse') return;
      const b=cover.getBoundingClientRect();
      cover.style.setProperty('--shift', ((e.clientX-b.left)/b.width-.5)*14+'px');
    };
    cover.onpointerleave = ()=>cover.style.removeProperty('--shift');
    if(scroll){go(root);one('[data-row][aria-pressed=true]').focus({preventScroll:true});}
  }
  function preview(i) {
    list('[data-row]').forEach((el,j)=>{
      el.classList.toggle('sa-active',i===j);
      el.setAttribute('aria-pressed',j===locked);
    });
    if(i===selected) return;
    selected=i;
    const s=studioFiles[i], [main,inset,strip]=s.art;
    one('.sa-head b').textContent=num(i+1)+' / '+num(studioFiles.length);
    one('.sa-cover').innerHTML=`<div class="sa-print print-${s.poster[0].toLowerCase()}">${img(main,s.short+'艺术拼贴')}
      ${inset != null ? `<strong>${s.poster.join('<br>')}</strong><i>${img(inset)}</i><em>${img(strip)}</em>`:''}</div>`;
    one('.sa-title strong').textContent=s.short;
    one('.sa-title small').textContent=s.country+'　/　'+studios[i][0];
  }
  const photos = [
    ['OTOMO','Selbymay','Katsuhiro_Otomo.jpg','by-sa/4.0'],
    ['KON','MUBI','https://mubi.com/en/cast/satoshi-kon'],
    ['ZILBALODIS','Raph_PH','Gints_Zilbalodis_in_February_2,_2025.jpg','by/2.0'],
    ['YUASA','Dick Thomas Johnson','Yuasa_Masaaki_from_"The_World_of_Masaaki_Yuasa"_at_Opening_Ceremony_of_the_Tokyo_International_Film_Festival_2018_(30678155317).jpg','by/2.0'],
    ['SHINKAI','Elena Ternovaja','Makoto_Shinkai,_2023.jpg','by-sa/3.0'],
    ['PETROV','Dmitry Prudnikov','Alexander_Petrov_Oscar_winner.jpg','by-sa/4.0']
  ];
  // Poster coordinates for the foreground, photo coordinates at 400px wide for the cutout.
  const cutouts = [
    {
      size:[472,585,544], place:'translate(186 79) scale(.75)',
      head:'M0 494 Q54 472 76 411 L94 403 Q92 383 75 344 Q64 315 66 270 L60 222 54 209 62 144 Q64 85 126 52 L159 33 174 35 195 28 Q243 23 261 46 Q327 48 345 112 L341 119 350 131 347 142 353 151 348 226 Q356 252 340 277 L332 321 Q327 335 315 328 L298 387 309 419 400 446 V544 H0Z',
      edge:'M0 0H472V465L417 474Q412 431 377 423L345 430Q344 380 277 379L260 389 263 368 252 370 246 357 231 362 218 352 203 361 189 379 0 400Z'
    },
    {
      size:[474,590,475],place:'translate(-96 146) scale(1.04)',
      head:'M25 475 Q54 435 64 378 Q80 331 108 309 Q116 287 137 276 L128 249 119 238 109 197 107 171 96 164 87 157 90 145 109 140 110 125 Q118 69 149 49 L170 26 208 17 Q248 9 282 41 Q318 81 301 151 L303 180 337 218 346 251 363 275 400 301 V475Z',
      edge:'M0 0H474V398L396 431 376 442 362 443 349 452 322 456 300 472 286 473 278 482 239 491 173 496 158 502 142 500 119 509 87 514 59 506 44 495 22 488 0 493Z'
    },
    {
      size:[472,585,541],place:'translate(178 86) scale(.86)',
      head:'M0 391 L58 382 81 365 Q106 340 122 335 L116 283 Q89 286 89 260 L86 227 Q84 206 98 214 L91 167 Q82 91 142 69 Q215 35 270 74 L300 105 306 120 303 138 307 171 310 256 Q315 321 279 364 L286 382 305 398 349 412 400 390 V541 H0Z',
      edge:'M0 0H472V458L450 461 438 468 425 468 405 482 376 482 344 471 328 461 307 452 275 459 242 444 222 353 0 350Z'
    },
    {
      size:[638,817,600],place:'translate(-97 137) scale(1.42)',
      head:'M10 600 L16 404 Q17 375 26 367 L105 328 142 311 156 297 Q102 262 104 193 L101 144 Q104 83 167 53 Q198 38 243 67 Q279 89 284 145 Q303 130 306 164 L297 203 Q292 216 282 214 L279 251 292 267 338 300 398 322 345 401 324 600Z',
      edge:'M0 0H638V553L540 588 483 600 435 607 411 602 377 608 358 606 316 624 270 633 254 642 167 636 107 602 74 592 0 608Z'
    },
    {
      size:[638,817,478],place:'translate(-146 119) scale(1.72)',
      head:'M0 478 L10 346 Q14 328 67 304 L112 280 138 245 139 232 Q120 214 113 180 L104 161 100 165 91 149 87 117 94 94 100 67 125 51 151 38 158 41 181 34 207 42 224 44 245 65 252 89 260 132 253 149 246 182 237 186 231 220 241 244 266 267 359 310 370 353 400 478Z',
      edge:'M0 0H638V606L432 637 380 632 322 651 285 643 239 656 196 664 146 642 121 645 70 636 22 648 0 641Z'
    },
    {
      size:[638,817,560],place:'translate(-188 105) scale(1.38)',
      head:'M0 310 L34 289 110 273 152 247 165 220 Q155 211 160 157 L173 155 166 141 169 119 187 96 211 74 245 58 256 62 265 59 280 66 303 63 330 77 343 97 340 106 360 130 356 153 348 174 351 180 332 207 326 206 313 257 299 279 262 313 250 318 286 353 302 384 303 560 H0Z',
      edge:'M0 0H638V541L395 579 336 599 299 585 265 601 215 590 175 597 119 581 95 588 42 573 0 585Z'
    }
  ];
  function poster(i,context){
    const {size:[w,h,ph],place,head,edge}=cutouts[i];
    const id=photos[i][0]+context;
    return `<svg class="sa-art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${portraitFiles[i].name}真人照片拼贴海报">
      <defs>
        <clipPath id="${id}face"><path d="${head}"/></clipPath>
        <clipPath id="${id}edge"><path d="${edge}"/></clipPath>
      </defs>
      <svg width="${w}" height="${h}" overflow="hidden">
        <image id="${id}bg" href="assets/archive/backdrop${i-i%3}.png" x="${-1-(w+2)*(i%3)}" width="${3*(w+2)}" height="${h}" preserveAspectRatio="none"/>
        ${i===1 ? `<!-- Reuse the blue sky above KON to hide the printed arrow. -->
          <radialGradient id="${id}fade">
            <stop offset="90%" stop-color="white"/>
            <stop offset="100%" stop-color="white" stop-opacity="0"/>
          </radialGradient>
          <mask id="${id}patch" maskUnits="userSpaceOnUse" x="364" y="490" width="86" height="86">
            <circle cx="407" cy="533" r="43" fill="url(#${id}fade)"/>
          </mask>
          <pattern id="${id}sky" patternUnits="userSpaceOnUse" x="364" y="490" width="88" height="60" viewBox="0 0 88 60">
            <use href="#${id}bg" x="-160"/>
            <svg y="30" width="88" height="30" overflow="hidden">
              <use href="#${id}bg" transform="translate(-160 30) scale(1 -1)"/>
            </svg>
          </pattern>
          <rect x="364" y="490" width="86" height="86" mask="url(#${id}patch)" fill="url(#${id}sky)"/>` : ''}
      </svg>
      <g clip-path="url(#${id}edge)">

        <g transform="${place}">
          <image href="assets/archive/portrait${i}.jpg" width="400" height="${ph}" preserveAspectRatio="none" clip-path="url(#${id}face)"/>
        </g>
      </g></svg>`;
  }
  function photoCredit(i){
    const [,author,file,license]=photos[i];
    if(!license) return link(file,'照片来源 · '+author);
    const url='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file);
    return link(url,author)+' · '+link('https://creativecommons.org/licenses/'+license+'/','CC '+license.replace('/',' ').toUpperCase())+' · 缩放裁切';
  }
  function portraits(){
    const offset=group*3;
    one('.sa-gallery').scrollLeft=0;
    one('.sa-masters .sa-paging b').textContent=num(offset+1)+' — '+num(offset+3)+' / 06';
    one('.sa-gallery').innerHTML=portraitFiles.slice(offset,offset+3).map((p,j)=>`
      <button data-person="${offset+j}"><span class="sa-poster">
        ${poster(offset+j,'card')}${offset+j===1?'':'<i>↗</i>'}</span>
      <span class="sa-name"><b>${p.name}</b><small>《${p.film}》</small><em>→</em></span></button>`).join('');
  }
  function show(content, type) {
    modal.className=type;
    modal.innerHTML=`<div class="sa-sheet"><button data-close aria-label="关闭">×</button>${content}</div>`;
    if(!modal.open) modal.showModal();
    modal.scrollTop=0;
  }
  modal.onclick=e=>{
    if(e.target===modal || e.target.closest('[data-close]')) modal.close();
    const next=e.target.closest('[data-bio]');
    if(next) bio(+next.dataset.bio);
  };
  function bio(i, alternate=false){
    const p=portraitFiles[i];
    const second={1:['artistmillennium-actress','千年女优'],4:['artistweathering-with-you','天气之子'],5:['artistmy-love','我的爱情']}[i];
    const [image,name]=alternate?second:[p.image,p.still||p.film];
    show(`<div class="sa-bio"><figure>${poster(i,'detail')}<figcaption>${photoCredit(i)}</figcaption></figure>
      <div><small>DIRECTOR　/　${num(i+1)}　OF　06</small><h3>${p.name}</h3><em>${p.en}</em>
      <h4>${p.title}</h4><p>${p.text}</p>${img(image,name)}
      <div>《${name}》　${attribution(image)}${second ? '<button data-switch>切换剧照 ⇄</button>' : ''}</div><p>${p.years}　${link(p.ref,"延伸阅读")}</p>
      <button class="sa-black" data-bio="${cycle(i+1,6)}">下一位导演　→</button></div></div>`,'sa-reader');
    if(second) modal.querySelector('[data-switch]').onclick=()=>bio(i,!alternate);
  }
  const extras = {
    "wdas-one-hundred-and-one-dalmatians": ["1961","101忠狗","一百零一只斑点狗让逐格描线成了庞大的工程。工作室采用静电复印工艺，把铅笔画直接转印到赛璐珞片上。它既减少了重复劳动，也让手绘线条的粗细和力度比以往更清晰地保留下来。"],
    "wdas-the-little-mermaid": ["1989","小美人鱼","导演罗恩·克莱蒙兹和约翰·马斯克改编安徒生童话，与霍华德·阿什曼、艾伦·曼肯合作，把歌曲写进人物的选择和冲突。这部作品开启了迪士尼在二十世纪末的音乐动画复兴。"],
    "wdas-tangled": ["2010","魔发奇缘","长发公主的头发既能当绳索，又要传递情绪。团队把动画师对发束轮廓和运动路线的控制，与计算机对碰撞和垂坠的模拟结合起来，让技术配合角色表演。"],
    "wdas-zootopia": ["2016","疯狂动物城","影片借兔子警官与狐狸搭档查案，探讨偏见怎样影响一座城市。小到啮齿动物街区，大到长颈鹿的交通设施，剧组把物种差异写进城市设计，也让体形差异直接影响追逐戏的路线。"],
    "wdas-encanto": ["2021","魔法满屋","米拉贝尔是一个魔法家族里没有获得天赋的孩子。林-曼努尔·米兰达为不同成员写歌，让每个人都有机会讲出天赋所带来的压力。魔法住宅的裂缝则把家庭关系的变化变成了可以推动情节的事件。"],
    "wdas-moana-2": ["2024","海洋奇缘2","首部《海洋奇缘》围绕莫阿娜第一次出海展开。续集让她成为领航者，带着一群经验和脾气各异的船员寻找失落的岛屿。航行的难题也从一个人敢不敢出发，变成一船人如何作出共同决定。"],
    "wdas-zootopia-2": ["2025","疯狂动物城2","杰拉德·布什与拜伦·霍华德执导的续集把爬行动物引入原本以哺乳动物为主的城市。朱迪和尼克追查一条蛇的来历，也逐渐发现城市历史中被遗漏的一段往事。第一部建立的城市规则，成了第二部要解开的谜题。"],
    mitchells:['2021','智能大反攻','继《蜘蛛侠：平行宇宙》把漫画语言带进三维动画后，索尼影视动画在这部家庭公路喜剧中尝试了另一种画法。导演迈克·里安达让爱拍短片的凯蒂用手绘涂鸦、贴纸和视频片段替自己发声。同一场家庭争执，观众既能听见父亲说了什么，也能看见女儿在心里怎样剪辑这段经历。'],
    'wallace-gromit-in-the-wrong-trousers':['1993','引鹅入室',"尼克·帕克执导的这部半小时短片把侦探故事和默片喜剧结合起来。它获得奥斯卡最佳动画短片奖，为阿德曼后来制作更长的叙事作品积累了经验。"],
    'shaun-the-sheep':['2015','小羊肖恩大电影',"《小羊肖恩》从电视系列发展为院线长片。影片保留少对白的表演传统，靠动作和音效串起一场城市历险，减少了跨语言传播对配音的依赖。"],
    paranorman:['2012','通灵男孩诺曼',"克里斯·巴特勒和山姆·菲尔联合执导的定格长片。团队将彩色 3D 打印用于替换面孔，进一步拓展了《鬼妈妈》时期的人偶制造方法。"],
    'kubo-and-the-two-strings':['2016','魔弦传说',"特拉维斯·奈特的长片导演首作。影片把折纸、微缩人偶、大型机械模型和数字合成用于同一场冒险，展示了定格制作在不同尺度上的可能性。"],
    arz29:['1988','龙猫',"宫崎骏以二十世纪五十年代的日本乡村为背景，从儿童经验出发创作原创幻想故事。影片最初与《萤火虫之墓》搭配上映，龙猫后来成为吉卜力工作室的标志。"],
    'arc3-8':['1986','顽皮跳跳灯',"皮克斯独立当年推出的电脑动画短片。约翰·拉塞特用灯具的机械结构表现亲子关系，让图形技术展示也能讲述一个有性格、有冲突的故事。"],
    'artisthotel-transylvania':['2012','精灵旅社',"格恩迪·塔塔科夫斯基把二维电视动画的夸张节奏带进三维长片。角色模型可以为某个镜头暂时改变比例，这种以构图和姿势为先的制作方法延续到索尼后来的风格化探索。"]
  };
  const workFormats = {
    pig:'短片',tad:'短片','three-monks':'短片',shan:'短片','yao-chinese-folktales':'短片集',
    'creature-comforts':'短片','a-grand-day-out-with-wallace-and-gromit':'短片',
    'wallace-gromit-in-the-wrong-trousers':'短片','arc3-8':'短片'
  };
  function work(key){
    if(typeof key==='number') return [films[key][0],tagName(key)];
    const item=parallelBooks.flat().find(f=>f.id===key);
    return archiveWorks[key] || extras[key] || [item.year,item.name,item.lead+item.text];
  }
  function openStudio(i){
    active=studioFiles[i];
    const s=active,[hero,inset,sketch]=s.hero,[year,,,en]=studios[i];
    const tabs=['工坊肖像','发展历程','核心人物','艺术语言','代表作品'];
    root.innerHTML=homeTitle('工作室深度档案',`<div class="sa-back"><button data-back>←　返回工坊</button>　│　${num(i+1)} / ${num(studioFiles.length)}</div>`)+`
      <div class="sa-id"><h3>${s.short}</h3><em>${en.split(' · ')[0]}</em><strong>${year}　/　${s.country}</strong></div>
      <div class="sa-tabs">${tabs.map((t,j)=>`<button data-part="${j}">${num(j+1)}　${t}</button>`).join('')}<button data-back>返回工坊 ↗</button></div>
      <div class="sa-part sa-origin">
        <div><div class="sa-stack">${zoom(hero,s.caption)}${zoom(inset,'关联档案','sa-inset')}</div>
          <div class="sa-credit">${s.caption}　${attribution(hero)}</div></div>
        <div class="sa-text"><small>01　/　ORIGIN</small><h3>${s.lead}</h3><p>${s.story}</p>
          ${zoom(sketch,'工坊作品细节','sa-sketch')}</div>
      </div>
      <div class="sa-part sa-history"><h3><small>02</small> 发展历程</h3><div>
        <div class="sa-dates">${s.years.map(([y],j)=>`<button data-year="${j}">${y}</button>`).join('')}</div>
        <div class="sa-story" aria-live="polite"></div>${link(s.ref,'延伸阅读')}</div></div>
      <div class="sa-part sa-people"><h3><small>03</small> 核心人物</h3><div>
        ${s.people.map(([name,job,bio],j)=>`<button data-staff="${j}"><b>${name}</b><small>${job}</small></button>`).join('')}
        <p aria-live="polite"></p></div></div>
      <div class="sa-part sa-language"><div class="sa-text"><small>04　/　艺术语言</small><h3>${s.language[0]}</h3><p>${s.language[2]}</p>${attribution(s.language[1])}</div>${zoom(s.language[1],s.language[0])}</div>
      <div class="sa-part sa-works"><h3><small>05</small> 代表作品</h3><div>
        ${s.works.map((k,j)=>{const [y,t]=work(k); return `<button ${typeof k==='number'?'data-film="'+k+'"':'data-work="'+j+'"'}>${img(k,t)}<strong>${t} ↗</strong>　${y}${workFormats[k] ? ' · '+workFormats[k] : ''}</button>`}).join('')}</div></div>
      <div class="sa-end"><button data-back>← 返回工坊</button><button class="sa-black" data-more>下一组　${studioFiles[cycle(i+1,studioFiles.length)].short} →</button></div>`;
    yearAt(0); staffAt(0);
    go(root);one('h2').focus({preventScroll:true});sync();
  }
  function choose(attr,index){
    list('[data-'+attr+']').forEach((el,k)=>el.setAttribute('aria-pressed',index===k));
  }
  function yearAt(i){
    choose('year',i);
    const [,title,text]=active.years[i];
    one('.sa-story').innerHTML=`<h4>${title}</h4><p>${text}</p>`;
  }
  function staffAt(i){
    choose('staff',i);
    one('.sa-people p').textContent=active.people[i][2];
  }
  function sync(){
    if(!active)return;
    const limit=one('.sa-tabs').getBoundingClientRect().bottom+48;
    const nearEnd = scrollY+innerHeight >= document.documentElement.scrollHeight-3;
    const index=nearEnd?4:Math.max(0,list('.sa-part').findLastIndex(el=>el.getBoundingClientRect().top<=limit));
    const tabs=one('.sa-tabs'), current=list('[data-part]')[index];
    if(current.getAttribute('aria-pressed')==='true') return;
    choose('part',index);
    if(tabs.scrollWidth>tabs.clientWidth) tabs.scrollLeft=current.offsetLeft-(tabs.clientWidth-current.offsetWidth)/2;
  }
  window.addEventListener('scroll',sync,{passive:true});
  root.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const d=btn.dataset;
    if('turn' in d) preview(locked=cycle(locked+Number(d.turn),studioFiles.length));
    if('row' in d) preview(locked=Number(d.row));
    if('enter' in d) openStudio(locked);
    if('more' in d) openStudio(locked=cycle(locked+1,studioFiles.length));
    if('back' in d) home();
    if('page' in d){group=cycle(group+Number(d.page),2);portraits();}
    if('person' in d)bio(Number(d.person));
    if('year' in d)yearAt(Number(d.year));
    if('staff' in d)staffAt(Number(d.staff));
    if('part' in d)go(list('.sa-part')[Number(d.part)]);
    if('enlarge' in d){
      const k=isNaN(+d.enlarge)?d.enlarge:+d.enlarge;
      show(img(k,btn.querySelector('img').alt)+`<p>${attribution(k)}</p>`,'sa-zoom');
    }
    if('work' in d){
      const k=active.works[d.work],[y,t,p]=work(k);
      show(`${img(k,t)}<h3>${t}　${y}</h3><p>${p}</p>${attribution(k)}`,'sa-work');
    }
  };
  root.addEventListener('guide-home',()=>home(false));
  root.addEventListener('guide-studio',({detail})=>{
    if(detail.studio!=null)openStudio(locked=detail.studio);
    else{
      group=Math.floor(detail.person/3);
      home(false);
      go(one('.sa-masters'));
      one('[data-person="'+detail.person+'"]').focus({preventScroll:true});
      bio(detail.person);
    }
  });
  home(false);
})();
