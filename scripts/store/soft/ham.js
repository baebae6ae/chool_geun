// 말랑 햄스터: 털을 매 프레임 한 올씩 그리고, 몸·볼·귀는 용수철로 출렁인다. 단위: 1080 정사각, 바닥 y=880
const G=880,CX=540,H=560,HW=322,C=document.querySelector('canvas');
let c=C.getContext('2d');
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
/* 걷기: 발은 디딘 자리에 붙어 있고 번갈아 한 발씩만 옮긴다. 몸은 두 발의 가운데를 따라간다 */
const N=9,TD=.25,W0=.05,WE=W0+N*TD,fx=j=>j<0?-800:-800+800*(1-Math.pow(1-(j+1)/N,1.35));
function feet(t){const q=(t-W0)/TD,j=Math.floor(q),f=q-j,r=[0,0],l=[0,0];for(const i of[0,1]){let last=-1;for(let k=0;k<N;k++)if(k%2===i&&k<j)last=k;r[i]=fx(last);if(j>=0&&j<N&&j%2===i){const e=sm(.05,.95,f);r[i]=lerp(fx(last),fx(j),e);l[i]=Math.sin(Math.PI*e)*34}}if(j>=N){r[0]=r[1]=0}return{r,l,j,f}}
const CATCH=4.95,BITE=[5.5,6.3,7.05,7.75],MELT=9.7,POP=12.3,HOP=.62,H0=POP+.5,NH=4;
function target(t){
  const o={px:0,jy:0,sy:1,lean:0,tx:0,ty:0,puff:0,open:1,happy:0,mouth:'w',arm:'rest',chew:0,ear:0,sniff:0,fx:null,coinLeft:0,coinY:0,big:0};
  if(t<WE){const w=feet(t),s=w.j%2?-1:1;o.fx=w;o.px=(w.r[0]+w.r[1])/2;const a=w.j>=0&&w.j<N?Math.sin(Math.PI*w.f):0;o.lean=s*.085*a+.03;o.jy=10*a;o.sy=1+.035*(a-.5);o.tx=.5;o.arm='walk';o.sw=s*a}
  else if(t<4.35){const e=t-WE;o.sy=e<.14?.9:1;o.tx=key(t,[[WE,.5],[WE+.35,.05],[3.15,0],[3.45,-.18]]);o.ty=key(t,[[WE,0],[WE+.4,.12]]);o.lean=key(t,[[3.1,0],[3.45,.14],[4.0,.14],[4.35,0]]);o.ear=pulse(t,3.4,.18)+pulse(t,3.68,.18);o.sniff=pulse(t,2.7,.5)}
  else if(t<MELT){ // 하늘에서 떨어진 동전을 받아서 오물오물
    o.tx=0;o.ty=key(t,[[4.35,.1],[4.55,.42],[4.8,.42],[CATCH+.12,-.05],[5.35,-.12]]);o.arm=t<4.45?'rest':t<CATCH?'reach':'hold';o.big=t>4.5&&t<5.1?1:0;
    const n=BITE.filter(b=>t>b).length;o.coinLeft=t>4.45?4-n:0;o.coinY=t<CATCH?900*(1-Math.pow(cl((t-4.5)/(CATCH-4.5)),2)):0;
    if(t>CATCH&&t<CATCH+.1)o.sy=.93;
    for(const b of BITE){const d=pulse(t,b-.2,.34);o.ty-=.28*d;o.sy-=.03*d;if(t>b+.12&&t<b+.62)o.chew=1}
    o.puff=n*.25;if(n>=4){o.arm=t<BITE[3]+.3?'mouth':'rest';if(t>8.35){o.chew=0;o.tx=key(t,[[8.4,0],[8.6,.42],[8.95,.42],[9.2,-.42],[9.5,-.42],[9.7,0]]);o.ty=0}}
  }
  else if(t<POP){const e=t-MELT;o.sy=key(e,[[0,1],[.15,1.03],[1.15,.68],[2.6,.66]])+.014*Math.sin(e*3)*sm(1,1.4,e);o.open=key(e,[[0,1],[.35,.55],[.75,.5],[1.15,0],[2.36,0],[2.42,1]]);o.big=e>2.36?1:0;o.ear=e>2.36?1:-.5*sm(.2,1,e);o.mouth=e<2.36?'flat':'w';o.ty=key(e,[[0,0],[1,-.22],[2.34,-.22],[2.44,.1]]);o.arm=e>.35?'flop':'rest';o.puff=key(e,[[0,1],[.7,.3],[2.3,.18]])}
  else{const e=t-H0,q=e/HOP,k=Math.floor(q),f=q-k;o.arm='up';o.mouth='open';o.happy=1;
    if(e<0){const u=t-POP;o.sy=u<.24?1.12:.86;o.happy=u>.2?1:0;o.open=u>.2?0:1;o.mouth=u<.12?'w':'open';if(u<.05)o.arm='flop'}
    else if(k<NH){o.open=0;const a=cl((f)/.66);if(f<.66){o.jy=4*a*(1-a)*[135,135,120,80][k];o.sy=1+.1*(1-Math.abs(a*2-1))*(a<.5?1:.7)}else o.sy=.87;o.lean=(k%2?-1:1)*.085*Math.sin(Math.PI*a);o.ear=.35*Math.sin(Math.PI*a)}
    else{const u=e-NH*HOP;o.open=u>.45?1:0;o.happy=u>.45?0:1;o.arm=u>.35?'rest':'up';o.mouth=u>.5?'w':'open';o.lean=key(u,[[.5,0],[.8,-.1]])}}
  for(const b of [2.75,2.98,3.95,8.05,9.0])if(t>=b&&t<b+.1)o.open=0;
  return o}
/* ── 용수철 ── */
const mk=(x=0)=>({x,v:0}),sp=(s,to,k,d,dt)=>{s.v+=((to-s.x)*k-s.v*d)*dt;s.x+=s.v*dt};
let st,tm;const reset=()=>{tm=0;st={sy:mk(1),lean:mk(),top:mk(-800),tx:mk(.5),ty:mk(),puff:mk(),ch:mk(),ear:mk(),op:mk(1),hp:mk(),big:mk(),jaw:mk(),hx:[mk(-100),mk(100)],hy:[mk(.19),mk(.19)],sx:[mk(-172),mk(172)],sh:[mk(.25),mk(.25)],an:[mk(.4),mk(Math.PI-.4)]}};reset();
const handT=(o,i,t)=>{const s=i?1:-1;switch(o.arm){case'hold':return[s*74,.285];case'reach':return[s*112,.335];case'mouth':return[s*46,.34];case'walk':return[s*104+18*o.sw,.2+.018*o.sw*s];case'flop':return[s*128,.13];case'up':return[s*305,.6+.02*Math.sin(t*14+i*2)];default:return[s*88,.19]}};
const shT=(o,i)=>{const s=i?1:-1;return o.arm==='up'?[s*256,.42]:o.arm==='hold'||o.arm==='mouth'||o.arm==='reach'?[s*146,.255]:[s*172,.25]};
function adv(t){const dt=1/240;while(tm<t-1e-6){const o=target(tm);
  sp(st.sy,o.sy,300,13.5,dt);sp(st.lean,o.lean,190,17,dt);sp(st.top,o.px,260,15,dt);sp(st.tx,o.tx,120,19,dt);sp(st.ty,o.ty,170,20,dt);sp(st.puff,o.puff,200,13,dt);sp(st.ch,o.jy+(st.sy.x-1)*300,280,12,dt);sp(st.ear,o.ear,420,18,dt);
  sp(st.op,o.open,2600,92,dt);sp(st.hp,o.happy,900,58,dt);sp(st.big,o.big,300,26,dt);sp(st.jaw,o.chew?1:0,300,34,dt);
  for(const i of[0,1]){const h=handT(o,i,tm),q=shT(o,i);sp(st.hx[i],h[0],260,23,dt);sp(st.hy[i],h[1],260,23,dt);sp(st.sx[i],q[0],200,26,dt);sp(st.sh[i],q[1],200,26,dt);/* 팔 방향은 가까운 쪽으로 부드럽게 돈다 */const dx=st.hx[i].x-st.sx[i].x,dy=(st.sh[i].x-st.hy[i].x)*H;if(Math.hypot(dx,dy)>34){const w=Math.atan2(dy,dx),d=Math.atan2(Math.sin(w-st.an[i].x),Math.cos(w-st.an[i].x));sp(st.an[i],st.an[i].x+d,620,50,dt)}}tm+=dt}}
/* ── 그리기 ── */
const css=(a,l)=>{const d=Math.max(0,1-l);return `rgb(${cl(a[0]*(l+d*.62),0,255)|0},${cl(a[1]*(l+d*.12),0,255)|0},${cl(a[2]*(l-d*.35),0,255)|0})`};
function ball(x,y,rx,ry,a,b,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.beginPath();c.ellipse(0,0,rx,ry,0,0,7);const g=c.createRadialGradient(-rx*.3,-ry*.4,rx*.1,0,0,Math.max(rx,ry)*1.05);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.restore()}
function glow(x,y,rx,ry,col,al){c.save();c.translate(x,y);c.scale(rx,ry);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(.55,`rgba(${col},${al*.55})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
function bg(){let g=c.createLinearGradient(0,0,0,1080);g.addColorStop(0,'#ffe9c9');g.addColorStop(.7,'#ffdcae');c.fillStyle=g;c.fillRect(0,0,1080,1080);glow(250,180,620,520,'255,255,245',.85);g=c.createLinearGradient(0,770,0,1080);g.addColorStop(0,'#eab983');g.addColorStop(.12,'#e2aa70');g.addColorStop(1,'#cf9255');c.fillStyle=g;c.fillRect(0,790,1080,290);glow(540,790,900,26,'255,236,205',.7)}
window.draw=(t)=>{
  if(t<tm)reset();adv(t);const o=target(t),s=st;
  const sy=s.sy.x,sx=Math.pow(1/Math.max(.4,sy),.62),lag=cl(s.top.x-o.px,-130,130),chy=cl(s.ch.x-(o.jy+(sy-1)*300),-34,34),pf=s.puff.x,turn=s.tx.x,nod=s.ty.x;
  const chew=s.jaw.x*Math.sin(t*44),br=.008*Math.sin(t*3.2);
  // 몸 위의 점 하나가 어디로 가는지: 볼 → 고개 → 눌림 → 기울기 → 늦게 따라오는 윗몸
  const W=(x,h)=>{const ax=Math.abs(x),sg=x<0?-1:1;
    const q=Math.exp(-(((ax-232)/105)**2+((h-.345)/.2)**2));x+=sg*q*(pf*92+chew*3*sg);let y=h*H+q*(-chy*.95+chew*3.5*sg);
    const low=Math.exp(-(((h-.12)/.16)**2));y+=-chy*.28*low;
    const nx=x/HW,ny=(h-.44)/.56,z=Math.sqrt(Math.max(0,1-nx*nx-ny*ny));const up=sm(.1,.4,h);x+=turn*z*92*up;y-=nod*z*70*up;
    const hh=cl(h,0,1.15);x*=sx*(1+(1-sy)*.3*(1-hh)+br);y*=sy*(1+br);
    const L=s.lean.x*(.55+.6*hh),cs=Math.cos(L),sn=Math.sin(L);const X=x*cs+y*sn,Y=y*cs-x*sn;
    return[CX+o.px+X+lag*.62*hh*hh,G-o.jy-Y]};
  bg();
  const air=o.jy/130;glow(CX+o.px,G+8,(330*sx)*(1-.25*air),44*(1-.3*air),'120,66,28',.55*(1-.45*air));
  // 발: 걸을 때는 디딘 자리에, 평소에는 몸 아래에
  for(const i of[0,1]){const g=i?1:-1;let x,y;if(o.fx){x=CX+o.fx.r[i]+g*100;y=G-o.fx.l[i]+4}else{[x,y]=W(g*102,.012);y+=6}const a=o.fx?-o.fx.l[i]*.006:0;c.save();c.translate(x,y);c.rotate(a);ball(0,0,50,25,'#ffd0c4','#f09c90');for(const k of[-1,0,1])ball(k*24,9,13.5,12.5,'#ffd9cf','#f2a598');c.restore()}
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
    let l=1.02+.1*(-nx*.55+ny*.75)-.2*Math.pow(q.rr,3.4)*lerp(1,.45,sm(0,.6,ny))+cq*(.05+.07*pf)*lerp(-.7,1,sm(.27,.39,q.h))+q.b-.17*sm(.16,0,q.h);
    const k=q.l,tx=x+q.dx*k-lag*.05,ty=y+q.dy*k+chy*.12,px=-q.dy*q.w,py=q.dx*q.w,mx=x+q.dx*k*.5+px*q.cu*.25,my=y+q.dy*k*.5+py*q.cu*.25;
    c.fillStyle=css(q.tone,l);c.beginPath();c.moveTo(x-px,y-py);c.quadraticCurveTo(mx-px,my-py,tx,ty);c.quadraticCurveTo(mx+px,my+py,x+px,y+py);c.fill()}
  // 볼 홍조
  for(const g of[-1,1]){const[x,y]=W(g*205,.375);glow(x,y,74+pf*16,50+pf*10,'255,120,105',.42)}
  // 눈: 몸과 같은 변형(W)을 거친 모양으로 그려서 함께 눌리고 돌아간다. 눈가 털이 가장자리를 덮는다
  const F=(x,h)=>W(x,h);const rot=s.lean.x*.9;const open=cl(s.op.x),hp=cl(s.hp.x),eS=1+.13*s.big.x;
  for(const g of[-1,1]){const ex=41*eS,ey=44*eS,x0=g*123,h0=.512;
    const shut=u=>(hp*2-1)*ey*.5*(1-u*u)-(hp*2-1)*ey*.18,full=u=>ey*Math.sqrt(Math.max(0,1-u*u));
    const k=Math.pow(open,.8),top=u=>lerp(shut(u)+6.5*(1-u*u*.7),full(u),k),bot=u=>lerp(shut(u)-6.5*(1-u*u*.7),-full(u),k);
    const[ox,oy]=W(x0,h0),cr=Math.cos(rot),sr=Math.sin(rot);/* 눈알은 단단하니 절반만 눌린다 */const P=(u,v)=>{const[a,b]=W(x0+u*ex,h0+v/H),lx=u*ex*Math.pow(sx,.5)*(1-.1*Math.abs(turn)),ly=-v*Math.pow(sy,.5);return[lerp(ox+lx*cr-ly*sr,a,.35),lerp(oy+lx*sr+ly*cr,b,.35)]};
    // 눈구멍 그늘
    glow(ox,oy-4,ex*1.55*sx,ey*(.75+.85*k)*sy,'138,72,34',.18+.3*k);
    const path=()=>{c.beginPath();for(let i=0;i<=24;i++){const u=-Math.cos(i/24*Math.PI);const p=P(u,top(u));i?c.lineTo(...p):c.moveTo(...p)}for(let i=24;i>=0;i--){const u=-Math.cos(i/24*Math.PI);c.lineTo(...P(u,bot(u)))}c.closePath()};
    c.save();c.shadowColor='rgba(70,32,16,.75)';c.shadowBlur=7;path();c.fillStyle='#2a140d';c.fill();c.restore();
    if(open>.06){c.save();path();c.clip();
      const q=c.createRadialGradient(ox-6,oy-12,4,ox,oy+4,ey*1.15);q.addColorStop(0,'#1a0c08');q.addColorStop(.62,'#25120c');q.addColorStop(.86,'#4a281a');q.addColorStop(1,'#2a140d');c.fillStyle=q;c.fillRect(ox-90,oy-90,180,180);
      glow(ox+4,oy+ey*.66*sy,ex*.72,ey*.36,'196,118,74',.62); // 아래에서 비치는 갈색
      glow(ox-6,oy-ey*.62*sy,ex*.95,ey*.42,'255,232,205',.3); // 위쪽에 넓게 비친 창
      glow(ox,oy-ey*1.02*sy,ex*1.25,ey*.34,'20,8,4',.75); // 눈꺼풀 그늘
      const hl=(u,v,r,a)=>{const[x,y]=P(u,v);glow(x,y,r*1.5*sx,r*1.62*sy,'255,253,248',a);c.save();c.globalAlpha=a*.9;c.fillStyle='#fffdf8';c.beginPath();c.ellipse(x,y,r*.82*sx,r*.92*sy,-.35,0,7);c.fill();c.restore()};
      hl(-.3+turn*.1,ey*.34,10.5,1);hl(.34+turn*.1,-ey*.36,4.2,.7);c.restore()}
    // 눈가 털
    sd=g>0?301:607;const list=[];for(let n=0;n<620;n++){const u=rnd()*2.16-1.08,up=rnd()<.55,uu=cl(u,-1,1);const off=lerp(5,1,k)+rnd()*11;const v=up?top(uu)+off*(1-.3*Math.abs(uu)):bot(uu)-off*(1-.3*Math.abs(uu));list.push([u+(Math.abs(u)>.85?Math.sign(u)*off/ex*.8:0),v,up,rnd(),rnd(),rnd()])}
    for(const[u,v,up,r1,r2,r3]of list){const bx=x0+u*ex,bh=h0+v/H,[x,y]=W(bx,bh);let dx=bx*.9,dy=(.4-bh)*H*.75+(up?150:95);const L=Math.hypot(dx,dy);const a=Math.atan2(dy,dx)+(r1-.5)*.8,l=(up?lerp(8,16,r2):lerp(9,17,r2))*(up?1:.9),w=1.15;const sh=(up?.9:.97)+(r3-.5)*.12;
      if((!up&&u*g<-.2&&r2>.5)||(up&&r2>.45+.55*k))continue;c.fillStyle=css(tone(bx,bh),sh);c.globalAlpha=.94;c.beginPath();c.moveTo(x+Math.sin(a)*w,y-Math.cos(a)*w);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.lineTo(x-Math.sin(a)*w,y+Math.cos(a)*w);c.fill()}c.globalAlpha=1}
  const[nX,nY]=F(chew*1.6,.425+.003*s.jaw.x*Math.sin(t*44+1)+.006*o.sniff*Math.sin(t*38));c.save();c.translate(nX,nY);c.rotate(rot);c.lineCap='round';c.lineJoin='round';
  glow(-20,26,34,24,'255,255,250',.6);glow(20,26,34,24,'255,255,250',.6);glow(0,48,40,16,'190,120,80',.28);c.strokeStyle='#8d5241';c.lineWidth=4.6;
  if(o.mouth==='open'){const m=1+.12*Math.sin(t*12);c.beginPath();c.moveTo(-35,20);c.quadraticCurveTo(0,30,35,20);c.quadraticCurveTo(36,72*m,0,76*m);c.quadraticCurveTo(-36,72*m,-35,20);c.closePath();c.fillStyle='#a33f45';c.fill();c.save();c.clip();glow(0,74*m,34,28,'255,140,140',1);c.fillStyle='#fffdf6';c.beginPath();c.roundRect(-11,16,10.5,19,4);c.roundRect(.5,16,10.5,19,4);c.fill();c.restore();c.stroke()}
  else if(o.mouth==='flat'){c.beginPath();c.moveTo(-13,27);c.quadraticCurveTo(0,22,13,27);c.stroke()}
  else{const m=6*chew;c.beginPath();c.moveTo(0,10);c.lineTo(0,18);c.moveTo(-25,16+m*.4);c.quadraticCurveTo(-13,36+m,0,18);c.quadraticCurveTo(13,36-m,25,16-m*.4);c.stroke()}
  ball(0,0,15,10.5,'#ffb4ad','#e8736f');c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(-4,-4,4.5,2.4,-.3,0,7);c.fill();c.restore();
  // 수염
  c.strokeStyle='rgba(150,100,70,.38)';c.lineWidth=2;for(const g of[-1,1])for(const k of[-1,0,1]){const[a,b]=F(g*98,.415+k*.016),[d,e]=F(g*(225+pf*28),.43+k*.05);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+d)/2,(b+e)/2-9,d+g*26,e+chy*.5+(o.chew?3*Math.sin(t*50+k):0));c.stroke()}
  // 동전 과자: 따로 그려서 베어 문 자국을 지운 뒤 얹는다
  if(o.coinLeft>0){const[x,y0]=W(0,s.hy[0].x+.012),R=80,y=y0-o.coinY,n=4-o.coinLeft;const k=document.createElement('canvas');k.width=k.height=220;const m=c;c=k.getContext('2d');c.translate(110,110);ball(0,0,R,R,'#ffe58f','#f0b02f');c.strokeStyle='#c98516';c.lineWidth=6;c.beginPath();c.arc(0,0,R-4,0,7);c.stroke();c.lineWidth=3;c.beginPath();c.arc(0,0,R-15,0,7);c.stroke();c.fillStyle='#b87412';c.font='72px Jua';c.textAlign='center';c.fillText('₩',0,26);
    if(n){c.globalCompositeOperation='destination-out';c.fillRect(-110,-110,220,110-R+n*32);for(const q of[-52,-18,16,50]){c.beginPath();c.arc(q,-R+n*32-3,20,0,7);c.fill()}}
    c=m;c.save();c.translate(x,y+4);c.rotate(rot+o.coinY*.006+.015*chew);c.drawImage(k,-110,-110);c.restore();
    for(const b of BITE)for(let i=0;i<9;i++){const e=t-b;if(e<0||e>.55)continue;sd=i*77+(b*100|0);const vx=(rnd()-.5)*300,vy=-90-rnd()*130;c.fillStyle=rnd()<.5?'#f0bd4b':'#ffdc7a';c.beginPath();c.arc(x+(rnd()-.5)*50+vx*e,y-R+n*26+vy*e+700*e*e,(2.5+rnd()*3.5)*(1-e),0,7);c.fill()}}
  // 팔: 짧고 통통한 물방울 모양. 어깨 쪽은 몸 털에 녹아든다
  for(const i of[0,1]){const g=i?1:-1,up=o.arm==='up';let[ax,ay]=W(s.sx[i].x,s.sh[i].x);const[hx,hy]=W(s.hx[i].x,s.hy[i].x);const a=s.an[i].x+rot,ca=Math.cos(a),sa=Math.sin(a),len=Math.max(68,Math.hypot(hx-ax,hy-ay));{/* 팔이 몸 쪽으로 겹쳐도 가늘어지지 않게 손에서 거꾸로 어깨를 잡는다 */ax=hx-ca*len;ay=hy-sa*len}
    if(!up)glow((ax+hx)/2+4,(ay+hy)/2+26,len*.5+44,44,'150,80,35',.3);
    ball(hx+ca*10,hy+sa*10,22,20,'#ffd6cb','#f0a093',a);for(const k of[-1,0,1])ball(hx+ca*(k?25:29)-sa*k*12.5,hy+sa*(k?25:29)+ca*k*12.5,9,7.5,'#ffded4','#f3aa9d',a);
    sd=i?91:57;const list=[];for(let n=0;n<2100;n++){const u=rnd()*1.02-.02,v=rnd()*2-1,wd=(u<.35?lerp(34,46,Math.sin(u/.35*1.57)):lerp(46,25,sm(.35,1,u)));const wr=u<.3?Math.sqrt(Math.max(0,1-Math.pow((.3-u)/.33,2))):1;list.push([u,v,wd*wr,rnd(),rnd(),rnd()])}
    list.sort((p,q)=>q[0]-p[0]);
    for(const[u,v,wd,r1,r2,r3]of list){const vv=v*Math.sqrt(1-Math.pow(cl(u-.72,0,1)/.5,2)),bx=ax+ca*len*u-sa*vv*wd,by=ay+sa*len*u+ca*vv*wd;const side=ca*vv;const sh=1.05-.15*side-.1*vv*vv+(r1-.5)*.09;const aa=a+(r2-.5)*.7+v*.35,l=lerp(11,21,r3),w=1.35;
      const col=mix(mix(AP,DK,.1),[252,226,190],sm(.5,1,u)*.55);c.globalAlpha=sm(-.03,.16,u);c.fillStyle=css(col,sh);c.beginPath();c.moveTo(bx+Math.sin(aa)*w,by-Math.cos(aa)*w);c.lineTo(bx+Math.cos(aa)*l,by+Math.sin(aa)*l);c.lineTo(bx-Math.sin(aa)*w,by+Math.cos(aa)*w);c.fill()}c.globalAlpha=1}
};
window.END=16.4;
