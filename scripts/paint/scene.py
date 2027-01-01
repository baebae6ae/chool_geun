"""방 물건: 벽·창문·액자·시계·계절 장식 (폭 362 방의 자리에 그린다)"""
from eng import *
from eng import wood as eng_wood
import re, math
def sk(box,fn):
    w,h=int(round(box[2]*S)),int(round(box[3]*S)); a=np.zeros((h,w,4),np.uint8); sf=skia.Surface(a); c=sf.getCanvas(); c.scale(S,S); c.translate(-box[0],-box[1]); fn(c); del c,sf
    a=a.astype(np.float32)/255; return a
def pt(c,a=1.,w=None,bl=0):
    c=np.clip(c,0,1); p=skia.Paint(Color4f=skia.Color4f(float(c[0]),float(c[1]),float(c[2]),float(a)),AntiAlias=True,StrokeCap=skia.Paint.kRound_Cap)
    if w: p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(w)
    if bl: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,bl))
    return p
def grid(box):
    w,h=int(round(box[2]*S)),int(round(box[3]*S)); return np.meshgrid((np.arange(w,dtype=np.float32)+.5)/S+box[0],(np.arange(h,dtype=np.float32)+.5)/S+box[1])
FL=202
def wood(h,w,base,dark,*a,**k):
    """가구 재질: 평소엔 나뭇결, LUX면 금"""
    return goldtex(h,w,a[1] if len(a)>1 else 1) if LUX else eng_wood(h,w,base,dark,*a,**k)
LUX=False
def goldtex(h,w,seed=1):
    v=np.linspace(0,1,h,dtype=np.float32)[:,None]; g=noise(h,w,8*S,.5*S,seed); u=np.arange(w,dtype=np.float32)[None]/S
    t=.5+.28*np.sin(u*.16+v*2.4+seed)+.10*g; return mix(hx('#ffe08a'),hx('#d99f30'),np.clip(t,0,1)[...,None])
WB,WD=hx('#e2ad78'),hx('#b97b4a')
def line_(): return hx('#8f6420') if LUX else lineof(WB)
def frame(cv,x,y,w,h,inner,seed,t=3.6):
    """액자: 모서리를 맞댄 나무틀"""
    b=(x-5,y-13,w+14,h+22)
    st=f'<path d="M{x+w*.3 if w>30 else x+3} {y} L{x+w/2} {y-8} L{x+w*.7 if w>30 else x+w-3} {y}" fill="none" stroke="#fff" stroke-width=".9"/>'
    al=sil(st,b); cv.shadow(b,al,.6,1,.4,.35); cv.put(b,hx('#8a5f40'),al)
    nb=(x+w/2-2,y-10,4,4); solid(cv,f'<circle cx="{x+w/2}" cy="{y-8.1}" r="1.15"/>',nb,hx('#e9c46a'),r=1.1,spec=.9,gloss=14,lw=.25)
    out=f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="2"/>'; al=sil(out,b)
    cv.shadow(b,al,2.2,3.4,2.2,.42); cv.shadow(b,al,.6,1,.6,.35)
    X,Y=grid(b); hh,ww=al.shape; wh=wood(hh,ww,WB,WD,0,seed,.75); wv=wood(hh,ww,WB*.985,WD,1,seed+9,.75)
    dx=np.minimum(X-x,x+w-X); dy=np.minimum(Y-y,y+h-Y); c=np.where((dx<dy)[...,None],wv,wh)
    d=np.minimum(dx,dy); prof=np.sin(np.clip(d/t,0,1)*np.pi)*1.15*S; prof=blur(prof.astype(np.float32),.12*S)
    c=shade(c,normals(prof,1.),spec=.7 if LUX else .25,gloss=14 if LUX else 18,con=1.25 if LUX else 1); c=c*(1-.28*np.exp(-((dx-dy)/.16)**2)*(d<t))[...,None]
    c=edge(c,al,1,line_(),.7,.9); cv.put(b,c,al)
    ib=(x+t,y+t,w-2*t,h-2*t); IX,IY=grid(ib); inner(cv,ib)
    a=np.ones(IX.shape,np.float32); m=np.clip(1-np.minimum((IX-ib[0])/2.4,(IY-ib[1])/2.8),0,1)**1.6; cv.mul(ib,(.5,.34,.32),m,.55)
    g=sm(.0,.1,((IX-ib[0])/ib[2]+(IY-ib[1])/ib[3]*.7)-.38)*(1-sm(0,.1,((IX-ib[0])/ib[2]+(IY-ib[1])/ib[3]*.7)-.62)); cv.scr(ib,(1,1,.97),g.astype(np.float32),.16)
def paperbg(cv,b,c0='#fff9ec',c1='#f3e3c8'):
    X,Y=grid(b); c=mix(hx(c0),hx(c1),sm(b[1],b[1]+b[3],Y)[...,None]); cv.put(b,grain(c,.008,8,.3),np.ones(X.shape,np.float32))
def seedart(cv,x,y,s,rot,lw=.35):
    b=(x-6*s,y-6*s,12*s,12*s); m=f'translate({x} {y}) rotate({rot}) scale({s})'
    f='<path d="M0 -3.1 C1.9 -1.9 2 1.3 1.3 2.3 Q0 3.3 -1.3 2.3 C-2 1.3 -1.9 -1.9 0 -3.1Z"/>'
    al=sil(f,b,m); st=svg(''.join(f'<path d="M{q*.55} {-2.2+abs(q)*.7} Q{q*1.25} .4 {q*.6} {2.1-abs(q)*.2}" fill="none" stroke="#f3ead9" stroke-width="{.3 if q else .42}" stroke-linecap="round"/>' for q in(-1,0,1)),b,S,m)
    c=flat(al,hx('#544a46')); c=c*(1-st[...,3:])+st[...,:3]*st[...,3:]
    solid(cv,f,b,tex=c,al=al,r=1.5*s,spec=.5,gloss=22,line=hx('#2e2422'),lw=lw*s,sh=[(.35*s,.7*s,.4*s,.5)])
def pictures(cv,which,crown=False):
    def bear(cv,ib):
        X,Y=grid(ib); paperbg(cv,ib,'#fdf3df','#f2dcb9'); cx,cy=252,48; 
        e=lambda f,c,r=3,**k: solid(cv,f,ib,hx(c),r=r,lw=k.pop('lw',.5),con=.9,tex=grain(flat(np.zeros(X.shape),hx(c)),.02,4,.25),line=lineof(hx(c)),**k)
        m=f'translate({cx} {cy}) scale(1.2)'
        for q in(-1,1): e(f'<circle cx="{6*q}" cy="-6" r="3.4"/>','#d89a63',2.5,m=m); e(f'<circle cx="{6.1*q}" cy="-5.8" r="1.9"/>','#f2b9a0',1.2,m=m,lw=0)
        e('<ellipse cy="1" rx="9" ry="8"/>','#f2c79a',8,m=m,sh=[(.5,.9,.8,.3)]); e('<ellipse cy="4" rx="4" ry="3"/>','#fff4e4',3,m=m,lw=0)
        t=svg('<g><ellipse cx="-3.2" cy="-.4" rx="1.25" ry="1.35" fill="#3a2319"/><ellipse cx="3.2" cy="-.4" rx="1.25" ry="1.35" fill="#3a2319"/><circle cx="-3.6" cy="-.9" r=".45" fill="#fff"/><circle cx="2.8" cy="-.9" r=".45" fill="#fff"/><ellipse cy="2.5" rx="1.1" ry=".85" fill="#f0808a"/><path d="M0 3.3 v.8 M-1.5 4.4 q.8 .9 1.5 -.1 q.7 1 1.5 .1" stroke="#8a5a44" stroke-width=".45" fill="none" stroke-linecap="round"/><ellipse cx="-5.8" cy="2.4" rx="1.6" ry="1" fill="#f79a8f" opacity=".45"/><ellipse cx="5.8" cy="2.4" rx="1.6" ry="1" fill="#f79a8f" opacity=".45"/></g>',ib,S,m); cv.put(ib,t[...,:3],t[...,3])
        if crown: solid(cv,'<path d="M-6 -6.5 L-6.6 -13 L-3 -9.6 L0 -14.6 L3 -9.6 L6.6 -13 L6 -6.5 Q0 -8.4 -6 -6.5Z"/>',ib,hx('#f2c14e'),r=1.6,spec=.9,gloss=10,lw=.4,m=m,line=hx('#8f6420'),sh=[(.4,.7,.5,.4)])
    if which=='ham': return frame(cv,232,26,40,44,bear,21)
    def sd(cv,ib): paperbg(cv,ib); seedart(cv,98.14,45,1.45,0)
    def ht(cv,ib):
        paperbg(cv,ib,'#fff6ee','#f8dfd2'); solid(cv,'<path d="M0 4 l-5 -5 a3 3 0 0 1 5 -3 a3 3 0 0 1 5 3z"/>',ib,hx('#ff8fa3'),r=3.2,spec=.55,gloss=16,lw=.45,m='translate(98.14 45)',sh=[(.4,.7,.5,.35)])
    frame(cv,87.14,36,22,18,sd if which=='seed' else ht,31,3.3)
def leaf(cv,d,veins,box,c0,c1,m='',seed=1,r=3.2,lw=.55):
    al=sil(f'<path d="{d}"/>',box,m); X,Y=grid(box); ys=np.where(al.max(1)>.5)[0]
    if len(ys)==0: return
    t=np.clip((np.arange(al.shape[0])-ys[0])/max(1,ys[-1]-ys[0]),0,1).astype(np.float32)[:,None,None]
    c=mix(np.broadcast_to(hx(c0),al.shape+(3,)),hx(c1),t)*(1+noise(*al.shape,1.2*S,2.4*S,seed)[...,None]*.04)
    v=svg(veins,box,S,m)[...,3]; bump=-blur(v,.14*S)*.5*S; c=mix(c,np.clip(c*1.28+.05,0,1),(blur(v,.05*S)*.62)[...,None])
    solid(cv,'',box,tex=c,al=al,r=r,bump=bump,spec=.28,gloss=12,line=lineof(hx(c1))*.95,lw=lw,sh=[(.5,.8,.6,.32)])
def pot(cv,x,y,s,seed):
    """테라코타 화분. (x,y)=밑변 가운데, s=1 이면 폭 14"""
    m=f'translate({x} {y}) scale({s})'; b=(x-10*s,y-20*s,20*s,22*s); X,Y=grid(b); u=(X-x)/(7*s)
    f='<path d="M-7 -16 h14 l-1.9 15 q-.1 1 -1.2 1 h-7.8 q-1.1 0 -1.2 -1z"/>'; al=sil(f,b,m); base=hx('#e08a52')
    def body(al,c,bl=0):
        cyl=np.sqrt(np.maximum(0,1-np.clip(u/1.08,-1,1)**2)); h=blur((cyl*7*s*S).astype(np.float32),.3*S)
        sp=noise(*al.shape,.18*S,.18*S,seed); t=flat(al,c)*(1+sp[...,None]*.012+noise(*al.shape,3*s*S,.5*s*S,seed+2)[...,None]*.035)
        t=mix(t,hx('#f6cfae'),(np.clip(noise(*al.shape,1.5*s*S,1*s*S,seed+4)-1.,0,1)*.25)[...,None])
        return shade(t,normals(h+sp*.008*S,1.5),con=1.1)
    cv.shadow(b,al,2.2*s,.8*s,1.6*s,.34); cv.put(b,edge(body(al,base),al,2,lineof(base),.6,.85),al)
    rim=sil('<rect x="-8" y="-17" width="16" height="4.4" rx="1.5"/>',b,m); cv.mul((b[0]+.2*s,b[1]+1.7*s),(.42,.24,.22),blur(rim,.7*s*S)*al,.6)
    c=body(rim,hx('#e8975f')); yy=(Y-(y-17*s))/(4.4*s); c=c*mix(1.1,.86,sm(.05,1,yy))[...,None]; cv.put(b,edge(c,rim,2,lineof(base),.6,.85),rim)
def shelf(cv,part):
    cx=252; b=(cx-36,80,80,24)
    if part=='brk':
     for q in(1,): solid(cv,f'<path d="M{cx+q*23.78} 87 l{-q*4} 6.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>',b,hx('#a8703f'),r=.9,lw=.3,sh=[(1.4,2,1,.3)])
    if part=='board':
     b=(cx-33,82,68,8); al=sil(f'<rect x="{cx-29.78}" y="84" width="59.56" height="4.4" rx="1"/>',b); X,Y=grid(b)
     c=wood(*al.shape,hx('#d59a62'),hx('#925a34'),0,51,.7); c=c*mix(1.16,.80,sm(84.9,85.9,Y))[...,None]
     solid(cv,'',b,tex=c,al=al,r=1,con=.8,spec=.2,line=hx('#7a4c2e'),lw=.6,sh=[(2,4.5,2,.4),(.5,1.2,.6,.3)])
    if part!='plant' and part!='book': return
    # 책
    for i,(x,w,h,col,rot) in enumerate([(-6,5,14,'#5b86cf',0),(-1,5,12,'#d9675c',0),(4,5,15,'#d9a73a' if LUX else '#4f9f74',8)] if part=='book' else []):
        m=f'translate(267.78 84) rotate({rot} 6 0)'; bb=(258,64,26,22); al=sil(f'<rect x="{x}" y="{-h}" width="{w}" height="{h}" rx=".9"/>',bb,m); ccc=hx(col)
        t=grain(flat(al,ccc),.05,60+i,.14); g=svg(f'<g fill="none" stroke="#ffe7b0" stroke-width=".5"><path d="M{x+.7} {-h+2.2} h{w-1.4} M{x+.7} {-h+3.3} h{w-1.4} M{x+.7} -2.4 h{w-1.4}"/></g><rect x="{x+1.5}" y="{-h+5}" width="{w-3}" height="{h*.24}" rx=".4" fill="#ffe7b0" opacity=".85"/>',bb,S,m); t=t*(1-g[...,3:])+g[...,:3]*g[...,3:]
        solid(cv,'',bb,tex=t,al=al,r=2.4,con=1.05,spec=.18,line=lineof(ccc),lw=.45,sh=[(1.2,.6,.9,.35)])
    if part=='book': return
    x=233.22; bx=(x-12,54,24,32)
    leaf(cv,'M0 -10 C-7 -14.5 -8 -19 -6 -24 C-1.2 -20.4 .2 -15 0 -10Z','<path d="M-.2 -10.5 Q-2.6 -17 -5.6 -22.6" fill="none" stroke="#fff" stroke-width=".55"/>',bx,'#9ccf8e','#5f9d62',f'translate({x} 84)',5)
    leaf(cv,'M0 -10 C.8 -19 3.6 -23.6 7 -26 C9 -18.5 6.6 -13.4 0 -10Z','<path d="M.3 -10.8 Q3.4 -17 6.7 -24.4" fill="none" stroke="#fff" stroke-width=".55"/>',bx,'#b3dca0','#6dac6a',f'translate({x} 84)',6)
    pot(cv,x,84,.72,70)
def window(cv):
    ox,oy=122.14,24; m=f'translate({ox} {oy})'; B=(ox-8,oy-6,114,88)
    fr=sil('<path fill-rule="evenodd" d="M1 1 h94 v66 h-94z M6 6 v56 h84 v-56z"/>',B,m); hole=sil('<rect x="6" y="6" width="84" height="56"/>',B,m)
    for dx,dy,bl,op in((2.5,4,3,.36),(.5,1,.8,.3)): cv.mul(B,(.66,.40,.36),blur(np.roll(sil('<rect x="1" y="1" width="94" height="66" rx="5"/>',B,m),(int(dy*S),int(dx*S)),(0,1)),bl*S)*(1-hole),op)
    g=(ox+5,oy+5,86,58); X,Y=grid(g); gx,gy=X-ox,Y-oy; gl=np.zeros(gx.shape,np.float32)
    for a0,wd,o in[(18,9,.34),(31,3.5,.24),(66,8,.28)]: q=gx+gy*.55; gl+=(sm(a0,a0+.7,q)*(1-sm(a0+wd,a0+wd+.7,q)))*o*(1-sm(10,62,gy)*.7)
    cv.put(g,(1,1,.98),gl.clip(0,1),.9)
    ed=np.minimum(np.minimum(gx-5,91-gx),np.minimum(gy-5,63-gy)); cv.put(g,(.33,.20,.22),(1-sm(.5,3.2,ed)).astype(np.float32),.20)
    # 창틀
    def bar(f,r=1.6,sh=True,tt=None):
        al=sil(f,B,m); c=wood(*al.shape,hx('#fbeedb'),hx('#dcbd97'),0,101,1.1,.65) if tt is None else tt
        if sh: cv.shadow(B,al,.9,1.5,.8,.42)
        cc=shade(c,normals(height(al,r)[0]),con=.95,spec=.15,tint=np.array([.72,.56,.52],np.float32)); cv.put(B,edge(cc,al,r,hx('#b28460'),.6,.85),al)
    bar('<path d="M46.4 5 h3.2 v58 h-3.2z"/>'); bar('<path d="M5 32.4 h86 v3.2 h-86z"/>')
    bar('<path fill-rule="evenodd" d="M6 1 h84 a5 5 0 0 1 5 5 v56 a5 5 0 0 1 -5 5 h-84 a5 5 0 0 1 -5 -5 v-56 a5 5 0 0 1 5 -5z M8 6 a2 2 0 0 0 -2 2 v52 a2 2 0 0 0 2 2 h80 a2 2 0 0 0 2 -2 v-52 a2 2 0 0 0 -2 -2z"/>',2.3)
    al=sil('<rect x="-2" y="63" width="100" height="6.4" rx="2"/>',B,m); X,Y=grid(B); c=wood(*al.shape,hx('#f8e4c8'),hx('#cfa679'),0,111,1,.7)*mix(1.07,.84,sm(65.2,66.2,Y-oy))[...,None]
    cv.shadow(B,al,1.5,4,2,.42); cv.shadow(B,al,.3,1,.6,.35); cv.put(B,edge(shade(c,normals(height(al,1.3)[0]),con=.7,tint=np.array([.72,.56,.52],np.float32)),al,1,hx('#a87650'),.6,.85),al)
def clock(cv,hr=14,mi=20):
    cx,cy=289.7+18,20+18; s=.9; b=(cx-22,cy-22,46,48); X,Y=grid(b); r=np.hypot(X-cx,Y-cy)
    al=sil(f'<circle cx="{cx}" cy="{cy}" r="{19.5*s}"/>',b); cv.shadow(b,al,2.2,3.4,2.2,.42); cv.shadow(b,al,.5,1,.6,.34)
    a=np.arctan2(Y-cy,X-cx); wd=mix(WB,WD,np.clip(.3+.22*np.sin(r*7+noise(*al.shape,4*S,4*S,3)*1.6)+.13*noise(*al.shape,1*S,1*S,4),0,1)[...,None])
    t=(19.5*s-r)/(3.1*s); prof=np.sin(np.clip(t,0,1)*np.pi)*1.3*S; c=shade(wd,normals(blur(prof.astype(np.float32),.1*S)),spec=.4,gloss=16)
    f=1-sm(16.3*s,16.5*s,r); dial=mix(hx('#fffaf0'),hx('#f0dfc6'),sm(-16,18,(X-cx)*.5+(Y-cy)*.8)[...,None])*(1+noise(*al.shape,.2*S,.2*S,8)[...,None]*.008); c=mix(c,dial,f[...,None])
    c=edge(c,al,1,lineof(WB),.65,.9); cv.put(b,c,al)
    ins=np.clip(1-(16.5*s-np.hypot(X-cx+(-1.1),Y-cy-(1.5))*1.0+1.2)/3.4,0,1); ins=f*sm(0,1,1-(16.4*s-np.hypot(X-cx-1.0,Y-cy-1.5))/3.2); cv.mul(b,(.55,.4,.36),ins.astype(np.float32),.5)
    k=''.join(f'<circle cx="{cx+13.5*s*math.cos(i*math.pi/6)}" cy="{cy+13.5*s*math.sin(i*math.pi/6)}" r="{1.25 if i%3==0 else .68}"/>' for i in range(12)); cv.put(b,hx('#a07a58'),sil(k,b))
    g=f*sm(0,1,((-(X-cx)*.6-(Y-cy)*.8)-4)/6)*(1-sm(11.5,14.5,r)); cv.scr(b,(1,1,1),g.astype(np.float32),.3)
def wreath(cv,cx=66,cy=48):
    b=(cx-22,cy-22,44,50); r=np.random.default_rng(5); ring=sil(f'<circle cx="{cx}" cy="{cy}" r="13" fill="none" stroke="#fff" stroke-width="7"/>',b); cv.shadow(b,ring,2,3.2,2,.42)
    def f(k):
        k.drawCircle(cx,cy,13,pt(hx('#2f6a45'),1,6))
        for lay in range(5):
            for i in range(620):
                a=r.random()*2*math.pi; rr=13+(r.random()-.5)*(6.6-lay*.7); x,y=cx+rr*math.cos(a),cy+rr*math.sin(a)
                o=a+math.pi/2+(rr-13)*.20+r.normal(0,.55); ln=1.9+r.random()*1.6
                lit=-(math.cos(a)*.52+math.sin(a)*.66)*(1 if rr>13 else -.55); t=np.clip(.30+lay*.11+lit*.24+r.normal(0,.1),0,1)
                col=mix(hx('#24573c'),hx('#9fd08c'),t); k.drawLine(x,y,x+math.cos(o)*ln,y+math.sin(o)*ln,pt(col,1,.42))
    t=sk(b,f); cv.put(b,t[...,:3],t[...,3])
    for x,y in[(-4.5,11.9),(9,-9.4),(-12,2),(11.4,7.4),(2.4,-13.4),(-10,-9.4),(12.6,-5)]:
        bb=(cx+x-3,cy+y-3,7,7); solid(cv,f'<circle cx="{cx+x*1.02}" cy="{cy+y*1.02}" r="1.55"/>',bb,hx('#ffcf52') if (x,y) in[(2.4,-13.4),(11.4,7.4)] else hx('#dd4a44'),r=1.5,spec=.9,gloss=12,lw=.28,sh=[(.3,.6,.4,.5)])
    m=f'translate({cx} {cy})'; red=hx('#dc4f49')
    for d in('M-1.5 11 C-5 14 -7 17 -10.4 21.4 L-6.4 20.4 L-4.6 23.8 C-2.6 19 -.8 15 .4 12Z','M1.5 11 C5 14 7 17 10.4 21.4 L6.4 20.4 L4.6 23.8 C2.6 19 .8 15 -.4 12Z'): solid(cv,f'<path d="{d}"/>',b,red,r=2.2,spec=.3,gloss=10,lw=.45,m=m,sh=[(.6,1,.7,.4)])
    for d in('M0 11 C-4 5.8 -10.4 5.4 -10.8 9.6 C-11.2 14.6 -5 15.4 0 11Z','M0 11 C4 5.8 10.4 5.4 10.8 9.6 C11.2 14.6 5 15.4 0 11Z'): solid(cv,f'<path d="{d}"/>',b,red,r=3,spec=.4,gloss=10,lw=.45,m=m,sh=[(.6,1,.7,.45)])
    solid(cv,'<ellipse cy="11.2" rx="2.7" ry="3"/>',b,hx('#ea6560'),r=2.4,spec=.5,gloss=12,lw=.45,m=m,sh=[(.3,.6,.5,.45)])
def cord(cv,c0='#2f6a45',c1='#6fb37a'):
    """늘어진 줄. 방 폭에 맞춰 가로로 늘린다"""
    b=(0,0,362,36); al=sil('<path d="M-4 4 Q90.5 34 181 8 Q271.5 34 366 4" stroke="#fff" stroke-width="1.7" fill="none"/>',b); cv.shadow(b,al,1.6,3.4,1,.34)
    X,_=grid(b); tw=np.sin(X*4.2+_*3)*.5+.5; c=mix(hx(c0),hx(c1),tw[...,None]); cv.put(b,shade(c,normals(height(al,.8)[0]),con=.9),al)
def bulb(cv,col):
    c=hx(col); bb=(-9,-2,18,22); X,Y=grid((-22,-14,44,46)); d=np.hypot(X,Y-8); cv.put((-22,-14,44,46),np.clip(c*1.05+.1,0,1),(np.exp(-(d/7.)**2)*.36+np.exp(-(d/15.)**2)*.10).astype(np.float32))
    solid(cv,'<path d="M-1.8 -.4 h3.6 v3.8 h-3.6z"/>',bb,hx('#3f7a52'),r=1.5,lw=.35)
    f='<path d="M0 3 C2.8 3 3.9 5.4 3.7 8 C3.5 10.9 1.4 12.6 0 14.2 C-1.4 12.6 -3.5 10.9 -3.7 8 C-3.9 5.4 -2.8 3 0 3Z"/>'; al=sil(f,bb); bx,by=grid(bb); core=np.exp(-(bx**2+(by-8.6)**2)/(2*1.9**2))[...,None]
    t=mix(flat(al,c),1-(1-c)*np.array([.35,.45,.7],np.float32),core*.9); solid(cv,'',bb,tex=t,al=al,r=3.4,con=.55,spec=.6,gloss=40,line=lineof(c)*1.15,lw=.45,sh=[(1.6,2.6,1.4,.26)])
    cv.put(bb,(1,1,1),sil('<ellipse cx="-1.5" cy="6.6" rx=".55" ry="1.5"/>',bb,'rotate(8)'),.85)
SKY=dict(night=('#26325a','#56659a'),dawn=('#f3aea4','#fdebcf'),day=('#79bdeb','#dff3fb'),late=('#f5bd82','#fdecc9'),sunset=('#e4806f','#f9cd9d'))
def sky(cv,k):
    """창밖 하늘 (86x58)"""
    b=(0,0,86,58); X,Y=grid(b); c=mix(hx(SKY[k][0]),hx(SKY[k][1]),sm(0,54,Y)[...,None]); hh,ww=X.shape
    c=c*(1+noise(hh,ww,16*S,5*S,3)[...,None]*.008)
    if k=='night':
        r=np.random.default_rng(6)
        for i in range(70): x,y,s=r.random()*86,r.random()*42,.12+r.random()**3*.34; c=1-(1-c)*(1-np.exp(-((X-x)**2+(Y-y)**2)/(2*s*s))[...,None]*np.array([1,.97,.85],np.float32)*.85)
        mw=np.exp(-((X*.45+Y-44+noise(hh,ww,9*S,5*S,5)*3)/9)**2); c=c+mw[...,None]*np.array([.06,.06,.10],np.float32)
    if k in('sunset','dawn'):
        for i,(y0,o) in enumerate([(13,.30),(23,.38),(32,.30)]): q=noise(hh,ww,14*S,1.3*S,20+i); a=sm(.2,1.5,q)*np.exp(-((Y-y0)/5)**2)*o; c=mix(c,hx('#fff0d8') if i%2 else hx('#ffd0b0'),a[...,None])
    cv.put(b,c,np.ones(X.shape,np.float32))
def hills(cv,k):
    b=(0,34,86,24); gx,gy=grid(b); hh,ww=gx.shape; c=np.zeros((hh,ww,3),np.float32); A=np.zeros((hh,ww),np.float32); gx=gx+5; gy=gy+5
    tn=dict(day=(1,1,1),dawn=(1.,.90,.84),late=(1.02,.93,.78),sunset=(.98,.78,.70),night=(.26,.33,.52))[k]; N=k=='night'
    for cy,amp,ph,c0,c1,sd_ in[(50.5,2.6,.4,'#bfe0b4','#9ccc9c',1),(54.5,3.,2.6,'#b5dc8f','#7fbb72',2)]:
        ln=cy+amp*np.sin(gx/15+ph)+noise(hh,ww,1*S,.4*S,90+sd_)*.28; q=sm(-.15,.25,gy-ln); gc=mix(hx(c0),hx(c1),sm(0,10,gy-ln)[...,None])*(1+noise(hh,ww,.5*S,1*S,95+sd_)[...,None]*.05); c=mix(c,gc,q[...,None]); A=np.maximum(A,q)
    for tx,ty,r in[(15,50,2.6),(19.5,50.8,1.9),(80,49.6,2.4),(75.8,50.6,1.7)]:
        d=np.hypot(gx-tx,(gy-ty)*.9)+noise(hh,ww,.5*S,.5*S,int(tx))*.22; q=1-sm(r-.25,r+.15,d); tc=mix(hx('#a7d38b'),hx('#4f9160'),sm(-1,1,((gx-tx)*.6+(gy-ty)*.8)/r)[...,None]); c=mix(c,tc,q[...,None]); A=np.maximum(A,q)
    if N:
        for hx_,hy_ in[(44,52.4),(47.5,52.6),(61,55)]: d=np.maximum(np.abs(gx-hx_)/.55,np.abs(gy-hy_)/.5); c=mix(c,np.array([3.9,2.7,.9],np.float32),((d<1)*1.)[...,None])
    cv.put(b,np.clip(c*np.array(tn,np.float32),0,1),A)
def sun(cv,c0,c1):
    b=(-22,-22,44,44); X,Y=grid(b); d=np.hypot(X,Y); cv.put(b,hx(c0),np.exp(-(d/10.5)**2).astype(np.float32),.55); cv.put(b,mix(mix(hx(c0),1,.62),hx(c1),(sm(0,7.5,d)*.9)[...,None]),(1-sm(7.1,7.7,d)).astype(np.float32))
def moon(cv):
    b=(-18,-18,36,36); X,Y=grid(b); d=np.hypot(X,Y); q=(1-sm(6.7,7.2,d))*sm(5.9,6.5,np.hypot(X-3.6,Y+2)); cv.put(b,hx('#fdf0c0'),np.exp(-(np.hypot(X+2,Y-1)/8)**2).astype(np.float32),.30)
    c=mix(hx('#fffbe4'),hx('#f2dfa0'),sm(-6,6,X*.6+Y*.6)[...,None])*(1+noise(*X.shape,1*S,1*S,4)[...,None]*.03); cv.put(b,c,q.astype(np.float32))
def cloud(cv,seed,night=False):
    b=(-16,-11,32,20); X,Y=grid(b); d=np.zeros_like(X)
    for px,py,r in[(-9,1.4,3.3),(-5,-.6,4.4),(0,-2.9,5.5),(5,-1,4.5),(9.5,1.2,3.2),(2,1.4,4),(-2.5,1.6,4)]: d=np.maximum(d,1-np.hypot(X-px,(Y-py)*1.12)/r)
    a=sm(.0,.10,d)*(1-sm(3.2,5.2,Y)*.85); hgt=blur(np.clip(d,0,.8).astype(np.float32),.8*S)*5*S; q=np.clip((normals(hgt,1.5)*L).sum(2)*.9+.15,0,1)
    cv.put(b,mix(hx('#b9cfe6'),hx('#fffdf6'),sm(.25,.85,q)[...,None]),a.astype(np.float32))
