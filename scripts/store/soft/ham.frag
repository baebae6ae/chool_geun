#version 300 es
precision highp float; precision highp int;
uniform vec2 R; uniform int S0; uniform float FUR; uniform float CUT; float Aout; out vec4 O;
// 몸은 부드럽게 이어 붙인 하나의 덩어리. mat: 1털 2살 3눈 4입선 5넥타이 6동전 7바닥 8귀안
float seed; float h1(){seed=fract(sin(seed*91.17+17.3)*43758.5453);return seed;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(ra,rb,h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 hs(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 #define H(a) fract(sin(dot(i+a,vec3(127.1,311.7,74.7)))*43758.5453)
 return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z);}
const vec3 EYE=vec3(.425,1.075,.775); const float ER=.118;
float furD(vec3 p){ vec3 q=vec3(abs(p.x),p.yz);
 float d=ell(p-vec3(0,1.20,0),vec3(1.,.79,.87));            // 머리
 d=smin(d,ell(q-vec3(.55,.91,.34),vec3(.45,.345,.45)),.24);  // 볼주머니
 d=smin(d,ell(p-vec3(0,.46,0),vec3(.70,.50,.66)),.13);    // 몸
 d=smin(d,ell(q-vec3(.40,.20,.24),vec3(.36,.22,.40)),.16);   // 허벅지
 d=smin(d,ell(q-vec3(.12,.965,.80),vec3(.175,.135,.15)),.11); // 주둥이
 d=smin(d,cap(q,vec3(.60,.60,.44),vec3(.36,.47,.80),.165,.115),.05); // 팔
 vec3 e=q-vec3(.74,1.80,-.06);e.xy=rot(.55)*e.xy;e.yz=rot(-.12)*e.yz;
 float ear=ell(e,vec3(.215,.22,.085));ear=-smin(-ear,ell(e-vec3(0,-.005,.115),vec3(.15,.155,.095)),.04);
 d=smin(d,ear,.07);
 d=-smin(-d,length(q-EYE)-ER*1.02,.05); // 눈자리
 return d;}
float mouth(vec3 p){float x=abs(p.x),y=p.y-.962;vec2 c=vec2(x-.056,y);float a=c.y<0.?abs(length(c)-.056):length(vec2(abs(c.x)-.056,c.y));float l=length(vec2(x,max(abs(y-.045)-.045,0.)));return min(a,l);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float won(vec2 p){p/=.92;float x=abs(p.x);float d=min(sg(vec2(x,p.y),vec2(.115,.09),vec2(.06,-.095)),sg(vec2(x,p.y),vec2(.06,-.095),vec2(0,.05)));return min(d,min(sg(p,vec2(-.145,.022),vec2(.145,.022)),sg(p,vec2(-.145,-.028),vec2(.145,-.028))));}
vec2 map(vec3 p){ vec3 q=vec3(abs(p.x),p.yz);float f=furD(p);vec2 r=vec2(f,1);
 if(p.z>.5){r=U(r,vec2(length(q-EYE)-ER,3));
  vec3 n=p-vec3(0,1.07,.955);r=U(r,vec2(smin(ell(n,vec3(.068,.044,.045)),ell(n-vec3(0,-.025,0),vec3(.035,.035,.035)),.03),2));
  r=U(r,vec2(max(mouth(p)-.0085,abs(f-.012)-.016),4));
  // 손: 벙어리장갑 + 손가락 넷
  vec3 h=q-vec3(.285,.475,.90);h.xy=rot(.25)*h.xy;float d=ell(h,vec3(.085,.085,.075));for(int i=-1;i<2;i++)d=smin(d,cap(h,vec3(-.02,float(i)*.05,.045),vec3(-.095+.012*abs(float(i)),float(i)*.052,.058),.032,.030),.018);r=U(r,vec2(d,2));
  vec3 k=p-vec3(0,.49,.90);k.yz=rot(.10)*k.yz;float rr=length(k.xy),cd=max(rr-.285,abs(k.z)-.030);cd=-smin(-cd,-(max(rr-.235,-(k.z-.018))),.012);cd=min(cd,max(won(k.xy)-.017,abs(k.z-.012)-.022));r=U(r,vec2(cd-.006,6));}
 // 발
 vec3 t=q-vec3(.40,.075,.66);t.xz=rot(-.25)*t.xz;float d=ell(t,vec3(.165,.085,.20));for(int i=-1;i<2;i++)d=smin(d,length(t-vec3(float(i)*.085,.015,.165-.02*abs(float(i))))-.058,.03);r=U(r,vec2(d,2));
 if(CUT<.5)r=U(r,vec2(p.y,7));
 return r;}
float mapd(vec3 p){return map(p).x;}
vec3 nrm(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*mapd(p+k.xyy*e)+k.yyx*mapd(p+k.yyx*e)+k.yxy*mapd(p+k.yxy*e)+k.xxx*mapd(p+k.xxx*e));}
vec3 nrmF(vec3 p){vec2 k=vec2(1,-1);float e=.01;return normalize(k.xyy*furD(p+k.xyy*e)+k.yyx*furD(p+k.yyx*e)+k.yxy*furD(p+k.yxy*e)+k.xxx*furD(p+k.xxx*e));}
float flen(vec3 p){float l=.062;l=mix(l,.020,smoothstep(.42,.12,length((p-vec3(0,1.02,.9))*vec3(1,1.15,.6))));l=mix(l,.008,smoothstep(.23,.13,length(vec3(abs(p.x),p.yz)-EYE)));l=mix(l,.03,smoothstep(.30,.15,length(vec3(abs(p.x),p.yz)-vec3(.27,.5,.82))));l=mix(l,.03,smoothstep(1.72,1.80,p.y)*smoothstep(.45,.55,abs(p.x)));return l*FUR;}
const vec3 L0=vec3(-3.4,5.2,4.6);
float shad(vec3 p,vec3 n){vec3 t=L0+(vec3(h1(),h1(),h1())-.5)*2.6,d=normalize(t-p);float s=.05;for(int i=0;i<34;i++){float h=mapd(p+d*s);if(h<.002)return 0.;s+=max(h,.02);if(s>5.)break;}return 1.;}
float ao(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<6;i++){float h=.05*float(i)*float(i)*.55+.02;a+=w*(h-mapd(p+n*h))/h;w*=.72;}return clamp(1.-a*.33,0.,1.);}
vec3 env(vec3 d){vec3 c=mix(vec3(.62,.42,.27),vec3(1.0,.93,.82),smoothstep(-.5,.6,d.y));vec3 l=normalize(L0);vec3 u=normalize(cross(l,vec3(0,1,0))),v=cross(u,l);vec2 w=vec2(dot(d,u),dot(d,v));float b=dot(d,l)>0.?smoothstep(.30,.24,abs(w.x))*smoothstep(.34,.28,abs(w.y)):0.;return c*.55+b*vec3(7.,6.7,6.2)+smoothstep(.9,.97,dot(d,normalize(vec3(.8,.15,.6))))*1.2;}
vec3 coat(vec3 p){ float n=(vn(p*9.)-.5)*.10+(vn(p*31.)-.5)*.05;float ax=abs(p.x);vec3 ap=vec3(.97,.41,.165),dk=vec3(.82,.25,.085),wh=vec3(1.12,1.02,.92);
 vec3 c=mix(ap,dk,smoothstep(1.35,1.95,p.y+n)*.55+smoothstep(.1,-.7,p.z)*.35);
 float w=smoothstep(.06,-.06,length(vec2(ax/.72,(p.y-.90)/.23))-1.+n)*smoothstep(.1,.35,p.z);
 w=max(w,smoothstep(.10,-.10,length(vec2(ax/.44,(p.y-.36)/.42))-1.+n)*smoothstep(.1,.4,p.z));
 w=max(w,smoothstep(.03,-.03,ax-mix(.19,.03,smoothstep(1.02,1.50,p.y))+n*.5)*smoothstep(1.60,1.44,p.y+n)*step(1.,p.y)*step(0.,p.z));
 c=mix(c,wh,w);
 c=mix(c,vec3(1.,.42,.36),.8*smoothstep(.23,.05,length((vec3(ax,p.yz)-vec3(.72,.985,.56))*vec3(1,1.3,.6))));
 // 귀 안쪽
 vec3 e=vec3(ax,p.yz)-vec3(.74,1.80,-.06);e.xy=rot(.55)*e.xy;c=mix(c,vec3(1.,.66,.60),smoothstep(.155,.115,length(e.xy))*smoothstep(-.02,.02,e.z)*smoothstep(.0,.03,length(p-vec3(0,1.20,0))-.90));
 return c;}
vec3 light(vec3 p,vec3 n,vec3 al,float wrap,float sh,float a){vec3 l=normalize(L0-p);float d=clamp((dot(n,l)+wrap)/(1.+wrap),0.,1.);vec3 key=vec3(1.,.93,.82)*1.55*d*mix(1.,sh,.85);
 vec3 sk=mix(vec3(.55,.33,.20),vec3(.78,.74,.72),n.y*.5+.5)*.52*a;float rim=pow(clamp(dot(n,normalize(vec3(2.6,1.6,-2.4))),0.,1.),1.5)*.6;return al*(key+sk+rim*vec3(1.,.82,.62)*a)+al*al*vec3(.20,.07,.03)*(1.-a*.5);}
vec3 floorC(vec3 p){return vec3(1.05,.72,.46);}
vec3 render(vec3 ro,vec3 rd){
 vec3 bg=mix(vec3(1.20,.74,.42),vec3(1.30,1.0,.70),smoothstep(-.06,.16,rd.y+.02));
 float t=6.;vec2 m;int hit=0;for(int i=0;i<150;i++){vec3 p=ro+rd*t;m=map(p);float off=m.y==1.?flen(p):0.;float d=m.x-off;if(m.y!=1.){d=min(d,furD(p)-flen(p));}if(d<.0012){hit=1;break;}t+=d*.82;if(t>16.)break;}
 if(CUT>.5)bg=vec3(0);if(hit==0){Aout+=CUT>.5?0.:1.;return bg;}
 vec3 p=ro+rd*t;vec3 acc=vec3(0);float T=1.;
 // 털 껍질 속을 지나가며 가닥을 모은다
 float fd=furD(p),L=flen(p);
 if(fd<L+.003&&fd>-.02){vec3 n=nrmF(p);vec3 down=normalize(vec3(p.x*.5,-1.,.25));vec3 cb=down-n*dot(down,n);float sh=shad(p+n*.03,n),a=ao(p,n);float st=L/20./max(.28,abs(dot(rd,n)));float tt=t+st*h1();vec3 col0=vec3(0);
  for(int i=0;i<46;i++){vec3 q=ro+rd*tt;vec2 mm=map(q);if(mm.y!=1.&&mm.x<.001){break;}float d=furD(q);if(d>L*1.02){if(i>6)break;tt+=st;continue;}if(d<.002){vec3 al=coat(q)*.72;acc+=T*light(q,n,al,.45,sh,a*.8);T=0.;break;}
   float u=clamp(d/L,0.,1.);vec3 root=q-n*d-cb*(u*u*.85+u*.25)*L;float cl=vn(root*22.);float g=vn(root*150.)*.72+vn(root*78.)*.28;float den=smoothstep(.34+.42*u+.12*(cl-.5),.60+.42*u+.12*(cl-.5),g);
   float al=1.-exp(-den*st/L*17.);if(al>.003){vec3 c=coat(root)*(.70+.42*u)*(.90+.2*g)*(.93+.14*cl);vec3 nn=normalize(n+cb*.25+(vec3(g,cl,g)-.5)*.35);vec3 cc=light(q,nn,c,.45,sh,mix(a,1.,u*.25));cc+=pow(1.-abs(dot(n,rd)),3.)*.16*u*vec3(1.,.85,.66)*(.35+.65*sh);acc+=T*al*cc;T*=1.-al;}
   if(T<.02)break;tt+=st;}
  t=tt;if(T<.02){Aout+=1.;return acc;}
  for(int i=0;i<90;i++){m=map(ro+rd*t);if(m.x<.001)break;t+=m.x*.85;if(t>16.){Aout+=CUT>.5?1.-T:1.;return acc+T*bg;}}
  p=ro+rd*t;}
 m=map(p);vec3 n=nrm(p,.002);float a=ao(p,n);vec3 c;
 if(m.y==3.){vec3 r=reflect(rd,n);float fr=pow(1.-clamp(dot(-rd,n),0.,1.),5.);vec3 q=vec3(abs(p.x),p.yz)-EYE;vec3 ir=mix(vec3(.010,.005,.004),vec3(.26,.10,.04),smoothstep(.01,-.10,q.y)*smoothstep(.125,.06,length(q.xy)));float side=sign(p.x);vec2 g=vec2(p.x-side*EYE.x,q.y);float k1=smoothstep(.036,.028,length((g-vec2(-.036,.040))*vec2(1.,.9))),k2=smoothstep(.015,.010,length(g-vec2(.040,-.032)));c=ir*1.5+vec3(1.,.9,.78)*(fr*.35+.012)+vec3(2.6,2.5,2.35)*k1+vec3(1.5,1.4,1.3)*k2;c*=mix(.55,1.,a);}
 else if(m.y==7.){float sh=shad(p+n*.01,n);c=mix(light(p,n,floorC(p),.1,sh,a)*.50,bg,smoothstep(2.,6.5,length(p.xz)));c=mix(c,bg,.25);}
 else if(m.y==1.){c=light(p,nrmF(p),coat(p)*.7,.45,shad(p+n*.03,n),a);}
 else if(m.y==6.){vec3 k=p-vec3(0,.49,.90);vec3 r=reflect(rd,n);float f=pow(1.-clamp(dot(-rd,n),0.,1.),5.);float sh=shad(p+n*.01,n);vec3 g=vec3(1.,.50,.07);k.yz=rot(.10)*k.yz;if(won(k.xy)<.018)g=vec3(.72,.27,.03);c=light(p,n,g*.72,.2,sh,a)+env(r)*mix(g,vec3(1),f)*.34*a;}
 else{vec3 al=m.y==2.?vec3(1.,.49,.43):m.y==4.?vec3(.16,.05,.03):vec3(.25,.45,.85);if(p.y>1.05&&m.y==2.)al=vec3(.95,.40,.40);float sh=shad(p+n*.01,n);c=light(p,n,al,.4,sh,a);if(m.y==2.){vec3 r=reflect(rd,n);c+=env(r)*(p.y>1.05?.06:.018);}}
 Aout+=1.;return acc+T*c;}
void main(){vec3 s=vec3(0);Aout=0.;for(int k=0;k<4;k++){seed=fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))*52.98+float(S0*4+k)*.618);h1();h1();vec2 j=vec2(h1(),h1());vec2 uv=(gl_FragCoord.xy+j-R*.5)/R.y;
  vec3 ro=vec3(-1.3,1.75,9.6),ta=vec3(0,.95,0);vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);vec3 rd=normalize(w*3.75+u*uv.x+v*uv.y);s+=min(render(ro,rd),vec3(4.));}
 O=vec4(s/4.,Aout/4.);}
