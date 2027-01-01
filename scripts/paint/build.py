"""앱 그림 굽기: python3 scripts/paint/build.py [이름 일부]
방 물건은 여기서, 나머지는 dump.mjs가 뽑은 평면 그림(src/dev/vector → flat.json)을 items.py가 칠한다.
결과: src/assets/paint/*.webp + box.json (그림이 놓이는 자리. 쓰는 쪽 SVG 좌표)"""
import sys,os,json,re,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from house import *
import scene, house, eng, items, rooms, stage, pencil
from multiprocessing import Pool
OUT=os.environ.get('PAINT_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/assets/paint')
HI=bool(os.environ.get('PAINT_OUT')) # 영상용: 줄이지 않고 그린 크기 그대로 다른 폴더에 내보낸다
J={}
def add(n,box,fn,org=(0,0),k=1.,px=3.,lux=False,q=86): J[n]=(box,fn,org,k,max(px,eng.S) if HI and not n.startswith('pay-') and n[3:] not in stage.BG else px,lux,92 if HI else q)
# 벽·바닥 (CSS 배경)
for k in FLOORS: add('floor-'+k,(0,0,TW,30),lambda c,k=k: floor(c,k))
add('floor-plank',(0,0,TW,30),plank); add('floor-marble',(0,0,TW,30),lambda c: marble(c,False)); add('floor-gold',(0,0,TW,30),lambda c: marble(c,True)); add('carpet',(0,0,TW,16),carpet)
add('wall-light',(0,0,362,202),wlight,px=1.,q=90); add('wall-dots',(0,0,18,18),dots); add('wall-stripe',(0,0,22,40),stripe)
for k,n in dict(d='damask',g='gold',p='palace').items(): add('wall-'+n,(0,0,52,60),lambda c,k=k: stripe(c,k))
add('wains',(0,0,46,56),lambda c: wainscot(c,False)); add('wains-gold',(0,0,46,56),lambda c: wainscot(c,True))
for i,n in enumerate(('pillar','pillar-gold')): add(n,(-5,0,28,206),lambda c,i=i: pillar(c,i))
add('trim',(0,0,14,18),lambda c: trim(c,False)); add('trim-wave',(0,0,14,18),lambda c: trim(c,True))
# 창문
for k in SKY: add('sky-'+k,(0,0,86,58),lambda c,k=k: sky(c,k),org=(-5,-5)); add('hills-'+k,(0,34,86,24),lambda c,k=k: hills(c,k),org=(-5,-5))
for n,a,b_ in(('day','#fff0b0','#ffd866'),('dawn','#ffe0a8','#ffc070'),('late','#ffdf98','#ffb850'),('sunset','#ffc88a','#ff9c50')): add('sun-'+n,(-22,-22,44,44),lambda c,a=a,b_=b_: sun(c,a,b_))
add('moon',(-18,-18,36,36),moon); add('cloud1',(-16,-11,32,20),lambda c: cloud(c,80)); add('window',(114.14,18,114,88),window,org=(122.14,24)); add('beam',(-62,60,214,172),beam,px=1.5)
add('stained',(-44,28,88,63),stained); add('window-gold',(-54,18,108,82),gtrim)
add('clock',(285,16,46,48),clock,org=(289.7,20),k=1/.9)
# 액자·선반
for s_,lx in(('',False),('-gold',True)):
    add('frame-ham'+s_,(225,14,56,64),lambda c: pictures(c,'ham'),org=(252,0),lux=lx)
    for k in('seed','heart'): add(f'frame-{k}{s_}',(81,23,38,38),lambda c,k=k: pictures(c,k),org=(98.14,36),lux=lx)
    add('board'+s_,(219,81,70,18),lambda c: shelf(c,'board'),org=(252,84),lux=lx); add('bracket'+s_,(268,84,20,18),lambda c: shelf(c,'brk'),org=(275.78,84),lux=lx)
    add('shelf-plant'+s_,(220,55,30,33),lambda c: shelf(c,'plant'),org=(233.22,84),lux=lx); add('shelf-book'+s_,(258,64,28,24),lambda c: shelf(c,'book'),org=(267.78,84),lux=lx)
    for p in('stand','spokes','hub'): add(f'wheel-{p}{s_}',(-4,-2,130,116) if p=='stand' else (0,2,100,100) if p=='spokes' else (40,42,24,24),lambda c,p=p: wheel_back(c,p),lux=lx)
    for p in('ring','knobs'): add(f'wheel-{p}{s_}',(0,2,100,100),lambda c,p=p: wheel_front(c,p),lux=lx)
add('frame-crown',(225,14,56,64),lambda c: pictures(c,'ham',True),org=(252,0),lux=True)
# 계절
add('cord-xmas',(0,0,362,36),cord); add('cord',(0,0,362,36),lambda c: cord(c,'#7a4f34','#c0936a'))
for i,c_ in enumerate(('#e8504b','#ffc93f','#4aa3e8','#5bc27a','#ff8fb0')): add(f'bulb{i}',(-16,-8,32,34),lambda c,c_=c_: bulb(c,c_)); add(f'flag{i}',(-9,-3,20,19),lambda c,c_=c_: flag(c,c_))
add('wreath',(44,26,48,54),wreath,org=(66,48)); add('web',(0,0,74,74),web); add('bat',(-16,-10,32,20),bat); add('pumpkin',(-16,-16,32,30),lambda c: pumpkin(c,False)); add('pumpkin-lit',(-16,-16,32,30),lambda c: pumpkin(c,True)); add('sunrise',(-26,-22,54,38),sunrise); add('lantern',(-12,-2,24,30),lambda c: lantern(c,False)); add('lantern-lit',(-12,-2,24,30),lambda c: lantern(c,True)); add('saekdong',(-4,-2,14,20),saekdong)
# 집 단계
for k in CUR: add('curtain-'+k,(-70,12,140,100),lambda c,k=k: curtain(c,k))
for i,n in enumerate(('flowers','flowers-gold')): add(n,(-46,-14,92,32),lambda c,i=i: flowerbox(c,i))
add('crown',(-22,-14,46,34),lambda c: put(c,under(paint(CROWN,(-22,-14,46,34),mat=JW),WALL),(-22,-14,46,34))); add('chandelier',(-34,-2,70,52),chandelier); add('crystal',(-3,-1,6,9),drop_); add('candle',(-4,-2,8,16),candle); add('candle-flame',(-7,-9,14,15),cflame)
for k in('brick','marble','gold'): add('fire-'+k,(-42,32,84,70),lambda c,k=k: fireplace(c,k))
add('flame',(-22,70,44,31),lambda c: flame(c,0)); add('flame-in',(-12,82,24,19),lambda c: flame(c,1))
add('statue',(-14,-32,28,36),statue); add('chest',(-16,-26,32,30),chest); add('persian',(-94,-13,188,28),persian); add('rug',(-86,-14,172,30),rug); add('goldpile',(-20,-14,40,22),goldpile); add('headboard',(-46,18,94,82),headboard); add('banner',(-15,-2,32,58),banner); add('throne',(16,-30,60,96),throne)
# 가구
add('table',(-4,46,108,58),lambda c: desk(c,'table')); add('laptop',(16,30,62,30),lambda c: desk(c,'laptop')); add('mug',(66,36,26,24),lambda c: desk(c,'mug')); add('deco-plant',(-3,11,34,46),lambda c: desk(c,'plant')); add('chair',(20,16,54,48),chair); add('shelf-today',(-27,-3,58,18),tshelf)
add('bowl',(-3,-3,54,28),bowl); add('bowl-gold',(-3,-9,54,34),lambda c: bowl(c,True))
NB='NEST_BACK'; NF='NEST_FRONT'
NEST=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nest.json')))
add('nest-back',(-4,4,98,36),lambda c: cotton(c,NEST['back'],3,'#fbf3e8','#ecdcc8')); add('nest-front',(-4,20,98,20),lambda c: cotton(c,NEST['front'],4))
add('nest-back-royal',(-4,4,98,36),lambda c: cotton(c,NEST['back'],3,'#d3b4f2','#a981d8','#8a5fc0','#f2e4ff','#8f68c4')); add('nest-front-royal',(-4,20,98,20),lambda c: (cotton(c,NEST['front'],4,'#ab7cdf','#8452c0','#5f3796','#d9b8fa','#6a3ea6'),g(c,'<path d="M8 33 Q45 39 82 33" fill="none" stroke="#f2c14e" stroke-width="1.8" stroke-dasharray="3 2.4" stroke-linecap="round"/>',(-4,20,98,20))))
# 돈
for u,(a,b_,ink) in {1000:('#a9cdf0','#d6e8fa','#4d7bad'),5000:('#f5b48a','#fcdcc4','#b8673a'),10000:('#a5d8a6','#d6efd2','#4c9158'),50000:('#f4cf6a','#fcebb8','#a97a1f')}.items():
    for i in range(6): add(f'note{u}-{i}',(-16,-10,32,20),lambda c,a=(b_ if i%3==0 else a),ink=ink,i=i: note(c,a,ink,i+2),px=3.4)
add('coin',(-9,-7,18,17),lambda c: coinp(c,0,0,None),px=3.6)
for k in('office','cafe','garden','camp','beach'): add('room-'+k,rooms.B_,getattr(rooms,'r_'+k),px=2.4,q=82)
for k in stage.BG: add('st-'+k,stage.BX,None,px=stage.P,q=82)
for n,d in stage.SPR.items(): add(n,d['box'],None,px=d['px'],q=86)
for n,(b_,_,px,_2) in pencil.P.items(): add(n,b_,None,px=px,q=84)
RAW=set()
for n,(b_,fn) in items.FACE.items(): add(n,b_,lambda b,fn=fn: fn(b),px=6. if n.startswith(('eye','nose','beak')) else 5.); RAW.add(n)
for d in items.FLAT: add(d['n'],tuple(d['b']),lambda b,d=d: items.flatjob(d),px=d['px'],q=84); RAW.add(d['n'])
def run(n):
    box,fn,org,k,px,lux,q=J[n]; scene.LUX=lux
    if n.startswith('pay-'):
        try: t=pencil.job(n)
        finally: eng.S=S
        w,h=int(round(box[2]*px)),int(round(box[3]*px)); webp(down(t,w,h),f'{OUT}/{n}.webp',q); return n,[round(v,2) for v in box],None
    try: t=stage.job(stage.SPR[n]) if n in stage.SPR else np.dstack([(lambda c:(c,np.ones(c.shape[:2],np.float32)))(stage.bg(n[3:]))[i] for i in(0,1)]) if n.startswith('st-') else fn(box) if n in RAW else sprite(box,fn)
    except Exception as e: import traceback; return n,None,traceback.format_exc()
    w,h=int(round(box[2]*px)),int(round(box[3]*px)); webp(down(t,w,h),f'{OUT}/{n}.webp',q); return n,[round((box[0]-org[0])*k,2),round((box[1]-org[1])*k,2),round(box[2]*k,2),round(box[3]*k,2)],None
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); t0=time.time(); want=sys.argv[1:]; ns=[n for n in J if not want or any(n.startswith(w) for w in want)]; ns.sort(key=lambda n:-J[n][0][2]*J[n][0][3]); bp=f'{OUT}/box.json'; B=json.load(open(bp)) if os.path.exists(bp) else {}
    cv2.setNumThreads(1)
    with Pool(4) as p:
        for n,b,e in p.imap_unordered(run,ns):
            if e: print('!!',n,e)
            else: B[n]=b
    if any(n.startswith('pay-') for n in ns):
        for n,fn in(('pay-page',pencil.page),('pay-grain',pencil.grain_)): t,b,px=fn(); webp(t,f'{OUT}/{n}.webp',84); B[n]=list(b)
    if not HI and any(n.startswith('st-') for n in ns): # 배경 바깥을 이어 칠할 색
        E={k:['#%02x%02x%02x'%tuple(int(v) for v in r[::-1]) for r in(lambda a:(a[:4].mean((0,1)),a[-4:].mean((0,1))))(cv2.imread(f'{OUT}/st-{k}.webp'))] for k in stage.BG}; json.dump(E,open(f'{OUT}/stage.json','w'),separators=(',',':'))
    json.dump(dict(sorted(B.items())),open(bp,'w'),separators=(',',':')); print(len(ns),round(time.time()-t0,1),'s',sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))//1024,'KB')
