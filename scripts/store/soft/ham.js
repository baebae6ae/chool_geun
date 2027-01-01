// 말랑 햄스터: 털을 매 프레임 한 올씩 그리고, 몸·볼·귀는 용수철로 출렁인다. 단위: 1080 정사각, 바닥 y=880
const G=880,CX=540,H=560,HW=322,C=document.querySelector('canvas'),c=C.getContext('2d');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
let sd=7;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
const halfW=h=>{if(h>=1||h<=0)return 0;const m=.4;return h>m?HW*Math.pow(1-Math.pow((h-m)/(1-m),2.25),1/2.05):HW*Math.pow(1-Math.pow((m-h)/m,3.2),1/2.7)};
const noise=(x,y)=>Math.sin(x*.031+y*.017)*.5+Math.sin(x*.013-y*.043+2)*.5;
const WH=[255,249,238],AP=[247,193,130],DK=[229,154,92];
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
function tone(x,h){ // 털 무늬: 주둥이·볼 아래·배는 하양, 이마 가운데 하얀 줄
  const n=noise(x,h*H)*.1,e=(cx,ch,rx,rh)=>1-Math.hypot((x-cx)/rx,(h-ch)/rh)+n;
  const ax=Math.abs(x);
  const w=Math.max(sm(-.16,.16,e(0,.385,118,.125)),sm(-.16,.16,1-Math.hypot((ax-170)/120,(h-.3)/.12)+n),sm(-.12,.2,e(0,.06,250,.25)),sm(-.4,.5,1-ax/(40*(1-sm(.42,.86,h))+4))*sm(.84,.64,h)*(h>.4?1:0));
  const d=sm(.55,1.02,h)*.75+sm(210,320,ax)*.35*sm(.2,.5,h);
  return mix(mix(AP,DK,cl(d)),WH,cl(w));
}
const hairs=[];
for(let i=0;i<46000;i++){const h=rnd(),x=(rnd()*2-1)*HW,w=halfW(h);if(Math.abs(x)>w-2)continue;
  const nx=x/HW,ny=(h-.44)/.56,rr=Math.hypot(nx,ny);
  // 결: 코에서 바깥으로, 아래로 눕는다
  let dx=x*.9,dy=(.40-h)*H*.75+120;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const j=(rnd()-.5)*.7,cs=Math.cos(j),sn=Math.sin(j);
  const edge=sm(.72,1,Math.abs(x)/Math.max(30,w));
  hairs.push({x,h,dx:dx*cs-dy*sn,dy:dx*sn+dy*cs,l:lerp(18,31,rnd())*(1+.1*edge)*(h>.3&&h<.48&&Math.abs(x)<100?.6:1),w:lerp(1.2,2.5,rnd()),b:(rnd()-.5)*.1,cu:(rnd()-.5)*9,tone:tone(x,h),rr});}
// 가장자리 솜털
for(let i=0;i<5200;i++){const h=.015+rnd()*.98,s=rnd()<.5?-1:1,x=s*(halfW(h)-rnd()*10),ny=(h-.42)/.58;const a=Math.atan2(-ny*1.0,s*Math.abs(x)/HW)+(rnd()-.5)*.9;
  let dx=Math.cos(a),dy=Math.sin(a)+.55;const L=Math.hypot(dx,dy);hairs.push({x,h,dx:dx/L,dy:dy/L,l:lerp(10,21,rnd()),w:lerp(.9,1.7,rnd()),b:rnd()*.1,cu:(rnd()-.5)*9,tone:tone(x,h),rr:1});}
hairs.sort((a,b)=>a.h-b.h);
/* ── 시간표 ── */
const pulse=(t,a,d)=>t<a||t>a+d?0:Math.sin((t-a)/d*Math.PI);
const key=(t,ks)=>{let i=0;while(i<ks.length-1&&t>=ks[i+1][0])i++;if(i===ks.length-1)return ks[i][1];const[a,b]=[ks[i],ks[i+1]];const k=sm(a[0],b[0],t);return lerp(a[1],b[1],k)};
const WALK=[.1,2.3];
function target(t){
  const o={px:0,jy:0,sy:1,lean:0,tx:0,ty:0,puff:0,open:1,eye:'o',mouth:'w',arm:'rest',coin:0,chew:0,ear:0,sx:0};
  // 1. 뒤뚱뒤뚱 걸어와서 철퍼덕
  if(t<WALK[1]){const k=(t-WALK[0])/(WALK[1]-WALK[0]);o.px=lerp(-760,0,cl(k));const p=(t-WALK[0])*Math.PI*3.1;o.lean=Math.sin(p)*.13;o.jy=Math.abs(Math.sin(p))*26;o.sy=1+.05*Math.cos(p*2);o.tx=.55;o.arm='walk';o.ph=p}
  else if(t<4.3){o.tx=key(t,[[2.3,.5],[2.7,0],[3.1,0],[3.35,-.15]]);o.lean=key(t,[[3.05,0],[3.35,.15],[4.0,.15],[4.25,0]]);o.ear=pulse(t,3.3,.16)+pulse(t,3.55,.16);o.ty=key(t,[[2.3,0],[2.7,.15]])}
  // 2. 동전 오물오물 → 볼 빵빵
  else if(t<9.2){const e=t-4.3;o.arm='hold';o.ty=key(e,[[0,.1],[.35,-.22],[3.3,-.22],[3.6,.1]]);o.coin=key(e,[[0,1],[.01,1]]);
    const bites=[.6,1.25,1.9,2.55];const n=bites.filter(b=>e>b).length;o.coinLeft=4-n;o.chew=e>.6&&e<3.35?1:0;o.puff=n*.26+(e>3.35?.06:0);o.sy=1-.035*bites.reduce((a,b)=>a+pulse(e,b-.06,.16),0);if(n>=4)o.arm=e<3.5?'mouth':'rest';
    if(e>3.5){o.tx=key(e,[[3.7,0],[3.95,.5],[4.3,.5],[4.55,-.5],[4.9,0]])}}
  // 3. 녹아내림 → 벌떡 → 폴짝폴짝
  else if(t<11.5){const e=t-9.2;o.sy=key(e,[[0,1],[.9,.6],[2.2,.58]]);o.eye=e>.35?'sleep':'o';o.mouth='flat';o.ty=key(e,[[0,0],[.9,-.25]]);o.arm='flop';o.sy+=.018*Math.sin(e*3.4);o.puff=key(e,[[0,1.1],[.5,.25]])}
  else{const e=t-11.5;o.eye=e<.34?'big':'happy';o.mouth=e<.2?'w':'open';o.arm='up';const P=.52,q=(e-.3)/P,f=q-Math.floor(q);if(q>=0&&q<5){o.jy=Math.sin(f*Math.PI)*130;o.sy=1+.13*Math.sin(f*Math.PI)-.16*(f<.12||f>.9?1:0);o.lean=.1*(Math.floor(q)%2?1:-1)*Math.sin(f*Math.PI)}else o.sy=e<.3?1.14:1;o.ear=.5*Math.sin(e*12);o.wave=e}
  for(const b of [2.75,2.95,3.9,7.95,8.45])if(t>=b&&t<b+.13)o.open=Math.abs((t-b)/.13*2-1);
  return o}
/* ── 용수철 ── */
const mk=(x=0)=>({x,v:0}),sp=(s,to,k,d,dt)=>{s.v+=((to-s.x)*k-s.v*d)*dt;s.x+=s.v*dt};
let st,tm;const reset=()=>{tm=0;st={sy:mk(1),lean:mk(),top:mk(-760),tx:mk(),ty:mk(),puff:mk(),ch:mk(),ear:mk(),hx:[mk(-90),mk(90)],hy:[mk(.17),mk(.17)]}};reset();
const handT=(o,i,t)=>{const s=i?1:-1;switch(o.arm){case'hold':return[s*72,.285+.008*Math.sin(t*50)];case'mouth':return[s*40,.335];case'walk':return[s*150+22*Math.sin(o.ph+i*Math.PI),.24];case'flop':return[s*150,.16];case'up':return[s*312,.6+.05*Math.sin(t*22+i)];default:return[s*82,.185]}};
function adv(t){const dt=1/240;while(tm<t-1e-6){const o=target(tm);if(Math.abs(tm-WALK[1])<dt*.6)st.sy.v-=5.2;
  sp(st.sy,o.sy,330,10.5,dt);sp(st.lean,o.lean,170,11,dt);sp(st.top,o.px,210,10,dt);sp(st.tx,o.tx,110,15,dt);sp(st.ty,o.ty,110,14,dt);sp(st.puff,o.puff,260,11,dt);sp(st.ch,o.jy+(st.sy.x-1)*300,260,8,dt);sp(st.ear,o.ear,500,16,dt);
  for(const i of[0,1]){const h=handT(o,i,tm);sp(st.hx[i],h[0],300,19,dt);sp(st.hy[i],h[1],300,19,dt)}tm+=dt}}
/* ── 그리기 ── */
const css=(a,l)=>{const d=Math.max(0,1-l);return `rgb(${cl(a[0]*(l+d*.62),0,255)|0},${cl(a[1]*(l+d*.12),0,255)|0},${cl(a[2]*(l-d*.35),0,255)|0})`};
function ball(x,y,rx,ry,a,b,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,0,rx,ry,0,0,7);const g=c.createRadialGradient(-rx*.3,-ry*.4,rx*.1,0,0,Math.max(rx,ry)*1.05);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.restore()}
function glow(x,y,rx,ry,col,al){c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(.55,`rgba(${col},${al*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
function bg(){let g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#ffe9c9');g.addColorStop(.7,'#ffdcae');c.fillStyle=g;c.fillRect(0,0,1080,1080);glow(250,180,620,520,'255,255,245',.85);g=c.createLinearGradient(0,770,0,1080);g.addColorStop(0,'#eab983');g.addColorStop(.12,'#e2aa70');g.addColorStop(1,'#cf9255');c.fillStyle=g;c.fillRect(0,790,1080,290);glow(540,790,900,26,'255,236,205',.7)}
window.draw=(t)=>{
  if(t<tm)reset();adv(t);const o=target(t),s=st;
  const sy=s.sy.x,sx=Math.pow(1/Math.max(.4,sy),.62),lag=cl(s.top.x-o.px,-130,130),chy=cl(s.ch.x-(o.jy+(sy-1)*300),-34,34),pf=s.puff.x,turn=s.tx.x,nod=s.ty.x;
  const chew=o.chew?Math.sin(t*52):0,br=.008*Math.sin(t*3.2);
  // 몸 위의 점 하나가 어디로 가는지: 볼 → 고개 → 눌림 → 기울기 → 늦게 따라오는 윗몸
  const W=(x,h)=>{const ax=Math.abs(x),sg=x<0?-1:1;
    const q=Math.exp(-(((ax-232)/105)**2+((h-.345)/.2)**2));x+=sg*q*(pf*92+chew*4*sg);let y=h*H+q*(-chy*.95+chew*5*sg);
    const low=Math.exp(-(((h-.12)/.16)**2));y+=-chy*.28*low;
    const nx=x/HW,ny=(h-.44)/.56,z=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));const up=sm(.1,.4,h);x+=turn*z*92*up;y-=nod*z*70*up;
    const hh=cl(h,0,1.15);x*=sx*(1+(1-sy)*.3*(1-hh)+br);y*=sy*(1+br);
    const L=s.lean.x*(.55+.6*hh),cs=Math.cos(L),sn=Math.sin(L);const X=x*cs+y*sn,Y=y*cs-x*sn;
    return[CX+o.px+X+lag*.62*hh*hh,G-o.jy-Y]};
  bg();
  const air=o.jy/130;glow(CX+o.px,G+8,(330*sx)*(1-.25*air),44*(1-.3*air),'120,66,28',.55*(1-.45*air));
  // 발
  for(const g of[-1,1]){const lift=o.arm==='walk'?Math.max(0,Math.sin(o.ph)*g)*26:0;const[x,y]=W(g*104,.012);const fy=y-lift+8;ball(x+g*4,fy,50,25,'#ffd0c4','#f09c90');for(const k of[-1,0,1])ball(x+g*4+k*24,fy+9,13.5,12.5,'#ffd9cf','#f2a598')}
  // 귀
  for(const g of[-1,1]){const[x,y]=W(g*176,.87);const a=s.lean.x+g*(.42+.28*s.ear.x)+lag*.0016-chy*.006*g,R=78;c.save();c.translate(x,y);c.rotate(a);c.scale(1,cl(1-.0*sy));
    sd=g>0?11:23;const f=(n,r0,col,len)=>{for(let i=0;i<n;i++){const an=rnd()*6.283,r=Math.sqrt(rnd())*r0,px=Math.cos(an)*r,py=Math.sin(an)*r*.98-22;const sh=.92+.12*(-py/90)+(rnd()-.5)*.1;c.fillStyle=css(col,sh);const dx=Math.cos(an)*len,dy=Math.sin(an)*len-3;c.beginPath();c.moveTo(px-dy*.1,py+dx*.1);c.quadraticCurveTo(px+dx*.6,py+dy*.5,px+dx,py+dy);c.quadraticCurveTo(px+dx*.4,py+dy*.6,px+dy*.1,py-dx*.1);c.fill()}};
    c.fillStyle='#dc9a60';c.beginPath();c.ellipse(0,-22,R,R*.98,0,0,7);c.fill();f(1500,R,[232,164,104],20);const q=c.createRadialGradient(0,-14,6,0,-20,56);q.addColorStop(0,'#ffb9ad');q.addColorStop(.75,'#ffc9bb');q.addColorStop(1,'rgba(255,205,185,0)');c.fillStyle=q;c.beginPath();c.ellipse(0,-18,54,56,0,0,7);c.fill();c.restore()}
  // 몸 밑색
  c.beginPath();for(let i=0;i<=40;i++){const h=.004+i/40*.992,p=W(halfW(h)-5,h);i?c.lineTo(...p):c.moveTo(...p)}for(let i=40;i>=0;i--){const h=.004+i/40*.992;c.lineTo(...W(-halfW(h)+5,h))}c.closePath();c.fillStyle='#eeb27a';c.fill();
  // 하얀 털 자리는 밑색도 하얗게 (털 사이로 주황 점이 비치지 않게)
  for(const[x0,h0,r0,r1]of[[0,.385,105,62],[0,.16,215,95],[-165,.3,95,58],[165,.3,95,58],[0,.55,26,110]]){const[x,y]=W(x0,h0);c.save();c.translate(x,y);c.rotate(s.lean.x);c.beginPath();c.ellipse(0,0,r0*sx,r1*sy,0,0,7);c.fillStyle='#fbeedd';c.fill();c.restore()}
  // 털
  for(const q of hairs){const[x,y]=W(q.x,q.h);const nx=q.x/HW,ny=(q.h-.44)/.56;const ax=Math.abs(q.x);
    const cq=Math.exp(-(((ax-225)/95)**2+((q.h-.35)/.15)**2));
    let l=1.02+.1*(-nx*.55+ny*.75)-.2*Math.pow(q.rr,3.4)*(ny<.3?1:.45)+cq*(.05+.07*pf)*(q.h>.33?1:-.7)+q.b-.17*sm(.16,0,q.h);
    const k=q.l,tx=x+q.dx*k-lag*.05,ty=y+q.dy*k+chy*.12,px=-q.dy*q.w,py=q.dx*q.w,mx=x+q.dx*k*.5+px*q.cu*.25,my=y+q.dy*k*.5+py*q.cu*.25;
    c.fillStyle=css(q.tone,l);c.beginPath();c.moveTo(x-px,y-py);c.quadraticCurveTo(mx-px,my-py,tx,ty);c.quadraticCurveTo(mx+px,my+py,x+px,y+py);c.fill()}
  // 볼 홍조
  for(const g of[-1,1]){const[x,y]=W(g*205,.375);glow(x,y,74+pf*16,50+pf*10,'255,120,105',.42)}
  // 얼굴
  const F=(x,h)=>W(x,h);const rot=s.lean.x*.9;
  const eR=47*(o.eye==='big'?1.2:1);
  for(const g of[-1,1]){const[x,y]=F(g*126,.515);c.save();c.translate(x,y);c.rotate(rot);c.lineCap='round';
    if(o.eye==='sleep'||o.eye==='happy'||o.open<.3){c.strokeStyle='#3a1f16';c.lineWidth=11;c.beginPath();o.eye==='happy'?c.arc(0,20,38,Math.PI*1.13,Math.PI*1.87):c.arc(0,-20,38,Math.PI*.17,Math.PI*.83);c.stroke()}
    else{const op=Math.max(.07,o.open)*Math.pow(sy,.3);c.fillStyle='rgba(255,246,230,.75)';c.beginPath();c.ellipse(0,0,eR+6,(eR+7)*op,0,0,7);c.fill();c.save();c.beginPath();c.ellipse(0,0,eR,(eR+2)*op,0,0,7);c.clip();let q=c.createLinearGradient(0,-eR,0,eR);q.addColorStop(0,'#150a07');q.addColorStop(.55,'#2c1610');q.addColorStop(1,'#70402a');c.fillStyle=q;c.fillRect(-90,-90,180,180);glow(0,eR*.78,eR*.8,eR*.45,'214,138,92',.7);const lx=turn*7,ly=-nod*6;c.fillStyle='#fff';c.beginPath();c.ellipse(-15+lx,(-18+ly)*op,15.5,17*op,-.3,0,7);c.fill();c.beginPath();c.arc(17+lx,(15+ly)*op,6.5,0,7);c.fill();c.globalAlpha=.55;c.beginPath();c.arc(20+lx,(-16+ly)*op,4,0,7);c.fill();c.restore()}
    c.restore()}
  const[nX,nY]=F(chew*2,.425+(o.chew?.004*Math.sin(t*52+1):0));c.save();c.translate(nX,nY);c.rotate(rot);c.lineCap='round';c.lineJoin='round';
  c.strokeStyle='#8a4b3a';c.lineWidth=5.5;
  if(o.mouth==='open'){const m=1+.12*Math.sin(t*12);c.beginPath();c.moveTo(-35,20);c.quadraticCurveTo(0,30,35,20);c.quadraticCurveTo(36,72*m,0,76*m);c.quadraticCurveTo(-36,72*m,-35,20);c.closePath();c.fillStyle='#a33f45';c.fill();c.save();c.clip();glow(0,74*m,34,28,'255,140,140',1);c.fillStyle='#fffdf6';c.beginPath();c.roundRect(-11,16,10.5,19,4);c.roundRect(.5,16,10.5,19,4);c.fill();c.restore();c.stroke()}
  else if(o.mouth==='flat'){c.beginPath();c.moveTo(-13,27);c.quadraticCurveTo(0,22,13,27);c.stroke()}
  else{const m=o.chew?6*Math.sin(t*52):0;c.beginPath();c.moveTo(0,10);c.lineTo(0,18);c.moveTo(-25,16+m*.4);c.quadraticCurveTo(-13,36+m,0,18);c.quadraticCurveTo(13,36-m,25,16-m*.4);c.stroke()}
  ball(0,0,15,10.5,'#ffb4ad','#e8736f');c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-4,-4,4.5,2.4,-.3,0,7);c.fill();c.restore();
  // 수염
  c.strokeStyle='rgba(150,100,70,.38)';c.lineWidth=2;for(const g of[-1,1])for(const k of[-1,0,1]){const[a,b]=F(g*98,.415+k*.016),[d,e]=F(g*(225+pf*28),.43+k*.05);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+d)/2,(b+e)/2-9,d+g*26,e+chy*.5+(o.chew?3*Math.sin(t*50+k):0));c.stroke()}
  // 동전 과자
  if(o.coin&&o.coinLeft>0){const[x,y]=W(0,s.hy[0].x+.005);const R=80;c.save();c.translate(x,y+4);c.rotate(rot+.04*Math.sin(t*50));c.beginPath();c.arc(0,0,R,0,7);c.clip();const n=4-o.coinLeft;c.beginPath();c.rect(-100,-100+n*34,200,240);for(let i=-3;i<4;i++){void 0}c.clip('nonzero');ball(0,0,R,R,'#ffe58f','#f0b02f');c.strokeStyle='#c98516';c.lineWidth=6;c.beginPath();c.arc(0,0,R-4,0,7);c.stroke();c.lineWidth=3;c.beginPath();c.arc(0,0,R-15,0,7);c.stroke();c.fillStyle='#b87412';c.font='72px Jua';c.textAlign='center';c.fillText('₩',0,26);c.restore();
    sd=(t*30|0)*31+5;if(o.chew)for(let i=0;i<5;i++){c.fillStyle='#f0bd4b';c.beginPath();c.arc(x+(rnd()-.5)*110,y-40+rnd()*130,2.5+rnd()*3.5,0,7);c.fill()}}
  // 팔: 짧고 통통한 물방울 모양. 어깨 쪽은 몸 털에 녹아든다
  for(const i of[0,1]){const g=i?1:-1,up=o.arm==='up',[ax,ay]=W(g*(up?258:o.arm==='hold'||o.arm==='mouth'?138:172),up?.43:.25),[hx,hy]=W(s.hx[i].x,s.hy[i].x);const a=Math.atan2(hy-ay,hx-ax),len=Math.hypot(hx-ax,hy-ay),ca=Math.cos(a),sa=Math.sin(a);
    if(!up)glow((ax+hx)/2+4,(ay+hy)/2+26,len*.5+44,44,'150,80,35',.3);
    ball(hx+ca*10,hy+sa*10,22,20,'#ffd6cb','#f0a093',a);for(const k of[-1,0,1])ball(hx+ca*(k?25:29)-sa*k*12.5,hy+sa*(k?25:29)+ca*k*12.5,9,7.5,'#ffded4','#f3aa9d',a);
    sd=i?91:57;const list=[];for(let n=0;n<2100;n++){const u=rnd()*1.02-.02,v=rnd()*2-1,wd=(u<.35?lerp(34,46,Math.sin(u/.35*1.57)):lerp(46,25,sm(.35,1,u)));const wr=u<.3?Math.sqrt(Math.max(0,1-Math.pow((.3-u)/.33,2))):1;list.push([u,v,wd*wr,rnd(),rnd(),rnd()])}
    list.sort((p,q)=>q[0]-p[0]);
    for(const[u,v,wd,r1,r2,r3]of list){const vv=v*Math.sqrt(1-Math.pow(cl(u-.72,0,1)/.5,2)),bx=ax+ca*len*u-sa*vv*wd,by=ay+sa*len*u+ca*vv*wd;const side=ca*vv;const sh=1.05-.15*side-.1*vv*vv+(r1-.5)*.09;const aa=a+(r2-.5)*.7+v*.35,l=lerp(11,21,r3),w=1.35;
      const col=mix(mix(AP,DK,.1),[252,226,190],sm(.5,1,u)*.55);c.globalAlpha=sm(-.03,.16,u);c.fillStyle=css(col,sh);c.beginPath();c.moveTo(bx+Math.sin(aa)*w,by-Math.cos(aa)*w);c.lineTo(bx+Math.cos(aa)*l,by+Math.sin(aa)*l);c.lineTo(bx-Math.sin(aa)*w,by+Math.cos(aa)*w);c.fill()}c.globalAlpha=1}
};
window.END=14.4;
