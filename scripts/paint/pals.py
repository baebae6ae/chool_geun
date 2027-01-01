"""작은 친구들·통째로 쓰는 옷에 방과 같은 빛을 입힌다: pals.py <png 폴더> <public/fur>"""
from fur import *
import json
def rel(t,sz,r,con=1.,warm=1.,lines=True):
    """이미 그린 그림을 같은 빛으로 다시 칠한다. 짙은 선으로 나뉜 칸마다 부풀리고, 글씨와 선은 또렷하게 둔다"""
    al=t[...,3]; c=np.clip(t[...,:3],0,1); y=lum(c)[...,0]; loc=blur(y*al,1.6*sz)/np.maximum(blur(al,1.6*sz),.05); thin=((y<loc*.74)&(y<.55)&(al>.5)).astype(np.uint8); e=int(3.4*sz)|1; thin=(thin>0)&(cv2.dilate(cv2.morphologyEx(thin,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(e,e))),np.ones((5,5),np.uint8))==0)
    if not lines: thin=thin&False
    reg=cv2.morphologyEx((~(thin|(al<.5))).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); k=r*.45
    d=np.clip(cv2.distanceTransform(reg,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)/(k*sz),0,1); h1=blur(np.sqrt(1-(1-d)**2).astype(np.float32)*k*sz,.26*r*sz)
    D=np.clip(cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,cv2.DIST_MASK_PRECISE)/(r*sz),0,1); h2=blur(np.sqrt(1-(1-D)**2).astype(np.float32)*r*sz,.2*r*sz)
    fill=blur(y*al,.8*sz)/np.maximum(blur(al,.8*sz),.05); dt=np.clip((y-fill)*al,-.12,.12); n=normals(h2*1.05+h1*.6+dt*.9*sz,1.55); q=np.clip(((n*L).sum(2)-L[2])*con*1.05+.72,0,1)[...,None]
    dark=c*np.array([.88,.73,.71],np.float32); lit=1-(1-c)*(1-np.array([1,.94,.78],np.float32)*.46*warm); o=np.where(q<.6,mix(dark,c,sm(0,.6,q)),mix(c,lit,sm(.6,1,q)))
    b=blur(al,1.2*sz); rim=np.clip(al-np.roll(b,(int(1.5*sz),int(1.2*sz)),(0,1)),0,1)*al; o=1-(1-o)*(1-np.array([1,.92,.75],np.float32)*(sm(.25,.85,rim)*.45*warm)[...,None])
    bl=np.clip(al-np.roll(b,(-int(1.5*sz),-int(1.2*sz)),(0,1)),0,1)*al; o=o*(1-bl[...,None]*np.array([.08,.20,.20],np.float32)*.8)
    edge_=1-sm(1.2*sz,2.2*sz,cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)); ink=blur(thin.astype(np.float32),.18*sz)*(1-edge_); o=mix(o,c*.97,(np.clip(ink*1.3,0,1)*.9)[...,None]) # 얼굴·글씨 선
    return np.dstack([np.clip(o,0,1),np.where(al>.02,al,0)])
def one(a):
    f,out,w=a; n=os.path.basename(f)[:-4]; t=read(f); wear=n.startswith('wear'); hair='toupee' in n
    t=rel(t,t.shape[1]/(96 if hair else 140 if '-side' in n or '-loaf' in n else 120),14 if hair else 30 if wear else 24,.9 if wear else 1.,.5 if hair else .22 if 'card' in n else 1.,lines='card' not in n); h=int(round(t.shape[0]/t.shape[1]*w)); webp(down(t,w,h),f"{out}/{n.replace('__','/')}.webp",87)
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1); raw,out=sys.argv[1:3]; W_=json.load(open(raw+'/width.json'))
    with Pool(4) as p: p.map(one,[(f'{raw}/{k}.png',out,w) for k,w in W_.items()],chunksize=1)
    print('→',out)
