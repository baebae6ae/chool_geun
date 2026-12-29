/**
 * 플레이스토어 홍보 영상 (개발용, 1920×1080, 약 31초). ?promo 로 열면 바로 재생된다.
 * 영상 파일은 scripts/store/promo.mjs가 가짜 시계로 한 프레임씩 넘기며 찍는다. 썰 극장·드래곤·홈 화면은 미리 찍어 둔 앱 장면(/pclip)이다.
 */
import { flushSync } from 'react-dom';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Habitat } from '../components/habitat/Habitat';
import { HamsterSprite, type FrontAction } from '../components/hamster/HamsterSprite';
import { HOUSE_LEVELS } from '../domain/house';
import type { Customization, Species } from '../domain/types';
import { back, clamp, ei, eio, eo, lerp, seg } from '../components/payday/kit';
import './promo.css';

const look = (species: Species, outfit: Customization['outfit'] = 'none', extra: Partial<Customization> = {}): Customization => ({ species, color: 'natural', outfit, glasses: false, hat: 'none', hand: 'none', laptop: true, mug: true, deco: 'plant', bg: 'default', ...extra });
const HAM = look('hamster', 'tie');
const BOSS = look('cat', 'suit', { glasses: true });

/** 장면 시작 시각 */
export const T = { wake: 0, money: 2.75, cider: 7.3, theater: 13.1, dragon: 18.6, house: 24.2, end: 28.4, stop: 32.2 } as const;
const IN = 0.38;

type P = { t: number };
/** 조건에 맞는 마지막 것 */
const last = <X,>(list: readonly X[], ok: (x: X) => boolean): X => list.filter(ok).pop() ?? list[0];
const at = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });
const shake = (t: number, a: number, d: number, amp: number) => {
  if (t < a || t > a + d) return '';
  const k = (1 - (t - a) / d) ** 2;
  return `translate(${Math.sin(t * 97) * amp * k}px, ${Math.cos(t * 83) * amp * k}px) rotate(${Math.sin(t * 71) * amp * 0.03 * k}deg)`;
};
/** 글자가 튀어나오며 찍힌다 */
function Pop({ t, a, children, style, from = 0.3, r = 0, d = 0.34 }: { t: number; a: number; children: ReactNode; style?: CSSProperties; from?: number; r?: number; d?: number }) {
  if (t < a) return null;
  const k = seg(t, a, a + d);
  return <div style={{ ...at({}), ...style, opacity: clamp(k * 4), transform: `rotate(${r}deg) scale(${lerp(from, 1, back(k))})` }}>{children}</div>;
}
/** 쾅 찍히는 글자 (크게 왔다가 내려앉는다) */
const Slam = (p: { t: number; a: number; children: ReactNode; style?: CSSProperties; r?: number }) => <Pop {...p} from={2.6} d={0.22} />;
const Actor = ({ c, action, x, y, w, flip = false, style = '' }: { c: Customization; action: FrontAction; x: number; y: number; w: number; flip?: boolean; style?: string }) => (
  <div style={at({ left: x - w / 2, top: y - w * 0.9, width: w, height: w, transformOrigin: '50% 90%', transform: `${style} scaleX(${flip ? -1 : 1})` })}>
    <HamsterSprite custom={c} pose={{ pose: 'front', action }} />
  </div>
);
const Rays = ({ t, a = '#fff6', b = 'transparent', n = 16, x = 50, y = 50 }: { t: number; a?: string; b?: string; n?: number; x?: number; y?: number }) => (
  <div style={at({ inset: -700, background: `repeating-conic-gradient(from ${t * 14}deg at ${x}% ${y}%, ${a} 0 ${180 / n}deg, ${b} ${180 / n}deg ${360 / n}deg)` })} />
);
const Clip = ({ name, t, style }: { name: string; t: number; style?: CSSProperties }) => <img alt="" src={`/pclip/${name}/${String(Math.max(0, Math.round(t * 30))).padStart(4, '0')}.jpg`} style={style} />;
const Pill = ({ c, children }: { c: string; children: ReactNode }) => <span className="pr-pill" style={{ background: c }}>{children}</span>;

/* 1. 자다가 → 9시 → 눈 번쩍 */
function Wake({ t }: P) {
  const wake = 1.42;
  const up = t >= wake;
  const z = up ? lerp(2.5, 1, eo(seg(t, wake, wake + 0.32))) : lerp(2.15, 2.5, eio(seg(t, 0, wake)));
  const jump = up ? Math.sin(seg(t, wake, wake + 0.5) * Math.PI) * 170 : 0;
  return (
    <div className="pr-scene" style={{ background: up ? '#ffd76a' : 'linear-gradient(#26304f,#4a4a72)' }}>
      {up && <Rays t={t} a="#ffe79b" />}
      <div style={at({ inset: 0, transform: shake(t, wake, 0.6, 26) })}>
        <div style={at({ inset: 0, transformOrigin: '960px 640px', transform: `scale(${z})` })}>
          <Actor c={HAM} action={up ? 'shock' : 'doze'} x={960} y={1010 - jump} w={940} />
        </div>
        {!up && <div style={at({ inset: 0, background: 'linear-gradient(#26304fb0,#26304f66)' })} />}
        {!up && [0, 1, 2].map((i) => {
          const k = (t * 0.55 + i / 3) % 1;
          return <div key={i} style={at({ left: 1420 + Math.sin(k * 6) * 30 + i * 20, top: 420 - k * 330, fontSize: 70 + k * 90, color: '#fff', opacity: Math.sin(k * Math.PI) * 0.8 })}>z</div>;
        })}
        {!up && <div className="pr-digital" style={at({ left: 90, top: 80, fontSize: 120, color: '#dfe6ff' })}>08:59<small>{String(Math.floor(58 + t * 1.4)).slice(0, 2)}</small></div>}
        <Slam t={t} a={wake} r={-7} style={{ left: 90, top: 70 }}><div className="pr-digital" style={{ fontSize: 230, color: '#d63b2f', textShadow: '0 12px 0 #fff' }}>09:00</div></Slam>
        <Slam t={t} a={wake + 0.55} r={6} style={{ right: 60, top: 740 }}><h1 style={{ fontSize: 210 }}>출근이다</h1></Slam>
      </div>
      {t >= wake && t < wake + 0.12 && <div style={at({ inset: 0, background: '#fff' })} />}
    </div>
  );
}

/* 2. 번 돈이 실시간으로 */
const COINS = Array.from({ length: 26 }, (_, i) => ({ x: 60 + ((i * 397) % 1180), a: 0.9 + ((i * 0.137) % 3.2), r: (i * 73) % 360, s: 60 + ((i * 31) % 46) }));
function Money({ t }: P) {
  const won = 78_616.1 + t * 5.04;
  const phone = eo(seg(t, 0.15, 0.75));
  return (
    <div className="pr-scene" style={{ background: 'linear-gradient(120deg,#fff3cf,#ffdcb0)' }}>
      <div className="pr-dots" />
      {COINS.map((c, i) => {
        const k = (t - c.a) / 1.5;
        if (k < 0 || k > 1) return null;
        return <div key={i} className="pr-coin" style={{ left: c.x, top: -120 + k * k * 1400, width: c.s, height: c.s, transform: `rotate(${c.r}deg) scaleX(${Math.abs(Math.cos(t * 7 + i))})` }}>₩</div>;
      })}
      <Pop t={t} a={0.25} style={{ left: 120, top: 120 }}><Pill c="#e2873a">공지사항</Pill></Pop>
      <Pop t={t} a={0.45} style={{ left: 116, top: 220 }}><h1>번 돈이</h1></Pop>
      <Pop t={t} a={0.75} style={{ left: 116, top: 370 }}><h1 style={{ color: '#e2762a' }}>1/100초 단위로</h1></Pop>
      <Pop t={t} a={1.05} style={{ left: 116, top: 520 }}><h1>쌓여요</h1></Pop>
      <Pop t={t} a={1.45} from={0.6} style={{ left: 110, top: 730 }}>
        <div className="pr-won"><small>오늘 번 돈</small>₩ {Math.floor(won).toLocaleString('ko-KR')}<i>.{String(Math.floor((won % 1) * 100)).padStart(2, '0')}</i></div>
      </Pop>
      <div className="pr-phone" style={{ left: 1290, top: lerp(1200, 70, phone), width: 480, transform: `rotate(${lerp(16, 4, phone)}deg)` }}><Clip name="home" t={Math.min(t, 4.9)} /></div>
      {t > 2.3 && <Actor c={HAM} action="cheer" x={1760} y={lerp(1500, 1056, back(seg(t, 2.3, 2.7)))} w={350} />}
    </div>
  );
}

/* 3. 어이없는 대화 → 쾅 */
function Cider({ t }: P) {
  const slam = 2.75, hit = slam + 0.95, sip = 4.65;
  const mad = t >= hit;
  const ham: FrontAction = t < 1.7 ? 'idle' : t < slam ? 'rotten' : t < sip ? 'slam' : 'ahh';
  const zoom = lerp(1, 1.1, eio(seg(t, 1.7, slam))) - (mad ? 0.1 * eo(seg(t, hit, hit + 0.2)) : 0);
  return (
    <div className="pr-scene" style={{ background: mad ? '#27b3c6' : 'linear-gradient(#eef2f6,#dfe6ee)' }}>
      {mad && <Rays t={t} a="#4fd0df" x={50} y={62} />}
      <div style={at({ inset: 0, transform: shake(t, hit, 0.7, 42) })}>
        <div style={at({ inset: 0, transformOrigin: '960px 800px', transform: `scale(${zoom})` })}>
          <Actor c={BOSS} action={t < hit ? (t < 1.1 ? 'idle' : 'smug') : 'shock'} x={330} y={1030} w={560} style={mad ? `translateX(${-70 * eo(seg(t, hit, hit + 0.3))}px) rotate(${-9 * eo(seg(t, hit, hit + 0.3))}deg)` : ''} />
          <Actor c={HAM} action={ham} x={1430} y={1010} w={700} />
        </div>
        <Pop t={t} a={0.35} style={{ right: 130, top: 70, transformOrigin: '90% 100%', display: mad ? 'none' : undefined }}><div className="pr-chat me">이거 제 담당 아닌데요</div></Pop>
        {t > 0.95 && t < 1.35 && <div className="pr-chat" style={at({ left: 130, top: 270, letterSpacing: 10 })}>{'•'.repeat(1 + (Math.floor(t * 9) % 3))}</div>}
        <Pop t={t} a={1.35} style={{ left: 130, top: 250, transformOrigin: '10% 100%', display: mad ? 'none' : undefined }}><div className="pr-chat"><small>팀장님</small>같은 팀인데<br />니 일 내 일이 어딨어</div></Pop>
        <Slam t={t} a={hit} r={-3} style={{ left: 120, top: 90 }}><div className="pr-retort">그럼 월급도 같이 나눠.</div></Slam>
        <Slam t={t} a={hit + 0.42} r={-3} style={{ left: 120, top: 296 }}><div className="pr-retort big">니 돈 내 돈이 어딨어.</div></Slam>
        <Pop t={t} a={sip + 0.15} style={{ left: 560, top: 830 }} r={-4}><h1 style={{ color: '#fff', textShadow: '0 10px 0 #0d7f90', fontSize: 130 }}>사이다 완료!</h1></Pop>
      </div>
      {t >= hit && t < hit + 0.09 && <div style={at({ inset: 0, background: '#fff' })} />}
    </div>
  );
}

/* 4. 썰 극장: 앱 장면을 화면 가득 */
/** [영상 속 시각, 시작, 길이, 큰 글자, 확대] */
export const REEL: [number, number, number, string, number?][] = [
  [4.2, 0, 0.9, '대표님과'],
  [8.6, 0.9, 0.8, '엘리베이터에', 1.9],
  [5.12, 1.7, 0.85, '단둘이'],
  [14.0, 2.55, 1.0, ''],
  [20.8, 3.55, 1.95, '…퇴사하고 싶다'],
];
function Reel({ t }: P) {
  const [src, a, , text, zoom = 1] = last(REEL, (r) => t >= r[1]);
  const u = t - a;
  return (
    <div className="pr-scene" style={{ background: '#1b1426' }}>
      <div style={at({ inset: 0, transform: `scale(${zoom * (1.03 + u * 0.035)}) ${shake(t, a, 0.2, 14)}` })}><Clip name="theater" t={Math.min(src + u, 22.6)} style={{ width: 1920, height: 1080, objectFit: 'cover', display: 'block' }} /></div>
      <Pop t={t} a={0.3} r={-3} style={{ left: 70, top: 56 }}><div className="pr-tag"><b>퇴근하면</b> 썰 한 편 배달</div></Pop>
      {text && <Slam key={a} t={t} a={a + 0.06} style={{ left: 0, right: 0, bottom: 26, textAlign: 'center' }}><h1 className="pr-cap">{text}</h1></Slam>}
    </div>
  );
}

/* 5. 드래곤 */
export const DRAGON: [number, number, number][] = [[0.5, 1.5, 0.75], [2.95, 2.25, 1.35], [5.95, 3.6, 1.0]];
function Dragon({ t }: P) {
  if (t < 1.5) {
    const g = Math.floor(999 * ei(seg(t, 0.15, 1.35)));
    return (
      <div className="pr-scene" style={{ background: `rgb(${lerp(255, 150, seg(t, 0.2, 1.4))},${lerp(226, 20, seg(t, 0.2, 1.4))},${lerp(200, 16, seg(t, 0.2, 1.4))})` }}>
        <Rays t={t * 5} a="#ff3b1a44" />
        <div style={at({ inset: 0, transform: `translate(${Math.sin(t * 130) * 16 * t}px, ${Math.cos(t * 117) * 12 * t}px)` })}>
          <Actor c={HAM} action={t < 0.45 ? 'cry' : 'resolve'} x={960} y={1130 + t * 90} w={860 + t * 330} />
        </div>
        <div style={at({ left: 0, right: 0, top: 44, textAlign: 'center' })}><h1 style={{ color: '#fff', fontSize: 104, textShadow: '0 8px 0 #5c0d06' }}>회사 다 부숴버리고 싶을 땐</h1></div>
        <div className="pr-gauge"><i style={{ width: `${(g / 999) * 100}%` }} /><b>분노 {g}%</b></div>
      </div>
    );
  }
  if (t >= 4.6)
    return (
      <div className="pr-scene" style={{ background: '#efe3d0' }}>
        <Actor c={HAM} action="soul" x={960} y={960} w={760} />
        <Pop t={t} a={4.68} from={0.9} style={{ left: 0, right: 0, top: 80, textAlign: 'center' }}><h1 style={{ fontSize: 112 }}>…물론 상상입니다</h1></Pop>
      </div>
    );
  const [src, a] = last(DRAGON, (r) => t >= r[1]);
  const u = t - a;
  return (
    <div className="pr-scene" style={{ background: '#000' }}>
      <div style={at({ inset: -40, transform: `scale(${1.08 + u * 0.06}) ${shake(t, a, 0.5, 34)}` })}><Clip name="dragon" t={src + u} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 56%' }} /></div>
      <Slam t={t} a={2.32} r={-4} style={{ left: 0, right: 0, bottom: 70, textAlign: 'center', display: t > 3.6 ? 'none' : undefined }}><h1 className="pr-fire">드래곤 변신!</h1></Slam>
      {t < 1.62 && <div style={at({ inset: 0, background: '#fff', opacity: 1 - seg(t, 1.5, 1.62) })} />}
    </div>
  );
}

/* 6. 원룸 → 궁전: 단계가 점점 빨리 바뀐다 */
export const STEPS = [0, 0.75, 1.15, 1.45, 1.7, 1.92, 2.12, 2.3, 2.5];
function House({ t }: P) {
  const lv = STEPS.filter((s) => t >= s).length;
  const a = STEPS[lv - 1];
  const next = STEPS[lv] ?? a + 1;
  const top = lv === 9;
  const from = HOUSE_LEVELS[lv - 1].at, to = HOUSE_LEVELS[lv]?.at ?? from;
  const day = Math.round(lerp(from, to, seg(t, a, next)));
  const hit = 1 + (top ? 0.09 : 0.035) * (1 - eo(seg(t, a, a + 0.22)));
  return (
    <div className="pr-scene" style={{ background: top ? 'radial-gradient(#ffe9a6,#f0a93a)' : 'linear-gradient(#efe4fb,#fdeccb)' }}>
      {top && <Rays t={t} a="#fff3b8aa" />}
      <div style={at({ left: 960 - 190 * 3.5, top: 222, transformOrigin: '50% 50%', transform: `scale(${hit * (top ? 1.02 : 1)}) ${top ? shake(t, a, 0.5, 26) : ''}` })}>
        <div className={`pr-room ${top ? 'top' : ''}`}><Habitat custom={HAM} mood="working" name="" now={new Date('2027-03-16T14:00:00').getTime()} house={lv} /></div>
      </div>
      <Pop t={t} a={0.12} style={{ left: 200, top: 62 }}><h1 style={{ fontSize: 118 }}>{top ? <>원룸이 <span style={{ color: '#b0481c' }}>궁전</span>이 됐어요</> : '매일 출근했더니'}</h1></Pop>
      <div className={`pr-day ${top ? 'top' : ''}`} style={{ transform: `rotate(5deg) scale(${1 + 0.25 * (1 - eo(seg(t, a, a + 0.2)))})` }}>{day}일</div>
      {lv > 1 && t < a + 0.09 && <div style={at({ inset: 0, background: '#fff', opacity: top ? 1 : 0.5 })} />}
      {top && Array.from({ length: 34 }, (_, i) => {
        const k = ((t - a) * 0.75 + ((i * 0.137) % 0.4)) * 1;
        return <i key={i} className="pr-conf" style={{ left: ((i * 331) % 1900) + 10, top: -60 + k * (900 + ((i * 97) % 500)), background: ['#e0533d', '#fff', '#8c5fc4', '#4aa3e8', '#5bc27a'][i % 5], transform: `rotate(${t * 300 + i * 40}deg)` }} />;
      })}
    </div>
  );
}

/* 7. 다 같이 */
const CREW: [Customization, FrontAction][] = [[look('rabbit', 'cardigan'), 'cheer'], [look('cat', 'suit'), 'dance'], [HAM, 'cheer'], [look('bird', 'scarf'), 'dance'], [look('lop'), 'cheer']];
function End({ t }: P) {
  return (
    <div className="pr-scene" style={{ background: 'linear-gradient(#d9f3e6,#fff3d2)' }}>
      <Rays t={t} a="#ffffff66" y={60} />
      {CREW.map(([c, action], i) => {
        const a = 0.15 + [0.22, 0.1, 0, 0.16, 0.28][i];
        const k = seg(t, a, a + 0.5);
        const mid = i === 2;
        return <Actor key={i} c={c} action={action} x={[250, 590, 960, 1330, 1670][i]} y={lerp(1700, mid ? 1060 : 1030, back(k))} w={mid ? 520 : 400} />;
      })}
      <Slam t={t} a={0.75} style={{ left: 0, right: 0, top: 70, textAlign: 'center' }}><h1 style={{ fontSize: 176 }}>오늘도 출근 완료!</h1></Slam>
      <Pop t={t} a={1.25} style={{ left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
        <img alt="" src="/icon-512.png" style={{ width: 178, borderRadius: 42, boxShadow: '0 12px 30px #5b3a2a40' }} />
        <div><div style={{ fontSize: 92, lineHeight: 1.15 }}>햄스터 출근일지</div><div style={{ fontSize: 46, color: '#8b5f4a' }}>Google Play에서 만나요</div></div>
      </Pop>
    </div>
  );
}

const SCENES: [number, (p: P) => ReactNode][] = [[T.wake, Wake], [T.money, Money], [T.cider, Cider], [T.theater, Reel], [T.dragon, Dragon], [T.house, House], [T.end, End]];

export function Promo() {
  const [t, setT] = useState(0);
  useEffect(() => {
    // 찍을 때는 밖에서 시각을 넣어 준다 (?promo=hold)
    (window as unknown as { __promo?: (x: number) => void }).__promo = (x) => flushSync(() => setT(x));
    if (new URLSearchParams(location.search).get('promo') === 'hold') return;
    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      setT((performance.now() - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const i = SCENES.filter(([a]) => t >= a).length - 1;
  const u = t - SCENES[i][0];
  const Cur = SCENES[i][1], Prev = i > 0 ? SCENES[i - 1][1] : null;
  // 다음 장면이 종이처럼 밀고 들어온다 (방향을 번갈아)
  const k = i ? eo(seg(u, 0, IN)) : 1;
  const dir = [[1, 0], [0, 1], [-1, 0], [0, -1]][i % 4];
  return (
    <div className="pr">
      {Prev && k < 1 && <div key={i - 1} style={at({ inset: 0, transform: `translate(${-dir[0] * k * 26}%, ${-dir[1] * k * 26}%)` })}><Prev t={t - SCENES[i - 1][0]} /></div>}
      <div key={i} style={at({ inset: 0, boxShadow: '0 0 90px #0006', transform: `translate(${dir[0] * (1 - k) * 100}%, ${dir[1] * (1 - k) * 100}%) rotate(${(1 - k) * 4}deg)` })}><Cur t={u} /></div>
    </div>
  );
}

/** 효과음 시간표 (배경음악 없음) */
export const CUES: { at: number; sfx: string; dur?: number }[] = [
  { at: 1.42, sfx: 'ding' }, { at: 1.44, sfx: 'buzz', dur: 0.4 }, { at: 1.44, sfx: 'slam' }, { at: 1.97, sfx: 'thump' },
  ...[T.money, T.cider, T.theater, T.dragon, T.house, T.end].map((a) => ({ at: a, sfx: 'rustle', dur: 0.4 })),
  ...[0.45, 0.75, 1.05].map((a) => ({ at: T.money + a, sfx: 'pop' })), { at: T.money + 1.45, sfx: 'chime' }, ...COINS.map((c) => ({ at: T.money + c.a + 1.1, sfx: 'clink' })).filter((c) => c.at < T.cider),
  { at: T.cider + 0.35, sfx: 'pop' }, { at: T.cider + 1.35, sfx: 'pop' }, { at: T.cider + 1.75, sfx: 'sting' }, { at: T.cider + 3.7, sfx: 'slam' }, { at: T.cider + 3.7, sfx: 'crash' }, { at: T.cider + 4.12, sfx: 'thump' }, { at: T.cider + 4.85, sfx: 'twinkle' },
  ...REEL.map((r, i) => ({ at: T.theater + r[1] + 0.06, sfx: i === 3 ? 'crumple' : i === 4 ? 'sad' : 'thump' })),
  { at: T.dragon + 0.15, sfx: 'rattle' }, { at: T.dragon + 0.5, sfx: 'rattle' }, { at: T.dragon + 0.8, sfx: 'rattle' }, { at: T.dragon + 1.05, sfx: 'rattle' }, { at: T.dragon + 1.5, sfx: 'crash' }, { at: T.dragon + 1.5, sfx: 'wind', dur: 3 }, { at: T.dragon + 2.32, sfx: 'slam' }, { at: T.dragon + 4.02, sfx: 'crash' }, { at: T.dragon + 4.02, sfx: 'slam' }, { at: T.dragon + 4.75, sfx: 'sad' },
  ...STEPS.slice(1, 8).map((a) => ({ at: T.house + a, sfx: 'pop' })), { at: T.house + 2.5, sfx: 'slam' }, { at: T.house + 2.55, sfx: 'chime' }, { at: T.house + 2.9, sfx: 'twinkle' },
  ...[0.45, 0.55, 0.62, 0.7, 0.8].map((a) => ({ at: T.end + a, sfx: 'pthud' })), { at: T.end + 0.8, sfx: 'thump' }, { at: T.end + 1.25, sfx: 'chime' },
];
