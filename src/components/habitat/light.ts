/**
 * 방의 빛. 물건 그림은 그대로 두고, 시각에 맞는 빛을 세 장에 나눠 계산한다 (몇 분에 한 번만 다시 그린다).
 * - map  : 자리마다 빛의 색 (모든 물건 위에 곱한다). 밤엔 푸르게 어둡고 불가만 따뜻하다
 * - glow : 불꽃·창문의 번지는 빛 (더한다)
 * - floor: 가구 밑과 구석의 그림자, 바닥에 떨어진 창문 모양 햇살 (가구보다 뒤)
 */
import type { Spots } from './brain';

export type RGB = [number, number, number];
/** 반으로 줄여 계산한다. 빛은 원래 흐릿해서 늘려도 티가 안 난다 */
export const LIGHT_SCALE = 0.5;
const FLOOR_H = 30;

interface Key { h: number; amb: RGB; win: RGB; ceil: number; fire: number; patch: number; sun: RGB }
/** 시각별 빛: 방 전체(amb) · 창으로 드는 빛(win) · 천장 등(ceil) · 불가(fire) · 바닥 햇살(patch, sun) */
const KEYS: Key[] = [
  { h: 0, amb: [0.42, 0.42, 0.56], win: [0.16, 0.24, 0.42], ceil: 0, fire: 1, patch: 0.4, sun: [150, 185, 255] },
  { h: 5, amb: [0.42, 0.42, 0.56], win: [0.16, 0.24, 0.42], ceil: 0, fire: 1, patch: 0.4, sun: [150, 185, 255] },
  { h: 6.5, amb: [0.72, 0.66, 0.74], win: [0.4, 0.28, 0.22], ceil: 0, fire: 0.6, patch: 0.4, sun: [255, 205, 170] },
  { h: 8.5, amb: [0.93, 0.865, 0.83], win: [0.08, 0.08, 0.08], ceil: 0, fire: 0.22, patch: 0.7, sun: [255, 240, 200] },
  { h: 12, amb: [0.94, 0.88, 0.845], win: [0.08, 0.08, 0.08], ceil: 0, fire: 0.2, patch: 0.74, sun: [255, 246, 218] },
  { h: 15.5, amb: [0.93, 0.845, 0.785], win: [0.1, 0.09, 0.08], ceil: 0, fire: 0.24, patch: 0.78, sun: [255, 232, 178] },
  { h: 17, amb: [0.87, 0.74, 0.675], win: [0.3, 0.2, 0.15], ceil: 0, fire: 0.36, patch: 0.85, sun: [255, 206, 128] },
  { h: 18, amb: [0.72, 0.56, 0.54], win: [0.56, 0.27, 0.28], ceil: 0, fire: 0.55, patch: 0.9, sun: [255, 168, 88] },
  { h: 19.3, amb: [0.56, 0.46, 0.53], win: [0.3, 0.17, 0.18], ceil: 0.06, fire: 0.8, patch: 0.5, sun: [255, 138, 92] },
  { h: 20.3, amb: [0.41, 0.395, 0.51], win: [0.12, 0.18, 0.34], ceil: 0.12, fire: 1, patch: 0.35, sun: [150, 185, 255] },
  { h: 24, amb: [0.42, 0.42, 0.56], win: [0.16, 0.24, 0.42], ceil: 0, fire: 1, patch: 0.4, sun: [150, 185, 255] },
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export function lightAt(h: number): Key {
  const i = Math.max(1, KEYS.findIndex((k) => k.h >= h));
  const a = KEYS[i - 1], b = KEYS[i];
  const t = Math.min(1, Math.max(0, (h - a.h) / (b.h - a.h)));
  return { h, amb: mix3(a.amb, b.amb, t), win: mix3(a.win, b.win, t), ceil: mix(a.ceil, b.ceil, t), fire: mix(a.fire, b.fire, t), patch: mix(a.patch, b.patch, t), sun: mix3(a.sun, b.sun, t) };
}

/** 해(달)가 창 안 어디쯤인지 -1(왼쪽)~1(오른쪽). props.tsx의 창밖 해와 같은 속도 */
export function sunSide(h: number): number {
  const night = h < 5 || h >= 20;
  const t = night ? (h >= 20 ? (h - 20) / 9 : (h + 4) / 9) : Math.min(1, Math.max(0, (h - 6) / 13));
  return t * 2 - 1;
}

export interface LightIn {
  spots: Spots;
  H: number;
  hour: number;
  /** 집 단계 (벽난로 5, 샹들리에 6) */
  level: number;
  laptop: boolean;
  /** 일하는 중이면 밤에도 등을 켠다 */
  lit: boolean;
  /** 계절 장식 불빛의 자리 */
  lights: [number, number][];
  /** 0이면 빛을 다 적용, 1이면 안 함. 어두운 화면·야근 방은 이미 어두워서 덜 한다 */
  ease: number;
}
/** 낮에는 천장 등을 켜나 마나라서, 퇴근해도 다시 계산하지 않는다 */
export const needsLamp = (h: number): boolean => h < 7.5 || h > 18.5;

export interface LightOut { w: number; h: number; map: Uint8ClampedArray; glow: Uint8ClampedArray; floor: Uint8ClampedArray }

const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 네모에서 떨어진 거리 */
const boxDist = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
/** 가장자리가 흐린 타원·네모 그림자 */
const blob = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return d >= 1 ? 0 : (1 - d) * (1 - d); };
const slab = (x: number, y: number, x0: number, y0: number, x1: number, y1: number, blur: number) => 1 - smooth(0, blur, boxDist(x, y, x0, y0, x1, y1));

export function roomLight({ spots, H, hour, level, laptop, lit, lights, ease }: LightIn): LightOut {
  const { W, wheel, bowl, bed, desk, window: wx } = spots;
  const k = lightAt(hour);
  const w = Math.round(W * LIGHT_SCALE), h = Math.round(H * LIGHT_SCALE);
  const map = new Uint8ClampedArray(w * h * 4), glow = new Uint8ClampedArray(w * h * 4), floor = new Uint8ClampedArray(w * h * 4);
  const horizon = H - FLOOR_H;
  const dark = 1 - Math.min(1, (k.amb[0] + k.amb[1] + k.amb[2]) / 2.5);
  // 벽난로가 없는 방은 자기 전까지 천장 등을 켜 둔다
  const lamp = level < 5 ? 0.62 * smooth(18.8, 20, hour) * (1 - smooth(23.2, 23.6, hour)) : 0;
  const ceil = Math.max(lamp, lit ? Math.max(k.ceil, dark * 0.75) : k.ceil);
  // 벽난로 (House.tsx와 같은 자리)
  const hasFire = level >= 5;
  const fL = wheel + 52, fR = bed - 46, fx = (fL + fR) / 2, fw = Math.max(44, Math.min(70, fR - fL));
  const fy = horizon - 10;
  const candles = hasFire && level < 7 ? [fx - fw / 2 + 4, fx + fw / 2 - 4] : [];
  const cy0 = H - 130 + 18;
  const side = sunSide(hour);
  const night = hour < 5 || hour >= 20;
  // 창유리
  const gx0 = wx - 43, gx1 = wx + 43, gy0 = 29, gy1 = 87;
  // 햇살은 해의 반대쪽으로 눕는다. 해가 낮을수록 길게
  const lean = -side * 78;
  const keep = ease;
  // 낮엔 사방에서 빛이 들어 벽 그림자가 옅다
  const soft = 0.5 + 0.5 * Math.min(1, dark * 2.2);
  for (let j = 0; j < h; j++) {
    const y = (j + 0.5) / LIGHT_SCALE;
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5) / LIGHT_SCALE;
      const o = (j * w + i) * 4;
      const onFloor = y > horizon;
      // 창에서 바닥으로 내려오는 빛줄기
      const s = (y - gy0) / (H - gy0);
      const sx0 = gx0 + lean * s - 10 * s, sx1 = gx1 + lean * s + 10 * s;
      const shaft = y > gy0 + 8 ? smooth(sx0 - 6, sx0 + 16, x) * (1 - smooth(sx1 - 16, sx1 + 6, x)) * smooth(gy0 + 8, gy1 + 16, y) * (1 - 0.55 * s) : 0;
      const ray = shaft * k.patch * 0.26;
      // 바닥에 떨어진 창문 모양: 창살 그림자까지
      let pane = 0;
      if (y > horizon + 1) {
        const d = (y - horizon) / FLOOR_H;
        const mid = wx + lean * (0.78 + d * 0.42), half = 48 + d * 12;
        const u = (x - mid) / half;
        const cols = smooth(-1, -0.94, u) * (1 - smooth(0.94, 1, u)) * smooth(0.03, 0.05, Math.abs(u));
        const rows = smooth(0.08, 0.16, d) * (1 - smooth(0.9, 0.98, d)) * smooth(0.03, 0.05, Math.abs(d - 0.52));
        pane = cols * rows * k.patch * (1 - keep * 0.55);
      }
      // ---- 곱하는 빛 ----
      const dw = boxDist(x, y, gx0, gy0, gx1, gy1);
      const fall = 1 / (1 + (dw / 62) ** 2);
      // 방 구석일수록 어둡다
      const corner = 1 - (0.1 + 0.1 * Math.min(1, dark * 2)) * smooth(0.55, 1.15, Math.hypot((x - wx) / (W * 0.62), (y - H * 0.5) / (H * 0.74)));
      const dc = Math.hypot((x - wx) * 0.8, y + 6) / 165;
      const c = (ceil * 1.05) / (1 + dc * dc);
      const df = Math.hypot(x - fx, (y - fy) * (y > fy ? 0.8 : 1.05)) / 74;
      // 벽난로는 벽 속에 있어서 벽보다 앞쪽 바닥과 물건이 더 밝다
      const f = hasFire ? (k.fire * (onFloor ? 1.2 : 1)) / (1 + df * df * 1.6) : 0;
      let cd = 0;
      for (const cx of candles) cd += 0.34 * k.fire / (1 + (Math.hypot(x - cx, y - cy0) / 20) ** 2);
      const dl = Math.hypot(x - desk, (y - (H - 66)) * 1.1) / 30;
      const lp = laptop ? (dark * 0.62) / (1 + dl * dl) : 0;
      let bulb = 0;
      if (y < 70) for (const [lx, ly] of lights) bulb += 1 / (1 + (Math.hypot(x - lx, y - ly) / 11) ** 2) ** 1.5;
      bulb *= dark;
      const L: RGB = [
        k.amb[0] * corner + k.win[0] * fall + ray * 0.9 + c * 0.62 + f * 0.95 + cd * 1 + bulb * 1.1 + lp * 0.5,
        k.amb[1] * corner + k.win[1] * fall + ray * 0.82 + c * 0.47 + f * 0.48 + cd * 0.68 + bulb * 0.95 + lp * 0.66,
        k.amb[2] * corner * (1 - 0.34 * Math.min(1, f) - 0.3 * Math.min(1, c)) + k.win[2] * fall + ray * 0.72 + c * 0.25 + f * 0.13 + cd * 0.3 + bulb * 0.7 + lp * 0.86,
      ];
      // 스스로 빛나는 것(창밖, 벽난로 안)은 어두워지지 않는다
      const own = Math.max(1 - smooth(0, 2.5, dw), hasFire ? 1 - smooth(0, 9, boxDist(x, y, fx - fw * 0.24, horizon - 32, fx + fw * 0.24, horizon - 3)) : 0);
      // 잔점: 어두운 곳의 색 띠를 없앤다
      const grain = (((i * 73 + j * 151 + ((i * j) % 17) * 29) % 100) / 100 - 0.5) * 2.4;
      for (let n = 0; n < 3; n++) {
        let v = L[n];
        v = v > 0.9 ? 0.9 + 0.1 * (1 - Math.exp(-(v - 0.9) / 0.1)) : v;
        v = mix(mix(v, 1, own), 1, keep);
        map[o + n] = v * 255 + grain;
      }
      map[o + 3] = 255;
      // ---- 번지는 빛 ----
      const halo = hasFire ? k.fire * 0.5 / (1 + (Math.hypot(x - fx, (y - fy) * 0.95) / 30) ** 2) ** 1.5 : 0;
      let ch = 0;
      for (const cx of candles) ch += (0.1 + 0.4 * k.fire) / (1 + (Math.hypot(x - cx, y - cy0) / 8) ** 2) ** 1.4;
      const bloom = (night ? 0.05 : 0.11 + 0.12 * (1 - k.amb[2])) / (1 + (dw / 16) ** 2) * (dw > 0 ? 1 : 0.35);
      const g: RGB = [
        halo * 255 + ch * 255 + (ray * 0.45 + bloom + pane * 0.34) * k.sun[0],
        halo * 116 + ch * 176 + (ray * 0.45 + bloom + pane * 0.34) * k.sun[1],
        halo * 38 + ch * 84 + (ray * 0.45 + bloom + pane * 0.34) * k.sun[2],
      ];
      const gk = 1 - keep * 0.5;
      for (let n = 0; n < 3; n++) glow[o + n] = g[n] * gk + grain * 0.4;
      glow[o + 3] = 255;
      // ---- 그림자와 바닥 햇살 ----
      const away = (at: number) => (at < wx ? -1 : 1);
      const inFire = hasFire && Math.abs(x - fx) < fw / 2 + 1 && y > horizon - 86 && y < horizon + 2;
      let sh = 0;
      const add = (a: number) => { sh = 1 - (1 - sh) * (1 - a); };
      if (!inFire) {
        // 벽과 바닥이 만나는 선
        add(0.34 * soft * Math.exp(-(((y - horizon) / (onFloor ? 7 : 11)) ** 2)));
        // 벽에 지는 가구 그림자: 창문 반대쪽으로 밀린다
        if (!onFloor) {
          const wr = Math.hypot(x - (wheel + 9 * away(wheel)), y - (H - 66 + 5));
          add(0.24 * soft * (1 - smooth(40, 60, wr)));
          add(0.26 * soft * slab(x, y, desk - 42, H - 54, desk + 48, H - 46, 15));
          if (hasFire) add(0.34 * soft * slab(x, y, fx - fw / 2 - 2, horizon - 50, fx + fw / 2 + 2, horizon, 12));
          add(0.2 * slab(x, y, wx - 48, 100, wx + 48, 104, 12));
        }
        // 책상 밑
        add(0.34 * soft * slab(x, y, desk - 32, H - 46, desk + 34, H - 20, 16));
      }
      add(0.5 * blob(x, y, desk + 4, H - 14, 58, 10));
      add(0.6 * blob(x, y, desk - 38, H - 13.5, 12, 5) + 0.6 * blob(x, y, desk + 38, H - 13.5, 12, 5));
      add(0.62 * blob(x, y, wheel - 2, H - 14, 52, 9));
      add(0.62 * blob(x, y, bowl - 1, H - 11, 31, 7.5));
      add(0.5 * blob(x, y, bed + 2, H - 9, 64, 9));
      if (hasFire && onFloor) add(0.4 * blob(x, y, fx - 2, horizon + 2, fw * 0.66, 9));
      const sun = pane * 0.62 * (1 - sh * 0.8);
      const sa = sh * (1 - keep * 0.35), a = sun + sa * (1 - sun);
      if (a > 0) {
        floor[o] = (k.sun[0] * sun + 62 * sa * (1 - sun)) / a;
        floor[o + 1] = (k.sun[1] * sun + 32 * sa * (1 - sun)) / a;
        floor[o + 2] = (k.sun[2] * sun + 30 * sa * (1 - sun)) / a;
        floor[o + 3] = a * 255;
      }
    }
  }
  return { w, h, map, glow, floor };
}
