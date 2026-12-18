// 原画坐标系 720 × 470。两条腿相隔半个周期，手臂反向摆动。
const labArt = (() => {
 const {sin,cos,PI}=Math, ink='#131315', paper='#fff9ec', blue='#123afa', red='#ff2c16';
 function runner(c,frame,ghost){
  const t=(frame+24)%24*PI/6, lift=cos(2*t), bob=8-11*lift;
  const black=ghost||ink, white=ghost?'#fffaf0':paper;
  c.save();c.lineJoin='round';c.lineCap='round';
  function paint(shape,fill=black,w=2.4){
   const path=typeof shape==='string'?new Path2D(shape):shape;
   if(fill){c.fillStyle=ghost?white:fill;c.fill(path)}
   if(w){c.strokeStyle=black;c.lineWidth=ghost?Math.min(1.7,w):w;c.stroke(path)}
  }
  function oval(x,y,rx,ry,angle,fill,w){
   const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,2*PI);paint(p,fill,w);
  }
  function tube(path,r){
   c.strokeStyle=black;c.lineWidth=r;c.stroke(path);
   if(ghost){c.strokeStyle=white;c.lineWidth=r-3;c.stroke(path)}
  }
  function shoe(x,y,a,scale){
   c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
   paint('M-17 -10Q-2 -21 14 -13Q24 -9 17 -1L18 21Q19 39 9 39L-59 39C-81 38 -86 12 -68 4Q-58 -2 -44 2L-18 3Z',white);
   paint('M-17 -10Q-4 0 17 -8M-47 2Q-28 11 -34 29M-71 11Q-67 4 -57 5',null,1.7);
   paint('M-76 22Q-63 30 -31 30L17 28Q24 32 14 40L-57 42Q-76 41 -76 22Z',white);
   if(scale>1){
    paint('M-75 27C-78 45 -55 49 -39 48L10 46Q23 45 15 36C-2 33 -57 12 -75 27Z','#aaa398');
    for(let i=-63;i<6;i+=9)paint('M'+i+' '+(26+(i+63)*.15)+'l7 9',null,1.3);
   }
   paint('M-19 5C-44 -16 -45 8 -20 6C-23 -18 -6 -14 -19 5L-9 12M-18 6L-30 17M-30 9L-22 16M-37 11L-30 18',null,2);
   c.restore();
  }
  function leg(phase,near){
   // 脚踝和膝盖分别走过腾空、触地、支撑、蹬离与回收的关键姿态。
   const index=Math.round(phase*6/PI)%12;
   const [x,y,kneeX,kneeY,angle]=[
    [232,326,287,279,.72],[255,339,283,292,.37],[301,343,289,311,.08],
    [354,343,311,322,0],[406,335,350,328,-.33],[448,309,383,317,-.78],
    [467,282,404,299,-1.12],[466,266,400,300,-1.33],[438,248,365,305,-1.24],
    [407,260,328,301,-1.04],[358,275,290,284,-.67],[288,295,268,265,.24]
   ][index];
   const path=new Path2D();path.moveTo(354,258+bob);
   path.quadraticCurveTo((354+kneeX)/2-6,(258+bob+kneeY)/2-8,kneeX,kneeY);
   path.quadraticCurveTo((kneeX+x)/2-4,(kneeY+y)/2+4,x,y);
   if(near&&!ghost){c.lineWidth=28;c.strokeStyle='#f9eddb';c.stroke(path)}
   tube(path,near?25:22);
   shoe(x,y,angle,near?1.12:.99);
  }
  function fist(x,y,flip){
   c.save();c.translate(x,y);c.scale(flip,1);
   paint('M8 -17Q23 -22 29 -6T19 15L4 11Z',white);
   paint('M-25 12Q-36 3 -25 -12Q-21 -24 -7 -25Q8 -29 10 -17Q25 -14 16 0Q21 11 8 20Q-10 31 -25 12Z',white);
   paint('M-25 -12Q-6 -19 1 -8Q5 -1 -2 4Q-10 9 -14 3M-27 0Q-19 -4 -13 0M-25 11Q-12 20 -4 12M10 -17Q17 -7 5 -5',null,2);
   c.restore();
  }
  function arm(phase){
   const reach=cos(phase),s=sin(phase),x=311-132*reach-53*s,y=219+bob+19*s*s+21*s-6*reach;
   const p=new Path2D();p.moveTo(310,222+bob);
   p.bezierCurveTo(322-58*reach,226+bob+55*reach,x+20*reach,243+bob+34*reach,x,y);
   tube(p,18);fist(x,y,reach>0?1:-1);
  }
  // 尾巴的梢部稍晚于躯干到达最高点
  const tip=117+23*sin(t-.65);
  const tail=new Path2D();tail.moveTo(365,255+bob);
  tail.bezierCurveTo(445,231+bob,395+22*cos(t),tip-51,480,tip);
  tube(tail,20);oval(477,tip-4,22,14,.55,black,1);
  leg(t+PI,false);arm(t);
  c.save();c.translate(0,bob);
  paint('M281 218Q308 194 327 218L375 245Q390 264 363 280Q340 282 314 252Z');
  c.restore();
  leg(t,true);
  // 近侧手臂从胸前掠过
  arm(t+PI);
  c.save();c.translate(280+5*sin(t),181+bob);c.rotate(-.12+.045*sin(t));
  paint('M-44 -24L-6 -88L-8 -47L57 -73L40 -4L66 -5L33 20Q12 67 -38 45Q-74 23 -44 -24Z');
  paint('M-53 8C-69 32 -35 55 -9 55C22 55 49 21 28 12C14 4 -1 16 -9 13Z',white);
  paint('M-39 25Q-12 39 19 20Q-12 72 -39 25Z');
  paint('M-10 39Q3 33 9 33Q-2 69 -16 57Q-24 49 -10 39Z','#b5aba3',1.9);
  paint('M-34 -41Q-17 -65 -15 -26M-8 -26Q26 -63 33 -30Q24 -49 -8 -26Z',white,1.6);
  for(const x of [-42,-12]){
   oval(x,-8,18,34,.48,white);
   oval(x-10,-2,8,17,.39,black,1);
   if(!ghost)paint('M'+(x-19)+' -11l13 6-15 3Z',white,0);
  }
  oval(-45,17,9,5,.08,black,1);
  paint('M-69 -9L-95 -18M-66 1L-93 -1M-61 9L-87 15M-49 16l3 -1',null,1.6);
  if(!ghost){c.fillStyle=white;c.fillRect(-49,14,4,1.5)}
  c.restore();
  c.restore();
 }
 function canvas(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;return el;
 }
 // 模拟印刷纸面的墨点，所有画格共用同一片纸纹
 let seed=283;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const overlay=canvas(936,611);
 const noise=canvas(256,256),n=noise.getContext('2d'),grain=n.createImageData(256,256);
 for(let i=0;i<grain.data.length;i+=4){
  grain.data[i]=grain.data[i+1]=grain.data[i+2]=rand()>.38?255:31;
  grain.data[i+3]=rand()**4*125;
 }
 n.putImageData(grain,0,0);
 function texture(c,w,h,alpha){
  c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=alpha;
  c.fillStyle=c.createPattern(noise,'repeat');c.fillRect(0,0,w,h);c.restore();
 }
 function plate(el,f,accent,onion,mixed,small=false,step=1){
  const c=el.getContext('2d'),s=el.width/720;
  c.clearRect(0,0,el.width,el.height);c.save();c.scale(s,s);
  if(small){c.translate(-110,-115);c.scale(1.35,1.35)}
  else{
   c.fillStyle=accent;c.beginPath();c.arc(306,188,128,0,2*PI);c.fill();
   if(onion){
    const trace=overlay.getContext("2d");
    for(let i=2;i>0;i--){
     trace.clearRect(0,0,overlay.width,overlay.height);
     trace.save();trace.scale(1.3,1.3);runner(trace,f-i*step,accent);trace.restore();
     c.save();c.globalAlpha=i===1?.52:.34;c.translate(98+i*119,66+i*34);c.scale(.81-i*.08,.81-i*.08);
     c.drawImage(overlay,0,0,720,470);c.restore();
    }
   }
  }
  c.fillStyle=ink;
  for(let i=0;i<5;i++){
   c.save();c.translate(-25+(i*132+mixed*27.5)%660,378+(i%3)*9);
   c.fill(new Path2D('M0 5Q27 -6 99 -5Q30 0 0 5M16 7Q33 0 64 2Z'));c.restore();
  }
  c.save();c.translate(0,5);runner(c,f);c.restore();
  c.restore();if(!small)texture(c,el.width,el.height,.57);
 }
 // 透明原片同时供分层演示、合成画面、图层缩略图与多平面摄影使用。
 function makeLayers(){
  const sheets=Array.from({length:4},()=>canvas(1440,720));
  const ctx=i=>{const c=sheets[i].getContext('2d');c.scale(2,2);return c};
  function shape(c,color,d){c.fillStyle=color;c.fill(new Path2D(d))}
  function tree(c,x,y,h){
   c.save();c.translate(x,y);c.scale(h/100,h/100);c.fillStyle='#0829cd';
   c.fillRect(-2,-100,4,100);
   for(let i=0;i<9;i++){
    const w=5+i*2.4+rand()*5;c.beginPath();c.moveTo(0,i*9-105);
    c.lineTo(w,i*9-83);c.lineTo(0,i*9-89);c.lineTo(-w,i*9-83);c.fill();
   }
   c.restore();
  }
  const bg=ctx(0);bg.fillStyle='#fffaf1';bg.fillRect(0,0,720,360);
  bg.fillStyle=red;bg.beginPath();bg.arc(460,133,96,0,2*PI);bg.fill();
  for(const [x,y,h] of [[35,201,125],[642,185,119],[415,126,134],[184,114,170],[303,140,152]]){
   const g=bg.createLinearGradient(x,y,x,291);g.addColorStop(0,blue);g.addColorStop(1,'#cad6ff');
   for(const dir of [-1,1]){
    const points=[];
    for(let i=0;i<=46;i++)points.push([x+dir*i*h/27,y+h*i/46+rand()*9]);
    bg.fillStyle=g;bg.beginPath();points.forEach(([a,b])=>bg.lineTo(a,b));
    bg.lineTo(x,320);bg.fill();
    for(const [a,b] of points){
     const length=rand()*h*.5;
     shape(bg,dir<0?'#f8f7ff':'#ffffff94',`M${a} ${b}l${-length*.82} ${length*.84} 20 -9 ${-length*.42} ${length*.35}Z`);
    }
   }
  }
  shape(bg,blue,'M0 245Q85 216 290 254T720 230V360H0Z');
  shape(bg,'#819fff','M0 300Q311 221 720 266V360H0Z');
  shape(bg,paper,'M459 261C667 274 129 287 340 360H188C162 286 580 277 459 261');
  shape(bg,blue,'M243 360Q181 320 388 289Q196 320 250 360');
  for(let i=0;i<80;i++){
   const x=rand()*720;
   if(x<202||x>515)tree(bg,x,287+rand()*80,18+rand()*88);
  }
  const cat=ctx(1);cat.translate(80,-5);cat.scale(.8,.84);runner(cat,0);
  const near=ctx(2);
  for(const dir of [1,-1]){
   near.save();near.translate(dir>0?0:720,360);near.scale(dir,-1);
   for(let i=0;i<18;i++){
    near.save();near.translate(rand()*184,0);near.rotate(-rand()*1.32);const h=rand()*95+36;
    near.strokeStyle=blue;near.lineWidth=1.6;near.beginPath();near.moveTo(0,0);near.quadraticCurveTo(13,h*.65,2,h);near.stroke();
    for(let j=0;j<5;j++){
     near.save();near.translate(5,h*(.22+j*.15));near.rotate((j%2?1:-1)*(.75+rand()*.6));
     shape(near,rand()>.4?blue:'#4b75ff','M0 0Q-17 15 1 37Q15 17 0 0');shape(near,paper,'M0 0L-1 12L1 30Z');near.restore();
    }
    near.restore();
   }
   near.restore();
  }
  for(let i=0;i<12;i++){
   near.save();near.translate(rand()*720,130+rand()*158);near.rotate(rand()-.9);
   shape(near,blue,'M0 0Q16 -13 31 -3Q22 9 0 0M4 -1L24 -3L11 0Z');near.restore();
  }
  const forest=ctx(3);
  for(let i=0;i<44;i++){const x=rand()*720;tree(forest,x,366,45+rand()*95+Math.abs(x-360)/4)}
  for(const sheet of sheets){const c=sheet.getContext('2d');c.resetTransform();texture(c,1440,720,.8)}
  return sheets;
 }
 return {plate,makeLayers,blue,red};
})();
