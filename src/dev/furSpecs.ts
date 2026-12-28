/**
 * 털 굽기 설정: 부위마다 색·무늬·결·길이. 여기서 구운 이미지가 public/fur에 들어간다 (`npm run fur`).
 * 앱에는 이 파일이 들어가지 않는다 (?gallery&bake 화면에서만 쓴다).
 */
import { mix, rgb, type RGB } from '../components/hamster/color';
import { ARM, boxOf, EAR_BOX, EAR_PATH, EYE_DX, earOf, FY, LINE, LOAF, MOCHI, MOCHI_S, SFY, type EarKind, type Look, type PartId } from '../components/hamster/looks';
import { smooth, type FurSpec } from './fur';

const FUR = 0.84, TUFT = 0.88;
const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
const soft = (d: number, a = 0.6, b = 1.12) => 1 - smooth(a, b, d);
const PINK: RGB = [255, 150, 148];

type EarShape = { center: [number, number]; inner: (x: number, y: number) => number; flow: FurSpec['flow']; far: FurSpec['far']; len: number; tuft: number; fade: [number, number] };
const EARS: Record<EarKind, EarShape> = {
  round: { center: [0, 0], inner: (x, y) => ell(x, y, 0, 2, 7.6, 7.6), flow: (x, y) => Math.atan2(y - 5, x), far: (x, y) => -Math.hypot(x, y - 2), len: 2.6, tuft: 1.5, fade: [15, 5] },
  long: { center: [0, -3], inner: (x, y) => ell(x, y, 0, 0, 5, 17), flow: (x, y) => (ell(x, y, 0, 0, 5, 17) > 1 ? Math.atan2(-1, x * 0.16) : -Math.PI / 2 + x * 0.04), far: (_x, y) => -y, len: 3.6, tuft: 1.7, fade: [20, 8] },
  tri: { center: [0, 1], inner: (x, y) => Math.max(ell(x, y, 0, 5, 7, 12.5), (Math.abs(x) * 1.5 - y + 1) / 14), flow: (x) => Math.atan2(-1.1, (x + 0.01) * 0.09), far: (_x, y) => -y, len: 3.2, tuft: 1.6, fade: [15, 6] },
  lop: { center: [0.5, 1], inner: () => 9, flow: (x) => Math.PI / 2 - x * 0.05, far: (_x, y) => y, len: 5.4, tuft: 2, fade: [-20, -9] },
};

/** 부위마다 털을 어떻게 심을지. 없는 부위는 null */
export function furSpecs(v: Look): Record<PartId, FurSpec | null> {
  const c = { gold: rgb(v.gold), deep: rgb(v.deep), cream: rgb(v.cream), ear: rgb(v.ear), earIn: rgb(v.earIn) };
  const { sp } = v;
  const base = { shade: rgb(v.shade), light: [255, 250, 238] as RGB, paleShade: v.paleShade ? rgb(v.paleShade) : undefined, ink: rgb(v.ink), line: LINE };
  const dark = { ...base, shade: mix(c.ear, [60, 34, 24], 0.45), light: mix(c.ear, [255, 240, 220], 0.75) };
  const body: FurSpec = {
    ...base,
    box: boxOf(sp, 'body')!,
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
    box: boxOf(sp, 'side')!,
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
    box: EAR_BOX[kind!],
    path: EAR_PATH[kind!],
    center: e.center,
    color: (x, y) => mix(c.earIn, c.ear, smooth(0.75, 1.15, e.inner(x, y))),
    shade: mix(sp === 'cat' ? [70, 42, 30] : base.shade, c.ear, 0.4),
    flow: e.flow,
    len: () => e.len,
    far: e.far,
    tuft: () => e.tuft,
    seed: 33,
    fade: e.fade,
  };
  // 엎드려 자는 몸: 앞을 보고 납작하게
  const loaf: FurSpec = {
    ...base,
    box: boxOf(sp, 'loaf')!,
    path: LOAF,
    center: [70, 70],
    color: (x, y) => {
      let k = mix(c.gold, c.deep, smooth(72, 48, y) * 0.6);
      k = mix(k, c.cream, Math.max(soft(ell(x, y, 70, 77, 12, 8)), soft(ell(x, y, 70, 92, 30, 8)) * 0.9));
      const dx = Math.abs(x - 70);
      if (sp === 'cat') k = mix(k, c.ear, soft(ell(x, y, 70, 72, 13.5, 10), 0.15, 1.1) * 0.62);
      if (sp === 'bird') k = mix(k, c.ear, soft(ell(dx * 0.86 + y * 0.5, y * 0.86 - dx * 0.5, 24 * 0.86 + 56 * 0.5, 56 * 0.86 - 24 * 0.5, 4, 11), 0.35, 1.1) * 0.8);
      return mix(k, PINK, soft(ell(dx, y, EYE_DX + 8.5, 77, 9.5, 5.5), 0.05) * 0.5);
    },
    flow: (x, y) => {
      const dx = x - 70, dy = y - 72;
      const d = Math.hypot(dx, dy) || 1;
      return Math.atan2(dy / d + 0.2 + smooth(12, 40, d) * 0.5, (dx / d) * 1.2);
    },
    len: (x, y) => (2.8 + smooth(8, 36, Math.hypot(x - 70, y - 72)) * 4.6) * FUR,
    far: (x, y) => Math.hypot(x - 70, y - 72) + smooth(78, 92, y) * 20,
    tuft: (_x, y) => (y > 80 ? 1.3 : 3.6) * TUFT,
    seed: 17,
  };
  // 볼주머니: 위쪽이 바깥, 아래쪽은 몸에 스며든다 (놓을 때 옆으로 돌린다)
  const puff: FurSpec = {
    ...base,
    box: [-20, -20, 40, 40],
    path: 'M0 -14 C8 -14 14 -8 14 0 C14 8 8 14 0 14 C-8 14 -14 8 -14 0 C-14 -8 -8 -14 0 -14Z',
    center: [0, 0],
    color: (x, y) => mix(c.gold, PINK, soft(ell(x, y, 0, 1, 8, 7), 0.1) * 0.5),
    flow: (x, y) => Math.atan2(y - 8, x),
    len: () => 5,
    far: (x, y) => Math.hypot(x, y - 8),
    tuft: () => 2.8,
    seed: 41,
    fade: [10, -4],
  };
  return { body, side, loaf, arm: sp === 'bird' ? wing : arm, tail: sp === 'hamster' ? null : tail, ear, puff: sp === 'bird' ? null : puff };
}

