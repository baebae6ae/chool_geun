/**
 * 돈이 날아다니는 연출. 화면 맨 위의 빈 층에 그림 몇 장을 잠깐 띄웠다가 지운다.
 * 전부 transform·opacity만 움직여서(그래픽 칩이 처리) 오래 켜 둬도 무겁지 않다.
 * '동작 줄이기'를 켰거나 방이 화면 밖이면 아무것도 하지 않는다 — 돈더미는 원래대로 쌓인다.
 */
import { artUrl } from './components/Art';
import box from './assets/paint/box.json';
import { coinSlot, noteSlot, pileHeight, type NoteUnit } from './domain/pile';

/** 동전이 볼에서 나와 바닥에 닿기까지 */
export const COIN_MS = 640;
/** 열 닢이 모여 지폐가 되고, 더미에 얹히기까지 */
export const NOTE_MS = 2250;
const MERGE_AT = 860;
const GATHER = 420;

const boxes = box as unknown as Record<string, [number, number, number, number]>;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 한꺼번에 떠 있을 수 있는 그림 수 */
const MAX = 90;

interface Spot {
  x: number;
  y: number;
  /** 방이 확대된 배율 (탁상시계 화면) */
  k: number;
}

/** 돈더미 가운데 바닥의 화면 좌표. 방이 안 보이면 null */
function pileSpot(layer: HTMLElement): Spot | null {
  if (calm() || document.visibilityState !== 'visible') return null;
  const root = layer.parentElement;
  const at = root?.querySelector<HTMLElement>('.mp-at');
  const room = root?.querySelector<HTMLElement>('.habitat');
  if (!at || !room) return null;
  const r = at.getBoundingClientRect();
  const b = room.getBoundingClientRect();
  if (b.bottom < 120 || b.top > innerHeight - 80) return null;
  return { x: r.left, y: r.top, k: b.width / (room.offsetWidth || 1) };
}

function sprite(layer: HTMLElement, id: string): HTMLImageElement | null {
  if (layer.childElementCount > MAX || typeof layer.animate !== 'function') return null;
  const [, , w, h] = boxes[id];
  const el = document.createElement('img');
  el.src = artUrl(id);
  el.alt = '';
  el.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px`;
  layer.append(el);
  return el;
}

const at = (x: number, y: number, s: number, r = 0) => `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${r.toFixed(0)}deg) scale(${s.toFixed(3)})`;

function play(el: HTMLElement, frames: Keyframe[], o: KeyframeAnimationOptions) {
  const a = el.animate(frames, { fill: 'both', ...o });
  a.onfinish = () => el.remove();
  a.oncancel = () => el.remove();
}

/** 포물선을 잘게 나눈 키프레임. 위로 lift만큼 솟았다가 떨어진다 */
function arc(a: Spot, b: Spot, lift: number, spin: number, n = 14, turn = 0): Keyframe[] {
  const up = Math.max(1, lift);
  const down = Math.max(1, b.y - a.y + up);
  // 올라가는 시간과 떨어지는 시간의 비율을 중력에 맞춘다
  const peak = Math.sqrt(up) / (Math.sqrt(up) + Math.sqrt(down));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const y = t < peak ? a.y - up * (1 - ((peak - t) / peak) ** 2) : a.y - up + down * ((t - peak) / (1 - peak)) ** 2;
    return { transform: at(a.x + (b.x - a.x) * t, y, a.k + (b.k - a.k) * t, turn + spin * (1 - t)), offset: t };
  });
}

/** 떨어진 자리에서 튀는 금빛 알갱이 */
function sparks(layer: HTMLElement, x: number, y: number, n: number, far: number, delay: number) {
  if (typeof layer.animate !== 'function') return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    el.className = i % 3 ? 'mf-dot' : 'mf-star';
    layer.append(el);
    const a = Math.PI * (1.08 + (0.84 * (i + 0.5)) / n) + rnd(-0.12, 0.12);
    const d = far * rnd(0.6, 1);
    play(
      el,
      [
        { transform: at(x, y, 0.3), opacity: 0 },
        { transform: at(x + Math.cos(a) * d * 0.7, y + Math.sin(a) * d * 0.9, 1), opacity: 1, offset: 0.3 },
        { transform: at(x + Math.cos(a) * d, y + Math.sin(a) * d + 8, 0.2), opacity: 0 },
      ],
      { duration: rnd(420, 600), delay, easing: 'ease-out' },
    );
  }
}

/** 볼에서 동전 하나가 튀어나와 돈더미 앞에 떨어진다. n은 지금까지 모인 동전 수 */
export function spitCoin(layer: HTMLElement | null, n: number): boolean {
  const p = layer && pileSpot(layer);
  const cheek = layer?.parentElement?.querySelector<HTMLElement>('.cheek.r')?.getBoundingClientRect();
  if (!layer || !p || !cheek) return false;
  const s = coinSlot((n - 1) % 10);
  const to = { x: p.x + s.x * p.k, y: p.y - s.y * p.k, k: p.k };
  const from = { x: cheek.left + cheek.width / 2, y: cheek.bottom - 6, k: 1.9 };
  const el = sprite(layer, 'coin');
  if (!el) return false;
  play(el, arc(from, to, 9, -540, 16, s.r), { duration: COIN_MS });
  sparks(layer, to.x, to.y, 5, 24 * p.k, COIN_MS - 20);
  return true;
}

/** 열 닢이 공중에 모여 번쩍 — 지폐 한 장이 되어 더미에 내려앉는다 */
export function mergeNote(layer: HTMLElement | null, notes: number, unit: NoteUnit): boolean {
  const p = layer && pileSpot(layer);
  if (!layer || !p) return false;
  const top = pileHeight(notes);
  const mid = { x: p.x, y: p.y - (top + 62) * p.k };
  for (let i = 0; i < 10; i++) {
    const s = coinSlot(i);
    const el = sprite(layer, 'coin');
    if (!el) continue;
    const x = p.x + s.x * p.k;
    const y = p.y - s.y * p.k;
    // 마지막 한 닢은 볼에서 날아오는 중이라 도착한 뒤에 보인다
    const wait = i === 9 ? COIN_MS : 0;
    const rise = MERGE_AT + i * 16 - wait;
    const end = rise + GATHER;
    play(
      el,
      [
        { transform: at(x, y, p.k, s.r), opacity: 1 },
        { transform: at(x, y, p.k, s.r), opacity: 1, offset: (rise - 90) / end, easing: 'ease-out' },
        { transform: at(x, y + 3, p.k * 0.9, s.r), opacity: 1, offset: rise / end, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
        { transform: at(mid.x, mid.y, p.k * 0.7, s.r + 300), opacity: 1 },
      ],
      { duration: end, delay: wait, fill: wait ? 'forwards' : 'both' },
    );
    if (wait) el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: wait });
  }
  const born = MERGE_AT + GATHER + 90;
  const i = notes - 1;
  const s = noteSlot(i);
  const id = `note${unit}-${(i * 7 + (i >> 2)) % 6}`;
  const el = sprite(layer, id);
  const to = { x: p.x + s.x * p.k, y: p.y - s.y * p.k };
  const ms = NOTE_MS - born;
  if (el) {
    play(
      el,
      [
        { transform: at(mid.x, mid.y, p.k * 0.3, -16), opacity: 1, easing: 'cubic-bezier(0.2, 1.4, 0.4, 1)' },
        { transform: at(mid.x, mid.y, p.k * 2.3, 5), opacity: 1, offset: 0.3, easing: 'ease-in-out' },
        { transform: at(mid.x, mid.y - 4 * p.k, p.k * 2.2, -3), opacity: 1, offset: 0.58, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
        { transform: at(to.x, to.y, p.k, s.r), opacity: 1 },
      ],
      { duration: ms, delay: born, fill: 'forwards' },
    );
    el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: born });
  }
  const ring = document.createElement('i');
  ring.className = 'mf-ring';
  layer.append(ring);
  play(ring, [{ transform: at(mid.x, mid.y, 0.2), opacity: 0 }, { transform: at(mid.x, mid.y, 0.7 * p.k), opacity: 1, offset: 0.25 }, { transform: at(mid.x, mid.y, 1.5 * p.k), opacity: 0 }], { duration: 520, delay: born - 60, easing: 'ease-out' });
  sparks(layer, mid.x, mid.y, 9, 46 * p.k, born);
  return true;
}

/** 돈더미를 툭: 지폐 몇 장이 파라락 떠올랐다가 도로 내려앉는다 */
export function tossPile(layer: HTMLElement | null, notes: number, unit: NoteUnit, big = false) {
  const p = layer && pileSpot(layer);
  if (!layer || !p) return;
  const top = pileHeight(notes);
  const n = Math.min(big ? 42 : 11, Math.max(big ? 14 : 2, notes));
  for (let i = 0; i < n; i++) {
    const el = sprite(layer, big && i % 4 === 3 ? 'coin' : `note${unit}-${i % 6}`);
    if (!el) break;
    const k = ((i + 0.5) / n) * 2 - 1;
    const from = { x: p.x + k * 46 * p.k, y: p.y - top * 0.7 * p.k, k: p.k };
    const size = big ? p.k * rnd(1.1, 2) : p.k;
    const reach = big ? innerWidth * 0.62 : 70 * p.k;
    const to = { x: p.x + (k * rnd(0.6, 1.15) + (big ? (innerWidth / 2 - p.x) / innerWidth : 0)) * reach, y: big ? innerHeight + 60 : p.y - rnd(0, top * 0.5) * p.k, k: size };
    const lift = big ? rnd(0.55, 1) * (from.y - 20) : rnd(34, 88) * p.k;
    const frames = arc(from, to, lift, rnd(-420, 420), 20, rnd(-20, 20));
    frames[0].opacity = 1;
    frames[frames.length - 1].opacity = big ? 1 : 0.9;
    play(el, frames, { duration: big ? rnd(1700, 2700) : rnd(620, 860), delay: big ? (i % 14) * 34 + Math.floor(i / 14) * 420 : i * 14 });
  }
}
