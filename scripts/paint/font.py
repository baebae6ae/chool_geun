"""월급날 손글씨 글꼴을 쓰는 글자만 담아 만든다: python3 scripts/paint/font.py <Gaegu Bold 전체 ttf>
대사를 바꿔서 payday.test가 '글꼴에 없는 글자'라고 하면 다시 돌린다 (원본: npm @fontsource/gaegu, OFL)"""
import sys,os,math
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/'); OUT=R+'assets/fonts/gaegu-diary'
t=''.join(open(R+f).read() for f in('components/payday/PaydayCinema.tsx','components/payday/episodes.tsx','components/payday/kit.tsx','domain/paydayCinema.ts'))
f=TTFont(sys.argv[1]); cm=f.getBestCmap(); gs=f.getGlyphSet(); want={c for c in t if '가'<=c<='힣' or 'ㄱ'<=c<='ㅣ'}|set(map(chr,range(32,127)))
def put(ch,name,pen,w):
    g=pen.glyph(); g.recalcBounds(f['glyf']); f['glyf'][name]=g; f['hmtx'][name]=(w,g.xMin)
    if name not in f.getGlyphOrder(): f.setGlyphOrder(f.getGlyphOrder()+[name])
    for s in f['cmap'].tables:
        if s.isUnicode(): s.cmap[ord(ch)]=name
    want.add(ch)
dot=cm[ord('.')]; w=f['hmtx'][dot][0]; p=TTGlyphPen(gs)
for i in range(3): gs[dot].draw(TransformPen(p,(1,0,0,1,i*w*.92,[0,10,-6][i])))
put('…','ellipsis',p,int(w*2.9))
def heart(k,rev,ox=300,oy=300):
    q=[]
    for i in range(48): a=i/48*2*math.pi; q.append((int(ox+k*(16*math.sin(a)**3)*(1+.04*math.sin(3*a+1))),int(oy+k*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))*(1+.03*math.cos(2*a)))))
    return q[::-1] if rev else q
p=TTGlyphPen(gs)
for q in(heart(16.5,False),heart(12.1,True)):
    p.moveTo(q[0]); [p.lineTo(v) for v in q[1:]]; p.closePath()
put('♡','heart',p,620)
o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; s=subset.Subsetter(o); s.populate(text=''.join(want)); s.subset(f); f.flavor='woff2'; f.save(OUT+'.woff2')
have=''.join(sorted(map(chr,f.getBestCmap()))); open(OUT+'.txt','w').write(have); print(len(have),'자',os.path.getsize(OUT+'.woff2')//1024,'KB 빠짐:',[c for c in want if c not in have])
