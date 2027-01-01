"""방 물건: 러그·이불·돈·그릇·쳇바퀴·책상"""
from scene import *
import scene
def rug(cv):
    cx,cy=0,0; b=(cx-84,cy-13,168,28); base=hx('#f3b4c1')
    f=f'<ellipse cx="{cx}" cy="{cy}" rx="78" ry="9"/>'+''.join(f'<ellipse cx="{cx+78*math.cos(2*math.pi*i/40)}" cy="{cy+9*math.sin(2*math.pi*i/40)}" rx="4.6" ry="2.3"/>' for i in range(40))
    al=sil(f,b); X,Y=grid(b); cv.shadow(b,al,.8,1.6,1.1,.42,(.6,.38,.28))
    rr=np.hypot((X-cx)/78,(Y-cy)/9); th=np.arctan2((Y-cy)/9,(X-cx)/78)
    kn=np.sin(rr*46)*.5+.5; st=np.sin(th*210+np.floor(rr*46/(2*np.pi))*np.pi)*.5+.5; wool=noise(*al.shape,.3*S,.16*S,5)
    c=mix(base*.93,mix(base,1,.28),(kn*.55+st*.3*kn+.2)[...,None])*(1+wool[...,None]*.03)
    d=svg(f'<ellipse cx="{cx}" cy="{cy}" rx="62" ry="6" fill="none" stroke="#fff" stroke-width="1.7" stroke-dasharray="5 3.6" stroke-linecap="round"/>',b)[...,3]
    cv_c=mix(c,hx('#fff6ea'),d[...,None]); bump=blur(d,.3*S)*.9*S+kn*.10*S
    solid(cv,'',b,tex=cv_c,al=al,r=1.7,bump=bump,line=hx('#c77b8c'),lw=.5)
def cotton(cv,d,seed,c0='#fffdf8',c1='#f3e6d6',line='#cfb094',hi='#ffffff',lo='#dcc3aa'):
    m=''; b=(-5,0,100,42); al=sil(f'<path d="{d}"/>',b,m); X,Y=grid(b); ys=np.where(al.max(1)>.5)[0]; y0,y1=ys[0],ys[-1]
    t=((np.arange(al.shape[0])-y0)/(y1-y0)).clip(0,1).astype(np.float32)[:,None,None]; c=mix(np.broadcast_to(hx(c0),al.shape+(3,)),hx(c1),t)
    n=noise(*al.shape,1.5*S,1.1*S,seed)*.9+noise(*al.shape,.6*S,.5*S,seed+1)*.3
    solid(cv,'',b,tex=c.copy(),al=al,r=5,bump=n*.28*S,line=hx(line),lw=.55,con=.55,sh=[(1,1.4,1.4,.35)])
    r=np.random.default_rng(seed)
    def f(k):
        for i in range(700):
            x=b[0]+r.random()*b[2]; y=b[1]+r.random()*b[3]; a=r.random()*6.3; R=.7+r.random()*1.7; p=skia.Path(); p.addArc(skia.Rect(x-R,y-R*.8,x+R,y+R*.8),math.degrees(a),70+r.random()*120); k.drawPath(p,pt(hx(hi) if r.random()<.6 else hx(lo),.5 if r.random()<.6 else .32,.24))
    q=sk(b,f); cv.put(b,q[...,:3],q[...,3]*al)
def hexs(c): return '#%02x%02x%02x'%tuple(int(v*255+.5) for v in np.clip(c,0,1))
_N={}
def notetex(fill,ink_='#4d7bad'):
    """햄스터 은행권 인쇄면"""
    if fill in _N: return _N[fill]
    b=(-13,-6.6,26,13.2); c=hx(fill); ink=hx(ink_); X,Y=grid(b)
    t=np.broadcast_to(mix(c,1,.10),X.shape+(3,)).copy()
    gu=(np.sin(X*3.1+np.sin(Y*1.7)*1.6)*np.sin(Y*3.4+np.sin(X*1.1)*1.6)); t=mix(t,mix(c,ink,.35),(np.clip(1-np.abs(gu)*5,0,1)*.30)[...,None])
    i=ink_; lt=hexs(mix(c,1,.25)); pl=hexs(mix(c,1,.55))
    g=svg(f'<rect x="-11" y="-4.9" width="22" height="9.8" rx="1.3" fill="none" stroke="{i}" stroke-width=".55" opacity=".8"/><ellipse cx="0" cy="0" rx="5.2" ry="4.3" fill="#fffdf6"/><ellipse cx="0" cy="0" rx="5.2" ry="4.3" fill="none" stroke="{i}" stroke-width=".3"/><g fill="{i}"><circle cx="-2.1" cy="-2.3" r="1.3"/><circle cx="2.1" cy="-2.3" r="1.3"/><circle cx="0" cy=".3" r="3.3"/></g><circle cx="-2.1" cy="-2.3" r=".6" fill="{lt}"/><circle cx="2.1" cy="-2.3" r=".6" fill="{lt}"/><ellipse cx="0" cy="1.5" rx="1.5" ry="1.1" fill="{pl}"/><circle cx="-1.25" cy="0" r=".5" fill="#fff"/><circle cx="1.25" cy="0" r=".5" fill="#fff"/><ellipse cx="0" cy="1" rx=".5" ry=".35" fill="{i}"/><g stroke="{i}" stroke-width=".55" fill="none"><circle cx="-8.2" cy="-2.4" r="1.15"/><circle cx="8.2" cy="2.4" r="1.15"/><path d="M-9.6 1.3 h2.8 M-9.6 2.5 h2.2 M6.8 -2.5 h2.8 M7.4 -1.3 h2.2"/></g>',b)
    t=t*(1-g[...,3:])+g[...,:3]*g[...,3:]; _N[fill]=t; return t
def note(cv,fill,ink,seed):
    """지폐 한 장 (가운데 0,0)"""
    r=np.random.default_rng(seed); b=(-16,-10,32,20); u,v=grid(b); bend=(r.random()-.5)*1.5; ph=r.random()*6.3; fr=.16+r.random()*.12; vv=v-np.sin(u*fr+ph)*bend*.55
    dx=np.abs(u)-13+1.4; dy=np.abs(vv)-6.6+1.4; sd=np.hypot(np.maximum(dx,0),np.maximum(dy,0))+np.minimum(np.maximum(dx,dy),0)-1.4; al=np.clip(.5-sd*S,0,1).astype(np.float32); inkc=hx(ink)
    c=cv2.remap(notetex(fill,ink),((u+13)*S).astype(np.float32),((vv+6.6)*S).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    hgt=(np.sin(u*fr+ph)*bend*2.2*S+np.cos(vv*.28+ph)*.7*S).astype(np.float32); c=shade(c,normals(hgt,1.6),con=1.25,tint=mix(inkc*.9,1,.45))
    c=mix(c,inkc*.82,((1-sm(.22,.62,-sd))*.85)[...,None]); hi=(1-sm(.1,.4,np.abs(-sd-.85)))*np.clip((-(u*.3)/13-(vv)/6.6)*1.2,0,1); c=mix(c,1,(hi*.65)[...,None])
    cv.shadow(b,al,.2,1.1,.75,.50,mix(inkc,np.array([.35,.25,.3],np.float32),.5)); cv.put(b,c,al)
def coinp(cv,x,y,r,s=1.):
    """동전 (s=크기)"""
    if s!=1:
        b=(x-10*s,y-8*s,20*s,20*s); t=sprite((-10,-8,20,20),lambda c: coinp(c,0,0,r)); h,w=int(round(20*s*S)),int(round(20*s*S)); t=down(t,w,h); cv.put(b,t[...,:3],t[...,3]); return
    b=(x-10,y-8,20,20)
    al=sil(f'<path d="M{x-6.6} {y} v1.9 a6.6 4.6 0 0 0 13.2 0 v-1.9z"/>',b); cv.shadow(b,al,1,1.4,.9,.5); X,Y=grid(b); u=(X-x)/6.6
    c=mix(hx('#e59a22'),hx('#ffd873'),(np.exp(-((u+.45)/.28)**2)*.9+np.exp(-((u-.62)/.14)**2)*.5)[...,None]); rid=(np.sin(np.arcsin(np.clip(u,-.999,.999))*34)*.5+.5); c=c*mix(.80,1.04,rid)[...,None]
    cv.put(b,edge(c,al,1,hx('#8f5a1e'),.5,.9),al)
    top=sil(f'<ellipse cx="{x}" cy="{y}" rx="6.6" ry="4.6"/>',b); q=np.hypot(u,(Y-y)/4.6); ang=(X-x)*-.5+(Y-y)*-.9
    c=mix(hx('#f3ae34'),hx('#ffe491'),sm(-4.5,4.5,ang)[...,None]); inn=1-sm(.66,.70,q); c=mix(c,mix(hx('#ffdb7a'),hx('#f5b23a'),sm(-3.2,3.2,ang)[...,None]),inn[...,None])
    w=svg(f'<g transform="translate({x} {y}) scale(1 .7)"><path d="M-2.3 -2.1 L-1.15 2.1 L0 -1.5 L1.15 2.1 L2.3 -2.1 M-2.9 -.1 h5.8" fill="none" stroke="#b9761c" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/></g>',b); off=np.roll(w[...,3],(int(.3*S),int(.15*S)),(0,1)); c=mix(c,hx('#fff3bd'),(off*.8)[...,None]); c=mix(c,w[...,:3],w[...,3:])
    gl=np.exp(-((X-x+2.6)**2/3.2+(Y-y+2.3)**2/.7)); c=mix(c,1,(gl*.85)[...,None]); cv.put(b,edge(c,top,1,hx('#a56a20'),.42,.85),top)
def bowl(cv,gold=False):
    ox,oy=0,0; m=f'translate({ox} {oy})'; b=(ox-6,oy-10,60,38); base=hx('#e3a834' if gold else '#f3a0b0')
    al=sil('<ellipse cx="23" cy="18" rx="17" ry="3.4"/>',b,m); cv.shadow(b,al,2.4,1.4,1.8,.5); cv.shadow(b,al,.5,1,.6,.35)
    rim=sil('<ellipse cx="23" cy="8" rx="20.4" ry="5.2"/>',b,m); X,Y=grid(b); x,y=X-ox,Y-oy
    c=mix(hx('#c08a2a' if gold else '#d97f92'),hx('#ffe79a' if gold else '#f9c2cb'),sm(3,12,y)[...,None]); cv.put(b,edge(c,rim,1,lineof(base),.5,.8),rim)
    r=np.random.default_rng(4)
    for row,(yy,hw,n) in enumerate([(5.2,13,8),(4.2,9,6),(7.0,16.5,11),(5.0,7,5),(8.8,15.5,11),(10.2,10,7)]):
        for i in range(n): P.append((yy+r.random()*.9,23-hw+2*hw*(i+.5)/n+r.normal(0,.35),r.normal(0,38)))
    for sy,sx,rt in sorted(P): seedart(cv,ox+sx,oy+sy,1.0,rt,.28)
    P.clear()
    if gold: import house; house.gems(cv)
    f='<path d="M2.6 8 Q3.6 20.4 23 20.4 Q42.4 20.4 43.4 8 Q43 7.4 42.4 8 Q23 14.6 3.6 8 Q3 7.4 2.6 8Z"/>'; al=sil(f,b,m); u=(x-23)/20.5
    t=mix(hx('#ffdc7c' if gold else '#f8b3c0'),hx('#d99c2e' if gold else '#e98ba0'),sm(8,20,y)[...,None]); 
    hgt=(np.sqrt(np.maximum(0,1-u*u))*9*S).astype(np.float32)-((y-11)**2*.05*S).astype(np.float32)
    c=shade(t,normals(blur(hgt,.5*S),1.3),con=1.1)
    st=svg('<path d="M7.6 12.9 Q23 17.6 38.4 12.9" stroke="#fff" stroke-width="1.5" fill="none" opacity=".85" stroke-linecap="round"/>',b,S,m); c=mix(c,st[...,:3],st[...,3:]*.85)
    gl=np.exp(-(((x-10.5)/2.2)**2+((y-14.4-(x-10)*.25)/1.7)**2)); c=mix(c,1,(gl*.75)[...,None]); rb=np.exp(-(((x-35)/3.5)**2+((y-17.2)/1.)**2)); c=mix(c,hx('#ffd9c0'),(rb*.5)[...,None])
    lip=(1-sm(.5,1.1,np.abs(y-(8+6.6*(1-u*u)**1*.5*1.0)-.55)))*.0; cv.put(b,edge(np.clip(c+lip[...,None],0,1),al,1,lineof(base),.6,.85),al)
    q=svg('<path d="M3.4 8.5 Q23 15.1 42.6 8.5" stroke="#fff" stroke-width=".7" fill="none" opacity=".75"/>',b,S,m); cv.put(b,q[...,:3],q[...,3])
P=[]
def wheel_back(cv,part):
    ox,oy=0,0; m=f'translate({ox} {oy})'; b=(ox-8,oy-4,122,122)
    if part=='stand':
     al=sil('<path d="M50 52 L26 106 M50 52 L74 106" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="18" y="102" width="64" height="6" rx="3"/>',b,m); base=sil('<ellipse cx="51" cy="107.4" rx="36" ry="2.6"/>',b,m); cv.shadow(b,base,2,.8,2,.5); cv.shadow(b,base,.5,.3,.7,.35)
     ringal=sil('<circle cx="50" cy="52" r="45" fill="none" stroke="#fff" stroke-width="6"/>',b,m); cv.shadow(b,ringal,6,7,4.5,.20)
     for f,sd in[('<path d="M50 52 L26 105" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/>',1),('<path d="M50 52 L74 105" stroke="#fff" stroke-width="5.4" stroke-linecap="round"/>',2)]:
         al=sil(f,b,m); solid(cv,'',b,tex=wood(*al.shape,hx('#dfae7c'),hx('#b87f50'),1,120+sd,.9,.8),al=al,r=2.5,con=1.1,spec=.2,line=hx('#8f5c38'),lw=.65,sh=[(1.6,1.6,1.4,.25)])
     al=sil('<rect x="18" y="102" width="64" height="6" rx="2.6"/>',b,m); solid(cv,'',b,tex=wood(*al.shape,hx('#d8a470'),hx('#a86e42'),0,125,.9),al=al,r=2.6,con=1.1,spec=.25,line=hx('#865434'),lw=.65,sh=[(.4,1.2,.8,.4)])
    X,Y=grid(b); x,y=X-ox-50,Y-oy-52; r=np.hypot(x,y)
    if part=='stand':
     disc=sil('<circle cx="50" cy="52" r="45"/>',b,m); c=mix(hx('#fff8dc' if scene.LUX else '#fffaf0'),hx('#fbe3a0' if scene.LUX else '#f6e2c6'),sm(-45,50,x*.5+y*.85)[...,None]); rg=np.sin(r*2.2+noise(*r.shape,5*S,5*S,7)*.8)*.5+.5; c=mix(c,hx('#e6c8a0'),(rg*.13+.04)[...,None])
     cv.put(b,c,disc,.90)
     ins=disc*sm(0,1,1-(44-np.hypot(x-2.2,y-3.2))/7.5); cv.mul(b,(.62,.42,.34),ins.astype(np.float32),.52)
    if part=='spokes':
     sp=''.join(f'<path d="M50 52 L{50+44*math.cos(i*math.pi/3)} {52+44*math.sin(i*math.pi/3)}" stroke="#fff" stroke-width="2.5"/>' for i in range(6)); al=sil(sp,b,m); cv.shadow(b,al,0,.6,1.1,.30)
     for i in range(6):
         a=i*math.pi/3; al=sil(f'<path d="M50 52 L{50+44*math.cos(a)} {52+44*math.sin(a)}" stroke="#fff" stroke-width="2.5"/>',b,m); t=(np.cos(a)*x+np.sin(a)*y); w=noise(*al.shape,1*S,1*S,140+i); solid(cv,'',b,tex=goldtex(*al.shape,i+2) if scene.LUX else mix(flat(al,hx('#eac597')),hx('#c48f5d'),np.clip(.15+.16*w,0,1)[...,None]),al=al,r=1.25,con=1.15,spec=.22,line=hx('#a06b43'),lw=.42)
    if part=='hub':
     solid(cv,'<circle cx="50" cy="52" r="5.2"/>',b,tex=None,alb=hx('#e0533d' if scene.LUX else '#d9a470'),r=3.6,spec=.5,gloss=14,lw=.6,m=m,line=hx('#8f5c38'),sh=[(1.2,1.8,1.1,.45)])
     solid(cv,'<circle cx="50" cy="52" r="1.9"/>',b,hx('#f2c763'),r=1.8,spec=.9,gloss=12,lw=.3,m=m,sh=[(.2,.5,.4,.5)])
def wheel_front(cv,part):
    ox,oy=0,0; m=f'translate({ox} {oy})'; b=(ox-4,oy-4,112,112); X,Y=grid(b); x,y=X-ox-50,Y-oy-52; r=np.hypot(x,y); a=np.arctan2(y,x)
    f='<circle cx="50" cy="52" r="45" fill="none" stroke="#fff" stroke-width="5.6"/>'; al=sil(f,b,m); prof=np.sqrt(np.maximum(0,1-np.clip(np.abs(r-45)/2.9,0,1)**2))*2.9*S
    lng=noise(64,2048,120,1.1,8); g=cv2.remap(lng,((a+np.pi)/(2*np.pi)*2047).astype(np.float32),((r-42)*10).clip(0,63).astype(np.float32),cv2.INTER_LINEAR)
    c=mix(hx('#ecbd88'),hx('#bd8350'),np.clip(.18+.17*g,0,1)[...,None]); inner=sil('<circle cx="50" cy="52" r="43.2" fill="none" stroke="#fff" stroke-width="2"/>',b,m)
    if part=='ring': solid(cv,'',b,tex=goldtex(*al.shape,4) if scene.LUX else c,al=al,r=2.8,con=1.2,spec=.7 if scene.LUX else .35,gloss=14,line=hx('#94603a'),lw=.65)
    for i in range(18 if part=='knobs' else 0):
        q=i/18*2*math.pi; cx,cy=ox+50+45*math.cos(q),oy+52+45*math.sin(q); bb=(cx-4,cy-4,8,8); solid(cv,f'<circle cx="{cx}" cy="{cy}" r="2.2"/>',bb,hx(('#c08a2a' if i%3 else '#4fc3f7') if scene.LUX else '#d59d68'),r=2,con=1.1,spec=.55,gloss=14,lw=.42,line=hx('#8f5c38'),sh=[(0,.3,.5,.4)])
def chair(cv):
    m=''; b=(17,12,60,50); al=sil('<rect x="27" y="22" width="36" height="34" rx="9"/>',b,m); cv.shadow(b,al,3,4,3,.25)
    solid(cv,'',b,alb=hx('#a9cbea'),al=al,r=6,spec=.12,lw=.7)
    al=sil('<rect x="31" y="26" width="28" height="26" rx="7"/>',b,m); t=grain(flat(al,hx('#cfe3f5')),.03,6,.16); solid(cv,'',b,tex=t,al=al,r=6,lw=.4,line=hx('#8fb4d8'))
def desk(cv,part):
    ox,oy=0,0; m=f'translate({ox} {oy})'; b=(ox-6,oy+20,116,90); X,Y=grid(b); x,y=X-ox,Y-oy; tb=sil('<rect x="2" y="52" width="92" height="9.6" rx="2.6"/>',b,m)
    if part=='table':
     al=sil('<ellipse cx="50" cy="100" rx="46" ry="2.2"/>',b,m); cv.shadow(b,al,2,.8,2.4,.36)
     for lx in(8,82):
         e=sil(f'<ellipse cx="{lx+3.5}" cy="99.6" rx="4.4" ry="1.5"/>',b,m); cv.shadow(b,e,1.2,.5,.8,.55)
     al=sil('<rect x="10" y="80" width="76" height="4" rx="1.6"/>',b,m); cv.shadow(b,al,2,4,2,.16); solid(cv,'',b,tex=wood(*al.shape,hx('#d9a673'),hx('#a76d42'),0,150,.7),al=al,r=1.9,con=1.1,line=hx('#8d5835'),lw=.55)
     for i,lx in enumerate((8,82)):
         al=sil(f'<path d="M{lx-.6} 58 h7.2 l-.7 40.4 q0 1.6 -1.6 1.6 h-2.6 q-1.6 0 -1.6 -1.6z"/>',b,m); cv.shadow(b,al,3,2.5,2,.18); t=wood(*al.shape,hx('#dda672'),hx('#a76d42'),1,155+i,.7)*mix(.72,1,sm(60,68,y))[...,None]; solid(cv,'',b,tex=t,al=al,r=2.6,con=1.15,spec=.15,line=hx('#8d5835'),lw=.65)
     al=sil('<rect x="2" y="52" width="92" height="9.6" rx="2.6"/>',b,m); cv.shadow(b,al,1.5,3.6,2,.3); t=wood(*al.shape,hx('#efbd88'),hx('#bb7f4c'),0,160,.95); f=sm(55.6,56.2,y); t=t*mix(1.07,.90,f)[...,None]
     hl=np.exp(-((y-56)/.28)**2); c=shade(t,normals(height(al,1.6)[0]),con=.9,spec=.2); c=mix(c,hx('#ffe3b8'),(hl*.55)[...,None]); cv.put(b,edge(c,al,1,hx('#8d5835'),.7,.9),al); tb=al
    def on(al2,dx=2.2,op=.42): # 상판 위 그림자
        p=blur(np.roll(al2,int(dx*S),1),1.*S)*tb*(1-sm(56,58.5,y)); cv.mul(b,(.55,.32,.24),p.astype(np.float32),op)
    if part=='laptop':
     al=sil('<rect x="26" y="35" width="44" height="18" rx="2.8"/>',b,m); on(sil('<rect x="25" y="50" width="47" height="6"/>',b,m)); 
     t=mix(hx('#f3f5fa'),hx('#ccd3e0'),sm(28,72,x*.8+(y-35)*1.1)[...,None]); sw=(sm(36,37.5,x-(y-35)*.55)*(1-sm(46,47.5,x-(y-35)*.55)))*.5+(sm(50,51,x-(y-35)*.55)*(1-sm(53,54,x-(y-35)*.55)))*.35; t=mix(t,1,(sw*.6)[...,None])
     solid(cv,'',b,tex=grain(t,.006,4,.12),al=al,r=1.3,con=.8,spec=.3,line=hx('#8790a3'),lw=.6,sh=[(.3,-.6,1.2,.18)])
     lg=sil('<path d="M0 -5 C3.4 -2.4 3.2 2.6 0 5 C-3.2 2.6 -3.4 -2.4 0 -5Z"/>',b,m+' translate(48 44) rotate(-14)'); cv.put(b,mix(hx('#a3abba'),hx('#c5ccd8'),sm(40,48,y)[...,None]),lg); cv.scr((b[0]+.25,b[1]+.35),(1,1,1),np.clip(lg-np.roll(lg,(-2,-2),(0,1)),0,1),.6)
     al=sil('<path d="M24 52.2 h48 l1.2 1.7 q-.2 .9 -1.4 .9 h-47.6 q-1.2 0 -1.4 -.9z"/>',b,m); solid(cv,'',b,alb=hx('#c9cfdb'),al=al,r=.9,spec=.3,line=hx('#8790a3'),lw=.42,sh=[(.4,.7,.6,.4)])
    if part=='mug':
     body='M70.6 40 h11.8 l-.9 11.6 q-.3 2 -2.2 2 h-5.6 q-1.9 0 -2.2 -2z'; al=sil(f'<path d="{body}"/>',b,m); on(al,2.6,.5); mc=hx('#86bfe8')
     h_=sil('<path d="M81.2 42.6 q5.4 -.6 5.4 3.8 q0 4.2 -5.8 4.4" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round"/>',b,m); solid(cv,'',b,alb=mc*.97,al=h_,r=1.1,spec=.5,gloss=14,lw=.45)
     u=(x-76.5)/6.; hg=(np.sqrt(np.maximum(0,1-np.clip(u,-1,1)**2))*5.5*S).astype(np.float32); c=shade(mix(flat(al,mix(mc,1,.1)),mc*.95,sm(40,54,y)[...,None]),normals(blur(hg,.3*S),1.5),con=1.1); gl=np.exp(-((u+.5)/.13)**2)*sm(41.5,43,y)*(1-sm(49,51.5,y)); c=mix(c,1,(gl*.8)[...,None]); c=mix(c,hx('#ffe4cf'),(np.exp(-((u-.74)/.1)**2)*.35)[...,None]); cv.put(b,edge(c,al,1,hx('#4b7fb3'),.55,.85),al)
     lip=sil('<ellipse cx="76.5" cy="40.2" rx="6" ry="1.55"/>',b,m); cf=sil('<ellipse cx="76.5" cy="40.45" rx="5" ry="1.05"/>',b,m); solid(cv,'',b,alb=hx('#bfe0f6'),al=lip,r=.8,lw=.38,line=hx('#4b7fb3')); cv.put(b,mix(hx('#7a4a2e'),hx('#b67c50'),sm(73,80,x)[...,None]),cf)
    if part=='plant':
     on(sil('<path d="M9 49 h13 v6 h-13z"/>',b,m),2.4,.5); bx=(ox-3,oy+10,34,48); mm=f'translate({ox+14} {oy+53})'
     leaf(cv,'M-.6 -16 C-9 -22.6 -9.6 -32 -2.6 -37 C2.4 -30.4 2.6 -22.4 -.6 -16Z','<path d="M-.9 -17 Q-3.4 -26 -2.7 -35.4 M-1.8 -22 l-3.2 -2.4 M-2.6 -26.4 l-3 -2.6 M-2.1 -24 l2.3 -2.6 M-2.7 -28.6 l2.2 -2.6" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round"/>',bx,'#97cc8c','#5b9a63',mm,11)
     leaf(cv,'M0 -16 C8.4 -24.4 12.6 -32.4 8.2 -39 C1.2 -34.6 -2 -24.6 0 -16Z','<path d="M.3 -17 Q3.4 -27 7.8 -37.2 M1.8 -22.2 l4.2 -2.6 M3.3 -26.4 l4.2 -2.8 M5 -30.6 l3.4 -2.4 M2.4 -24 l-1.8 -3 M4.2 -28.4 l-1.7 -3" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round"/>',bx,'#b2dea0','#6cae6b',mm,12)
     pot(cv,ox+14,oy+53.4,1.0,77)
