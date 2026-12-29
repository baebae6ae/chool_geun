"""사실적인 복슬 드래곤 3D 모델 (얼굴은 -Y를 본다, 바닥 z=0)"""
import bpy, numpy as np, math
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
rng=np.random.default_rng(7)
V=lambda *a: np.array(a,float)
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(p,c,r): q=(p-c)/r; k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/r,axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,ra,rb):
    ba=b-a; h=np.clip(((p-a)@ba)/(ba@ba),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
EYE=V(.44,-.79,1.37); ER=.225
MOUTH=(V(0,-1.0,.86),V(.27,.52,.2))
SPEC={
 'hamster':dict(fur=[(.92,.56,.24),(.80,.40,.13)],pale=(.97,.92,.84),scale=(.20,.034,.016),edge=(.66,.25,.08),mem=(.42,.05,.03),iris=((1,.62,.06),(.75,.1,.01)),ear='round'),
 'cat':dict(fur=[(.86,.76,.62),(.70,.56,.42)],pale=(.93,.88,.80),scale=(.040,.022,.075),edge=(.26,.19,.36),mem=(.16,.05,.34),iris=((.35,.8,1),(.02,.16,.7)),ear='tri'),
 'rabbit':dict(fur=[(.90,.84,.76),(.80,.70,.60)],pale=(.95,.92,.88),scale=(.24,.055,.075),edge=(.72,.42,.40),mem=(.55,.07,.16),iris=((1,.35,.35),(.6,.01,.05)),ear='long'),
 'bird':dict(fur=[(.93,.93,.94),(.80,.81,.84)],pale=(.96,.96,.97),scale=(.028,.050,.090),edge=(.30,.40,.50),mem=(.05,.12,.32),iris=((1,.62,.06),(.75,.2,.01)),ear=None),
 'lop':dict(fur=[(.76,.55,.36),(.60,.39,.23)],pale=(.94,.87,.78),scale=(.030,.062,.026),edge=(.34,.38,.16),mem=(.06,.22,.08),iris=((.85,1,.2),(.15,.42,.02)),ear='lop'),
}
def sdf(p,sp,roar):
    m=p*V(-1,1,1); x=np.abs(p[...,0]); q=np.stack([x,p[...,1],p[...,2]],-1)
    d=ell(p,V(0,0,1.18),V(1.0,.95,1.12)); d=smin(d,ell(p,V(0,-.05,.62),V(1.02,.95,.62)),.2)
    d=smin(d,ell(q,V(.44,-.70,.98),V(.38,.34,.32)),.16)              # 볼
    d=smin(d,ell(q,V(.13,-1.02,1.09),V(.19,.22,.155)),.10)             # 윗입술 두 덩이
    d=smin(d,ell(p,V(0,-1.0,1.20),V(.17,.22,.13)),.1)                   # 콧등
    d=smin(d,ell(p,V(0,-.93,.66-.03*roar),V(.27,.26,.11)),.08)           # 아래턱
    d=smin(d,cap(q,V(.13,-1.0,1.44),V(.68,-.70,1.70),.075,.06),.09)      # 눈썹 뼈
    d=smin(d,cap(q,V(.86,-.25,1.0),V(.86,-.80,.62),.21,.155),.1); d=smin(d,ell(q,V(.80,-.98,.56),V(.165,.17,.13)),.06)
    d=smin(d,ell(q,V(.50,-.72,.17),V(.30,.42,.19)),.08)
    for i in(-1,0,1): d=smin(d,ell(q,V(.50+i*.17,-1.08,.12),V(.095,.17,.11)),.05); d=smin(d,ell(q,V(.80+i*.095,-1.11,.52),V(.055,.10,.06)),.03)
    e=SPEC[sp]['ear']
    if e=='round': d=smin(d,smax(ell(q,V(.72,-.02,2.13),V(.34,.13,.33)),-ell(q,V(.73,-.17,2.13),V(.25,.13,.24)),.04),.05)
    if e=='tri':
        t=np.clip((q[...,2]-1.85)/.85,0,1); d=smin(d,smax(ell(q,V(.66,.0,2.10),V(.33,.12,.55))+t*.10,-ell(q,V(.66,-.16,2.08),V(.22,.13,.40)),.04),.06)
    if e=='long': d=smin(d,smax(ell(q,V(.40,.10,2.75),V(.20,.12,.80)),-ell(q,V(.41,-.03,2.78),V(.125,.1,.62)),.04),.06)
    if e=='lop': d=smin(d,ell(q,V(1.10,-.10,1.35),V(.16,.30,.62)),.05)
    if roar>0 and sp=='bird': d=smax(d,-ell(p,V(0,-1.12,.97),V(.13,.42,.13)),.04)
    elif roar>0: d=smax(d,-ell(p,MOUTH[0],MOUTH[1]*V(1,1,.35+.65*roar)),.05)
    d=smax(d,-(np.linalg.norm(q-EYE,axis=-1)-ER*1.04),.03)
    return d
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; return m,n,m.node_tree.links,n['Principled BSDF']
def mesh(name,v,f,m=None,col=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(v.tolist() if hasattr(v,'tolist') else v,[],f.tolist() if hasattr(f,'tolist') else f); 
    if col is not None: a=me.attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f').ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.update(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def node_noise(n,l,scale,detail=6,rough=.6,coord='Object'):
    t=n.new('ShaderNodeTexCoord'); x=n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=detail; x.inputs['Roughness'].default_value=rough; l.new(t.outputs[coord],x.inputs['Vector']); return x
def bump(n,l,b,src,s,d=.02,prev=None):
    u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=s; u.inputs['Distance'].default_value=d; l.new(src,u.inputs['Height']); 
    if prev: l.new(prev.outputs[0],u.inputs['Normal'])
    l.new(u.outputs[0],b.inputs['Normal']); return u
def attr_col(n,l,b,name='col'): a=n.new('ShaderNodeAttribute'); a.attribute_name=name; l.new(a.outputs['Color'],b.inputs['Base Color']); return a
def spline(P,n):
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); u=np.linspace(0,len(P)-1,n); i=np.minimum(u.astype(int),len(P)-2); f=(u-i)[:,None]; a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f**2+(3*b-a-3*c+d)*f**3)
def frames(C):
    T=nrm(np.gradient(C,axis=0)); N=np.zeros_like(C); up=V(0,0,1) if abs(T[0,2])<.9 else V(0,1,0); n=nrm(np.cross(np.cross(T[0],up),T[0]))
    for i in range(len(C)): n=nrm(n-T[i]*(n@T[i])); N[i]=n
    return T,N,np.cross(T,N)
def tube(P,r,n=80,k=20,ridge=0,freq=0):
    C=spline(P,n); T,N,B=frames(C); u=np.linspace(0,1,n); R=r(u); 
    if ridge: R=R*(1+ridge*(np.abs(np.sin(u*freq*np.pi))**.6-.5)*(1-u*.6))
    a=np.linspace(0,2*np.pi,k,endpoint=False); v=(C[:,None]+R[:,None,None]*(np.cos(a)[None,:,None]*N[:,None]+np.sin(a)[None,:,None]*B[:,None])).reshape(-1,3)
    i=np.arange(n-1)[:,None]*k+np.arange(k); j=np.arange(n-1)[:,None]*k+(np.arange(k)+1)%k; return v,np.stack([i,j,j+k,i+k],-1).reshape(-1,4)
def join(parts):
    vs,fs,o=[],[],0
    for v,f in parts: vs.append(v); fs.append(f+o); o+=len(v)
    return np.vstack(vs),np.vstack(fs)
# 비늘 한 장: 볼록한 방패 모양 + 가운데 능선 + 두툼한 가장자리
def scale_tpl(nu=9,nv=8):
    u=np.linspace(-1,1,nu); t=np.linspace(0,1,nv); U,T=np.meshgrid(u,t); w=.56*np.sqrt(np.clip(1-np.clip((T-.38)/.62,0,1)**2.1,0,1))*(.82+.18*np.minimum(T/.38,1)); w[-1]=.03
    x=U*w; y=T*1.18-.32; z=.17*(1-U**2)**.8*(1-.35*T)+.05*np.exp(-(U*6)**2)*(1-T*.6)+.05*T; z[-1]*=.6
    v=np.stack([x,y,z],-1).reshape(-1,3); i=(np.arange(nv-1)[:,None]*nu+np.arange(nu-1)).ravel(); f=np.stack([i,i+1,i+nu+1,i+nu],-1)
    ring=np.r_[np.arange(nv)*nu,(nv-1)*nu+np.arange(1,nu),(np.arange(nv-1)[::-1])*nu+nu-1]; low=v[ring]-V(0,.02,.10); b=len(v); k=np.arange(len(ring)-1); f2=np.stack([ring[k+1],ring[k],b+k,b+k+1],-1)
    e=np.clip(np.r_[T.ravel()**2.5*.9+np.abs(U.ravel())**4*.35,np.ones(len(ring))*.1],0,1); return np.vstack([v,low]),np.vstack([f,f2]),e
TPL=scale_tpl()
def place_scales(P,N,D,S,sp,name='scales',tilt=.2,m=None,light=None):
    tv,tf,te=TPL; D=nrm(D-N*(D*N).sum(1)[:,None]); X=np.cross(D,N); t=np.clip(tilt+rng.normal(0,.05,len(P)),.05,.5)[:,None]; D2=D*np.cos(t)+N*np.sin(t); N2=N*np.cos(t)-D*np.sin(t); s=(S*rng.uniform(.92,1.1,len(P)))[:,None,None]
    v=(P[:,None]+s*(tv[None,:,0:1]*X[:,None]+tv[None,:,1:2]*D2[:,None]+tv[None,:,2:3]*N2[:,None])).reshape(-1,3); f=(tf[None]+np.arange(len(P))[:,None,None]*len(tv)).reshape(-1,4)
    c=np.array(SPEC[sp]['scale']); e=np.array(SPEC[sp]['edge']); b=np.exp(rng.normal(-.05,.38,(len(P),1,1))); mixk=te[None,:,None]*.55
    if light is not None: b=b*(1+light[:,None,None]*2.2)
    col=np.clip((c*b)*(1-mixk)+e*mixk*b**.5,0,1).reshape(-1,3); return mesh(name,v,f,m,col)
def poisson(P,rad):
    o=rng.permutation(len(P)); P=P[o]; rad=rad[o]; tree=cKDTree(P); alive=np.ones(len(P),bool); keep=[]
    nb=tree.query_ball_point(P,rad)
    for i in range(len(P)):
        if alive[i]: keep.append(i); alive[nb[i]]=False
    return P[keep],rad[keep],o[keep]
def hair(name,P,D,N,L,col,rad,m,seg=6,curl=.25,clump=None):
    n=len(P); t=np.linspace(0,1,seg)[None,:,None]; D=nrm(D); bend=nrm(D-N*(D*N).sum(1)[:,None]*.8)
    pts=P[:,None]+L[:,None,None]*(t*D[:,None]+curl*t**2*(bend[:,None]-D[:,None]*.3)+t**2*V(0,0,-.16))
    if clump is not None: pts=pts+(clump[:,None]+0*pts-0)*t**1.5
    h=bpy.data.hair_curves.new(name); h.add_curves([seg]*n); h.attributes['position'].data.foreach_set('vector',pts.astype('f').ravel()) if 'position' in h.attributes else h.points.foreach_set('position',pts.astype('f').ravel())
    r=(h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT')); r.data.foreach_set('value',(rad*(1-.85*t[...,0]**1.5)*np.ones((n,1))).astype('f').ravel())
    a=h.attributes.new('col','FLOAT_COLOR','CURVE'); a.data.foreach_set('color',np.c_[col,np.ones(n)].astype('f').ravel()); h.materials.append(m); o=bpy.data.objects.new(name,h); bpy.context.collection.objects.link(o); return o

def materials(sp):
    K=SPEC[sp]; M={}
    m,n,l,b=mat('scale'); attr_col(n,l,b); b.inputs['Roughness'].default_value=.36; b.inputs['Specular IOR Level'].default_value=.6; b.inputs['Coat Weight'].default_value=.12; b.inputs['Coat Roughness'].default_value=.3; x=node_noise(n,l,34,10,.78); bump(n,l,b,x.outputs[0],.75,.03); a=n.new('ShaderNodeAttribute'); a.attribute_name='col'; g=node_noise(n,l,11,9,.75); t=n.new('ShaderNodeMapRange'); t.inputs[1].default_value=.35; t.inputs[2].default_value=.7; t.inputs[3].default_value=.25; t.inputs[4].default_value=1.35; l.new(g.outputs[0],t.inputs[0]); q=n.new('ShaderNodeVectorMath'); q.operation='SCALE'; l.new(a.outputs['Color'],q.inputs[0]); l.new(t.outputs[0],q.inputs['Scale']); l.new(q.outputs[0],b.inputs['Base Color']); r=n.new('ShaderNodeMapRange'); r.inputs[3].default_value=.24; r.inputs[4].default_value=.62; l.new(node_noise(n,l,9).outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Roughness']); M['scale']=m
    m,n,l,b=mat('skin'); attr_col(n,l,b); b.inputs['Roughness'].default_value=.5; b.inputs['Subsurface Weight'].default_value=.25; b.inputs['Subsurface Radius'].default_value=(.1,.03,.015); b.inputs['Subsurface Scale'].default_value=.3; bump(n,l,b,node_noise(n,l,45,8,.7).outputs[0],.3,.015)
    w=n.new('ShaderNodeAttribute'); w.attribute_name='wet'; r=n.new('ShaderNodeMapRange'); r.inputs[3].default_value=.55; r.inputs[4].default_value=.12; l.new(w.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],b.inputs['Roughness']); M['skin']=m
    m,n,l,b=mat('fur'); attr_col(n,l,b); b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.35; b.inputs['Sheen Weight'].default_value=.25; tr=n.new('ShaderNodeBsdfTranslucent'); a=n.new('ShaderNodeAttribute'); a.attribute_name='col'; l.new(a.outputs['Color'],tr.inputs[0]); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.38; l.new(b.outputs[0],mx.inputs[1]); l.new(tr.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0]); M['fur']=m
    m,n,l,b=mat('horn'); x=node_noise(n,l,3.2,9,.65); t=n.new('ShaderNodeValToRGB'); t.color_ramp.elements[0].position=.3; t.color_ramp.elements[1].position=.72; t.color_ramp.elements[0].color=(.055,.03,.02,1); t.color_ramp.elements[1].color=(.42,.31,.19,1); l.new(x.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.38; bump(n,l,b,node_noise(n,l,24,9,.75).outputs[0],.55,.03); M['horn']=m
    m,n,l,b=mat('claw'); b.inputs['Base Color'].default_value=(.035,.022,.018,1); b.inputs['Roughness'].default_value=.2; b.inputs['Coat Weight'].default_value=.5; bump(n,l,b,node_noise(n,l,30).outputs[0],.2,.01); M['claw']=m
    m,n,l,b=mat('tooth'); b.inputs['Base Color'].default_value=(.80,.68,.44,1); b.inputs['Roughness'].default_value=.16; b.inputs['Subsurface Weight'].default_value=.4; b.inputs['Subsurface Scale'].default_value=.05; bump(n,l,b,node_noise(n,l,26).outputs[0],.12,.01); M['tooth']=m
    m,n,l,b=mat('mem'); x=node_noise(n,l,2.2,9,.68); t=n.new('ShaderNodeValToRGB'); c=K['mem']; t.color_ramp.elements[0].color=(*[v*.18 for v in c],1); t.color_ramp.elements[1].color=(*[min(1,v*.8+.01) for v in c],1); t.color_ramp.elements[0].position=.32; t.color_ramp.elements[1].position=.75; l.new(x.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.45
    v=n.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=2.6; tc=n.new('ShaderNodeTexCoord'); ad=n.new('ShaderNodeVectorMath'); ad.operation='ADD'; sc=n.new('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs['Scale'].default_value=.5; l.new(x.outputs[1],sc.inputs[0]); l.new(tc.outputs['Object'],ad.inputs[0]); l.new(sc.outputs[0],ad.inputs[1]); l.new(ad.outputs[0],v.inputs['Vector']); r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=0; r.inputs[2].default_value=.05; r.inputs[3].default_value=1; r.inputs[4].default_value=0; l.new(v.outputs[0],r.inputs[0]); u=bump(n,l,b,r.outputs[0],.5,.03); bump(n,l,b,node_noise(n,l,22,9,.75).outputs[0],.5,.03,u)
    tr=n.new('ShaderNodeBsdfTranslucent'); vm=n.new('ShaderNodeMix'); vm.data_type='RGBA'; l.new(r.outputs[0],vm.inputs[0]); vm.inputs[6].default_value=(*[min(1,q*.55+.004) for q in c],1); vm.inputs[7].default_value=(*[q*.25 for q in c],1); l.new(vm.outputs[2],tr.inputs[0]); mx=n.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.5; l.new(b.outputs[0],mx.inputs[1]); l.new(tr.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],n['Material Output'].inputs[0]); M['mem']=m
    m,n,l,b=mat('nose'); b.inputs['Base Color'].default_value=(.62,.22,.19,1); b.inputs['Roughness'].default_value=.22; b.inputs['Subsurface Weight'].default_value=.4; b.inputs['Subsurface Scale'].default_value=.06; bump(n,l,b,node_noise(n,l,70,4).outputs[0],.5,.01); M['nose']=m
    m,n,l,b=mat('flesh'); b.inputs['Base Color'].default_value=(.42,.05,.045,1); b.inputs['Roughness'].default_value=.18; b.inputs['Subsurface Weight'].default_value=.4; b.inputs['Subsurface Scale'].default_value=.08; bump(n,l,b,node_noise(n,l,60,6).outputs[0],.5,.012); M['flesh']=m
    m,n,l,b=mat('tie'); b.inputs['Base Color'].default_value=(.012,.045,.24,1); b.inputs['Roughness'].default_value=.42; b.inputs['Sheen Weight'].default_value=.6; w=n.new('ShaderNodeTexWave'); w.bands_direction='DIAGONAL'; w.inputs['Scale'].default_value=5; tc=n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'],w.inputs['Vector']); t=n.new('ShaderNodeValToRGB'); t.color_ramp.elements[0].position=.86; t.color_ramp.elements[1].position=.9; t.color_ramp.elements[0].color=(.012,.045,.26,1); t.color_ramp.elements[1].color=(.55,.62,.75,1); l.new(w.outputs[0],t.inputs[0]); l.new(t.outputs[0],b.inputs['Base Color']); w2=n.new('ShaderNodeTexWave'); w2.inputs['Scale'].default_value=90; l.new(tc.outputs['Object'],w2.inputs['Vector']); bump(n,l,b,w2.outputs[0],.25,.004); M['tie']=m
    # 눈: 갈래진 홍채 + 세로 동공 (눈알 물체 좌표, -Y가 앞)
    m,n,l,b=mat('eye'); tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'],s.inputs[0])
    def ma(op,a,b_=None,c=None):
        q=n.new('ShaderNodeMath'); q.operation=op
        for i,v in enumerate((a,b_,c)):
            if v is None: continue
            if isinstance(v,(int,float)): q.inputs[i].default_value=v
            else: l.new(v,q.inputs[i])
        return q.outputs[0]
    X,Z=s.outputs[0],s.outputs[2]; rr=ma('SQRT',ma('ADD',ma('MULTIPLY',X,X),ma('MULTIPLY',Z,Z))); ang=ma('ARCTAN2',X,Z); cv=n.new('ShaderNodeCombineXYZ'); l.new(ma('MULTIPLY',ang,7.0),cv.inputs[0]); l.new(ma('MULTIPLY',rr,7.0),cv.inputs[1]); nx=n.new('ShaderNodeTexNoise'); nx.inputs['Scale'].default_value=3.2; nx.inputs['Detail'].default_value=8; l.new(cv.outputs[0],nx.inputs['Vector'])
    t=n.new('ShaderNodeValToRGB'); e=t.color_ramp.elements; a,z=K['iris']; e[0].position=0; e[0].color=(*a,1); e[1].position=1; e[1].color=(.004,.002,.002,1); q=e.new(.62); q.color=(*z,1); q=e.new(.86); q.color=(*[v*.25 for v in z],1); l.new(ma('ADD',ma('DIVIDE',rr,.80),ma('MULTIPLY',ma('SUBTRACT',nx.outputs[0],.5),1.25)),t.inputs[0])
    sl=ma('ADD',ma('POWER',ma('DIVIDE',ma('ABSOLUTE',X),.2),1.0),ma('POWER',ma('DIVIDE',ma('ABSOLUTE',Z),.78),2.0)); pm=n.new('ShaderNodeMapRange'); pm.inputs[1].default_value=.92; pm.inputs[2].default_value=1.12; l.new(sl,pm.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(0,0,0,1); l.new(pm.outputs[0],mx.inputs[0]); l.new(t.outputs[0],mx.inputs[7]); l.new(mx.outputs[2],b.inputs['Base Color']); l.new(mx.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.32; b.inputs['Roughness'].default_value=.3; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.01; M['eye']=m
    return M
def uv(c,r,m,name,rot=None,n=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n//2,location=c); o=bpy.context.object; o.name=name; o.scale=r if hasattr(r,'__len__') else (r,)*3; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    if rot: o.rotation_euler=rot
    return o

def build(sp='hamster',roar=1.,flap=0.,quality=1.,look=(0,0)):
    K=SPEC[sp]; M=materials(sp); h=.022; lo=V(-1.45,-1.45,-.08); hi=V(1.45,1.15,3.65 if sp=='rabbit' else 2.8); ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); D=np.empty(G.shape[:3],'f')
    for i in range(0,len(ax[0]),16): D[i:i+16]=sdf(G[i:i+16],sp,roar)
    v,f,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+lo
    gr=np.gradient(D,h)
    def dist(p): return map_coordinates(D,((p-lo)/h).T,order=1,mode='nearest')
    def normal(p): c=((p-lo)/h).T; return nrm(np.stack([map_coordinates(g,c,order=1,mode='nearest') for g in gr],-1))
    def parts(p):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]
        mouth=(((p-MOUTH[0])/(MOUTH[1]*V(1.03,1.03,(.35+.65*roar)*1.06)))**2).sum(1)<1.0 if roar>0 and sp!='bird' else ((((p-V(0,-1.12,.97))/V(.145,.44,.145))**2).sum(1)<1. if sp=='bird' else np.zeros(len(p),bool))
        eye=np.linalg.norm(np.stack([x,y,z],-1)-EYE,axis=1)<ER*1.13
        zt={'round':1.93,'tri':1.86,'long':2.12,'lop':9,None:9}[K['ear']]; ear=(z>zt)&(x>(.13 if K['ear']=='long' else .24)) if K['ear']!='lop' else (x>.99)&(z>.72)&(z<2.0)&(y>-.42)&(y<.24)
        ff=np.hypot(x/.86,(z-1.13)/.60)+np.where(y>-.25,(y+.25)*2.2,0)+np.where(z>1.45,(z-1.45)*.9,0)     # 얼굴 안쪽 <1
        limb=((x>.62)&(y<-.66)&(z<.78))|(z<.36)&(y<-.78)|(x>.93)&(y<-.2)&(z<.95)
        belly=(y<-.3)&(z<.62)&(x<.52)&~limb
        return mouth,eye,ear,ff,limb,belly
    mo,ey,ea,ff,li,be=parts(v); c=np.tile(np.array(K['scale'])*.35,(len(v),1)); furm=(ff<1.05)&~li&~be; c[furm]=np.array(K['fur'][1])*.55; c[ea]=(.55,.26,.21); c[be]=np.array(K['pale'])*.35; dp=np.clip((-v[:,1]-.55)/.5,0,1)[:,None]; c[mo]=(V(.10,.006,.006)*(1-dp)+V(.40,.045,.045)*dp)[mo]; c[ey]=(.03,.012,.01)
    o=mesh('body',v,f[:,::-1],M['skin'],c); a=o.data.attributes.new('wet','FLOAT','POINT'); a.data.foreach_set('value',(mo|ey).astype('f'))
    # 표면 점 고르게 뽑기
    tri=v[f]; A=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1); pr=A/A.sum()
    def sample(n): i=rng.choice(len(f),n,p=pr); r1,r2=np.sqrt(rng.random(n)),rng.random(n); t=tri[i]; return (1-r1)[:,None]*t[:,0]+(r1*(1-r2))[:,None]*t[:,1]+(r1*r2)[:,None]*t[:,2]
    # ---- 비늘
    P=sample(int(90000)); mo,ey,ea,ff,li,be=parts(P); ok=~mo&~ey&~ea&~be&(((ff>.97+rng.normal(0,.035,len(P))))|li)&(P[:,2]>.04); P=P[ok]; li=li[ok]; ff=ff[ok]
    rad=np.where(li,.05,np.clip(.055+(ff-.95)*.09,.055,.115)); P,rad,_=poisson(P,rad)
    for _ in range(14):
        dd,ii=cKDTree(P).query(P,7); w=P[:,None]-P[ii[:,1:]]; l=dd[:,1:,None]; P=P+(w/np.maximum(l,1e-6)*np.clip(rad[:,None,None]*1.12-l,0,None)).sum(1)*.32; N=normal(P); P=P-N*dist(P)[:,None]
    N=normal(P); x=P[:,:1]; flow=np.c_[P[:,0]*.25,np.full(len(P),.35),np.full(len(P),-1.)]; lm=(np.abs(P[:,0])>.6)&(P[:,1]<-.5)&(P[:,2]<.8); flow[lm]=(0,-1,-.55); ft=P[:,2]<.36; flow[ft]=(0,-1,-.15)
    place_scales(P,N,flow,rad*1.5,sp,m=M['scale'])
    # 배: 가로 판
    vs=[]; cs=[]
    for i in range(7):
        z0=.66-i*.092; w=.44-.02*i; u=np.linspace(-1,1,40); t=np.linspace(0,1,7); U,T=np.meshgrid(u,t); p=np.stack([U*w*(1-.06*T),np.full(U.shape,-1.3),z0-T*.135],-1).reshape(-1,3)
        for _ in range(30): d=dist(p); p[:,1]+=np.clip(d,-.1,.1)*.9
        p[:,1]-=(.018+.05*np.sin(T*np.pi*.62)**1.2*(1-np.abs(U)**6)).ravel(); k=(np.arange(6)[:,None]*40+np.arange(39)).ravel(); vs.append((p,np.stack([k,k+40,k+41,k+1],-1))); b=np.array(K['pale'])*V(.80,.62,.40)*rng.uniform(.75,1.05); cs.append(b*(1-.6*(T.ravel()[:,None]**4))*(.55+.45*np.minimum(1,T.ravel()[:,None]*4)))
    vv,ffc=join(vs); mesh('belly',vv,ffc,M['scale'],np.vstack(cs))
    # ---- 털
    nf=int(520000*quality); P=sample(int(nf*1.5)); mo,ey,ea,ff,li,be=parts(P); k=~mo&~ey&~li&~be&((ff<1.06+rng.normal(0,.05,len(P)))|ea|(rng.random(len(P))<.03)); P=P[k]; ea=ea[k]; ff=ff[k]; N=normal(P); nose=V(0,-1.15,1.18)
    ax_=np.abs(P[:,0]); inner=ea&(N[:,1]<-.35)&(K['ear']!='lop')
    D_=nrm(P-nose); D_=D_-N*(D_*N).sum(1)[:,None]; D_=nrm(D_)*.95+N*.42+V(0,0,-.12); D_[ea]=N[ea]*.55+V(0,.25,.55 if K['ear']!='lop' else -.9)
    dn=np.linalg.norm(P-nose,axis=1); L=np.clip(.045+(dn-.15)*.16,.03,.17)*rng.uniform(.7,1.25,len(P)); L[ea]=.075*rng.uniform(.6,1.4,ea.sum()); L[inner]=.045; 
    pale=np.clip(1.25-np.hypot(P[:,0]/.42,(P[:,2]-1.0)/.30),0,1)+np.clip((ax_-.38)*2.4,0,1)*np.clip((1.22-P[:,2])*4,0,1); pale=np.clip(pale+rng.normal(0,.08,len(P)),0,1)[:,None]; stripe=np.clip((P[:,2]-1.35)*1.6,0,1)[:,None]
    a,b=map(np.array,K['fur']); col=(a*(1-stripe)+b*stripe)*(1-pale)+np.array(K['pale'])*pale
    if sp=='cat': mk=np.clip(1.35-dn/.42,0,1)[:,None]; col=col*(1-mk)+V(.16,.085,.055)*mk; col[ea]=(.10,.055,.04)
    if sp=='bird': st=((ax_>.22)&(ax_<.62)&(P[:,2]>1.55)); col[st]=(.045,.04,.045)
    if sp=='lop': col[ea]=V(.36,.19,.10)
    if K['ear']=='round': col[ea]=V(.42,.23,.12)
    col[inner]=(.80,.50,.42); col=np.clip(col*rng.uniform(.82,1.2,(len(P),1)),0,1)
    _,ci=cKDTree(P[:max(1,len(P)//45)]).query(P); cl=(P[:len(P)//45][ci]-P)*.62; cl[np.linalg.norm(cl,axis=1)>.05]=0
    hair('fur',P,D_,N,L,col,.0016/ max(.6,quality**.5),M['fur'],clump=cl)
    if sp!='bird':
        n=36; s=np.where(np.arange(n)%2,1,-1); w=np.c_[s*rng.uniform(.17,.28,n),np.full(n,-1.2),rng.uniform(1.0,1.14,n)]; wd=np.c_[s*1.0,rng.uniform(-.5,.1,n),rng.uniform(-.25,.35,n)]; hair('whisk',w,wd,nrm(wd),rng.uniform(.5,.85,n),np.full((n,3),.9),.0032,M['fur'],seg=10,curl=.1)
    # ---- 눈·코·이빨·혀
    for s in(-1,1):
        o=uv((s*EYE[0],EYE[1],EYE[2]),ER,M['eye'],'eye'); o.rotation_euler=(look[1],0,s*.30+look[0])
        L_=[]   # 눈꺼풀: 비스듬히 덮인 두꺼운 피부
        for up,a0,rr_ in((1,.55,.034),(-1,-.66,.020)):
            t=np.linspace(-1.25,1.25,24); q=np.stack([np.sin(t)*ER*1.06,-np.cos(t)*np.cos(a0*np.cos(t*.9))*ER*1.06,np.sin(a0)*np.cos(t*1.0)*ER*1.06+ (0)],-1); r=s*.30; q[:,2]+=q[:,0]*s*(.42 if up>0 else .1); q=q@np.array([[np.cos(r),np.sin(r),0],[-np.sin(r),np.cos(r),0],[0,0,1]]); L_.append(tube(q[::2]+V(s*EYE[0],EYE[1],EYE[2]),lambda u,rr_=rr_:rr_*(.35+.65*np.sin(np.pi*np.clip(u,.02,.98))),50,12))
        vv,fx=join(L_); mesh('lid',vv,fx,M['skin'],np.tile(np.array(K['scale'])*.55+V(.05,.025,.02),(len(vv),1)))
    if sp!='bird':
        uv((0,-1.235,1.205),(.088,.055,.058),M['nose'],'nose')
        for s in(-1,1): uv((s*.038,-1.283,1.200),(.021,.014,.013),M['claw'],'nostril',(0,s*.5,0),16)
    T=[]
    def tooth(x,y,z,l,r,up=1,lean=0): T.append(tube([(x,y,z),(x+lean*.4,y-.012*l/.1,z-up*l*.55),(x+lean,y+.02,z-up*l)],lambda u:r*np.power(np.clip(1-u,0,1),.6)+.002,24,14))
    if roar>.1:
        top=1.0; bot=.70
        for s in(-1,1):
            for i,(x,l,r) in enumerate(([(.03,.05,.017),(.075,.05,.018),(.145,.27,.042),(.20,.09,.024),(.235,.06,.02)] if sp=='cat' else [(.115,.075,.022),(.16,.19,.034),(.205,.09,.024),(.235,.06,.02)])): tooth(s*x,-1.10+x*.75-.02,top+.03,l*(1),r)
            for x,l,r in[(.06,.06,.018),(.11,.07,.02),(.17,.15,.03),(.215,.06,.02)]: tooth(s*x,-1.08+x*.75,bot-.02,l,r,-1)
        # 햄스터 앞니: 납작하고 길다
        for s in((-1,1) if sp in('hamster','rabbit','lop') else ()):
            v_,f_=tube([(s*.036,-1.12,top+.05),(s*.037,-1.15,top-.08),(s*.035,-1.13,top-.215)],lambda u:np.full_like(u,.037)*(1-.12*u),24,16); c_=v_.reshape(24,16,3).mean(1,keepdims=True); v_=(c_+(v_.reshape(24,16,3)-c_)*V(1,.5,1)).reshape(-1,3); e=len(v_)-16; T.append((v_,np.vstack([f_,[[e+a,e+(a+1),e+(15-a-1),e+(15-a)] for a in range(7)]])))
        uv(*(((0,-1.12,.90),(.055,.22,.025)) if sp=='bird' else ((0,-.86,.735),(.15,.30,.05))),M['flesh'],'tongue',(.12,0,0))
        L=bpy.data.lights.new('throat','POINT'); L.energy=.8; L.color=(1,.32,.05); L.shadow_soft_size=.05; lo_=bpy.data.objects.new('throat',L); lo_.location=(0,-.62,.86); bpy.context.collection.objects.link(lo_)
    else:
        for s in(-1,1): tooth(s*.13,-1.17,.99,.13,.026)
    if sp!='bird' and T: vv,fx=join(T); mesh('teeth',vv,fx,M['tooth'])
    if sp=='bird':
        m,n,l,b=mat('beak'); b.inputs['Base Color'].default_value=(.75,.33,.045,1); b.inputs['Roughness'].default_value=.3; bump(n,l,b,node_noise(n,l,20,8).outputs[0],.4,.02)
        def beak(z0,L_,w,hh,sg,hook):
            t=np.linspace(0,1,40); a=np.linspace(0,np.pi,25); q=[]
            for u in t:
                k=(1-u**1.7)**.62; c_=V(0,-.93-L_*u,z0+sg*.0-hook*u**2.4); q.append(np.stack([np.cos(a)*w*k,np.zeros(25),sg*np.sin(a)**.8*hh*k*(1-.25*u)],-1)+c_)
            q=np.array(q); k=(np.arange(39)[:,None]*25+np.arange(24)).ravel(); o=mesh('beak',q.reshape(-1,3),np.stack([k,k+1,k+26,k+25],-1),m); y=o.modifiers.new('s','SOLIDIFY'); y.thickness=.022
        beak(1.05,.52,.20,.19,1,.20); beak(.88,.36,.165,.12,-1,-.02)
        for s in(-1,1): uv((s*.075,-1.10,1.215),(.026,.032,.012),M['claw'],'nostril',(0,s*.6,0),16)
    # ---- 뿔·볏·발톱
    H=[]; S=[]; Cw=[]
    for s in(-1,1):
        H.append(tube([(s*.36,-.22,2.02),(s*.47,-.16,2.42),(s*.78,-.02,2.72),(s*1.10,-.08,2.80),(s*1.32,-.28,3.02),(s*1.36,-.5,3.32)],lambda u:.165*np.power(np.clip(1-u,0,1),.72)+.004,220,28,.16,30))
        for i,(a,b_) in enumerate([(.62,1.55),(.78,1.36),(.88,1.16)]): H.append(tube([(s*a,-.42+.1*i,b_+.28),(s*(a+.16),-.36+.1*i,b_+.36),(s*(a+.27),-.2+.1*i,b_+.46)],lambda u:.05*np.power(np.clip(1-u,0,1),.8)+.002,40,14,.1,8))
        for i in(-1,0,1):
            Cw.append(tube([(s*(.50+i*.17),-1.18,.15),(s*(.50+i*.18),-1.36,.15),(s*(.50+i*.185),-1.48,.015)],lambda u:.062*np.power(np.clip(1-u,0,1),.7)+.002,30,16)); Cw.append(tube([(s*(.80+i*.095),-1.16,.53),(s*(.80+i*.11),-1.32,.47),(s*(.80+i*.115),-1.38,.32)],lambda u:.042*np.power(np.clip(1-u,0,1),.7)+.002,30,16))
    for i,t in enumerate(np.linspace(-.72,2.6,15)):
        d=V(0,np.sin(t),np.cos(t)); p=V(0,0,1.18)+d*V(1,.95,1.12); p=p-normal(p[None])[0]*dist(p[None])[0]; g=.20+.12*np.sin(np.pi*min(1,i/9)); q=d+V(0,.55,0); S.append(tube([p-d*.04,p+q*g*.5,p+(d*.8+V(0,.95,.1))*g],lambda u:g*.30*np.power(np.clip(1-u,0,1),.75)+.002,30,16,.08,7))
    # ---- 꼬리
    TP=[(0,.75,.45),(.75,1.15,.32),(1.65,.85,.24),(2.05,.0,.22),(2.15,-.75,.26),(2.62,-1.10,.62),(2.75,-.95,1.15),(2.98,-1.05,1.55)]; tr=lambda u:.36*np.power(1-u*.86,1.05); C=spline(TP,400); T_,N_,B_=frames(C); vv,fx=tube(TP,tr,200,28); mesh('tail',vv,fx,M['skin'],np.tile(np.array(K['scale'])*.3,(len(vv),1)))
    ps=[];ns=[];ds=[];ss=[];lt=[]; u=0.; row=0
    while u<.985:
        r=float(tr(u)); sz=.055+r*.17; i=min(399,int(u*399)); n=max(7,int(2*np.pi*r/(sz*.88))); a=(np.arange(n)+.5*(row%2))/n*2*np.pi; nn=np.cos(a)[:,None]*N_[i]+np.sin(a)[:,None]*B_[i]; ps.append(C[i]+nn*r*.99); ns.append(nn); ds.append(np.tile(T_[i],(n,1))); ss.append(np.full(n,sz*1.32)); lt.append(np.clip(-nn[:,2]*1.4-.2,0,1)); u+=sz*.62/6.3; row+=1
    place_scales(np.vstack(ps),np.vstack(ns),np.vstack(ds),np.concatenate(ss),sp,'tailscales',.16,M['scale'],np.concatenate(lt))
    for t in np.linspace(.05,.93,24): i=int(t*399); up=nrm(V(0,0,1)-T_[i]*T_[i,2]); r=float(tr(t)); p=C[i]+up*r*.9; g=.10+r*.62; S.append(tube([p,p+(up+T_[i]*.35)*g*.55,p+(up*.85+T_[i]*.95)*g],lambda u:g*.30*np.power(np.clip(1-u,0,1),.75)+.002,24,12,.08,6))
    e=C[-1]; t=T_[-1]; q=nrm(np.cross(t,V(0,1,0))); a=np.linspace(0,1,24); w=.30*np.sin(np.pi*a**.62)**1.0*(1-a*.25); pr_=np.stack([e+t*(x*.75-.06)+q*s*y+V(0,1,0)*z for x,y in zip(a,w) for s,z in((-1,0),(0,-.05),(1,0),(0,.05))]); k=np.arange(23)[:,None]*4; fx=np.stack([np.stack([k[:,0]+j,k[:,0]+(j+1)%4,k[:,0]+4+(j+1)%4,k[:,0]+4+j],-1) for j in range(4)]).reshape(-1,4); S.append((pr_,fx))
    for nm,l_,m_ in(('horns',H,'horn'),('spikes',S,'horn'),('claws',Cw,'claw')): vv,fx=join(l_); mesh(nm,vv,fx,M[m_])
    # ---- 날개
    for s in(-1,1):
        R=lambda p:(lambda q:V(s*(.62+ (q[0]-.62)*np.cos(flap)-(q[2]-1.5)*np.sin(flap)),q[1],1.5+(q[0]-.62)*np.sin(flap)+(q[2]-1.5)*np.cos(flap)))(np.array(p,float))
        sh,el,wr=(.62,.45,1.50),(1.40,.78,2.35),(1.95,.45,3.30); tips=[(4.15,.55,3.95),(4.55,.95,2.45),(3.95,1.15,1.15),(2.65,1.1,.55)]; mids=[(3.05,.35,3.95),(3.25,.6,3.12),(2.95,.75,2.45),(2.35,.8,2.05)]
        arm=[tube([R(sh),R((1.0,.72,1.86)),R(el)],lambda u:.17-.05*u,60,20),tube([R(el),R((1.72,.62,2.85)),R(wr)],lambda u:.125-.035*u+.02*np.sin(u*np.pi),60,20)]
        fg=[spline([R(wr),R(b_),R(a)],60) for a,b_ in zip(tips,mids)]; bones=[tube(g[::6].tolist()+[g[-1].tolist()],lambda u:.066*(1-u)**.8+.012+.012*np.exp(-((u-.45)*14)**2),90,12) for g in fg]
        vv,fx=join(arm+bones); mesh('wingbone',vv,fx,M['skin'],np.tile(np.array(K['scale'])*.45,(len(vv),1)))
        # 팔뼈 비늘
        for P_,r0,r1 in(([R(sh),R((1.0,.72,1.86)),R(el)],.17,.12),([R(el),R((1.72,.62,2.85)),R(wr)],.125,.09)):
            C2=spline(P_,120); T2,N2,B2=frames(C2); q=[]; row=0
            for i in range(0,120,5):
                r=r0+(r1-r0)*i/119; n=11; a=(np.arange(n)+.5*(row%2))/n*2*np.pi; nn=np.cos(a)[:,None]*N2[i]+np.sin(a)[:,None]*B2[i]; q.append((C2[i]+nn*r,nn,np.tile(T2[i],(n,1)),np.full(n,r*.78))); row+=1
            place_scales(*[np.concatenate(z) for z in zip(*q)],sp,'wingscales',.14,M['scale'])
        H2=[tube([R(wr),R((1.98,.3,3.55)),R((2.16,.05,3.82))],lambda u:.075*np.power(np.clip(1-u,0,1),.75)+.002,40,14,.1,9)]+[tube([g[-2],g[-1],g[-1]+nrm(g[-1]-g[-5])*.16-V(0,0,.05)],lambda u:.022*np.power(np.clip(1-u,0,1),.7)+.001,14,8) for g in fg]
        vv,fx=join(H2); mesh('wingclaw',vv,fx,M['claw'])
        body=spline([R(wr),R(el),R((1.05,.85,1.55)),R((.72,.95,.85))],60); rails=fg+[body]; ms=[]
        for i in range(len(rails)-1):
            A_,B_2=rails[i],rails[i+1]; m_=26; b=np.linspace(0,1,m_); g=np.empty((60,m_,3)); cut=(.40 if i<3 else .30)
            for j,bb in enumerate(b):
                sh_=1-cut*np.sin(np.pi*bb)**.8*.75; idx=np.linspace(0,59*sh_,60); ia=np.clip(idx.astype(int),0,58); fr=(idx-ia)[:,None]; pa=A_[ia]*(1-fr)+A_[ia+1]*fr; pb=B_2[ia]*(1-fr)+B_2[ia+1]*fr; g[:,j]=pa*(1-bb)+pb*bb; uu=np.linspace(0,1,60); g[:,j,1]+=np.sin(np.pi*bb)*(.10+.22*uu)+.018*np.sin(bb*24+uu*7)*uu; g[:,j,2]-=np.sin(np.pi*bb)*.05*uu
            k=(np.arange(59)[:,None]*m_+np.arange(m_-1)).ravel(); ms.append((g.reshape(-1,3),np.stack([k,k+1,k+m_+1,k+m_],-1)))
        vv,fx=join(ms); mesh('mem',vv,fx,M['mem'])
    # ---- 넥타이: 배를 따라 드리운다
    z=np.linspace(.60,.12,30); w=np.interp(z,[.12,.20,.52,.60],[.004,.115,.055,.05]); u=np.linspace(-1,1,9); p=np.array([[a*ww,-1.35,zz] for zz,ww in zip(z,w) for a in u])
    for _ in range(30): p[:,1]+=np.clip(dist(p),-.1,.1)*.9
    p=p.reshape(30,9,3); p[:,:,1]=p[:,:,1].min(1,keepdims=True)-.075+.02*u**2; p[:,:,1]=np.minimum.accumulate(p[:,:,1][::1],0); k=(np.arange(29)[:,None]*9+np.arange(8)).ravel(); o=mesh('tie',p.reshape(-1,3),np.stack([k,k+9,k+10,k+1],-1),M['tie']); mod=o.modifiers.new('s','SOLIDIFY'); mod.thickness=.016
    y=p[0,4,1]; kn=mesh('knot',np.array([(a*b_,y-.05*c_-.0,zz) for zz,b_ in((.70,.085),(.655,.08),(.60,.052)) for a,c_ in((-1,0),(-.6,1),(.6,1),(1,0))]),np.array([[i*4+j,i*4+j+4,i*4+j+5,i*4+j+1] for i in range(2) for j in range(3)]),M['tie']); mod=kn.modifiers.new('s','SOLIDIFY'); mod.thickness=.03; mod=kn.modifiers.new('b','SUBSURF'); mod.render_levels=2
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.render.threads_mode='AUTO'; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=6; s.cycles.transparent_max_bounces=6; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; return s
def camera(loc,at,lens,f=None):
    from mathutils import Vector
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.lens=lens; bpy.context.scene.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f; c.dof.focus_distance=(Vector(at)-Vector(loc)).length
    return o
def area(loc,at,size,power,col=(1,1,1)):
    from mathutils import Vector
    L=bpy.data.lights.new('a','AREA'); L.energy=power; L.size=size; L.color=col; o=bpy.data.objects.new('a',L); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def render(path,w,h,samples):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h; s.cycles.samples=samples; s.cycles.adaptive_threshold=.04; s.render.filepath=path; bpy.ops.render.render(write_still=True)
