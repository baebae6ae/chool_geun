"""흑룡 + 비석. 카메라는 -Y 쪽에서 +Y를 본다. 머리는 자기 좌표(+X 앞, +Z 위)에서 조각해 월드로 옮긴다"""
import sys,time,math; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import bpy, numpy as np
from dragon import V,nrm,smin,smax,ell,cap,mat,mesh,node_noise,bump,spline,frames,tube,join,poisson,reset,camera,area
from scipy.ndimage import map_coordinates,gaussian_filter
from skimage.measure import marching_cubes
rng=np.random.default_rng(11)
# ---------- 노이즈장(균열)
NG=np.array([gaussian_filter(rng.normal(size=(48,48,48)),1.15,mode='wrap') for _ in range(3)]); NG/=NG.std(axis=(1,2,3),keepdims=True)
def nz(p,f,i=0): return map_coordinates(NG[i],((p*f)%48).T,order=1,mode='grid-wrap')
def vein(p,f=5.,w=.13): 
    q=p+np.stack([nz(p,f*2.3,1),nz(p,f*2.3,2),nz(p+7,f*2.3,1)],-1)*.05
    a=np.abs(nz(q,f,0)); m=np.clip(nz(p,f*.35,2)*.9+.62,0,1); return np.clip(1-a/w,0,1)*m
# ---------- 비늘: 뾰족한 방패, 가운데 능선
def tpl(nu=7,nv=8):
    u=np.linspace(-1,1,nu); t=np.linspace(0,1,nv); U,T=np.meshgrid(u,t); w=.60*np.where(T<.42,.80+.2*T/.42,np.clip(1-(T-.42)/.58,0,1)**.72); w[-1]=.012
    x=U*w; y=T*1.45-.42; z=.20*(1-np.abs(U)**1.3)*(1-.25*T)+.07*T; v=np.stack([x,y,z],-1).reshape(-1,3); i=(np.arange(nv-1)[:,None]*nu+np.arange(nu-1)).ravel(); f=np.stack([i,i+1,i+nu+1,i+nu],-1)
    r=np.r_[np.arange(nv)*nu,(nv-1)*nu+np.arange(1,nu),(np.arange(nv-1)[::-1])*nu+nu-1]; low=v[r]-V(0,.03,.13); b=len(v); k=np.arange(len(r)-1); f2=np.stack([r[k+1],r[k],b+k,b+k+1],-1)
    e=np.r_[(T**2*.7+np.abs(U)**5*.6+np.exp(-(U*5)**2)*.4).ravel(),np.zeros(len(r))]; return np.vstack([v,low]),np.vstack([f,f2]),np.clip(e,0,1)
TV,TF,TE=tpl()
def scales(P,N,D,S,m,tilt=.2,name='sc',base=(.013,.012,.014),edge=(.17,.155,.155)):
    D=nrm(D-N*(D*N).sum(1)[:,None]); X=np.cross(D,N); t=np.clip(tilt+rng.normal(0,.07,len(P)),.04,.6)[:,None]; D2=D*np.cos(t)+N*np.sin(t); N2=N*np.cos(t)-D*np.sin(t); s=(S*rng.uniform(.85,1.2,len(P)))[:,None,None]
    v=(P[:,None]+s*(TV[None,:,0:1]*X[:,None]+TV[None,:,1:2]*D2[:,None]+TV[None,:,2:3]*N2[:,None])).reshape(-1,3); f=(TF[None]+np.arange(len(P))[:,None,None]*len(TV)).reshape(-1,4)
    b=np.exp(rng.normal(0,.35,(len(P),1,1))); k=TE[None,:,None]; col=(np.array(base)*b*(1-k)+np.array(edge)*k*b**.6).reshape(-1,3); return mesh(name,v,f,m,col)
# ---------- 재질
def materials():
    M={}
    m,n,l,b=mat('scale'); a=n.new('ShaderNodeAttribute'); a.attribute_name='col'; g=node_noise(n,l,7,9,.72); r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.7; r.inputs[3].default_value=.35; r.inputs[4].default_value=1.7; l.new(g.outputs[0],r.inputs[0]); q=n.new('ShaderNodeVectorMath'); q.operation='SCALE'; l.new(a.outputs['Color'],q.inputs[0]); l.new(r.outputs[0],q.inputs['Scale']); l.new(q.outputs[0],b.inputs['Base Color'])
    r2=n.new('ShaderNodeMapRange'); r2.inputs[1].default_value=.3; r2.inputs[2].default_value=.7; r2.inputs[3].default_value=.26; r2.inputs[4].default_value=.62; l.new(node_noise(n,l,13,6).outputs[0],r2.inputs[0]); l.new(r2.outputs[0],b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.6; bump(n,l,b,node_noise(n,l,30,10,.75).outputs[0],.6,.03); M['scale']=m
    m,n,l,b=mat('skin'); b.inputs['Base Color'].default_value=(.014,.011,.011,1); b.inputs['Roughness'].default_value=.55; a=n.new('ShaderNodeAttribute'); a.attribute_name='glow'; c=n.new('ShaderNodeValToRGB'); e=c.color_ramp.elements; e[0].position=0; e[0].color=(0,0,0,1); e[1].position=1; e[1].color=(1,.36,.03,1); k=e.new(.35); k.color=(.6,.025,.001,1); k=e.new(.7); k.color=(1,.10,.003,1); l.new(a.outputs['Fac'],c.inputs[0]); l.new(c.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=7; bump(n,l,b,node_noise(n,l,26,9,.75).outputs[0],.7,.03); M['skin']=m
    m,n,l,b=mat('horn'); x=node_noise(n,l,4,9,.7); t=n.new('ShaderNodeValToRGB'); t.color_ramp.elements[0].position=.35; t.color_ramp.elements[1].position=.75; t.color_ramp.elements[0].color=(.012,.010,.010,1); t.color_ramp.elements[1].color=(.13,.11,.10,1); l.new(x.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.34; bump(n,l,b,node_noise(n,l,17,10,.78).outputs[0],.8,.04); M['horn']=m
    m,n,l,b=mat('tooth'); b.inputs['Base Color'].default_value=(.62,.50,.36,1); b.inputs['Roughness'].default_value=.25; bump(n,l,b,node_noise(n,l,25).outputs[0],.3,.01); M['tooth']=m
    m,n,l,b=mat('mem'); b.inputs['Base Color'].default_value=(.05,.018,.014,1); b.inputs['Roughness'].default_value=.6; tr=n.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value=(.30,.026,.006,1); x=node_noise(n,l,2.2,10,.7); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.35; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=.15; mr.inputs[4].default_value=.7; l.new(x.outputs[0],mr.inputs[0]); mx=n.new('ShaderNodeMixShader'); l.new(mr.outputs[0],mx.inputs[0]); l.new(b.outputs[0],mx.inputs[1]); l.new(tr.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0]); bump(n,l,b,node_noise(n,l,8,10,.7).outputs[0],.8,.05); M['mem']=m
    m,n,l,b=mat('eye'); tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],s.inputs[0]); 
    def ma(o,p,q=0.):
        x=n.new('ShaderNodeMath'); x.operation=o
        for i,w in enumerate((p,q)): (l.new(w,x.inputs[i]) if hasattr(w,'links') else setattr(x.inputs[i],'default_value',w))
        return x.outputs[0]
    # 눈은 자기 좌표 -Y가 정면: 세로 동공
    sl=ma('ADD',ma('MULTIPLY',ma('ABSOLUTE',s.outputs[0]),5.5),ma('MULTIPLY',ma('ABSOLUTE',s.outputs[2]),1.1)); rr=ma('SQRT',ma('ADD',ma('MULTIPLY',s.outputs[0],s.outputs[0]),ma('MULTIPLY',s.outputs[2],s.outputs[2])))
    c=n.new('ShaderNodeValToRGB'); e=c.color_ramp.elements; e[0].position=.12; e[0].color=(1,.50,.05,1); e[1].position=.78; e[1].color=(.35,.012,.0,1); k_=e.new(.42); k_.color=(1,.17,.004,1); l.new(rr,c.inputs[0]); st=ma('MULTIPLY',ma('GREATER_THAN',sl,.62),3.4); l.new(c.outputs[0],b.inputs['Emission Color']); l.new(st,b.inputs['Emission Strength']); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=.08; M['eye']=m
    return M
# ---------- SDF → 메시·표면 샘플
class Surf:
    def __init__(s,f,lo,hi,h):
        s.lo,s.h=np.array(lo,float),h; ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); s.D=np.concatenate([f(g.reshape(-1,3)).reshape(g.shape[:-1]) for g in np.array_split(G,12)]).astype('f'); s.g=np.gradient(s.D,h); v,fa,_,_=marching_cubes(s.D,0,spacing=(h,)*3); s.v=v+s.lo; s.f=fa[:,::-1]
        t=s.v[s.f]; a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1); s.t=t; s.p=a/a.sum(); s.area=a.sum()/2
    def n(s,p): c=((p-s.lo)/s.h).T; return nrm(np.stack([map_coordinates(g,c,order=1,mode='nearest') for g in s.g],-1))
    def sample(s,n): i=rng.choice(len(s.t),n,p=s.p); a,b=np.sqrt(rng.random(n)),rng.random(n); t=s.t[i]; return (1-a)[:,None]*t[:,0]+(a*(1-b))[:,None]*t[:,1]+(a*b)[:,None]*t[:,2]
def add_attr(o,name,val): a=o.data.attributes.new(name,'FLOAT','POINT'); a.data.foreach_set('value',val.astype('f'))
# ---------- 머리
JAW=V(-.42,0,-.20)
def jaw_inv(p,o): q=p-JAW; c,s=math.cos(o),math.sin(o); return np.stack([q[...,0]*c-q[...,2]*s,q[...,1],q[...,0]*s+q[...,2]*c],-1)+JAW
def jaw_fwd(p,o): return jaw_inv(p,-o)
def head_sdf(p,o):
    q=p*V(1,1,1); q=np.stack([p[:,0],np.abs(p[:,1]),p[:,2]],-1)
    d=ell(q,V(-.38,0,.10),V(.50,.36,.33))
    # 주둥이: 위는 능선이 서고 옆은 깎인 쐐기
    x=np.clip((p[:,0]+.1)/1.45,0,1); w=.31*(1-x)+.155*x+.03*np.sin(x*6.); hh=.27*(1-x)+.115*x; zc=.06-.10*x; e=(np.abs(q[:,1]/w)**1.55+np.abs((p[:,2]-zc)/hh)**2.1)**(1/1.8); sn=(e-1)*np.minimum(w,hh)*.8; sn=smax(sn,(p[:,0]-1.36)*.72+np.maximum(p[:,2]+.06,0)*.95+np.abs(p[:,1])*.45,.05); sn=smax(sn,-p[:,0]-.35,.1); sn=smax(sn,-(p[:,2]+.135+.03*np.sin(p[:,0]*7)),.03); d=smin(d,sn,.10)
    d=smin(d,cap(q,V(-.30,0,.40),V(1.02,0,.155),.075,.05),.06)             # 콧등 능선
    d=smin(d,cap(q,V(.80,.10,.13),V(1.17,.085,.075),.035,.05),.035)                 # 콧방울
    d=smin(d,ell(q,V(1.29,0,-.12),V(.10,.05,.15)),.06)                       # 부리 끝
    d=smin(d,cap(q,V(.56,.20,.205),V(-.42,.42,.43),.060,.10),.04)       # 성난 눈썹 뼈
    d=smin(d,cap(q,V(.62,.20,.0),V(-.30,.37,-.02),.05,.085),.06)            # 광대
    d=smin(d,ell(q,V(-.42,.27,-.17),V(.30,.13,.27)),.09)                      # 턱 근육
    d=smax(d,-ell(q,V(.20,.335,.105),V(.155,.13,.052)),.035)                  # 눈구멍
    d=smax(d,-ell(q,V(1.12,.128,.095),V(.06,.035,.024)),.02)                  # 콧구멍
    d=smax(d,-(ell(q,V(.42,0,-.20),V(.86,.155,.10))),.03)                      # 입천장
    j=jaw_inv(p,o); k=np.stack([j[:,0],np.abs(j[:,1]),j[:,2]],-1)
    b=cap(k,V(-.45,.25,-.20),V(1.10,.075,-.27),.135,.075); b=smin(b,ell(k,V(1.13,0,-.27),V(.13,.10,.085)),.06); b=smin(b,ell(k,V(.40,0,-.36),V(.78,.17,.09)),.06); b=smin(b,cap(k,V(1.10,0,-.32),V(1.02,0,-.50),.06,.03),.05); b=smax(b,-ell(k,V(.45,0,-.20),V(.72,.12,.13)),.03)
    return smin(d,b,.035)
def spike(P,r,n=26,k=9,flat=.55,pw=.8):
    v,f=tube(P,lambda u:r*np.power(np.clip(1-u,0,1),pw)*(1+.09*(np.abs(np.sin(u*34))-.5)*(1-u))+.0015,n,k); return v,f
EYE_TGT=[None]
def head(M,R,T,sc,o=.42):
    W=lambda p:(p*sc)@R.T+T; Wn=lambda n:n@R.T
    s=Surf(lambda p:head_sdf(p,o),(-1.05,-.62,-1.15),(1.55,.62,.75),.0135)
    gl=vein(s.v,5.2,.17)*.8; ins=(ell(s.v,V(.35,0,-.32),V(.95,.17,.32))<0); gl=np.where(ins,np.clip(.50-(s.v[:,0]+.35)*.42,.0,1),gl); ob=mesh('head',W(s.v),s.f,M['skin']); add_attr(ob,'glow',gl)
    P=s.sample(150000); x,y,z=P[:,0],np.abs(P[:,1]),P[:,2]; q=np.stack([x,y,z],-1); jz=jaw_inv(P,o)
    ok=(ell(q,V(.20,.335,.105),V(.150,.14,.050))>0)&(ell(q,V(1.12,.13,.095),V(.065,.045,.028))>0)&~(ell(P,V(.38,0,-.30),V(.95,.15,.26+.1*o))<0)&(vein(P,5.2,.17)<.30); P=P[ok]; x=x[ok]
    rad=np.clip(.052-.022*(x+.2),.020,.058); P,rad,_=poisson(P,rad); N=s.n(P); D=np.tile(V(-1,0,.12),(len(P),1))+np.c_[np.zeros(len(P)),np.sign(P[:,1])*.25,np.zeros(len(P))]
    scales(W(P),Wn(N),Wn(D),rad*1.28*sc,M['scale'],.24)
    # 뿔·가시
    H=[]; A=lambda pts,r,**k: H.append(spike([W(V(*p)) for p in pts],r*sc,**k))
    for g in(-1,1):
        A([(-.42,g*.27,.36),(-.85,g*.40,.60),(-1.40,g*.52,.74),(-2.05,g*.50,1.02)],.135,n=60,k=12); A([(-.55,g*.33,.18),(-.98,g*.55,.30),(-1.45,g*.72,.34),(-1.85,g*.72,.52)],.105,n=50,k=12)
        A([(-.60,g*.34,-.02),(-.95,g*.58,.0),(-1.35,g*.74,-.05)],.080); A([(-.60,g*.33,-.20),(-.90,g*.52,-.28),(-1.18,g*.62,-.40)],.065)
        for i,t in enumerate(np.linspace(0,1,7)): A([(.42-.80*t,g*(.19+.20*t),.27+.15*t),(.25-.86*t,g*(.23+.24*t),.36+.19*t),(.02-.92*t,g*(.26+.27*t),.43+.24*t)],.034+.030*t)
        for i,t in enumerate(np.linspace(0,1,6)): A([(.42-.72*t,g*(.23+.13*t),-.01-.02*t),(.26-.80*t,g*(.30+.18*t),-.02-.03*t),(.06-.86*t,g*(.34+.22*t),.0-.04*t)],.026+.026*t)
        for i,t in enumerate(np.linspace(0,1,8)): p=[jaw_fwd(V(a,g*b,c),o) for a,b,c in((.95-1.25*t,.10+.18*t,-.33+.03*t),(.80-1.32*t,.15+.25*t,-.42),(.60-1.4*t,.17+.30*t,-.50+.02*t))]; A(p,.026+.030*t)
    for i,t in enumerate(np.linspace(0,1,9)): A([(.72-1.3*t,0,.20+.20*t),(.60-1.4*t,0,.31+.26*t),(.38-1.52*t,0,.38+.34*t)],.024+.045*t)
    for a,b in((1.08,.0),(.92,.05),(.92,-.05)): A([jaw_fwd(V(a,b,-.37),o),jaw_fwd(V(a-.06,b,-.50),o),jaw_fwd(V(a-.18,b*1.2,-.62),o)],.032)
    v,f=join(H); mesh('horns',v,f,M['horn'])
    # 이빨
    TT=[]
    for g in(-1,1):
        for i,t in enumerate(np.linspace(0,1,13)):
            xx=1.24-1.08*t; w=.075+.125*t; L=(.20 if i in(1,2) else .12)*(1-.45*t)*rng.uniform(.8,1.15); TT.append(spike([W(V(xx,g*w,-.12)),W(V(xx-.01,g*(w+.012),-.12-L*.55)),W(V(xx-.05,g*w,-.12-L))],.028*sc*(1-.35*t),n=14,k=9,pw=.65))
            xx=1.12-1.02*t; w=.06+.115*t; L=(.21 if i in(0,1) else .105)*(1-.4*t)*rng.uniform(.8,1.15); TT.append(spike([W(jaw_fwd(V(xx,g*w,-.23),o)),W(jaw_fwd(V(xx,g*(w+.012),-.23+L*.55),o)),W(jaw_fwd(V(xx-.05,g*w,-.23+L),o))],.026*sc*(1-.35*t),n=14,k=9,pw=.65))
    v,f=join(TT); mesh('teeth',v,f,M['tooth'])
    for g in(-1,1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=1); e=bpy.context.object; bpy.ops.object.shade_smooth(); e.data.materials.append(M['eye']); c=W(V(.205,g*.236,.108)); fw=nrm(Wn(V(.42,g*1.,.05))); fw=fw if EYE_TGT[0] is None else nrm(nrm(EYE_TGT[0]-c)*.75+fw*.35); up=nrm(Wn(V(-.18,0,1))); r=nrm(np.cross(-fw,up)); up=np.cross(r,-fw)
        import mathutils; Mx=np.eye(4); Mx[:3,0]=r*.100*sc; Mx[:3,1]=-fw*.100*sc; Mx[:3,2]=up*.100*sc; Mx[:3,3]=c; e.matrix_world=mathutils.Matrix(Mx.tolist())
    return W
