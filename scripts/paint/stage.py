"""썰 극장 세트. 벽·바닥은 한 장(st-<곳>, 칸당 2px)으로, 가구는 낱장(st-<곳>-<이름>)으로 칠한다.
좌표는 src/components/theater/Backdrops.tsx의 400x300 그대로, 바닥선 y=228"""
from house import *
import scene, eng
import os; P=5 if os.environ.get('PAINT_OUT') else 2; BX=(-130,-370,660,840); FL=228
INK='#5a4636'; INKS=('#7a5040','#6b3f31','#7a5a3c','#6b4a3a',INK,'#2d2018')
def G():
    return np.meshgrid(BX[0]+(np.arange(BX[2]*P,dtype=np.float32)+.5)/P,BX[1]+(np.arange(BX[3]*P,dtype=np.float32)+.5)/P)
def nz(sx,sy,seed): return noise(BX[3]*P,BX[2]*P,sx*P,sy*P,seed)
def V(a): return np.asarray(a,np.float32)[...,None]
def mulc(c,col_,a): return c*(1-V(a)*(1-np.array(col_,np.float32)))
def scrc(c,col_,a): return 1-(1-c)*(1-V(a)*np.array(col_,np.float32))
def paste(c,t,x,y,s=1.,op=1.):
    """S=8로 칠한 조각을 배경(P) 위에"""
    h,w=int(round(t.shape[0]/S*s*P)),int(round(t.shape[1]/S*s*P)); t=down(t,w,h); x0,y0=int((x-BX[0])*P),int((y-BX[1])*P); X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(c.shape[1],x0+w),min(c.shape[0],y0+h)
    if X1<=X0 or Y1<=Y0: return
    q=t[Y0-y0:Y1-y0,X0-x0:X1-x0]; k=q[...,3:]*op; c[Y0:Y1,X0:X1]=c[Y0:Y1,X0:X1]*(1-k)+q[...,:3]*k
def wallp(X,Y,top,bot,lx=200,ly=60,k=1.,grain_=.007):
    """회벽: 결, 창 쪽에 고인 빛, 구석의 그늘"""
    c=mix(hx(top),hx(bot),V(sm(-120,FL,Y)))*(1+V(nz(.6,.6,8))*grain_+V(nz(26,18,9))*.007); d=np.hypot((X-lx)/260,(Y-ly)/210); f=sm(-370,-250,Y)
    c=scrc(c,(1,.95,.82),(1-sm(0,1,d))*.34*k); return mulc(c,(.66,.44,.40),sm(.55,1.9,d)*.20*f)
def band(c,X,Y,y0,col_,rail=True):
    """허리 몰딩 아래 벽"""
    q=sm(y0-.4,y0+.4,Y)*(Y<FL); t=hx(col_)*(1+V(nz(.5,.5,12))*.008)*mix(1.03,.93,V(sm(y0,FL,Y))); c=mix(c,t,V(q))
    s=np.abs(((X+20)%40)-20); c=mulc(c,(.62,.44,.36),np.exp(-(s/.6)**2)*(Y>y0+9)*(Y<FL-8)*.42); c=scrc(c,(1,.97,.9),np.exp(-((s-1.3)/.6)**2)*(Y>y0+9)*(Y<FL-8)*.30)
    if rail: c=rail_(c,X,Y,y0-4,8,col_)
    return c
def rail_(c,X,Y,y,h,col_):
    v=(Y-y)/h; q=(sm(-.05,.05,v)*(1-sm(.95,1.05,v))); t=hx(col_)*(1+V(nz(20,.35,14))*.018); t=t*mix(1.12,.80,V(sm(.1,1,v))); t=mix(t,1,V((1-sm(.06,.22,np.abs(v-.18)))*.5)); c=mulc(c,(.55,.36,.32),np.exp(-(np.maximum(0,Y-y-h)/4)**2)*(Y>y+h)*.42); return mix(c,np.clip(t,0,1),V(q))
def tiles(c,X,Y,y0,st,col_,line,sy=None):
    sy=sy or st; u,v=(X+400)%st,(Y-y0)%sy; i=np.floor((X+400)/st)*13+np.floor((Y-y0)/sy)*7; r=(np.sin(i*12.9898)*43758.5453)%1; e=np.minimum(np.minimum(u,st-u),np.minimum(v,sy-v)); t=hx(col_)*(1+V(r-.5)*.045)*mix(1.03,.95,V(v/sy)); t=mix(hx(line),t,V(sm(.35,1.1,e)))
    t=mix(t,1,V(((1-sm(.5,1.1,np.abs(np.minimum(u,v)-1.9)))*(e>1.1)*.5+np.exp(-(((u-st*.28)/(st*.10))**2+((v-sy*.26)/(sy*.07))**2))*.45))); t=t*mix(.90,1,V(sm(.8,3,np.minimum(st-u,sy-v)))); q=sm(y0-.4,y0+.4,Y)*(Y<FL); return mix(c,t,V(q))
def floor_(c,X,Y,kind_,base,dark,y0=FL,lx=200,slant=160/872):
    """비스듬한 이음매가 있는 바닥 (원래 선 그대로 40칸 간격)"""
    d=np.maximum(0,Y-y0); u=X+d*slant; w=150*np.log1p(d/90)*1.25; i=np.floor(u/40); r=(np.sin(i*78.233+3)*43758.5453)%1; e=np.minimum(u%40,40-u%40); pw=sm(0,70,d); q=V(Y>=y0); b=hx(base)
    def tex(sx,sy,seed,off=0.):
        T=noise(900,1700,sx*P,sy*P,seed); return cv2.remap(T,((u+420)*P*.8).astype(np.float32)%1690,((w+off)*P).astype(np.float32)%890,cv2.INTER_LINEAR)
    if kind_=='wood':
        off=r*400; g=tex(.55,26,41,off); g2=tex(2.2,60,42,off); ring=np.sin(u*1.5+g2*2.2+r*40)*.5+.5; t=mix(b*1.06,hx(dark),V(np.clip(.26*ring**2+.12*g+.10*g2+.14,0,.85)))*(1+V(r-.5)*.13); jn=np.abs(((w+off)%118)-59); t=t*mix(.60,1,V(sm(0,.9,59-jn+0.0)))
        t=t*mix(.56,1,V(sm(.1,1.1,e))); t=mix(t,1,V((1-sm(.3,.9,np.abs(u%40-2)))*.22))
    elif kind_=='carpet':
        t=b*(1+V(tex(.35,.35,43))*.055+V(tex(7,9,44))*.018)*(1+V(r-.5)*.05); t=t*mix(.84,1,V(sm(0,1.6,e)))
    elif kind_=='tile':
        v=w%34; j=np.floor(w/34); r2=(np.sin(i*12.99+j*78.2)*43758.5)%1; e2=np.minimum(e,np.minimum(v,34-v)*.8); t=b*(1+V(r2-.5)*.07)*(1+V(tex(8,5,45))*.018); t=mix(hx(dark),t,V(sm(.3,1.1,e2))); t=mix(t,1,V((1-sm(.4,.9,np.abs(np.minimum(u%40,v)-1.8)))*(e2>1)*.34))
    else:
        t=b*(1+V(tex(9,9,46))*.014)*(1+V(r-.5)*.03); sp=tex(.45,.35,47); t=mix(t,hx(dark),V(sm(1.9,2.6,sp)*.5)); t=mix(t,1,V(sm(1.9,2.6,-sp)*.4)); t=t*mix(.74,1,V(sm(.1,1.1,e))); t=mix(t,1,V((1-sm(.3,.9,np.abs(u%40-2)))*.28))
    gl=np.exp(-((X+d*.25-lx)/105)**2)*np.exp(-((d-52)/62)**2); t=scrc(t,(1,.95,.84),gl*(.22 if kind_=='wood' else .12 if kind_=='carpet' else .36)); t=mulc(t,(.50,.32,.32),(1-sm(0,30,d))*.42); t=mulc(t,(.62,.42,.40),sm(60,240,d)*.20)
    return mix(c,np.clip(t,0,1),q)
def ends(c,w=None):
    """위아래 끝은 한 색으로 모아서 그 바깥을 단색으로 이어도 티가 안 나게"""
    a,b=c[:8].mean((0,1)),c[-8:,:w].mean((0,1)); n=60*P; t=np.linspace(1,0,n,dtype=np.float32)[:,None,None]; t=t*t*(3-2*t); c[:n]=mix(c[:n],a,t); c[-n:]=mix(c[-n:],b,t[::-1]); return np.clip(c,0,1)
def clouds(c,L_):
    for x,y,s,sd in L_: paste(c,sprite((-16,-11,32,20),lambda q:cloud(q,sd)),x-16*s,y-11*s,s)
def sunp(c,X,Y,x,y,r):
    d=np.hypot(X-x,Y-y); c=scrc(c,(1,.93,.66),np.exp(-(d/(r*2.6))**2)*.55); return mix(c,mix(np.array([1,.99,.88],np.float32),hx('#ffdd78'),V(sm(0,r,d))),V(1-sm(r-.8,r+.3,d)))
# ── 벽과 바닥 ──
def b_office(X,Y):
    c=wallp(X,Y,'#f7e7cd','#f8e6c8',200,70); c=rail_(c,X,Y,-63,6,'#f3dfbd'); c=band(c,X,Y,190,'#efd9b3'); c=rail_(c,X,Y,219,9,'#dcb98c'); return floor_(c,X,Y,'wood','#e3ba88','#b98453')
def b_meeting(X,Y):
    c=wallp(X,Y,'#e3ebf4','#eaf0f7',200,70,.8); c=rail_(c,X,Y,219,9,'#cfd8e4'); return floor_(c,X,Y,'carpet','#c6bfd8','#a79fc2')
def b_pantry(X,Y):
    c=wallp(X,Y,'#eaf5ef','#f1f9f4',170,60,.7); c=tiles(c,X,Y,100,40,'#f0f9f3','#c4dccd',32); c=rail_(c,X,Y,96,6,'#e2f0e7'); c=rail_(c,X,Y,220,8,'#cfc4b0'); return floor_(c,X,Y,'tile','#dcd4c5','#b3a994')
def b_elevator(X,Y):
    c=wallp(X,Y,'#ebe4d8','#ede6da',200,60); m=nz(30,9,21); v=np.exp(-(m/.06)**2)*.5+np.exp(-((m-1.1)/.05)**2)*.35; c=mix(c,hx('#d3c7b2'),V(v*.4))
    for y in(60,140,-60,-180): c=mulc(c,(.60,.46,.40),np.exp(-((Y-y)/.7)**2)*.42); c=scrc(c,(1,.98,.92),np.exp(-((Y-y-1.6)/.8)**2)*.45)
    c=mulc(c,(.60,.46,.40),np.exp(-((((X+60)%130)-65)/.6)**2)*(Y<FL)*.26); c=rail_(c,X,Y,218,10,'#cfc3ae'); return floor_(c,X,Y,'tile','#d2c9b8','#a79d89')
def b_subway(X,Y):
    c=wallp(X,Y,'#dbe3ec','#e4eaf1',200,20,.8); s=np.abs(((X+50)%140)-70); c=mulc(c,(.5,.5,.58),np.exp(-((s-70)/.7)**2)*.40); c=scrc(c,(1,1,1),np.exp(-((s-67.6)/.9)**2)*.5); c=scrc(c,(1,.99,.94),np.exp(-((Y+40)/16)**2)*.55); c=mix(c,hx('#8fb3e0'),V((1-sm(3.6,4.2,np.abs(Y-134)))*.8)); return floor_(c,X,Y,'vinyl','#bcc3cd','#8f98a5')
def b_building(X,Y):
    c=mix(hx('#8ecbf3'),hx('#e3f4fd'),V(sm(-260,210,Y)))*(1+V(nz(60,12,3))*.007); c=sunp(c,X,Y,330,-60,25); clouds(c,[(10,-26,2.9,1),(292,34,2.5,2),(-70,-150,2.6,3),(420,-190,3,1)])
    d=np.maximum(0,Y-FL); t=hx('#bfb8ab')*(1+V(nz(.4,.35,30))*.05+V(nz(20,6,31))*.02); u=X+(X-200)*d/190; w=150*np.log1p(d/90)*1.25; e=np.minimum(np.minimum(u%52,52-u%52),np.minimum(w%30,30-w%30)); t=t*mix(.72,1,V(sm(.1,1.1,e))); t=mix(t,1,V((1-sm(.3,.9,np.abs(np.minimum(u%52,w%30)-1.7)))*.25)); t=mulc(t,(.5,.36,.4),(1-sm(0,26,d))*.40); return mix(c,np.clip(t,0,1),V(Y>=FL))
def ridge(X,pts,rough,seed):
    l=np.interp(X[0],*zip(*pts)); n=noise(1,X.shape[1],9*P,1,seed)[0]*rough+noise(1,X.shape[1],2*P,1,seed+1)[0]*rough*.35; return (l+n)[None,:]
def b_wasteland(X,Y):
    c=mix(hx('#747d8c'),hx('#b9bec5'),V(sm(-280,170,Y))); q=nz(50,9,5); c=mix(c,hx('#5d6573'),V(sm(.2,1.9,q)*.42*(1-sm(40,160,Y)))); c=mix(c,hx('#d5d8da'),V(sm(.5,2,-nz(60,7,6))*.35))
    for pts,a,b_,sd,ro in(([(-130,120),(-40,96),(60,128),(150,84),(260,126),(380,100),(530,118)],'#858d9a','#a3a9b2',60,3),([(-200,90),(-60,150),(60,70),(200,160),(320,80),(460,150),(800,110)],'#464d5a','#6f7682',64,2.4)):
        l=ridge(X,pts,ro,sd); k=sm(-.6,.6,Y-l); rk=nz(7,8,sd+3)*.6+nz(2.2,2.6,sd+5)*.5; g=np.gradient(l[0])[None,:]; t=mix(hx(a),hx(b_),V(sm(0,95,Y-l)))*(1+V(np.clip(-cv2.GaussianBlur(np.repeat(g,X.shape[0],0).astype(np.float32),(0,0),9)*.55*np.exp(-(Y-l)/60)+rk*.13,-.5,.5))*.42); c=mix(c,np.clip(t,0,1),V(k))
    d=np.maximum(0,Y-200); t=mix(hx('#8d939b'),hx('#b3b7bc'),V(sm(0,120,d)))*(1+V(nz(.5,.3,70))*.05+V(nz(14,4,71))*.035); K=svg('<g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><g stroke-width="2.6"><path d="M20 250 l40 10 l20 -8 l50 14 M210 240 l30 16 l40 -6 l30 20 M60 300 l60 -10 l30 16 l70 -6 M260 290 l40 14 l60 -10"/><path d="M-120 330 l80 -20 l40 24 M330 340 l60 -18 l70 20 M80 380 l90 10 l40 -22 M-110 260 l50 8 l30 -10 M400 262 l44 -8 l50 14 M200 420 l70 -12 l60 18 M-90 410 l80 10 l60 -18"/></g><path stroke-width="1.3" d="M60 260 l-6 18 l10 16 M130 266 l14 18 M240 256 l-10 20 M120 290 l8 -16 M300 304 l-6 26 M170 390 l12 24 M390 322 l8 -22 M310 270 l22 8 M0 310 l-20 22"/></g>',BX,P)[...,3]
    K=cv2.remap(K,(np.arange(K.shape[1],dtype=np.float32)[None,:]+nz(3,3,73)*1.6).astype(np.float32),(np.arange(K.shape[0],dtype=np.float32)[:,None]+nz(3,3,74)*1.3).astype(np.float32),cv2.INTER_LINEAR)
    t=mix(t,hx('#4a505a'),V(K*.85)); t=mix(t,1,V(np.clip(np.roll(K,(3,2),(0,1))-K,0,1)*.38)); t=mulc(t,(.5,.5,.58),(1-sm(0,24,d))*.35); return mix(c,np.clip(t,0,1),V(Y>=200))
def b_halo(X,Y):
    d=np.hypot(X-200,(Y-170)); c=mix(hx('#fffdf0'),hx('#ffe08a'),V(sm(20,420,d))); c=mix(c,hx('#f6bf57'),V(sm(330,700,d)*.7)); c=c*(1+V(nz(40,40,4))*.008); r=np.random.default_rng(3)
    for i in range(90): a,q=r.random()*6.28,70+r.random()*330; x,y,s=200+math.cos(a)*q,170+math.sin(a)*q,.8+r.random()**2*2.6; x0,y0=int((x-12-BX[0])*P),int((y-12-BX[1])*P); B=(slice(max(0,y0),max(0,y0+24*P)),slice(max(0,x0),max(0,x0+24*P))); c[B]=scrc(c[B],(1,1,.9),np.exp(-((X[B]-x)**2+(Y[B]-y)**2)/(2*s*s))*.8)
    return c
def b_rain(X,Y):
    c=mix(hx('#454c5d'),hx('#717a8e'),V(sm(-260,210,Y))); c=c*(1+V(nz(44,16,5))*.035); st=sm(1.1,2.2,cv2.remap(nz(.35,11,6),(np.arange(X.shape[1],dtype=np.float32)[None,:]+np.arange(X.shape[0],dtype=np.float32)[:,None]*.17)%(X.shape[1]-2),np.repeat(np.arange(X.shape[0],dtype=np.float32)[:,None],X.shape[1],1),cv2.INTER_LINEAR)); c=scrc(c,(.7,.8,1),st*.16)
    d=np.maximum(0,Y-FL); t=mix(hx('#3c4353'),hx('#555d70'),V(sm(0,160,d)))*(1+V(nz(.5,.4,31))*.035); pu=sm(.55,.75,nz(26,5,33)+np.exp(-((X-200)/80)**2-((d-38)/16)**2)*1.5)*(d>5); t=mix(t,mix(hx('#7f8ba4'),hx('#596379'),V(sm(0,120,d))),V(pu*.75)); t=scrc(t,(.8,.9,1),pu*sm(.8,2,nz(16,.9,34))*.35); t=mulc(t,(.4,.4,.5),(1-sm(0,26,d))*.45); return mix(c,np.clip(t,0,1),V(Y>=FL))
def b_space(X,Y):
    c=mix(hx('#14163a'),hx('#2b2a5c'),V(sm(-370,470,Y))); a=(X-200)*.5+(Y-90)*.9+nz(40,40,5)*30; m=np.exp(-(a/85)**2)*(.6+.4*sm(-1.5,1.5,nz(18,18,6))); c=c+V(m)*np.array([.20,.12,.32],np.float32); c=c+V(np.exp(-((a-30)/40)**2)*sm(-.5,2,nz(22,22,7)))*np.array([.24,.10,.20],np.float32); c=mulc(c,(.3,.3,.5),sm(.4,1.8,nz(20,12,8))*m*.6); r=np.random.default_rng(6)
    for i in range(900):
        x,y,s=BX[0]+r.random()*BX[2],BX[1]+r.random()*BX[3],.30+r.random()**5*1.5; n=int(s*5*P+3); x0,y0=int((x-BX[0])*P),int((y-BX[1])*P); B=(slice(max(0,y0-n),y0+n),slice(max(0,x0-n),x0+n)); cc=[(1,1,1),(1,.9,.75),(.78,.87,1)][i%3]; dd=(X[B]-x)**2+(Y[B]-y)**2; c[B]=scrc(c[B],cc,np.exp(-dd/(2*s*s))*(.45+.5*r.random()))
        if s>1.25: c[B]=scrc(c[B],cc,(np.exp(-np.abs(X[B]-x)/(s*1.6))*np.exp(-((Y[B]-y)/.35)**2)+np.exp(-np.abs(Y[B]-y)/(s*1.6))*np.exp(-((X[B]-x)/.35)**2))*.7)
    return c
def b_restroom(X,Y):
    c=wallp(X,Y,'#dfefec','#e7f4f1',60,60,.7); c=tiles(c,X,Y,0,26,'#e6f4f1','#bcd6d0'); c=rail_(c,X,Y,-5,6,'#cfe4df'); c=rail_(c,X,Y,220,8,'#b9cfca'); c=scrc(c,(1,1,.96),(1-sm(0,1,np.hypot((X-60)/170,(Y-40)/130)))*.25*(Y<FL)); return floor_(c,X,Y,'tile','#d3dcda','#a5b8b4')
def b_copyroom(X,Y):
    c=wallp(X,Y,'#e9edf3','#eff2f6',210,50,.7); c=band(c,X,Y,190,'#dde2ea'); c=rail_(c,X,Y,219,9,'#c3cad6'); return floor_(c,X,Y,'vinyl','#ccd1db','#9ca4b3')
def b_home(X,Y):
    c=wallp(X,Y,'#ecdecd','#f0e2cf',158,70,.7); c=band(c,X,Y,198,'#e5d3bb'); c=rail_(c,X,Y,219,9,'#d2b593'); c=scrc(c,(.75,.82,1),(1-sm(0,1,np.hypot((X-158)/120,(Y-76)/100)))*.12); return floor_(c,X,Y,'wood','#d9b689','#aa7d50',lx=150)
def b_beach(X,Y):
    c=mix(hx('#86cdf5'),hx('#e6f6fd'),V(sm(-280,105,Y)))*(1+V(nz(60,12,3))*.006); c=sunp(c,X,Y,320,20,28); clouds(c,[(12,20,2.9,1),(190,-18,2.4,2),(420,-90,3,3),(60,-170,3.4,2)])
    d=np.maximum(0,Y-110); sea=mix(hx('#3f9fdc'),hx('#8fdcf0'),V(sm(0,130,d))); w=nz(15,.8,60)*(1-sm(0,60,d))+nz(24,2.2,61)*sm(0,60,d); sea=sea*(1-V(sm(.4,2,-w))*.10); sea=mix(sea,1,V(sm(1.0,2.4,w)*.42)); gl=np.exp(-((X-320)/(22+d*.25))**2)*sm(.7,1.8,nz(4,.7,62))*(1-sm(20,120,d)); sea=scrc(sea,(1,.96,.8),gl*.8); c=mix(c,np.clip(sea,0,1),V(sm(109.6,110.4,Y))); c=mulc(c,(.3,.5,.7),np.exp(-((Y-110)/1)**2)*.35)
    # 모래: 원래 곡선 그대로
    al=svg('<path d="M-400 180 C-100 176 120 182 196 228 C214 260 220 300 224 1200 H-400Z" fill="#fff"/>',BX,P)[...,3]; di=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)/P; do=cv2.distanceTransform((al<=.5).astype(np.uint8),cv2.DIST_L2,5)/P
    c=mix(c,hx('#c8f1f2'),V(np.exp(-do/11)*.75*(al<.5))); foam=(1-sm(3.6,5.2,do+nz(4,3,64)*1.2)); c=mix(c,1,V(foam*(al<.99)*(.80+.15*np.clip(nz(1.4,1.1,65),-1,1)).clip(0,1)))
    sd=mix(hx('#cfa96c'),hx('#f7e2b0'),V(sm(1,15,di+nz(8,4,66)*2))); rp=np.sin((Y+X*.12+nz(26,7,70)*4)/3.4); sd=sd*(1+V(rp)*.020+V(nz(.35,.35,71))*.05+V(nz(22,9,72))*.016); sd=mix(sd,1,V(sm(2.3,3,nz(.5,.5,73))*.5)); c=mix(c,np.clip(sd,0,1),V(al)); r=np.random.default_rng(8)
    for i in range(46):
        x,y,s=-130+r.random()*330,205+r.random()*240,.8+r.random()*1.5; B=(slice(int((y-6-BX[1])*P),int((y+6-BX[1])*P)),slice(max(0,int((x-6-BX[0])*P)),max(0,int((x+6-BX[0])*P))))
        if c[B].size==0: continue
        a=(1-sm(.8,1.2,np.hypot((X[B]-x)/s,(Y[B]-y)/(s*.65))))*(al[B]>.9); sh=(1-sm(.7,1.3,np.hypot((X[B]-x-.6)/s,(Y[B]-y-.7)/(s*.65))))*(al[B]>.9); c[B]=mulc(c[B],(.55,.36,.28),sh*.45); c[B]=mix(c[B],hx(('#fff6e2','#dcb884','#f6b8a0','#c9a06a')[i%4]),V(a))
    return c
BG={k[2:]:v for k,v in list(globals().items()) if k.startswith('b_')}
def bg(k): X,Y=G(); return ends(BG[k](X,Y).astype(np.float32),600 if k=='beach' else None) # 바닷가 아래쪽은 모래색으로 (바다는 앞 그림이 덮는다)
# ── 가구 낱장 ──
SPR={}
def add(n,box,f,sh=None,mat={},foot=None,px=3.2,lw=None,post=None,rmax=5.,fn=None):
    SPR['st-'+n]=dict(box=box,f=f,sh=sh,mat=mat,foot=foot,px=px,lw=lw,post=post,rmax=rmax,fn=fn)
ALL=(slice(None),slice(None))
def job(d):
    b=d['box']; A=np.zeros((int(round(b[3]*S)),int(round(b[2]*S)),4),np.float32)
    if d['fn']: d['fn'](A,b)
    if d['f']: over(A,ALL,*(lambda t:(t[...,:3],t[...,3]))(paint(d['f'],b,mat=d['mat'],ink=INKS,line=.52,lw=d['lw'],rmax=d['rmax'])))
    if d['post']: d['post'](A,b)
    if d['foot']: # 바닥에 닿는 그늘
        x0,x1,y=d['foot']; X,Y=grid(b); u=np.maximum(0,np.maximum(x0-X,X-x1))/7; q=np.exp(-u**2-((Y-y)/3.4)**2)*.50; O=np.zeros_like(A); over(O,ALL,np.array([.28,.13,.12],np.float32),q.astype(np.float32)); over(O,ALL,A[...,:3],A[...,3]); A=O
    return under(A,d['sh']) if d['sh'] else A
WS=[(3.2,4.6,3.4,.62),(.8,1.4,.9,.5)]; SS=[(3.6,1.6,3.6,.55),(.8,.8,.9,.4)]; TS=[(1.,1.4,1.1,.55)]
def I(w=3): return f'stroke="{INK}" stroke-width="{w}"'
def R(x,y,w,h,f,r=2,s=3): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"'+(f' {I(s)}' if s else '')+'/>'
def L_(d,c=INK,w=2.4): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def sheen(x,y,w,h,pts,op=.30):
    """유리에 비친 빗금 빛"""
    def f(A,b):
        X,Y=grid(b); q=np.zeros_like(X); g=X-x+(Y-y)*.55
        for a0,wd,o in pts: q+=sm(a0,a0+.8,g)*(1-sm(a0+wd,a0+wd+.8,g))*o
        over(A,ALL,np.array([1,1,.98],np.float32),(q*op*3*sil(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2"/>',b)*(1-sm(y,y+h*1.1,Y)*.6)).clip(0,1).astype(np.float32))
    return f
def winsky(x,y,w,h,k,r=3):
    def f(A,b):
        q=Cv((0,0,86,58)); scene.sky(q,k); scene.hills(q,k)
        if k=='night': scene_put(q,sprite((-18,-18,36,36),scene.moon),66,15,.62)
        else: scene_put(q,sprite((-16,-11,32,20),lambda c:cloud(c,1)),30,17,.72); scene_put(q,sprite((-16,-11,32,20),lambda c:cloud(c,2)),62,27,.5)
        cw=min(86,58*w/h); x0=int((86-cw)/2*S)+(40 if k=='night' else 0); c=cv2.resize(q.a[:,x0:x0+int(cw*S)],(int(w*S),int(h*S)),interpolation=cv2.INTER_CUBIC); B=(slice(int((y-b[1])*S),int((y-b[1])*S)+c.shape[0]),slice(int((x-b[0])*S),int((x-b[0])*S)+c.shape[1])); X,Y=grid(b); e=np.minimum(np.minimum(X-x,x+w-X),np.minimum(Y-y,y+h-Y))[B]; c=np.clip(c,0,1)*mix(np.array([.70,.58,.62],np.float32),1,V(sm(0,7,e))); over(A,B,c.astype(np.float32),np.ones(c.shape[:2],np.float32))
    return f
def scene_put(q,t,x,y,s): t=cv2.resize(t,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=t.shape[:2]; q.put((x-w/S/2,y-h/S/2,w/S,h/S),t[...,:3],t[...,3])
def frame_(x,y,w,h,c='#a8703f',t=5): return f'<path d="M{x+w/2} {y} V{y+h} M{x} {y+h/2} H{x+w}" fill="none" stroke="{c}" stroke-width="{t*.72}"/><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="none" stroke="{c}" stroke-width="{t}"/>'+R(x-7,y+h,w+14,6,c,1.5,2)
# 시계 (가운데 0,0 / 반지름 20)
add('clock',(-28,-26,60,62),'<circle r="21" fill="#8f5f3f" stroke="#5a4636" stroke-width="1.6"/><circle r="17" fill="#fffaf0" stroke="#5a4636" stroke-width="1.2"/>'+''.join(f'<path d="M0 -15 v{2.2 if i%3 else 3.4}" stroke="#7a5040" stroke-width="{.9 if i%3 else 1.5}" stroke-linecap="round" transform="rotate({i*30})"/>' for i in range(12))+L_('M0 0 V-11.5 M0 0 L8.4 3.8','#4a3528',2.2)+'<circle r="1.9" fill="#e8504b"/>',WS,{'#8f5f3f':'wood'},px=4)
# 사무실
add('office-window',(136,20,136,122),frame_(150,30,104,92),WS,fn=winsky(150,30,104,92,'day'),post=sheen(152,32,100,88,[(34,15,.34),(56,5,.24),(104,12,.24)]))
add('office-poster',(284,26,80,70),R(292,34,62,50,'#fffaf0',2,2.4)+L_('M300 76 H347 M300 76 V42','#b9a48a',1.2)+'<path d="M302 74 L316 62 L328 68 L344 46 L344 75.4 L302 75.4Z" fill="#e8504b" opacity=".16"/>'+L_('M302 74 L316 62 L328 68 L344 46','#e8504b',3)+'<path d="M344 41 l4.4 6.6 -8 .6z" fill="#e8504b"/><circle cx="323" cy="37" r="2.2" fill="#4a90d9"/>',[(1.6,2.4,1.8,.6),(.5,.8,.6,.4)])
def drawers(x,y,w,h,n,c): 
    s=R(x,y,w,h,c,3,3); q=(h-4)/n
    for i in range(n): yy=y+2+i*q; s+=R(x+3,round(yy+1,1),w-6,round(q-2,1),c,2,1.6)+R(x+w/2-9,round(yy+q*.36,1),18,4.4,'#8f99a8',2,1.3)+R(x+w/2-7,round(yy+q*.36-7.5,1),14,5,'#fffaf0',.6,.9)
    return s
add('office-cabinet',(304,122,90,118),drawers(318,134,56,94,3,'#c6cfdb'),SS,{'#c6cfdb':'metal'},foot=(320,374,229))
def leaffg(A,b):
    for d,v,c0,c1,sd in(('M-20 300 C-10 240 20 210 46 196 C40 232 22 268 8 300Z','<path d="M-8 300 C2 258 22 226 44 199 M6 262 l20 -10 M0 280 l20 -6 M16 242 l16 -10" fill="none" stroke="#fff" stroke-width="1.8"/>','#8fd0a0','#4a9a66',5),('M-6 300 C12 262 40 246 70 240 C58 268 36 290 24 300Z','<path d="M6 300 C20 274 44 254 67 242 M26 272 l20 2 M40 260 l16 0" fill="none" stroke="#fff" stroke-width="1.6"/>','#a9dfae','#5fae76',6)):
        t=sprite(b,lambda cv:scene.leaf(cv,d,v,b,c0,c1,seed=sd,r=12,lw=1.3)); over(A,ALL,t[...,:3],t[...,3])
add('office-leaf',(-30,186,110,124),'',fn=leaffg)
# 회의실
add('meeting-board',(100,16,206,146),R(110,26,180,112,'#aeb8c6',4,2.4)+R(115,31,170,102,'#ffffff',1.5,1)+L_('M126 50 h70 M126 66 h104 M126 82 h56','#3b7fd8',3)+'<circle cx="250" cy="96" r="22" fill="none" stroke="#e8504b" stroke-width="3"/>'+L_('M126 106 q30 -20 60 0 t60 0','#3b7fd8',2.4)+R(150,137,100,8,'#c3ccd8',2,1.8)+R(160,134,20,4.4,'#3b7fd8',2,1)+R(184,134,20,4.4,'#e8504b',2,1)+R(214,131,22,7,'#5c5f6e',1.5,1.2),WS,{'#aeb8c6':'metal','#c3ccd8':'metal','#3b7fd8':'cloth'},post=sheen(115,31,170,102,[(30,30,.22),(74,7,.18)],.34))
cup=lambda x,y,w,h,c,c2: R(x,y,w,h,c,3,1.6)+f'<ellipse cx="{x+w/2}" cy="{y+1.6}" rx="{w/2-1.4}" ry="2" fill="{c2}"/>'
add('meeting-table',(-130,228,660,242),f'<path d="M100 240 q8 -1 7 4 q-1 4 -8 3" fill="none" stroke="#f4f1ea" stroke-width="2.6"/>'+R(74,234,26,14,'#fffdf8',3,1.6)+'<ellipse cx="87" cy="236" rx="11" ry="2.2" fill="#7a4a2c"/>'+R(296,236,26,12,'#dfe9fb',3,1.6)+'<ellipse cx="309" cy="238" rx="11" ry="2" fill="#a9763f"/>'+R(-140,259,680,230,'#b98658',0,2.4)+R(-140,246,680,14,'#d6a673',3,2.4),rmax=4,px=2.4)
# 탕비실
door=lambda x,y,w,h,c,kx: R(x,y,w,h,c,2,1.8)+R(x+6,y+6,w-12,h-12,c,1.5,1)+f'<circle cx="{kx}" cy="{y+h*.72}" r="2.6" fill="#d9b45a" {I(1)}/>'
add('pantry-shelf',(-22,12,280,86),R(-10,20,250,62,'#efdcbe',3,3)+door(-6,24,76,54,'#f3e2c8',64)+door(75,24,78,54,'#f3e2c8',82)+door(158,24,78,54,'#f3e2c8',166),WS,{'#efdcbe':'wood','#f3e2c8':'wood'})
add('pantry-counter',(-22,98,262,142),R(-10,170,230,58,'#d9c3a2',2,3)+door(-5,176,72,48,'#dfcaab',60)+door(71,176,72,48,'#dfcaab',78)+door(147,176,69,48,'#dfcaab',154)+R(-12,159,235,13,'#b98d62',3,2.6)
 +R(40,110,48,52,'#5c5f6e',5,2.6)+R(44,113,40,7,'#7a7e90',2,0)+R(51,123,26,13,'#9fd8ff',2,1.4)+R(50,139,28,21,'#3e414e',2,1)+R(45,157,38,4,'#8f95a6',1,1)+'<circle cx="82" cy="129" r="1.8" fill="#ff8b7a"/>'+cup(56,147,16,12,'#ffffff','#6b3f24')
 +R(120,140,18,21,'#ffffff',3,1.8)+L_('M138 146 q7 0 6 5 q-1 5 -6 4',INK,1.6)+R(123,147,12,5,'#ff9f8f',1,0)+R(146,146,16,15,'#ffdf84',3,1.8)+f'<ellipse cx="154" cy="147.4" rx="6.4" ry="1.7" fill="#f3b94e"/>',SS,{'#dfcaab':'wood','#d9c3a2':'wood','#b98d62':'wood'},foot=(-10,220,229))
note=lambda x,y,w,h,r: f'<g transform="rotate({r} {x+w/2} {y+h/2})">{R(x,y,w,h,"#ffe56b",.5,.9)}<path d="M{x+w/2-6} {y-2.4} h12 v4.6 h-12z" fill="#fff6d8" opacity=".8"/></g>'
fr=R(284,224,12,7,'#5c5f6e',1,1)+R(352,224,12,7,'#5c5f6e',1,1)
add('pantry-fridge',(264,50,124,192),fr+R(280,62,88,165,'#eef0ee',7,2.8)+R(282,64,84,56,'#f8f8f5',6,1.2)+R(282,122,84,103,'#f8f8f5',6,1.2)+R(287,82,5,26,'#a9b2bf',2.5,1.2)+R(287,132,5,40,'#a9b2bf',2.5,1.2)+note(316,140,34,30,6)+'<circle cx="352" cy="78" r="4" fill="#ff8b7a" stroke="#5a4636" stroke-width="1"/><path d="M332 80 q4 -7 8 0 q-4 7 -8 0z" fill="#7cc68a" stroke="#5a4636" stroke-width="1"/>',SS,{'#eef0ee':'metal','#f8f8f5':'metal'},foot=(284,364,230))
def glowin(A,b): X,Y=grid(b); al=sil('<rect x="284" y="66" width="80" height="157" rx="4"/>',b); over(A,ALL,np.array([1,1,.92],np.float32),(np.exp(-((X-324)/40)**2-((Y-80)/60)**2)*.45*al).astype(np.float32))
add('pantry-fridge-open',(226,40,162,206),fr+R(280,62,88,165,'#e6ebf0',7,2.8)+R(285,67,78,155,'#dcebf8',4,1.4)+''.join(R(286,y,76,4,'#c2d4e6',1,.9) for y in(108,148,188))+R(300,128,14,20,'#bfe4ff',2,1.6)+R(302,124,10,5,'#5a9ad0',1,1)+R(322,136,18,12,'#ffd27a',2,1.4)+'<circle cx="300" cy="100" r="7" fill="#f08a7a" stroke="#5a4636" stroke-width="1.3"/><circle cx="316" cy="101" r="6.4" fill="#a9d488" stroke="#5a4636" stroke-width="1.3"/>'+R(336,84,12,24,'#fffdf6',2,1.4)+R(292,172,26,16,'#c9ddb8',2,1.4)+R(330,178,22,10,'#f5c2c8',2,1.3)+f'<path d="M280 62 L236 50 L236 238 L280 228Z" fill="#eceeec" {I(2.8)} stroke-linejoin="round"/><path d="M274 70 L242 61 L242 226 L274 220Z" fill="#f8f8f5" {I(1.1)}/>'+note(243,92,26,22,-8),SS,{'#e6ebf0':'metal','#eceeec':'metal','#f8f8f5':'metal','#c2d4e6':'metal','#dcebf8':'flat'},foot=(238,364,232),post=glowin)
# 엘리베이터
def cab(A,b):
    X,Y=grid(b); al=sil('<rect x="140" y="48" width="120" height="180"/>',b); c=mix(hx('#fff3cf'),hx('#f2cf93'),V(sm(60,228,Y))); s=np.abs(((X-140)%40)-20); c=mulc(c,(.6,.42,.3),np.exp(-((s-20)/.7)**2)*.35); c=scrc(c,(1,.98,.88),np.exp(-((X-200)/46)**2-((Y-74)/34)**2)*.75); e=np.minimum(X-140,260-X); c=mulc(c,(.55,.36,.3),(1-sm(0,15,e))*.5); fl=sm(206,208,Y); c=mix(c,mix(hx('#b98d62'),hx('#d9b184'),V(sm(206,228,Y))),V(fl)); over(A,ALL,np.clip(c,0,1).astype(np.float32),al)
add('elevator-cab',(126,36,150,204),R(150,58,100,9,'#fffbe6',3,1)+L_('M146 150 H254','#b9a07a',4),fn=cab,mat={'#b9a07a':'metal'})
dr=lambda x,h: R(x,50,58,178,'#c6ccd5',1,2)+R(x+6,58,46,162,'#cdd3dc',2,1)+R(h,128,3.6,26,'#8f97a5',1.8,1)
def brushed(x): 
    def f(A,b): X,Y=grid(b); al=sil(f'<rect x="{x+1}" y="51" width="56" height="176"/>',b); q=np.exp(-((X-x-14)/5)**2)*.55+np.exp(-((X-x-25)/2)**2)*.35+noise(*X.shape,.25*S,14*S,9)*.035; over(A,ALL,np.array([1,1,1],np.float32),(np.clip(q,0,1)*al).astype(np.float32))
    return f
add('elevator-doorl',(140,46,62,184),dr(142,193),None,{'#c6ccd5':'metal','#cdd3dc':'metal'},post=brushed(142)); add('elevator-doorr',(198,46,62,184),dr(200,203.4),None,{'#c6ccd5':'metal','#cdd3dc':'metal'},post=brushed(200))
add('elevator-frame',(120,6,160,234),R(168,14,64,24,'#2d2440',4,2.6)+R(130,42,140,9,'#a2a9b5',1.5,2)+R(131,50,9,178,'#b3bac5',1,1.8)+R(260,50,9,178,'#b3bac5',1,1.8),WS,{'#a2a9b5':'metal','#b3bac5':'metal','#2d2440':'dark'})
add('elevator-btn',(278,110,40,58),R(286,118,22,40,'#d3d8df',4,2.2)+f'<circle cx="297" cy="130" r="5.4" fill="#ffffff" {I(1.6)}/><circle cx="297" cy="146" r="5.4" fill="#ffb347" {I(1.6)}/><path d="M297 127.4 l2.8 4.4 h-5.6z M297 149 l2.8 -4.6 h-5.6z" fill="#5a4636"/>',[(1.2,1.8,1.3,.6)],{'#d3d8df':'metal'},px=4)
# 지하철
def tunnel(A,b):
    X,Y=grid(b); al=sil('<rect x="20" y="40" width="110" height="86" rx="10"/>',b); c=mix(hx('#1b2238'),hx('#3a4668'),V(sm(40,126,Y)))*(1+V(noise(*X.shape,26*S/2,1.2*S,5))*.05); over(A,ALL,np.clip(c,0,1).astype(np.float32),al)
def tunnelp(A,b): sheen(23,43,104,80,[(18,20,.22),(46,6,.18),(92,14,.16)],.28)(A,b); t=paint('<rect x="20" y="40" width="110" height="86" rx="10" fill="none" stroke="#9fabbb" stroke-width="6.4"/><rect x="24" y="44" width="102" height="78" rx="7" fill="none" stroke="#3c4252" stroke-width="1.8"/>',b,mat={'#9fabbb':'metal'},ink=INKS); over(A,ALL,t[...,:3],t[...,3])
add('subway-pane',(14,34,122,98),'',fn=tunnel,px=2.4); add('subway-window',(10,30,132,110),'',[(1.4,2.2,1.6,.55)],post=tunnelp)
add('subway-rail',(-130,6,660,18),L_('M-140 14 H540','#a7b2c2',5.4),[(1.5,5,2.4,.4)],{'#a7b2c2':'metal'},px=2.4)
add('subway-strap',(-14,-4,28,62),L_('M0 0 V19','#8b97aa',3.4)+R(-3.4,17,6.8,6,'#7f8a9c',1.5,1)+'<circle cx="0" cy="31" r="8.4" fill="none" stroke="#f2a64a" stroke-width="4.4"/>',[(2.4,3,1.8,.4)],{'#f2a64a':'gloss'},px=4)
seat=''.join(R(x,152,64,84,'#6f8fd0',9,2.2)+R(x+7,159,50,30,'#7f9fe0',7,0) for x in range(-136,540,67))
add('subway-seat',(-130,140,660,100),R(-140,148,680,90,'#8f9db2',6,2.4)+seat,SS,{'#8f9db2':'metal'},px=2.4)
add('subway-front',(-130,252,660,80),R(-140,262,680,70,'#3f5c98',10,2.6)+''.join(R(x,266,80,64,'#4f6fb0',9,1.8) for x in range(-136,540,84)),px=2.)
# 회사 건물
def facade(x,y,w,h,c,cols,rows,x0,y0,dx,dy,ww,wh,lit=()):
    s=R(x,y,w,h,c,1,2.8)+R(x-5,y-7,w+10,9,c,1.5,2)
    for r in range(rows):
        for k in range(cols): a,b=x0+k*dx,y0+r*dy; on=(r,k) in lit; s+=R(a,b,ww,wh,'#ffe08a' if on else '#8fb0d4',1.5,1.8)+('' if on else f'<path d="M{a+ww*.18} {b+wh-2} L{a+ww*.5} {b+2} h{ww*.2} L{a+ww*.38} {b+wh-2}Z" fill="#fff" opacity=".38"/>')+f'<path d="M{a+ww/2} {b} v{wh}" stroke="#5a4636" stroke-width="1"/>'+R(a-2,b+wh,ww+4,3,'#eef1f5',.6,.9)
    return s
add('building-side',(-74,38,550,206),facade(-60,60,130,178,'#e2c9a8',3,3,-46,76,38,42,24,26,{(1,0)})+R(-16,200,30,30,'#8a5a3c',2,1.8)+R(-60,186,130,8,'#ff9f8f',2,1.6)+facade(330,20,130,218,'#d6c3e3',3,4,344,36,38,42,24,26,{(2,1)})+R(376,206,30,24,'#7a6a96',2,1.8),SS,{'#e2c9a8':'paper','#d6c3e3':'paper'},foot=(-60,460,230),px=2.4)
add('building-main',(76,-278,254,522),facade(90,-260,220,500,'#cfd6e0',4,9,106,-240,50,50,36,30,{(7,1)})+R(96,216,208,7,'#aab4c2',1,1.4),[(6,2,6,.5),(1,1,1,.4)],{'#cfd6e0':'paper'},foot=(92,308,231),px=2.4)
# 후광
def rays(A,b):
    X,Y=grid(b); a=np.arctan2(Y,X); d=np.hypot(X,Y); q=(np.cos(a*24)*.5+.5)**3*(.7+.3*np.cos(a*8+1)); q=q*sm(8,80,d)*(1-sm(220,330,d)); over(A,ALL,hx('#ffcf4a'),(q*.62).astype(np.float32))
add('halo-rays',(-330,-330,660,660),'',fn=rays,px=1.)
def puffs(A,b,L2,lo,hi,seed=1):
    X,Y=grid(b); d=np.zeros_like(X)
    for px,py,r in L2: d=np.maximum(d,1-np.hypot(X-px,(Y-py)*1.08)/r)
    d=d+noise(*X.shape,2.6*S,2.2*S,seed)*.018*(d>.02); a=sm(.0,.07,d); rr=np.mean([r for *_,r in L2]); n=normals((blur(np.clip(d,0,.8).astype(np.float32),.05*rr*S)*rr*S).astype(np.float32),1.4); q=np.clip((n*L).sum(2)*.9+.15,0,1); over(A,ALL,mix(hx(lo),hx(hi),V(sm(.22,.86,q))).astype(np.float32),a.astype(np.float32))
add('halo-clouds',(20,232,370,80),'',[(1,2,2,.3)],fn=lambda A,b: (puffs(A,b,[(50,276,16),(72,262,22),(98,270,18),(122,262,20),(146,274,17),(86,282,18),(116,282,18)],'#f2d58e','#fffdf4'),puffs(A,b,[(250,282,15),(270,268,21),(296,276,17),(322,266,20),(348,276,16),(286,286,18),(320,286,18)],'#f2d58e','#fffdf4',2)))
# 먹구름
add('rain-cloud',(96,-46,240,106),'',[(2,6,5,.5)],fn=lambda A,b: puffs(A,b,[(140,22,24),(168,2,32),(206,-8,36),(246,-2,34),(282,16,28),(304,26,20),(170,26,24),(214,24,28),(256,26,26)],'#262b38','#7c869c'))
# 행성
def planet(A,b):
    X,Y=grid(b); x,y=X-320,Y-60; d=np.hypot(x,y)/34; u=(x*math.cos(.31)-y*math.sin(.31)*-1); v=(-x*math.sin(-.31)+y*math.cos(.31)); nb=noise(*X.shape,26*S/2,2.4*S,4); c=mix(hx('#f7bd6c'),hx('#dd8240'),V(np.sin(v/3.6+nb*.5)*.5+.5)); z=np.sqrt(np.clip(1-d*d,0,1)); li=np.clip((-x/34*.55-y/34*.6+z*.6),0,1); c=c*mix(np.array([.36,.20,.34],np.float32),1,V(sm(0,.62,li))); c=scrc(c,(1,.95,.8),sm(.72,1,li)*.5); al=1-sm(.985,1.01,d)
    rx,ry=x*math.cos(.314)-y*math.sin(.314),x*math.sin(.314)+y*math.cos(.314); q=np.hypot(rx/58,ry/12); ring=(sm(.80,.83,q)*(1-sm(.90,.92,q))*.9+sm(.94,.96,q)*(1-sm(1.08,1.11,q))*.75); rc=mix(hx('#ffe6b0'),hx('#d99a5a'),V(sm(.8,1.1,q))); back=(ry<0)
    over(A,ALL,hx('#ffb86a'),(np.exp(-(np.maximum(0,d-1)*3.2)**2)*.30).astype(np.float32)); over(A,ALL,rc.astype(np.float32),(ring*back).astype(np.float32)); over(A,ALL,np.clip(c,0,1).astype(np.float32),al.astype(np.float32)); over(A,ALL,np.array([.3,.12,.12],np.float32),(np.roll(ring,int(3*S),0)*(~back)*al*.35).astype(np.float32)); over(A,ALL,rc.astype(np.float32),(ring*(~back)).astype(np.float32))
add('space-planet',(250,0,140,120),'',fn=planet,px=3.6)
# 화장실
def mir(A,b): X,Y=grid(b); al=sil('<rect x="-38" y="42" width="126" height="74" rx="5"/>',b); c=mix(hx('#c3e2f0'),hx('#eaf7fb'),V(sm(40,118,Y+X*.3))); over(A,ALL,c.astype(np.float32),al)
add('restroom-sink',(-62,30,176,212),'<rect x="-40" y="40" width="130" height="78" rx="6" fill="none" stroke="#9fb0b8" stroke-width="5"/>'+f'<path d="M12 166 h30 l-3 62 h-24z" fill="#efece5" {I(2)}/>'+R(-50,149,150,17,'#fbfbf8',5,2.6)+f'<ellipse cx="26" cy="152" rx="40" ry="3" fill="#d5dfe0"/>'+L_('M20 150 v-13 q0 -3 4 -3 h9 v4','#a9b4c0',4.4)+R(62,140,11,10,'#8fd0c0',2,1.4)+L_('M67.5 140 v-5 h5','#5c5f6e',1.8),WS,{'#9fb0b8':'metal','#a9b4c0':'metal','#efece5':'metal','#fbfbf8':'metal'},fn=mir,foot=(14,40,229),post=sheen(-37,43,124,72,[(28,16,.34),(54,5,.26),(106,12,.24)]))
add('restroom-wall',(136,34,274,206),R(146,46,250,182,'#ffe2b8',1,2.4)+R(146,44,250,6,'#e2b87e',1,1.6)+''.join(R(x,50,6,176,'#f2cf9c',1,1.4) for x in(147,227,307,388)),SS,{'#ffe2b8':'cloth','#e2b87e':'cloth','#f2cf9c':'cloth'},foot=(148,394,229))
add('restroom-door',(-4,30,80,202),R(0,56,72,166,'#f2a64a',2,2.2)+R(6,63,60,68,'#f5b05a',2,1.2)+R(6,138,60,76,'#f5b05a',2,1.2)+f'<circle cx="61" cy="140" r="4.4" fill="#cdd5df" {I(1.4)}/>'+R(22,38,28,12,'#e8504b',2,1.4),[(1,1.2,1,.4)],{'#f2a64a':'wood','#f5b05a':'wood'})
add('restroom-open',(286,32,104,206),R(314,56,72,166,'#efe6d6',1,2)+R(338,138,30,18,'#ffffff',4,1.8)+R(338,150,30,36,'#ffffff',6,2)+f'<path d="M342 206 h22 l-3 18 h-16z" fill="#f6f6f2" {I(2)}/><ellipse cx="353" cy="196" rx="20" ry="9" fill="#ffffff" {I(2)}/><ellipse cx="353" cy="194.6" rx="13" ry="4.6" fill="#cfe6ee" {I(1)}/>'+R(372,160,9,11,'#ffffff',1.5,1.2)+f'<path d="M314 56 L296 48 L296 230 L314 222Z" fill="#f2a64a" {I(2.2)} stroke-linejoin="round"/>'+R(340,38,22,11,'#7dd88f',2,1.4),[(1,1.2,1,.4)],{'#f2a64a':'wood','#efe6d6':'paper','#ffffff':'metal','#f6f6f2':'metal'})
# 복사실
add('copyroom-board',(226,26,142,104),R(236,34,120,84,'#b98658',4,2.8)+R(241,39,110,74,'#dcb98c',1.5,1.2)+f'<g transform="rotate(-4 274 65)">{R(248,46,52,38,"#ffffff",.5,1)}</g><g transform="rotate(5 326 80)">{R(308,58,36,44,"#ffe56b",.5,1)}</g><circle cx="273" cy="47" r="2.6" fill="#e8504b"/><circle cx="327" cy="60" r="2.6" fill="#4a90d9"/>',WS,{'#dcb98c':'cloth'})
add('copyroom-box',(288,176,96,64),R(300,188,70,40,'#d9b58a',1.5,2.4)+R(297,184,76,10,'#e3c49c',1.5,2)+f'<path d="M329 184 h12 v22 h-12z" fill="#f3e2c0" opacity=".85"/>',SS,{'#d9b58a':'cloth','#e3c49c':'cloth'},foot=(302,368,229))
def pd(y,h): return R(25,y,148,h,'#e9edf2',3,1.5)+R(82,y+h*.42,38,4.6,'#8f99a8',2,1.1)
add('copyroom-mfp',(-18,88,212,154),R(24,98,150,20,'#cfd6e0',5,2.6)+R(34,92,60,8,'#b9c2cf',3,1.8)+R(20,116,158,112,'#eef1f5',6,2.8)+pd(170,26)+pd(200,25)+R(26,122,88,38,'#f6f8fa',3,1)+R(120,124,50,35,'#5c5f6e',4,2)+R(140,146,22,8,'#7dd88f',2,1.2)+f'<path d="M20 148 L-12 157 L-12 164 L20 161Z" fill="#cfd6e0" {I(2)} stroke-linejoin="round"/>',SS,{'#cfd6e0':'metal','#eef1f5':'metal','#e9edf2':'metal','#f6f8fa':'metal','#b9c2cf':'metal'},foot=(24,176,230))
add('copyroom-jam',(170,194,36,44),f'<path d="M176 200 L194 206 L188 214 L198 222 L182 230 L176 222Z" fill="#ffffff" {I(1.5)} stroke-linejoin="round"/>'+L_('M180 207 l8 3 M181 217 l10 3','#9aa6b8',1.2),[(1.2,1.2,1,.5)])
add('copyroom-print',(-14,132,44,38),f'<g transform="rotate(-8 7 150)">{R(-6,140,26,18,"#ffffff",.5,1.2)}{L_("M-2 146 h16 M-2 151 h12","#9aa6b8",1.3)}</g>',[(1,1.2,1,.45)])
# 바닷가
add('beach-parasol',(-58,50,162,204),R(23,86,5,0,'#fff',0,0)+L_('M20 74 L32 236','#c99a6b',5)+f'<path d="M-40 112 Q20 50 84 98 q-16 -10 -32 2 q-16 -12 -32 0 q-16 -12 -32 0 q-14 -10 -28 12Z" fill="#ff8b7a" {I(2.6)} stroke-linejoin="round"/><path d="M-12 100 Q2 74 20 70 Q16 84 20 100 q-16 -12 -32 0z" fill="#fffaf0"/><path d="M52 100 Q38 74 20 70 Q52 72 84 98 q-16 -10 -32 2z" fill="#fffaf0"/><circle cx="20" cy="69" r="3.4" fill="#e8504b" {I(1)}/>',[(4,3,3,.3)],{'#c99a6b':'wood'},foot=(26,38,237),rmax=11)
add('beach-mat',(30,218,142,46),f'<path d="M40 232 L150 226 L160 246 L46 254Z" fill="#9fd8ff" {I(2)} stroke-linejoin="round"/>'+''.join(f'<path d="{d}" fill="#ffffff"/>' for d in('M56 231.4 l9 -.5 l6 20.6 l-10 .8z','M84 229.8 l9 -.5 l8 20 l-10 .8z','M112 228.2 l9 -.5 l9 19.6 l-10 .8z')),[(1.5,1.8,1.4,.5)],{'#9fd8ff':'cloth'})
def seaf(A,b):
    f='<path d="M205 246 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0 V1200 H224 C221 300 214 268 205 246Z"/>'; al=sil(f,b); X,Y=grid(b); d=np.maximum(0,Y-246); h_,w_=X.shape; c=mix(hx('#6cc6ee'),hx('#2f93cf'),V(sm(0,220,d)))*(1-V(sm(.3,1.8,-noise(h_,w_,13*S,1.6*S,80)))*.09); c=mix(c,1,V(sm(1.1,2.2,noise(h_,w_,13*S,1.5*S,81))*.36)); c=scrc(c,(1,1,1),np.exp(-((Y-252-np.sin(X/8.9)*2)/3.4)**2)*.35)
    di=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)/S; c=mix(c,1,V((1-sm(1.4,3,di+noise(h_,w_,1.8*S,1.2*S,82)*.5))*.9)); over(A,ALL,np.clip(c,0,1).astype(np.float32),al*.97)
add('beach-sea',(200,238,330,232),'',fn=seaf,px=2.)
# 내 방
add('home-door',(-44,48,104,194),R(-36,52,88,178,'#a8734a',2,2.4)+R(-30,58,76,170,'#c99a6b',2,2)+R(-22,66,60,62,'#d2a679',2,1.3)+R(-22,140,60,80,'#d2a679',2,1.3)+f'<circle cx="35" cy="146" r="5" fill="#f2c14e" {I(1.3)}/>',WS,foot=(-34,50,229))
add('home-window',(96,24,130,116),frame_(110,34,96,84),WS,fn=winsky(110,34,96,84,'night'),post=sheen(112,36,92,80,[(30,13,.24),(50,4,.18),(94,10,.18)]))
add('home-poster',(228,32,82,74),f'<g transform="rotate(3 267 67)">{R(236,40,62,54,"#fffaf0",1,1.4)}<path d="M244 84 h24 M244 88 h30" stroke="#d8c8ae" stroke-width="1.6"/><path d="M258 36 h18 v7 h-18z" fill="#ffd97a" opacity=".85"/></g>',[(1.6,2.4,1.8,.55),(.5,.8,.6,.4)])
add('home-bag',(50,168,92,74),L_('M78 200 q17 -28 34 0','#3f5ca8',4.4)+R(60,196,70,34,'#5c7fd0',12,2.6)+R(60,203,13,22,'#4a6bb8',5,1.4)+R(117,203,13,22,'#4a6bb8',5,1.4)+L_('M76 202 H114','#f2c14e',1.6)+L_('M86 215 h18 M86 210.6 v8.8 M104 210.6 v8.8','#ffffff',3),SS,foot=(64,126,231))
add('home-bed',(202,128,206,150),R(350,138,44,102,'#b98658',9,2.6)+R(357,146,30,60,'#c99a6b',5,1.4)+R(212,244,186,22,'#c99a6b',3,2.6)+R(216,262,10,10,'#a8734a',1,1.6)+R(384,262,10,10,'#a8734a',1,1.6)+R(212,222,186,25,'#fffaf0',8,2.6)+f'<path d="M218 236 H392" stroke="#e0d2bb" stroke-width="1.4"/><ellipse cx="330" cy="217" rx="28" ry="11.5" fill="#ffffff" {I(2)}/><path d="M308 218 q10 5 22 3" fill="none" stroke="#d5dbe6" stroke-width="1.4"/>',SS,{'#fffaf0':'cloth','#ffffff':'cloth'},foot=(214,396,270))
add('home-blanket',(212,228,322,90),f'<path d="M232 250 q30 -14 70 -6 q40 8 84 -4 L400 300 L224 300Z" fill="#ffb4a8" {I(2.6)} stroke-linejoin="round"/><path d="M231 256 q32 -14 72 -6 q42 8 84 -4 l3 12 q-44 12 -88 4 q-38 -8 -74 6z" fill="#fff1ea"/>'+L_('M250 276 q18 -5 40 -2 M312 272 q20 4 42 0 M262 291 q26 -5 50 0 M334 290 q20 3 44 -1','#f2958a',2)+''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#ffffff"/>' for x,y in((256,284),(296,282),(330,281),(366,283),(282,295),(318,294),(352,293))),[(-1,-2,3,.4)],{'#ffb4a8':'cloth','#fff1ea':'cloth'},rmax=8)
# 배우 앞 책상 (120x40)·인서트 벽시계 (100x100)
add('desk',(-4,-5,128,50),R(8,28,104,18,'#c4854a',1,1.6)+R(2,20,116,9.4,'#dba76d',2.4,1.6)+R(28,0,52,21,'#d5dbe5',3,1.6)+'<ellipse cx="54" cy="10" rx="2.6" ry="3.4" fill="#ffffff" stroke="#9aa6b8" stroke-width=".6"/>',None,{'#d5dbe5':'metal'},px=6)
add('bigclock',(-4,-4,110,112),'<circle cx="50" cy="50" r="46" fill="#a8703f" stroke="#5a4636" stroke-width="1.6"/><circle cx="50" cy="50" r="39.5" fill="#fffaf0" stroke="#5a4636" stroke-width="1.2"/>'+''.join(f'<path d="M50 {14 if i%3 else 13} v{4 if i%3 else 8}" stroke="#6b4a3a" stroke-width="{1.5 if i%3 else 3}" stroke-linecap="round" transform="rotate({i*30} 50 50)"/>' for i in range(12)),[(2,3.4,2.4,.6)],px=7)
