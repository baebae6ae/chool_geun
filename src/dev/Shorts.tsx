/**
 * 세로 홍보 쇼츠 「월급 미터기」 (개발용, 1080×1920, 약 17초). ?shorts 로 연다. 찍는 법은 scripts/store/README.md.
 * 홍보 영상은 언제나 중심 기능(월급이 실시간으로 쌓이는 걸 본다)이 주인공이다. 다른 기능은 양념으로만.
 * 화장실에서 번 돈 → 앱에서 오르는 숫자 → 회의·커피·멍 → 하루 빨리감기 → 퇴근 → 다시 화장실 (끝과 처음이 이어진다)
 * 글자는 쇼츠·릴스·틱톡 버튼이 덮지 않는 곳(위 220px 아래, 아래 420px 위)에만 둔다.
 */
import { flushSync } from 'react-dom';
import { useEffect, useState, type ReactNode } from 'react';
import { clamp, eio, eo, lerp, seg } from '../components/payday/kit';
import { Actor, at, Clip, last, look, Pop, Rays, shake, Slam } from './Promo';
import './promo.css';
import './shorts.css';

const HAM = look('hamster', 'tie');
const BOSS = look('cat', 'suit', { glasses: true });
const LINE = '#5b3a2a';
/** 앱 장면과 같은 시급 (월급 304만 7천 원) */
const HOUR = 18_137;
type P = { t: number };

const T = { hook: 0, app: 2.4, meet: 5.2, coffee: 6.9, blank: 8.2, lapse: 9.5, done: 13.8, again: 16.1, stop: 17 } as const;

const Cap = ({ t, a = 0, y = 250, hot = false, size = 128, children }: { t: number; a?: number; y?: number; hot?: boolean; size?: number; children: ReactNode }) => (
  <Slam t={t} a={a} style={{ left: 0, right: 0, top: y, textAlign: 'center' }}><h1 className={`sh-cap ${hot ? 'hot' : ''}`} style={{ fontSize: size }}>{children}</h1></Slam>
);
/** 앱의 「오늘 번 돈」 판과 같은 모양의 미터기. 빠르게 차오른 뒤에는 진짜 속도로 1/100원씩 오른다 */
function Meter({ t, label, to, a = 0, d = 0.9 }: { t: number; label: string; to: number; a?: number; d?: number }) {
  const won = to * eo(seg(t, a, a + d)) + Math.max(0, t - a - d) * (HOUR / 3600);
  const pop = 1 + 0.07 * Math.max(0, 1 - Math.abs(t - a - d) / 0.12);
  return (
    <div className="sh-meter" style={{ transform: `scale(${pop})` }}>
      <i /><i />
      <small>{label}</small>
      <b>+₩ {Math.floor(won).toLocaleString('ko-KR')}<em>.{String(Math.floor((won % 1) * 100)).padStart(2, '0')}</em></b>
      <u>시급 ₩{HOUR.toLocaleString('ko-KR')} 기준</u>
    </div>
  );
}
const COINS = Array.from({ length: 22 }, (_, i) => ({ x: 40 + ((i * 397) % 940), a: (i * 0.19) % 2.4, r: (i * 73) % 360, s: 62 + ((i * 31) % 40) }));
const Coins = ({ t, a = 0 }: { t: number; a?: number }) => (
  <>{COINS.map((c, i) => {
    const k = (t - a - c.a) / 1.1;
    return k < 0 || k > 1 ? null : <div key={i} className="pr-coin" style={{ left: c.x, top: -120 + k * k * 2100, width: c.s, height: c.s, transform: `rotate(${c.r}deg) scaleX(${Math.abs(Math.cos(t * 7 + i))})` }}>₩</div>;
  })}</>
);

/** 화장실 칸: 타일, 물탱크, 변기, 휴지 */
function Toilet({ t, back }: P & { back: boolean }) {
  return (
    <svg viewBox="0 0 1080 1920" style={at({ inset: 0, width: 1080, height: 1920 })} stroke={LINE} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
      {back ? (
        <>
          <rect x="-20" y="-20" width="1120" height="1960" fill="#cfeee6" stroke="none" />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M0 ${i * 120 + 20}H1080`} stroke="#b4dfd5" strokeWidth="6" />)}
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 120} 0V1180`} stroke="#b4dfd5" strokeWidth="6" />)}
          <rect x="-20" y="1180" width="1120" height="800" fill="#9fcfc4" stroke="none" />
          <path d="M0 1180H1080" />
          {/* 물탱크 */}
          <rect x="270" y="560" width="540" height="430" rx="46" fill="#fff" />
          <rect x="240" y="520" width="600" height="92" rx="40" fill="#fff" />
          <rect x="700" y="648" width="74" height="26" rx="13" fill="#d7dde2" />
          {/* 휴지: 손이 가는 대로 조금씩 풀린다 */}
          <path d={`M905 760 h96 v${150 + Math.sin(t * 2) * 8} q-24 20 -48 0 t-48 0z`} fill="#fff" />
          <ellipse cx="953" cy="742" rx="66" ry="62" fill="#fff" />
          <ellipse cx="953" cy="742" rx="20" ry="19" fill="#e7c9a4" />
        </>
      ) : (
        <>
          {/* 변기 몸통과 앉는 자리 (캐릭터 발보다 앞) */}
          <path d="M330 1085 Q350 1245 430 1290 L405 1385 Q540 1420 675 1385 L650 1290 Q730 1245 750 1085Z" fill="#fff" />
          <path d="M262 1060 Q262 1150 540 1150 Q818 1150 818 1060 Q818 1028 770 1030 Q680 1092 540 1092 Q400 1092 310 1030 Q262 1028 262 1060Z" fill="#fff" />
        </>
      )}
    </svg>
  );
}
function Bathroom({ t }: P) {
  const z = 1.05 + 0.05 * eio(seg(t, 0, 2.4)); // 흔들려도 가장자리가 비지 않게 조금 크게
  return (
    <div style={at({ inset: 0, transformOrigin: '540px 900px', transform: `scale(${z}) ${shake(t, 0.55, 0.3, 20)}` })}>
      <Toilet t={t} back />
      <Actor c={HAM} action="phone" x={540} y={1120} w={600} />
      <Toilet t={t} back={false} />
    </div>
  );
}
/* 1. 첫 프레임부터 무슨 얘기인지 보인다 */
function Hook({ t }: P) {
  return (
    <>
      <Bathroom t={t} />
      <Coins t={t} a={0.3} />
      <div style={at({ left: 0, right: 0, top: 222, textAlign: 'center' })}><h1 className="sh-cap" style={{ fontSize: 128 }}>화장실에서</h1></div>
      <Cap t={t} a={0.55} y={362} hot size={132}>3,023원 벌었습니다</Cap>
      <Meter t={t} label="화장실 10분" to={HOUR / 6 + 0.3} d={0.75} />
    </>
  );
}

/** 앱 화면. 위쪽은 자막 자리로 비우고 아래로 내린다 */
const DOWN = 330;
const Phone = ({ name, f, z = 1 }: { name: string; f: number; z?: number }) => (
  <div style={at({ inset: 0, background: '#fff5e1', overflow: 'hidden' })}>
    <div style={at({ left: 0, top: DOWN, width: 1080, height: 1920, transformOrigin: '540px 290px', transform: `scale(${z})` })}><Clip name={name} t={f / 30} style={{ width: 1080, height: 1920, display: 'block' }} /></div>
    <div style={at({ left: 0, right: 0, top: 0, height: DOWN + 126, background: 'linear-gradient(#ffc27a,#fff5e1 80%,#fff5e1 97%,#fff5e100)' })} />
  </div>
);
/* 2. 진짜 앱: 숫자가 1/100초로 오른다 */
const App = ({ t }: P) => (
  <>
    <Phone name="sm1" f={Math.round(t * 30)} z={lerp(1, 1.1, eio(seg(t, 0, 2.6)))} />
    <Cap t={t} a={0.05} y={225} size={118}>월급이 실시간으로</Cap>
    <Cap t={t} a={0.6} y={355} hot size={126}>올라가는 게 보임</Cap>
  </>
);

/* 3. 회의·커피·멍 */
function Meeting({ t }: P) {
  const nod = Math.abs(Math.sin(t * 7.5));
  return (
    <>
      <div style={at({ inset: 0, background: 'linear-gradient(#e6ecf5,#cfdaea)' })} />
      <div className="sh-board">안건 : 지난 회의 때<br />못 정한 안건</div>
      <Actor c={BOSS} action="smug" x={265} y={1110} w={470} />
      <Actor c={HAM} action="idle" x={770} y={1120} w={520} style={`translateY(${nod * 22}px) rotate(${nod * 5}deg)`} />
      <div className="sh-table" />
      <Cap t={t} a={0.03} y={235} size={116}>회의에서 고개만 끄덕임</Cap>
      <Meter t={t} label="회의 1시간" to={HOUR} a={0.1} d={0.8} />
    </>
  );
}
const Simple = ({ t, bg, ray, action, cap, label, to }: P & { bg: string; ray: string; action: 'sip' | 'doze'; cap: string; label: string; to: number }) => (
  <>
    <div style={at({ inset: 0, background: bg })} /><Rays t={t} a={ray} y={45} />
    <Actor c={HAM} action={action} x={540} y={1130} w={700} />
    <Cap t={t} a={0.03} y={250} size={150}>{cap}</Cap>
    <Meter t={t} label={label} to={to} a={0.08} d={0.65} />
  </>
);
const Coffee = ({ t }: P) => <Simple t={t} bg="linear-gradient(#f6e2c8,#e9c49a)" ray="#ffffff44" action="sip" cap="커피 타러 감" label="커피 5분" to={HOUR / 12} />;
const Blank = ({ t }: P) => <Simple t={t} bg="linear-gradient(#dcd8f2,#bdb6e2)" ray="#ffffff30" action="doze" cap="그냥 멍때림" label="멍 3분" to={HOUR / 20 + 0.2} />;

/* 4. 하루 빨리감기: 지폐가 산더미로 */
const Lapse = ({ t }: P) => (
  <>
    <Phone name="sm2" f={Math.min(129, Math.round(t * 30))} />
    <Cap t={t} a={0.05} y={225} size={124}>가만히 있어도</Cap>
    <Cap t={t} a={1.1} y={355} hot size={140}>계속 쌓임</Cap>
  </>
);
function Done({ t }: P) {
  const tag = 0.8;
  return (
    <>
      <Phone name="sm2" f={130 + Math.round(t * 30)} z={1 + 0.04 * eo(seg(t, 0, 0.3))} />
      <Coins t={t} />
      {t < tag ? <Cap t={t} y={255} hot size={210}>퇴근!</Cap> : (
        <Pop t={t} a={tag} from={0.5} style={{ left: 0, right: 0, top: 245, display: 'flex', justifyContent: 'center' }}>
          <div className="sh-tag"><img alt="" src="/icon-512.png" /><span><b>월급 햄스터</b><small>Google Play에서 검색</small></span></div>
        </Pop>
      )}
    </>
  );
}
/* 5. 첫 장면으로 */
const Once = ({ t }: P) => (
  <>
    <Bathroom t={0} />
    <Meter t={0} label="화장실 10분" to={HOUR / 6} />
    <div style={{ opacity: 1 - clamp((t - 0.78) / 0.1) }}><Cap t={t} a={0.08} y={240} size={150}>그럼 한 번 더</Cap></div>
  </>
);

const SCENES: [number, (p: P) => ReactNode][] = [[T.hook, Hook], [T.app, App], [T.meet, Meeting], [T.coffee, Coffee], [T.blank, Blank], [T.lapse, Lapse], [T.done, Done], [T.again, Once]];

export function Shorts() {
  const [t, setT] = useState(0);
  useEffect(() => {
    (window as unknown as { __promo?: (x: number) => void }).__promo = (x) => flushSync(() => setT(x));
    if (new URLSearchParams(location.search).get('shorts') === 'hold') return;
    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      setT(((performance.now() - t0) / 1000) % T.stop);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const [a, Cur] = last(SCENES, (s) => t >= s[0]);
  return <div className="pr sh"><div key={a} className="pr-scene"><Cur t={t - a} /></div></div>;
}

const clinks = (from: number, to: number, gap: number) => Array.from({ length: Math.floor((to - from) / gap) }, (_, i) => ({ at: from + i * gap, sfx: 'clink' }));
/** 효과음 시간표 (배경음악 없음: 올릴 때 유행하는 소리를 작게 깔 수 있게) */
export const CUES: { at: number; sfx: string; dur?: number }[] = [
  ...clinks(0.05, 0.75, 0.08), { at: 0.55, sfx: 'slam' }, { at: 0.8, sfx: 'chime' }, ...clinks(1.1, 2.3, 0.21),
  { at: T.app, sfx: 'pop' }, { at: T.app + 0.6, sfx: 'thump' }, ...Array.from({ length: 13 }, (_, i) => ({ at: T.app + 0.1 + i * 0.2, sfx: 'tick' })),
  ...[T.meet, T.coffee, T.blank].flatMap((a) => [{ at: a, sfx: 'pop' }, ...clinks(a + 0.1, a + 0.75, 0.08), { at: a + 0.8, sfx: 'ding' }]),
  { at: T.lapse, sfx: 'whoosh', dur: 0.5 }, { at: T.lapse + 1.1, sfx: 'thump' }, ...clinks(T.lapse + 0.2, T.done, 0.07),
  { at: T.done, sfx: 'slam' }, { at: T.done + 0.05, sfx: 'chime' }, { at: T.done + 0.8, sfx: 'twinkle' },
  { at: T.again, sfx: 'rustle', dur: 0.3 }, { at: T.again + 0.08, sfx: 'pop' },
];
