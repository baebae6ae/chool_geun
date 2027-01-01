"""사무실 탭의 방 다섯 개 (366x274, 바닥은 아래 42%)"""
from house import *
import house
RW,RH,FY_=366,274,159
B_=(0,0,RW,RH)
def _full(c): return np.broadcast_to(np.asarray(c,np.float32),c.shape)
def light(cv,warm=1.):
    X,Y=grid(B_); d=np.hypot((X-170)/230,(Y-70)/190); cv.mul(B_,(.62,.40,.34),sm(.35,1.5,d).astype(np.float32),.26); cv.scr(B_,(1,.95,.82),(1-sm(0,.9,d)).astype(np.float32),.22*warm)
def junction(cv,c='#b9814e',skirt=None):
    """벽과 바닥이 만나는 곳: 걸레받이와 그늘"""
    if skirt:
        b=(0,FY_-9,RW,9); al=np.ones((9*S,RW*S),np.float32); X,Y=grid(b); t=mix(hx(skirt),hx(skirt)*.9,sm(FY_-9,FY_,Y)[...,None]); t=t*(1+noise(9*S,RW*S,30*S/4,.4*S,4)[...,None]*.02); t=mix(t,1,((1-sm(.2,.7,np.abs(Y-FY_+8.2)))*.6)[...,None]); cv.shadow(b,al,0,1,1.4,.25); cv.put(b,t.astype(np.float32),al)
    b=(0,FY_,RW,26); X,Y=grid(b); cv.mul(b,(.60,.40,.34),(1-sm(FY_,FY_+22,Y)).astype(np.float32),.34); cv.put((0,FY_-.5,RW,1.2),hx(c),np.full((int(round(1.2*S)),RW*S),.75,np.float32))
def paperwall(cv,c,c2):
    b=(0,0,RW,FY_); X,Y=grid(b); t=mix(hx(c),hx(c2),sm(0,FY_,Y)[...,None])*(1+noise(*X.shape,.5*S,.5*S,8)[...,None]*.008); cv.put(b,t.astype(np.float32),np.ones(X.shape,np.float32)); return X,Y
def r_office(cv):
    X,Y=paperwall(cv,'#fff0da','#fbe0c0'); b=(0,0,RW,FY_)
    for i in range(1,8): # 벽널 이음매
        x=i*52-20; cv.mul((x-3,0,6,FY_),(.72,.50,.38),np.repeat(np.exp(-((np.linspace(-3,3,6*S))/.55)**2)[None,:],FY_*S,0).astype(np.float32),.42); cv.scr((x-3,0,6,FY_),(1,.97,.9),np.repeat(np.exp(-((np.linspace(-3,3,6*S)-1.1)/.5)**2)[None,:],FY_*S,0).astype(np.float32),.5)
    f=(0,FY_,RW,RH-FY_); n=0; y=FY_
    for i,h in enumerate((13,15,18,21,24,26)): # 마루
        x=-((i*67)%110)
        while x<RW:
            bb=(x,y,112,h); t=eng_wood(int(h*S),112*S,hx('#f6d2a2')*(1+.05*math.sin(n*2.3)),hx('#d3a06c'),0,300+n,.95); X2,Y2=grid(bb); e=np.minimum(np.minimum(X2-x,x+112-X2),np.minimum(Y2-y,y+h-Y2)); t=t*mix(.64,1,sm(0,.7,e))[...,None]; t=mix(t,1,((1-sm(.15,.5,np.abs(Y2-y-1.1)))*.24)[...,None]); cv.put(bb,t.astype(np.float32),np.ones(X2.shape,np.float32)); x+=112; n+=1
        y+=h
    cv.scr((0,FY_+20,RW,90),(1,.94,.8),np.exp(-((grid((0,FY_+20,RW,90))[0]-150)/110)**2).astype(np.float32),.14); junction(cv,'#a8713f','#fff3e0'); light(cv)
def r_cafe(cv):
    X,Y=paperwall(cv,'#ffecd6','#fbdcbe'); q=(X%28); k=(sm(0,.5,q)*(1-sm(13.5,14,q))).astype(np.float32); cv.mul((0,0,RW,FY_),(.90,.66,.52),k,.42); ed=np.exp(-((q-14.4)/.35)**2).astype(np.float32); cv.scr((0,0,RW,FY_),(1,.97,.9),ed,.4)
    f=(0,FY_,RW,RH-FY_); X,Y=grid(f); v=(Y-FY_)/(RH-FY_); Yp=(Y-FY_)*1.0; i=np.floor(X/28)+np.floor(Yp/28); c=np.where((i%2==0)[...,None],hx('#fbe6cd'),hx('#eec9a2')); c=c*(1+noise(*X.shape,6*S,4*S,12)[...,None]*.016); e=np.minimum(np.minimum(X%28,28-X%28),np.minimum(Yp%28,28-Yp%28)); c=c*mix(.74,1,sm(0,.7,e))[...,None]; c=mix(c,1,((1-sm(.3,.8,np.abs(np.minimum(X%28,Yp%28)-1.3)))*.30)[...,None]); cv.put(f,c.astype(np.float32),np.ones(X.shape,np.float32)); gl=noise(*X.shape,22*S,2.4*S,14); cv.scr(f,(1,.97,.9),sm(.5,2.2,gl).astype(np.float32),.22); junction(cv,'#9c6a42','#c98f62'); light(cv)
def skyband(cv,c0,c1,c2,clouds,seed=3):
    b=(0,0,RW,FY_+2); X,Y=grid(b); c=mix(hx(c0),hx(c1),sm(0,100,Y)[...,None]); c=mix(c,hx(c2),sm(85,FY_,Y)[...,None])*(1+noise(*X.shape,40*S/4,10*S/4,seed)[...,None]*.006); cv.put(b,c.astype(np.float32),np.ones(X.shape,np.float32))
    for x,y,s,sd_ in clouds: t=sprite((-16,-11,32,20),lambda q,sd_=sd_:cloud(q,sd_)); t=cv2.resize(t,None,fx=s,fy=s,interpolation=cv2.INTER_LINEAR); h,w=t.shape[:2]; cv.put((x-16*s,y-11*s,w/S,h/S),t[...,:3],t[...,3],.92)
def range_(cv,cy,amp,per,ph,c0,c1,seed,top=None):
    """먼 언덕·숲"""
    b=(0,90,RW,FY_-88); X,Y=grid(b); ln=cy+amp*np.sin(X/per+ph)+amp*.5*np.sin(X/per*2.3+ph*3)+noise(*X.shape,1.6*S,.6*S,seed)*(top or .5); q=sm(-.3,.4,Y-ln).astype(np.float32); t=mix(hx(c0),hx(c1),sm(0,30,Y-ln)[...,None])*(1+noise(*X.shape,1*S,1.8*S,seed+1)[...,None]*.045); cv.put(b,t.astype(np.float32),q)
def lawn(cv,a,b_,cols,dk,stripe_,edge_c):
    f=(0,FY_,RW,RH-FY_); X,Y=grid(f); v=(Y-FY_)/(RH-FY_); c=mix(hx(a),hx(b_),sm(0,.9,v)[...,None]); cv.put(f,c.astype(np.float32),np.ones(X.shape,np.float32)); cols=[hx(x) for x in cols]; r=np.random.default_rng(5); P=[(r.random()*RW,FY_+y*(RH-FY_+4),y,r.random(),r.random()-.5,r.random(),cols[r.integers(len(cols))]*(.94+.1*r.random())) for y in np.sort(r.random(9500)**.9)]
    def d(k):
        for x,yy,y,ln,bd,w,col in P:
            s=.55+1.15*y; h=(2.4+ln*3.6)*s; w=(.42+w*.6)*s; p=skia.Path(); p.moveTo(x-w*.8,yy+1); p.quadTo(x+bd*1.5,yy-h*.5,x+bd*3.4*s,yy-h); p.quadTo(x+bd*1.5+w,yy-h*.45,x+w*.8,yy+1); p.close(); o=skia.Path(p); o.offset(.3*s,.35*s); k.drawPath(o,pt(dk,.20)); st=1.06 if int(x//38)%2==0 else .95; k.drawPath(p,pt(np.clip(col*(.86+.2*ln)*st,0,1),1))
    t=sk((0,FY_-8,RW,RH-FY_+8),d); cv.put((0,FY_-8,RW,RH-FY_+8),t[...,:3],t[...,3]*.52)
    q=(np.floor(X/38)%2==0).astype(np.float32); q=blur(q,1.2*S); cv.mul(f,(.62,.78,.55),q,stripe_); cv.mul((0,FY_-4,RW,30),(.45,.58,.42),(1-sm(FY_-4,FY_+20,grid((0,FY_-4,RW,30))[1]))*sm(FY_-4,FY_,grid((0,FY_-4,RW,30))[1]),.30)
GR=('#a8dc88','#94ce76','#80bd64','#c4eaa8','#70ae58','#b6e496')
def r_garden(cv):
    skyband(cv,'#8fcaf2','#cfe8fa','#eef8ee',[]); range_(cv,118,5,46,.6,'#d6ecd2','#bfe0c0',40); range_(cv,132,4,30,2.2,'#bfe3b0','#a2d298',44); lawn(cv,'#a2d886','#c4eaa8',GR,(.20,.42,.16),.20,0); light(cv,.8)
def r_camp(cv):
    skyband(cv,'#9a92d4','#cdbfe6','#f0cfe0',[]); r=np.random.default_rng(4)
    for i in range(46): x,y,s=r.random()*RW,r.random()*70,.25+r.random()**3*.7; g_=(x-4,y-4,8,8); gx,gy=grid(g_); cv.scr(g_,(1,.97,.86),np.exp(-((gx-x)**2+(gy-y)**2)/(2*s*s)).astype(np.float32),.85)
    range_(cv,112,7,40,.2,'#b9a8d6','#a99bcb',50)
    def trees(y0,h,c0,c1,seed,step): # 먼 침엽수
        q=np.random.default_rng(seed); ps=[(x+q.normal(0,2.5),h*(.75+q.random()*.5)) for x in np.arange(-6,RW+10,step)]
        def d(k):
            for x,hh in ps:
                for j in range(4): w=hh*.34*(.45+.2*j); y=y0-hh+j*hh*.22; p=skia.Path(); p.moveTo(x,y); p.lineTo(x+w,y+hh*.36); p.quadTo(x,y+hh*.30,x-w,y+hh*.36); p.close(); k.drawPath(p,pt(mix(hx(c0),hx(c1),j/3),1)); o=skia.Path(); o.moveTo(x,y); o.lineTo(x-w,y+hh*.36); o.lineTo(x-w*.35,y+hh*.33); o.close(); k.drawPath(o,pt((1,.93,.9),.12))
                k.drawRect(skia.Rect.MakeLTRB(x-.9,y0-hh*.02,x+.9,y0+4),pt(hx('#6a4f5a'),1))
        t=sk((0,60,RW,FY_-58),d); cv.put((0,60,RW,FY_-58),t[...,:3],t[...,3])
    trees(150,34,'#8f9bbd','#7f8fb0',3,15); trees(160,44,'#7aa085','#5f8a70',9,24); lawn(cv,'#9acb80','#bbe2a2',('#9fd083','#8cc072','#78ae5f','#bce2a0','#68a052','#acd990'),(.18,.34,.18),.18,0); light(cv,.6)
def r_beach(cv):
    skyband(cv,'#ffcfa0','#cfe9fb','#dff2fd',[]); b=(0,82,RW,FY_-82); X,Y=grid(b); v=(Y-82)/(FY_-82); c=mix(hx('#5fb2e4'),hx('#a9e2f0'),sm(0,.95,v)[...,None]); w=noise(*X.shape,16*S,.9*S,60)*(.4+v*.6); c=c*(1-sm(.5,2,-w)[...,None]*.07); c=mix(c,1,(sm(1.0,2.4,w)*.55)[...,None]); cv.put(b,c.astype(np.float32),np.ones(X.shape,np.float32)); cv.put((0,81.6,RW,1),hx('#4f9fd2'),np.full((S,RW*S),.5,np.float32)); gx=np.exp(-((X-180)/34)**2)*sm(.9,1.8,noise(*X.shape,3*S,.5*S,62)); cv.scr(b,(1,.95,.8),gx.astype(np.float32),.7)
    f=(0,FY_-16,RW,RH-FY_+16); X,Y=grid(f); ln=FY_-3+3.2*np.sin(X/31)+1.6*np.sin(X/12+1); q=sm(-.3,.4,Y-ln).astype(np.float32); cv.put(f,(1,1,1),(sm(-4.5,-3,Y-ln)*(1-sm(.5,2.5,Y-ln))*(.72+.2*noise(*X.shape,1.4*S,.8*S,66))).clip(0,1).astype(np.float32),.95)
    v=(Y-FY_)/(RH-FY_); c=mix(hx('#dfbd82'),hx('#fae6b6'),sm(0,.35,(Y-ln)/110)[...,None]); rip=np.sin((Y+noise(*X.shape,30*S/2,6*S/2,70)*3)/3.1); c=c*(1+rip[...,None]*.022+noise(*X.shape,.16*S,.16*S,71)[...,None]*.045+noise(*X.shape,24*S/2,9*S/2,72)[...,None]*.014); cv.put(f,np.clip(c,0,1).astype(np.float32),q)
    r=np.random.default_rng(8)
    for i in range(60): x,y=r.random()*RW,FY_+12+r.random()*100; s=.5+r.random()*.8; g_=(x-4,y-4,8,8); gx,gy=grid(g_); a=(np.hypot((gx-x)/s,(gy-y)/(s*.7))<1).astype(np.float32); a=blur(a,.12*S); cv.mul((x-3.6,y-3.5,8,8),(.6,.4,.3),a,.3); cv.put(g_,hx(('#fff6e2','#e8c894','#f6b8a0','#d9b07a')[i%4]),a)
    light(cv,.7)
