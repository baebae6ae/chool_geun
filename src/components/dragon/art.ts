/**
 * 복슬 드래곤 그림: 내 캐릭터의 털·귀·색을 그대로 둔 채 뿔·비늘·날개·꼬리가 돋는다.
 * 좌표는 캐릭터와 같은 0~120 틀 (바닥 y≈107). s(0~1)는 변신이 얼마나 됐는지.
 */
import { mix as mixRgb, rgb, type RGB } from '../hamster/color';
import { boxOf, EAR_BOX, earOf, partUrl, type Look } from '../hamster/looks';

type P = [number, number];
type C = CanvasRenderingContext2D;
const mix = (a: number[], b: number[], k: number) => mixRgb(a as RGB, b as RGB, k) as number[];
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const rnd = (i: number) => { const x = Math.sin(i * 91.345 + 7.13) * 43758.5453; return x - Math.floor(x); };
const css = (c: number[], a = 1) => `rgba(${c.map((v) => Math.round(clamp(v, 0, 255))).join(',')},${a})`;

export interface Skin {
  v: Look;
  img: { body: HTMLImageElement; ear: HTMLImageElement | null };
  scale: number[]; dark: number[]; lite: number[]; belly: number[]; mem: number[]; mem2: number[]; ink: string;
}
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** 종마다 다른 용의 기운: 비늘 빛깔과 눈빛 */
const AURA: Record<Look['sp'], { c: number[]; eye: [string, string, string] }> = {
  hamster: { c: [205, 66, 40], eye: ['#fffbd0', '#ffd34a', '#ec5a1c'] },
  cat: { c: [84, 62, 158], eye: ['#e6fbff', '#6fd0ff', '#2a62d8'] },
  rabbit: { c: [232, 84, 132], eye: ['#fff0f0', '#ff8f9a', '#d2204e'] },
  bird: { c: [52, 108, 176], eye: ['#fffbd0', '#ffd34a', '#ec7a1c'] },
  lop: { c: [58, 134, 92], eye: ['#fbffd0', '#d8f05a', '#5a9a1c'] },
};
/** 털 색에서 비늘·배·날개막 색을 뽑는다 */
export async function skinOf(v: Look): Promise<Skin> {
  const g = rgb(v.gold), e = rgb(v.ear), sh = rgb(v.shade);
  const aura = AURA[v.sp].c;
  const scale = mix(mix(sh, e, 0.45), aura, 0.6);
  return {
    v,
    img: { body: await load(partUrl(v, 'body')), ear: earOf(v.sp) ? await load(partUrl(v, 'ear')) : null },
    scale: scale as number[], dark: mix(scale, [58, 22, 34], 0.68) as number[], lite: mix(scale, mix(g, [255, 240, 214], 0.5), 0.6) as number[],
    belly: mix(rgb(v.cream), [255, 214, 150], 0.45) as number[], mem: mix(aura, [255, 90, 70], 0.18) as number[], mem2: mix(scale, [70, 20, 44], 0.6) as number[], ink: '#4a231f',
  };
}

/* ---------- 비늘 관 (꼬리·팔·날개뼈) ---------- */
function along(pts: P[], n: number): { p: P; t: P }[] {
  const out: { p: P; t: P }[] = [];
  const at = (i: number) => pts[clamp(i, 0, pts.length - 1)];
  for (let k = 0; k <= n; k++) {
    const u = (k / n) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), f = u - i;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const q = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f);
    out.push({ p: [q(0), q(1)], t: [1, 0] });
  }
  out.forEach((o, k) => { const a = out[Math.max(0, k - 1)].p, b = out[Math.min(n, k + 1)].p, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o.t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  return out;
}
function scaleAt(c: C, x: number, y: number, ang: number, w: number, h: number, col: number[], sk: Skin, glow = 0) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); c.moveTo(-h * 0.45, -w * 0.5); c.quadraticCurveTo(h * 0.35, -w * 0.6, h * 0.72, 0); c.quadraticCurveTo(h * 0.35, w * 0.6, -h * 0.45, w * 0.5); c.closePath();
  const g = c.createLinearGradient(-h * 0.4, 0, h * 0.7, 0);
  g.addColorStop(0, css(mix(col, sk.dark, 0.72))); g.addColorStop(0.55, css(col)); g.addColorStop(1, css(mix(col, sk.lite, 0.42)));
  c.fillStyle = g; c.fill(); c.lineWidth = Math.max(0.16, w * 0.06); c.strokeStyle = css(mix(sk.dark, [30, 8, 18], 0.45), 0.85); c.stroke();
  c.beginPath(); c.moveTo(h * 0.02, -w * 0.27); c.quadraticCurveTo(h * 0.4, -w * 0.2, h * 0.55, -w * 0.04); c.strokeStyle = css(sk.lite, 0.65); c.lineWidth = w * 0.1; c.stroke();
  if (glow) { c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,110,30,${glow})`; c.fill(); }
  c.restore();
}
/** 끝(tip)에서 뿌리 쪽으로 겹쳐 그린다. pts는 뿌리 → 끝 */
function tube(c: C, sk: Skin, pts: P[], r0: number, r1: number, size: number, opt: { belly?: -1 | 0 | 1; spikes?: -1 | 0 | 1; lit?: P } = {}) {
  const lit = opt.lit ?? [-0.5, -0.86];
  const path = along(pts, 90);
  const len = path.reduce((s, o, i) => s + (i ? Math.hypot(o.p[0] - path[i - 1].p[0], o.p[1] - path[i - 1].p[1]) : 0), 0);
  const R = (k: number) => r0 + (r1 - r0) * Math.pow(k, 0.85);
  const edge = (s: number) => path.map((o, i) => { const r = R(i / 90); return [o.p[0] - o.t[1] * r * s, o.p[1] + o.t[0] * r * s] as P; });
  const A = edge(-1), B = edge(1).reverse();
  if (opt.spikes) {
    const n = Math.round(len / (size * 2.1));
    for (let i = n - 1; i >= 0; i--) {
      const k = (i + 0.4) / n, o = path[Math.round(k * 90)], r = R(k), s = opt.spikes, nx = -o.t[1] * s, ny = o.t[0] * s, h = r * 0.62 + 1.4;
      const b: P = [o.p[0] + nx * r * 0.86, o.p[1] + ny * r * 0.86];
      c.beginPath(); c.moveTo(b[0] - o.t[0] * h * 0.55, b[1] - o.t[1] * h * 0.55); c.quadraticCurveTo(b[0] + nx * h * 0.7, b[1] + ny * h * 0.7, b[0] + nx * h * 1.25 + o.t[0] * h * 0.75, b[1] + ny * h * 1.25 + o.t[1] * h * 0.75); c.quadraticCurveTo(b[0] + nx * h * 0.35 + o.t[0] * h * 0.6, b[1] + ny * h * 0.35 + o.t[1] * h * 0.6, b[0] + o.t[0] * h * 0.6, b[1] + o.t[1] * h * 0.6); c.closePath();
      c.fillStyle = css(mix(sk.belly, sk.scale, 0.2)); c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 0.55; c.stroke();
    }
  }
  c.beginPath(); A.concat(B).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = css(sk.dark); c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
  c.save(); c.clip();
  const rows = Math.round(len / (size * 0.62));
  for (let i = rows; i >= 0; i--) {
    const k = i / rows, o = path[Math.round(k * 90)], r = R(k), ang = Math.atan2(o.t[1], o.t[0]);
    const per = Math.max(3, Math.round((r * 3.1) / size));
    for (let j = 0; j <= per; j++) {
      const u = ((j + (i % 2) * 0.5) / per) * 2 - 1;
      if (u > 1.08) continue;
      const off = Math.sin((u * Math.PI) / 2) * r, face = Math.cos((clamp(u, -1, 1) * Math.PI) / 2);
      const nx = -o.t[1] * Math.sin((u * Math.PI) / 2), ny = o.t[0] * Math.sin((u * Math.PI) / 2);
      const L = clamp(0.36 + 0.55 * (nx * lit[0] + ny * lit[1]) + 0.3 * face);
      const bel = opt.belly ? clamp((u * opt.belly - 0.3) * 4) : 0;
      const base = mix(mix(sk.dark, sk.scale, clamp(L * 1.7)), sk.lite, clamp(L - 0.55) * 0.9);
      scaleAt(c, o.p[0] - o.t[1] * off, o.p[1] + o.t[0] * off, ang, (size * (0.5 + 0.5 * face) * (0.45 + 0.55 * (r / r0))) * 1.25, size * (0.6 + 0.4 * (r / r0)), mix(base, mix(sk.belly, sk.dark, 0.5 - L * 0.45), bel) as number[], sk);
    }
  }
  c.restore();
}
function horn(c: C, sk: Skin, pts: P[], w: number, col = [250, 232, 198]) {
  const path = along(pts, 40), W = (i: number) => w * Math.pow(1 - i / 40, 0.8);
  const side = (s: number) => path.map((o, i) => [o.p[0] - o.t[1] * W(i) * s, o.p[1] + o.t[0] * W(i) * s] as P);
  c.beginPath(); side(-1).concat(side(1).reverse()).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
  const g = c.createLinearGradient(pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]);
  g.addColorStop(0, css(mix(col, [96, 44, 40], 0.62))); g.addColorStop(0.45, css(col)); g.addColorStop(1, '#fffaf0');
  c.fillStyle = g; c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1; c.lineJoin = 'round'; c.stroke();
  c.save(); c.clip(); c.lineWidth = 0.7;
  for (let i = 3; i < 30; i += 3.4) { const o = path[Math.round(i)], r = W(i); c.beginPath(); c.moveTo(o.p[0] - o.t[1] * -r, o.p[1] + o.t[0] * -r); c.quadraticCurveTo(o.p[0] + o.t[0] * r * 0.8, o.p[1] + o.t[1] * r * 0.8, o.p[0] - o.t[1] * r, o.p[1] + o.t[0] * r); c.strokeStyle = 'rgba(110,54,42,.45)'; c.stroke(); }
  c.restore();
}

/* ---------- 날개 ---------- */
export function wing(c: C, sk: Skin, side: 1 | -1, s: number, flap = 0) {
  const k = ease(s); if (k <= 0.01) return;
  c.save(); c.translate(60 + side * 27, 62); c.scale(side * k, k); c.rotate((1 - k) * 0.9 + flap * 0.16);
  const E: P = [23, -30], W: P = [41, -56];
  const tips: P[] = [[92, -66], [100, -30], [88, 4], [60, 24]];
  // 막: 손가락 사이가 안쪽으로 파인다
  c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(8, -18, E[0], E[1]); c.quadraticCurveTo(30, -46, W[0], W[1]); c.quadraticCurveTo(68, -74, tips[0][0], tips[0][1]);
  for (let i = 1; i < 4; i++) { const a = tips[i - 1], b = tips[i]; c.quadraticCurveTo((a[0] + b[0]) / 2 - 15, (a[1] + b[1]) / 2 - 3, b[0], b[1]); }
  c.quadraticCurveTo(34, 12, 4, 22); c.closePath();
  const g = c.createRadialGradient(30, -30, 6, 40, -25, 80);
  g.addColorStop(0, css(sk.mem2)); g.addColorStop(0.45, css(mix(sk.mem, sk.mem2, 0.35))); g.addColorStop(0.85, css(mix(sk.mem, [255, 170, 96], 0.35))); g.addColorStop(1, css(mix(sk.mem, [255, 210, 140], 0.55)));
  c.fillStyle = g; c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
  c.save(); c.clip();
  // 결: 손가락을 따라 진 그늘과 잔핏줄
  tips.forEach((t, i) => {
    const gg = c.createLinearGradient(t[0], t[1] - 8, t[0], t[1] + 10); gg.addColorStop(0, css(sk.mem2, 0.55)); gg.addColorStop(1, css(sk.mem2, 0));
    c.beginPath(); c.moveTo(W[0], W[1]); c.lineTo(t[0], t[1]); c.lineTo(t[0] - 10, t[1] + 14); c.closePath(); c.fillStyle = gg; c.fill();
    for (let j = 0; j < 7; j++) { const u = 0.25 + j * 0.1, x = W[0] + (t[0] - W[0]) * u, y = W[1] + (t[1] - W[1]) * u, a = 1.9 + i * 0.25 + rnd(i * 9 + j) * 0.7, l = 8 + rnd(i + j * 5) * 9; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.strokeStyle = css(mix(sk.mem2, sk.mem, 0.3), 0.42); c.lineWidth = 0.45; c.stroke(); }
  });
  c.restore();
  tips.slice().reverse().forEach((t) => horn(c, sk, [W, [(W[0] + t[0]) / 2 + 2, (W[1] + t[1]) / 2 - 5], t], 2, mix(sk.scale, sk.lite, 0.25) as number[]));
  tube(c, sk, [[0, 6], [10, -14], E], 6.4, 4.4, 3.6);
  tube(c, sk, [[20, -26], [30, -42], W], 4.8, 3, 3);
  horn(c, sk, [[39, -56], [37, -65], [43, -73]], 2.5);
  c.restore();
}

export interface Pose { roar?: number; flap?: number; look?: P; tail?: number }
/** 얼굴: 용의 눈·눈썹·콧김·송곳니 */
function face(c: C, sk: Skin, s: number, pose: Pose) {
  const k = ease(s), roar = pose.roar ?? 0, [lx, ly] = pose.look ?? [0, 0];
  const Y = 66;
  const bird = sk.v.sp === 'bird';
  if (k < 0.04) {
    // 아직 변신 전: 동그란 눈에 잔뜩 찌푸린 눈썹
    for (const d of [-1, 1]) { const x = 60 + d * 19; c.beginPath(); c.ellipse(x, 67.5, 4.6, 5.2, 0, 0, TAU); c.fillStyle = '#3b221a'; c.fill(); c.beginPath(); c.arc(x - 1.5, 65.4, 1.7, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.moveTo(x - d * 6, 61.5); c.lineTo(x + d * 6, 56.5); c.strokeStyle = '#3b221a'; c.lineWidth = 2.2; c.stroke(); }
    c.beginPath(); c.moveTo(56.8, 72.4); c.quadraticCurveTo(60, 70.8, 63.2, 72.4); c.quadraticCurveTo(62, 75.6, 60, 75.8); c.quadraticCurveTo(58, 75.6, 56.8, 72.4); c.fillStyle = bird ? '#f6b45e' : '#ef8f8a'; c.fill();
    c.beginPath(); c.moveTo(53, 81); c.quadraticCurveTo(56, 78, 58.4, 80.6); c.quadraticCurveTo(60, 82.6, 61.8, 80.4); c.quadraticCurveTo(64, 78, 67, 81); c.strokeStyle = '#6b3f31'; c.lineWidth = 1.5; c.stroke(); return;
  }
  for (const d of [-1, 1]) {
    const x = 60 + d * 19;
    c.save(); c.translate(x, Y); c.scale(d, 1);
    // 눈구멍 그늘
    const sh = c.createRadialGradient(0, 0, 3, 0, 0, 13); sh.addColorStop(0, css(sk.dark, 0.65 * k)); sh.addColorStop(1, css(sk.dark, 0)); c.fillStyle = sh; c.fillRect(-14, -14, 28, 28);
    c.beginPath(); c.moveTo(-8.6, 0.6 - k); c.quadraticCurveTo(-1, -8 + k * 2, 8.2, -5.8 - k * 1.6); c.quadraticCurveTo(8.4, 5.6, 0.4, 6.6); c.quadraticCurveTo(-6, 6.2, -8.6, 0.6 - k); c.closePath();
    const g = c.createRadialGradient(0, 0, 0.6, 0, 0, 8.6); AURA[sk.v.sp].eye.forEach((e, i) => g.addColorStop([0, 0.45, 1][i], e)); c.fillStyle = g; c.fill(); c.strokeStyle = '#3a1616'; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.ellipse(-0.6 + lx * d, 0.2 + ly, 1.5, 5, 0, 0, TAU); c.fillStyle = '#2a0d12'; c.fill();
    c.beginPath(); c.arc(-3 + lx * d, -2.2, 1.5, 0, TAU); c.fillStyle = '#fff'; c.fill();
    // 눈썹 뼈
    c.beginPath(); c.moveTo(-10.4, 1.6 - k * 0.6); c.quadraticCurveTo(-2, -9, 11.4, -9.4 - k * 3); c.quadraticCurveTo(3, -12.4 - k * 1.5, -5.4, -7.6); c.quadraticCurveTo(-9.6, -4, -10.4, 1.6 - k * 0.6); c.closePath(); c.fillStyle = css(mix(sk.scale, sk.dark, 0.35)); c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1; c.stroke();
    c.restore();
  }
  // 주둥이: 크림색 볼록 + 콧구멍
  if (bird) {
    // 부리: 갈고리처럼 휜 윗부리와 벌어진 아랫부리
    const o = roar * 13;
    c.save(); c.translate(60, 73); c.scale(0.74, 0.62); c.translate(-60, -73);
    if (roar > 0.05) { c.beginPath(); c.moveTo(49, 76); c.quadraticCurveTo(48, 84 + o, 60, 85 + o); c.quadraticCurveTo(72, 84 + o, 71, 76); c.closePath(); const g = c.createRadialGradient(60, 82 + o * 0.4, 1, 60, 82 + o * 0.4, 13); g.addColorStop(0, '#fff6b8'); g.addColorStop(0.4, '#ffb02e'); g.addColorStop(0.8, '#d0341c'); g.addColorStop(1, '#5a1220'); c.fillStyle = g; c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(49.6, 80 + o * 0.6); c.quadraticCurveTo(60, 83 + o * 0.9, 70.4, 80 + o * 0.6); c.quadraticCurveTo(69, 88 + o, 60, 90 + o); c.quadraticCurveTo(51, 88 + o, 49.6, 80 + o * 0.6); c.closePath(); c.fillStyle = '#e08a34'; c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(47.5, 77); c.quadraticCurveTo(50, 69.5, 60, 68.5); c.quadraticCurveTo(70, 69.5, 72.5, 77); c.quadraticCurveTo(66, 78.5, 63.4, 82); c.quadraticCurveTo(61.6, 86, 60, 88); c.quadraticCurveTo(58.4, 86, 56.6, 82); c.quadraticCurveTo(54, 78.5, 47.5, 77); c.closePath(); const g = c.createLinearGradient(0, 68, 0, 88); g.addColorStop(0, '#ffd27a'); g.addColorStop(1, '#e88a2c'); c.fillStyle = g; c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1.2; c.stroke(); c.fillStyle = sk.ink; for (const x of [56, 64]) { c.beginPath(); c.ellipse(x, 73.6, 1.3, 0.8, 0, 0, TAU); c.fill(); }
    c.restore();
    return;
  }
  const my = 78;
  const open = 3 + roar * 15;
  if (roar > 0.05) {
    c.beginPath(); c.moveTo(46, my - 1); c.quadraticCurveTo(60, my + 3.5, 74, my - 1); c.quadraticCurveTo(76, my + open * 0.8, 60, my + open + 2); c.quadraticCurveTo(44, my + open * 0.8, 46, my - 1); c.closePath();
    const g = c.createRadialGradient(60, my + open * 0.55, 1, 60, my + open * 0.55, 14); g.addColorStop(0, '#fff6b8'); g.addColorStop(0.35, '#ffb02e'); g.addColorStop(0.75, '#d0341c'); g.addColorStop(1, '#5a1220'); c.fillStyle = g; c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1.4; c.stroke();
    c.save(); c.clip(); c.fillStyle = '#fffaf0'; c.strokeStyle = sk.ink; c.lineWidth = 0.6;
    for (const [x, h, w] of [[49.5, 7, 2.4], [55, 3.4, 1.8], [60, 3, 1.8], [65, 3.4, 1.8], [70.5, 7, 2.4]]) { c.beginPath(); c.moveTo(x - w, my - 1.4); c.quadraticCurveTo(x - w * 0.4, my + h * 0.6, x, my + h + 1); c.quadraticCurveTo(x + w * 0.4, my + h * 0.6, x + w, my - 1.4); c.closePath(); c.fill(); c.stroke(); }
    for (const x of [52.5, 67.5]) { c.beginPath(); c.moveTo(x - 1.9, my + open + 2); c.lineTo(x, my + open - 4.5); c.lineTo(x + 1.9, my + open + 2); c.closePath(); c.fill(); c.stroke(); }
    c.restore();
  } else {
    c.beginPath(); c.moveTo(47, my + 0.4); c.quadraticCurveTo(53, my + 5.4, 60, my); c.quadraticCurveTo(67, my + 5.4, 73, my + 0.4); c.strokeStyle = sk.ink; c.lineWidth = 1.5; c.lineCap = 'round'; c.stroke();
    c.fillStyle = '#fffaf0'; c.lineWidth = 0.7; for (const x of [51.6, 68.4]) { c.beginPath(); c.moveTo(x - 2, my + 2.6); c.lineTo(x, my + 2.6 + 4.6 * k); c.lineTo(x + 2, my + 2.6); c.closePath(); c.fill(); c.stroke(); }
  }
  c.beginPath(); c.moveTo(55.6, 72.4); c.quadraticCurveTo(60, 70.4, 64.4, 72.4); c.quadraticCurveTo(63, 76.6, 60, 76.8); c.quadraticCurveTo(57, 76.6, 55.6, 72.4); c.closePath(); c.fillStyle = css(mix(rgb('#e87f7a'), sk.dark, 0.25 * k)); c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 0.8; c.stroke();
}
/** 비늘 덮인 손발 */
function paw(c: C, sk: Skin, x: number, y: number, rx: number, ry: number, k: number) {
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = css(mix(rgb(sk.v.paw), sk.scale, k)); c.fill(); c.save(); c.clip(); c.globalAlpha = k;
  for (let r = 6; r >= 0; r--) for (let q = -5; q <= 5; q++) { const px = x + (q + (r % 2) * 0.5) * 3.2, py = y - ry + r * 2.4, L = clamp(0.95 - ((py - y) / ry) * 0.35 - Math.abs(px - x) / rx * 0.35); scaleAt(c, px, py, Math.PI / 2, 3.8, 3.2, mix(mix(sk.dark, sk.scale, clamp(L * 1.3)), sk.lite, 0.18), sk); }
  c.restore(); c.strokeStyle = sk.ink; c.lineWidth = 1.1; c.stroke(); c.restore();
}
function claws(c: C, sk: Skin, x: number, y: number, n: number, gap: number, h: number, ang = 0, col?: number[]) {
  c.save(); c.translate(x, y); c.rotate(ang);
  for (let i = 0; i < n; i++) { const cx = (i - (n - 1) / 2) * gap; horn(c, sk, [[cx, 0], [cx + 0.6, h * 0.55], [cx - 0.4, h]], gap * 0.4, col); }
  c.restore();
}

/** 캐릭터 한 마리. ctx는 0~120 좌표로 맞춰 둔 상태 */
export function paint(c: C, sk: Skin, s: number, pose: Pose = {}) {
  const { v } = sk, flap = pose.flap ?? 0;
  const sHorn = clamp(s * 2.4), sScale = clamp((s - 0.15) / 0.75), sTail = clamp((s - 0.2) / 0.45), sWing = clamp((s - 0.45) / 0.55);
  c.lineCap = 'round';
  wing(c, sk, -1, sWing, flap); wing(c, sk, 1, sWing, flap);
  if (sTail > 0) {
    const L = ease(sTail), sw = (pose.tail ?? 0) * 3;
    const full: P[] = [[80, 92], [104, 100], [128, 98], [142, 80 + sw], [136, 60 + sw * 1.4], [146, 44 + sw * 2]];
    const pts = full.map((p) => [80 + (p[0] - 80) * L, 92 + (p[1] - 92) * L] as P);
    const t = pts[5];
    c.save(); c.translate(t[0], t[1]); c.rotate(0.45); c.scale(L, L); c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-13, 2, -9, -8, 0, -21); c.bezierCurveTo(9, -8, 13, 2, 0, 4); c.closePath(); c.fillStyle = css(sk.mem); c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 1.3; c.stroke(); c.beginPath(); c.moveTo(0, 3); c.lineTo(0, -13); c.strokeStyle = css(sk.mem2, 0.6); c.lineWidth = 1; c.stroke(); c.restore();
    tube(c, sk, pts, 11 * (0.4 + 0.6 * L), 2.6, 4.4, { spikes: -1, belly: 1 });
  }
  // 귀
  const e = earOf(v.sp);
  if (e && sk.img.ear) {
    const b = EAR_BOX[e];
    for (const d of [-1, 1]) { c.save(); const [ex, ey, r] = e === 'round' ? [30, 32, -0.35] : e === 'long' ? [18, 14, -0.1] : e === 'tri' ? [29, 27, -0.3] : [40, 50, 0.1]; c.translate(60 + d * ex, ey); c.scale(d, 1); c.rotate(-r); c.drawImage(sk.img.ear, b[0], b[1], b[2], b[3]); c.restore(); }
  }
  const B = boxOf(v.sp, 'body')!; c.drawImage(sk.img.body, B[0], B[1], B[2], B[3]);
  // 비늘: 정수리와 옆구리에서 번져 온다. 얼굴 둘레와 배는 복슬하게 남긴다
  if (sScale > 0) {
    const rows: { x: number; y: number; a: number; w: number; L: number; o: number }[] = [];
    const H = 4.5;
    for (let r = 0; r < 24; r++) for (let q = -13; q <= 13; q++) {
      const x = 60 + (q + (r % 2) * 0.5) * 4.7, y = 27 + r * 3.5;
      const nx = (x - 60) / 42, ny = (y - 67) / 41, d = Math.hypot(nx, ny);
      if (d > 0.985) continue;
      const f = Math.hypot((x - 60) / 34, (y - 72) / 23); // 얼굴
      const bel = y > 84 ? Math.abs(x - 60) / 27 : 9;
      const need = Math.min(f, bel) - 1; // 0보다 커야 비늘
      const grow = need * 1.6 - (1 - ease(sScale)) * 1.5 + (rnd(r * 40 + q) - 0.5) * 0.3;
      if (grow < 0) continue;
      rows.push({ x, y, a: Math.PI / 2 + nx * -0.7, w: 5.6 * clamp(0.45 + grow * 1.6), L: clamp(0.62 - nx * 0.4 - ny * 0.5), o: clamp(grow * 6) });
    }
    rows.sort((p, q) => q.y - p.y);
    for (const p of rows) { c.globalAlpha = p.o; scaleAt(c, p.x, p.y, p.a, p.w, H * (p.w / 5), mix(mix(sk.dark, sk.scale, clamp(p.L * 1.6)), sk.lite, clamp(p.L - 0.6)) as number[], sk); }
    c.globalAlpha = 1;
    // 배: 가로로 겹친 판
    const kb = ease(clamp((sScale - 0.3) / 0.6));
    if (kb > 0) { c.save(); c.globalAlpha = kb; for (let i = 4; i >= 0; i--) { const y = 91 + i * 3.7, w = 19.5 - Math.pow(i / 4, 2) * 5; c.beginPath(); c.moveTo(60 - w, y - 3.4); c.quadraticCurveTo(60, y - 0.4, 60 + w, y - 3.4); c.quadraticCurveTo(60 + w + 0.6, y + 2, 60 + w - 3, y + 2.4); c.quadraticCurveTo(60, y + 6, 60 - w + 3, y + 2.4); c.quadraticCurveTo(60 - w - 0.6, y + 2, 60 - w, y - 3.4); c.closePath(); const g = c.createLinearGradient(0, y - 3, 0, y + 5); g.addColorStop(0, css(mix(sk.belly, sk.scale, 0.45))); g.addColorStop(1, css(sk.belly)); c.fillStyle = g; c.fill(); c.strokeStyle = css(rgb(sk.ink), 0.7); c.lineWidth = 0.7; c.stroke(); } c.restore(); }
  }
  // 뿔과 볏
  if (sHorn > 0) {
    const h = ease(sHorn);
    for (const i of [2, 1, 0]) { const x = 60, y = 24 + i * 7.5, H = (10 - i * 1.6) * h; c.beginPath(); c.moveTo(x - 4.4 + i * 0.5, y + 5); c.quadraticCurveTo(x - 2, y - H * 0.4, x, y - H); c.quadraticCurveTo(x + 2, y - H * 0.4, x + 4.4 - i * 0.5, y + 5); c.quadraticCurveTo(x, y + 7, x - 4.4 + i * 0.5, y + 5); c.closePath(); const g = c.createLinearGradient(0, y - H, 0, y + 6); g.addColorStop(0, '#fff6e2'); g.addColorStop(1, css(sk.mem)); c.fillStyle = g; c.fill(); c.strokeStyle = sk.ink; c.lineWidth = 0.9; c.stroke(); }
    for (const d of [-1, 1]) { const q = (x: number, y: number): P => [60 + d * (15 + x * h), 32 + y * h]; horn(c, sk, [q(0, 0), q(3, -13), q(13, -23), q(26, -24), q(33, -35)], 5.4 * (0.5 + 0.5 * h)); }
  }
  face(c, sk, clamp(s * 2), pose);
  // 짧은 팔과 발: 발톱만 무섭다
  const kc = ease(clamp(s * 1.6));
  const IV = [255, 240, 212];
  for (const d of [-1, 1]) {
    // 팔: 어깨 쪽은 털 속으로 스며든다
    const hx = 60 + d * 27, hy = 87, m = c.getTransform();
    const off = document.createElement('canvas'); off.width = c.canvas.width; off.height = c.canvas.height;
    const o = off.getContext('2d')!; o.setTransform(m); o.lineCap = 'round';
    tube(o, sk, [[60 + d * 41, 71], [60 + d * 37, 80], [hx, hy + 1]], 7, 5.4, 3.5);
    o.globalCompositeOperation = 'destination-in'; const fg = o.createRadialGradient(60 + d * 42, 70, 4, 60 + d * 42, 70, 13); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, '#000'); o.fillStyle = fg; o.fillRect(-60, -60, 260, 260);
    c.save(); c.resetTransform(); c.globalAlpha *= kc; c.drawImage(off, 0, 0); c.restore();
    paw(c, sk, hx, hy + 2, 6.2, 5, kc); if (kc > 0) claws(c, sk, hx, hy + 4.6, 3, 4, 7.4 * kc, d * 0.32, IV);
    paw(c, sk, 60 + d * 18, 104.6, 12, 6.8, kc); if (kc > 0) claws(c, sk, 60 + d * 18, 106.6, 3, 7.2, 7 * kc, 0, IV);
  }
  // 넥타이는 끝까지 지킨다
  c.save(); c.translate(60, 95.5); c.scale(0.92, 0.92); c.rotate((pose.tail ?? 0) * 0.06); c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(4.6, 12); c.lineTo(0, 17); c.lineTo(-4.6, 12); c.closePath(); const g = c.createLinearGradient(-4, 0, 5, 0); g.addColorStop(0, '#5b8ff0'); g.addColorStop(1, '#2d57b8'); c.fillStyle = g; c.fill(); c.strokeStyle = '#1e2f66'; c.lineWidth = 1; c.stroke(); c.beginPath(); c.moveTo(-4, -4); c.lineTo(4, -4); c.lineTo(2.6, 1); c.lineTo(-2.6, 1); c.closePath(); c.fill(); c.stroke(); c.restore();
}

/** 불길: from에서 to로 퍼지는 혀 모양 불꽃을 겉(붉음)→속(노랑)으로 겹친다 */
export function flame(c: C, from: P, to: P, w: number, seed = 1) {
  const dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
  c.save(); c.translate(from[0], from[1]); c.rotate(ang);
  const L: [string, number, number][] = [['rgba(150,24,30,.75)', 1.12, 1], ['#dc3a1e', 1, 0.86], ['#ff7a1e', 0.9, 0.66], ['#ffb52e', 0.78, 0.45], ['#ffe985', 0.62, 0.25], ['#fffbe0', 0.45, 0.1]];
  L.forEach(([col, len, wid], j) => {
    const N = 11, up: P[] = [], dn: P[] = [];
    for (let i = 0; i <= N; i++) { const u = i / N, half = w * wid * (0.1 + Math.pow(u, 0.8) * 0.75), a = 1 + (rnd(seed + i * 3 + j) - 0.5) * 0.5, b = 1 + (rnd(seed + i * 5 + j * 2) - 0.5) * 0.5; up.push([u * l * len, -half * a]); dn.push([u * l * len, half * b]); }
    c.save(); c.shadowColor = '#ff6a1e'; c.shadowBlur = j ? 0 : w * 0.3; c.beginPath(); c.moveTo(0, -w * 0.05 * wid);
    // 가장자리마다 뒤로 말린 불꽃 혀
    for (let i = 1; i <= N; i++) { const p = up[i], q = up[i - 1], t = w * wid * (0.12 + rnd(seed + i * 11 + j) * 0.2); c.quadraticCurveTo(q[0] + l * 0.05, p[1] - t * 0.4, p[0] + t * 0.9, p[1] - t); c.quadraticCurveTo(p[0] + t * 0.1, p[1] - t * 0.2, p[0], p[1] * 0.86); }
    for (let i = 5; i >= 0; i--) { const y = -w * wid * 0.72 + (w * wid * 1.44 * (5 - i)) / 5, x = l * len * (1 + 0.1 * rnd(seed + i + j)); c.quadraticCurveTo(x + w * 0.05, y - w * 0.1 * wid, x + w * wid * (0.2 + rnd(seed + i * 7 + j) * 0.35), y); c.quadraticCurveTo(x + w * 0.04, y + w * 0.02, x, y + w * 0.12 * wid); }
    for (let i = N; i >= 1; i--) { const p = dn[i], q = dn[i - 1], t = w * wid * (0.12 + rnd(seed + i * 13 + j) * 0.2); c.lineTo(p[0], p[1] * 0.86); c.quadraticCurveTo(p[0] + t * 0.2, p[1] + t * 0.3, p[0] + t * 0.8, p[1] + t); c.quadraticCurveTo(p[0] - t * 0.6, p[1] + t * 0.5, q[0], q[1]); }
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  });
  c.restore();
}
