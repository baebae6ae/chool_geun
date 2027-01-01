"""평면 밑그림 조각(flat.json)과 캐릭터 얼굴·손발을 칠하는 일감"""
from gen import *
import json,os
HERE=os.path.dirname(os.path.abspath(__file__))
FLAT=json.load(open(HERE+'/flat.json'))
# 갈색이지만 나무가 아닌 것들
SOFTY=('인형','쿠키 접시','버블티','새싹','해바라기','꿀벌','부엉이','다람쥐','꼬치구이','딸기 화분','화분','대형 화분','행잉 화분','튤립 화단','당근 밭','꿀단지','등산화','나침반','소나무','텐트','야자수')
SOFTN=('hand-fish','wear-box','side-box','loaf-box','deco-doll','deco-cactus','deco-sunflower','deco-tree','deco-tteokguk','cup','goal-food','tab-home','tab-settings','hat-plunger')
def mats(d):
    soft=d['t']=='event' or d.get('label') in SOFTY or d['n'] in SOFTN or d['n'].startswith(('medal','glyph'))
    m={}
    for c in set(re.findall(r'(?:fill|stroke)="(#[0-9a-fA-F]+)"',d['f'])):
        if soft and kind(col(c)[0])=='wood': m[c.lower()]='cloth'
    if d['n'].startswith('medal'): m.update({x:'metal' for x in('#c98a55','#9aa6b5','#d9a11f','#b9b2a8')}); m.update({x:'metal' for x in('#f0c9a0','#e9eef5','#ffe48a')})
    return m
def form(A,al,r=34,con=1.):
    """몸의 둥근 덩어리에 맞춰 큰 빛을 얹는다"""
    h,_=height(al,r,.22); n=normals(h,1.5); q=np.clip(((n*L).sum(2)-L[2])*con*.92+.71,0,1)[...,None]; c=A[...,:3]; w=sm(.62,.9,c.min(-1))[...,None]
    A[...,:3]=np.where(q<.6,mix(c*mix(np.array([.86,.72,.70],np.float32),np.array([.93,.90,.88],np.float32),w),c,sm(0,.6,q)),mix(c,1-(1-c)*(1-np.array([1,.93,.74],np.float32)*.36),sm(.6,1,q)))
def flatjob(d):
    box=d['b']; only=d.get('only'); S=eng.S
    if only:
        A=paint(d['f'],box,mat=mats(d),inner=0,skip=lambda c: not (c.strip().endswith(only) and ('blink' in only or 'glow' in c))); return A
    icon=d['t'] in('item','event','icon')
    A=paint(d['f'],box,mat=mats(d),skip=lambda c:'prop-glow' in c or 'prop-blink' in c,rmax=6 if not icon else 5)
    if d['t']=='wear':
        al=sil(f'<path d="{d["clip"]}"/>',box,d['ct']); A[...,3]*=al; form(A,al)
        if d['hem']:
            Y=np.broadcast_to(box[1]+(np.arange(al.shape[0],dtype=np.float32)[:,None]+.5)/S,al.shape); ln=svg(f'<path d="{d["clip"]}" fill="none" stroke="#fff" stroke-width="2.2"/>',box,S,d['ct'])[...,3]*al*sm(d['hem'],d['hem']+3,Y)*(A[...,3]>.3)
            A[...,:3]=mix(A[...,:3],A[...,:3]*np.array([.50,.33,.32],np.float32),ln[...,None]*.9)
        # 옷 가장자리가 털 위에 드리우는 그늘
        O=np.zeros_like(A); B=(slice(None),slice(None)); sh=blur(np.roll(A[...,3],-int(.7*S),0),.8*S)*.34*al; over(O,B,np.array([.42,.18,.12],np.float32),sh); over(O,B,A[...,:3],A[...,3]); return O
    return under(A,SOFT if not icon else [(.5,1.0,.8,.5)])
# ── 얼굴·손발 ──
def g2(box): S=eng.S; x,y,w,h=box; return np.meshgrid(x+(np.arange(int(round(w*S)),dtype=np.float32)+.5)/S,y+(np.arange(int(round(h*S)),dtype=np.float32)+.5)/S)
def blank(box): return np.zeros((int(round(box[3]*eng.S)),int(round(box[2]*eng.S)),4),np.float32)
ALL=(slice(None),slice(None))
def eye(box,cat=False):
    A=blank(box); X,Y=g2(box); rx,ry=(5.3,5.7) if cat else (4.6,5.2); u,v=X/4.6,Y/5.2; dd=np.hypot(X/rx,Y/ry); al=1-sm(1-.07,1+.07,dd)
    if cat:
        di=np.hypot(X/4.35,(Y-.3)/4.85); c=np.broadcast_to(hx('#2a1510'),X.shape+(3,)).astype(np.float32); ir=mix(hx('#3f8fd0'),hx('#a8e2ff'),sm(-.7,.95,v)[...,None]); ang=np.arctan2(Y,X); ir=ir*(1+.06*np.sin(ang*23)*sm(.3,.8,di))[...,None]; ir=mix(ir,hx('#1d4f88'),(sm(.74,1,di)*.8)[...,None]); ir=mix(ir,hx('#1d3f6c'),(sm(-.25,-.95,v)*.55)[...,None]); c=mix(c,ir,(1-sm(.95,1.04,di))[...,None]); c=mix(c,hx('#160e1c'),(1-sm(.9,1.08,np.hypot(X/2.35,Y/3.3)))[...,None])
    else:
        c=mix(hx('#2a1510'),hx('#4a281c'),sm(-1,.3,v)[...,None]); c=mix(c,hx('#b8704a'),(np.exp(-((u/.72)**2+((v-.52)/.42)**2))*.80)[...,None]); c=mix(c,hx('#e5a06a'),(np.exp(-((u/.45)**2+((v-.68)/.2)**2))*.55)[...,None]); c=mix(c,hx('#160a08'),(sm(.72,1,dd)*.75)[...,None]); c=mix(c,hx('#160a08'),(np.exp(-((u/.42)**2+((v+.02)/.42)**2))*.55)[...,None])
    over(A,ALL,c.astype(np.float32),al.astype(np.float32)); W_=np.array([1,1,1],np.float32); over(A,ALL,W_,(np.exp(-(((X+1.5)/3)**2+((Y+2.1)/3.2)**2))*.16*al).astype(np.float32))
    t=svg('<ellipse cx="-1.5" cy="-2.1" rx="1.75" ry="1.95" fill="#fff"/><ellipse cx="1.85" cy="1.95" rx=".8" ry=".85" fill="#fff" opacity=".92"/>',box,eng.S); over(A,ALL,W_,t[...,3])
    k=rx/4.6; t=svg(f'<path d="M{-3.9*k} -2.9 Q0 {-7.1*k} {3.9*k} -2.9" fill="none" stroke="#2a1510" stroke-width=".75" stroke-linecap="round"/>',box,eng.S); over(A,ALL,hx('#2a1510'),t[...,3]*.75); return A
def solid_(box,f,c,r,line,lw,spec=0,gloss=20,hl=None):
    A=blank(box); al=sil(f,box); h,_=height(al,r); k=shade(np.broadcast_to(hx(c),al.shape+(3,)).astype(np.float32),normals(h),con=1.,spec=spec,gloss=gloss); k=edge(k,al,r,hx(line),lw,.85); over(A,ALL,np.clip(k,0,1),al)
    if hl: t=svg(hl,box,eng.S); over(A,ALL,np.array([1,1,1],np.float32),t[...,3])
    return A
NOSE='<path d="M-2.6 -1.2 q2.6 -1.5 5.2 0 q.7 .7 -.1 1.6 l-1.5 1.4 q-1 .8 -2 0 l-1.5 -1.4 q-.8 -.9 -.1 -1.6z"/>'; HL='<ellipse cx="-.9" cy="-.9" rx=".8" ry=".36" fill="#fff" opacity=".85" transform="rotate(-8)"/>'
def paw(box,f,r,lw,extra=''):
    """어떤 색 발에도 얹을 수 있는 그늘·빛·외곽선"""
    A=blank(box); al=sil(f,box); h,_=height(al,r); q=np.clip(((normals(h,1.25)*L).sum(2)-L[2])*.95+.64,0,1); D=np.array([.52,.14,.12],np.float32)
    over(A,ALL,D,((1-sm(0,.62,q))*.40*al).astype(np.float32)); over(A,ALL,np.array([1,.99,.95],np.float32),(sm(.64,1,q)*.46*al).astype(np.float32))
    S=eng.S; d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)/S; over(A,ALL,D*.62,((1-sm(lw*.55,lw*1.25,d))*al*(.42+.38*(1-sm(.35,.9,q)))).astype(np.float32))
    if extra: t=svg(extra,box,S); over(A,ALL,D*.7,t[...,3]*.72)
    return A
TOES='<path d="M-3 1.2 v2.2 M3 1.2 v2.2" fill="none" stroke="#fff" stroke-width="1.15" stroke-linecap="round"/>'
BF='<path d="M-7 -3 C-9.5 1 -8 3.6 -5 2.6 C-4 4.6 -1.6 4.8 0 3 C1.6 4.8 4 4.6 5 2.6 C8 3.6 9.5 1 7 -3 C4 -6 -4 -6 -7 -3Z"/>'
def tie(box,c,ln,hi,m):
    A=blank(box); X,Y=g2(box); S=eng.S; B=ALL; im=lambda f:sil(f,box,m)
    def lay(f,t,r,line,lw,spec=0):
        al=im(f); h,_=height(al,r); k=shade(t,normals(h),con=1.,spec=spec,gloss=8); over(A,B,np.clip(edge(k,al,r,hx(line),lw,.85),0,1),al)
    F=lambda c:np.broadcast_to(hx(c),X.shape+(3,)).astype(np.float32); full=im('<path d="M55.5 78 l4.5 3 4.5 -3z M58 80.6 h4 l2 12 -4 4 -4 -4z"/>'); over(A,B,np.array([.42,.18,.12],np.float32),blur(np.roll(full,(int(1*S),int(.5*S)),(0,1)),.9*S)*.38)
    lay('<path d="M55 77.6 l5 3.6 5 -3.6 -1.4 5 -3.6 -1.6 -3.6 1.6z"/>',F('#fffdf8'),2,'#a88a78',.5); st=sm(0,.3,np.sin((X+Y)*1.5)-.55); lay('<path d="M58 80.6 h4 l2 12 -4 4 -4 -4z"/>',mix(F(c),hx(hi),(st*.6)[...,None]).astype(np.float32),2.2,ln,.55,.25); lay('<path d="M57.6 79.8 h4.8 l-.8 3.6 h-3.2z"/>',F(hi)*.5+F(c)*.5,1.6,ln,.5); return A
def sidetie(box,c,ln): return under(solid_(box,'<path d="M101 77.6 l3.2 -.8 1.4 8.6 -2.4 2.6 -2 -2.4z"/>',c,1.8,ln,.5,.25,8),SOFT)
def soft(box,rx,ry,bl,col_,a): A=blank(box); X,Y=g2(box); d=np.hypot(X/rx,Y/ry); over(A,ALL,np.array(col_,np.float32),((1-sm(1-bl,1+bl,d))*a).astype(np.float32)); return A
def armsh(box): A=blank(box); al=blur(sil('<path d="M-8 -6 C-10 4 -10 16 -8 24 Q0 31 8 24 C10 16 10 4 8 -6Z"/>',box),1.6*eng.S); X,Y=g2(box); over(A,ALL,np.array([.50,.22,.14],np.float32),al*.36*sm(-7,8,Y)); return A
LT_=('#4f86e0','#2c4f92','#8fb8f4'); RD=('#d84b4b','#8e2c2c','#f08a80')
FACE={'eye':((-8,-9,16,18),lambda b:eye(b)),'eye-cat':((-8,-9,16,18),lambda b:eye(b,True)),
 'nose':((-5,-4,10,8),lambda b:solid_(b,NOSE,'#f58b94',1.6,'#c9606c',.3,0,20,HL)),'nose-cat':((-5,-4,10,8),lambda b:solid_(b,NOSE,'#c9777a',1.6,'#8f4a50',.3,0,20,HL)),
 'beak':((-6,-5,12,12),lambda b:solid_(b,'<path d="M-3.2 -1.2 q3.2 -2 6.4 0 q-.8 3.4 -3.2 4.6 q-2.4 -1.2 -3.2 -4.6z"/>','#f6ab48',2,'#b06a24',.4,.3,10,'<ellipse cx="-.8" cy="-1" rx="1.2" ry=".4" fill="#fff" opacity=".6"/>')),
 'beak-side':((-4,-5,13,11),lambda b:solid_(b,'<path d="M-1 -2.6 q5.4 .2 7 2.6 q-2.6 2 -7 2z"/>','#f6ab48',2,'#b06a24',.4,.3,10)),
 'foot':((-11,-8,22,14),lambda b:paw(b,'<ellipse cx="0" cy="-1" rx="9.9" ry="5.6"/>',4.5,.95,TOES)),'foot-bird':((-11,-8,22,14),lambda b:paw(b,BF,3.4,.9)),'hand':((-6,-6,12,12),lambda b:paw(b,'<ellipse rx="4.2" ry="3.8"/>',3,.75)),
 'tie':((48,74,24,32),lambda b:tie(b,*LT_,'translate(60 84.4) scale(1.05) translate(-60 -78)')),'tie-suit':((48,76,24,32),lambda b:tie(b,*RD,'translate(60 86) scale(.9) translate(-60 -78)')),
 'tie-side':((96,72,16,20),lambda b:sidetie(b,LT_[0],LT_[1])),'tie-side-suit':((96,72,16,20),lambda b:sidetie(b,RD[0],RD[1])),
 'shadow':((-60,-7,120,14),lambda b:soft(b,40,4.4,.42,(.40,.20,.10),.30)),'arm-sh':((-16,-10,32,46),armsh)}
