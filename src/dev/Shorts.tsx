/**
 * 세로 홍보 쇼츠 (개발용, 1080×1920, 16초). ?shorts 로 연다. 찍는 법은 scripts/store/README.md.
 * 한 편에 하나만: 월요일을 태운다 → 7일 뒤 부활 → 마지막 장면이 첫 장면으로 이어져 끝없이 돈다.
 * 글자는 쇼츠·릴스·틱톡 버튼이 덮지 않는 곳(위 220px 아래, 아래 420px 위, 좌우 60px 안쪽)에만 둔다.
 */
import { flushSync } from 'react-dom';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { eo, lerp, seg } from '../components/payday/kit';
import { Actor, at, Clip, last, look, Pop, Rays, shake, Slam } from './Promo';
import './promo.css';
import './shorts.css';

const HAM = look('hamster', 'tie');
type P = { t: number };

/** 장면 시작 시각 */
const T = { hook: 0, write: 1.75, fall: 3.2, eye: 4.2, face: 4.8, wow: 5.9, burn: 6.8, gone: 9.45, yay: 10.75, week: 11.75, again: 12.65, title: 13.5, hold: 15.1, stop: 16 } as const;
/** 찍어 둔 앱 장면을 화면 가득. from: 장면 속 프레임, rate: 빠르기 */
const Full = ({ name, t, from, rate = 1, style = '' }: { name: string; t: number; from: number; rate?: number; style?: string }) => (
  <Clip name={name} t={from / 30 + t * rate} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, transform: style }} />
);
const Cap = ({ t, a = 0, y = 250, hot = false, size = 138, children }: { t: number; a?: number; y?: number; hot?: boolean; size?: number; children: ReactNode }) => (
  <Slam t={t} a={a} style={{ left: 0, right: 0, top: y, textAlign: 'center' }}><h1 className={`sh-cap ${hot ? 'hot' : ''}`} style={{ fontSize: size }}>{children}</h1></Slam>
);
const Flash = ({ t, d = 0.1, o = 1 }: { t: number; d?: number; o?: number }) => (t < d ? <div style={at({ inset: 0, background: '#fff', opacity: o * (1 - t / d) })} /> : null);

/* 1. 첫 프레임부터 비석과 용. 글자는 처음부터 떠 있다 */
function Hook({ t }: P) {
  return (
    <>
      <Full name="sh2" t={t} from={M.press2} rate={1.25} style={`scale(${1.02 + t * 0.03}) ${t > 0.4 ? `translate(${Math.sin(t * 90) * 5}px, ${Math.cos(t * 83) * 5}px)` : ''}`} />
      <div style={at({ left: 0, right: 0, top: 250, textAlign: 'center' })}><h1 className="sh-cap" style={{ fontSize: 124 }}>월요일이 너무 싫어서</h1></div>
      <Cap t={t} a={0.62} y={410} hot size={176}>태워 봤습니다</Cap>
    </>
  );
}
/* 2. 앱에 적는다 */
function Write({ t }: P) {
  return <><Full name="sh3" t={t} from={0} rate={0.57} style={`scale(${1 + 0.05 * eo(seg(t, 0, 1.4))})`} /><Cap t={t} a={0.02} y={260}>앱에 적으면</Cap></>;
}
function Fall({ t }: P) {
  return <><Full name="sh3" t={t} from={M.fall + 10} style={shake(t, M.slam, 0.4, 46)} /><Flash t={t} o={0.7} /></>;
}
function Eye({ t }: P) {
  return <Full name="sh3" t={t} from={M.eye + 4} rate={1.3} />;
}
function Face({ t }: P) {
  return <><Full name="sh3" t={t} from={M.face + 2} style={`scale(${1 + t * 0.05}) ${shake(t, 0, 0.4, 30)}`} /><Cap t={t} a={0.08} y={240} hot size={168}>용이 출근함</Cap></>;
}
/* 3. 넥타이를 본 햄스터 */
function Wow({ t }: P) {
  const fl = 0.5 + 0.3 * Math.sin(t * 31) + 0.2 * Math.sin(t * 47);
  return (
    <div style={at({ inset: 0, background: 'linear-gradient(#2b0d12,#7c1f0e)' })}>
      <Rays t={t} a="#ff6a1f22" y={60} />
      <div style={at({ inset: 0, transformOrigin: '540px 1000px', transform: `scale(${1 + 0.12 * eo(seg(t, 0, 0.9))}) ${shake(t, 0, 0.35, 24)}` })}><Actor c={HAM} action="shock" x={540} y={1480} w={900} /></div>
      <div style={at({ inset: 0, mixBlendMode: 'multiply', background: `radial-gradient(circle at 50% 20%, #ffb37a, #d9572a)`, opacity: 0.35 + fl * 0.25 })} />
      <Cap t={t} a={0.05} y={290}>(넥타이 실화?)</Cap>
    </div>
  );
}
function Burn({ t }: P) {
  return (
    <>
      <Full name="sh1" t={t} from={M.press1 + 4} rate={1.32} style={`scale(${1.02 + t * 0.03}) translate(${Math.sin(t * 90) * 5}px, ${Math.cos(t * 83) * 5}px)`} />
      {t < 1.15 ? <Cap key="a" t={t} a={0.05} y={260}>꾹 누르면</Cap> : <Cap key="b" t={t} a={1.15} y={240} hot size={200}>활활</Cap>}
    </>
  );
}
/* 4. 앱 글자: 『월요일』 역사에서 소멸. */
function Gone({ t }: P) {
  return <Full name="sh1" t={t} from={M.gone + 36} rate={1} style={`scale(${1 + t * 0.03})`} />;
}
function Yay({ t }: P) {
  return (
    <div style={at({ inset: 0, background: 'linear-gradient(#bfe9ff,#fff3d2)' })}>
      <Rays t={t} a="#ffffff88" y={58} />
      <Actor c={HAM} action="cheer" x={540} y={1470 - Math.abs(Math.sin(t * 9)) * 90} w={860} />
      <Cap t={t} a={0.04} y={280} size={170}>월요일 끝!</Cap>
    </div>
  );
}
/* 5. 7일 뒤 */
function Week({ t }: P) {
  return (
    <div style={at({ inset: 0, background: 'linear-gradient(#1a2140,#3a3a62)' })}>
      <div style={at({ inset: 0, transformOrigin: '540px 1100px', transform: `scale(${1 + 0.1 * t})` })}><Actor c={HAM} action="doze" x={540} y={1470} w={860} /></div>
      <div style={at({ inset: 0, background: '#1a214088' })} />
      <Cap t={t} a={0.04} y={330} size={210}>7일 뒤</Cap>
    </div>
  );
}
/* 6. 금 간 비석이 다시 쿵. 마지막 프레임은 첫 프레임과 같다 */
const Again = ({ t }: P) => <><Full name="sh2" t={t} from={12} style={shake(t, M.slam2, 0.4, 46)} /><Flash t={t} o={0.7} /></>;
const Title = ({ t }: P) => <Full name="sh2" t={t} from={M.face2 + 2} style={`scale(${1 + t * 0.03}) ${shake(t, 0, 0.4, 30)}`} />;
const Hold = ({ t }: P) => <Full name="sh2" t={t} from={M.press2 - Math.round((T.stop - T.hold) * 30)} style={`scale(${lerp(1.05, 1.02, eo(seg(t, 0, T.stop - T.hold)))})`} />;

/** 찍어 둔 장면의 프레임 번호 (shorts-clips.mjs가 알려 준다) */
const M = { fall: 26, slam: 0.6, eye: 82, face: 127, press1: 208, gone: 325, slam2: 0.53, face2: 101, press2: 212 };

const SCENES: [number, (p: P) => ReactNode][] = [[T.hook, Hook], [T.write, Write], [T.fall, Fall], [T.eye, Eye], [T.face, Face], [T.wow, Wow], [T.burn, Burn], [T.gone, Gone], [T.yay, Yay], [T.week, Week], [T.again, Again], [T.title, Title], [T.hold, Hold]];

/** 마지막에만 앱 이름. 처음으로 돌아가기 직전에 사라진다 */
function Tag({ t }: P) {
  const a = T.title + 0.25;
  if (t < a) return null;
  const out = seg(t, T.stop - 0.16, T.stop);
  const s: CSSProperties = { left: 0, right: 0, top: 770, display: 'flex', justifyContent: 'center', opacity: 1 - out };
  return <div style={at(s)}><Pop t={t} a={a} from={0.5} style={{ position: 'relative' }}><div className="sh-tag"><img alt="" src="/icon-512.png" /><span><b>월급 햄스터</b><small>Google Play에서 검색</small></span></div></Pop></div>;
}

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
  return <div className="pr sh"><div key={a} className="pr-scene"><Cur t={t - a} /></div><Tag t={t} /></div>;
}

/** 효과음 시간표 (배경음악 없음: 올릴 때 유행하는 소리를 작게 깔 수 있게) */
export const CUES: { at: number; sfx: string; dur?: number }[] = [
  { at: 0.1, sfx: 'wind', dur: 1.6 }, { at: 0.62, sfx: 'slam' }, { at: 0.64, sfx: 'crash' },
  { at: T.write + 0.02, sfx: 'pop' }, ...[6, 11, 16].map((f) => ({ at: T.write + f / 30 / 0.57, sfx: 'ptap', dur: 0.08 })), { at: T.fall - 0.06, sfx: 'pop' },
  { at: T.fall, sfx: 'crash' }, { at: T.fall + M.slam, sfx: 'slam' }, { at: T.fall + M.slam + 0.02, sfx: 'thump' },
  { at: T.eye, sfx: 'sting' }, { at: T.face, sfx: 'slam' }, { at: T.face + 0.02, sfx: 'crash' },
  { at: T.wow, sfx: 'pop' }, { at: T.wow + 0.08, sfx: 'ding' },
  { at: T.burn, sfx: 'wind', dur: 2.6 }, { at: T.burn + 1.15, sfx: 'slam' }, { at: T.burn + 1.2, sfx: 'wind', dur: 1.4 },
  { at: T.gone, sfx: 'twinkle' }, { at: T.yay, sfx: 'chime' }, { at: T.yay + 0.35, sfx: 'pthud' }, { at: T.yay + 0.7, sfx: 'pthud' },
  { at: T.week + 0.04, sfx: 'thump' }, { at: T.week + 0.3, sfx: 'tick' }, { at: T.week + 0.6, sfx: 'tick' },
  { at: T.again, sfx: 'crash' }, { at: T.again + M.slam2, sfx: 'slam' }, { at: T.again + M.slam2 + 0.02, sfx: 'thump' },
  { at: T.title, sfx: 'sting' }, { at: T.title + 0.25, sfx: 'pop' },
];
