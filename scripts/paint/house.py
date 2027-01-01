"""집이 커지면서 늘어나는 물건, 벽지, 바닥"""
from front import *
from gen import paint, over, WALL, SOFT, FLOORSH, under
import eng, gen
G,GD='#f2c14e','#b8862a'
def put(cv,t,box): cv.put(box,t[...,:3],t[...,3])
def g(cv,frag,box,**k): put(cv,paint(frag,box,**k),box)
# ---------- 바닥 (가로로 이어 붙인다) ----------
TW=240
def _wrap(box,draw):
    """가로로 이어지게: 넘친 획을 반대쪽에도"""
    def f(k):
        for dx in(-TW,0,TW): k.save(); k.translate(dx,0); draw(k); k.restore()
    return sk(box,f)
FLOORS=dict(default=('#ecc692','#f6d8a8',('#fbe2b6','#f6d5a1','#efc78d','#e6b87b','#fdecca','#f3cf98'),(.62,.38,.2)),cafe=('#d2a878','#e6c398',('#eccba0','#e0b688','#d2a06e','#c48f5c','#f2d8b4','#dab086'),(.45,.26,.14)),dark=('#35281e','#46352a',('#5b4636','#4f3c2e','#463428','#3e2e23','#6a5241','#544032'),(.08,.05,.04)),garden=('#8cc470','#b4e098',('#a4d884','#8fca70','#7ab85e','#c2e9a4','#6aa852','#b2e092'),(.20,.40,.16)),camp=('#86b66a','#a9d48c',('#9ccb7c','#88b96a','#76a659','#b6dc98','#699a50','#a6d086'),(.18,.34,.18)))
def floor(cv,k):
    box=(0,0,TW,30); X,Y=grid(box); v=Y/30; a,b_,cols,dk=FLOORS[k]; grass=k in('garden','camp'); night=k=='dark'
    c=mix(hx(a),hx(b_),sm(0,.9,v)[...,None]); cv.put(box,c,np.ones(X.shape,np.float32)); cols=[hx(x) for x in cols]
    r=np.random.default_rng(3); N=1500 if grass else 1750; L_=[]
    for y in np.sort(r.random(N)**.92): L_.append((r.random()*TW,.6+y*30.5,y,r.normal(0,.7 if not grass else .5),r.random(),r.random()-.5,r.random(),cols[r.integers(6)]*(.94+.1*r.random())))
    def f(q):
        for x,yy,y,an,ln,bd,w,col in L_:
            s=.42+.72*y; w=(.45+w*.75)*s; p=skia.Path()
            if grass:
                h=(2.6+ln*3.4)*s; p.moveTo(x-w*.8,yy+1); p.quadTo(x+bd*1.5,yy-h*.5,x+an*2.2*s,yy-h); p.quadTo(x+bd*1.5+w,yy-h*.45,x+w*.8,yy+1); p.close(); o=skia.Path(p); o.offset(.3*s,.35*s); q.drawPath(o,pt(dk,.22)); q.drawPath(p,pt(col*(.86+.2*ln),1)); continue
            ln=(1.6+ln*2.6)*s; b=bd*2.2*s; dx,dy=math.cos(an)*ln,math.sin(an)*ln*.42; p.moveTo(x-dx,yy-dy); p.quadTo(x,yy+b,x+dx,yy+dy)
            o=skia.Path(p); o.offset(.28*s,.5*s); q.drawPath(o,pt(dk,.17 if not night else .5,w*1.05)); q.drawPath(p,pt(col,1,w)); o=skia.Path(p); o.offset(-.07*s,-w*.24); q.drawPath(o,pt((1,.97,.88),.38 if not night else .10,w*.28))
    t=_wrap(box,f); cv.put(box,t[...,:3],t[...,3]*mix(.45,.95,sm(0,.6,v)))
    cv.mul(box,(.66,.44,.34) if not grass else (.5,.6,.5),(1-sm(0,.3,v)),.30); cv.mul(box,(.72,.5,.42),sm(.72,1.15,v),.14)
    edge_(cv,hx('#a87650') if not grass and not night else hx('#5f8f4a') if grass else hx('#1f1712'))
def edge_(cv,c): cv.put((0,0,TW,1),c,np.full((1*S,TW*S),.6,np.float32))
def plank(cv):
    b=(0,0,TW,30); X,Y=grid(b)
    for i in range(4):
        y=i*7.5
        for j in range(-1,5):
            x0=j*60+(i%2)*30; bb=(x0,y,60,7.5); 
            t=eng_wood(int(7.5*S),60*S,hx('#e4b683')*(1+.05*math.sin(i*3+(j%4)*5)),hx('#b67f4e'),0,200+i*9+(j%4),.9); X2,Y2=grid(bb); e=np.minimum(np.minimum(X2-x0,x0+60-X2),np.minimum(Y2-y,y+7.5-Y2)); t=t*mix(.62,1,sm(0,.55,e))[...,None]; t=mix(t,1,((1-sm(.1,.35,np.abs(Y2-y-.75)))*.22)[...,None]); cv.put(bb,t,np.ones(X2.shape,np.float32))
    cv.scr(b,(1,.93,.78),np.exp(-((Y-17)/8)**2).astype(np.float32),.10); cv.mul(b,(.55,.36,.32),(1-sm(0,9,Y)),.34); edge_(cv,hx('#8d5a36'))
def marble(cv,gold):
    b=(0,0,TW,30); X,Y=grid(b); q=noise(30*S,(TW+40)*S,9*S,3.5*S,31); q=q[:,:TW*S]*(1-np.clip((X-TW+40)/40,0,1))+q[:,TW*S-TW*S:][:, :TW*S]*0+np.roll(q,-TW*S+0,1)[:,:TW*S]*np.clip((X-TW+40)/40,0,1)
    f=np.floor(X/30)+np.floor(Y/15); c=np.where((f%2==0)[...,None],hx('#fdfbf8'),hx('#e6ddd4')); vein=np.exp(-(q/.07)**2)*.5+np.exp(-((q-.9)/.05)**2)*.35; c=mix(c,hx('#b9b0b8'),(vein*.55)[...,None])
    e=np.minimum(np.minimum(X%30,30-X%30),np.minimum(Y%15,15-Y%15)); c=c*mix(.80,1,sm(0,.5,e))[...,None]; c=mix(c,1,((1-sm(.5,1.0,np.abs(e-.9)))*.35)[...,None]); cv.put(b,c,np.ones(X.shape,np.float32)); cv.scr(b,(1,.96,.88),np.exp(-((Y-15)/7)**2).astype(np.float32),.22); cv.mul(b,(.60,.45,.42),(1-sm(0,9,Y)),.32)
    if gold: bb=(0,-.5,TW,3); cv.put((0,0,TW,2),shade(goldtex(2*S,TW*S,3),normals(np.repeat((np.sin(np.linspace(0,np.pi,2*S))*1.*S)[:,None],TW*S,1).astype(np.float32)),con=1.2,spec=.8,gloss=10),np.ones((2*S,TW*S),np.float32))
    else: edge_(cv,hx('#b9aea2'))
def carpet(cv):
    b=(0,0,TW,16); X,Y=grid(b); c=mix(hx('#d4505a'),hx('#a82e3c'),sm(0,16,Y)[...,None])*(1+noise(16*S,TW*S,.18*S,.18*S,5)[...,None]*.045); al=np.ones(X.shape,np.float32); al[:int(1*S)]=0
    for y in(2.2,14): 
        q=(1-sm(.6,.85,np.abs(Y-y)))[...,None]; c=mix(c,np.clip(hx(G)*(1.05+.16*np.sin(X*5+y))[...,None],0,1),q); c=c*(1-.25*np.exp(-((Y-y-1.3)/.5)**2))[...,None]
    cv.mul((0,0,TW,3),(.5,.35,.33),np.repeat(np.linspace(0,1,3*S)[:,None]**2,TW*S,1).astype(np.float32),.25); cv.put(b,c,al)
# ---------- 벽 ----------
def wlight(cv):
    """벽에 고이는 빛: 창 쪽은 밝게, 구석은 깊게"""
    b=(0,0,362,202); X,Y=grid(b); d=np.hypot((X-178)/210,(Y-64)/170); cv.put(b,hx('#f0b088'),sm(.34,1.4,d).astype(np.float32),.34); cv.put(b,hx('#fffaee'),((1-sm(0,.78,d))*.46).astype(np.float32)); cv.mul((0,195,362,7),(.62,.42,.38),np.repeat((np.linspace(0,1,7*S)**2.2)[:,None],362*S,1).astype(np.float32),.16)
def dots(cv):
    b=(0,0,18,18); f='<circle cx="9" cy="9" r="2.2"/>'; al=sil(f,b); cv.mul((.35,.5,18,18),(.80,.62,.56),blur(al,.35*S),.20); cv.put(b,(1,.995,.97),al,.85)
def stripe(cv,damask=None):
    w,h=(22,40) if damask is None else (52,60); b=(0,0,w,h); X,Y=grid(b); n=noise(h*S,w*S,.2*S,.2*S,5)
    if damask is None or damask=='d':
        u=X%22 if damask is None else X%26; a=(sm(0,.25,u)*(1-sm(8.75,9,u))); cv.put(b,(1,.995,.97),(a*(.42+.02*n)).astype(np.float32)); cv.mul(b,(.8,.62,.56),(np.exp(-((u-9.3)/.35)**2)*.16).astype(np.float32))
    if damask:
        col=dict(d='#dfa06e',g='#c08f2e',p='#e2b038')[damask]; o=dict(d=.30,g=.55,p=.75)[damask]
        M='<path d="M0 -8 C3.2 -4.6 3.4 -1.6 .5 1.2 C3 .2 4.6 1.2 4.4 3.2 C4.2 5.2 1.6 5.4 .5 3.6 L.7 8 h-1.4 L-.5 3.6 C-1.6 5.4 -4.2 5.2 -4.4 3.2 C-4.6 1.2 -3 .2 -.5 1.2 C-3.4 -1.6 -3.2 -4.6 0 -8Z"/>'
        for x,y in((13,15),(39,45),(39,15),(13,45)):
            s=1 if (x<20)==(y<20) else .62; al=sil(M,b,f'translate({x} {y}) scale({s})'); cv.mul((.2,.3,w,h),(.7,.5,.45),blur(al,.3*S),.16); c=shade(flat(al,hx(col)),normals(height(al,1.5)[0]),con=.9,spec=.35 if damask!='d' else 0,gloss=14); cv.put(b,c,al,o)
def wainscot(cv,gold):
    b=(0,0,46,56); X,Y=grid(b); base=hx('#f8dfa2') if gold else hx('#fbf1e6'); hi=np.zeros(X.shape,np.float32)
    def prof(f,h_,r): return height(sil(f,b),r)[0]*h_
    h=-prof('<rect x="7" y="12" width="32" height="34" rx="2.4"/>',.9,1.6)+prof('<rect x="10" y="15" width="26" height="28" rx="1.6"/>',.9,1.8)
    t=np.broadcast_to(base,X.shape+(3,))*(1+noise(*X.shape,.2*S,.2*S,3)[...,None]*.006); c=shade(t,normals(h.astype(np.float32),1.2),con=.95,spec=.2 if gold else .05,gloss=14); cv.put(b,c,np.ones(X.shape,np.float32),.92)
    if gold: a=sil('<rect x="8.4" y="13.4" width="29.2" height="31.2" rx="2"  fill="none" stroke="#fff" stroke-width=".8"/>',b); cv.put(b,goldtex(56*S,46*S,3),a,.9)
    hh=5; bb=(0,0,46,hh); pr=(np.sin(np.linspace(0,np.pi,hh*S))*1.5*S)[:,None].repeat(46*S,1).astype(np.float32); c=shade(goldtex(hh*S,46*S,0)*0+(hx('#ecc25e') if gold else hx('#fdf6ee')),normals(pr),con=1.1,spec=.5 if gold else .1,gloss=12); cv.mul((0,hh,46,3),(.6,.42,.38),np.repeat((1-np.linspace(0,1,3*S))[:,None],46*S,1).astype(np.float32),.25); cv.put(bb,c,np.ones((hh*S,46*S),np.float32)); cv.mul((0,50,46,6),(.6,.42,.38),np.repeat((np.linspace(0,1,6*S)**2)[:,None],46*S,1).astype(np.float32),.25)
def pillar(cv,gold):
    b=(-5,0,28,206); X,Y=grid(b); al=sil('<rect x="0" y="0" width="16" height="204"/>',b); cv.shadow(b,al,2.4,.5,2,.4); u=(X-8)/8; fl=np.cos(u*np.pi*3.5)*.35; h=(np.sqrt(np.maximum(0,1-np.clip(u*.98,-1,1)**2))*6+fl)*S; t=goldtex(206*S,28*S,4) if gold else mix(hx('#fbf8f3'),hx('#eee6dc'),sm(0,206,Y)[...,None]); q=noise(206*S,28*S,3*S,12*S,8); t=t if gold else mix(t,hx('#cfc6c4'),(np.exp(-(q/.09)**2)*.3)[...,None])
    c=shade(t,normals(blur(h.astype(np.float32),.3*S),1.25),con=1.1,spec=.5 if gold else .15,gloss=12); cv.put(b,edge(c,al,1,hx('#8f6420') if gold else hx('#b3a698'),.5,.8),al)
    for y in(0,196):
        for dy,hh,w in((0 if y==0 else 4,4.5,23),(4.2 if y==0 else 0,3.6,20)): a=sil(f'<rect x="{8-w/2}" y="{y+dy}" width="{w}" height="{hh}" rx="1.2"/>',b); solid(cv,'',b,tex=goldtex(206*S,28*S,7) if gold else None,alb=None if gold else hx('#f3ebe1'),al=a,r=1.7,con=1.1,spec=.6 if gold else .15,gloss=10,line=hx('#8f6420') if gold else hx('#b3a698'),lw=.45,sh=[(.5,1.2,.9,.35)])
def trim(cv,wave):
    w=14; b=(0,0,w,18); X,Y=grid(b); al=sil(f'<path d="M0 0 H14 V9 {"q-7 8 -14 0" if wave else ""} V0Z"/>' if wave else '<rect width="14" height="5"/>',b); p=np.pad(al,((0,0),(al.shape[1],al.shape[1])),'wrap'); sh=blur(np.roll(p,int(1.6*S),0),1.1*S)[:,al.shape[1]:2*al.shape[1]]; cv.mul(b,(.66,.4,.36),sh,.4); h=height(p,3.2)[0][:,al.shape[1]:2*al.shape[1]] if wave else (np.sin(np.clip(Y/5,0,1)*np.pi)*1.6*S).astype(np.float32); c=mix(hx('#ffe08a'),hx('#d99f30'),sm(0,13 if wave else 5,Y)[...,None]); cv.put(b,np.clip(shade(c,normals(h),con=1.2,spec=.7,gloss=12),0,1),al)
    if wave: a=sil('<path d="M0 9 q7 8 14 0" fill="none" stroke="#fff" stroke-width=".7"/>',b); cv.put(b,hx('#8f6420'),a,.8); g(cv,f'<circle cx="7" cy="8" r="1.7" fill="#e0533d"/>',(0,0,14,18))
# ---------- 물건 ----------
def fireplace(cv,k):
    """폭 60, 바닥 y=100"""
    b=(-42,32,84,72); X,Y=grid(b); fw=60; marble_=k!='brick'; X0=-fw/2
    body=sil(f'<rect x="{X0}" y="44" width="{fw}" height="56" rx="1.6"/>',b); cv.shadow(b,body,3,1,2.6,.34); cv.shadow(b,body,.6,.4,.8,.3)
    if marble_:
        q=noise(*X.shape,6*S,4*S,12); t=mix(hx('#faf6f0'),hx('#ece3d8'),sm(44,100,Y)[...,None]); t=mix(t,hx('#b7adb4'),(np.exp(-(q/.07)**2)*.38)[...,None]); solid(cv,'',b,tex=t,al=body,r=2,con=.9,spec=.15,line=hx('#b19f8d') if k=='marble' else hx('#8f6420'),lw=.6)
        for q in(-1,1): a=sil(f'<rect x="{q*25.5-3}" y="48" width="6" height="52" rx="1"/>',b); solid(cv,'',b,tex=t*1.02 if k=='marble' else goldtex(*X.shape,5),al=a,r=2.2,con=1.1,spec=.2 if k=='marble' else .6,line=hx('#b19f8d') if k=='marble' else hx('#8f6420'),lw=.45,sh=[(.5,.5,.6,.3)])
    else:
        solid(cv,'',b,alb=hx('#a98a78'),al=body,r=1.5,line=hx('#6d3a28'),lw=.6); r=np.random.default_rng(5); fr=''
        for i in range(9):
            y=44.6+i*6.2
            for j in range(-1,6):
                x=X0+.6+j*11.4+(i%2)*5.7; x1=max(X0+.6,x); x2=min(-X0-.6,x+10.8)
                if x2-x1>1.2: cc=np.clip(hx('#c96f4c')*(.88+.24*r.random())*np.array([1,1+.06*r.normal(),1],np.float32),0,1); fr+=f'<rect x="{x1:.2f}" y="{y:.2f}" width="{x2-x1:.2f}" height="{min(5.6,99.6-y):.2f}" rx=".9" fill="{hexs(cc)}"/>'
        g(cv,fr,b,mat={},inner=.3,lw=.35)
    r_=fw/2-9; arch=f'M{X0+9} 100 V72 a{r_} {r_} 0 0 1 {fw-18} 0 V100Z'; a=sil(f'<path d="{arch}"/>',b); rim=sil(f'<path d="{arch}" fill="none" stroke="#fff" stroke-width="3.4"/>',b)*body*(Y<99.6)
    solid(cv,'',b,tex=goldtex(*X.shape,6) if k=='gold' else None,alb=None if k=='gold' else hx('#8a4b34' if k=='brick' else '#dccfc0'),al=rim,r=1.5,con=1.1,spec=.6 if k=='gold' else .2,line=hx('#5f2f22') if k=='brick' else hx('#9a8672'),lw=.4)
    c=mix(hx('#241512'),hx('#4a2418'),sm(60,100,Y)[...,None]); c=mix(c,hx('#ff9a3c'),(np.exp(-((X/15)**2+((Y-97)/16)**2))*.55)[...,None]); cv.put(b,c,a); cv.mul(b,(.2,.12,.12),(a*(1-sm(0,4,blur(a,2*S)*8-3))).astype(np.float32),.3)
    g(cv,'<g stroke="#5a3a28" stroke-width="1" ><rect x="-15" y="95.4" width="30" height="4" rx="2" fill="#8a5a3c"/><rect x="-11" y="92.4" width="22" height="3.8" rx="1.9" fill="#a06c48" transform="rotate(-5 0 94)"/></g>',b,ink=('#5a3a28',))
    m=sil(f'<rect x="{X0-6}" y="38" width="{fw+12}" height="7" rx="1.8"/>',b); t=goldtex(*X.shape,8) if k=='gold' else eng_wood(*X.shape,hx('#a56e48'),hx('#6e4028'),0,9,.8) if k=='brick' else np.broadcast_to(hx('#fdfaf6'),X.shape+(3,)).copy(); solid(cv,'',b,tex=t,al=m,r=2.2,con=1.1,spec=.7 if k=='gold' else .2,line=hx('#5c3522') if k=='brick' else hx('#9a8672') if k=='marble' else hx('#8f6420'),lw=.55,sh=[(.6,2.2,1.4,.42)])
def flame(cv,inner):
    b=(-22,70,44,34); X,Y=grid(b); f='<path d="M-14 100 q-2 -14 8 -22 q-2 9 5 12 q0 -12 8 -18 q-1 12 7 16 q5 -6 2 -12 q10 10 -2 24z"/>' if not inner else '<path d="M-7 100 q-1 -8 5 -12 q0 6 4 8 q2 -6 6 -8 q-1 7 2 12z"/>'; al=blur(sil(f,b),.25*S)
    if not inner: cv.put(b,hx('#ff9a40'),(np.exp(-((X/15)**2+((Y-92)/12)**2))*.35).astype(np.float32))
    c=mix(hx('#ffb347' if not inner else '#fff4b0'),hx('#f2602a' if not inner else '#ffc93f'),(sm(99,76,Y) if not inner else sm(99,88,Y))[...,None]); e=blur(al,1.4*S); c=mix(c,hx('#ffd36a' if not inner else '#fffbe0'),(sm(.5,1,e)*.55)[...,None]); cv.put(b,np.clip(c,0,1),al)
CUR=dict(pink=('#f6bcbf','#d98f92'),purple=('#8554bd','#5a3388'),red=('#c23c46','#8f2430'))
def curtain(cv,k):
    """가운데 x=0, 창문 위 봉까지"""
    gold=k!='pink'; c0,c1=[hx(x) for x in CUR[k]]; b=(-70,12,140,100); X,Y=grid(b)
    def cl(f,fold,seed,r=3):
        al=sil(f,b); cv.shadow(b,al,1.8,2.2,1.6,.38); h=fold*S; t=mix(np.clip(c0*1.08+.02,0,1),c0*.93,sm(20,106,Y)[...,None])*(1+noise(*X.shape,.16*S,.16*S,seed)[...,None]*.014); t=mix(t,c1,(np.clip(-fold/1.4,0,1)*.45)[...,None]); solid(cv,'',b,tex=t,al=al,r=r,bump=h.astype(np.float32),con=1.15,spec=.14 if k=='pink' else .3,gloss=10,line=c1*.85,lw=.5)
        if k!='pink':
            p=np.exp(-(((X+Y*.2)%9-4.5)/.9)**2-(((Y)%11-5.5)/1.)**2)*al; cv.put(b,hx(G),p.astype(np.float32),.5)
    rod='<path d="M-62 19 H62" stroke="%s" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="-63" cy="19" r="3.2" fill="%s"/><circle cx="63" cy="19" r="3.2" fill="%s"/>'%((G,)*3 if gold else ('#a9713f',)*3); t=paint(rod,b,mat={'#a9713f':'wood'}); put(cv,under(t,WALL),b)
    for q in(-1,1):
        m=(q*-1); d=f'M{-60*m*-1*-1 if False else q*60} 20 q{q*4} 44 {-q*2} 86 l{-q*17} 0 q{q*7} -32 {-q*6} -60 q{q*4} -14 {q*2} -26z'; ph=np.abs(X)-60; cl(f'<path d="{d}"/>',1.25*np.sin(ph*1.18+np.sin(Y*.05)*1.4)*sm(18,30,Y),11+q)
        a=sil(f'<path d="M{q*59.6} 66 q{-q*9} 3.4 {-q*19} 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>',b); solid(cv,'',b,tex=goldtex(*X.shape,3) if gold else None,alb=None if gold else hx('#fff6ea'),al=a,r=1.6,spec=.6 if gold else .1,con=1,line=hx('#8f6420') if gold else c1,lw=.4,sh=[(.4,1,.7,.4)])
    sc=''.join('q-7.75 7 -15.5 0' for _ in range(8)); cl(f'<path d="M-62 17 h124 v7 {sc}z"/>',1.1*np.sin((X+62)*2*np.pi/15.5*1.5),21,2.6)
    if gold: a=sil(f'<path d="M-62 24 {"".join("q7.75 7 15.5 0" for _ in range(8))}" fill="none" stroke="#fff" stroke-width="1.5"/>',b); solid(cv,'',b,tex=goldtex(*X.shape,5),al=a,r=.7,spec=.7,gloss=10,lw=.2,line=hx('#8f6420'),sh=[(.2,.7,.5,.4)])
def flowerbox(cv,gold):
    """(0,0) = 창문 아래 가운데"""
    b=(-46,-14,92,30); r=np.random.default_rng(3)
    lf=''.join(f'<path d="M{x} 1 q{s*3.2} -1.6 {s*3.8} -4.8 q-{3.2 if s>0 else -3.2} .6 {-s*3.8} 4.8z" fill="#7cb86a"/>' for x in range(-34,36,5) for s in(-1,1)); cv_=paint(lf,b); put(cv,cv_,b)
    fl=''
    for i,x in enumerate((-30,-18,-6,6,18,30)):
        c=('#ff8fa3','#ffd54a','#9ab8ff','#ff8fa3','#ffd54a','#c39bff')[i]; fl+=f'<path d="M{x} 1 v-7" stroke="#6aa84f" stroke-width="1.2" fill="none"/>'+''.join(f'<circle cx="{x+2*math.cos(a*1.2566-1.57):.2f}" cy="{-8+2*math.sin(a*1.2566-1.57):.2f}" r="1.65" fill="{c}"/>' for a in range(5))+f'<circle cx="{x}" cy="-8" r="1.15" fill="{"#ffe79a" if c!="#ffd54a" else "#d98a3a"}"/>'
    put(cv,under(paint(fl,b,mat={'#ffd54a':'cloth'},inner=.25),[(.9,1.4,.9,.5)]),b)
    al=sil('<rect x="-40" y="0" width="80" height="12" rx="2"/>',b); cv.shadow(b,al,2,3.4,2,.4); X,Y=grid(b); t=goldtex(*X.shape,4) if gold else eng_wood(*X.shape,hx('#d39b66'),hx('#94602f'),0,61,.8); solid(cv,'',b,tex=t,al=al,r=2.2,con=1.1,spec=.6 if gold else .2,gloss=12,line=hx('#8f6420') if gold else hx('#74482a'),lw=.6,sh=[(.4,1,.6,.3)])
    a=sil('<path d="M-36 6 h72" stroke="#fff" stroke-width=".6" fill="none"/>',b); cv.mul(b,(.45,.28,.22),a,.5)
CROWN=f'<path d="M-16 10 L-16 -2 L-8 4 L0 -8 L8 4 L16 -2 L16 10Z" fill="{G}" stroke="{GD}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-15 7.6 h30" stroke="#ffe79a" stroke-width="1.4" fill="none"/><circle cy="-8" r="2.4" fill="#e0533d"/><circle cx="-16" cy="-2" r="1.8" fill="#4fc3f7"/><circle cx="16" cy="-2" r="1.8" fill="#4fc3f7"/><circle cx="-8" cy="4.8" r="1.1" fill="#fff6e0"/><circle cx="8" cy="4.8" r="1.1" fill="#fff6e0"/><path d="M0 -1.6 l2 2.7 l-2 2.7 l-2 -2.7z" fill="#e0533d"/>'
JW={'#e0533d':'gloss','#4fc3f7':'gloss','#fff6e0':'gloss','#6fd08c':'gloss'}
def chandelier(cv):
    b=(-34,-2,68,52); X,Y=grid(b); cv.put(b,hx('#ffe296'),(np.exp(-((X/24)**2+((Y-24)/14)**2))*.42).astype(np.float32))
    ys=lambda x: 26 if x==0 else 17+abs(x)/2.5
    f=f'<path d="M0 0 V14" stroke="{GD}" stroke-width="1.6" fill="none"/><path d="M-22 26 q22 13 44 0 M-14 22 q14 9 28 0" fill="none" stroke="{G}" stroke-width="2.6" stroke-linecap="round"/><path d="M0 18 V33" stroke="{G}" stroke-width="2.2" fill="none"/><circle cx="0" cy="17" r="4" fill="{G}"/><circle cx="0" cy="33.4" r="2.2" fill="{G}"/>'
    for x in(-22,-11,0,11,22): f+=f'<ellipse cx="{x}" cy="{ys(x)+8}" rx="3" ry="1.1" fill="{G}"/><rect x="{x-1.5}" y="{ys(x)+2}" width="3" height="6" rx=".6" fill="#fffaf0"/>'
    put(cv,under(paint(f,b),[(3,5,2.4,.35)]),b)
def drop_(cv): g(cv,'<path d="M0 0 l1.9 3.2 l-1.9 3.2 l-1.9 -3.2z" fill="#cfeaff" stroke="#8fbfe6" stroke-width=".5"/>',(-3,-1,6,9),mat={'#cfeaff':'gloss'})
def candle(cv):
    b=(-4,-2,8,16); put(cv,under(paint('<rect x="-2" y="2" width="4" height="11" rx=".8" fill="#fff8ea"/><path d="M-2 4 q.6 2.6 1.2 .2 q.5 3.8 1.2 0z" fill="#fffdf6"/>',b),SOFT),b)
def cflame(cv):
    b=(-7,-9,14,15); X,Y=grid(b); cv.put(b,hx('#ffc65a'),(np.exp(-(np.hypot(X,Y)/3.6)**2)*.5).astype(np.float32)); al=blur(sil('<path d="M0 -3.6 C1.9 -1.4 2 .6 1.6 1.7 Q0 3.4 -1.6 1.7 C-2 .6 -1.9 -1.4 0 -3.6Z"/>',b),.12*S); c=mix(hx('#fff8d0'),hx('#ffb02e'),sm(0,2.4,np.hypot(X,(Y-.9)*.8))[...,None]); cv.put(b,c,al)
def statue(cv):
    b=(-14,-32,28,36); f=f'<rect x="-8" y="-6" width="16" height="6" rx="1" fill="{GD}"/><circle cx="-5" cy="-21" r="2.8" fill="{G}"/><circle cx="5" cy="-21" r="2.8" fill="{G}"/><path d="M0 -23 C6 -23 8.4 -18 8 -12.6 C7.6 -7.4 4.6 -5.6 0 -5.6 C-4.6 -5.6 -7.6 -7.4 -8 -12.6 C-8.4 -18 -6 -23 0 -23Z" fill="{G}"/><circle cx="-3" cy="-16" r=".95" fill="#7a5018"/><circle cx="3" cy="-16" r=".95" fill="#7a5018"/><path d="M-1.5 -13.4 q.8 .9 1.5 -.1 q.7 1 1.5 .1" fill="none" stroke="#7a5018" stroke-width=".6"/>'
    put(cv,under(paint(f,b,mat={'#7a5018':'dark'}),SOFT),b)
def chest(cv):
    b=(-16,-26,32,30); f=f'<path d="M-11 -12 q11 -10 22 0z" fill="#8a4e26" stroke="{GD}" stroke-width="1"/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.7" ry="2.1" fill="{G}" stroke="#8f6420" stroke-width=".4"/>' for x,y in((-8,-13),(8,-13),(-4.4,-15),(4,-15),(0,-13.6),(-1,-16.6),(6.6,-15.6),(-7,-15.4)))+f'<path d="M-1 -22 l2.4 -2.6 l2.4 2.6 l-2.4 3.4z" fill="#4fc3f7"/><path d="M-5.6 -18.6 l1.6 -2 l1.6 2 l-1.6 2.2z" fill="#e0533d"/><rect x="-11" y="-12" width="22" height="12" rx="1.5" fill="#a2602f"/><rect x="-11" y="-12" width="22" height="2.4" rx=".8" fill="{G}"/><rect x="-8.6" y="-12" width="2.6" height="12" fill="{G}"/><rect x="6" y="-12" width="2.6" height="12" fill="{G}"/><rect x="-2.2" y="-10.6" width="4.4" height="5" rx="1" fill="{G}"/><circle cy="-8.2" r=".8" fill="#5a3216"/>'
    put(cv,under(paint(f,b,mat={**JW,'#a2602f':'wood','#8a4e26':'wood'}),SOFT),b)
def persian(cv):
    b=(-94,-13,188,28); X,Y=grid(b); fr=''.join(f'<path d="M{s*86} {y} l{s*4.5} {.4*((i%2)*2-1)}" stroke="#f0deb4" stroke-width=".8" stroke-linecap="round" fill="none"/>' for s in(-1,1) for i,y in enumerate(np.arange(-7,8,1.5))); put(cv,under(paint(fr,b),[(.6,1,.5,.5)]),b)
    al=sil('<rect x="-86" y="-8" width="172" height="16" rx="1.4"/>',b); pat=svg('<rect x="-86" y="-8" width="172" height="16" fill="#92273a"/><rect x="-83" y="-6.2" width="166" height="12.4" fill="#2f4f86"/><rect x="-80.4" y="-4.8" width="160.8" height="9.6" fill="#a22c3e"/><rect x="-83" y="-6.2" width="166" height="12.4" fill="none" stroke="#e9c46a" stroke-width=".7"/><rect x="-80.4" y="-4.8" width="160.8" height="9.6" fill="none" stroke="#e9c46a" stroke-width=".7"/>'+''.join(f'<path d="M{x} -5.5 l1.3 0 M{x} 5.5 l1.3 0" stroke="#f0d9a0" stroke-width=".7"/>' for x in range(-80,80,4))+''.join(f'<path d="M{x-9} 0 l9 -3.9 l9 3.9 l-9 3.9z" fill="#e9c46a"/><path d="M{x-6.4} 0 l6.4 -2.7 l6.4 2.7 l-6.4 2.7z" fill="#2f4f86"/><path d="M{x-3} 0 l3 -1.3 l3 1.3 l-3 1.3z" fill="#f0d9a0"/>' for x in(-60,-20,20,60))+''.join(f'<circle cx="{x}" cy="0" r="2.3" fill="#e9c46a"/><circle cx="{x}" cy="0" r="1.3" fill="#3f6fb5"/>' for x in(-40,0,40)),b); t=pat[...,:3]*(1+noise(*X.shape,.3*S,.15*S,5)[...,None]*.05)*(.94+.08*np.sin(Y*9))[...,None]
    cv.shadow(b,al,.8,1.6,1.1,.45,(.55,.35,.28)); solid(cv,'',b,tex=np.clip(t,0,1),al=al,r=1.4,line=hx('#5d1824'),lw=.45)
def goldpile(cv):
    b=(-20,-14,40,22); r=np.random.default_rng(2)
    for x,y in((-8,-6),(8,-6),(0,-7),(-12,-1),(12,-1),(-4,-2),(4,-2),(0,1),(-8,2.4),(8,2.6)): coinp(cv,x*.9,y*.8,r,.62)
    g(cv,'<path d="M-3 -9.6 l3.2 -4 l3.2 4 l-3.2 3.4z" fill="#e0533d"/>',b,mat=JW)
def headboard(cv):
    b=(-46,18,92,80); f=f'<path d="M-40 92 V62 q0 -24 40 -26 q40 2 40 26 V92Z" fill="#8350bb" stroke="{G}" stroke-width="3"/>'; al=sil('<path d="M-40 92 V62 q0 -24 40 -26 q40 2 40 26 V92Z"/>',b); cv.shadow(b,al,3,2.6,2.4,.36); X,Y=grid(b); P=[(-27,62),(-9,54),(9,54),(27,62),(-18,68),(0,62),(18,68),(-27,78),(-9,74),(9,74),(27,78),(0,84),(-18,86),(18,86)]; h=np.zeros(X.shape,np.float32)
    for px,py in P: h-=np.exp(-((X-px)**2+(Y-py)**2)/6)*1.6*S
    u,v=(X+Y*.95)/13,(X-Y*.95)/13; h-=(np.exp(-((u-np.round(u))*13/1.1)**2)+np.exp(-((v-np.round(v))*13/1.1)**2))*.55*S
    solid(cv,'',b,alb=hx('#8c5ac4'),al=al,r=5,bump=blur(h.astype(np.float32),.5*S),con=1.15,spec=.35,gloss=9,lw=0); cv.mul(b,(.45,.3,.5),((np.exp(-((u-np.round(u))*13/.7)**2)+np.exp(-((v-np.round(v))*13/.7)**2)).clip(0,1)*al).astype(np.float32),.42); a=sil('<path d="M-38.6 92 V62 q0 -22.6 38.6 -24.6 q38.6 2 38.6 24.6 V92" fill="none" stroke="#fff" stroke-width="3.2"/>',b); solid(cv,'',b,tex=goldtex(*X.shape,3),al=a,r=1.5,con=1.2,spec=.8,gloss=10,line=hx('#8f6420'),lw=.4,sh=[(.4,.8,.7,.45)])
    g(cv,''.join(f'<circle cx="{x}" cy="{y}" r="1.35" fill="{G}"/>' for x,y in P)+f'<path d="M-9 36 L-9 27 L-4.5 31 L0 24 L4.5 31 L9 27 L9 36Z" fill="{G}" stroke="{GD}" stroke-width=".8"/><circle cy="24" r="1.5" fill="#e0533d"/>',b,mat=JW)
def banner(cv):
    b=(-15,-2,32,58); X,Y=grid(b); al=sil('<path d="M-12 0 H12 V52 L0 43 L-12 52Z"/>',b); h=(np.sin(X*.75+Y*.03)*.9*sm(4,30,Y)*S).astype(np.float32); solid(cv,'',b,tex=grain(mix(hx('#8f5fca'),hx('#6b3fa0'),sm(0,52,Y)[...,None])*np.ones(X.shape+(3,),np.float32),.014,5,.16),al=al,r=2.2,bump=h,con=1.1,spec=.25,gloss=10,line=hx('#4b2a75'),lw=.5,sh=[(2,2.6,2,.4)])
    g(cv,f'<path d="M-12 4 H12" stroke="{G}" stroke-width="2.4" fill="none"/><path d="M-11 50 L0 41.6 L11 50" stroke="{G}" stroke-width="1.2" fill="none"/><path d="M-7 27 L-7 17 L-3.5 21 L0 14.6 L3.5 21 L7 17 L7 27Z" fill="{G}" stroke="{GD}" stroke-width=".7"/><circle cy="14.6" r="1.2" fill="#e0533d"/>',b,mat=JW)
def stained(cv):
    """창유리에 비치는 색유리"""
    b=(-44,28,88,63); X,Y=grid(b); r=np.random.default_rng(8); P=r.random((70,2))*[92,67]+[-46,26]; d=np.stack([np.hypot(X-x,Y-y) for x,y in P]); o=np.sort(d,0); i=d.argmin(0); q=(X>0)*1+(Y>59.5)*2; C=np.array([hx(c) for c in('#e66464','#5a94e6','#f5c95c','#66c584')]); t=C[q]*(1+((i*37%11)/11-.5)[...,None]*.34); cv.put(b,np.clip(t+np.exp(-o[0]/4)[...,None]*.14,0,1),np.full(X.shape,.52,np.float32)); cv.put(b,hx('#6a5a68'),(1-sm(.10,.35,o[1]-o[0])).astype(np.float32),.6)
def gtrim(cv):
    b=(-54,18,108,82); a=sil('<rect x="-48" y="24" width="96" height="70" rx="2" fill="none" stroke="#fff" stroke-width="5"/>',b); solid(cv,'',b,tex=goldtex(82*S,108*S,4),al=a,r=2.4,con=1.25,spec=.8,gloss=10,line=hx('#8f6420'),lw=.5,sh=[(1,1.6,1.2,.4)])
    g(cv,''.join(f'<circle cx="{x}" cy="{y}" r="2.6" fill="{c}"/>' for x,y,c in((-48,24,'#e0533d'),(48,24,'#4fc3f7'),(-48,94,'#4fc3f7'),(48,94,'#e0533d'))),b,mat=JW)
def throne(cv):
    b=(16,-30,58,96); X,Y=grid(b); m=''; al=sil('<path d="M22 60 V8 q23 -16 46 0 V60Z"/>',b); cv.shadow(b,al,3,3,2.6,.3); P=[(36,24),(45,20),(54,24),(36,40),(45,36),(54,40),(45,50)]; h=np.zeros(X.shape,np.float32)
    for px,py in P: h-=np.exp(-((X-px)**2+(Y-py)**2)/5)*1.5*S
    solid(cv,'',b,alb=hx('#c23a44'),al=al,r=5,bump=blur(h,.4*S),con=1.15,spec=.35,gloss=9,lw=0); a=sil('<path d="M23.4 60 V8.8 q21.6 -14.6 43.2 0 V60" fill="none" stroke="#fff" stroke-width="4"/>',b); solid(cv,'',b,tex=goldtex(*X.shape,3),al=a,r=1.9,con=1.25,spec=.8,gloss=10,line=hx('#8f6420'),lw=.45,sh=[(.5,.9,.7,.45)])
    g(cv,''.join(f'<circle cx="{x}" cy="{y}" r="1.4" fill="{G}"/>' for x,y in P)+f'<path d="M33 -6 L32.4 -18 L39 -11.6 L45 -22 L51 -11.6 L57.6 -18 L57 -6Z" fill="{G}" stroke="{GD}" stroke-width="1.1"/><circle cx="45" cy="-22" r="2.4" fill="#e0533d"/><circle cx="32.4" cy="-18" r="1.6" fill="#4fc3f7"/><circle cx="57.6" cy="-18" r="1.6" fill="#4fc3f7"/><path d="M45 -13 l2 2.6 l-2 2.6 l-2 -2.6z" fill="#4fc3f7"/>',b,mat=JW)
def gems(cv):
    b=(-2,-8,50,20); g(cv,'<path d="M8 6 l3 -6 l4 1 l1.6 5z" fill="#4fc3f7" stroke="#2a8fc0" stroke-width=".5"/><path d="M19.4 4 l3.6 -7.4 l3.6 7.4 l-3.6 3.4z" fill="#e0533d" stroke="#a8302c" stroke-width=".5"/><path d="M30 6 l3.4 -5.4 l3.6 5 l-3.4 2.6z" fill="#6fd08c" stroke="#3f8f57" stroke-width=".5"/><path d="M11 .6 l1.4 4.6 M23 -3 l-1.2 6 M33.4 1 l-.4 5" stroke="#fff" stroke-width=".5" opacity=".7" fill="none"/>',b,mat=JW)
# ---------- 계절 ----------
def web(cv):
    b=(0,0,74,74); f='<g stroke="#fff" fill="none" stroke-linecap="round"><g stroke-width=".9"><path d="M0 0 L66 0 M0 0 L0 66 M0 0 L52 40 M0 0 L38 54 M0 0 L62 20 M0 0 L20 62"/></g><g stroke-width=".6"><path d="M12 0 Q12 3 11.4 3.7 Q10.6 6 9.5 7.3 Q8.5 8.6 6.9 9.8 Q5.8 11 3.7 11.4 Q2 12 0 12"/><path d="M28 0 Q26 5 26.6 8.6 Q22.6 12 22.2 17.1 Q17.4 17.6 16.1 22.9 Q11.6 23.6 8.6 26.6 Q5 26 0 28"/><path d="M46 0 Q43 8 43.8 14.1 Q37 19 36.5 28.1 Q28.6 28.6 26.5 37.6 Q19 38.6 14.1 43.8 Q8 43 0 46"/><path d="M62 0 Q57 11 59 19 Q50 27 49 37.8 Q39 39 35.7 50.7 Q26 52 19 59 Q11 57 0 62"/></g></g>'; al=svg(f,b)[...,3]; cv.mul((.7,1.1,74,74),(.5,.4,.5),blur(al,.5*S),.35); cv.put(b,(1,1,1),al,.85); g(cv,'<path d="M40 24 v7" stroke="#fff" stroke-width=".4"/><circle cx="40" cy="33.6" r="2.6" fill="#4b3a63"/><path d="M37.8 32.6 l-2.6 -1.6 M37.6 34 l-3 .6 M38 35.4 l-2 2 M42.2 32.6 l2.6 -1.6 M42.4 34 l3 .6 M42 35.4 l2 2" stroke="#3a2c4e" stroke-width=".6" fill="none"/><circle cx="39.2" cy="33.2" r=".55" fill="#ffe36b"/><circle cx="40.8" cy="33.2" r=".55" fill="#ffe36b"/>',b)
def pumpkin(cv,lit):
    b=(-16,-16,32,30); X,Y=grid(b)
    if lit: d=sil('<path d="M-4.4 -2.4 l2.2 -3 l2.2 3z M0.2 -2.4 l2.2 -3 l2.2 3z M-4.4 1.6 q4.4 4.6 8.8 0 l-1.4 2.6 l-1.6 -.8 l-1.4 1.6 l-1.4 -1.6 l-1.6 .8z"/>',b); cv.put(b,hx('#ffd45a'),blur(d,1.2*S),.8); cv.put(b,mix(hx('#fff4b0'),hx('#ffc93f'),sm(-5,5,Y)[...,None]),d); return
    f='<path d="M0 -6 q-1 -4 3 -5.6" stroke="#6aa84f" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="-5" cy=".2" rx="4.2" ry="6.3" fill="#f58a30"/><ellipse cx="5" cy=".2" rx="4.2" ry="6.3" fill="#f58a30"/><ellipse cx="-2.4" cy="0" rx="4" ry="6.9" fill="#fb9438"/><ellipse cx="2.4" cy="0" rx="4" ry="6.9" fill="#fb9438"/><ellipse cx="0" cy="0" rx="3.4" ry="7.1" fill="#ffa044"/>'; put(cv,under(paint(f,b,inner=.25,lw=.35),[(1.6,2.6,1.4,.5)]),b)
    put(cv,paint('<path d="M-4.4 -2.4 l2.2 -3 l2.2 3z M0.2 -2.4 l2.2 -3 l2.2 3z M-4.4 1.6 q4.4 4.6 8.8 0 l-1.4 2.6 l-1.6 -.8 l-1.4 1.6 l-1.4 -1.6 l-1.6 .8z" fill="#8a3a12"/>',b,mat={'#8a3a12':'dark'}),b)
def bat(cv): b=(-16,-10,32,20); put(cv,under(paint('<path d="M0 0 q-5 -7 -12 -4 q3 2 3 6 q4 -3 5 1 q2 -3 4 0 q1 -4 5 -1 q0 -4 3 -6 q-7 -3 -8 4z" fill="#5a4676" stroke="#2f2440" stroke-width=".8"/><circle cx="-1" cy="1.2" r="1" fill="#ffe36b"/><circle cx="1.4" cy="1.2" r="1" fill="#ffe36b"/>',b),[(1.6,2.6,1.2,.5)]),b)
def flag(cv,c): b=(-9,-3,20,19); put(cv,under(paint(f'<path d="M-6 -1 L6 -1 L0 12Z" fill="{c}" stroke="#8b5e3c" stroke-width=".7" stroke-linejoin="round"/><path d="M-6.4 -1 h12.8" stroke="#fff6e4" stroke-width="1.6" fill="none"/>',b,ink=('#8b5e3c',),mat={c:'cloth'}),[(1.4,2.2,1.2,.5)]),b)
def sunrise(cv):
    b=(-26,-22,54,38); X,Y=grid(b); cv.put(b,hx('#ffd08a'),(np.exp(-((X/17)**2+((Y+1)/14)**2))*.4).astype(np.float32)); put(cv,under(paint('<path d="M0 -12 V-16.4 M-11 -7 l-3.2 -3.2 M11 -7 l3.2 -3.2" stroke="#ff9a3c" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M-14 6 a14 14 0 0 1 28 0z" fill="#ffb347"/><path d="M-20 6.6 q5 -2.4 10 0 t10 0 t10 0 t10 0" stroke="#4aa3e8" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M-13 10 q3.6 -1.6 7 0 t7 0 t7 0" stroke="#7cc0f0" stroke-width="1.6" stroke-linecap="round" fill="none"/>',b,mat={'#ffb347':'cloth'}),[(1.2,2,1.2,.5)]),b)
def lantern(cv,lit):
    b=(-12,-2,24,30)
    if lit: X,Y=grid(b); cv.put(b,hx('#a9d4ff'),(np.exp(-((X/5)**2+((Y-13)/4.2)**2))*.55).astype(np.float32)); return
    f='<path d="M0 -1 v4" stroke="#6b4a3a" stroke-width="1"/><path d="M-5.6 5 h11.2 q1.4 2.6 1 5.4 h-13.2 q-.4 -2.8 1 -5.4z" fill="#e8504b"/><path d="M-6.6 10.4 h13.2 q-.2 3.4 -1.6 6 h-10 q-1.4 -2.6 -1.6 -6z" fill="#4a7fd1"/><path d="M-2.4 5.4 q-1 5.4 0 10.6 M2.4 5.4 q1 5.4 0 10.6" stroke="#fff" stroke-width=".4" opacity=".5" fill="none"/><rect x="-4.4" y="3" width="8.8" height="2.4" rx=".7" fill="#4a3426"/><rect x="-4.4" y="16" width="8.8" height="2.2" rx=".7" fill="#4a3426"/><path d="M0 18.2 v5" stroke="#e8504b" stroke-width="1.6" stroke-linecap="round" fill="none"/><circle cy="19" r="1.2" fill="#f2c14e"/>'; put(cv,under(paint(f,b),[(1.5,2.4,1.3,.5)]),b)
def saekdong(cv): b=(-4,-2,14,20); put(cv,under(paint(''.join(f'<rect x="0" y="{k*2.6}" width="5.6" height="2.7" fill="{c}"/>' for k,c in enumerate(('#e8504b','#ffd54a','#5bc27a','#4aa3e8','#f7b6c8'))),b,mat={'#ffd54a':'cloth','#5bc27a':'cloth'},inner=.15,lw=.25),[(1.2,2,1.1,.5)]),b)
def beam(cv): b=(-62,60,214,172); X,Y=grid(b); k=sil('<path d="M-42 68 L44 68 L160 208 L26 208Z"/>',b); gp=sil('<path d="M-1.6 68 h4 L97.6 208 h-9z"/>',b); a=blur(np.clip(k-gp*.8,0,1),3.2*S)*(1-sm(68,208,Y))*sm(64,86,Y); cv.put(b,hx('#fff0cc'),a.astype(np.float32),.26)
def tshelf(cv): b=(-27,-3,58,18); al=sil('<rect x="-23" y="0" width="46" height="6" rx="2.2"/>',b); solid(cv,'',b,tex=eng_wood(*al.shape,hx('#d9a26c'),hx('#9a6338'),0,71,.7),al=al,r=1.8,con=1.1,spec=.2,line=hx('#7a4c2e'),lw=.55,sh=[(1.6,3.2,1.8,.4),(.3,.8,.5,.3)])
