/** 비석이 떨어지고 갈라지고 박히고 날아가는 무대. 좌표는 그림과 같은 720×1280 */
import { LAYERS } from './art';

export const W = 720;
export const H = 1280;
/** 비석이 서 있는 땅 높이 */
export const GROUND = 1208;
export type Pt = [number, number];
type Poly = Pt[];

interface Bit { kind: 'rock' | 'dust' | 'ember' | 'star'; x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; life: number; max: number; shape: Pt[] }
interface Piece { poly: Poly; cx: number; cy: number; x: number; y: number; vx: number; vy: number; rot: number; vr: number; wait: number }
interface Tween { t: number; ms: number; fn: (k: number) => void; done: () => void }

const R = Math.random;
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 볼록 다각형을 직선 a-b로 자른다 */
export function splitPoly(poly: Poly, a: Pt, b: Pt): Poly[] {
  const side = (p: Pt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const l: Poly = [];
  const r: Poly = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const sp = side(p);
    const sq = side(q);
    if (sp >= 0) l.push(p);
    if (sp <= 0) r.push(p);
    if (sp * sq < 0) {
      const k = sp / (sp - sq);
      const m: Pt = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      l.push(m);
      r.push(m);
    }
  });
  const area = (o: Poly) => Math.abs(o.reduce((n, p, i) => n + p[0] * o[(i + 1) % o.length][1] - p[1] * o[(i + 1) % o.length][0], 0)) / 2;
  const out = [l, r].filter((o) => o.length > 2 && area(o) > 60);
  return out.length ? out : [poly];
}

export class Stage {
  stone: HTMLCanvasElement | null = null;
  glow: HTMLCanvasElement | null = null;
  show = false;
  /** 비석 위치·기울기·크기, 땅에 박힌 정도(0~1) */
  x = 0;
  y = 0;
  rot = 0;
  scale = 1;
  sink = 0;
  embers = true;
  /** 다시 살아난 비석은 더 크다 */
  size = 1;
  private bits: Bit[] = [];
  private pieces: Piece[] | null = null;
  private polys: Poly[] | null = null;
  private slashes: { a: Pt; b: Pt; t: number }[] = [];
  private tweens: Tween[] = [];
  private quake = 0;
  private raf = 0;
  private k = 1;
  private slow = 0;
  private last = 0;
  private clock = 0;
  private c: CanvasRenderingContext2D;

  constructor(cv: HTMLCanvasElement, private root: HTMLElement) {
    this.c = cv.getContext('2d')!;
    const k = Math.min(1.5, Math.max(0.75, (cv.clientWidth * Math.min(devicePixelRatio || 1, 2)) / W));
    this.fit(k);
    const loop = (t: number) => {
      const real = (t - (this.last || t)) / 1000;
      this.last = t;
      // 느린 폰에서는 캔버스 해상도를 낮춘다
      if (real > 0.045 && real < 3) this.slow++;
      if (this.slow > 20 && this.k > 0.5) {
        this.slow = 0;
        this.fit(this.k * 0.7);
      }
      this.step(Math.min(0.05, real), Math.min(0.4, real));
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private fit(k: number) {
    this.k = k;
    this.c.canvas.width = W * k;
    this.c.canvas.height = H * k;
    this.c.scale(k, k);
  }

  /** 하던 움직임을 바로 끝내고 비석을 제자리에 세운다 (느린 폰에서 다음 장면이 먼저 와도 비석이 있게) */
  settle() {
    for (const t of this.tweens.splice(0)) {
      t.fn(1);
      t.done();
    }
    this.y = 0;
    this.show = true;
  }

  stop() {
    cancelAnimationFrame(this.raf);
  }

  tween(ms: number, fn: (k: number) => void): Promise<void> {
    return new Promise((done) => this.tweens.push({ t: 0, ms, fn, done }));
  }

  wait = (ms: number) => this.tween(ms, () => {});

  shake(n: number) {
    this.quake = Math.max(this.quake, calm() ? n * 0.15 : n);
  }

  /** 비석이 놓인 자리 */
  box() {
    const l = LAYERS.stone;
    const w = l.w * W * this.size;
    const h = l.h * H * this.size;
    return { x: (l.x + l.w / 2) * W - w / 2, y: GROUND - h, w, h };
  }

  rocks(x: number, y: number, n: number, speed: number, spread = 60) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.08 + 0.84 * R());
      const v = speed * (0.3 + R());
      const r = 3 + R() ** 2.4 * 22;
      const m = 5 + Math.floor(R() * 3);
      this.bits.push({ kind: 'rock', x: x + (R() - 0.5) * spread * 2, y: y + (R() - 0.5) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, rot: R() * 6, vr: (R() - 0.5) * 12, life: 0, max: 1.6 + R(), shape: Array.from({ length: m }, (_, k) => { const t = (k / m) * 6.283; const q = 0.65 + R() * 0.45; return [Math.cos(t) * q, Math.sin(t) * q] as Pt; }) });
    }
  }

  dust(x: number, y: number, n: number, spread: number) {
    for (let i = 0; i < n; i++) {
      const s = (R() - 0.5) * 2;
      this.bits.push({ kind: 'dust', x: x + s * spread, y: y - R() * 20, vx: s * 260, vy: -30 - R() * 90, r: 40 + R() * 70, rot: 0, vr: 0, life: 0, max: 0.9 + R() * 0.8, shape: [] });
    }
  }

  sparks(x: number, y: number, n: number, speed: number) {
    for (let i = 0; i < n; i++) {
      const a = R() * 6.283;
      const v = speed * R();
      this.bits.push({ kind: 'ember', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, r: 1.5 + R() * 3, rot: 0, vr: 0, life: 0, max: 0.5 + R() * 0.9, shape: [] });
    }
  }

  /** 하늘에서 쿵 */
  async drop() {
    const b = this.box();
    this.show = true;
    this.y = -b.y - b.h - 60;
    const from = this.y;
    await this.tween(330, (k) => (this.y = from * (1 - k * k)));
    this.y = 0;
    this.shake(30);
    this.dust(W / 2, GROUND, 26, b.w * 0.6);
    this.rocks(W / 2, GROUND, 34, 900, b.w * 0.5);
  }

  /** 긋기: 화면 좌표 a→b로 발톱 자국 네 줄, 비석은 그 선대로 잘린다 */
  slash(a: Pt, b: Pt) {
    const box = this.box();
    const loc = (p: Pt): Pt => [p[0] - box.x, p[1] - box.y];
    this.polys = (this.polys ?? [[[0, 0], [box.w, 0], [box.w, box.h], [0, box.h]]]).flatMap((p) => splitPoly(p, loc(a), loc(b)));
    this.slashes.push({ a, b, t: 0 });
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u: Pt = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    const c = this.stone!.getContext('2d')!;
    const k = this.stone!.width / box.w;
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.lineCap = 'round';
    for (const o of [-54, -18, 18, 54]) {
      const p = loc([a[0] - u[1] * o - u[0] * 30, a[1] + u[0] * o - u[1] * 30]);
      const q = loc([b[0] - u[1] * o * 1.1 + u[0] * 30, b[1] + u[0] * o * 1.1 + u[1] * 30]);
      const mid: Pt = [(p[0] + q[0]) / 2 - u[1] * 6, (p[1] + q[1]) / 2 + u[0] * 6];
      for (const [w, color] of [[26, '#060303'], [13, '#7a1602'], [5, '#ff8a2a']] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(p[0] * k, p[1] * k);
        c.quadraticCurveTo((mid[0] - u[1] * w) * k, (mid[1] + u[0] * w) * k, q[0] * k, q[1] * k);
        c.quadraticCurveTo((mid[0] + u[1] * w) * k, (mid[1] - u[0] * w) * k, p[0] * k, p[1] * k);
        c.fill();
      }
    }
    c.restore();
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    this.sparks(m[0], m[1], 40, 700);
    this.rocks(m[0], m[1], 12, 520, 90);
    this.shake(16);
  }

  /** 그은 대로 갈라져 무너진다 */
  crumble() {
    const b = this.box();
    this.pieces = (this.polys ?? []).map((poly) => {
      const cx = poly.reduce((n, p) => n + p[0], 0) / poly.length;
      const cy = poly.reduce((n, p) => n + p[1], 0) / poly.length;
      return { poly, cx, cy, x: b.x + cx, y: b.y + cy, vx: (cx - b.w / 2) * 1.5, vy: -160 - R() * 160, rot: 0, vr: ((cx - b.w / 2) / b.w) * 3 + (R() - 0.5), wait: 0.05 + (1 - cy / b.h) * 0.12 };
    });
    this.show = false;
    this.shake(24);
    this.rocks(W / 2, b.y + b.h * 0.6, 30, 760, b.w * 0.4);
    this.dust(W / 2, GROUND, 24, b.w * 0.6);
  }

  /** 우주로: 옆으로 맞고 하늘 저편의 별이 된다 */
  async launch(dir: 1 | -1) {
    const b = this.box();
    this.shake(34);
    this.rocks(W / 2 - dir * b.w * 0.4, b.y + b.h / 2, 26, 1000, 40);
    this.sparks(W / 2 - dir * b.w * 0.45, b.y + b.h / 2, 60, 900);
    const tx = dir * W * 0.27;
    const ty = -b.y - b.h / 2 + H * 0.13;
    await this.tween(1250, (k) => {
      const e = 1 - (1 - k) ** 2.4;
      this.x = tx * e + dir * Math.sin(k * Math.PI) * W * 0.10;
      this.y = ty * e;
      this.rot = dir * e * 15;
      this.scale = (1 - e) ** 1.35 + 0.004;
    });
    this.show = false;
    this.bits.push({ kind: 'star', x: W / 2 + tx, y: H * 0.13, vx: 0, vy: 0, r: 90, rot: 0, vr: 1.2, life: 0, max: 0.7, shape: [] });
  }

  /** dt: 돌·불씨의 시간(크게 튀지 않게 묶음), real: 정해진 움직임의 시간(느려도 제때 끝나게) */
  private step(dt: number, real: number) {
    this.clock += dt;
    for (const t of [...this.tweens]) {
      t.t += real * 1000;
      const k = Math.min(1, t.t / t.ms);
      t.fn(k);
      if (k === 1) {
        this.tweens.splice(this.tweens.indexOf(t), 1);
        t.done();
      }
    }
    this.quake *= Math.exp(-dt * 7);
    const q = this.quake > 0.4 ? this.quake : 0;
    this.root.style.transform = q ? `translate(${(R() - 0.5) * q}px, ${(R() - 0.5) * q}px) rotate(${(R() - 0.5) * q * 0.03}deg) scale(${1 + q * 0.0032})` : '';
    if (this.embers && this.bits.length < 260 && R() < dt * 34) this.bits.push({ kind: 'ember', x: R() * W, y: H * (0.4 + R() * 0.7), vx: (R() - 0.5) * 50, vy: -60 - R() * 130, r: 0.8 + R() * 2.2, rot: 0, vr: 0, life: 0, max: 2.5 + R() * 3, shape: [] });
    for (const b of this.bits) {
      b.life += dt;
      if (b.kind === 'rock') b.vy += 2300 * dt;
      if (b.kind === 'ember') b.vx += (R() - 0.5) * 300 * dt;
      if (b.kind === 'dust') { b.vx *= Math.exp(-dt * 2.4); b.r += 60 * dt; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
    }
    this.bits = this.bits.filter((b) => b.life < b.max && b.y < H + 80);
    this.slashes = this.slashes.filter((s) => (s.t += dt) < 0.4);
    this.pieces?.forEach((p) => {
      if ((p.wait -= dt) > 0) return;
      p.vy += 2100 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    });
  }

  private draw() {
    const c = this.c;
    c.clearRect(0, 0, W, H);
    const b = this.box();
    for (const d of this.bits) if (d.kind === 'dust') {
      const a = Math.sin(Math.PI * Math.min(1, d.life / d.max) ** 0.6) * 0.34;
      const g = c.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
      g.addColorStop(0, `rgba(96,62,52,${a})`);
      g.addColorStop(1, 'rgba(60,30,24,0)');
      c.fillStyle = g;
      c.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
    }
    if (this.show && this.stone) {
      c.save();
      if (this.y === 0 && this.scale === 1) {
        // 땅에 닿은 그늘
        const g = c.createRadialGradient(0, 0, 0, 0, 0, b.w * 0.62);
        g.addColorStop(0.55, 'rgba(0,0,0,.75)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.save();
        c.translate(W / 2, GROUND - 4);
        c.scale(1, 0.10);
        c.fillStyle = g;
        c.fillRect(-b.w, -b.w, b.w * 2, b.w * 2);
        c.restore();
      }
      if (this.sink) {
        c.beginPath();
        c.rect(0, 0, W, GROUND - 2);
        c.clip();
      }
      c.translate(b.x + b.w / 2 + this.x, b.y + b.h / 2 + this.y + this.sink * b.h);
      c.rotate(this.rot);
      c.scale(this.scale, this.scale);
      c.drawImage(this.stone, -b.w / 2, -b.h / 2, b.w, b.h);
      if (this.glow) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = 0.45 + 0.18 * Math.sin(this.clock * 3.1) + 0.10 * Math.sin(this.clock * 7.7);
        c.drawImage(this.glow, -b.w / 2, -b.h / 2, b.w, b.h);
      }
      c.restore();
    }
    if (this.pieces && this.stone) for (const p of this.pieces) {
      if (p.y > H + b.h) continue;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.beginPath();
      p.poly.forEach((q, i) => (i ? c.lineTo(q[0] - p.cx, q[1] - p.cy) : c.moveTo(q[0] - p.cx, q[1] - p.cy)));
      c.closePath();
      c.clip();
      c.drawImage(this.stone, -p.cx, -p.cy, b.w, b.h);
      c.strokeStyle = 'rgba(255,120,30,.8)';
      c.lineWidth = 3;
      c.stroke();
      c.restore();
    }
    for (const r of this.bits) {
      if (r.kind === 'rock') {
        c.save();
        c.translate(r.x, r.y);
        c.rotate(r.rot);
        c.beginPath();
        r.shape.forEach((q, i) => (i ? c.lineTo(q[0] * r.r, q[1] * r.r) : c.moveTo(q[0] * r.r, q[1] * r.r)));
        c.closePath();
        const g = c.createLinearGradient(-r.r, -r.r, r.r, r.r);
        g.addColorStop(0, '#5b5960');
        g.addColorStop(0.6, '#1d1a1d');
        g.addColorStop(1, '#6b2a10');
        c.fillStyle = g;
        c.fill();
        c.restore();
      } else if (r.kind === 'ember') {
        const a = Math.sin(Math.PI * (r.life / r.max));
        const v = Math.hypot(r.vx, r.vy) || 1;
        c.strokeStyle = `rgba(255,${120 + 80 * a},50,${a})`;
        c.lineWidth = r.r;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(r.x, r.y);
        c.lineTo(r.x - (r.vx / v) * (r.r * 2 + v * 0.018), r.y - (r.vy / v) * (r.r * 2 + v * 0.018));
        c.stroke();
      } else if (r.kind === 'star') {
        const a = Math.sin(Math.PI * (r.life / r.max));
        c.save();
        c.translate(r.x, r.y);
        c.rotate(r.rot * 0.4);
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r.r * a + 1);
        g.addColorStop(0, '#fff');
        g.addColorStop(0.25, 'rgba(255,190,110,.6)');
        g.addColorStop(1, 'rgba(255,120,30,0)');
        c.fillStyle = g;
        for (let i = 0; i < 4; i++) {
          c.rotate(Math.PI / 2);
          c.beginPath();
          c.moveTo(0, -r.r * 0.07 * a);
          c.lineTo(r.r * 1.6 * a, 0);
          c.lineTo(0, r.r * 0.07 * a);
          c.fill();
        }
        c.beginPath();
        c.arc(0, 0, r.r * 0.5 * a, 0, 7);
        c.fill();
        c.restore();
      }
    }
    for (const s of this.slashes) {
      const k = s.t / 0.4;
      const d = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) || 1;
      const u: Pt = [(s.b[0] - s.a[0]) / d, (s.b[1] - s.a[1]) / d];
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 1 - k;
      for (const o of [-54, -18, 18, 54]) for (const [w, col] of [[26, 'rgba(255,70,10,.35)'], [9, '#ffd9a0']] as const) {
        const w2 = w * (1 - k);
        const p: Pt = [s.a[0] - u[1] * o - u[0] * 90, s.a[1] + u[0] * o - u[1] * 90];
        const q: Pt = [s.b[0] - u[1] * o + u[0] * 90, s.b[1] + u[0] * o + u[1] * 90];
        const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.quadraticCurveTo(m[0] - u[1] * w2, m[1] + u[0] * w2, q[0], q[1]);
        c.quadraticCurveTo(m[0] + u[1] * w2, m[1] - u[0] * w2, p[0], p[1]);
        c.fill();
      }
      c.restore();
    }
  }
}
