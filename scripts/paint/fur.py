"""크게 구운 털 그림에 방과 같은 창문 빛을 비춘다: fur.py <png 폴더> <내보낼 폴더>"""
from eng import *
import sys,glob,os
R=dict(body=34,side=32,loaf=24,ear=8,arm=7,tail=10,puff=12); K=dict(body=1.1,side=1.1,loaf=1.05,ear=.8,arm=1.,tail=.9,puff=1.)
def read(f): a=cv2.imread(f,-1).astype(np.float32)/255; return np.dstack([a[...,2],a[...,1],a[...,0],a[...,3] if a.shape[2]>3 else np.ones(a.shape[:2],np.float32)])
def furlight(t,sz,r,k=1.,warm=1.,con=1.):
    """같은 털에 창문 빛을 비춘다: 큰 덩어리 명암 + 털 한 올의 결 + 털끝 빛"""
    al=t[...,3]; c=t[...,:3]; h_,w_=al.shape
    p=int(3*sz); A=cv2.copyMakeBorder(al,p,p,p,p,cv2.BORDER_CONSTANT); d=cv2.distanceTransform((A>.5).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)[p:-p,p:-p]/(r*sz); d=np.clip(d,0,1); h=blur((np.sqrt(np.maximum(0,1-(1-d)**2))*r*sz).astype(np.float32),.22*r*sz)
    y=lum(c)[...,0]; fill=blur(y*al,1.*sz)/np.maximum(blur(al,1.*sz),.05); det=(y-fill)*al
    n=normals(h+det*.9*sz,1.45*k); nl=(n*L).sum(2); q=np.clip((nl-L[2])*con*.92+.71,0,1)[...,None]; c=np.clip(c+det[...,None]*.35,0,1)
    dark=c*np.array([.93,.80,.73],np.float32); lit=1-(1-c)*(1-np.array([1,.93,.74],np.float32)*.46*warm); o=np.where(q<.6,mix(dark,c,sm(0,.6,q)),mix(c,lit,sm(.6,1,q)))
    b=blur(al,1.3*sz); off=np.roll(b,(int(1.5*sz),int(1.2*sz)),(0,1)); rim=np.clip(al-off,0,1)*al; o=1-(1-o)*(1-np.array([1,.90,.70],np.float32)*(sm(.22,.85,rim)*.55*warm)[...,None])
    bl=np.clip(al-np.roll(b,(-int(1.5*sz),-int(1.2*sz)),(0,1)),0,1)*al; return np.clip(o*(1-bl[...,None]*np.array([.06,.16,.16],np.float32)*.8),0,1)
def one(a):
    f,out=a; n=os.path.basename(f)[:-4]; part=n.split('-')[-1]; sp=n.split('-')[0]; t=read(f); sz=10; X,Y=np.meshgrid((np.arange(t.shape[1],dtype=np.float32)+.5)/sz,(np.arange(t.shape[0],dtype=np.float32)+.5)/sz)
    # 짙은 부위(샴 포인트 등)는 빛을 조금 덜 준다
    m=lum(t[...,:3])[...,0]; m=float((m*t[...,3]).sum()/max(1,t[...,3].sum())); c=furlight(t,sz,R[part],K[part],warm=.55+.45*min(1,m/.75))
    eyes={'body':[(41,67.5-12),(79,67.5-12)],'side':[(95,61-14)]}.get(part,[])
    for ex,ey in eyes: c=c*(1-(np.exp(-(((X-ex)/6.8)**2+((Y-ey)/7.2)**2))*.22)[...,None]*np.array([.35,.72,.78],np.float32))
    if part=='ear' and sp!='cat': k=np.exp(-(((X-t.shape[1]/sz/2)/7)**2+((Y-t.shape[0]/sz*.56)/8)**2))*t[...,3]; c=1-(1-c)*(1-np.array([1,.42,.34],np.float32)*(k*.16)[...,None])
    z=1 if os.environ.get('PAINT_OUT') else 2; webp(down(np.dstack([c,t[...,3]]),t.shape[1]//z,t.shape[0]//z),f'{out}/{n}.webp',84 if z==2 else 92)
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1); fs=sorted(glob.glob(sys.argv[1]+'/*.png'))
    with Pool(4) as p: p.map(one,[(f,sys.argv[2]) for f in fs],chunksize=2)
    print(len(fs),sum(os.path.getsize(f'{sys.argv[2]}/{f}') for f in os.listdir(sys.argv[2]))//1024,'KB')
