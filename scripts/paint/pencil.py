"""월급날 다이어리: 같은 그림을 색연필로 칠하고 볼펜으로 따라 그린다 (pay-*).
색은 종이 결(오목한 데는 색이 덜 묻는다) + 한 방향 빗금 + 그늘 쪽 덧칠, 선은 살짝 떨리고 힘이 들쭉날쭉한 남색 볼펜"""
from gen import *
import eng
S=4; PAPER=np.array([1.,.992,.968],np.float32); PEN='#3a3a6a'
def n_(h,w,sx,sy,seed): return noise(h,w,sx*S,sy*S,seed)
_T={}
def tooth(h,w):
    """종이 결. 모든 그림이 같은 결을 쓴다"""
    if (h,w) not in _T: _T[h,w]=n_(h,w,.55,.55,91)*.62+n_(h,w,1.3,1.3,92)*.38
    return _T[h,w]
def hatch(h,w,ang,gap,seed):
    """빗금: 0~1, 1이 진한 획"""
    Y,X=np.mgrid[0:h,0:w].astype(np.float32)/S; c,s=math.cos(ang),math.sin(ang); u=X*c+Y*s; v=-X*s+Y*c
    m=n_(h,w,26,26,seed); k=v/gap+m*.55; i=np.floor(k); r=(np.sin(i*91.7+seed)*43758.5)%1; f=k-i; a=np.exp(-((f-.5)/(.27+.10*r))**2)
    L_=cv2.remap(noise(600,1400,30,2.2,seed+5),((u+60)*3)%1390,(i*5%590).astype(np.float32),cv2.INTER_LINEAR); return np.clip(a*(.72+.28*r)+L_*.16,0,1)
def wob(a,amp,seed,sc=11):
    h,w=a.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype(np.float32); return cv2.remap(a,X+n_(h,w,sc,sc,seed)*amp*S,Y+n_(h,w,sc,sc,seed+1)*amp*S,cv2.INTER_LINEAR)
def draw(frag,box,ang=-.62,amp=.55,pen=True,base=.97,gap=2.2,shadow=True,seed0=0,dens=1.):
    H,W=int(round(box[3]*S)),int(round(box[2]*S)); A=np.zeros((H,W,4),np.float32); B=(slice(None),slice(None)); T=tooth(H,W); PENC=hx(PEN)
    for i,(tag,geo,txt,st,tr,op,cls) in enumerate(leaves(frag)):
        f=col(st.get('fill','none' if st.get('stroke','none')!='none' else '#000')); s=col(st.get('stroke','none')); at=' '.join(f'{k}="{v}"' for k,v in st.items() if k not in('fill','stroke','fill-opacity'))
        el=lambda fc,sc: f'<{tag} {geo} {at} fill="{fc}" stroke="{sc}"'+(f'>{txt}</{tag}>' if tag=='text' else '/>'); sd=seed0+i*13+5
        flat=lambda fc,sc: wob(svg(el(fc,sc),box,S,tr)[...,3].copy(),amp,seed0+1) # 한 그림은 같이 떨린다
        if f:
            al=flat('#fff','none'); c,a=f
            if al.max()<.1: f=None
        if f:
            d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)/S; mx=max(d.max(),.01); white=c.min()>.93
            over(A,B,PAPER,al*base*a*op)
            X,Y=np.meshgrid((np.arange(W)+.5)/S,(np.arange(H)+.5)/S); ys,xs=np.where(al>.5); u=(X-xs.min()/S)/max(1,(xs.max()-xs.min())/S); v=(Y-ys.min()/S)/max(1,(ys.max()-ys.min())/S); sh=np.clip((u*.45+v*.75-.42)*1.5,0,1)
            if white: # 흰 것은 종이 그대로 두고 그늘만 살짝
                q=np.clip(hatch(H,W,ang,gap,sd)*sm(.25,1,sh)*.30*(T*.5+.7),0,1); over(A,B,np.array([.62,.66,.82],np.float32),(q*al*a*op).astype(np.float32)); 
            elif c.max()<.42: # 짙은 색은 꾹꾹 눌러 칠한다
                q=np.clip(.88+hatch(H,W,ang,gap,sd)*.12-sm(.5,2,-T)*.34,0,1); over(A,B,c,(q*al*a*op).astype(np.float32))
            else:
                ed=(1-sm(0,min(5,mx*.7),d)); h1=hatch(H,W,ang,gap,sd); h2=hatch(H,W,ang+.95,gap*1.1,sd+3); q=np.clip((.60+h1*.34+ed*.14)*dens,0,1)*(1-sm(.45,2.0,-T)*.62); mess=al*sm(0,1,d/.9+.35+n_(H,W,1.2,1.2,sd)*.25)
                deep=c*np.array([.80,.66,.70],np.float32); lo=mix(c,1,.10); over(A,B,lo.astype(np.float32),(q*mess*a*op).astype(np.float32)); over(A,B,deep.astype(np.float32),(np.clip(h2*sm(.18,.95,sh)*.62+h1*ed*.18,0,1)*(1-sm(.3,1.7,-T)*.7)*mess*a*op).astype(np.float32))
                hi=np.clip(sm(.55,1.,1-np.hypot((u-.30)/.55,(v-.24)/.42)),0,1); over(A,B,PAPER,(hi*.42*(.6+.4*sm(-1,1,T))*mess*a*op).astype(np.float32)) # 덜 칠한 밝은 자리
        if s:
            al=flat('none','#fff'); c,a=s; w=float(st.get('stroke-width',1)); ink=np.abs(c-PENC).sum()<.12 or c.max()<.45
            if ink:
                p=np.clip(.90+n_(H,W,7,7,sd)*.10-sm(1.1,2.2,-T)*.30,0,1); al2=np.clip(al*1.0,0,1); over(A,B,np.clip(PENC*(1+n_(H,W,3,3,sd)[...,None]*.05),0,1).astype(np.float32),(al2*p*a*op).astype(np.float32))
            else:
                q=np.clip(.95-sm(.35,1.9,-T)*.62,0,1); over(A,B,c,(al*q*a*op).astype(np.float32))
    if shadow: # 종이에 눌린 연필 가루
        al=A[...,3]; O=np.zeros_like(A); k=blur(np.roll(al,(int(3.2*S),int(2.4*S)),(0,1)),2.6*S); over(O,B,np.array([.36,.34,.50],np.float32),(k*.16).astype(np.float32)); over(O,B,A[...,:3],al); return O
    return A
K=f'stroke="{PEN}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'; K3=K.replace('"5"','"3"'); K4=K.replace('"5"','"4"')
P={}
def add(n,box,f,px=2.,**k): P['pay-'+n]=(box,f,px,k)
# 동전: 앉은 동전(기울어진 원 + 두께). 밑선만 있는 것 위에 칠한 것을 겹쳐 색이 차오르게 한다
CO='<path d="M-29 1 V7 C-29 17 -16 25 0 25 C16 25 29 17 29 7 V1Z" fill="#e0a02c" {0}/><ellipse cy="0" rx="29" ry="17.5" fill="#ffd452" {0}/><ellipse cy="0" rx="20.5" ry="11.4" fill="none" stroke="#c98a1c" stroke-width="2.6"/><path d="M-9 -5.4 l4.6 10.4 l4.4 -8.6 l4.4 8.6 l4.6 -10.4 M-11.4 -.9 h22.8" fill="none" stroke="#a86c10" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>'.replace('{0}',K4)
add('coin',(-36,-25,72,58),CO,2.4,amp=.35,gap=1.7); add('coin-line',(-36,-25,72,58),re.sub(r'fill="#[0-9a-f]+"','fill="#ffffff"',CO).replace('#c98a1c','#9a9ac0').replace('#a86c10','#9a9ac0'),2.4,amp=.35,gap=1.7)
# 말풍선 알림
add('ding',(-10,-10,320,200),f'<path d="M26 4 H272 Q294 4 294 26 V122 Q294 144 272 144 H80 L20 178 L40 144 H26 Q4 144 4 122 V26 Q4 4 26 4Z" fill="#fff" {K}/><path d="M248 24 q14 0 14 15 q0 12 6 17 h-40 q6 -5 6 -17 q0 -15 14 -15z" fill="#ffcf4a" {K3}/><path d="M243 60 q5 7 10 0" fill="none" {K3}/><path d="M218 30 q-7 9 -2 20 M279 30 q7 9 2 20" fill="none" stroke="#e0533d" stroke-width="4" stroke-linecap="round"/>')
ST='M0 -19 C2 -7 7 -2 19 0 C7 2 2 7 0 19 C-2 7 -7 2 -19 0 C-7 -2 -2 -7 0 -19Z'
add('star',(-26,-26,52,52),f'<path d="{ST}" fill="#ffd84a" {K3}/>',2.4,amp=.3,gap=1.6,shadow=False)
add('bag',(-30,-34,60,66),f'<path d="M-9 -14 C-28 -4 -27 24 -14 27 H14 C27 24 28 -4 9 -14Z" fill="#e8b04a" {K4}/><path d="M-9 -14 C-14 -24 -13 -29 -5 -25 C-2 -30 3 -30 5 -25 C13 -29 14 -24 9 -14Z" fill="#f2c56a" {K4}/><path d="M-11 -14 H11" stroke="#b5503a" stroke-width="5" stroke-linecap="round"/><path d="M-9 1 l4.6 13 l4.4 -10.5 l4.4 10.5 l4.6 -13 M-11.5 7 h23" fill="none" stroke="#7a4a1c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',2.6,amp=.35,gap=1.7)
add('shadow',(-140,-26,280,52),'',fn='shadow')
# 청구서: 색 띠 + 화난 얼굴
for n,c in dict(card='#e0533d',rent='#3b7be2',phone='#2fa463',sub='#9a5bd6').items(): add('bill-'+n,(-12,-12,290,150),f'<rect x="4" y="4" width="252" height="112" rx="8" fill="#fff" {K}/><path d="M7 12 Q7 7 12 7 H248 Q253 7 253 12 V31 H7Z" fill="{c}"/><path d="M6 32 H254" {K3}/><path d="M196 80 l22 9 M246 80 l-22 9" {K}/><circle cx="208" cy="97" r="4.4" fill="{PEN}"/><circle cx="234" cy="97" r="4.4" fill="{PEN}"/><path d="M214 108 q7 -6 14 0" fill="none" {K3}/>')
# 장바구니
add('phone',(416,236,262,400),f'<rect x="430" y="250" width="220" height="360" rx="30" fill="#8fa3c8" {K}/><rect x="446" y="280" width="188" height="290" rx="12" fill="#fff" {K3}/><path d="M508 265 h56" stroke="{PEN}" stroke-width="6" stroke-linecap="round"/><circle cx="540" cy="590" r="9" fill="#fff" {K3}/><path d="M460 306 h22 l7 34 h34 l7 -25 h-44" fill="none" {K4}/><circle cx="494" cy="350" r="4" fill="{PEN}"/><circle cx="517" cy="350" r="4" fill="{PEN}"/>'+''.join(f'<rect x="462" y="{y}" width="26" height="26" rx="4" fill="{c}" {K3}/><path d="M500 {y+8} h{w} M500 {y+19} h{w*.55}" stroke="#a9b5cf" stroke-width="6" stroke-linecap="round"/>' for y,c,w in((370,'#ffb39a',104),(408,'#a8dcb0',84),(446,'#ffd97a',112)))+f'<path d="M548 318 h60 M548 334 h38" stroke="#a9b5cf" stroke-width="7" stroke-linecap="round"/>')
add('pay-btn',(-84,-38,168,80),f'<rect x="-74" y="-28" width="148" height="56" rx="14" fill="#e0533d" {K4}/>')
for i,c in enumerate(('#d9a86c','#e3b77c','#cf9c5e','#dcae73','#d4a265','#e8c08a')): add(f'box{i}',(-10,-10,148,124),f'<rect x="3" y="3" width="118" height="94" rx="6" fill="{c}" {K}/><path d="M55 4 h14 v92 h-14z" fill="#f6e3b8"/><path d="M4 27 H55 M69 27 H120" {K3} opacity=".55"/><rect x="18" y="47" width="88" height="36" rx="4" fill="#fff" {K3}/><path d="M12 12 l7 -4 M12 18 l12 -7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',seed0=i*31)
# 지폐
add('note',(-8,-8,168,92),f'<rect x="3" y="3" width="144" height="68" rx="6" fill="#a9dcb0" {K4}/><rect x="11" y="11" width="128" height="52" rx="3" fill="none" stroke="#3f8f57" stroke-width="2.4"/><circle cx="75" cy="37" r="19" fill="#eaf7e8" stroke="#3f8f57" stroke-width="3.4"/><path d="M65 29 l5.4 16 l4.6 -11 l4.6 11 l5.4 -16 M62 37 h26" fill="none" stroke="#2f7a46" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 22 h14 M22 52 h14 M114 22 h14 M114 52 h14" stroke="#3f8f57" stroke-width="3.4" stroke-linecap="round"/>')
add('wind',(-10,-36,270,72),'<path d="M0 0 q60 -26 120 0 t120 0" fill="none" stroke="#8fb0d6" stroke-width="6" stroke-linecap="round"/><path d="M26 16 q48 -18 92 -2" fill="none" stroke="#a9c4e2" stroke-width="4.4" stroke-linecap="round"/>',shadow=False)
# 열차 (선로 y=0, 기관차 왼쪽 끝 x=0)
W_=lambda x,r: f'<circle cx="{x}" cy="4" r="{r}" fill="#dfe5f0" {K}/><circle cx="{x}" cy="4" r="{r*.36}" fill="{PEN}"/>'
add('engine',(-26,-160,196,190),f'<path d="M-12 -6 l16 -22 v22z" fill="#e0533d" {K4}/><rect x="26" y="-124" width="26" height="46" fill="#5d7bb0" {K}/><path d="M20 -128 h38 v10 h-38z" fill="#e0533d" {K4}/><rect x="0" y="-80" width="150" height="80" rx="12" fill="#6f8fc8" {K}/><rect x="70" y="-138" width="74" height="64" rx="6" fill="#88a6d8" {K}/><path d="M62 -140 h90 v10 h-90z" fill="#e0533d" {K4}/><rect x="86" y="-120" width="42" height="30" rx="4" fill="#fff3b0" {K3}/><path d="M6 -26 H146" stroke="#ffd452" stroke-width="6"/><circle cx="12" cy="-56" r="8" fill="#ffe27a" {K3}/>'+W_(30,16)+W_(110,16))
for i,c in enumerate(('#e0533d','#3b7be2','#e8a23a','#2fa463','#9a5bd6')): add(f'car{i}',(-16,-92,136,122),f'<path d="M-8 -30 h8" {K}/><rect x="0" y="-80" width="104" height="80" rx="8" fill="#fff" {K}/><path d="M3 -72 Q3 -77 8 -77 H96 Q101 -77 101 -72 V-57 H3Z" fill="{c}"/><path d="M2 -56 H102" {K3}/><path d="M10 -8 H94" stroke="{c}" stroke-width="5" stroke-linecap="round"/>'+W_(24,14)+W_(80,14),seed0=i*17)
add('puff',(-32,-30,64,60),f'<path d="M-20 12 C-30 8 -27 -8 -16 -8 C-15 -21 4 -24 9 -13 C22 -17 28 0 19 6 C20 17 6 20 0 14 C-6 20 -17 20 -20 12Z" fill="#fff" {K3}/>',shadow=False)
add('track',(-60,-12,840,34),f'<path d="M-40 0 H760" {K}/>'+''.join(f'<path d="M{i*50-24} 4 l-3 12" stroke="#a9744a" stroke-width="7" stroke-linecap="round"/>' for i in range(17)),shadow=False)
# 플렉스: 영수증 (다 나온 길이 686)
RL=686
add('receipt',(-6,0,232,696),f'<path d="M4 -8 V{RL-10} '+' '.join(f'L{4+(i+.5)*19.3} {RL-(10 if i%2 else 0)}' for i in range(11))+f' L216 {RL-10} V-8Z" fill="#fff" {K4}/>')
add('printer',(404,-94,296,130),f'<rect x="420" y="-74" width="260" height="84" rx="14" fill="#a9bbdc" {K}/><path d="M434 -58 h120 M434 -46 h74" stroke="#fff" stroke-width="6" stroke-linecap="round"/><rect x="436" y="-8" width="228" height="13" rx="6" fill="{PEN}"/>')
for n,c in(('on','#35b56a'),('off','#e0533d')): add('led-'+n,(-16,-16,32,32),f'<circle r="9" fill="{c}" {K3}/><circle cx="-3" cy="-3" r="2.4" fill="#fff"/>',2.4,shadow=False,amp=.2)
# 돼지 저금통
def pig(eye): return ''.join(f'<path d="M{x-13} -40 h26 v32 q0 8 -8 8 h-10 q-8 0 -8 -8z" fill="#f59ab2" {K}/>' for x in(-60,-22,22,60))+f'<path d="M108 -108 q24 -8 16 13 q-9 15 11 13" fill="none" {K}/><path d="M30 -172 l22 -38 l16 46z" fill="#f59ab2" {K}/><ellipse cx="0" cy="-100" rx="112" ry="82" fill="#fbb6c9" {K}/><path d="M-66 -164 l-12 -42 l44 20z" fill="#f59ab2" {K}/><path d="M-64 -176 l-5 -17 l17 8z" fill="#ffd9e2"/><rect x="-26" y="-180" width="52" height="11" rx="5" fill="{PEN}"/><ellipse cx="-104" cy="-96" rx="26" ry="30" fill="#f79db4" {K}/><ellipse cx="-111" cy="-105" rx="4.4" ry="6" fill="{PEN}"/><ellipse cx="-111" cy="-86" rx="4.4" ry="6" fill="{PEN}"/>'+eye+'<path d="M-52 -96 l6 9 M-42 -98 l6 9 M-32 -98 l6 9" stroke="#f0708f" stroke-width="4" stroke-linecap="round"/><path d="M-76 -66 q10 9 22 4" fill="none" '+K4+'/><path d="M30 -52 C52 -58 74 -74 84 -96" fill="none" stroke="#e8879f" stroke-width="4" stroke-linecap="round"/>'
add('pig',(-146,-220,298,232),pig(f'<circle cx="-58" cy="-126" r="9.6" fill="{PEN}"/><circle cx="-55" cy="-130" r="3.4" fill="#fff"/>')); add('pig-zz',(-146,-220,298,232),pig(f'<path d="M-68 -126 q10 9 20 0" fill="none" {K}/>'))
add('burst',(-10,-8,64,16),f'<path d="M0 0 H42" stroke="{PEN}" stroke-width="6.4" stroke-linecap="round"/>',shadow=False)
def page():
    """공책 종이: 840 x 708 (줄 간격 59 x 12) 위아래로 이어진다"""
    px=1.6; H,W=int(708*px),int(840*px); Y,X=np.mgrid[0:H,0:W].astype(np.float32); X/=px; Y/=px
    c=np.ones((H,W,3),np.float32)*np.array([1.,.991,.964],np.float32); q=np.fft.fft2(np.random.default_rng(5).standard_normal((H,W))); fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.fftfreq(W)[None,:]
    def tile(s1,s2=None): a=np.real(np.fft.ifft2(q*np.exp(-2*(np.pi**2)*((fx*s1*px)**2+(fy*(s2 or s1)*px)**2)))).astype(np.float32); return a/a.std()
    c=c*(1+tile(.5)[...,None]*.0075+tile(1.6)[...,None]*.006+tile(40)[...,None]*.005); fb=tile(7,.35); c=c*(1-(sm(2.2,3.2,fb)*.05)[...,None]) # 섬유
    w=tile(50,1)*.25; d=np.abs((Y+w-58)%59); d=np.minimum(d,59-d); a=(1-sm(.75,1.55,d))*(.80+.10*tile(4,1)-.16*sm(.8,2,tile(.6))); c=c*(1-np.clip(a,0,1)[...,None])+hx('#a9c8ea')*np.clip(a,0,1)[...,None]
    d=np.abs(X-139.5+tile(1,50)*.2); a=(1-sm(.9,1.8,d))*(.82+.10*tile(1,4)); c=c*(1-np.clip(a,0,1)[...,None])+hx('#f09a9a')*np.clip(a,0,1)[...,None]
    return np.dstack([np.clip(c,0,1),np.ones((H,W),np.float32)]),(0,0,840,708),px
def grain_():
    """그림 위에 덮는 종이 결: 종이색 점이라 빈 종이에서는 안 보이고, 그림에서만 색연필처럼 색이 비어 보인다"""
    n=640; q=np.fft.fft2(np.random.default_rng(9).standard_normal((n,n))); fy=np.fft.fftfreq(n)[:,None]; fx=np.fft.fftfreq(n)[None,:]; F=lambda s1,s2: (lambda a:a/a.std())(np.real(np.fft.ifft2(q*np.exp(-2*np.pi**2*((fx*s1)**2+(fy*s2)**2)))).astype(np.float32))
    Y,X=np.mgrid[0:n,0:n].astype(np.float32); st=np.sin((X*3+Y*5)*2*np.pi/n*12+F(60,60)*1.2)*.5+.5; t=F(1.5,1.5)*.7+F(3.4,3.4)*.5; a=sm(.35,1.9,t+st*.55-.2)*.36; return np.dstack([np.broadcast_to(PAPER,(n,n,3)),a.astype(np.float32)]),(0,0,360,360),n/360
def shadow_(box):
    H,W=int(box[3]*S),int(box[2]*S); X,Y=np.meshgrid(box[0]+(np.arange(W)+.5)/S,box[1]+(np.arange(H)+.5)/S); d=np.hypot(X/122,Y/17)+n_(H,W,5,5,3)*.05; q=(1-sm(.70,1.06,d))*hatch(H,W,-.25,3.0,7)*(1-sm(.3,1.8,-tooth(H,W))*.6); A=np.zeros((H,W,4),np.float32); over(A,(slice(None),slice(None)),np.array([.42,.40,.56],np.float32),(q*.55).astype(np.float32)); return A
def job(n):
    eng.S=S; box,f,px,k=P[n]; k=dict(k); return shadow_(box) if k.pop('fn',None) else draw(f,box,**k)
