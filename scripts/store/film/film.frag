#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
// 진짜로 찍은 것 같은 휴대폰 장면: 물체는 거리장, 부드러운 그림자·초점 흐림·움직임 흐림. 단위 1 = 10cm
uniform vec2 R; uniform sampler2D SCR; uniform vec3 C0,T0,C1,T1; uniform float F,AP,FOC,GLOW; uniform int SET,SPP; uniform float SEED; uniform vec3 SUN,SUNC,SKY; uniform float DAY,CLK,TIME; uniform vec3 AVG;
uniform int PASS; uniform sampler2D LOW; uniform vec2 RL;
out vec4 O; float seed; int M; vec2 LS;
float h1(){seed=fract(seed*1.61803+.137);return fract(sin(seed*9187.31+gl_FragCoord.x*12.9898+gl_FragCoord.y*78.233)*43758.5453);}
float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+9.)*.15+vn(p*9.1)*.08;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
// 휴대폰: 아래 모서리가 원점에 서서 뒤로 살짝 기댐
const float TILT=.17; const vec2 SH=vec2(.345,.737);
vec3 toP(vec3 p){p.yz=rot(-TILT)*p.yz;return p-vec3(0,.765,0);}
vec3 dirP(vec3 d){d.yz=rot(TILT)*d.yz;return d;}
float phone(vec3 p){vec3 q=toP(p);vec2 a=abs(q.xy)-vec2(.368,.762)+.105;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-.105;vec2 w=vec2(d,abs(q.z+.04)-.04)+.014;return min(max(w.x,w.y),0.)+length(max(w,0.))-.014;}
void U(inout float d,float e,int m){if(e<d){d=e;M=m;}}
float mug(vec3 p,int m,inout float d){float b=length(p-vec3(0,.45,0));if(b>1.1){U(d,b-.9,m);return 0.;}float o=cyl(p-vec3(0,.45,0),.40-.02*(1.-p.y),.45,.05);o=max(o,-cyl(p-vec3(0,.55,0),.355,.45,.03));vec3 h=p-vec3(.44,.46,0);h.xy*=vec2(1.,.82);float t=length(vec2(length(h.xy)-.20,h.z))-.052;t=max(t,-(length(p.xz)-.38));U(d,min(o,t)*.9,m);U(d,cyl(p-vec3(0,.62,0),.36,.15,.01),11);return 0.;}
// 멀리서는 공으로 어림잡아 빨리 지나간다
bool far(inout float d,vec3 q,float r,int m){float b=length(q)-r;if(b>.25){U(d,b,m);return true;}return false;}
void iced(vec3 p,inout float d){if(far(d,p-vec3(0,.85,0),.95,14))return;float y=clamp(p.y/1.15,0.,1.),r=mix(.265,.365,y);U(d,cyl(p-vec3(0,.56,0),r,.56,.04)*.93,14);
 float l=cyl(p-vec3(0,1.14,0),.385,.03,.02);vec3 q=p-vec3(0,1.16,0);l=min(l,max(length(q*vec3(1,1.35,1))-.34,-q.y)*.8);U(d,l,15);U(d,cap(p,vec3(-.02,1.1,0),vec3(.13,1.88,-.03),.036),16);}
float crisp(vec3 p){return (vn(p.xy*17.+p.z*9.)+vn(p.zy*21.+p.x*11.)-1.)*.022;}
void chicken(vec3 p,inout float d){if(far(d,p-vec3(0,.65,0),.95,17))return;float y=clamp(p.y/.78,0.,1.),r=mix(.33,.43,y);float b=cyl(p-vec3(0,.39,0),r,.39,.012);b=max(b,-cyl(p-vec3(0,.60,0),r-.022,.38,.01));U(d,b*.9,17);
 vec3 c[5]=vec3[5](vec3(-.18,.84,.12),vec3(.17,.86,.14),vec3(0.,.98,-.04),vec3(-.16,.90,-.2),vec3(.22,.88,-.16));float k=1e5;for(int i=0;i<5;i++){vec3 q=p-c[i];q.xy=rot(float(i)*1.3)*q.xy;k=smin(k,length(q*vec3(.82,1.15,1.))-.195,.03);}if(k<.1)k+=crisp(p);U(d,k*.75,18);
 vec3 q=p-vec3(.02,1.06,.02);q.xy=rot(-.28)*q.xy;float m=length((q-vec3(0,.10,0))*vec3(1.2,.85,1.2))-.19;if(m<.1)m+=crisp(p);U(d,m*.75,18);U(d,cap(q,vec3(0,.2,0),vec3(0,.50,0),.042),19);U(d,min(length(q-vec3(.038,.52,0)),length(q-vec3(-.038,.52,0)))-.052,19);}
void shoe(vec3 p,inout float d){if(far(d,p-vec3(0,.38,0),1.0,22))return;
 // x+ 쪽이 앞코
 float w=mix(.215,.265,smoothstep(-.3,.45,p.x));vec2 a=vec2(max(abs(p.x)-.52,0.),p.z);float pr=length(vec2(a.x*.95,a.y))-w;if(a.x<=0.)pr=abs(p.z)-w;float so=max(pr,abs(p.y-.09-.05*smoothstep(.35,.85,p.x)*0.)-.09);so=length(max(vec2(pr,abs(p.y-.095)-.095)+.03,0.))+min(max(pr,abs(p.y-.095)-.095)+.03,0.)-.03;U(d,so*.9,21);
 float u=ell(p-vec3(.38,.20,0),vec3(.385,.20,.235));u=smin(u,ell(p-vec3(-.38,.30,0),vec3(.33,.34,.205)),.18);u=smin(u,cap(p,vec3(-.34,.40,0),vec3(.16,.30,0),.17),.14);u=max(u,-ell(p-vec3(-.33,.70,0),vec3(.27,.26,.135)));u=max(u,.12-p.y);U(d,u*.85,22);
 for(int i=0;i<4;i++){float x=.02+float(i)*.095,yy=.475-float(i)*.048;U(d,cap(vec3(p.x,p.y,abs(p.z)),vec3(x,yy+.012,0),vec3(x-.02,yy-.055,.115),.018),23);}
 U(d,min(length(vec3(p.x+.05,p.y-.53,abs(p.z)-.06))-.0,cap(vec3(p.x,p.y,abs(p.z)),vec3(-.04,.51,0),vec3(.03,.50,.12),.016)),23);}
void clockk(vec3 p,inout float d){if(far(d,p-vec3(0,.52,0),.72,25))return;vec3 q=(p-vec3(0,.50,0)).xzy;float c=cyl(q,.415,.13,.04);c=max(c,-cyl(q-vec3(0,.13,0),.365,.05,.01));U(d,c,25);U(d,cyl(q-vec3(0,.05,0),.37,.035,.005),26);
 vec3 a=vec3(abs(p.x),p.yz);U(d,cap(a,vec3(.24,.18,0),vec3(.32,.035,.02),.034),25);vec3 e=a-vec3(.235,.95,0);e.xy=rot(.52)*e.xy;U(d,max(length(e)-.155,-e.y-.02),25);U(d,cap(a,vec3(.18,.84,0),vec3(.235,.95,0),.018),25);U(d,cap(a,vec3(0,.9,0),vec3(0,1.07,0),.016),25);U(d,length(a-vec3(0,1.075,0))-.036,25);}
void keys(vec3 p,inout float d){p-=vec3(.05,0,.66);p.yz=rot(-.06)*p.yz;if(abs(p.z)>.9||p.y>.5){U(d,box(p-vec3(0,.08,0),vec3(1.6,.1,.48),.02),28);return;}U(d,box(p-vec3(0,.035,0),vec3(1.55,.035,.44),.03),28);vec2 g=p.xz;float row=clamp(floor(g.y/.19),-2.,1.);g.x+=row*.05;float col=clamp(floor(g.x/.19),-8.,7.);vec3 q=vec3(g.x-(col+.5)*.19,p.y-.095,g.y-(row+.5)*.19);U(d,box(q,vec3(.083,.04,.083),.022)*.9,27);}
float map(vec3 p){float d=1e5;M=0;
 if(SET==0){U(d,p.z+.36,2);U(d,box(p-vec3(0,-.05,.16),vec3(3.,.05,.53),.02),3);
  vec3 q=(p-vec3(.80,.43,-.02)).xzy;float r=cyl(q,.43,.33,.03);r=max(r,-(length(q.xz)-.15));U(d,r,4);U(d,max(abs(length(q.xz)-.158)-.011,abs(q.y)-.335),5);
  q=p-vec3(.80,1.22,-.05);q=q.xzy;r=cyl(q,.37,.33,.03);r=max(r,-(length(q.xz)-.15));U(d,r,4);U(d,max(abs(length(q.xz)-.158)-.011,abs(q.y)-.335),5);
 }else if(SET==5){ // 책상 밑: 무릎 사이에 숨긴 휴대폰
  vec3 q=vec3(abs(p.x),p.yz);U(d,cap(q,vec3(.80,-.22,-1.6),vec3(.62,-.36,3.2),.46),29);U(d,box(p-vec3(0,1.86,-1.05),vec3(4.,.075,.95),.02),30);U(d,p.y+1.6,31);
 }else{U(d,p.y,1);
  if(SET==6)clockk(p-vec3(.80,0,-.12),d);
  if(SET==7){keys(p,d);mug(p-vec3(.95,0,-.75),10,d);}
  if(SET==8)iced(p-vec3(.80,0,-.05),d);
  if(SET==9)chicken(p-vec3(.84,0,-.10),d);
  if(SET==10){vec3 q=p-vec3(1.0,0,-.50);q.xz=rot(2.35)*q.xz;shoe(q/1.12,d);}
  if(SET==11){vec3 q=p-vec3(.93,.80,-.25);q.xz=rot(.22)*q.xz;U(d,box(q,vec3(.42,.80,.20),.012),24);}
  if(SET==1){vec3 q=p-vec3(-.15,.035,-.62);q.xz=rot(.10)*q.xz;U(d,box(q,vec3(1.35,.035,.55),.02),8);q=p-vec3(.60,.02,.28);q.xz=rot(-.35)*q.xz;U(d,cap(q,vec3(0,.03,-.45),vec3(0,.03,.35),.036),9);mug(p-vec3(-1.02,0,-1.1),10,d);}
  if(SET==2){mug(p-vec3(.74,0,.02),10,d);}
  if(SET==3||SET==4){mug((p-vec3(.92,0,-.85)),10,d);vec3 q=p-vec3(-1.12,.06,-1.05);q.xz=rot(-.16)*q.xz;U(d,box(q,vec3(.62,.06,.85),.03),12);U(d,box(q-vec3(0,0,.012),vec3(.60,.045,.85),.01),8);U(d,cap(q,vec3(.15,.095,-.5),vec3(.30,.095,.45),.036),9);}
  // 휴대폰 받침
  vec3 s=toP(p);U(d,box(s-vec3(0,-.45,-.16),vec3(.20,.30,.07),.03),13);
 }
 U(d,phone(p),20);return d;}
vec3 nrm(vec3 p){vec2 k=vec2(1,-1);const float e=.0015;return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float sb(float a,float w,float s){return smoothstep(w+s,w-s,abs(a));}
// 초점이 나간 배경은 처음부터 흐린 그림으로 계산한다
vec3 bg(vec3 rd){if(SET==0)return vec3(.75,.78,.76);if(SET==5)return vec3(.05,.05,.06)+vec3(.07,.06,.05)*smoothstep(.1,-.2,rd.y);vec2 q=rd.xy/max(.15,-rd.z)*1.9+vec2(0,.16);vec3 c=SKY*mix(.55,.95,smoothstep(-.25,.35,q.y))*vec3(.93,.90,.86);
 if(SET==1){ // 회의실 화면과 사람 뒷모습
  vec3 w=vec3(.20,.23,.30)*SKY*1.3*(.75+.35*smoothstep(-.1,.3,q.y));float s=sb(q.x,.186,.007)*sb(q.y-.155,.115,.007);vec3 sc=vec3(1.25,1.28,1.32);for(int i=0;i<4;i++){float x=i==0?-.150:i==1?-.112:i==2?.112:.150,h=.030+.020*float(i);sc=mix(sc,i==3?vec3(1.3,.62,.25):vec3(.38,.62,1.05),sb(q.x-x,.012,.006)*sb(q.y-.085-h*.5,h*.5,.006));}
  c=mix(w,sc,s);for(int i=0;i<2;i++){float x=i==0?.088:.176;vec2 a=q-vec2(x,i==0?.024:.016);vec3 k=i==0?vec3(.10,.09,.10):vec3(.20,.13,.09);c=mix(c,k,smoothstep(.038,.031,length(a*vec2(1.,.82))));c=mix(c,i==0?vec3(.20,.25,.38):vec3(.52,.53,.56),smoothstep(.006,-.006,length(max(abs(a-vec2(0,-.135))-vec2(.036,.05),0.))-.034));}
  return c;}
 if(SET==7){vec2 m=q-vec2(.0,.10);vec3 sc=mix(vec3(.95,1.0,1.02),vec3(.80,.86,.90),step(.5,fract(m.y*26.)));sc=mix(sc,vec3(.25,.62,.42),sb(m.y-.095,.010,.004));sc=mix(sc,vec3(.98,.80,.45),sb(m.x-.15,.022,.004)*step(m.y,.08)*step(.55,hh(vec2(floor(m.y*26.),3.))));sc=mix(sc,vec3(.45,.52,.60),sb(fract(m.x*17.)-.5,.5,.03)*0.+.75*(1.-sb(fract(m.x*17.)-.5,.47,.04)));c=mix(c,vec3(.03),sb(m.x,.205,.006)*sb(m.y,.128,.006));c=mix(c,sc*1.05,sb(m.x,.196,.005)*sb(m.y,.118,.005));return c;}
 // 창문
 float x=q.x+.07;float wn=(sb(x+.083,.070,.014)+sb(x-.083,.070,.014))*sb(q.y-.13,.155,.014);vec3 out_=mix(SKY*vec3(1.25,1.22,1.15),SKY*vec3(.95,1.15,1.7)+SUNC*.10,smoothstep(0.,.25,q.y));out_=mix(out_,out_*vec3(.55,.72,.45),smoothstep(.05,.0,q.y-.02*sin(q.x*40.)));c=mix(c,out_*1.25,wn);
 c=mix(c,vec3(.98,.94,.88)*SKY*.95,(sb(x,.19,.012)*sb(q.y-.13,.19,.012))*(1.-wn)*.55);
 // 화분
 vec2 a=q-vec2(.225,.035);float lf=0.;for(int i=0;i<6;i++){float an=-1.1+float(i)*.44;vec2 b=rot(an)*a;lf=max(lf,smoothstep(.018,-.006,length(vec2(b.x*2.6,b.y-.062))-.055));}c=mix(c,vec3(.16,.30,.14)*SKY*1.1,lf);c=mix(c,vec3(.78,.42,.26)*SKY,sb(a.x,.034,.010)*sb(a.y+.045,.040,.010));
 return c;}
vec3 wood(vec3 p){vec2 q=p.xz;q.x+=.13;float pl=floor(q.y/1.9);vec2 g=vec2(q.x*.7+pl*7.,q.y);float n=fbm(vec2(g.x*1.1,g.y*9.)+fbm(g*vec2(1.3,4.))*1.6);float f=vn(vec2(g.x*6.,g.y*150.));vec3 c=mix(vec3(.50,.27,.125),vec3(.74,.47,.25),smoothstep(.25,.75,n));return c*(.90+.16*f);}
float sunGobo(vec3 p){if(SET<2||SET==5)return 1.;if(SET==6||SET>=8)return .30+.70*smoothstep(-1.5,-.7,p.z+.25*p.x+.10*sin(p.x*3.))*(1.-.35*smoothstep(.45,.62,fbm(p.xz*1.3+p.y*.4+4.)));vec3 a=p+SUN*((-4.2-p.x)/SUN.x);if(SUN.x>=-.05)return 0.;vec2 q=vec2(a.z+.2+DAY*0.,a.y-SUN.y/(-SUN.x)*4.2);float s=.13;float w=(sb(q.x+1.0,.90,s)+sb(q.x-1.0,.90,s));w*=sb(q.y-.6,.52,s*.8)+sb(q.y+.62,.60,s*.8)+sb(q.y-1.9,.66,s*.8);
 float lf=smoothstep(.45,.65,fbm(q*1.6+vec2(DAY*.5,0)))*.30;return clamp(w,0.,1.)*(1.-lf);}
float shadow(vec3 p,vec3 l,float mx){float t=.03;for(int i=0;i<36;i++){float h=map(p+l*t);if(h<.0015)return 0.;t+=max(h,.012);if(t>mx)break;}return 1.;}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<5;i++){float h=.045*float(i*i);a+=w*max(0.,h-map(p+n*h))/h;w*=.66;}return clamp(1.-a*.42,0.,1.);}
bool trace(vec3 ro,vec3 rd,float t0,float mx,int n,out float t){t=t0;for(int i=0;i<n;i++){float h=map(ro+rd*t);if(h<.0008*t)return true;t+=h;if(t>mx)return false;}return t<mx*.9;}
vec3 invT(vec3 y){const float w=4.;vec3 b=1.-y;return w*.5*(-b+sqrt(b*b+4.*y/w));}
vec3 screen(vec3 q,float dist){vec2 uv=vec2(q.x,-q.y)/SH*.5+.5;vec2 a=abs(q.xy)-SH+.088;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-.088;if(d>0.)return vec3(.006);if(length(q.xy-vec2(0,.697))<.0145)return vec3(.004);float px=dist/(F*R.y)*880./(2.*SH.y)*3.;vec3 c=textureLod(SCR,uv,max(0.,log2(px)-.35)).rgb;return invT(pow(c,vec3(2.2))*.97)*GLOW;}
vec3 env(vec3 d){if(SET==0){float w=sb(d.x+.1,.45,.05)*smoothstep(.55,.62,d.y);return vec3(.62,.64,.62)*(.6+.5*d.y)+w*2.6;}float w=smoothstep(.35,.45,-d.x)*sb(d.y-.35,.28,.03)*(1.-sb(d.z+.1,.03,.01));if(SET==5)return vec3(.04)+.10*smoothstep(.0,.6,-d.z);return SKY*(.35+.4*smoothstep(-.1,.8,d.y))+w*SKY*1.8;}
vec3 shade(vec3 ro,vec3 rd,float t,int m,bool first){vec3 p=ro+rd*t;
 if(m==20){vec3 q=toP(p);vec3 n=q.z>-.004?dirP(vec3(0,0,1)):nrm(p);vec3 r=reflect(rd,n);float f=.035+.9*pow(1.-clamp(dot(-rd,n),0.,1.),5.);vec2 ed=abs(q.xy)-vec2(.368,.762)+.105;float od=length(max(ed,0.))+min(max(ed.x,ed.y),0.)-.105;if(q.z>-.004&&od<-.0095)return screen(q,t)+env(r)*f*.55;if(q.z>-.004)return env(r)*.55+vec3(.10)*SKY;vec3 c=vec3(.55,.56,.58);return env(r)*c*.8+c*.10*SKY;}
 vec3 n=nrm(p),al=vec3(.8);float gl=.04,ro_=.3;
 if(m==1){al=wood(p);gl=.05;ro_=.10;}
 else if(m==2){vec2 g=(p.xy+vec2(.25,.19))/.50;vec2 i=floor(g),f=fract(g)-.5;vec2 e=smoothstep(vec2(.455),vec2(.492),abs(f));float gr=smoothstep(.484,.492,max(abs(f.x),abs(f.y)));vec3 nn=vec3(0,0,1);nn.xy+=sign(f)*e*.55*(1.-gr)+(vec2(hh(i),hh(i+7.))-.5)*.035+(vec2(vn(p.xy*3.),vn(p.xy*3.+9.))-.5)*.02;n=normalize(nn);al=mix(vec3(.70,.84,.79)*(.95+.08*hh(i+3.)),vec3(.55,.56,.53),gr);gl=.05*(1.-gr);ro_=.02;}
 else if(m==3){al=vec3(.82,.80,.77)*(.94+.1*fbm(p.xz*7.));gl=.05;ro_=.12;}
 else if(m==4){vec2 q=p.xy-vec2(.80,p.y>.86?1.22:.43);float a=atan(q.y,q.x),l=length(q);al=vec3(.97,.955,.93);if(n.z>.5)al*=.84+.16*vn(vec2(l*95.+a*.16,a*1.5));else n=normalize(n+.22*vec3(vn(vec2(a*26.,p.z*26.))-.5,vn(vec2(a*26.+5.,p.z*26.))-.5,0.));gl=0.;}
 else if(m==5){al=vec3(.58,.42,.28);gl=0.;}
 else if(m==6){al=vec3(.42,.17,.05);gl=.06;ro_=.02;float l=sb(p.y-.34,.20,.004)*smoothstep(.16,.17,p.z+.1);al=mix(al,vec3(.90,.87,.80),l);if(l>.5){gl=.01;al*=1.-.75*sb(p.y-.42,.022,.003)*sb(p.x+.86,.12,.003);al*=1.-.4*sb(p.y-.34,.008,.003)*sb(p.x+.86,.10,.003);}}
 else if(m==7){al=vec3(.03);gl=.05;ro_=.08;}
 else if(m==8){al=vec3(.90,.89,.86);if(SET==1&&n.y>.5){vec2 q=rot(.10)*(p.xz-vec2(-.15,-.62));al*=1.-.5*sb(fract(q.y*9.)-.5,.10,.04)*sb(q.x,1.1+.2*hh(vec2(floor(q.y*9.),2.)),.02);}gl=0.;}
 else if(m==9){al=vec3(.05,.10,.26);gl=.06;ro_=.05;}
 else if(m==10){al=SET==2?vec3(.90,.45,.24):vec3(.88,.85,.78);gl=.06;ro_=.04;}
 else if(m==11){al=vec3(.13,.055,.022);gl=.06;ro_=.02;}
 else if(m==12){al=vec3(.16,.27,.24);gl=.03;ro_=.25;}
 else if(m==13){al=vec3(.20);gl=.03;}
 else if(m==14){vec3 q=p-vec3(.80,0,-.05);float a=atan(q.z,q.x);float y=q.y;float ice=smoothstep(.50,.62,vn(vec2(a*3.2,y*6.5))+.25*vn(vec2(a*9.,y*17.)))*smoothstep(.55,.75,y)*smoothstep(1.06,1.0,y);al=mix(vec3(.030,.011,.006),vec3(.105,.038,.015),smoothstep(.1,1.,y));al=mix(al,vec3(.40,.25,.16),ice*.75);al=mix(al,vec3(.80,.82,.82),smoothstep(1.03,1.05,y));float lb=q.z>0.?length(q.xy-vec2(-.05,.52))-.165:1.;al=mix(al,vec3(.95,.93,.88),smoothstep(.004,-.004,lb));al=mix(al,vec3(.86,.48,.20),smoothstep(.004,-.004,abs(lb+.030)-.006));vec2 g=vec2(a*13.,y*17.);vec2 i=floor(g);float dr=length(fract(g)-.5-.3*(vec2(hh(i),hh(i+3.))-.5))-.24*hh(i+9.);if(dr<0.&&lb>0.)n=normalize(n+vec3(fract(g)-.5,0.)*.9);gl=.08;ro_=.03;}
 else if(m==15){al=vec3(.84,.87,.88);gl=.10;ro_=.03;}
 else if(m==16){al=vec3(.10,.28,.20);gl=.05;ro_=.05;}
 else if(m==17){vec3 q=p-vec3(.84,0,-.10);float a=atan(q.z,q.x);al=mix(vec3(.80,.075,.045),vec3(.95,.92,.87),smoothstep(-.06,.06,sin(a*13.)));al=mix(al,vec3(.95,.92,.87),smoothstep(.01,-.01,(q.z>0.?length(q.xy-vec2(-.05,.40))-.17:1.)));if(q.y>.765)al=vec3(.95,.92,.87);gl=.03;ro_=.15;}
 else if(m==18){float k=vn(p.xy*17.+p.z*9.);al=mix(vec3(.50,.17,.035),vec3(.90,.47,.13),k)*(.85+.3*vn(p.xy*60.));gl=.05;ro_=.25;}
 else if(m==19){al=vec3(.93,.86,.74);gl=.03;}
 else if(m==21){al=vec3(.93,.92,.90);if(abs(p.y-.13)<.008)al*=.75;gl=.02;}
 else if(m==22){vec3 q=p-vec3(1.0,0,-.50);q.xz=rot(2.35)*q.xz;q/=1.12;al=vec3(.20,.42,.78);float st=abs(q.x+.03+(q.y-.25)*.9);al=mix(al,vec3(.95),smoothstep(.055,.045,abs(st-.0))*step(.1,abs(q.z))*step(q.y,.44));if(q.x>.40)al=mix(al,vec3(.95,.94,.92),smoothstep(.40,.42,q.x));if(q.x<-.55)al=vec3(.95,.55,.20);al*=.94+.10*vn(q.xy*90.);gl=.015;ro_=.3;}
 else if(m==23){al=vec3(.95);gl=0.;}
 else if(m==24){vec3 q=p-vec3(.93,.80,-.25);q.xz=rot(.22)*q.xz;al=vec3(.94);if(q.z>.19){vec2 e=abs(q.xy)-vec2(.27,.60)+.07;float b=length(max(e,0.))+min(max(e.x,e.y),0.)-.07;vec3 im=mix(vec3(.10,.10,.28),vec3(.95,.38,.30),smoothstep(-.5,.6,q.y+.18*sin(q.x*7.+1.)));im=mix(im,vec3(1.,.72,.35),smoothstep(.10,.0,abs(q.y-.1-.16*sin(q.x*7.+1.))));al=mix(al,b>-.018?vec3(.03):im,smoothstep(.004,-.004,b));}gl=.04;ro_=.04;}
 else if(m==25){al=vec3(.93,.50,.16);gl=.08;ro_=.03;}
 else if(m==26){vec2 q=p.xy-vec2(.80,.50);float l=length(q);al=vec3(.96,.94,.89);float an=atan(q.x,q.y)/6.28318;float h12=abs(fract(an*12.+.5)-.5)/12.*6.283*l;al=mix(al,vec3(.12),smoothstep(.011,.007,h12)*sb(l-.305,.030,.003));float h60=abs(fract(an*60.+.5)-.5)/60.*6.283*l;al=mix(al,vec3(.4),smoothstep(.005,.003,h60)*sb(l-.325,.010,.002));
  for(int i=0;i<3;i++){float ang=i==0?CLK/43200.:i==1?CLK/3600.:floor(CLK)/60.+.0167*min(1.,fract(CLK)*9.)-.0167;ang*=6.28318;vec2 u=vec2(sin(ang),cos(ang));float len=i==0?.17:i==1?.25:.28;float t=clamp(dot(q,u),i==2?-.07:0.,len);al=mix(al,i==2?vec3(.85,.10,.06):vec3(.08),smoothstep(.003,-.003,length(q-u*t)-(i==0?.017:i==1?.012:.006)));}al=mix(al,vec3(.85,.10,.06),smoothstep(.003,-.003,l-.022));gl=.05;ro_=.01;}
 else if(m==27){al=vec3(.86,.85,.83);gl=.02;ro_=.2;}
 else if(m==28){al=vec3(.52,.53,.55);}
 else if(m==29){al=vec3(.13,.17,.27)*(.75+.5*vn(vec2(p.x+p.y,p.z*.3)*vec2(95.,140.)));gl=0.;}
 else if(m==30){al=wood(p+vec3(0,0,p.y))*.8;gl=.03;}
 else if(m==31){al=vec3(.16,.15,.15);gl=0.;}
 float a=ao(p,n);vec3 c=vec3(0);vec3 L=normalize(SUN+(vec3(LS,fract(LS.x+LS.y+.37))-.5)*(SET==0?.75:SET==1?.9:.09));float nd=clamp(dot(n,L),0.,1.);
 if(nd>0.){float g=sunGobo(p);if(g>.01)c+=al*SUNC*nd*g*(first?shadow(p+n*.004,L,4.):1.);}
 c+=al*SKY*a*(.50+.28*n.y+.18*clamp(-n.x,0.,1.));
 // 화면 불빛
 vec3 sp=dirP(vec3(0,.1,0))+vec3(0,.765,-.1),sd=sp-p,sn=dirP(vec3(0,0,1));float dd=dot(sd,sd);sd/=sqrt(dd);c+=al*AVG*GLOW*.42*clamp(dot(n,sd)*.7+.3,0.,1.)*clamp(dot(sn,-sd),0.,1.)/(dd+.5)*a;
 if(gl>0.){vec3 r=reflect(rd,normalize(n+(vec3(h1(),h1(),h1())-.5)*ro_));float f=gl+(.75-ro_)*pow(1.-clamp(dot(-rd,n),0.,1.),5.);vec3 e=env(r);if(first&&(m==1||m==3)){float tt;vec3 o=p+n*.004;if(r.y>0.){float ph=1e5;tt=.01;for(int i=0;i<26;i++){ph=phone(o+r*tt);if(ph<.002)break;tt+=ph;if(tt>3.)break;}if(ph<.002){vec3 q=toP(o+r*tt);e=q.z>-.004?screen(q,4.):vec3(.05);}}}
  float sh=first&&SET==2&&false?1.:1.;c+=e*f*a*sh;}
 return c;}
void cam(float tm,vec2 uv,out vec3 ro,out vec3 rd,out vec3 w){vec3 ta=mix(T0,T1,tm);ro=mix(C0,C1,tm);w=normalize(ta-ro);vec3 u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);rd=normalize(w*F+u*uv.x+v*uv.y);}
// 2단계: 배경은 작게 찍어 키우고, 휴대폰 화면만 원래 크기로 또렷하게 다시 찍는다
void finish(){vec2 uv0=gl_FragCoord.xy/R;vec4 low=texture(LOW,uv0);vec3 s=low.rgb;float cov=1.;for(int i=0;i<4;i++)cov=min(cov,texture(LOW,uv0+(vec2(i&1,i>>1)*2.-1.)*1.2/RL).a);
 if(cov>.995){vec3 a=vec3(0);vec3 sn=dirP(vec3(0,0,1));for(int k=0;k<4;k++){vec3 ro,rd,w;vec2 j=vec2(float(k&1),float(k>>1))*.5+.25;cam((float(k)+.5)/4.,(gl_FragCoord.xy+j-.5-R*.5)/R.y,ro,rd,w);float t=dot(dirP(vec3(0))+dirP(vec3(0,.765,0))-ro,sn)/dot(rd,sn);vec3 r=reflect(rd,sn);float f=.035+.9*pow(1.-clamp(dot(-rd,sn),0.,1.),5.);a+=screen(toP(ro+rd*t),t)+env(r)*f*.55;}s=a/4.;}
 vec2 q=uv0-.5;s*=1.-.42*dot(q,q);s=s*(1.+s/4.)/(1.+s);s=pow(clamp(s,0.,1.),vec3(1./2.2));s+=(hh(gl_FragCoord.xy+SEED*91.)-.5)*.012;O=vec4(s,1);}
void main(){if(PASS==1){finish();return;}vec3 s=vec3(0);float hit=0.,cnt=0.,l1=0.,l2=0.;vec4 r0=vec4(hh(gl_FragCoord.xy+SEED*7.),hh(gl_FragCoord.yx+SEED*3.+50.),hh(gl_FragCoord.xy*1.7+SEED*5.+90.),hh(gl_FragCoord.yx*1.3+SEED*11.+20.));for(int k=0;k<SPP;k++){if(k==3&&hit>2.5)break;if(k>=10&&k%4==2){float mu=l1/cnt;if((l2/cnt-mu*mu)/cnt<1.3e-5*(.15+mu))break;}cnt+=1.;seed=fract(SEED*.7548+float(k)*.5698+hh(gl_FragCoord.xy*.731+SEED));vec2 j=vec2(h1(),h1());vec2 uv=(gl_FragCoord.xy+j-R*.5)/R.y;float tm=(float(k)+h1())/float(SPP);
  vec3 ro,rd,w;cam(tm,uv,ro,rd,w);vec3 u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);
  vec2 ln=fract(r0.xy+float(k)*vec2(.7548777,.5698403));LS=fract(r0.zw+float(k)*vec2(.5545497,.3080580));vec3 rd0=rd;float la=6.2832*ln.x,lr=sqrt(ln.y)*AP;vec3 sn=dirP(vec3(0,0,1));vec3 fp=ro+rd*clamp(dot(dirP(vec3(0,.765,0))-ro,sn)/min(-.05,dot(rd,sn)),FOC*.6,FOC*1.6);ro+=(u*cos(la)+v*sin(la))*lr;rd=normalize(fp-ro);
  float t;vec3 c;if(trace(ro,rd,.6,16.,110,t)){map(ro+rd*t);int m=M;vec3 rb=normalize(mix(rd0,rd,.35));if(m==0)c=bg(rb);else{c=shade(ro,rd,t,m,true);if(m==20){vec3 q=toP(ro+rd*t);vec2 ed=abs(q.xy)-vec2(.368,.762)+.105;if(q.z>-.004&&length(max(ed,0.))+min(max(ed.x,ed.y),0.)-.105<-.0135)hit+=1.;}if(SET!=0&&m==1){float fz=smoothstep(-2.,-7.,(ro+rd*t).z);c=mix(c,SKY*vec3(.50,.40,.31),fz*.75);}}}else c=bg(normalize(mix(rd0,rd,.35)));
  if(SET==2){float ts=(-.0-ro.z)/rd.z;vec3 q=ro+rd*ts-vec3(.74,.9,0);if(ts<t&&q.y>0.&&q.y<1.1&&abs(q.x)<.6){float y=q.y;float wob=(vn(vec2(y*2.2-TIME*.7,3.))-.5)*.34*y;float dn=exp(-pow((q.x-wob)/(.10+.14*y),2.))*smoothstep(0.,.15,y)*smoothstep(1.1,.3,y)*(.35+.9*vn(vec2(q.x*5.+1.,y*3.2-TIME*1.1)));c=mix(c,SKY*1.5+SUNC*.18,clamp(dn*.42,0.,.6));}}
  c=min(c,vec3(5.));s+=c;float lu=dot(c,vec3(.3,.6,.1));lu=lu/(1.+lu);l1+=lu;l2+=lu*lu;}
 O=vec4(s/cnt,hit/cnt);}
