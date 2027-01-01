"""칠하기 엔진. 같은 모양에 빛(왼쪽 위 창), 결, 그림자를 입힌다. S=단위(css px)당 픽셀"""
import numpy as np, cv2, skia, threading
S=8
W,H=362*S,232*S
rng=np.random.default_rng(7)
def hx(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
def mix(a,b,t): return a+(b-a)*t
def sm(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def blur(a,s):
    s=max(s,.01)
    if s<32: return cv2.GaussianBlur(a,(0,0),s)
    h,w=a.shape[:2]; q=cv2.GaussianBlur(cv2.resize(a,(max(1,w//4),max(1,h//4)),interpolation=cv2.INTER_AREA),(0,0),s/4); return cv2.GaussianBlur(cv2.resize(q,(w,h),interpolation=cv2.INTER_LINEAR),(0,0),5)
def noise(h,w,sx,sy=None,seed=0):
    """부드러운 얼룩, 평균0 표준편차1"""
    sy=sy or sx; r=np.random.default_rng(seed)
    dx=max(1,int(sx/3)); dy=max(1,int(sy/3))
    a=r.standard_normal((h//dy+8,w//dx+8)).astype(np.float32)
    a=cv2.GaussianBlur(a,(0,0),sigmaX=sx/dx,sigmaY=sy/dy,borderType=cv2.BORDER_REFLECT)
    a=cv2.resize(a,((w//dx+8)*dx,(h//dy+8)*dy),interpolation=cv2.INTER_CUBIC)[:h,:w]
    return (a-a.mean())/(a.std()+1e-6)
def svg(frag,box,scale=S,m=''):
    """box=(x,y,w,h) css → 미리곱 안 한 RGBA 타일"""
    x,y,w,h=box; pw,ph=int(round(w*scale)),int(round(h*scale))
    s=f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{pw}" height="{ph}" viewBox="{x} {y} {w} {h}"><g transform="{m}">{frag}</g></svg>'
    d=skia.SVGDOM.MakeFromStream(skia.MemoryStream.MakeCopy(s.encode()) if hasattr(skia.MemoryStream,'MakeCopy') else skia.MemoryStream(s.encode()))
    a=np.zeros((ph,pw,4),np.uint8); sf=skia.Surface(a); c=sf.getCanvas(); d.setContainerSize(skia.Size(pw,ph)); d.render(c); del c,sf
    a=a.astype(np.float32)/255
    return a
def sil(frag,box,m=''):
    return svg(f'<g fill="#fff">{frag}</g>',box,S,m)[...,3].copy()
def height(al,r,soft=.18):
    d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)/(r*S)
    d=np.clip(d,0,1); h=np.sqrt(np.maximum(0,1-(1-d)**2))*r*S
    return blur(h.astype(np.float32),max(.8,soft*r*S)), d
L=np.array([-.52,-.66,.54],np.float32); L/=np.linalg.norm(L)
Hv=L+np.array([0,0,1]); Hv/=np.linalg.norm(Hv)
def normals(h,k=1.):
    k=k*.62
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8*k; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8*k
    n=np.dstack([-gx,-gy,np.ones_like(h)]); return n/np.linalg.norm(n,axis=2,keepdims=True)
SH=np.array([.74,.55,.55],np.float32); LT=np.array([1.,.95,.78],np.float32)
def lum(c): return (c*np.array([.3,.59,.11],np.float32)).sum(-1,keepdims=True)
def shade(alb,n,amb=.0,con=1.,spec=0.,gloss=30,specc=(1,.98,.92),ao=None,tint=SH):
    """칠: 그늘은 붉고 짙게, 빛은 노랗고 밝게"""
    nl=(n*L).sum(2); t=np.clip((nl-L[2])*con+.62+amb,0,1)[...,None]
    dark=alb*tint+.02; mid=alb; lit=1-(1-alb)*(1-LT*.42)
    c=np.where(t<.62,mix(dark,mid,sm(0,.62,t)),mix(mid,lit,sm(.62,1,t)))
    # 그늘 속 되비침
    rb=np.clip((n*np.array([.5,.62,.2],np.float32)).sum(2)-.42,0,1)[...,None]; c=c+rb*alb*np.array([.42,.27,.2],np.float32)*.6
    if spec: 
        s=np.clip((n*Hv).sum(2),0,1)**gloss; c=mix(c,np.array(specc,np.float32),np.clip(s*spec,0,1)[...,None])
    if ao is not None: c=c*mix(tint,1,ao[...,None])
    return c
def lineof(c): 
    c=np.asarray(c,np.float32); return np.clip(c*np.array([.56,.38,.34],np.float32),0,1)
def edge(c,al,d_r,col,w=.85,a=.8,tl=.45):
    """안쪽으로 스미는 외곽선: 빛 받는 왼쪽 위는 가늘고 옅게"""
    d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)/S
    b=blur(al,1.2*S); gx=cv2.Sobel(b,cv2.CV_32F,1,0); gy=cv2.Sobel(b,cv2.CV_32F,0,1); g=np.sqrt(gx*gx+gy*gy)+1e-6
    facing=np.clip((gx*.62+gy*.78)/g,-1,1) # 1=왼쪽위 가장자리
    ww=w*(1-tl*np.clip(facing,0,1)*.7); k=(1-sm(ww*.55,ww*1.15,d))*a*(1-.35*np.clip(facing,0,1))
    return mix(c,np.asarray(col,np.float32),k[...,None])
class Cv:
    """box=(x,y,w,h) 자리를 담는 판. bg=바탕 밝기"""
    def __init__(s,box=(0,0,362,232),bg=1.): 
        s.o=(int(round(box[0]*S)),int(round(box[1]*S))); s.w,s.h=int(round(box[2]*S)),int(round(box[3]*S)); s.a=np.full((s.h,s.w,3),bg,np.float32)
    def sl(s,box,sh):
        x0,y0=int(round(box[0]*S))-s.o[0],int(round(box[1]*S))-s.o[1]; h,w=sh; W,H=s.w,s.h
        X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x0+w,W),min(y0+h,H)
        if X1<=X0 or Y1<=Y0: return None
        return (slice(Y0,Y1),slice(X0,X1)),(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0))
    def put(s,box,c,al,op=1):
        q=s.sl(box,al.shape); 
        if not q: return
        A,B=q; k=al[B][...,None]*op; s.a[A]=s.a[A]*(1-k)+np.broadcast_to(c,al.shape+(3,))[B]*k
    def mul(s,box,col,al,op=1):
        q=s.sl(box,al.shape)
        if not q: return
        A,B=q; s.a[A]=s.a[A]*(1-al[B][...,None]*op*(1-np.asarray(col,np.float32)))
    def scr(s,box,col,al,op=1):
        q=s.sl(box,al.shape)
        if not q: return
        A,B=q; s.a[A]=1-(1-s.a[A])*(1-al[B][...,None]*op*np.asarray(col,np.float32))
    def shadow(s,box,al,dx,dy,bl,op,col=(.66,.40,.36)):
        p=int(bl*3+2); a=cv2.copyMakeBorder(al,p*S,p*S,p*S,p*S,cv2.BORDER_CONSTANT); a=blur(a,bl*S)
        s.mul((box[0]-p+dx,box[1]-p+dy),col,a,op)
WOODS={}
def wood(h,w,base,dark,ang=0,seed=1,sc=1.,con=1.):
    """나뭇결"""
    if ang: a=wood(w,h,base,dark,0,seed,sc,con); return np.transpose(a,(1,0,2))
    wav=noise(h,w,46*S*sc/4,9*S*sc/4,seed)*1.6*sc*S
    yy=np.arange(h,dtype=np.float32)[:,None]+wav
    ring=np.sin(yy/(1.15*S*sc)+noise(h,w,80*S/4,3*S/4,seed+1)*1.5)*.5+.5
    fine=noise(h,w,14*S*sc/2,.16*S*sc,seed+2); big=noise(h,w,60*S/4,6*S/4,seed+3)
    t=np.clip(.30*ring**2+.13*fine+.13*big+.18,0,1)*con
    return mix(np.asarray(base,np.float32),np.asarray(dark,np.float32),np.clip(t,0,1)[...,None])
def flat(al,c): return np.broadcast_to(np.asarray(c,np.float32),al.shape+(3,)).copy()
def grain(c,a=.018,seed=3,s=.25):
    h,w=c.shape[:2]; return np.clip(c*(1+noise(h,w,s*S,s*S,seed)[...,None]*a),0,1)
def solid(cv,frag,box,alb=None,tex=None,r=2.,k=1.,con=1.,spec=0,gloss=30,line=None,lw=.85,la=.8,m='',bump=None,sh=None,gs=None,amb=0,al=None,ao=None):
    """한 덩어리를 칠해 얹는다"""
    al=sil(frag,box,m) if al is None else al
    if al.max()<.01: return al
    c=flat(al,alb) if tex is None else tex
    if gs is not None: c=c*gs
    h,_=height(al,r)
    if bump is not None: h=h+bump
    c=shade(c,normals(h,k),con=con,spec=spec,gloss=gloss,amb=amb,ao=ao)
    line=lineof(alb if alb is not None else c[al>.5].mean(0)) if line is None else line
    c=edge(c,al,r,line,lw,la) if lw else c
    for q in sh or []: cv.shadow(box,al,*q)
    cv.put(box,np.clip(c,0,1),al); return al
def save(a,p,sc=1.):
    u=(np.clip(a,0,1)*255+.5).astype(np.uint8)[...,::-1]
    if sc!=1: u=cv2.resize(u,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
    cv2.imwrite(p,u)

def sprite(box,fn):
    """fn(cv)를 검은 판과 흰 판에 그려 투명도를 되찾는다 (그림자·빛까지 그대로). 곱하지 않은 RGBA"""
    k,w=Cv(box,0.),Cv(box,1.); fn(k); fn(w); A=np.clip(1-(w.a-k.a),0,1); a=(A.mean(2)+A.max(2))/2; q=np.maximum(a[...,None],.004)
    c=(k.a+np.clip(w.a-1+a[...,None],0,1))/2/q # 밝은 벽과 어두운 벽의 중간에 맞춘다
    g=(c*np.array([.3,.59,.11],np.float32)).sum(2,keepdims=True); c=g+(c-g)*1.05
    return np.dstack([np.clip(np.where(a[...,None]>.004,c,0),0,1),a])
def down(t,w,h):
    p=t.copy(); p[...,:3]*=p[...,3:]; p=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA); p[...,:3]=np.where(p[...,3:]>.004,p[...,:3]/np.maximum(p[...,3:],.004),0); return np.clip(p,0,1)
def webp(t,p,q=86):
    u=(t*255+.5).astype(np.uint8); u=np.dstack([u[...,2],u[...,1],u[...,0],u[...,3]]) if (u[...,3]<255).any() else u[...,2::-1]
    cv2.imwrite(p,u,[cv2.IMWRITE_WEBP_QUALITY,q])
