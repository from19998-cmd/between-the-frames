(() => {
  const root = document.getElementById('tracks');
  const find = selector => root.querySelector(selector);
  const pad = value => String(value).padStart(2, '0');
  const sources = {...parallelSources, king:[credits[3].page,861,704]};
  const src = key => key === 'king' ? 'assets/4.webp' : `assets/parallel/${key}.webp`;
  const publishers = {
    'mubi.com':'MUBI', 'www.shda.gov.cn':'上海市档案局', 'paper.people.com.cn':'讽刺与幽默',
    'm.thepaper.cn':'澎湃新闻', 'commons.wikimedia.org':'Wikimedia Commons',
    'www.wellgousa.com':'Well Go USA', 'media.fetch.fm':'Trinity CineAsia',
    'www.laikahiddenworlds.com':'LAIKA', 'www.aardman.com':'Aardman',
    'd23.com':'D23', 'beforesandafters.com':'befores & afters'
  };
  const link = (url,label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  const credit = key => {
    const [url] = sources[key];
    return link(url, publishers[new URL(url).hostname]);
  };
  const names = tracks.map(track => track[0]);
  const behind = film => ['run','coraline','dog','pino'].includes(film.id);
  const studyLabel = film => behind(film) ? '幕后解构' : '工艺解析';
  const zoom = `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg>`;
  let book = 0, current = 0, scene = 0, chapters = [];
  const lightbox = document.createElement('dialog');
  lightbox.id = 'pv-viewer';
  lightbox.setAttribute('aria-label','图片放大查看');
  document.body.append(lightbox);
  lightbox.onclick = event => {
    if (!event.target.closest('a,img')) lightbox.close();
  };
  function enlarge(key, label) {
    lightbox.innerHTML = `<button aria-label="关闭大图" autofocus>×</button><img src="${src(key)}" alt="${label}"><p>${label}　 /　${credit(key)}</p>`;
    lightbox.showModal();
  }
  function heading(title, actions) {
    return `<div class="pv-heading"><div><div class="pv-kicker">SECTION 03 &nbsp; / &nbsp; PARALLEL UNIVERSES</div>
      <h2 tabindex="-1">平行宇宙<small> / &nbsp;${title}</small></h2></div>
      <div class="pv-actions">${actions}</div></div>`;
  }
  function show(content, mode, scroll = true) {
    detachPlayer?.();
    detachPlayer = null;
    chapters = [];
    root.className = mode;
    root.innerHTML = content;
    if (scroll) {
      find('h2').focus({preventScroll:true});
      root.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function covers(scroll = true) {
    show(heading('双生艺术画册','<span>选择一条脉络，进入专题　↓</span>') +
      `<div class="pv-covers">${names.map((name,i) => `<button class="pv-cover" data-book="${i}" aria-label="进入专题 · ${name}">
        <span class="pv-art"><img src="assets/parallel/${i ? 'china':'stop'}.webp" alt="${i ? '孙悟空与云海' : '狐狸人偶与摄影机'}主题拼贴" width="741" height="649"></span>
        <span class="pv-caption"><strong>${name}</strong><span>进入专题 ↗</span><b>→</b></span>
      </button>`).join('')}</div>`, 'pv-home', scroll);
  }
  function gallery(images = []) {
    if (!images.length) return '';
    return `<div class="pv-gallery">${images.map(([key,label]) => `<figure>
      <button data-zoom="${key}" aria-label="放大${label}"><img loading="lazy" src="${src(key)}" alt="${label}"></button>
      <figcaption>${label}　${credit(key)}</figcaption>
    </figure>`).join('')}</div>`;
  }
  function chapter(film, i) {
    const {id,year,alt,full,name,en,by,lead,text,ref,images} = film;
    return `<div class="pv-chapter">
      <div class="pv-frame">
        <button class="pv-photo ${id === 'king' ? 'pv-cel':''}" data-zoom="${id}" aria-label="放大${name}图片">
          <img class="pv-${id}" src="${src(id)}" loading="${i === current ? 'eager':'lazy'}" alt="${alt}"><span>${zoom}</span>
        </button><i></i>
      </div>
      <div class="pv-line"><time>${year}</time><span>图 ${pad(i+1)}　/　${film.type || '影片剧照'}　${credit(id)}</span></div>
      <div class="pv-column">
        <div><h3>${full || name}</h3><em>${en}</em><p>${by}</p>
          ${ref ? link(ref[1],ref[0]):''}
        </div>
        <div class="pv-copy">
          <div><h4>${film.title}</h4><p>${lead}</p></div>
          ${parallelStudies[id] ? `<button class="pv-ink" data-study="${i}">查看${studyLabel(film)} ↗</button>`:''}
          <p>${text}</p>
        </div>
      </div>
      ${gallery(images)}
    </div>`;
  }
  function reader(index = 0) {
    current = index;
    const films = parallelBooks[book];
    show(heading(names[book], `<button data-home>←　返回画册</button><i></i><b><span id="pv-number">${pad(index+1)}</span> / ${pad(films.length)}</b>`) +
      `<div class="pv-layout">
        <aside class="pv-index" aria-label="专题目录">
          <strong>专题目录 <small>INDEX</small></strong>
          <div class="pv-items">${films.map((f,i) => `<button data-go="${i}"><time>${f.year.slice(0,4)}</time>${f.name}</button>`).join('')}</div>
          <select aria-label="选择作品">${films.map((f,i) => `<option value="${i}">${f.year}　${f.name}</option>`).join('')}</select>
          <button class="pv-shortcut" data-feature>↗ ${book ? '工艺解析' : '幕后解构'}<span> · ${book ? '大闹天宫' : '匹诺曹'}</span></button>
        </aside>
        <div class="pv-roll"><p class="pv-intro">${tracks[book][2]}</p>${films.map(chapter).join('')}
          <div class="pv-end"><button data-home>←　返回画册</button><button class="pv-ink" data-book="${1-book}">${names[1-book]} →</button></div>
        </div>
      </div>`, 'pv-reader');
    chapters = [...root.querySelectorAll('.pv-chapter')];
    find('select').onchange = e => jump(Number(e.target.value));
    if (index) jump(index); else mark(0);
  }
  function mark(i) {
    current = i;
    find('#pv-number').textContent = pad(i+1);
    find('select').value = i;
    find('[aria-current]')?.removeAttribute('aria-current');
    const item = find(`[data-go="${i}"]`);
    item.setAttribute('aria-current','true');
    const list = item.parentElement;
    if (item.offsetTop < list.scrollTop || item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop - list.clientHeight / 2;
    }
  }
  function jump(i) {
    mark(i);
    chapters[i].scrollIntoView({block:'start',behavior:'instant'});
  }
  function follow() {
    if (!chapters.length) return;
    const line = Math.max(innerHeight * .42, find('.pv-heading').getBoundingClientRect().bottom + 40);
    const index = chapters.findLastIndex(node => node.getBoundingClientRect().top <= line);
    if (index >= 0 && index !== current) mark(index);
  }
  window.addEventListener('scroll',follow,{passive:true});
  window.addEventListener('resize',follow);

  // 公开预告片 24 fps，从第 1734 帧（零起算）开始，每两帧取一格。
  const stills = Array.from({length:8}, (_, i) => src('take'+(i+1)));
  let detachPlayer;
  function reel() {
    return `<div class="pv-reel">
      <div class="pv-strip" role="group" aria-label="摘帽动作胶片">${stills.map((url,i)=>`<button aria-label="第 ${i+1} 格" data-still="${i}"><img src="${url}" alt=""><b>${pad(i+1)}</b></button>`).join('')}</div>
      <div class="pv-transport">
        <button data-prev aria-label="上一格"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M3 4h3v16H3zM20 4L7 12l13 8z"/></svg></button>
        <button data-play aria-label="播放">▶</button>
        <button data-next aria-label="下一格"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M18 4h3v16h-3zM4 4l13 8-13 8z"/></svg></button>
        <output>01 / 08</output>
        <input type="range" min="0" max="7" value="0" aria-label="逐格浏览">
        <select aria-label="播放速度"><option value=".25">0.25×</option><option value=".5" selected>0.5×</option><option value="1">1.0×</option></select>
        <button data-repeat aria-label="循环播放" aria-pressed="true">↻</button>
      </div>
      <div class="pv-sources"><span>片场照 · ${credit('pose')}</span><span>每两帧一格 · ${link(sources.pino[0],'MUBI 预告片')}</span></div>
    </div>`;
  }
  function attachPlayer() {
    const stage = find('.pv-stage'), strip = find('.pv-strip'), track = find('.pv-transport input');
    const play = find('[data-play]'), speed = find('.pv-transport select'), repeat = find('[data-repeat]');
    const frames = [...strip.children], screen = find('.pv-screen');
    let frame = 0, timer, pointer;
    function stop() {
      clearInterval(timer);
      timer = null;
      play.textContent = '▶';
      play.setAttribute('aria-label','播放');
    }
    function select(i) {
      frame = (i+frames.length)%frames.length;
      stage.classList.add('is-film');
      screen.src = stills[frame];
      screen.alt = '匹诺曹摘帽 · 第 '+(frame+1)+' 格';
      frames.forEach((node,k)=>node.setAttribute('aria-pressed',frame===k));
      track.value = frame;
      find('.pv-transport output').textContent = pad(frame+1)+' / 08';
    }
    function seek(i) { stop(); select(i); }
    function start() {
      stop();
      select(frame===7 ? 0 : frame);
      play.textContent = 'Ⅱ';
      play.setAttribute('aria-label','暂停');
      timer = setInterval(advance,1000/(12*Number(speed.value)));
    }
    function advance(){
      if (frame===7 && repeat.getAttribute('aria-pressed')==='false') stop();
      else select(frame+1);
    }
    play.onclick = ()=>timer ? stop() : start();
    speed.onchange = ()=>{ if(timer) { clearInterval(timer); timer = setInterval(advance,1000/(12*Number(speed.value))); } };
    repeat.onclick = ()=>repeat.setAttribute('aria-pressed', repeat.getAttribute('aria-pressed')!=='true');
    find('[data-prev]').onclick = ()=>seek(frame-1);
    find('[data-next]').onclick = ()=>seek(frame+1);
    track.oninput = ()=>seek(Number(track.value));
    frames.forEach((node,i)=>node.onclick=()=>seek(i));
    function scrub(e) {
      const box = strip.getBoundingClientRect();
      seek(Math.max(0,Math.min(7,Math.floor(8*(e.clientX-box.left)/box.width))));
    }
    strip.onpointerdown = e=>{
      if(e.button!==0) return;
      pointer=e.pointerId;
      strip.setPointerCapture(pointer);
      scrub(e);
    };
    strip.onpointermove = e=>{ if(pointer===e.pointerId) scrub(e); };
    strip.onlostpointercapture = ()=>{ pointer=undefined; };
    find('[data-set]').onclick = ()=>{
      stop();
      stage.classList.remove('is-film');
    };
    find('[data-shot]').onclick = ()=>seek(frame);
    stage.onkeydown = e=>{
      if(e.target.matches('select,input') || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();seek(frame+(e.key==='ArrowRight'?1:-1));
    };
    const observer = new IntersectionObserver(entries=>{if(!entries[0].isIntersecting) stop()});
    observer.observe(stage);
    document.addEventListener('visibilitychange',stop);
    detachPlayer=()=>{stop();observer.disconnect();document.removeEventListener('visibilitychange',stop);};
    select(0);
    stage.classList.remove('is-film');
  }

  function study(index, n = 0) {
    current = index;
    scene = n;
    const film = parallelBooks[book][index], studies = parallelStudies[film.id];
    const {image,final,title,intro,points,images} = studies[n];
    const [,w,h] = sources[image];
    const capture = image === 'pose';
    // 标号与观察点分离，避免挡住脸部、道具和对比拉手。
    const labels = {
      pose:[[25,33],[47,77],[69,25]],
      pin14:[[18,66],[26,23],[88,58]], pin18:[[66,22],[32,77],[84,42]],
      pin22:[[22,23],[92,48],[80,18]], ch7:[[82,34],[91,59],[62,84]],
      stop2:[[34,81],[31,16],[86,79]], 'dogs3-17':[[29,28],[82,50],[12,58]],
      king:[[89,49],[43,35],[11,69]], tad:[[40,81],[76,45],[22,16]],
      deep8:[[34,23],[84,42],[16,60]]
    }[image];
    const step = studies.length > 1 ? `<i></i><b>${pad(n+1)} / ${pad(studies.length)}</b>
      <button data-step="-1" aria-label="上一个镜头">←</button><button data-step="1" aria-label="下一个镜头">→</button>` : '';
    show(heading(studyLabel(film), `<button data-return>←　返回专题</button>${step}`) +
      `<div class="pv-detail">
        <div class="pv-stage">
          ${capture ? '<div class="pv-take"><button data-set>片场摆拍</button><button data-shot>成片逐格</button></div>' : ''}
          <div class="pv-board" style="--ratio:${w/h};--split:50%">
            <img src="${src(image)}" alt="${film.name} · ${behind(film)?'幕后制作':'画面细节'}">
            ${final ? `<img class="pv-after" src="${src(final)}" alt="同一镜头的合成画面">
              <span class="pv-badge pv-left">幕后制作</span><span class="pv-badge pv-right">银幕效果</span>
              <input aria-label="拖动对比幕后制作与银幕效果" type="range" min="0" max="100" value="50">
              <div class="pv-slider"><span>‹ ›</span></div>`:''}
            <svg class="pv-lines" aria-hidden="true">${points.map(([x,y],i) => {
              const [cx,cy] = labels[i];
              return `<line x1="${x}%" y1="${y}%" x2="${cx}%" y2="${cy}%" stroke="white" stroke-width="1.5"/><circle cx="${x}%" cy="${y}%" r="3" fill="white"/>`;
            }).join('')}</svg>
            ${labels.map(([x,y],i) => `<button class="pv-point" style="left:${x}%;top:${y}%" aria-label="${points[i][2]}" data-point="${i}">${pad(i+1)}</button>`).join('')}
            ${capture ? '<img class="pv-screen" alt="">' : ''}
          </div>
          ${capture ? reel() : `<div class="pv-note"><button data-zoom="${image}" aria-label="放大${film.name}原图">${zoom}</button>
            <b>${final ? '←　拖动滑块，对比画面　→' : '点击编号，查看局部细节'}</b>
            ${credit(image)}</div>
          ${gallery(images)}`}
        </div>
        <div class="pv-info">
          <div class="pv-kicker">${book?'CHINESE ANIMATION':'STOP MOTION'}　/　${film.name}</div>
          <h3>${title}</h3><p>${intro}</p>
          <div class="pv-folds">${points.map(([x,y,name,caption,layer],i) => {
            if (capture && i === 1) {
              x = 68; y = 48; layer = 'take4';
            }
            const width = 260, height = width / (layer === 'take4' ? 16/9 : w/h) * 2.15;
            const crop = (pos,scale) => Math.min(0, Math.max(100-scale,50 - pos*scale/100));
            return `<button data-fold="${i}" aria-expanded="false" aria-controls="pv-macro-${i}">${pad(i+1)}　${name}</button>
              <div id="pv-macro-${i}" ${i ? 'hidden' : ''}>
                <div class="pv-crop" style="--x:${crop(x,width)+x*width/100}%;--y:${crop(y,height)+y*height/100}%"><img alt="${name}局部" src="${src(layer || image)}" style="width:${width}%;left:${crop(x,width)}%;top:${crop(y,height)}%"></div>
                <p>${caption}</p>
              </div>`;
          }).join('')}</div>
          ${capture ? '<button class="pv-ink" data-step="1">下一步　银幕成片　→</button>' : `<button class="pv-ink" data-reset>${final ? '重置对比':'重置观察'}　↺</button>`}
        </div>
      </div>`, capture ? 'pv-study pv-capture' : 'pv-study');
    if(capture) attachPlayer();
    const slider = find('.pv-board input');
    if (slider) slider.oninput = () => {
      slider.parentElement.style.setProperty('--split',slider.value+'%');
      find('.pv-left').hidden = slider.value < 24;
      find('.pv-right').hidden = slider.value > 76;
    };
    reveal(0);
  }
  function reveal(i) {
    if (find('.pv-reel') && i >= 0) {
      if (i === 1) find('[data-still="3"]').click();
      else find('[data-set]').click();
    }
    root.querySelectorAll('[data-fold]').forEach((fold,k) => {
      fold.setAttribute('aria-expanded',k === i);
      fold.nextElementSibling.hidden = k !== i;
      find(`[data-point="${k}"]`).setAttribute('aria-pressed',k === i);
    });
  }
  root.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if ('book' in d) { book = Number(d.book); reader(); }
    if ('home' in d) covers();
    if ('go' in d) jump(Number(d.go));
    if ('zoom' in d) enlarge(d.zoom,button.querySelector('img')?.alt || button.getAttribute('aria-label').slice(2));
    if ('study' in d) study(Number(d.study));
    if ('feature' in d) study(parallelBooks[book].findIndex(f => f.id === (book ? 'king':'pino')));
    if ('return' in d) reader(current);
    if ('step' in d) {
      const count = parallelStudies[parallelBooks[book][current].id].length;
      study(current,(scene+Number(d.step)+count)%count);
    }
    if ('point' in d) reveal(Number(d.point));
    if ('fold' in d) reveal(button.getAttribute('aria-expanded') === 'true' ? -1 : Number(d.fold));
    if ('reset' in d) {
      const slider = find('input');
      if (slider) { slider.value = 50; slider.oninput(); }
      reveal(0);
    }
  };
  root.addEventListener('guide-home',()=>covers(false));
  root.addEventListener('guide-topic',({detail})=>{
    book=detail.book;
    if(detail.study)study(detail.index);
    else reader(detail.index);
  });
  covers(false);
})();
