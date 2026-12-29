from bk import *
from PIL import Image,ImageDraw,ImageFont
from scipy.spatial import cKDTree
import scipy.spatial as sp_, dragon
def arr(*a): return np.array(a,float)
def add_col(m,n,l,b): pass
class Hand:
    """손목·방향·굽는 방향·옆 방향·크기로 정하는 손: 손바닥, 발가락 셋(넷), 갈고리 발톱"""
    def __init__(s,wr,d,dn,side,sz=1.,n=3,spread=.30,el=None,sh=None,r=(.44,.31,.19),claw=.62):
        s.wr,s.d,s.dn,s.side,s.sz,s.n,s.el,s.sh,s.r=arr(*wr),nrm(arr(*d)),nrm(arr(*dn)),nrm(arr(*side)),sz,n,None if el is None else arr(*el),None if sh is None else arr(*sh),r
        s.f=[]; pc=s.wr+s.d*.22*sz; s.pc=pc
        for i in range(n):
            o=(i-(n-1)/2); b=pc+s.side*o*spread*sz*.8+s.d*.10*sz; m=b+(s.d+s.side*o*.16)*.46*sz-s.dn*.04*sz; t=m+(s.d*.55+s.dn*.80)*.30*sz; c=[t-(s.dn*.02)*sz,t+(s.d*.55+s.dn*.55)*.26*sz*claw/.62,t+(s.d*.42+s.dn*1.25)*.40*sz*claw/.62,t+(s.d*-.05+s.dn*1.55)*.52*sz*claw/.62]; s.f.append((b,m,t,c))
    def sdf(s,p):
        z=s.sz; B=np.stack([s.d,s.side,s.dn]); q=(p-s.pc)@B.T; d=ell(q,V(0,0,0),V(.36,.42,.21)*z)
        if s.el is not None: d=smin(d,cap(p,s.el,s.wr,s.r[1],s.r[2]*1.0),.14*z)
        if s.sh is not None: d=smin(d,cap(p,s.sh,s.el,s.r[0],s.r[1]),.14*z)
        for b,m,t,c in s.f: d=smin(d,cap(p,b,m,.125*z,.112*z),.07*z); d=smin(d,cap(p,m,t,.115*z,.086*z),.04*z)
        return d
    def claws(s): return [spike(c,.098*s.sz,n=40,k=14,pw=.62) for *_,c in s.f]
def dragon_build(M,NP,T,f,jaw,hands,HS=1.42,tie=(4.66,3.50),wing=True,box=((-3.1,-2.4,-.1),(3.1,3.7,7.4)),hh=.05,tail=False):
    Ms=M['scale']; f=nrm(arr(*f)); T=arr(*T); y=nrm(np.cross(V(0,0,1),f)); z=np.cross(f,y); W=head(M,np.stack([f,y,z],1),T,HS,jaw)
    C=spline(list(NP)+[tuple(T-f*.42*HS)],240); u=np.linspace(0,1,240); RN=1.02*(1-u)**1.2+.44+.06*np.cos(u*3); RN[-30:]*=np.linspace(1,.92,30); TN=nrm(np.gradient(C,axis=0)); FN=nrm(-np.cross(TN,V(1,0,0))); kt=cKDTree(C)
    def body(p):
        dd,i=kt.query(p); d=(dd-RN[i])*.9; q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1)
        d=smin(d,ell(p,V(0,2.4,2.4),V(1.55,1.7,1.75)),.4); d=smin(d,ell(p,V(0,2.7,.9),V(1.75,1.7,1.3)),.5); d=smin(d,ell(q,V(1.75,2.0,.95),V(.75,1.25,1.05)),.25); d=smin(d,ell(q,V(1.30,1.75,3.35),V(.62,.62,.72)),.3)
        for h in hands: d=smin(d,h.sdf(p),.14)
        return smax(d,-p[:,2]+.02,.04)
    B=Surf(body,*box,hh); ob=mesh('body',B.v,B.f,M['skin']); add_attr(ob,'glow',vein(B.v,1.9,.15)*.8)
    P=B.sample(240000); P=P[(P[:,1]<2.8)&(P[:,2]>.06)]; dd,i=kt.query(P); neck=(dd<RN[i]*1.18)&(P[:,2]>3.0)
    hd=np.min([np.linalg.norm(P-h.pc-h.d*.25,axis=1)/h.sz for h in hands],0)<.85; ha=np.array([np.where(h.sdf(P)<.03,k,-1) for k,h in enumerate(hands)]).max(0); arm=(ha>=0)&~neck
    front=((nrm(P-C[i])*FN[i]).sum(1)>.80)&neck&(u[i]>.12)&(ha<0); k=((vein(P,1.9,.15)<.28)|hd)&~front&~((((P-T)@f)>-.50*HS)&(np.linalg.norm(P-T,axis=1)<1.15*HS)&~arm)
    P,neck,hd,arm,i,ha=[a[k] for a in(P,neck,hd,arm,i,ha)]
    rad=np.where(hd,.050,np.where(neck,.070+.06*(1-u[i]),np.where(arm,.085,.13))); P,rad,o=poisson(P,rad); neck,hd,arm,i,ha=[a[o] for a in(neck,hd,arm,i,ha)]
    D=np.where(neck[:,None],-TN[i],V(0,.25,-1.))
    for k,h in enumerate(hands):
        w=(ha==k)&~neck; near=hd&w; D[w]=nrm(h.wr-h.el) if h.el is not None else h.d; D[near]=h.d+h.dn*.3
    scales(P,B.n(P),D,rad*1.30,Ms,.24)
    pv,pf,pc=[],[],[]
    for j,c in enumerate(np.linspace(.13,.93,30)):
        ii=int(c*239); a=np.linspace(-.72,.72,17); r=np.linspace(0,1,6); w=.115; X=np.cross(TN[ii],FN[ii]); g=[]
        for rr in r:
            cc=C[ii]-TN[ii]*(rr-.3)*w*1.5; R=RN[ii]*(1.02+.10*rr)+.02*np.cos(rr*3); sag=-(1-(a/.72)**2)*.07*rr; g.append(cc+(np.cos(a)[:,None]*FN[ii]+np.sin(a)[:,None]*X)*R*(1-.05*np.abs(a/.72)[:,None]**4)+TN[ii]*sag[:,None])
        g=np.array(g); lip=C[ii]+(g[-1]-C[ii])*.93; g=np.concatenate([g,lip[None]]).reshape(-1,3); kk=(np.arange(6)[:,None]*17+np.arange(16)).ravel(); pf.append(np.stack([kk,kk+1,kk+18,kk+17],-1)+len(pv)*len(g)); pv.append(g); e=np.repeat(np.r_[r**3,0],17)[:,None]; pc.append((V(.034,.026,.024)*(1-e)+V(.20,.155,.12)*e)*rng.uniform(.6,1.3)*np.exp(.5*nz(g*V(3,3,3),2.2))[:,None])
    mesh('plates',np.vstack(pv),np.vstack(pf),Ms,np.vstack(pc))
    H=[]
    for c in np.linspace(.10,.97,22):
        ii=int(c*239); b=-FN[ii]; p=C[ii]+b*RN[ii]*.9; L=.75*(1-.45*c)*rng.uniform(.85,1.15); H.append(spike([p,p+b*L*.55-TN[ii]*L*.18,p+b*L*.85-TN[ii]*L*.75],.105*(1-.3*c)))
        X=np.cross(TN[ii],FN[ii])
        for g in(-1,1):
            for q0,l0 in((.55,.62),(-.15,.42)): n=nrm(X*g-FN[ii]*q0); p=C[ii]+n*RN[ii]*.92; l=L*l0; H.append(spike([p,p+n*l*.6-TN[ii]*l*.25,p+n*l*.8-TN[ii]*l*.95],.065*(1-.3*c)))
    for h in hands: H+=h.claws(); 
    for h in hands:
        if h.el is None: continue
        ax=nrm(h.wr-h.el); up=nrm(-h.dn-ax*(-h.dn@ax))
        for t,l_ in((.0,.75),(.35,.6),(.7,.45)): p=h.el+(h.wr-h.el)*t+up*(h.r[1]+(h.r[2]-h.r[1])*t)*.8; H.append(spike([p,p+up*l_*.45-ax*l_*.12,p+up*l_*.62-ax*l_*.62],.12*(1-.3*t)))
    for g in(-1,1):
        for q0,q1,q2 in(((1.6,1.6,3.95),(1.95,1.75,4.4),(2.05,2.1,4.85)),((1.25,1.7,4.0),(1.45,1.85,4.45),(1.45,2.2,4.9))): H.append(spike([(g*a,b,c) for a,b,c in(q0,q1,q2)],.13))
    v,fa=join(H); mesh('spikes',v,fa,M['horn'])
    if wing:
        for g in(-1,1):
            G=lambda *a:V(g*a[0],a[1],a[2]); wr=G(2.35,3.0,7.35); arm_=[G(.9,2.6,3.9),G(1.25,3.3,5.4),G(1.75,3.2,6.5),wr]; J=[tube(arm_,lambda t:.30*(1-t)+.13+.03*np.sin(t*9),70,18)]
            tips=[(G(3.3,2.6,8.6),G(4.6,2.7,7.6)),(G(3.35,3.0,6.6),G(4.1,3.1,4.6)),(G(2.75,3.3,5.7),G(3.0,3.5,3.0)),(G(2.15,3.5,5.4),G(1.75,3.7,2.4))]; F=[spline([wr,a,b],60) for a,b in tips]
            for c in F: J.append(tube(c[::6],lambda t:.10*(1-t)**.7+.014,60,12))
            J.append(spike([wr,wr+G(.05,-.25,.45),wr+G(-.2,-.55,.95)],.13)); v,fa=join(J); o=mesh('warm',v,fa,M['skin']); add_attr(o,'glow',vein(v,2.2,.07)*.6)
            F.append(spline(arm_[::-1],60)); 
            for a,b in zip(F[:-1],F[1:]):
                n=40; ss=np.linspace(0,1,n); tt=np.linspace(0,1,60); g_=[]
                for sv in ss:
                    cut=1-.24*math.sin(math.pi*sv)**.8+.035*nz(np.array([[sv*9,g*3.,a[-1,2]]]),1.3)[0]; idx=tt*cut*59; i0=np.minimum(idx.astype(int),58); fr=(idx-i0)[:,None]; A=a[i0]*(1-fr)+a[i0+1]*fr; Bb=b[i0]*(1-fr)+b[i0+1]*fr; pt=A*(1-sv)+Bb*sv; pt[:,1]+=.38*math.sin(math.pi*sv)*np.sin(tt*2.2); g_.append(pt)
                g_=np.array(g_).reshape(-1,3); kk=(np.arange(n-1)[:,None]*60+np.arange(59)).ravel(); mesh('mem',g_,np.stack([kk,kk+1,kk+61,kk+60],-1),M['mem'])
    if tie:
        m,n,l,b=mat('tie'); tc=n.new('ShaderNodeAttribute'); tc.attribute_name='col'; l.new(tc.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.38; b.inputs['Sheen Weight'].default_value=.5
        zt,zb=tie; zz=np.linspace(zt,zb,60); w=np.interp(zz,[zb,zb+.17*(zt-zb),zt-.1,zt],[.012,.20*(zt-zb)/1.16,.085,.075])
        N_=np.argmax(C[:,2]>zt+.6) or 150; cx=np.interp(zz,C[:N_,2],C[:N_,0])
        def fy(x,zv): ys=np.linspace(-1.5,2.5,160); q=np.stack([np.full(160,x),ys,np.full(160,zv)],-1); d=np.minimum((kt.query(q)[0]-RN[kt.query(q)[1]]*1.12),9); k=np.argmax(d<0); return ys[k] if d[k]<0 else np.nan
        fv=np.array([fy(a,b_) for a,b_ in zip(cx,zz)]); ok=~np.isnan(fv); fv=np.interp(np.arange(60),np.arange(60)[ok],fv[ok]); fv=np.minimum(gaussian_filter(fv,5,mode='nearest'),fv)-.09; a=np.linspace(-1,1,13); cx2=cx-(cx-cx[0])*.6; p=np.stack([cx2[:,None]+w[:,None]*a,fv[:,None]-.045*(1-a**2)[None]+.03*a**2,zz[:,None]+0*a],-1)
        st=((p[...,2]*1.0+p[...,0]*.8)*3.4%1)<.22; col=np.where(st[...,None],V(.55,.60,.70),V(.012,.055,.34)); kk=(np.arange(59)[:,None]*13+np.arange(12)).ravel(); o=mesh('tie',p.reshape(-1,3),np.stack([kk,kk+1,kk+14,kk+13],-1),m,col.reshape(-1,3)); y_=o.modifiers.new('s','SOLIDIFY'); y_.thickness=.05
        kn=p[0,6]; v,fa=tube([kn+V(0,-.03,.24),kn+V(0,-.05,.10),kn+V(0,-.03,-.06)],lambda t:.145-.05*t,20,24); mesh('knot',v,fa,m,np.tile(V(.012,.055,.34),(len(v),1)))
        # 목띠: 비늘 바로 위에 꼭 맞는 납작한 띠
        ii=np.argmin(np.abs(C[:N_,2]-zt-.13)); X=np.cross(TN[ii],FN[ii]); an=np.linspace(0,2*np.pi,97); rs=np.linspace(.3,2.6,240); rr_=[]
        for t in an:
            dr_=np.cos(t)*FN[ii]+np.sin(t)*X; d=body(C[ii]+rs[:,None]*dr_); k=np.argmax(d>0); rr_.append(max(rs[k]+.055,RN[ii]*1.13*(math.cos(t)>.70)))
        rr_=gaussian_filter(np.array(rr_),2.5,mode='wrap'); st_=[C[ii]+(np.cos(t)*FN[ii]+np.sin(t)*X)*(r_+e_)+TN[ii]*h_ for h_,e_ in((-.085,.0),(-.05,.025),(.05,.025),(.085,.0)) for t,r_ in zip(an,rr_)]; kk=(np.arange(3)[:,None]*97+np.arange(96)).ravel(); o=mesh('col',np.array(st_),np.stack([kk,kk+1,kk+98,kk+97],-1),m,np.tile(V(.012,.055,.34),(97*4,1))); y_=o.modifiers.new('s','SOLIDIFY'); y_.thickness=.05
    return W
def make_stone(old=False):
    NX,NZ=760,860; TW,TH=1.62,3.22; im=Image.new('L',(NX*2,NZ*2),0); dr=ImageDraw.Draw(im)
    def fit(t,mw,mh):
        z_=mh
        while ImageFont.truetype('mj.ttf',z_).getlength(t)>mw: z_-=4
        return ImageFont.truetype('mj.ttf',z_)
    for q_ in(0,): dr.rounded_rectangle((90,300,NX*2-90,NZ*2-120),10,outline=70,width=12)
    tm=np.array(im.resize((NX,NZ),Image.LANCZOS),float)[::-1]/255; dep=gaussian_filter(np.clip(tm,0,1),1.0)
    xs=np.linspace(-1,1,NX); zs=np.linspace(0,1,NZ); Xg,Zg=np.meshgrid(xs,zs); pp=np.stack([Xg*TW,np.zeros_like(Xg),Zg*TH],-1).reshape(-1,3)
    def fbm(p,f,o=5): return sum(nz(p+k*3.1,f*2**k,k%3)*.5**k for k in range(o))
    wob=(1-.07*Zg)*(1+.026*fbm(np.stack([np.sign(Xg)*5,Xg*0,Zg*TH],-1).reshape(-1,3),1.6).reshape(Xg.shape)); topz=1+.045*fbm(np.stack([Xg*TW,Xg*0+9,Xg*0],-1).reshape(-1,3),1.5).reshape(Xg.shape)
    ed=np.minimum((1-np.abs(Xg))*TW,np.minimum((1-Zg)*TH,9)); chip=np.clip(1-(ed+.085*fbm(pp,2.).reshape(Xg.shape))/.15,0,1)**1.3*.26
    rough=(.060*np.abs(fbm(pp,1.1,8))+.012*fbm(pp,5.,5)).reshape(Xg.shape); cr=vein(pp+V(3,0,1),1.15,.030).reshape(Xg.shape); cr=np.where(np.abs(Xg)<2,cr,0) if not old else np.maximum(vein(pp+V(1,0,4),1.5,.042).reshape(Xg.shape),vein(pp+V(5,2,1),3.1,.055).reshape(Xg.shape)*.8)
    Y=-1.30-(rough-.085*dep-chip-(.05 if not old else .13)*cr); front_=np.stack([Xg*TW*wob,Y,Zg*TH*topz-.05],-1); glow=np.clip(gaussian_filter(np.where(tm>.75,1,0).astype(float),.8)*(.74+.20*fbm(pp,4.).reshape(Xg.shape)),0,1); glow=cr*(0 if not old else .75)
    ring=np.r_[np.arange(NX),np.arange(1,NZ)*NX+NX-1,(NZ-1)*NX+np.arange(NX-1)[::-1],np.arange(1,NZ-1)[::-1]*NX]; vv=front_.reshape(-1,3); layers=[vv]; sd=vv[ring]
    for t in np.linspace(.05,.62,12): q=sd.copy(); q[:,1]=-1.24+t+.0*q[:,1]; q[:,[0,2]]*=1+.010*fbm(q,2.2,4)[:,None]; layers.append(q)
    fr=[]; kk=(np.arange(NZ-1)[:,None]*NX+np.arange(NX-1)).ravel(); fr.append(np.stack([kk,kk+1,kk+NX+1,kk+NX],-1)); prev=ring; base=len(vv); m_=len(ring)
    for j in range(12): cur=base+j*m_+np.arange(m_); fr.append(np.stack([np.roll(prev,-1),prev,cur,np.roll(cur,-1)],-1)); prev=cur
    m,n,l,b=mat('stone'); x=node_noise(n,l,2.6,12,.72); t=n.new('ShaderNodeValToRGB'); e=t.color_ramp.elements; e[0].position=.32; e[1].position=.72; e[0].color=(.03,.03,.036,1); e[1].color=(.34,.33,.32,1); l.new(x.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.78; bump(n,l,b,node_noise(n,l,14,12,.78).outputs[0],1.,.09); a=n.new('ShaderNodeAttribute'); a.attribute_name='glow'; c=n.new('ShaderNodeValToRGB'); e=c.color_ramp.elements; e[0].color=(0,0,0,1); e[1].color=(1,.36,.03,1); k=e.new(.5); k.color=(1,.085,.002,1); l.new(a.outputs['Fac'],c.inputs[0]); l.new(c.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.9
    o=mesh('stone',np.vstack(layers),np.vstack(fr),m); add_attr(o,'glow',np.r_[glow.ravel(),np.zeros(12*m_)])
    return o
def make_ground(air=True):
    global rng
    rng=np.random.default_rng(3)
    def fbm(p,f,o=5): return sum(nz(p+k*3.1,f*2**k,k%3)*.5**k for k in range(o))
    mr_,n_,l_,b_=mat('rock'); b_.inputs['Base Color'].default_value=(.011,.010,.012,1); b_.inputs['Roughness'].default_value=.7
    gx,gy=np.meshgrid(np.linspace(-9,9,420),np.linspace(-9,16,420)); gp=np.stack([gx,gy,gx*0],-1).reshape(-1,3); rr=np.hypot(gp[:,0],gp[:,1]+1.); hz=.07*fbm(gp,.45,8)+.10*np.abs(fbm(gp,1.6,8))+.07*np.exp(-((rr-2.1)/.55)**2)-.10; gp[:,2]=hz; kk=(np.arange(419)[:,None]*420+np.arange(419)).ravel(); o=mesh('ground',gp,np.stack([kk,kk+1,kk+421,kk+420],-1),MG['ground']); add_attr(o,'glow',np.clip(vein(gp,.9,.075)*np.clip(1.35-rr/7,0,1),0,1)*1.)
    rk=[]
    for q in range(300):
        a_=rng.uniform(0,6.283); far=q>235; R_=rng.uniform(1.6,4.6); c=V(math.cos(a_)*R_*1.05,-1.2+math.sin(a_)*R_*.8,.1) if not far else V(rng.uniform(-3,3),rng.uniform(-2.8,1.5),rng.uniform(.6,7.)); 
        if far and abs(c[0])<1.8 and c[2]<6.2: c[0]=np.sign(c[0]+1e-6)*rng.uniform(1.85,2.9)
        sz=rng.uniform(.03,1)**2.2*(.42 if not far else .16)+.03*(1.); pts=rng.normal(size=(34,3)); pts=nrm(pts)*rng.uniform(.75,1.05,(34,1))*V(1.2,.9,.8)*sz; import scipy.spatial as sp_; h=sp_.ConvexHull(pts); fa=h.simplices.copy(); cen=pts.mean(0)
        for ii_,t in enumerate(fa):
            if np.cross(pts[t[1]]-pts[t[0]],pts[t[2]]-pts[t[0]])@(pts[t[0]]-cen)<0: fa[ii_]=t[::-1]
        (None if far and not air else rk.append((pts+c,fa)))
    v,fa=join(rk); o=mesh('rocks',v,fa,mr_,smooth=False); add_attr(o,'glow',np.zeros(len(v)))
def make_sky(bolt=False):
    def fbm(p,f,o=5): return sum(nz(p+k*3.1,f*2**k,k%3)*.5**k for k in range(o))
    BW,BH=700,1200; bx,bz=np.meshgrid(np.linspace(-1,1,BW),np.linspace(0,1,BH)); q=np.stack([bx*6,bx*0+2,bz*10],-1).reshape(-1,3); w1=np.stack([fbm(q,.35,4),q[:,0]*0,fbm(q+9,.35,4)],-1); c1=fbm(q+w1*.8,.55,8).reshape(bx.shape); cl=1/(1+np.exp(-c1*2.2)); 
    hor=np.exp(-((bz-.10)/.24)**2); sky=np.stack([.030+.05*cl,.034+.055*cl,.052+.075*cl],-1)*(.10+.75*cl[...,None]**1.6); sky+=hor[...,None]*V(1.,.13,.012)*(.03+1.15*cl[...,None]**3.)*.62
    if bolt:
        cxk=.06+.13*fbm(np.stack([bz*0+1,bz*0,bz*10],-1).reshape(-1,3),.9,7).reshape(bx.shape)*.5; dk=np.abs(bx-cxk); wd=.004+.011*np.clip((bz-.55)/.45,0,1); on=np.clip((bz-.42)/.12,0,1); sky+=(np.clip(1-dk/wd,0,1)**.7*on)[...,None]*V(1,.42,.10)*5; sky+=(np.exp(-(dk/.22)**1.1)*on*(.25+1.3*cl**2))[...,None]*V(1,.13,.012)*.55
    r3=np.random.default_rng(5); sky[:int(.265*BH)]=V(.012,.006,.006); px=np.linspace(-1,1,BW); pz=np.linspace(0,1,BH)
    for lay,(dim,hmax) in enumerate(((.30,.150),(.10,.105))):
        x0=-1.
        while x0<1.:
            w_=r3.uniform(.05,.15); tp=.205+r3.uniform(.25,1)**1.5*hmax+.02; i0,i1=np.searchsorted(px,[x0,x0+w_]); j1=np.searchsorted(pz,tp); sky[:j1,i0:i1]=sky[:j1,i0:i1]*dim*.55+V(.010,.006,.007)
            for jj in range(j1-7,int(.19*BH),-7):
                for ii_ in range(i0+3,i1-4,5):
                    if r3.random()<(.10 if lay==0 else .20): sky[jj:jj+3,ii_:ii_+2]=V(1,.55,.20)*r3.uniform(.25,1.1)
            x0+=w_+r3.uniform(-.004,.03)
    for k0,(b0,sl) in enumerate(() if not bolt else ((.93,.55),(.84,-.62),(.76,.40),(.88,-.95))):
        bb=cxk+(b0-bz)*sl*1.6+.05*fbm(np.stack([bz*0+k0*5,bz*0,bz*10],-1).reshape(-1,3),1.3,6).reshape(bx.shape); onb=(np.clip((b0-bz)/.01,0,1)*np.clip((bz-b0+.20)/.16,0,1)); sky+=(np.clip(1-np.abs(bx-bb)/.0055,0,1)**.7*onb)[...,None]*V(1,.35,.08)*3.; sky+=(np.exp(-np.abs(bx-bb)/.05)*onb)[...,None]*V(1,.13,.012)*.35
    im=bpy.data.images.new('sky',BW,BH,float_buffer=True); im.colorspace_settings.name='Linear Rec.709' if 'Linear Rec.709' in [i.identifier for i in im.colorspace_settings.bl_rna.properties['name'].enum_items] else im.colorspace_settings.name; im.pixels.foreach_set(np.concatenate([sky,np.ones(sky.shape[:2]+(1,))],-1).astype('f').ravel()); im.update()
    m=bpy.data.materials.new('sky'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; ti=n.new('ShaderNodeTexImage'); ti.image=im; e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=.9; l.new(ti.outputs[0],e.inputs[0]); l.new(e.outputs[0],n['Material Output'].inputs[0])
    me=bpy.data.meshes.new('sky'); me.from_pydata([(-7.5,16,-3),(7.5,16,-3),(7.5,16,22),(-7.5,16,22)],[],[(0,1,2,3)]); uvl=me.uv_layers.new(); uvl.data.foreach_set('uv',[0,0,1,0,1,1,0,1]); me.materials.append(m); o=bpy.data.objects.new('sky',me); bpy.context.collection.objects.link(o)
MG={}
def lights():
    area((-5.0,-5.0,7.0),(0,-.6,3.2),1.8,980,(.66,.78,1)); area((0,7.5,7.6),(.2,0,5),3.2,2300,(1,.26,.05)); area((4.6,2.2,4.5),(.3,.3,5),2.2,1000,(1,.20,.03)); area((-4.8,2.6,5.5),(0,.3,5),2.2,800,(1,.22,.04)); area((0,-3.6,.2),(0,-1,2.4),1.6,16,(1,.32,.08))
def proj(p):
    from bpy_extras.object_utils import world_to_camera_view as w; from mathutils import Vector
    s=bpy.context.scene; bpy.context.view_layer.update(); q=w(s,s.camera,Vector(tuple(p))); return round(q.x*100,1),round((1-q.y)*100,1)
