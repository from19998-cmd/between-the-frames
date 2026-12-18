// 小型离线软件渲染器。相同网格分别使用微表面光照与分色着色，深度缓冲处理遮挡。
const labModel=(()=>{
 const {sin,cos,PI,max,min,hypot}=Math;
 let yaw,pitch,zoom;
 function reset(){yaw=.67;pitch=.25;zoom=1}
 reset();
 const faces=[],red=[.94,.034,.012],black=[.025,.032,.045],blue=[.018,.07,.86],silver=[.8,.81,.79],glass=[.009,.017,.05];
 // 以截面轮廓生成旋转体，方形机身使用圆角矩形截面。
 function solid(x,y,z,profile,color,axis='z',box=false){
  // 小部件减少环向细分，镜头和片盘保留更圆滑的轮廓。
  const count=box?32:profile.some(([,r])=>r>.36)?64:24;
  let prev;
  for(const [depth,r] of profile){
   const ring=[];
   for(let i=0;i<count;i++){
    const a=i*2*PI/count,u=cos(a),v=sin(a);
    const X=box?Math.sign(u)*1.06+r*u:r*u,Y=box?Math.sign(v)*.55+r*v:r*v;
    ring.push(axis==='x'?[x+depth,y+Y,z+X]:axis==='y'?[x+X,y+depth,z+Y]:[x+X,y+Y,z+depth]);
   }
   if(prev)for(let i=0;i<count;i++){
    const j=(i+1)%count;
    faces.push([[prev[i],prev[j],ring[j],ring[i]],color]);
   }
   prev=ring;
  }
 }
 function drum(x,y,z,h,r,color,axis='z',box=false){
  const b=min(h*.36,r*.17,.055),d=h/2;
  solid(x,y,z,[[-d,0],[-d,r-b],[-d+.3*b,r-.26*b],[-d+b,r],[d-b,r],[d-.3*b,r-.26*b],[d,r-b],[d,0]],color,axis,box);
  if(box)for(const s of [-1,1]){
   const Z=z+s*d;faces.push([[[-1.06,-.55],[1.06,-.55],[1.06,.55],[-1.06,.55]].map(([a,b])=>[x+a,y+b,Z]),color]);
  }
 }
 drum(.26,.34,0,1.02,.21,red,'z',true);
 drum(.26,.34,.515,.055,.105,black,'z',true);
 drum(.26,.34,.55,.035,.085,red,'z',true);
 for(const x of [-.43,.95]){
  drum(x,-.92,0,.54,.68,black);
  for(const dir of [-1,1]){
   drum(x,-.92,.29*dir,.07,.66,silver);
   drum(x,-.92,.33*dir,.035,.59,black);
   drum(x,-.92,.36*dir,.04,.54,blue);
   drum(x,-.92,.395*dir,.07,.12,silver);
   for(let j=0;j<6;j++){
    const a=j*PI/3;
    drum(x+.36*cos(a),-.92+.36*sin(a),.384*dir,.016,.123,black);
   }
  }
 }
 // 镜筒、遮光罩、前组镜片
 drum(-1.27,.32,0,.8,.41,black,'x');
 for(let j=0;j<6;j++)drum(-1.09-.073*j,.32,0,.034,.43,silver,'x');
 solid(-1.65,.32,0,[[.16,.38],[-.33,.63],[-.36,.61],[-.36,.53],[-.18,.36],[-.18,0]],black,'x');
 drum(-2.01,.32,0,.045,.565,silver,'x');
 drum(-2.04,.32,0,.045,.52,black,'x');
 drum(-2.075,.32,0,.05,.4,blue,'x');
 drum(-2.105,.32,0,.035,.33,glass,'x');
 drum(-2.128,.19,.13,.01,.07,silver,'x');
 for(const [x,y,r,color] of [[.93,.32,.34,black],[.93,.32,.27,silver],[.93,.32,.14,black],[-.57,.65,.096,silver],[-.28,.65,.096,black]]){
  drum(x,y,.61+(r<.32?.06:0)+(r<.2?.06:0),.12,r,color);
 }
 drum(.21,1.21,0,.26,.44,black,'y');
 drum(.21,1.39,0,.23,.26,silver,'y');
 solid(.21,1.48,0,[[-.06,0],[-.06,.32],[.1,.68],[.18,.69],[.18,0]],blue,'y');

 const W=1080,H=720,depth=new Float32Array(W*H),ids=new Uint8Array(W*H);
 const buffer=document.createElement('canvas');buffer.width=W;buffer.height=H;
 const ctx=buffer.getContext('2d'),pixels=ctx.createImageData(W,H),rgba=new Uint32Array(pixels.data.buffer);
 function triangle(a,b,c,color,group){
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y,det=dx*ey-ex*dy;
  if(Math.abs(det)<.001)return;
  const left=max(0,Math.floor(min(x,b[0],c[0]))),right=min(W-1,Math.ceil(max(x,b[0],c[0])));
  const top=max(0,Math.floor(min(y,b[1],c[1]))),bottom=min(H-1,Math.ceil(max(y,b[1],c[1])));
  for(let j=top;j<=bottom;j++){
   let u=((left-x)*ey-(j-y)*ex)/det,v=((j-y)*dx-(left-x)*dy)/det;
   for(let i=left;i<=right;i++,u+=ey/det,v-=dy/det){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const k=j*W+i,d=z+u*(b[2]-z)+v*(c[2]-z);
    if(d<=depth[k])continue;
    depth[k]=d;rgba[k]=color;ids[k]=group;
   }
  }
 }
 function draw(canvas,params,stylized){
  const toon=stylized&&!params.compare;
  const view=stylized?2:params.compare?1:params.view;
  const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  function project([x,y,z]){
   const X=x*cy+z*sy,Z=z*cy-x*sy,Y=y*cp+Z*sp,D=Z*cp-y*sp;
   const s=163*zoom/(1-D*.056);
   return [W*.5+s*X,H*.465+s*Y,D];
  }
  const angle=(params.light??30)*PI/180;
  const lx=-.85*cos(angle),ly=-.527,lz=.85*sin(angle),hlen=hypot(lx,ly,1+lz);
  const metal=view===1?0:(params.metal??68)/100,rough=view===1?.67:.09+.87*(params.rough??32)/100;
  const alpha2=rough**4,k=(rough+1)**2/8;
  function shade(poly,color){
   const [a,b,c,d]=poly;
   const u=c[0]-a[0],v=c[1]-a[1],w=(c[2]-a[2])*163*zoom;
   const U=d[0]-b[0],V=d[1]-b[1],Z=(d[2]-b[2])*163*zoom;
   let x=v*Z-w*V,y=w*U-u*Z,z=u*V-v*U;
   const mag=hypot(x,y,z)*(z<0?-1:1)||1;x/=mag;y/=mag;z/=mag;
   const light=max(0,x*lx+y*ly+z*lz);
   const half=max(0,(x*lx+y*ly+z*(1+lz))/hlen);
   const spec=alpha2/(PI*(half*half*(alpha2-1)+1)**2)*light/(4*(z*(1-k)+k)*(light*(1-k)+k));
   const rim=(1-z)**3;
   function channel(base){
    if(toon){
     const step=Math.round(light*(params.bands-1))/(params.bands-1);
     return min(255,Math.round(255*Math.sqrt(base*(.34+.66*step)+(half>.975?.38:0))));
    }
    if(view===1)base=.7;
    const fresnel=.04*(1-metal)+base*metal;
    const studio=.19+.28*(1-y)+.6*rim;
    const glow=base*(.13+.98*light)*(1-.74*metal)+fresnel*(studio+spec*2.5)+rim*.06;
    return min(255,Math.round(255*Math.sqrt(glow/(.72+.48*glow))));
   }
   return (255<<24)|(channel(color[2])<<16)|(channel(color[1])<<8)|channel(color[0]);
  }
  depth.fill(-Infinity);rgba.fill(0);ids.fill(0);
  const wire=view===0;ctx.clearRect(0,0,W,H);ctx.beginPath();
  let i=0;
  for(const [vertices,color] of faces){
   const p=vertices.map(project);
   if(wire){
    if(i++%3===0){ctx.moveTo(...p[0]);for(const point of p.slice(1))ctx.lineTo(...point)}
    continue;
   }
   const rgb=shade(p,color),group=1+[red,black,blue,silver,glass].indexOf(color);
   triangle(p[0],p[1],p[2],rgb,group);triangle(p[0],p[2],p[3],rgb,group);
  }
  if(wire){ctx.strokeStyle='#153bf4a8';ctx.lineWidth=1.25;ctx.stroke()}
  else{
   if(toon){
    const line=params.line,period=17-params.dots*.105;
    for(let k=0;k<ids.length;k++)if(ids[k]){
     const x=k%W,y=(k/W)|0;
     if(line&&[k-line,k+line,k-line*W,k+line*W].some(j=>ids[j]!==ids[k]||Math.abs(depth[k]-depth[j])>.2))rgba[k]=0xff141313;
     else if(params.dots&&((x+y)%period-period/2)**2+((x-y)%period)**2<params.dots*.084)rgba[k]=0xff24180f;
    }
   }
   ctx.putImageData(pixels,0,0);
  }
  c.save();c.scale(canvas.width/W,canvas.height/H);
  c.beginPath();c.ellipse(W/2,H*.91,270*zoom,22,0,0,PI*2);c.fillStyle='#17120e21';c.fill();
  if(toon&&params.offset){
   c.globalAlpha=.6;
   for(const dir of [-1,1]){
    ctx.globalCompositeOperation='source-in';ctx.fillStyle=dir<0?'#ff2910':'#003aff';ctx.fillRect(0,0,W,H);
    c.drawImage(buffer,dir*params.offset,0);
   }
   ctx.globalCompositeOperation='source-over';ctx.putImageData(pixels,0,0);c.globalAlpha=1;
  }
  c.drawImage(buffer,0,0);c.restore();
 }
 return {draw,reset,zoom(delta){zoom=max(.55,min(1.48,zoom+delta))},rotate(x,y){yaw+=x;pitch=max(-1.35,min(1.35,pitch+y))}};
})();
