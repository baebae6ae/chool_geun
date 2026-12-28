/**
 * 캐릭터 새 그림체 시안 (개발용): 찹쌀떡 비율 + 한 올씩 심은 털, 다섯 종.
 * 정면 viewBox 0 0 120 120, 바닥 y≈107 — 지금 그림과 같은 틀이라 나중에 갈아 끼우기 쉽다.
 * 리그: 몸·얼굴 틀은 다섯 종이 같고 귀·무늬·손발·꼬리만 다르다. 팔은 어깨를 축으로 각도만 바뀐다.
 */
import { bakeFur, mix, rgb, smooth, type FurSpec, type RGB } from '../components/hamster/fur';
import { COLORS } from '../domain/customization';
import type { Species } from '../domain/types';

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
  /** 굽기 저장 이름 (종 + 색) */
  id?: string;
  sp: Species;
  name: string;
  /** 몸 / 정수리·등 / 배·주둥이 / 그늘 / 외곽선 */
  gold: string;
  deep: string;
  cream: string;
  shade: string;
  paleShade?: string;
  ink: string;
  /** 귀(포인트) 색과 귀 안쪽 */
  ear: string;
  earIn: string;
  paw: string;
  foot: string;
}

const LOOKS: Look[] = [
  { sp: 'hamster', name: '햄스터', gold: '#fdcd99', deep: '#f8ba80', cream: '#fff7ec', shade: '#dd9862', ink: '#8f5f49', ear: '#d29a70', earIn: '#ffc4bf', paw: '#ffc3bf', foot: '#ffc3bf' },
  { sp: 'rabbit', name: '토끼', gold: '#fff1de', deep: '#fce4c9', cream: '#fffdf9', shade: '#dfb48c', paleShade: '#efc6a0', ink: '#a07860', ear: '#fbe2c6', earIn: '#ffc4c0', paw: '#fff7ec', foot: '#fff3e4' },
  { sp: 'bird', name: '오목눈이', gold: '#ffffff', deep: '#fbf8f5', cream: '#ffffff', shade: '#c4b6b0', paleShade: '#dcd0cc', ink: '#8a766c', ear: '#7a6256', earIn: '#ffffff', paw: '#f6b45e', foot: '#f6b45e' },
  { sp: 'cat', name: '샴고양이', gold: '#fff2e0', deep: '#fce8d0', cream: '#fffaf3', shade: '#d3a882', paleShade: '#ecc6a2', ink: '#80594a', ear: '#96694f', earIn: '#f3b3ab', paw: '#a47860', foot: '#a47860' },
  { sp: 'lop', name: '롭이어', gold: '#f3d0ae', deep: '#e8b993', cream: '#fff6ea', shade: '#c18c64', ink: '#8a5c48', ear: '#c4906c', earIn: '#ffc4bf', paw: '#fbe6cf', foot: '#f8dcbf' },
];

const hex = (c: RGB) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
/** 꾸미기에서 고른 털 색을 종의 무늬 자리에 맞춰 입힌다 (무늬 위치는 그대로, 색만 바뀐다) */
export function tint(v: Look, color: (typeof COLORS)[number]): Look {
  const c = { body: rgb(color.body), shade: rgb(color.shade), cream: rgb(color.cream), ear: rgb(color.ear), line: rgb(color.line) };
  const cat = v.sp === 'cat';
  const body = cat ? mix(c.cream, c.body, 0.16) : c.body;
  // 진한 무늬(샴 포인트·오목눈이 날개·늘어진 귀): 털 색과 같은 계열의 짙은 색
  const point = cat ? mix(c.line, c.ear, 0.45) : v.sp === 'bird' ? mix(c.ear, c.line, 0.45) : c.ear;
  const own = v.sp === 'hamster';
  const paw = cat ? mix(point, [255, 235, 220], 0.12) : v.sp === 'rabbit' || v.sp === 'lop' ? mix(body, c.cream, 0.7) : rgb(v.paw);
  return {
    ...v,
    id: `${v.sp}-${color.id}`,
    name: color.label,
    gold: hex(body),
    deep: hex(mix(body, c.shade, 0.32)),
    cream: hex(c.cream),
    shade: hex(mix(c.shade, c.line, 0.3)),
    paleShade: hex(mix(c.shade, c.cream, 0.12)),
    ink: hex(mix(c.line, [116, 80, 66], 0.5)),
    ear: hex(own || v.sp === 'cat' || v.sp === 'bird' || v.sp === 'lop' ? point : mix(body, c.shade, 0.25)),
    paw: hex(paw),
    foot: hex(own || v.sp === 'bird' ? rgb(v.foot) : paw),
  };
}

const MOCHI = 'M60 25 C85 25 100 41 102 67 C104 93 91 107 60 107 C29 107 16 93 18 67 C20 41 35 25 60 25Z';
const MOCHI_S = 'M52 92 C32 92 23 82 23 63 C24 40 41 26 65 26 C92 26 112 41 114 63 C115 82 106 92 86 92Z';
/** 모든 종 공통 얼굴 틀 */
const FY = 73, EYE_DX = 19, EYE_DY = -5.5, EYE: [number, number] = [4.6, 5.2];
const SFY = 62;
const LINE = 0.95, FUR = 0.84, TUFT = 0.88, ARM = 0.68;
const EYE_INK = '#3b221a', MOUTH = '#6b3f31';

const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
const soft = (d: number, a = 0.6, b = 1.12) => 1 - smooth(a, b, d);
const PINK: RGB = [255, 150, 148];

type EarShape = { path: string; box: FurSpec['box']; center: [number, number]; inner: (x: number, y: number) => number; flow: FurSpec['flow']; far: FurSpec['far']; len: number; tuft: number; fade: [number, number] };
const EARS: Record<'round' | 'long' | 'tri' | 'lop', EarShape> = {
  round: {
    path: 'M0 -12 C8 -12 12.5 -6 12.5 1 C12.5 8 7 12 0 12 C-7 12 -12.5 8 -12.5 1 C-12.5 -6 -8 -12 0 -12Z', box: [-18, -18, 36, 36], center: [0, 0],
    inner: (x, y) => ell(x, y, 0, 2, 7.6, 7.6), flow: (x, y) => Math.atan2(y - 5, x), far: (x, y) => -Math.hypot(x, y - 2), len: 2.6, tuft: 1.5, fade: [15, 5],
  },
  long: {
    path: 'M0 -24 C6.5 -24 9.5 -15 9.5 -3 C9.5 8 7 16 0 16 C-7 16 -9.5 8 -9.5 -3 C-9.5 -15 -6.5 -24 0 -24Z', box: [-16, -31, 32, 54], center: [0, -3],
    inner: (x, y) => ell(x, y, 0, 0, 5, 17), flow: (x, y) => (ell(x, y, 0, 0, 5, 17) > 1 ? Math.atan2(-1, x * 0.16) : -Math.PI / 2 + x * 0.04), far: (_x, y) => -y, len: 3.6, tuft: 1.7, fade: [20, 8],
  },
  tri: {
    path: 'M1 -16 C4 -16.5 6 -13 9 -6 C12 1 13 7 12 11 C6 14 -8 14 -13 10 C-13 4 -9 -5 -4 -13 C-2.4 -15.4 -1 -16 1 -16Z', box: [-19, -23, 38, 42], center: [0, 1],
    inner: (x, y) => Math.max(ell(x, y, 0, 5, 7, 12.5), (Math.abs(x) * 1.5 - y + 1) / 14), flow: (x, y) => Math.atan2(-1.1, (x + 0.01) * 0.09 - (y > 6 ? 0 : 0)), far: (_x, y) => -y, len: 3.2, tuft: 1.6, fade: [13, 8],
  },
  lop: {
    path: 'M-2 -20 C5 -21 9 -14 10 -2 C11 10 8 21 1 21 C-6 21 -10 11 -9 -1 C-8.4 -11 -7 -19 -2 -20Z', box: [-17, -27, 36, 56], center: [0.5, 1],
    inner: () => 9, flow: (x) => Math.PI / 2 - x * 0.05, far: (_x, y) => y, len: 5.4, tuft: 2, fade: [-20, -9],
  },
};
const earOf = (sp: Species) => (sp === 'hamster' ? 'round' : sp === 'rabbit' ? 'long' : sp === 'cat' ? 'tri' : sp === 'lop' ? 'lop' : null);

function specs(v: Look) {
  const c = { gold: rgb(v.gold), deep: rgb(v.deep), cream: rgb(v.cream), ear: rgb(v.ear), earIn: rgb(v.earIn) };
  const { sp } = v;
  const base = { shade: rgb(v.shade), light: [255, 250, 238] as RGB, paleShade: v.paleShade ? rgb(v.paleShade) : undefined, ink: rgb(v.ink), line: LINE };
  const dark = { ...base, shade: mix(c.ear, [60, 34, 24], 0.45), light: mix(c.ear, [255, 240, 220], 0.75) };
  const body: FurSpec = {
    ...base,
    box: [0, 12, 120, 106],
    path: MOCHI,
    center: [60, 68],
    color: (x, y) => {
      let k = mix(c.gold, c.deep, smooth(62, 28, y) * 0.6);
      k = mix(k, c.cream, Math.max(soft(ell(x, y, 60, FY + 2, 12, 8)), soft(ell(x, y, 60, 101, 27, 18)) * 0.95));
      const dx = Math.abs(x - 60);
      // 샴: 코에서 이마 쪽으로 번진 얼굴 포인트
      if (sp === 'cat') k = mix(k, c.ear, soft(ell(x, y, 60, FY - 3.5, 13.5, 11.5), 0.15, 1.1) * 0.62);
      // 오목눈이: 눈 위에서 정수리 옆으로 흐르는 눈썹 무늬
      if (sp === 'bird') k = mix(k, c.ear, soft(ell(dx * 0.86 + y * 0.5, y * 0.86 - dx * 0.5, 23 * 0.86 + 45 * 0.5, 45 * 0.86 - 23 * 0.5, 4.6, 15), 0.35, 1.1) * 0.8);
      const bl = soft(ell(dx, y, EYE_DX + 8.5, FY + 2, 9.5, 6), 0.05);
      return mix(k, PINK, bl * (sp === 'bird' || sp === 'rabbit' ? 0.42 : 0.52));
    },
    flow: (x, y) => {
      const dx = x - 60, dy = y - FY + 4;
      const d = Math.hypot(dx, dy) || 1;
      return Math.atan2(dy / d + 0.2 + smooth(12, 44, d) * 0.55, (dx / d) * (1.15 - smooth(82, 105, y) * 0.5));
    },
    len: (x, y) => (2.8 + smooth(8, 36, Math.hypot(x - 60, y - FY)) * 4.6) * FUR,
    far: (x, y) => Math.hypot(x - 60, y - FY + 4) + smooth(76, 107, y) * 26,
    tuft: (x, y) => (y > 103 ? 1 : (3.6 + smooth(60, 80, y) * smooth(20, 36, Math.abs(x - 60))) * TUFT),
  };
  const side: FurSpec = {
    ...base,
    box: [0, 14, 140, 88],
    path: MOCHI_S,
    center: [66, 61],
    color: (x, y) => {
      let k = mix(c.gold, c.deep, smooth(58, 32, y) * 0.6);
      k = mix(k, c.cream, Math.max(soft(ell(x, y, 112, SFY + 4, 12, 9)), soft(ell(x, y, 74, 95, 38, 16)) * 0.95));
      if (sp === 'cat') k = mix(k, c.ear, soft(ell(x, y, 112, SFY - 1, 13, 12), 0.15, 1.1) * 0.62);
      if (sp === 'bird') k = mix(k, c.ear, soft(ell(x * 0.93 - y * 0.37, y * 0.93 + x * 0.37, 80 * 0.93 - 40 * 0.37, 40 * 0.93 + 80 * 0.37, 25, 6), 0.4, 1.1) * 0.8);
      return mix(k, PINK, soft(ell(x, y, 86, SFY + 5, 9.5, 6), 0.05) * 0.5);
    },
    flow: (x, y) => {
      const dx = x - 112, dy = y - SFY;
      const d = Math.hypot(dx, dy) || 1;
      return Math.atan2((dy / d) * 0.8 + 0.2 + smooth(62, 92, y) * 0.7, dx / d);
    },
    len: (x) => (2.8 + smooth(106, 70, x) * 4.6) * FUR,
    far: (x, y) => Math.hypot(x - 112, (y - SFY) * 0.8),
    tuft: (x, y) => (y > 89 ? 1.4 : x > 106 ? 1.6 : 3.8) * TUFT,
    seed: 5,
  };
  const arm: FurSpec = {
    ...base,
    box: [-14, -10, 28, 42],
    path: 'M0 -7 C7 -7 8.6 -1 8.4 6 C8.2 14 6.4 18 0 18 C-6.4 18 -8.2 14 -8.4 6 C-8.6 -1 -7 -7 0 -7Z',
    center: [0, 6],
    color: (_x, y) => (sp === 'cat' ? mix(c.gold, c.ear, smooth(6, 17, y) * 0.75) : mix(c.gold, c.cream, smooth(4, 18, y) * 0.5)),
    flow: (x) => Math.PI / 2 - x * 0.05,
    len: () => 4.4,
    far: (_x, y) => y,
    line: LINE / ARM,
    tuft: () => 1.8,
    seed: 21,
    fade: [-3, 10],
  };
  // 오목눈이 날개: 팔 대신. 끝으로 갈수록 진하고 깃 가장자리는 밝다
  const wing: FurSpec = {
    ...dark,
    box: [-17, -12, 34, 54],
    path: 'M0 -7 C8 -7 11 0 10.6 10 C10.2 21 6 31 0 33 C-6 31 -10.2 21 -10.6 10 C-11 0 -8 -7 0 -7Z',
    center: [0, 11],
    color: (x, y) => mix(mix(c.gold, c.ear, smooth(-6, 8, y)), c.gold, soft(ell(x, y, 0, 12, 3, 9), 0.2, 1.1) * 0.5),
    flow: (x) => Math.PI / 2 - x * 0.04,
    len: () => 6,
    far: (_x, y) => y,
    line: LINE / ARM,
    tuft: (_x, y) => (y > 22 ? 3 : 1.6),
    seed: 12,
    fade: [-8, 1],
  };
  const tail: FurSpec =
    sp === 'bird'
      ? { ...dark, box: [-14, -8, 28, 56], path: 'M0 -5 C5 -5 6 0 6 10 C6 24 6 34 4 38 C1 40 -1 40 -4 38 C-6 34 -6 24 -6 10 C-6 0 -5 -5 0 -5Z', center: [0, 16], color: () => c.ear, flow: () => Math.PI / 2, len: () => 7, far: (_x, y) => y, tuft: (_x, y) => (y > 34 ? 3 : 1), seed: 8 }
      : sp === 'cat'
        ? { ...dark, box: [-18, -26, 38, 52], path: 'M-7 20 C-8.4 8 -8.6 -6 -4 -14 C0 -21 11.5 -20.5 12 -12.5 C12.3 -7.6 7.6 -5.6 6.8 1 C6.2 8 6.8 14 7 20 C3 22 -3 22 -7 20Z', center: [-0.6, -1], color: () => c.ear, flow: (x, y) => -Math.PI / 2 + smooth(0, -16, y) * 1.1 + x * 0.02, len: () => 4, far: (x, y) => -y + x * 0.4, tuft: (_x, y) => (y > 12 ? 0 : 1.4), seed: 8 }
        : { ...base, box: [-14, -14, 28, 28], path: 'M0 -7 C5 -7 7.5 -4 7.5 0 C7.5 4 5 7 0 7 C-5 7 -7.5 4 -7.5 0 C-7.5 -4 -5 -7 0 -7Z', center: [0, 0], color: () => c.cream, flow: (x, y) => Math.atan2(y, x), len: () => 4, far: (x, y) => -Math.hypot(x, y), tuft: () => 2.8, seed: 8 };
  const kind = earOf(sp);
  const e = kind && EARS[kind];
  const ear: FurSpec | null = e && {
    ...(sp === 'cat' || sp === 'lop' ? dark : base),
    box: e.box,
    path: e.path,
    center: e.center,
    color: (x, y) => mix(c.earIn, c.ear, smooth(0.75, 1.15, e.inner(x, y))),
    shade: mix(sp === 'cat' ? [70, 42, 30] : base.shade, c.ear, 0.4),
    flow: e.flow,
    len: () => e.len,
    far: e.far,
    tuft: () => e.tuft,
    seed: 33,
  };
  return { body, side, arm: sp === 'bird' ? wing : arm, tail, ear, earNear: ear && { ...ear, fade: e!.fade } };
}

type Part = { href: string; box: FurSpec['box'] };
type Baked = Record<'body' | 'side' | 'arm' | 'tail', Part> & { ear: Part | null; earNear: Part | null };
const cache = new Map<string, Baked>();
/** 부위마다 처음 쓸 때 한 번만 굽는다 */
function baked(v: Look): Baked {
  const id = v.id ?? v.sp;
  const hit = cache.get(id);
  if (hit) return hit;
  const s = specs(v);
  const done: Partial<Record<keyof Baked, Part | null>> = {};
  const b = {} as Baked;
  (Object.keys(s) as (keyof Baked)[]).forEach((k) =>
    Object.defineProperty(b, k, { get: () => (k in done ? done[k] : (done[k] = s[k] && { href: bakeFur(s[k], 5.5), box: s[k].box })) }),
  );
  cache.set(id, b);
  return b;
}

const Img = ({ i }: { i: Part | null }) => (i ? <image href={i.href} x={i.box[0]} y={i.box[1]} width={i.box[2]} height={i.box[3]} /> : null);

function Foot({ v, x, y, s = 1 }: { v: Look; x: number; y: number; s?: number }) {
  const big = v.sp === 'rabbit' || v.sp === 'lop' ? 1.12 : 1;
  const k = 0.78 * s * big;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={v.ink} strokeWidth={(LINE * 1.15) / k} strokeLinejoin="round" strokeLinecap="round">
      {v.sp === 'bird' ? (
        <path d="M-7 -3 C-9.5 1 -8 3.6 -5 2.6 C-4 4.6 -1.6 4.8 0 3 C1.6 4.8 4 4.6 5 2.6 C8 3.6 9.5 1 7 -3 C4 -6 -4 -6 -7 -3Z" fill={v.foot} />
      ) : (
        <>
          <ellipse cx="0" cy="-1" rx="9.5" ry="5.2" fill={v.foot} />
          <path d="M-3 1.4 v2 M3 1.4 v2" fill="none" />
        </>
      )}
    </g>
  );
}

function Arm({ v, side, a }: { v: Look; side: 1 | -1; a: number }) {
  const up = smooth(60, 125, a);
  const arm = <Img i={baked(v).arm} />;
  if (v.sp === 'bird') {
    // 날개는 몸 옆에 붙어 있다가 자세에 따라 펼쳐진다
    const w = a < 0 ? (a < -60 ? -34 : a < -40 ? 4 : -24) : a * 0.92;
    return <g transform={`translate(${60 + side * 38} ${72 - up * 2}) rotate(${-side * w}) scale(.78)`}>{arm}</g>;
  }
  const hand = <ellipse cx="0" cy={19 + up * 2} rx={5.8 + up * 0.8} ry={5.2 + up * 0.8} fill={v.paw} stroke={v.ink} strokeWidth={(LINE * 1.15) / ARM} />;
  return (
    <g transform={`translate(${60 + side * (24 + up * 12)} ${83 - up * 10}) rotate(${-side * a}) scale(${ARM})`}>
      {up < 0.5 && hand}
      {arm}
      {up >= 0.5 && hand}
    </g>
  );
}

function Eye({ v, x, y, kind = 'open' }: { v: Look; x: number; y: number; kind?: Pose['eyes'] }) {
  const [rx, ry] = EYE;
  if (kind === 'happy') return <path d={`M${x - 5} ${y + 2} q5 -7.2 10 0`} fill="none" stroke={EYE_INK} strokeWidth="2.2" strokeLinecap="round" />;
  if (kind === 'closed') return <path d={`M${x - 5} ${y - 1} q5 5 10 0`} fill="none" stroke={EYE_INK} strokeWidth="2.1" strokeLinecap="round" />;
  if (kind === 'shock')
    return (
      <g>
        <circle cx={x} cy={y} r="6" fill="#fff" stroke={EYE_INK} strokeWidth="1.6" />
        <circle cx={x} cy={y} r="1.9" fill={v.sp === 'cat' ? '#4a9fd8' : EYE_INK} />
      </g>
    );
  const cat = v.sp === 'cat';
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx + (cat ? 0.7 : 0)} ry={ry + (cat ? 0.5 : 0)} fill={EYE_INK} />
      {cat && <ellipse cx={x} cy={y + 0.3} rx={rx - 0.3} ry={ry - 0.4} fill="#6cbcf0" />}
      {cat && <ellipse cx={x} cy={y} rx={rx * 0.52} ry={ry * 0.66} fill="#2a2233" />}
      {!cat && <ellipse cx={x} cy={y + ry * 0.5} rx={rx * 0.6} ry={ry * 0.32} fill="#a56a4c" opacity=".65" />}
      <circle cx={x - rx * 0.32} cy={y - ry * 0.4} r={rx * 0.38} fill="#fff" />
      <circle cx={x + rx * 0.4} cy={y + ry * 0.36} r={rx * 0.17} fill="#fff" opacity=".9" />
    </g>
  );
}

/** 코 (오목눈이는 작은 부리) — (0,0)이 코 가운데 */
function Nose({ v, side = false }: { v: Look; side?: boolean }) {
  if (v.sp === 'bird') return <path d={side ? 'M-1 -2.6 q5.4 .2 7 2.6 q-2.6 2 -7 2z' : 'M-3.2 -1.2 q3.2 -2 6.4 0 q-.8 3.4 -3.2 4.6 q-2.4 -1.2 -3.2 -4.6z'} fill="#f3a94a" stroke="#b87a34" strokeWidth=".8" strokeLinejoin="round" />;
  const s = v.sp === 'hamster' ? 1 : 0.86;
  return <path transform={`scale(${s})`} d="M-2.6 -1.2 q2.6 -1.5 5.2 0 q.7 .7 -.1 1.6 l-1.5 1.4 q-1 .8 -2 0 l-1.5 -1.4 q-.8 -.9 -.1 -1.6z" fill={v.sp === 'cat' ? '#c9777a' : '#f58b94'} />;
}

function Mouth({ v, kind }: { v: Look; kind: Pose['mouth'] }) {
  const bird = v.sp === 'bird';
  const line = { fill: 'none', stroke: MOUTH, strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (bird) return kind === 'open' || kind === 'o' ? <path d="M-2.6 2.4 q2.6 1.2 5.2 0 q-.5 4.6 -2.6 4.6 q-2.1 0 -2.6 -4.6z" fill="#e0625f" stroke="#b87a34" strokeWidth=".8" /> : null;
  if (kind === 'open') return <path d="M-4.4 3 q4.4 1 8.8 0 q-.5 6 -4.4 6 q-3.9 0 -4.4 -6z" fill="#e0625f" stroke={MOUTH} strokeWidth="1.2" strokeLinejoin="round" />;
  if (kind === 'o') return <ellipse cx="0" cy="6" rx="2.4" ry="3.1" fill="#e0625f" stroke={MOUTH} strokeWidth="1.2" />;
  if (kind === 'line') return <path d="M-2.6 4.2 h5.2" {...line} />;
  return <path d="M-4.2 2.5 q.4 2.5 2.3 2.4 q1.8 -.1 1.9 -2.2 q.1 2.1 1.9 2.2 q1.9 .1 2.3 -2.4" {...line} />;
}

const EAR_AT: Record<'round' | 'long' | 'tri' | 'lop', { x: number; y: number; s: number; r: number }> = {
  round: { x: 28, y: 33, s: 0.8, r: 20 },
  long: { x: 15, y: 20, s: 0.9, r: 7 },
  tri: { x: 25, y: 29, s: 0.95, r: 16 },
  lop: { x: 32.5, y: 54, s: 0.98, r: -17 },
};

export function NewHamster({ v, p }: { v: Look; p: Pose }) {
  const b = baked(v);
  const kind = earOf(v.sp);
  const at = kind && EAR_AT[kind];
  const ears = at && [-1, 1].map((s) => (
    <g key={s} transform={`translate(${60 + s * at.x} ${at.y}) scale(${s * at.s} ${at.s}) rotate(${at.r})`}><Img i={kind === 'lop' ? b.earNear : b.ear} /></g>
  ));
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <ellipse cx="60" cy="108.5" rx="36" ry="3.8" fill="rgba(120,80,50,.15)" />
      <g transform={`translate(0 ${p.bob ?? 0}) rotate(${p.tilt ?? 0} 60 104)`}>
        {v.sp === 'cat' && <g transform="translate(99 80) rotate(22)"><Img i={b.tail} /></g>}
        {kind !== 'lop' && ears}
        <Img i={b.body} />
        <Foot v={v} x={46} y={107} />
        <Foot v={v} x={74} y={107} />
        <Eye v={v} x={60 - EYE_DX} y={FY + EYE_DY} kind={p.eyes} />
        <Eye v={v} x={60 + EYE_DX} y={FY + EYE_DY} kind={p.eyes} />
        <g transform={`translate(60 ${FY + 0.4})`}>
          <Mouth v={v} kind={p.mouth} />
          <Nose v={v} />
        </g>
        {kind === 'lop' && ears}
        {p.prop === 'laptop' && (
          <g stroke={v.ink} strokeWidth="1.4" strokeLinejoin="round">
            <path d="M38 88 q0 -2 2 -2 h40 q2 0 2 2 l2 16 h-48z" fill="#dbe4f0" />
            <path d="M33 104 h54 v2.4 q0 1.4 -1.4 1.4 h-51.2 q-1.4 0 -1.4 -1.4z" fill="#bfcadb" />
            <path d="M60 91.6 q3 3.2 0 7 q-3 -3.8 0 -7z" fill="#97a5bb" stroke="none" />
          </g>
        )}
        {p.prop === 'cup' && (
          <g transform="translate(60 92) scale(.82)" stroke={v.ink} strokeWidth="1.6" strokeLinejoin="round">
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
  const y = SFY;
  const { sp } = v;
  return (
    <svg viewBox="0 0 140 100" width="100%" height="100%" style={{ overflow: 'visible', display: 'block' }}>
      <ellipse cx="68" cy="93.5" rx="40" ry="3.6" fill="rgba(120,80,50,.15)" />
      <Foot v={v} x={48 - d} y={92.5} s={0.85} />
      <Foot v={v} x={90 + d} y={92.5} s={0.75} />
      {sp === 'hamster' && <circle cx="21.5" cy="77" r="3.8" fill={v.paw} stroke={v.ink} strokeWidth={LINE * 1.15} />}
      {(sp === 'rabbit' || sp === 'lop') && <g transform="translate(20 76)"><Img i={b.tail} /></g>}
      {sp === 'cat' && <g transform="translate(26 62) scale(-1.05 1.05) rotate(30)"><Img i={b.tail} /></g>}
      {sp === 'bird' && <g transform="translate(30 70) rotate(68)"><Img i={b.tail} /></g>}
      {sp === 'hamster' && <g transform="translate(93 32) rotate(22) scale(.64)"><Img i={b.ear} /></g>}
      {sp === 'rabbit' && <g transform="translate(88 21) rotate(8) scale(.84)"><Img i={b.ear} /></g>}
      {sp === 'cat' && <g transform="translate(97 30) rotate(24) scale(.74)"><Img i={b.ear} /></g>}
      <g transform={`translate(0 ${step ? -1 : 0})`}>
        <Img i={b.side} />
        {sp === 'hamster' && <g transform="translate(74 31) rotate(-8) scale(.8)"><Img i={b.earNear} /></g>}
        {sp === 'rabbit' && <g transform="translate(73 21) rotate(-12) scale(.92)"><Img i={b.earNear} /></g>}
        {sp === 'cat' && <g transform="translate(76 25) rotate(-6) scale(.9)"><Img i={b.earNear} /></g>}
        {sp === 'lop' && <g transform="translate(76 51) rotate(8) scale(.95)"><Img i={b.earNear} /></g>}
        <Eye v={v} x={95} y={y - 1} />
        <g transform={`translate(${sp === 'bird' ? 113.5 : 114} ${y + 3})`}><Nose v={v} side /></g>
        {sp !== 'bird' && <path d={`M113.6 ${y + 6.4} q-.6 2.4 -2.6 2.3 q-1.8 0 -2.2 -1.8`} fill="none" stroke={MOUTH} strokeWidth="1.4" strokeLinecap="round" />}
        {sp === 'bird' && <g transform="translate(62 62) rotate(58) scale(1.08)"><Img i={b.arm} /></g>}
      </g>
      <Foot v={v} x={55 + d} y={93} />
      <Foot v={v} x={82 - d} y={93} s={0.8} />
    </svg>
  );
}

export function NewCharSheet() {
  const cell = (w: number, h: number, node: React.ReactNode, label?: string, key?: React.Key) => (
    <figure key={key} style={{ margin: 0, width: w, textAlign: 'center', fontSize: 13 }}>
      <div style={{ width: w, height: h }}>{node}</div>
      {label}
    </figure>
  );
  // ?gallery&newchar&colors=cat — 털 색 6가지
  const only = LOOKS.find((v) => v.sp === new URLSearchParams(location.search).get('colors'));
  if (only)
    return (
      <div style={{ padding: 8, background: '#faf6ef', width: 1180, display: 'flex', gap: 4, alignItems: 'flex-end' }}>
        {COLORS.map((c) => cell(192, 192, <NewHamster v={tint(only, c)} p={POSES[0]} />, c.label, c.id))}
      </div>
    );
  return (
    <div style={{ padding: 16, background: '#faf6ef', width: 1180, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
        {LOOKS.map((v) => cell(230, 230, <NewHamster v={v} p={POSES[0]} />, v.name, v.sp))}
      </div>
      {LOOKS.map((v) => (
        <div key={v.sp} style={{ display: 'flex', gap: 4, alignItems: 'flex-end', marginTop: 16 }}>
          {POSES.slice(1).map((p, i) => cell(146, 146, <NewHamster v={v} p={p} />, v.sp === 'lop' ? p.name : undefined, i))}
          {cell(176, 126, <NewHamsterSide v={v} step={0} />, v.sp === 'lop' ? '옆' : undefined)}
          {cell(76, 76, <NewHamster v={v} p={POSES[0]} />, v.sp === 'lop' ? '방 크기' : undefined)}
          {cell(92, 66, <NewHamsterSide v={v} step={1} />, v.sp === 'lop' ? '방 크기' : undefined)}
        </div>
      ))}
    </div>
  );
}
