/**
 * 캐릭터 새 그림체 시안 (개발용): A(깔끔 스티커) + 한 올씩 심은 복슬털.
 * 정면 viewBox 0 0 120 120, 바닥 y≈107 — 지금 그림과 같은 틀이라 나중에 갈아 끼우기 쉽다.
 * 리그: 몸·얼굴 비율은 고정, 팔은 어깨를 축으로 각도만 바뀐다. 팔 뿌리는 몸 털에 스며든다.
 */
import { useMemo } from 'react';
import { HamsterSprite } from '../components/hamster/HamsterSprite';
import { DEFAULT_CUSTOM } from '../domain/customization';
import { bakeFur, mix, rgb, smooth, type FurSpec, type RGB } from '../components/hamster/fur';

type Pose = { name: string; l: number; r: number; eyes?: 'open' | 'happy' | 'shock' | 'closed'; mouth?: 'w' | 'open' | 'o' | 'line'; tilt?: number; bob?: number; prop?: 'laptop' | 'cup' };

const POSES: Pose[] = [
  { name: '가만히', l: -34, r: -34 },
  { name: '손 흔들기', l: -34, r: 138, eyes: 'happy', mouth: 'open', tilt: 3 },
  { name: '만세', l: 140, r: 140, eyes: 'happy', mouth: 'open', bob: -4 },
  { name: '타자', l: -30, r: -30, mouth: 'line', prop: 'laptop' },
  { name: '커피', l: -62, r: -62, eyes: 'closed', prop: 'cup' },
  { name: '깜짝', l: 84, r: 84, eyes: 'shock', mouth: 'o' },
];

const INK = '#5a3626';
const C = { gold: rgb('#f3ae62'), deep: rgb('#e2924a'), cream: rgb('#fff3e0'), shade: rgb('#a9622f'), light: rgb('#ffe9c6'), ear: rgb('#d98f55'), ink: rgb(INK) };
const PAW = '#f8b9b4';

const BODY = 'M60 26 C82 26 95 38 99 54 C103 63 105 73 104 83 C102 99 86 107 60 107 C34 107 18 99 16 83 C15 73 17 63 21 54 C25 38 38 26 60 26Z';
const FACE: [number, number] = [60, 64];

const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);

const bodySpec: FurSpec = {
  box: [0, 10, 120, 108],
  path: BODY,
  center: [60, 68],
  color: (x, y) => {
    let c: RGB = mix(C.gold, C.deep, smooth(60, 26, y) * 0.7);
    // 주둥이·볼·배는 크림색
    const cream = Math.max(1 - smooth(0.62, 1.12, ell(x, y, 60, 73, 17, 12)), 1 - smooth(0.66, 1.1, ell(x, y, 60, 98, 32, 20)), 0.85 * (1 - smooth(0.5, 1.1, ell(x, y, 60, 47, 3.6, 13))) * 0.5);
    c = mix(c, C.cream, cream);
    // 볼 홍조
    const blush = Math.max(1 - smooth(0.2, 1.1, ell(x, y, 34, 74, 11, 7)), 1 - smooth(0.2, 1.1, ell(x, y, 86, 74, 11, 7)));
    return mix(c, [255, 146, 140], blush * 0.5);
  },
  shade: C.shade,
  light: C.light,
  // 코에서 바깥으로 퍼지다가 아래로 갈수록 아래로 눕는다
  flow: (x, y) => {
    const dx = x - FACE[0], dy = y - FACE[1];
    const d = Math.hypot(dx, dy) || 1;
    const down = 0.25 + smooth(14, 44, d) * 0.75;
    return Math.atan2(dy / d + down, (dx / d) * (1.15 - smooth(76, 104, y) * 0.6));
  },
  len: (x, y) => 3 + smooth(10, 38, Math.hypot(x - FACE[0], y - FACE[1])) * 5.2,
  far: (x, y) => Math.hypot(x - FACE[0], (y - FACE[1]) * 1) + smooth(70, 107, y) * 30,
  ink: C.ink,
  line: 1.25,
  tuft: (x, y) => (y > 103 ? 1.4 : 3.6 + smooth(60, 80, y) * 1.3 * smooth(20, 36, Math.abs(x - 60))),
};

/** 팔: (0,0)이 어깨, 아래로 뻗은 모양 */
const armSpec: FurSpec = {
  box: [-14, -10, 28, 42],
  path: 'M0 -7 C7 -7 8.4 -1 8 6 C7.6 14 6 19 0 19 C-6 19 -7.6 14 -8 6 C-8.4 -1 -7 -7 0 -7Z',
  center: [0, 6],
  color: (_x, y) => mix(C.gold, C.cream, smooth(8, 20, y) * 0.55),
  shade: C.shade,
  light: C.light,
  flow: (x) => Math.PI / 2 - x * 0.05,
  len: (_x, y) => 5.6 - smooth(4, 18, y) * 1.6,
  far: (_x, y) => y,
  ink: C.ink,
  line: 1.25,
  tuft: (_x, y) => (y > 14 ? 2.6 : 2.2),
  seed: 21,
  fade: [-5, 9],
};

const earSpec: FurSpec = {
  box: [-18, -18, 36, 36],
  path: 'M0 -12 C8 -12 12.5 -6 12.5 1 C12.5 8 7 12 0 12 C-7 12 -12.5 8 -12.5 1 C-12.5 -6 -8 -12 0 -12Z',
  center: [0, 0],
  color: (x, y) => mix(rgb('#f6b3ac'), C.ear, smooth(0.5, 0.85, ell(x, y, 0, 2, 11, 11))),
  shade: rgb('#8f4e2a'),
  light: C.light,
  flow: (x, y) => (ell(x, y, 0, 2, 11, 11) > 0.62 ? Math.atan2(y - 5, x) : -Math.PI / 2 + x * 0.05),
  len: (x, y) => (ell(x, y, 0, 2, 11, 11) > 0.62 ? 2.6 : 3.4),
  far: (x, y) => -Math.hypot(x, y - 2),
  ink: C.ink,
  line: 1.25,
  tuft: () => 1.7,
  seed: 33,
};

/** 옆모습: 정면과 같은 덩치·얼굴 크기로 옆으로 돌아선 것 (동글동글하고 주둥이가 짧다) */
const SIDE = 'M42 92 C24 92 14 80 15 63 C16 43 33 29 57 27 C68 25 82 25 92 29 C105 34 113 44 115 55 C121 60 121 70 114 76 C110 87 101 92 88 92Z';
const SFACE: [number, number] = [116, 62];
const sideSpec: FurSpec = {
  box: [0, 10, 140, 92],
  path: SIDE,
  center: [66, 62],
  color: (x, y) => {
    const c: RGB = mix(C.gold, C.deep, smooth(56, 28, y) * 0.75);
    const cream = Math.max(1 - smooth(0.62, 1.1, ell(x, y, 111, 71, 14, 12)), 1 - smooth(0.66, 1.1, ell(x, y, 72, 96, 48, 20)));
    return mix(mix(c, C.cream, cream), [255, 146, 140], (1 - smooth(0.2, 1.1, ell(x, y, 91, 70, 10, 6.5))) * 0.5);
  },
  shade: C.shade,
  light: C.light,
  flow: (x, y) => {
    const dx = x - SFACE[0], dy = y - SFACE[1];
    const d = Math.hypot(dx, dy) || 1;
    return Math.atan2((dy / d) * 0.8 + 0.2 + smooth(60, 92, y) * 0.8, dx / d);
  },
  len: (x) => 3 + smooth(112, 72, x) * 5.2,
  far: (x, y) => Math.hypot(x - SFACE[0], (y - SFACE[1]) * 0.8),
  ink: C.ink,
  line: 1.25,
  tuft: (x, y) => (y > 89 ? 2 : x > 106 ? 1.7 : 4.2),
  seed: 5,
};

/** 굽는 데 걸린 시간 (ms) */
export const bakeMs = { v: 0 };
let cache: Record<'body' | 'arm' | 'ear' | 'earNear' | 'side', string> | null = null;
const baked = () => {
  if (cache) return cache;
  const t = performance.now();
  cache = { body: bakeFur(bodySpec, 7), arm: bakeFur(armSpec, 8), ear: bakeFur(earSpec, 8), earNear: bakeFur({ ...earSpec, fade: [15, 5] }, 8), side: bakeFur(sideSpec, 7) };
  bakeMs.v = performance.now() - t;
  document.title = `bake ${Math.round(bakeMs.v)}ms ${Math.round(Object.values(cache).join('').length / 1024)}KB`;
  return cache;
};

const Img = ({ href, box }: { href: string; box: FurSpec['box'] }) => <image href={href} x={box[0]} y={box[1]} width={box[2]} height={box[3]} />;

/** 분홍 발: 발가락이 있는 작은 발 */
function Foot({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M-9 -3 C-9 -7 9 -7 9 -3 C10.5 1 8 3 6 1.6 C5.4 4 1.6 4.2 0 2.2 C-1.6 4.2 -5.4 4 -6 1.6 C-8 3 -10.5 1 -9 -3Z" fill={PAW} />
    </g>
  );
}

function Arm({ side, a }: { side: 1 | -1; a: number }) {
  return (
    <g transform={`translate(${60 + side * 31} 79) rotate(${-side * a})`}>
      {/* 손: 털 소매 밖으로 나온 분홍 손가락 */}
      <path d="M-4.8 18 C-5.8 25 -3.8 26.6 -2.1 25 C-1.5 27.4 1.5 27.4 2.1 25 C3.8 26.6 5.8 25 4.8 18Z" fill={PAW} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <Img href={baked().arm} box={armSpec.box} />
    </g>
  );
}

function Eye({ x, y, kind = 'open', uid }: { x: number; y: number; kind?: Pose['eyes']; uid: string }) {
  if (kind === 'happy') return <path d={`M${x - 5.6} ${y + 2} q5.6 -7.6 11.2 0`} fill="none" stroke="#3a2118" strokeWidth="2.8" strokeLinecap="round" />;
  if (kind === 'closed') return <path d={`M${x - 5.4} ${y - 1} q5.4 5.6 10.8 0`} fill="none" stroke="#3a2118" strokeWidth="2.6" strokeLinecap="round" />;
  if (kind === 'shock')
    return (
      <g>
        <circle cx={x} cy={y} r="7.2" fill="#fff" stroke="#3a2118" strokeWidth="1.9" />
        <circle cx={x} cy={y} r="2.4" fill="#3a2118" />
      </g>
    );
  return (
    <g>
      <ellipse cx={x} cy={y} rx="6.4" ry="7" fill={INK} opacity=".35" />
      <ellipse cx={x} cy={y} rx="5.7" ry="6.4" fill={`url(#${uid}-eye)`} />
      <ellipse cx={x} cy={y + 3.6} rx="3.3" ry="1.9" fill="#a8683f" opacity=".6" />
      <circle cx={x - 1.9} cy={y - 2.5} r="2.1" fill="#fff" />
      <circle cx={x + 2.2} cy={y + 2.4} r=".95" fill="#fff" opacity=".85" />
    </g>
  );
}

const EyeDefs = ({ uid }: { uid: string }) => (
  <defs>
    <radialGradient id={`${uid}-eye`} cx=".5" cy=".42" r=".6">
      <stop offset="0" stopColor="#1d0f0a" />
      <stop offset=".7" stopColor="#2c1710" />
      <stop offset="1" stopColor="#4a291b" />
    </radialGradient>
  </defs>
);

export function NewHamster({ p, uid }: { p: Pose; uid: string }) {
  const b = baked();
  const m = '#4a291c';
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <EyeDefs uid={uid} />
      <ellipse cx="60" cy="109" rx="38" ry="4.2" fill="rgba(90,60,40,.18)" />
      <g transform={`translate(0 ${p.bob ?? 0}) rotate(${p.tilt ?? 0} 60 104)`}>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${60 + s * 29} 33) scale(${s} 1) rotate(18)`}>
            <Img href={b.ear} box={earSpec.box} />
          </g>
        ))}
        <Img href={b.body} box={bodySpec.box} />
        <Foot x={43} y={107} />
        <Foot x={77} y={107} />
        <g stroke="#fff" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".95">
          <path d="M47 71 q-12 -2 -21 -5 M47 73.5 q-12 1 -21 3 M73 71 q12 -2 21 -5 M73 73.5 q12 1 21 3" />
        </g>
        <Eye x={44.5} y={61} kind={p.eyes} uid={uid} />
        <Eye x={75.5} y={61} kind={p.eyes} uid={uid} />
        {p.mouth === 'open' && <path d="M54.2 73.2 q5.8 1.6 11.6 0 q-.6 8.2 -5.8 8.2 q-5.2 0 -5.8 -8.2z" fill="#c9504f" stroke={m} strokeWidth="1.5" strokeLinejoin="round" />}
        {p.mouth === 'open' && <path d="M56.8 79.4 q3.2 -2.6 6.4 0 q-1.2 1.6 -3.2 1.6 q-2 0 -3.2 -1.6z" fill="#ff9c96" />}
        {p.mouth === 'o' && <ellipse cx="60" cy="77" rx="3.4" ry="4.4" fill="#c9504f" stroke={m} strokeWidth="1.5" />}
        {p.mouth === 'line' && <path d="M60 70.5 v3 M56 74.6 q4 -1.6 8 0" fill="none" stroke={m} strokeWidth="1.7" strokeLinecap="round" />}
        {!p.mouth && <path d="M60 70 v2.6 M54.4 72.6 q.8 3.2 3.2 2.9 q2.2 -.2 2.4 -2.9 q.2 2.7 2.4 2.9 q2.4 .3 3.2 -2.9" fill="none" stroke={m} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
        <path d="M56.4 66.4 q3.6 -1.8 7.2 0 q.9 .9 -.2 2.1 l-2.2 2 q-1.2 1 -2.4 0 l-2.2 -2 q-1.1 -1.2 -.2 -2.1z" fill="#f0808a" stroke="#b9525c" strokeWidth=".7" />
        <ellipse cx="58.8" cy="67.2" rx="1.3" ry=".6" fill="#fff" opacity=".8" />
        {p.prop === 'laptop' && (
          <g stroke={INK} strokeWidth="1.9" strokeLinejoin="round">
            <path d="M34 85 q0 -2 2 -2 h48 q2 0 2 2 l2.4 19 h-56.8z" fill="#d3dbe8" />
            <path d="M29 104 h62 v2.6 q0 1.4 -1.4 1.4 h-59.2 q-1.4 0 -1.4 -1.4z" fill="#b7c2d4" />
            <path d="M60 90 q3.6 3.6 0 8 q-3.6 -4.4 0 -8z" fill="#8c98ad" stroke="none" />
          </g>
        )}
        {p.prop === 'cup' && (
          <g transform="translate(60 93)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
            <path d="M-9.5 -8 h19 l-1.6 15 q-.4 2.6 -3 2.6 h-9.8 q-2.6 0 -3 -2.6z" fill="#8fc7ee" />
            <ellipse cy="-8" rx="9.5" ry="2.3" fill="#7a4a2e" />
          </g>
        )}
        <Arm side={-1} a={p.l} />
        <Arm side={1} a={p.r} />
      </g>
    </svg>
  );
}

export function NewHamsterSide({ uid, step }: { uid: string; step: number }) {
  const b = baked();
  const d = step ? 4 : -4;
  return (
    <svg viewBox="0 0 140 100" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <EyeDefs uid={uid} />
      <ellipse cx="68" cy="94" rx="48" ry="4" fill="rgba(90,60,40,.18)" />
      <Foot x={40 - d} y={93} s={0.85} />
      <Foot x={94 + d} y={93} s={0.7} />
      <path d="M17 74 q-7 -1 -7 4 q1 4 8 3z" fill={PAW} stroke={INK} strokeWidth="1.3" />
      <g transform="translate(93 29) rotate(14) scale(.78)">
        <Img href={b.ear} box={earSpec.box} />
      </g>
      <g transform={`translate(0 ${step ? -1 : 0})`}>
        <Img href={b.side} box={sideSpec.box} />
        <g transform="translate(74 30) rotate(-14) scale(.98)">
          <Img href={b.earNear} box={earSpec.box} />
        </g>
        <Eye x={98} y={54} uid={uid} />
        <path d="M116.4 58.4 q4 .4 3.9 3.4 q-.4 2.7 -3.7 2.5 q-2.7 -.4 -2.5 -3.1 q.2 -2.6 2.3 -2.8z" fill="#f0808a" stroke="#b9525c" strokeWidth=".7" />
        <path d="M115.6 65 q-.6 4 -3.4 4 q-2.4 0 -3 -2.4" fill="none" stroke="#4a291c" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M106 65 q-9 -1 -17 -4 M106 67.4 q-9 1 -17 3" stroke="#fff" strokeWidth=".9" strokeLinecap="round" fill="none" />
      </g>
      <Foot x={50 + d} y={93} />
      <Foot x={84 - d} y={93.5} s={0.72} />
    </svg>
  );
}

export function NewCharSheet() {
  useMemo(baked, []);
  const cell = (w: number, h: number, node: React.ReactNode, label?: string, key?: React.Key) => (
    <figure key={key} style={{ margin: 0, width: w, textAlign: 'center', fontSize: 13 }}>
      <div style={{ width: w, height: h }}>{node}</div>
      {label}
    </figure>
  );
  return (
    <div style={{ padding: 16, background: '#faf6ef', width: 1180, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end' }}>
        {cell(220, 220, <HamsterSprite custom={{ ...DEFAULT_CUSTOM, outfit: 'none' }} pose={{ pose: 'front', action: 'idle' }} still />, '지금')}
        {cell(400, 400, <NewHamster p={POSES[0]} uid="big" />, '새 그림체')}
        {cell(480, 343, <NewHamsterSide uid="bigs" step={0} />, '새 그림체 (옆)')}
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', marginTop: 16 }}>
        {POSES.map((p, i) => cell(190, 190, <NewHamster p={p} uid={`p${i}`} />, p.name, i))}
      </div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end', marginTop: 12 }}>
        {POSES.map((p, i) => cell(74, 74, <NewHamster p={p} uid={`s${i}`} />, undefined, i))}
        {[0, 1].map((k) => cell(92, 66, <NewHamsterSide uid={`ss${k}`} step={k} />, undefined, `s${k}`))}
        <span style={{ fontSize: 13 }}>← 방 안에서 보이는 크기</span>
      </div>
    </div>
  );
}
