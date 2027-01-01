"""평면 SVG 한 조각을 같은 모양 그대로 칠한다: 조각마다 재질·빛·안쪽 그림자·색 있는 외곽선"""
from eng import *
import eng, re, math, colorsys
import xml.etree.ElementTree as ET
LEAF={'path','rect','circle','ellipse','line','polygon','polyline','text'}
INH=('fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','fill-rule','font-size','font-weight','font-family','text-anchor','fill-opacity')
def leaves(frag):
    frag=re.sub(r'&(?!amp;|lt;|gt;|quot;|#)','&amp;',frag); root=ET.fromstring(f'<g xmlns:xlink="x">{frag}</g>'); out=[]
    def go(e,st,tr,op,cls):
        tag=e.tag.split('}')[-1]
        if tag in('defs','clipPath','title','style','animate'): return
        st={**st,**{k:e.attrib[k] for k in INH if k in e.attrib}}; sty=e.attrib.get('style','')
        for k,v in re.findall(r'([\w-]+)\s*:\s*([^;]+)',sty):
            if k in INH: st[k]=v.strip()
        if 'transform' in e.attrib: tr=tr+' '+e.attrib['transform']
        op=op*float(e.attrib.get('opacity',1)); cls=cls+' '+e.attrib.get('class','')
        if tag in LEAF:
            geo=' '.join(f'{k}="{v}"' for k,v in e.attrib.items() if k in('d','x','y','width','height','rx','ry','cx','cy','r','x1','y1','x2','y2','points','dx','dy'))
            out.append((tag,geo,(e.text or ''),st,tr.strip(),op,cls))
        for c in e: go(c,st,tr,op,cls)
    go(root,{},'',1.,''); return out
NAMED={'white':'#ffffff','black':'#000000'}
def col(c):
    c=c.strip()
    if c in('none','transparent','currentColor'): return None
    c=NAMED.get(c,c)
    if c.startswith('rgb'): v=[float(x) for x in re.findall(r'[\d.]+',c)]; return np.array(v[:3],np.float32)/255,(v[3] if len(v)>3 else 1)
    if not c.startswith('#'): return None
    if len(c) in(4,5): c='#'+''.join(x*2 for x in c[1:])
    return hx(c[:7]),(int(c[7:9],16)/255 if len(c)>7 else 1)
GOLDS=[hx(x) for x in('#f2c14e','#b8862a','#e9c46a','#d9b45a','#d4a23a','#c9a12f')]
def kind(c):
    """색으로 재질을 짐작한다"""
    h,l,s=colorsys.rgb_to_hls(*[float(v) for v in c]); h*=360
    if s<.14: return 'paper' if l>.8 else 'metal' if l>.35 else 'dark'
    if min(np.abs(c-q).sum() for q in GOLDS)<.09: return 'gold'
    if 12<=h<=42 and .28<l<.82 and s<.74: return 'wood'
    if 75<=h<=165: return 'leaf'
    return 'cloth' if l<.9 else 'paper'
def texture(k,c,al,b,seed,ang=0):
    h,w=al.shape; ys=np.where(al.max(1)>.3)[0]; y0,y1=ys[0],ys[-1]+1; v=np.clip((np.arange(h,dtype=np.float32)-y0)/max(1,y1-y0),0,1)[:,None,None]; u=eng.S
    c=np.asarray(c,np.float32); F=lambda a: np.broadcast_to(a,(h,w,3)).astype(np.float32)
    if k=='flat': return F(c)
    if k=='wood': t=wood(h,w,c*1.04,c*np.array([.80,.72,.66],np.float32),ang,seed,.7); return t*mix(1.05,.94,v)
    if k=='gold':
        g=noise(h,w,7*u,.35*u,seed)[...,None]; t=mix(np.clip(c*1.1+.05,0,1),c*np.array([.88,.76,.55],np.float32),sm(0,1,v*.9+g*.06)); return t
    if k=='leaf': return mix(np.clip(c*1.14+.04,0,1),c*np.array([.84,.88,.86],np.float32),v)*(1+noise(h,w,1.1*u,2*u,seed)[...,None]*.035)
    if k=='metal': return F(mix(np.clip(c*1.14+.03,0,1),c*.9,v))
    if k=='dark': return F(mix(np.clip(c*1.18+.02,0,1),c*.92,v))
    if k=='paper': return grain(F(mix(np.clip(c*1.01,0,1),c*np.array([.975,.955,.92],np.float32),v)),.006,seed,.25)
    return grain(F(mix(np.clip(c*1.07+.02,0,1),c*np.array([.93,.89,.88],np.float32),v)),.016,seed,.16)
MAT=dict(wood=(1.05,.16,20),gold=(1.35,.75,12),leaf=(1.,.28,12),metal=(1.1,.5,18),dark=(.72,.34,18),paper=(.55,.12,24),cloth=(1.05,.2,12),glass=(.8,.8,26),gloss=(1.05,.7,16),flat=(0,0,1))
def over(A,B,c,al):
    a0=A[B][...,3:]; k=al[...,None]; oa=k+a0*(1-k); A[B][...,:3]=np.where(oa>1e-4,(c*k+A[B][...,:3]*a0*(1-k))/np.maximum(oa,1e-4),0); A[B][...,3:]=oa
def paint(frag,box,mat={},inner=.42,lw=None,rmax=6.,ink=('#7a5040','#6b3f31','#7a5a3c','#6b4a3a'),sh=None,line=.62,skip=None,bulge=1.):
    """mat: {색: 재질} 로 짐작을 바꾼다. sh: 바깥 그림자 목록 (dx,dy,흐림,세기)"""
    S=eng.S; W,H=int(round(box[2]*S)),int(round(box[3]*S)); A=np.zeros((H,W,4),np.float32); inks=[hx(i) for i in ink]
    for i,(tag,geo,txt,st,tr,op,cls) in enumerate(leaves(frag)):
        if skip and skip(cls): continue
        f=col(st.get('fill','#000')); s=col(st.get('stroke','none')); sw=float(st.get('stroke-width',1)); fo=float(st.get('fill-opacity',1))
        at=' '.join(f'{k}="{v}"' for k,v in st.items() if k not in('fill','stroke','fill-opacity'))
        el=lambda fc,sc: f'<{tag} {geo} {at} fill="{fc}" stroke="{sc}"'+(f'>{txt}</{tag}>' if tag=='text' else '/>')
        full=svg(el('#fff' if f else 'none','#fff' if s else 'none'),box,S,tr)[...,3]
        ys,xs=np.where(full>.02)
        if len(ys)==0: continue
        m=int(3*S); y0,y1,x0,x1=max(0,ys[0]-m),min(H,ys[-1]+m),max(0,xs.min()-m),min(W,xs.max()+m); B=(slice(y0,y1),slice(x0,x1)); al=full[B].copy(); ms=abs(np.linalg.det(np.array(_mat(tr))[:2,:2]))**.5
        if f and s and tag in('path','line','polyline') and svg(el('#fff','none'),box,S,tr)[B][...,3].sum()<.06*al.sum(): f=None
        if f and not s and al.sum()<4: continue
        isink=s is not None and min(np.abs(s[0]-q).sum() for q in inks)<.10
        if f and f[0] is not None and tag!='text':
            c,a=f; a*=fo
            if a*op<.45 and s is None: # 은은한 불빛·비침
                d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); g=(sm(0,1,d/max(1,d.max()))*al) if 'prop-glow' in cls or tag=='circle' else al; over(A,B,np.broadcast_to(c,al.shape+(3,)),(g*a*op).astype(np.float32)); continue
            key=st.get('fill','').lower(); k=mat.get(key) or mat.get(i) or kind(c); con,spec,gl=MAT[k]
            d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)/S; r=float(np.clip(d.max()*.9,.25,rmax)); small=d.max()<.9
            hh,ww=al.shape; ang=1 if (ys[-1]-ys[0])>(xs.max()-xs.min())*1.25 else 0; t=texture(k,c,al,box,i*7+3,ang)
            if k!='flat': h,_=height(al,r); t=shade(t,normals(h*bulge,1.15),con=con,spec=spec if not small else spec*.6,gloss=gl)
            if s is not None and sw*ms>.05:
                lc=lineof(c) if isink else s[0]; w=max(.28,sw*ms*(line if isink else .8)) if lw is None else lw; t=edge(t,al,r,lc if c.mean()>.28 else c*.5,w,.88)
            elif not small: t=edge(t,al,r,lineof(c),.45 if lw is None else lw,.6)
            if a*op>.55 and inner and not small:
                p=blur(np.roll(al,(int(.9*S),int(.55*S)),(0,1)),.75*S)*A[B][...,3]; A[B][...,:3]*=1-(p*inner*op)[...,None]*np.array([.42,.58,.58],np.float32)
            over(A,B,np.clip(t,0,1),al*a*op)
        elif s or tag=='text':
            c,a=(s or f); w=sw*ms
            if tag=='text' or w<.9: t=np.broadcast_to(c,al.shape+(3,)).astype(np.float32)
            else:
                k=mat.get(st.get('stroke','').lower()) or kind(c); con,spec,gl=MAT[k]; t=texture(k,c,al,box,i*7+3); h,_=height(al,w*.5); t=shade(t,normals(h,1.1),con=con,spec=spec*.7,gloss=gl)
                if w>1.7: t=edge(t,al,1,lineof(c),.28,.6)
                p=blur(np.roll(al,(int(.5*S),int(.3*S)),(0,1)),.4*S)*A[B][...,3]; A[B][...,:3]*=1-(p*.3*op)[...,None]*np.array([.38,.62,.62],np.float32)
            over(A,B,np.clip(t,0,1),al*a*op)
    return under(A,sh) if sh else A
def under(A,sh):
    """그림 뒤로 지는 그림자"""
    S=eng.S; al=A[...,3]; B=(slice(None),slice(None)); O=np.zeros_like(A)
    for dx,dy,bl,op in sh: over(O,B,np.array([.33,.12,.10],np.float32),blur(np.roll(al,(int(dy*S),int(dx*S)),(0,1)),bl*S)*op*.55)
    over(O,B,A[...,:3],al); return O
def _mat(tr):
    M=np.eye(3)
    for n,a in re.findall(r'(\w+)\(([^)]*)\)',tr):
        v=[float(x) for x in re.findall(r'-?[\d.]+(?:e-?\d+)?',a)]; T=np.eye(3)
        if n=='translate': T[0,2]=v[0]; T[1,2]=v[1] if len(v)>1 else 0
        elif n=='scale': T[0,0]=v[0]; T[1,1]=v[1] if len(v)>1 else v[0]
        elif n=='rotate':
            q=math.radians(v[0]); T[:2,:2]=[[math.cos(q),-math.sin(q)],[math.sin(q),math.cos(q)]]
        M=M@T
    return M
WALL=[(2.2,3.4,2.2,.8),(.6,1,.6,.6)]; FLOORSH=[(1.4,.9,1.2,.8)]; SOFT=[(.5,.9,.8,.55)]
