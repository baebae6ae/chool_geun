/** 시안용 임시 화면 */
import { lookOf } from '../components/hamster/looks';
import { flame, paint, skinOf, type Pose, type Skin } from '../components/dragon/art';
import type { Species } from '../domain/types';
type C = CanvasRenderingContext2D;
const rnd = (i: number) => { const x = Math.sin(i * 91.345 + 7.13) * 43758.5453; return x - Math.floor(x); };
const JUA = '900 1px Jua, sans-serif';
function open(w: number, h: number) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; document.body.replaceChildren(cv); document.body.style.margin = '0'; return cv.getContext('2d')!; }
const glow = (c: C, x: number, y: number, r: number, col: string, op: GlobalCompositeOperation = 'lighter') => { c.save(); c.globalCompositeOperation = op; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col})`); g.addColorStop(1, `rgba(${col.split(',').slice(0, 3).join(',')},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
function cloud(c: C, x: number, y: number, s: number, top: string, bot: string, seed: number) {
  const P = Array.from({ length: 13 }, (_, i) => { const u = i / 12 - 0.5; return [x + u * 3.2 * s, y - rnd(seed + i) * 0.24 * s * (1 - Math.abs(u) * 1.4), s * (0.34 - Math.abs(u) * 0.42) * (0.7 + rnd(seed + i * 3) * 0.6)] as const; });
  c.save(); for (const [ox, k, col, bl] of [[0, 1, top, 0.05], [0.1, 0.86, bot, 0.07]] as const) { c.filter = `blur(${s * bl}px)`; c.fillStyle = col; c.beginPath(); for (const [px, py, r] of P) { const R = Math.max(1, r * k); c.moveTo(px + R, py); c.ellipse(px, py + r * ox * 2.4, R * 1.25, R * 0.62, 0, 0, 7); } c.fill(); } c.restore();
}
function sky(c: C, W: number, H: number) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#17102e'); g.addColorStop(0.35, '#4b1b45'); g.addColorStop(0.62, '#b23a35'); g.addColorStop(0.8, '#ff9a4a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,240,220,${rnd(i) * 0.8})`; c.beginPath(); c.arc(rnd(i * 2) * W, rnd(i * 5) * H * 0.35, rnd(i * 3) * W * 0.0025, 0, 7); c.fill(); }
  glow(c, W * 0.8, H * 0.13, W * 0.32, '255,214,150,.35'); c.fillStyle = '#ffe9bd'; c.beginPath(); c.arc(W * 0.8, H * 0.13, W * 0.075, 0, 7); c.fill(); c.fillStyle = 'rgba(226,176,120,.5)'; for (const [a, b, r] of [[0.77, 0.12, 0.014], [0.82, 0.14, 0.02], [0.81, 0.105, 0.01]]) { c.beginPath(); c.arc(W * a, H * b, W * r, 0, 7); c.fill(); }
  [[0.1, 0.22, 0.2, 3], [0.62, 0.27, 0.16, 30], [0.98, 0.34, 0.2, 60], [0.02, 0.45, 0.22, 90], [0.85, 0.52, 0.24, 120]].forEach(([x, y, s, k]) => cloud(c, W * x, H * y, W * s, 'rgba(58,22,62,.85)', 'rgba(214,84,74,.55)', k));
}
function tower(c: C, x: number, y: number, w: number, h: number, col: [string, string], lit: string, seed: number, line = 2, n = 5) {
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.fillRect(x, y, w, h); c.strokeStyle = '#2a1226'; c.lineWidth = line; c.strokeRect(x, y, w, h);
  const cw = w / (n + 0.6), rows = Math.floor(h / (cw * 1.15)); for (let r = 0; r < rows; r++) for (let q = 0; q < n; q++) { const on = rnd(seed + r * 13 + q * 7); c.fillStyle = on > 0.42 ? lit : 'rgba(30,14,40,.75)'; c.globalAlpha = on > 0.42 ? 0.55 + on * 0.45 : 1; c.fillRect(x + cw * (q + 0.5), y + cw * (0.5 + r * 1.15), cw * 0.62, cw * 0.72); } c.globalAlpha = 1;
}
/** 캐릭터를 따로 그려 밤빛과 불빛을 입혀 얹는다 */
function put(c: C, sk: Skin, s: number, x: number, y: number, z: number, pose: Pose, light: 'night' | 'rage' | 'none') {
  const W = c.canvas.width, H = c.canvas.height, o = document.createElement('canvas'); o.width = W; o.height = H; const k = o.getContext('2d')!; k.setTransform(z, 0, 0, z, x - 60 * z, y - 107 * z); paint(k, sk, s, pose); k.resetTransform();
  if (light !== 'none') { k.globalCompositeOperation = 'source-atop'; const g = k.createLinearGradient(0, y - 130 * z, 0, y); g.addColorStop(0, light === 'night' ? 'rgba(40,18,78,.26)' : 'rgba(80,10,40,.16)'); g.addColorStop(0.55, 'rgba(90,20,50,.05)'); g.addColorStop(1, 'rgba(255,110,40,.2)'); k.fillStyle = g; k.fillRect(0, 0, W, H); }
  c.save(); if (light !== 'none') { c.shadowColor = 'rgba(255,130,50,.95)'; c.shadowBlur = z * 5; } c.drawImage(o, 0, 0); c.restore();
}
const embers = (c: C, W: number, H: number, n = 70) => { for (let i = 0; i < n; i++) { const x = rnd(i * 11) * W, y = rnd(i * 17) * H, r = W * (0.002 + rnd(i) * 0.005); glow(c, x, y, r * 5, '255,120,40,.5'); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } };
function rubble(c: C, x: number, y: number, r: number, n: number, seed: number, col = ['#d9c3c9', '#8d6c84', '#5a3f5e']) { for (let i = 0; i < n; i++) { const a = rnd(seed + i) * 6.28, d = r * (0.25 + rnd(seed + i * 3)), s = r * (0.05 + rnd(seed + i * 5) * 0.13); c.save(); c.translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8); c.rotate(rnd(i + seed) * 6); c.beginPath(); c.moveTo(-s, -s * 0.5); c.lineTo(s * 0.4, -s); c.lineTo(s, s * 0.2); c.lineTo(0, s); c.closePath(); c.fillStyle = col[i % 3]; c.fill(); c.strokeStyle = '#2a1226'; c.lineWidth = r * 0.012; c.stroke(); c.restore(); } }
function text(c: C, t: string, x: number, y: number, size: number, fill: string, stroke: string, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.font = JUA.replace('1px', `${size}px`); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = stroke; c.strokeText(t, 0, 0); c.fillStyle = fill; c.fillText(t, 0, 0); c.restore(); }
function rays(c: C, x: number, y: number, R: number, col: string, n = 34) { c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(i) * 0.1, w = 0.02 + rnd(i * 3) * 0.05, r0 = R * (0.3 + rnd(i * 5) * 0.12); c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a - w) * R, y + Math.sin(a - w) * R); c.lineTo(x + Math.cos(a + w) * R, y + Math.sin(a + w) * R); c.fill(); } c.restore(); }

function hq(c: C, x: number, y: number, w: number, h: number) {
  tower(c, x, y, w, h, ['#e9d5d6', '#a07f96'], '#ffd982', 5, w * 0.02, 5);
  c.fillStyle = '#7b4256'; c.fillRect(x - w * 0.05, y - w * 0.09, w * 1.1, w * 0.11); c.strokeRect(x - w * 0.05, y - w * 0.09, w * 1.1, w * 0.11);
  c.fillStyle = '#3558b5'; c.fillRect(x + w * 0.13, y + w * 0.12, w * 0.74, w * 0.3); c.strokeRect(x + w * 0.13, y + w * 0.12, w * 0.74, w * 0.3); text(c, '본사', x + w * 0.5, y + w * 0.28, w * 0.24, '#fff', '#223a80');
  c.save(); c.strokeStyle = '#3a1628'; c.lineWidth = w * 0.028; c.lineJoin = 'bevel'; c.beginPath(); ([[0.1, 0], [0.3, 0.5], [0.16, 0.72], [0.42, 1.05], [0.3, 1.4], [0.5, 1.8]] as const).forEach(([a, b], i) => (i ? c.lineTo(x + w * a, y + w * b) : c.moveTo(x + w * a, y + w * b))); c.moveTo(x + w * 0.42, y + w * 1.05); c.lineTo(x + w * 0.74, y + w * 0.9); c.lineTo(x + w, y + w * 1.2); c.stroke(); c.restore();
}

/** 장면 1: 변신 과정 한 칸 */
async function morph(c: C, sk: Skin, s: number, W: number, H: number, k: number) {
  const bg = [['#ffe3bd', '#f7b98a'], ['#f59a63', '#a32d34'], ['#c23a35', '#46122f'], ['#7a1f3c', '#1c0c26']][k];
  const g = c.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, H * 0.75); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (k) { rays(c, W / 2, H * 0.56, H, ['', 'rgba(255,230,170,.3)', 'rgba(255,190,90,.3)', 'rgba(255,150,60,.3)'][k]); glow(c, W / 2, H * 0.6, W * [0, 0.5, 0.62, 0.8][k], '255,190,80,.75'); }
  const z = (W / 120) * [0.72, 0.8, 0.64, 0.46][k]; if (k) rubble(c, W / 2, H * 0.72, W * 0.5, 8 + k * 7, k * 40, ['#ffd9a0', '#b5654a', '#6b2f3a']);
  c.fillStyle = 'rgba(50,14,28,.3)'; c.beginPath(); c.ellipse(W / 2, H * 0.835, z * 48, z * 7, 0, 0, 7); c.fill();
  put(c, sk, s, W / 2 - (k > 1 ? W * 0.03 : 0), H * 0.83, z, { roar: [0, 0, 0.25, 1][k], flap: k === 3 ? -0.2 : 0 }, k ? 'rage' : 'none'); if (k) embers(c, W, H, k * 14);
}
/** 장면 2: 본사를 부수는 거대 드래곤 */
function stomp(c: C, sk: Skin, W: number, H: number) {
  sky(c, W, H); for (let i = 0; i < 15; i++) { const w = W * (0.07 + rnd(i) * 0.05); tower(c, i * W * 0.07 - 10, H * (0.63 + rnd(i * 3) * 0.1), w, H * 0.4, ['#6b2c4c', '#431b3d'], '#ffb35c', i * 9, 1.5, 3); }
  glow(c, W * 0.45, H * 0.52, W * 0.7, '255,120,50,.5'); const z = W / 186;
  const bw = W * 0.34, bx = W * 0.56, by = H * 0.8;
  put(c, sk, 1, W * 0.43, H * 0.75, z, { roar: 1, flap: -0.25, look: [1.4, 1.6] }, 'night');
  for (let i = 0; i < 8; i++) tower(c, i * W * 0.13 - W * 0.04, H * (0.76 + rnd(i * 7) * 0.05), W * 0.125, H * 0.3, ['#5a2748', '#35173a'], '#ffbf66', i * 21, 2, 4);
  hq(c, bx, by, bw, H * 0.4); flame(c, [W * 0.445, H * 0.662], [W * 0.66, H * 0.757], W * 0.15, 5); glow(c, W * 0.72, H * 0.78, W * 0.26, '255,150,60,.4'); rubble(c, W * 0.8, H * 0.755, W * 0.2, 15, 7);
  for (let i = 0; i < 6; i++) tower(c, i * W * 0.18 - W * 0.05, H * (0.945 + rnd(i * 5) * 0.02), W * 0.17, H * 0.2, ['#43204a', '#241130'], '#ffcf74', i * 33, 2, 5); embers(c, W, H, 60);
  text(c, '화르르르륵!!', W * 0.48, H * 0.2, W * 0.14, '#ffe08a', '#5a1420', -0.06);
}
/** 장면 3: 얼굴 클로즈업 */
function close(c: C, sk: Skin, W: number, H: number) {
  sky(c, W, H); rays(c, W * 0.5, H * 0.52, H, 'rgba(255,150,70,.28)', 44); glow(c, W / 2, H * 0.55, W * 0.8, '255,120,50,.6'); put(c, sk, 1, W * 0.5, H * 0.99, W / 78, { roar: 1, flap: -0.1 }, 'night'); embers(c, W, H, 60);
  c.fillStyle = 'rgba(20,8,20,.82)'; c.fillRect(0, H * 0.86, W, H * 0.14); 
}
export async function board() {
  await document.fonts.load('40px Jua', '가').catch(() => {});
  const W = 2000, M = 24, c = open(W, 2010); c.fillStyle = '#fff6e6'; c.fillRect(0, 0, W, 2010);
  const sk = await skinOf(lookOf('hamster', 'natural'));
  const cell = async (x: number, y: number, w: number, h: number, f: (c: C) => void | Promise<void>) => { const o = document.createElement('canvas'); o.width = w; o.height = h; await f(o.getContext('2d')!); c.save(); c.beginPath(); c.roundRect(x, y, w, h, 28); c.clip(); c.drawImage(o, x, y); c.restore(); c.strokeStyle = '#7b4b38'; c.lineWidth = 6; c.beginPath(); c.roundRect(x, y, w, h, 28); c.stroke(); };
  const w = (W - M * 5) / 4, names = ['1. 참는 중', '2. 뿔이 돋는다', '3. 비늘·꼬리', '4. 날개 쫙'];
  for (let i = 0; i < 4; i++) { await cell(M + i * (w + M), 80, w, 520, (o) => morph(o, sk, [0, 0.42, 0.72, 1][i], w, 520, i)); text(c, names[i], M + i * (w + M) + w / 2, 42, 34, '#5b3427', '#fff6e6'); }
  await cell(M, 690, 800, 1296, (o) => stomp(o, sk, 800, 1296)); text(c, '본사 부수기', M + 400, 650, 34, '#5b3427', '#fff6e6');
  const X = M * 2 + 800, R = W - X - M; text(c, '누가 변신하느냐에 따라 다른 드래곤', X + R / 2, 650, 34, '#5b3427', '#fff6e6');
  const sps: [Species, string, number][] = [['cat', '고양이', 1], ['rabbit', '토끼', 1], ['bird', '오목눈이', 1], ['lop', '롭이어', 1]]; const cw = (R - M) / 2, ch = (1296 - M) / 2;
  for (let i = 0; i < 4; i++) { const k = await skinOf(lookOf(sps[i][0], 'natural')); await cell(X + (i % 2) * (cw + M), 690 + Math.floor(i / 2) * (ch + M), cw, ch, (o) => { sky(o, cw, ch); glow(o, cw / 2, ch * 0.62, cw * 0.6, '255,140,60,.6'); for (let j = 0; j < 9; j++) tower(o, j * cw * 0.12 - 8, ch * (0.8 + rnd(j * 4 + i) * 0.08), cw * 0.11, ch * 0.3, ['#43204a', '#2a1236'], '#ffcf74', j * 7 + i, 1.5, 3); put(o, k, 1, cw * 0.47, ch * 0.87, cw / 176, { roar: i % 2 ? 0 : 1, flap: -0.2 }, 'night'); embers(o, cw, ch, 24); text(o, sps[i][1], cw / 2, ch * 0.945, 34, '#ffe9bd', '#3a1628'); }); }
}
export async function one(sp: Species, w: number, h: number) { const c = open(w, h); close(c, await skinOf(lookOf(sp, 'natural')), w, h); }
