/**
 * 털 심기: 몸 모양(path) 위에 털을 한 올씩 결 방향대로 그려 이미지로 굽는다.
 * 몸·팔·귀 모양은 자세가 바뀌어도 그대로라서, 한 번 구워 두고 계속 돌려 쓴다 (매 프레임 다시 그리지 않는다).
 *  1) 외곽선: 가장자리에 털 뭉치를 붙인 실루엣을 먹색으로 한 겹 크게 깐다
 *  2) 바탕색을 칠하고
 *  3) 결의 끝쪽부터 털 뭉치를 심어 위쪽 털이 아래쪽 털을 덮게 한다
 */
export type RGB = [number, number, number];

export interface FurSpec {
  /** 그림 틀 (viewBox 단위) */
  box: [x: number, y: number, w: number, h: number];
  path: string;
  /** 모양 안쪽의 중심 (여기서 가장자리까지 가로막는 게 없어야 한다) */
  center: [number, number];
  /** 자리마다 털 색 (빛은 따로 입힌다) */
  color: (x: number, y: number) => RGB;
  shade: RGB;
  light: RGB;
  /** 크림·흰 털의 그늘 색 (기본은 따뜻한 살구색) */
  paleShade?: RGB;
  /** 털이 눕는 방향 (라디안) */
  flow: (x: number, y: number) => number;
  /** 털 길이 */
  len: (x: number, y: number) => number;
  /** 나중에 그릴수록 위로 온다: 결의 시작점에서 먼 정도 */
  far: (x: number, y: number) => number;
  ink: RGB;
  line: number;
  /** 가장자리 털 뭉치 크기 (자리마다) */
  tuft: (x: number, y: number) => number;
  /** 1 = 기본 촘촘함 */
  density?: number;
  seed?: number;
  /** 이 방향으로 갈수록 투명해져서 몸에 스며든다 (팔 뿌리): y0에서 0, y1에서 1 */
  fade?: [y0: number, y1: number];
}

export const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
export const mix = (a: RGB, b: RGB, k: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k) as RGB;
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const css = (c: RGB, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${a})`;

function rng(seed: number) {
  let s = seed || 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
/** 부드러운 얼룩 (털 뭉침·명암 얼룩용) -1~1 */
function blotch(x: number, y: number, f: number, seed: number) {
  const h = (i: number, j: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7 + seed * 17.3) * 43758.5453;
    return (n - Math.floor(n)) * 2 - 1;
  };
  const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y);
  const u = smooth(0, 1, X - i), v = smooth(0, 1, Y - j);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
}

/** 휘어진 뾰족한 털 한 올(뭉치)을 path에 더한다 */
function blade(p: Path2D, x: number, y: number, a: number, len: number, w: number, curl: number) {
  const nx = -Math.sin(a), ny = Math.cos(a);
  const mx = x + Math.cos(a) * len * 0.55 + nx * curl * len * 0.5;
  const my = y + Math.sin(a) * len * 0.55 + ny * curl * len * 0.5;
  const tx = x + Math.cos(a) * len + nx * curl * len;
  const ty = y + Math.sin(a) * len + ny * curl * len;
  // 몸 모양과 같은 방향(시계)으로 감아야 겹친 자리에 구멍이 안 난다
  p.moveTo(x - (nx * w) / 2, y - (ny * w) / 2);
  p.quadraticCurveTo(mx - nx * w * 0.4, my - ny * w * 0.4, tx, ty);
  p.quadraticCurveTo(mx + nx * w * 0.4, my + ny * w * 0.4, x + (nx * w) / 2, y + (ny * w) / 2);
  p.closePath();
}

/** 뿌리도 끝도 가늘어지는 털 한 올 (뿌리가 뭉툭하면 지푸라기처럼 보인다) */
function hair(p: Path2D, x: number, y: number, a: number, len: number, w: number, curl: number) {
  const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
  const mx = x + ux * len * 0.42 + nx * curl * len * 0.35, my = y + uy * len * 0.42 + ny * curl * len * 0.35;
  const tx = x + ux * len + nx * curl * len, ty = y + uy * len + ny * curl * len;
  p.moveTo(x, y);
  p.quadraticCurveTo(mx - nx * w, my - ny * w, tx, ty);
  p.quadraticCurveTo(mx + nx * w, my + ny * w, x, y);
  p.closePath();
}

const angDiff = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function bakeFur(spec: FurSpec, scale = 5): string {
  const [bx, by, bw, bh] = spec.box;
  const cv = document.createElement('canvas');
  cv.width = Math.round(bw * scale);
  cv.height = Math.round(bh * scale);
  const g = cv.getContext('2d');
  if (!g) return '';
  const body = new Path2D(spec.path);
  const [cx, cy] = spec.center;
  const rnd = rng(spec.seed ?? 7);

  // 중심에서 가장자리까지 거리 (각도별)
  const NA = 360;
  const R = new Float32Array(NA);
  for (let i = 0; i < NA; i++) {
    const a = (i / NA) * Math.PI * 2;
    let lo = 0, hi = 200;
    for (let k = 0; k < 16; k++) {
      const m = (lo + hi) / 2;
      if (g.isPointInPath(body, cx + Math.cos(a) * m, cy + Math.sin(a) * m)) lo = m;
      else hi = m;
    }
    R[i] = lo;
  }
  const edge = (a: number) => {
    const t = (((a / (Math.PI * 2)) % 1) + 1) % 1 * NA;
    const i = Math.floor(t) % NA;
    return R[i] + (R[(i + 1) % NA] - R[i]) * (t - Math.floor(t));
  };
  const at = (a: number, k: number): [number, number] => [cx + Math.cos(a) * edge(a) * k, cy + Math.sin(a) * edge(a) * k];

  g.scale(scale, scale);
  g.translate(-bx, -by);
  g.lineJoin = 'round';

  // 가장자리 털 뭉치
  const sil = new Path2D();
  sil.addPath(body);
  for (let a = 0; a < Math.PI * 2; ) {
    const [x, y] = at(a, 0.955);
    const [x2, y2] = at(a + 0.02, 0.955);
    const normal = Math.atan2(y2 - y, x2 - x) - Math.PI / 2;
    const f = spec.flow(x, y);
    // 바깥을 보되 결 방향으로 눕는다
    const lean = Math.max(-1.15, Math.min(1.15, angDiff(f, normal))) * 0.6;
    const size = spec.tuft(x, y) * (rnd() < 0.35 ? 0.85 + rnd() * 0.4 : 0.35 + rnd() * 0.45);
    if (size > 0.2) blade(sil, x, y, normal + lean, size, size * (0.6 + rnd() * 0.3) + 1.1, (0.12 + rnd() * 0.22) * Math.sign(lean || 1));
    a += ((0.24 + rnd() * 0.3) * Math.max(1.6, spec.tuft(x, y))) / edge(a);
  }

  g.strokeStyle = css(spec.ink);
  g.lineWidth = spec.line * 2;
  g.stroke(sil);
  g.fillStyle = css(mix(spec.color(cx, cy), spec.shade, 0.45));
  g.fill(sil);
  g.save();
  g.clip(sil);

  // 빛: 왼쪽 위에서. 모양을 공처럼 부풀려 생각한다
  const lit = (x: number, y: number) => {
    const a = Math.atan2(y - cy, x - cx);
    const r = Math.min(1, Math.hypot(x - cx, y - cy) / edge(a));
    const nz = Math.sqrt(Math.max(0, 1 - r ** 2.6));
    const nr = Math.sqrt(1 - nz * nz);
    return Math.cos(a) * nr * -0.36 + Math.sin(a) * nr * -0.62 + nz * 0.7;
  };
  const tone = (x: number, y: number): RGB => {
    const l = lit(x, y);
    const base = spec.color(x, y);
    // 크림색 털은 그늘도 따뜻하고 옅게 (회색으로 죽지 않게)
    const pale = smooth(120, 215, base[2]);
    const dark = mix(base, mix(spec.shade, spec.paleShade ?? [226, 160, 112], pale), 0.72 - pale * 0.14);
    const c = mix(dark, base, smooth(-0.25, 0.55, l));
    return mix(c, spec.light, smooth(0.62, 1, l) * 0.34);
  };

  const area = (() => {
    let s = 0;
    for (let i = 0; i < NA; i++) s += R[i] * R[i];
    return (s * Math.PI) / NA;
  })();

  // 밑그림: 색을 먼저 고르게 깐다 (털 사이로 비치는 속살)
  const under = Math.round(area * 0.9);
  for (let i = 0; i < under; i++) {
    const a = rnd() * Math.PI * 2, k = Math.sqrt(rnd());
    const [x, y] = at(a, k);
    g.fillStyle = css(mix(tone(x, y), spec.shade, 0.22), 0.9);
    g.beginPath();
    g.arc(x, y, 1.5, 0, 7);
    g.fill();
  }

  // 털 뭉치 심기: 뭉치마다 뿌리는 넓고 끝은 모인다. 뭉치 밑은 그늘, 볼록한 쪽은 밝게 해서 뽀송하게 뜬다
  const D = spec.density ?? 1;
  const strand = (x: number, y: number, a: number, len: number, w: number, curl: number, c: RGB, j: number, alpha: number) => {
    const p = new Path2D();
    hair(p, x, y, a, len, w, curl);
    g.fillStyle = css([c[0] + j, c[1] + j * 0.95, c[2] + j * 0.8], alpha);
    g.fill(p);
  };
  const locks: { x: number; y: number; o: number }[] = [];
  for (let i = 0, n = Math.round(area * 0.42 * D); i < n; i++) {
    const [x, y] = at(rnd() * Math.PI * 2, Math.sqrt(rnd()));
    locks.push({ x, y, o: spec.far(x, y) + rnd() * 4 });
  }
  locks.sort((p, q) => q.o - p.o);
  for (const { x, y } of locks) {
    // 넓은 물결 + 잔물결: 옆 뭉치끼리 비슷한 쪽으로 눕되 조금씩 갈라진다
    const wave = blotch(x, y, 0.13, 3), fine = blotch(x, y, 0.34, 9);
    const ang = spec.flow(x, y) + wave * 0.5 + fine * 0.34 + (rnd() - 0.5) * 0.22;
    const len = spec.len(x, y) * (0.85 + rnd() * 0.45);
    const w = 1.1 + len * 0.24;
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const curl = fine * 0.22 + (rnd() - 0.5) * 0.14;
    const c = tone(x, y);
    const lift = wave * 7 + fine * 9 + (rnd() - 0.5) * 7;
    strand(x + 0.3, y + 0.5, ang, len * 1.05, w * 0.8, curl, mix(c, spec.shade, 0.6), 0, 0.2 - smooth(120, 215, c[2]) * 0.08);
    strand(x, y, ang, len, w * 0.72, curl, c, lift, 0.42);
    const m = 13;
    for (let i = 0; i < m; i++) {
      const s = (i + rnd()) / m - 0.5;
      const back = rnd() * len * 0.35;
      const rx = x + nx * s * w * 1.3 - Math.cos(ang) * back, ry = y + ny * s * w * 1.3 - Math.sin(ang) * back;
      const up = -(nx * s) * 0.5 - ny * s;
      const j = lift + up * 20 + (rnd() - 0.5) * 24;
      strand(rx, ry, ang - s * 0.34, len * (0.75 + rnd() * 0.4), 0.2 + rnd() * 0.2, curl + (rnd() - 0.5) * 0.1, c, j, 0.7);
    }
  }
  // 겉에 살짝 뜬 밝은 솜털
  for (let i = 0, n = Math.round(area * 0.5 * D); i < n; i++) {
    const [x, y] = at(rnd() * Math.PI * 2, Math.sqrt(rnd()) * 0.97);
    const a = spec.flow(x, y) + blotch(x, y, 0.13, 3) * 0.5 + (rnd() - 0.5) * 0.4;
    strand(x, y, a, spec.len(x, y) * 0.95, 0.2, (rnd() - 0.5) * 0.3, mix(tone(x, y), spec.light, 0.5), 8, 0.34);
  }
  g.restore();

  if (spec.fade) {
    const [y0, y1] = spec.fade;
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = gr;
    g.fillRect(bx, by, bw, bh);
  }
  return cv.toDataURL('image/png');
}
