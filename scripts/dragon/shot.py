from lay import *; import lay
t0=time.time(); name,WW,HH,SP=sys.argv[1],*map(int,sys.argv[2:5]); sfx=sys.argv[5] if len(sys.argv)>5 else ''
s=reset(); s.cycles.transparent_max_bounces=12; bg=s.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.045,.05,.07,1); bg.inputs[1].default_value=.5; s.view_settings.look='AgX - High Contrast'
M=materials(); mg,n_,l_,b_=mat('ground'); b_.inputs['Base Color'].default_value=(.010,.009,.010,1); b_.inputs['Roughness'].default_value=.8; bump(n_,l_,b_,node_noise(n_,l_,3.,12,.8).outputs[0],1.,.15); a_=n_.new('ShaderNodeAttribute'); a_.attribute_name='glow'; q_=n_.new('ShaderNodeVectorMath'); q_.operation='SCALE'; q_.inputs[0].default_value=(1,.13,.01); l_.new(a_.outputs['Fac'],q_.inputs['Scale']); l_.new(q_.outputs[0],b_.inputs['Emission Color']); b_.inputs['Emission Strength'].default_value=6; M['ground']=mg; MG.update(M); lights(); s.render.resolution_x,s.render.resolution_y=WW,HH
def cam(): camera((-.15,-11.5,2.35),(.05,0,3.62),46)
cam(); alpha=True
NH=[(0,2.3,2.6),(.12,1.75,3.55),(.62,1.55,4.75),(.88,.95,5.72),(.62,.12,6.02)]
hold=lambda: [Hand((g*1.10,-.86,3.52),(0,-1,0),(0,0,-1),(1,0,0),el=(g*2.02,.75,2.95),sh=(g*1.45,1.5,3.4)) for g in(-1,1)]
rest=lambda g: Hand((g*2.05,-.1,.62),(g*.08,-.95,-.22),(0,-.1,-1),(1,0,0),el=(g*2.35,1.0,2.1),sh=(g*1.45,1.5,3.4),sz=1.1)
CAMP=V(-.15,-11.5,2.35)
if name in('eye','loom','roar','tie'): EYE_TGT[0]=CAMP if name!='loom' else V(0,-6,1.5)
if name in('bg','bolt'): alpha=False; make_ground(False); make_sky(name=='bolt')
if name in('stone','stone2'): make_stone(name=='stone2'); print('rect',proj((-1.62*.96,-1.3,2.62)),proj((1.62*.96,-1.3,.12)),'foot',proj((0,-1.3,0)))
if name=='hold': o=make_stone(); o.is_holdout=True; dragon_build(M,NH,(-.02,-.75,5.62),(-.66,-.66,-.36),.36,hold())
if name in('loom','roar'):
    f=(-.50,-.72,-.52); T=(.32,-1.0,5.95); W=dragon_build(M,[(0,2.5,2.6),(.15,2.3,4.0),(.65,1.9,5.4),(.95,1.0,6.35),(.72,.0,6.5)],T,f,.05 if name=='loom' else .52,[rest(-1),rest(1)],HS=1.72,tie=(4.35,2.75)); print('mouth',proj(W(V(.55,0,-.42))),'tip',proj(W(V(1.2,0,-.5))))
    if name=='roar': area(tuple(W(V(1.6,0,-.9))),tuple(W(V(.3,0,-.3))),.5,90,(1,.36,.08))
if name=='tie':
    T=(-.20,-.35,6.0); W=dragon_build(M,[(0,2.4,2.4),(.05,2.0,3.5),(.35,1.8,4.8),(.42,1.2,5.8),(.22,.45,6.15)],T,(-.60,-.76,-.24),.035,[Hand((1.42,.02,4.02),(-.88,-.18,.30),(-.42,.62,-.55),(.30,-.25,.90),el=(2.35,.55,2.85),sh=(1.45,1.5,3.4),sz=.95,spread=.27),rest(-1)],HS=1.5,tie=(4.60,2.35))
    camera((-.10,-9.6,4.1),(.05,0,4.62),50)
if name=='claw':
    h=Hand((.75,-1.2,5.35),(-.42,-.25,-.86),(-.30,.72,-.62),(.86,-.10,-.45),sz=2.5,n=4,spread=.27,el=(5.45,0.,11.85),r=(1.1,1.04,.52),claw=.75); e0=V(3.1,-.6,8.6); B=Surf(h.sdf,(-2.6,-4.2,1.2),(6.6,2.0,13.0),.055)
    WW,HH=int(WW*1.4),int(HH*1.3); s.render.resolution_x,s.render.resolution_y=WW,HH; cd=s.camera.data; cd.sensor_fit='VERTICAL'; cd.sensor_height=36*1.3; cd.shift_x=.2*WW/1.4/HH; cd.shift_y=.15/1.3; print('tip',[proj(c[-1]) for *_,c in h.f])
    ob=mesh('hand',B.v,B.f,M['skin']); add_attr(ob,'glow',vein(B.v,1.2,.15)*.9); P=B.sample(230000); P=P[(vein(P,1.2,.15)<.28)&(P[:,1]<.6)]; dd=np.linalg.norm(P-h.pc,axis=1); P,rad,_=poisson(P,np.clip(.075+dd*.028,.08,.16)); D=np.where((np.linalg.norm(P-h.wr,axis=1)>np.linalg.norm(P-h.f[1][1],axis=1))[:,None],h.d+h.dn*.4,h.d); scales(P,B.n(P),D,rad*1.32,M['scale'],.24)
    H=h.claws(); ax=nrm(h.wr-h.el); up=nrm(-h.dn-ax*(-h.dn@ax))
    for t in(-.65,-.4,-.15,.1,.35,.6,.85): p=e0+(h.wr-e0)*t+up*(.72-.22*t); H.append(spike([p,p+up*.6-ax*.2,p+up*.85-ax*1.0],.2))
    for b,m_,t,c in h.f: 
        for q in(b,m_): H.append(spike([q-h.dn*.22,q-h.dn*.5-h.d*.1,q-h.dn*.62-h.d*.5],.11))
    v,f=join(H); mesh('cl',v,f,M['horn'])
if name=='foot':
    s.camera.data.shift_y=-.085
    def fs(p):
        d=cap(p,V(.55,1.2,10.),V(.05,.35,1.5),1.75,1.05); d=smin(d,ell(p,V(0,-.35,.62),V(1.45,1.45,.62)),.4)
        for i in range(4): x=(i-1.5); a=V(x*.62,-1.1,.62); b=V(x*.80,-2.05,.60); c=V(x*.86,-2.55,.36); d=smin(d,cap(p,a,b,.42,.36),.14); d=smin(d,cap(p,b,c,.36,.27),.08)
        return smax(d,-p[:,2]+.02,.05)
    B=Surf(fs,(-2.6,-3.2,-.1),(2.9,3.2,8.4),.055); ob=mesh('foot',B.v,B.f,M['skin']); add_attr(ob,'glow',vein(B.v,1.1,.15)*.9); P=B.sample(160000); P=P[(vein(P,1.1,.15)<.28)&(P[:,1]<1.2)&(P[:,2]>.12)]; P,rad,_=poisson(P,np.where(P[:,2]<1.25,.105,np.clip(.12+P[:,2]*.012,.13,.22))); D=np.where((P[:,1]<-.7)[:,None],V(0,-1,-.45),V(0,-.15,-1)); scales(P,B.n(P),D,rad*1.32,M['scale'],.24)
    H=[]
    for i in range(4): x=(i-1.5)*.88; H.append(spike([(x,-2.6,.44),(x*1.03,-3.05,.42),(x*1.05,-3.4,.22),(x*1.05,-3.55,.02)],.27,n=40,k=16,pw=.62))
    for zz in np.linspace(1.6,7.6,6):
        for g in(-1,1): cx=.05+.5*(zz-1.5)/8.5; R=1.05+.7*(zz-1.5)/8.5; H.append(spike([(cx+g*R*.9,.2,zz),(cx+g*(R+.45),.1,zz+.12),(cx+g*(R+.62),.1,zz+.75)],.2))
    v,f=join(H); mesh('cl',v,f,M['horn'])
if name=='tail':
    WW=int(HH*1.0125); s.render.resolution_x=WW; s.camera.data.sensor_fit='VERTICAL'; s.camera.data.sensor_height=36; area((-1.5,-6.5,5.5),(1,-.5,2.5),2.4,420,(.70,.80,1))
    C=spline([(10.5,4.2,8.2),(7.4,2.9,6.4),(4.9,1.6,4.7),(3.0,.6,3.5),(1.3,-.3,2.55),(-.4,-.8,2.15),(-1.5,-1.0,2.55),(-2.0,-1.0,3.25)],260); u=np.linspace(0,1,260); R=1.35*(1-u)**.95+.10; T_,N_,B_=frames(C); kt=cKDTree(C)
    v,f=tube(C[::4],lambda t:np.interp(t,u,R),200,60); ob=mesh('tail',v,f,M['skin']); add_attr(ob,'glow',vein(v,1.6,.15)*.9); n=170000; i=np.minimum((rng.random(n)**1.0*259).astype(int),259); keep=rng.random(n)<R[i]/R.max(); i=i[keep]; a=rng.uniform(0,6.283,len(i)); Nn=np.cos(a)[:,None]*N_[i]+np.sin(a)[:,None]*B_[i]; P=C[i]+Nn*R[i][:,None]; k=vein(P,1.6,.15)<.28; P,Nn,i=P[k],Nn[k],i[k]; k=P[:,0]<6.6; P,Nn,i=P[k],Nn[k],i[k]; P,rad,o=poisson(P,.05+.12*R[i]); scales(P,Nn[o],T_[i[o]],rad*1.32,M['scale'],.24)
    H=[]
    for c in np.linspace(.20,.93,24):
        ii=int(c*259); t=T_[ii]; upv=nrm(V(0,-.25,1)-t*(V(0,-.25,1)@t)); sd=np.cross(t,upv)
        for q,l0 in((upv,1.),(nrm(upv+sd*1.4),.6),(nrm(upv-sd*1.4),.6)): L=(.30+.65*R[ii])*l0; p=C[ii]+q*R[ii]*.9; H.append(spike([p,p+q*L*.6+t*L*.2,p+q*L*.8+t*L*.9],.10+.10*R[ii]*l0))
    t=T_[-1]; upv=nrm(V(-.8,0,.5)); 
    for q,L in((t,1.0),(nrm(t+V(-.9,0,.1)),.85),(nrm(t+V(.9,0,.2)),.75),(nrm(t+V(0,-.9,.1)),.6)): p=C[-8]; H.append(spike([p,p+q*L*.5,p+q*L+t*.2],.15,n=40,k=12))
    v,f=join(H); mesh('cl',v,f,M['horn'])
if name=='eye':
    alpha=False; make_sky(False); T=arr(-.02,-.75,5.62); f=(-.66,-.66,-.36); W=dragon_build(M,NH,T,f,.10,[rest(-1),rest(1)]); E=min((W(V(.2,g*.25,.1)) for g in(-1,1)),key=lambda e:np.linalg.norm(e-V(-3,-11,3))); L=E+nrm(V(-.42,-1,-.02))*4.2; EYE_TGT[0]=None; camera(tuple(L),tuple(E+V(-.10,0,-.16)),62,2.0); print('eye',proj(E)); area((-3.4,-4.4,6.6),tuple(E),1.0,120,(.7,.8,1))
s.render.film_transparent=alpha; print('build',time.time()-t0); dragon.render(f'{os.getcwd()}/L-{name}{sfx}.png' if (os:=__import__('os')) else '',WW,HH,SP); print('sec',time.time()-t0)
