/**
 * 캐릭터 새 그림체 시안 (개발용): 찹쌀떡 비율 + 한 올씩 심은 털. 귀여움의 기준을 세 가지로 달리해 비교한다.
 * 정면 viewBox 0 0 120 120, 바닥 y≈107 — 지금 그림과 같은 틀이라 나중에 갈아 끼우기 쉽다.
 * 리그: 몸·얼굴 비율은 고정, 팔은 어깨를 축으로 각도만 바뀐다. 팔 뿌리는 몸 털에 스며든다.
 */
import { useMemo } from 'react';
import { bakeFur, mix, rgb, smooth, type FurSpec, type RGB } from '../components/hamster/fur';
import { HamsterSprite } from '../components/hamster/HamsterSprite';
import { DEFAULT_CUSTOM } from '../domain/customization';

type Pose = { name: string; l: number; r: number; eyes?: 'open' | 'happy' | 'shock' | 'closed'; mouth?: 'w' | 'open' | 'o' | 'line'; tilt?: number; bob?: number; prop?: 'laptop' | 'cup' };

const POSES: Pose[] = [
  { name: '가만히', l: -48, r: -48 },
  { name: '손 흔들기', l: -48, r: 132, eyes: 'happy', mouth: 'open', tilt: 3 },
  { name: '만세', l: 138, r: 138, eyes: 'happy', mouth: 'open', bob: -4 },
  { name: '타자', l: -36, r: -36, mouth: 'line', prop: 'laptop' },
  { name: '커피', l: -66, r: -66, eyes: 'closed', prop: 'cup' },
  { name: '깜짝', l: 92, r: 92, eyes: 'shock', mouth: 'o' },
];

interface Look {
  id: string;
  name: string;
  body: string;
  side: string;
  gold: string;
  deep: string;
  cream: string;
  shade: string;
  ear: string;
  earIn: string;
  ink: string;
  line: number;
  /** 얼굴 가운데(코) 높이 */
  fy: number;
  eyeDx: number;
  eyeDy: number;
  eye: [number, number];
  earAt: [dx: number, y: number, scale: number];
  fur: number;
  tuft: number;
  arm: number;
  armAt: [dx: number, y: number];
  foot: number;
  /** 크림색이 퍼진 정도 */
  creamK: number;
}

const MOCHI = 'M60 25 C85 25 100 41 102 67 C104 93 91 107 60 107 C29 107 16 93 18 67 C20 41 35 25 60 25Z';
const BALL = 'M60 28 C87 28 104 45 105 70 C106 95 90 107 60 107 C30 107 14 95 15 70 C16 45 33 28 60 28Z';
const MOCHI_S = 'M52 92 C32 92 23 82 23 63 C24 40 41 26 65 26 C92 26 112 41 114 63 C115 82 106 92 86 92Z';
const BALL_S = 'M52 92 C30 92 20 82 20 65 C20 43 39 29 64 29 C92 29 113 43 114 65 C115 83 104 92 84 92Z';

const LOOKS: Look[] = [
  {
    id: 'a', name: '1. 찹쌀떡 (지금 비율 그대로 + 짧고 고운 털)', body: MOCHI, side: MOCHI_S,
    gold: '#fdcb95', deep: '#f7b77b', cream: '#fff6ea', shade: '#dd9560', ear: '#cf9468', earIn: '#ffc4bf', ink: '#8a5a45', line: 1,
    fy: 73, eyeDx: 19, eyeDy: -5.5, eye: [4.5, 5.1], earAt: [28, 33, 0.8], fur: 0.62, tuft: 0.6, arm: 0.66, armAt: [24, 83], foot: 0.78, creamK: 0.85,
  },
  {
    id: 'b', name: '2. 아기 얼굴 (왕눈이 + 넓은 이마)', body: MOCHI, side: MOCHI_S,
    gold: '#fcc48a', deep: '#f5ad6e', cream: '#fff6ea', shade: '#d58a54', ear: '#e0a273', earIn: '#ffbdb9', ink: '#7a4c3a', line: 1.05,
    fy: 77, eyeDx: 18.5, eyeDy: -5, eye: [6.7, 7.5], earAt: [29, 34, 0.78], fur: 0.72, tuft: 0.7, arm: 0.66, armAt: [25, 86], foot: 0.78, creamK: 1,
  },
  {
    id: 'c', name: '3. 솜뭉치 (외곽선 거의 없이 뽀송뽀송)', body: BALL, side: BALL_S,
    gold: '#ffdcb4', deep: '#fbc892', cream: '#fffaf2', shade: '#e5a878', ear: '#efb58c', earIn: '#ffcbc7', ink: '#c08a68', line: 0.7,
    fy: 76, eyeDx: 18, eyeDy: -4.5, eye: [5, 5.7], earAt: [28, 37, 0.74], fur: 1.05, tuft: 1.15, arm: 0.64, armAt: [25, 86], foot: 0.74, creamK: 1.15,
  },
];

const PAW = '#ffc3bf';
const EYE_INK = '#3b221a';
const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
const soft = (d: number, a = 0.6, b = 1.12) => 1 - smooth(a, b, d);

function specs(v: Look) {
  const gold = rgb(v.gold), deep = rgb(v.deep), cream = rgb(v.cream), shade = rgb(v.shade), ink = rgb(v.ink), earC = rgb(v.ear);
  const light: RGB = [255, 248, 232];
  const pink: RGB = [255, 150, 148];
  const base = { shade, light, ink, line: v.line };
  const K = v.creamK;
  const body: FurSpec = {
    ...base,
    box: [0, 12, 120, 106],
    path: v.body,
    center: [60, 68],
    color: (x, y) => {
      const c = mix(gold, deep, smooth(62, 28, y) * 0.6);
      const cr = Math.max(soft(ell(x, y, 60, v.fy + 2, 13 * K, 8.5 * K)), soft(ell(x, y, 60, 101, 27 * K, 17 * K)) * 0.95);
      const bl = Math.max(...[-1, 1].map((s) => soft(ell(x, y, 60 + s * (v.eyeDx + 8.5), v.fy + 2, 9.5, 6), 0.05)));
      return mix(mix(c, cream, cr), pink, bl * 0.52);
    },
    flow: (x, y) => {
      const dx = x - 60, dy = y - v.fy + 4;
      const d = Math.hypot(dx, dy) || 1;
      return Math.atan2(dy / d + 0.2 + smooth(12, 44, d) * 0.55, (dx / d) * (1.15 - smooth(82, 105, y) * 0.5));
    },
    len: (x, y) => (2.8 + smooth(8, 36, Math.hypot(x - 60, y - v.fy)) * 4.6) * v.fur,
    far: (x, y) => Math.hypot(x - 60, y - v.fy + 4) + smooth(76, 107, y) * 26,
    tuft: (x, y) => (y > 103 ? 1 : (3.6 + smooth(60, 80, y) * smooth(20, 36, Math.abs(x - 60))) * v.tuft),
  };
  const arm: FurSpec = {
    ...base,
    box: [-14, -10, 28, 42],
    path: 'M0 -7 C7 -7 8.6 -1 8.4 6 C8.2 14 6.4 18 0 18 C-6.4 18 -8.2 14 -8.4 6 C-8.6 -1 -7 -7 0 -7Z',
    center: [0, 6],
    color: (_x, y) => mix(gold, cream, smooth(4, 18, y) * 0.5),
    flow: (x) => Math.PI / 2 - x * 0.05,
    len: () => 5 * Math.max(0.7, v.fur),
    far: (_x, y) => y,
    line: v.line / v.arm,
    tuft: () => 2 * Math.max(0.6, v.tuft),
    seed: 21,
    fade: [-3, 10],
  };
  const ear: FurSpec = {
    ...base,
    box: [-18, -18, 36, 36],
    path: 'M0 -12 C8 -12 12.5 -6 12.5 1 C12.5 8 7 12 0 12 C-7 12 -12.5 8 -12.5 1 C-12.5 -6 -8 -12 0 -12Z',
    center: [0, 0],
    color: (x, y) => mix(rgb(v.earIn), earC, smooth(0.52, 0.82, ell(x, y, 0, 2, 11, 11))),
    shade: mix(shade, earC, 0.4),
    flow: (x, y) => (ell(x, y, 0, 2, 11, 11) > 0.62 ? Math.atan2(y - 5, x) : -Math.PI / 2 + x * 0.05),
    len: () => 2.6,
    far: (x, y) => -Math.hypot(x, y - 2),
    line: v.line / v.earAt[2],
    tuft: () => 1.6 * Math.max(0.7, v.tuft),
    seed: 33,
  };
  const sfx = 104, sfy = v.fy - 11;
  const side: FurSpec = {
    ...base,
    box: [0, 14, 140, 88],
    path: v.side,
    center: [64, 62],
    color: (x, y) => {
      const c = mix(gold, deep, smooth(58, 32, y) * 0.6);
      const cr = Math.max(soft(ell(x, y, 112, sfy + 4, 12 * K, 9 * K)), soft(ell(x, y, 74, 95, 38 * K, 15 * K)) * 0.95);
      return mix(mix(c, cream, cr), pink, soft(ell(x, y, 86, sfy + 5, 8.5, 5.4), 0.15) * 0.62);
    },
    flow: (x, y) => {
      const dx = x - sfx - 8, dy = y - sfy;
      const d = Math.hypot(dx, dy) || 1;
      return Math.atan2((dy / d) * 0.8 + 0.2 + smooth(62, 92, y) * 0.7, dx / d);
    },
    len: (x) => (2.8 + smooth(106, 70, x) * 4.6) * v.fur,
    far: (x, y) => Math.hypot(x - sfx - 8, (y - sfy) * 0.8),
    tuft: (x, y) => (y > 89 ? 1.4 : x > 106 ? 1.6 : 3.8) * v.tuft,
    seed: 5,
  };
  return { body, arm, ear, side };
}

type Baked = Record<'body' | 'arm' | 'ear' | 'earNear' | 'side', { href: string; box: FurSpec['box'] }>;
const cache = new Map<string, Baked>();
function baked(v: Look): Baked {
  const hit = cache.get(v.id);
  if (hit) return hit;
  const s = specs(v);
  const f = (x: FurSpec, k = 6) => ({ href: bakeFur(x, k), box: x.box });
  const b: Baked = { body: f(s.body), arm: f(s.arm), ear: f(s.ear), earNear: f({ ...s.ear, fade: [15, 5] }), side: f(s.side) };
  cache.set(v.id, b);
  return b;
}

const Img = ({ i }: { i: Baked['body'] }) => <image href={i.href} x={i.box[0]} y={i.box[1]} width={i.box[2]} height={i.box[3]} />;

/** 동글동글한 작은 발 (발가락은 살짝만) */
function Foot({ v, x, y, s = 1 }: { v: Look; x: number; y: number; s?: number }) {
  const k = v.foot * s;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={v.ink} strokeWidth={(v.line * 1.15) / k} strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="0" cy="-1" rx="9.5" ry="5.2" fill={PAW} />
      <path d="M-3 1.4 v2 M3 1.4 v2" fill="none" />
    </g>
  );
}

function Arm({ v, side, a }: { v: Look; side: 1 | -1; a: number }) {
  const up = smooth(60, 125, a);
  return (
    <g transform={`translate(${60 + side * (v.armAt[0] + up * 10)} ${v.armAt[1] - up * 9}) rotate(${-side * a}) scale(${v.arm})`}>
      <ellipse cx="0" cy="19" rx="5.6" ry="5" fill={PAW} stroke={v.ink} strokeWidth={(v.line * 1.15) / v.arm} />
      <Img i={baked(v).arm} />
    </g>
  );
}

function Eye({ v, x, y, kind = 'open' }: { v: Look; x: number; y: number; kind?: Pose['eyes'] }) {
  const [rx, ry] = v.eye;
  const w = Math.max(5, rx);
  if (kind === 'happy') return <path d={`M${x - w} ${y + 2} q${w} ${-w * 1.45} ${w * 2} 0`} fill="none" stroke={EYE_INK} strokeWidth="2.3" strokeLinecap="round" />;
  if (kind === 'closed') return <path d={`M${x - w} ${y - 1} q${w} ${w} ${w * 2} 0`} fill="none" stroke={EYE_INK} strokeWidth="2.2" strokeLinecap="round" />;
  if (kind === 'shock')
    return (
      <g>
        <circle cx={x} cy={y} r={w + 1} fill="#fff" stroke={EYE_INK} strokeWidth="1.6" />
        <circle cx={x} cy={y} r="1.9" fill={EYE_INK} />
      </g>
    );
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={EYE_INK} />
      <ellipse cx={x} cy={y + ry * 0.5} rx={rx * 0.6} ry={ry * 0.32} fill="#a56a4c" opacity=".65" />
      <circle cx={x - rx * 0.32} cy={y - ry * 0.4} r={rx * 0.38} fill="#fff" />
      <circle cx={x + rx * 0.4} cy={y + ry * 0.36} r={rx * 0.17} fill="#fff" opacity=".9" />
    </g>
  );
}

const Nose = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 2.6} ${y - 1.2} q2.6 -1.5 5.2 0 q.7 .7 -.1 1.6 l-1.5 1.4 q-1 .8 -2 0 l-1.5 -1.4 q-.8 -.9 -.1 -1.6z`} fill="#f58b94" />;

export function NewHamster({ v, p }: { v: Look; p: Pose }) {
  const b = baked(v);
  const m = '#6b3f31';
  const y = v.fy;
  const [ex, ey, es] = v.earAt;
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <ellipse cx="60" cy="108.5" rx="36" ry="3.8" fill="rgba(120,80,50,.15)" />
      <g transform={`translate(0 ${p.bob ?? 0}) rotate(${p.tilt ?? 0} 60 104)`}>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${60 + s * ex} ${ey}) scale(${s * es} ${es}) rotate(20)`}><Img i={b.ear} /></g>
        ))}
        <Img i={b.body} />
        <Foot v={v} x={46} y={107} />
        <Foot v={v} x={74} y={107} />
        <Eye v={v} x={60 - v.eyeDx} y={y + v.eyeDy} kind={p.eyes} />
        <Eye v={v} x={60 + v.eyeDx} y={y + v.eyeDy} kind={p.eyes} />
        <g transform={`translate(0 ${y - 71})`}>
          {p.mouth === 'open' && <path d="M55.6 74.4 q4.4 1 8.8 0 q-.5 6 -4.4 6 q-3.9 0 -4.4 -6z" fill="#e0625f" stroke={m} strokeWidth="1.2" strokeLinejoin="round" />}
          {p.mouth === 'o' && <ellipse cx="60" cy="77.4" rx="2.4" ry="3.1" fill="#e0625f" stroke={m} strokeWidth="1.2" />}
          {p.mouth === 'line' && <path d="M57.4 75.6 h5.2" fill="none" stroke={m} strokeWidth="1.5" strokeLinecap="round" />}
          {!p.mouth && <path d="M55.8 73.9 q.4 2.5 2.3 2.4 q1.8 -.1 1.9 -2.2 q.1 2.1 1.9 2.2 q1.9 .1 2.3 -2.4" fill="none" stroke={m} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />}
          <Nose x={60} y={71.4} />
        </g>
        {p.prop === 'laptop' && (
          <g stroke={v.ink} strokeWidth="1.5" strokeLinejoin="round">
            <path d="M38 88 q0 -2 2 -2 h40 q2 0 2 2 l2 16 h-48z" fill="#dbe4f0" />
            <path d="M33 104 h54 v2.4 q0 1.4 -1.4 1.4 h-51.2 q-1.4 0 -1.4 -1.4z" fill="#bfcadb" />
            <path d="M60 91.6 q3 3.2 0 7 q-3 -3.8 0 -7z" fill="#97a5bb" stroke="none" />
          </g>
        )}
        {p.prop === 'cup' && (
          <g transform={`translate(60 ${v.armAt[1] + 9}) scale(.82)`} stroke={v.ink} strokeWidth="1.7" strokeLinejoin="round">
            <path d="M-9 -7 h18 l-1.5 13 q-.4 2.4 -2.8 2.4 h-9.4 q-2.4 0 -2.8 -2.4z" fill="#a8d5f2" />
            <ellipse cy="-7" rx="9" ry="2.1" fill="#9a6a4c" />
          </g>
        )}
        <Arm v={v} side={-1} a={p.l} />
        <Arm v={v} side={1} a={p.r} />
      </g>
    </svg>
  );
}

export function NewHamsterSide({ v, step }: { v: Look; step: number }) {
  const b = baked(v);
  const d = step ? 3 : -3;
  const y = v.fy - 11;
  const es = v.earAt[2];
  const top = v.earAt[1];
  return (
    <svg viewBox="0 0 140 100" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <ellipse cx="68" cy="93.5" rx="40" ry="3.6" fill="rgba(120,80,50,.15)" />
      <Foot v={v} x={48 - d} y={92.5} s={0.85} />
      <Foot v={v} x={90 + d} y={92.5} s={0.75} />
      <circle cx="21.5" cy="77" r="3.8" fill={PAW} stroke={v.ink} strokeWidth={v.line * 1.15} />
      <g transform={`translate(93 ${top - 1}) rotate(22) scale(${es * 0.8})`}><Img i={b.ear} /></g>
      <g transform={`translate(0 ${step ? -1 : 0})`}>
        <Img i={b.side} />
        <g transform={`translate(74 ${top - 2}) rotate(-8) scale(${es})`}><Img i={b.earNear} /></g>
        <Eye v={v} x={95} y={y - 1} />
        <Nose x={114} y={y + 3} />
        <path d={`M113.6 ${y + 6.4} q-.6 2.4 -2.6 2.3 q-1.8 0 -2.2 -1.8`} fill="none" stroke="#6b3f31" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <Foot v={v} x={55 + d} y={93} />
      <Foot v={v} x={82 - d} y={93} s={0.8} />
    </svg>
  );
}

export function NewCharSheet() {
  useMemo(() => LOOKS.forEach(baked), []);
  const cell = (w: number, h: number, node: React.ReactNode, label?: string, key?: React.Key) => (
    <figure key={key} style={{ margin: 0, width: w, textAlign: 'center', fontSize: 13 }}>
      <div style={{ width: w, height: h }}>{node}</div>
      {label}
    </figure>
  );
  return (
    <div style={{ padding: 16, background: '#faf6ef', width: 1180, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
        {cell(230, 230, <HamsterSprite custom={{ ...DEFAULT_CUSTOM, outfit: 'none' }} pose={{ pose: 'front', action: 'idle' }} still />, '지금')}
        {LOOKS.map((v) => cell(300, 300, <NewHamster v={v} p={POSES[0]} />, v.name, v.id))}
      </div>
      {LOOKS.map((v) => (
        <div key={v.id} style={{ display: 'flex', gap: 4, alignItems: 'flex-end', marginTop: 10 }}>
          <b style={{ width: 18 }}>{v.name[0]}</b>
          {POSES.map((p, i) => cell(132, 132, <NewHamster v={v} p={p} />, p.name, i))}
          {cell(160, 114, <NewHamsterSide v={v} step={0} />, '옆')}
          {cell(70, 70, <NewHamster v={v} p={POSES[1]} />, '방 크기')}
          {cell(84, 60, <NewHamsterSide v={v} step={1} />)}
        </div>
      ))}
    </div>
  );
}
