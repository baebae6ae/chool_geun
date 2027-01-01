/** 월급날 다이어리 그리기 도구: 시간 계산, 햄스터, 동전, 잔액 줄. 색연필 그림(pay-*)은 scripts/paint/pencil.py */
import { memo } from 'react';
import { Art } from '../Art';
import { HamsterSprite } from '../hamster/HamsterSprite';
import type { FrontAction } from '../hamster/HamsterSprite';
import type { Customization } from '../../domain/types';

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eo = (x: number) => 1 - Math.pow(1 - x, 3);
export const ei = (x: number) => x * x * x;
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const back = (x: number) => (x <= 0 ? 0 : 1 + 3.2 * Math.pow(x - 1, 3) + 2.2 * Math.pow(x - 1, 2));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const won = (n: number) => Math.max(0, Math.floor(n)).toLocaleString('ko-KR');
/** 글씨가 왼쪽부터 써지는 효과 */
export const write = (p: number): React.CSSProperties => ({ clipPath: `inset(-30px ${100 - p * 100}% -30px -30px)` });
/** 선이 그려지는 효과 (pathLength=1) */
export const drawn = (p: number): React.CSSProperties => ({ strokeDasharray: '1 1', strokeDashoffset: 1 - p });
export const INK = '#3a3a6a';

/** 햄스터 그림은 무거우니 동작이 바뀔 때만 다시 그린다 (위치·크기는 바깥 div가 움직인다) */
const Sprite = memo(function Sprite({ custom, action }: { custom: Customization; action: FrontAction }) {
  return <HamsterSprite custom={custom} pose={{ pose: 'front', action }} />;
});

export function Ham({ custom, action, x, y, sx = 1, sy = 1, rot = 0, opacity = 1 }: { custom: Customization; action: FrontAction; x: number; y: number; sx?: number; sy?: number; rot?: number; opacity?: number }) {
  return (
    <div className="pc-ham" style={{ left: x - 180, top: y - 340, opacity, transform: `rotate(${rot}deg) scale(${sx},${sy})` }}>
      <Sprite custom={custom} action={action} />
    </div>
  );
}

/** 공책 한 장 크기의 그림판 */
export const Layer = ({ children }: { children: React.ReactNode }) => (
  <svg className="pc-layer" width="720" height="1280">{children}</svg>
);

/** 바닥 그림자: 연필로 슥슥 */
export const ShadowMark = ({ x, y, sx = 1, sy = sx, o = 1 }: { x: number; y: number; sx?: number; sy?: number; o?: number }) => (
  <g transform={`translate(${x} ${y + 2}) scale(${Math.max(0.01, sx)} ${Math.max(0.01, sy)})`} opacity={o}><Art id="pay-shadow" /></g>
);
export const Shadow = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <Layer><ShadowMark x={x} y={y} sx={s} /></Layer>;

/** ry: 빙글 도는 동전이 얼마나 누웠는지 (18이 다 보이는 쪽), fill: 색이 얼마나 칠해졌는지 */
export type Coin = { x: number; y: number; ry: number; fill: number };

export function Coins({ list }: { list: Coin[] }) {
  if (!list.length) return null;
  return (
    <Layer>
      {list.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y - 3}) scale(1 ${Math.max(0.16, c.ry / 18)})`}>
          {c.fill < 1 && <Art id="pay-coin-line" />}
          <g opacity={c.fill}><Art id="pay-coin" /></g>
        </g>
      ))}
    </Layer>
  );
}

/** 동전 하나가 a에서 b로 포물선을 그리며 날아간다 (k: 0~1) */
export function flyCoin(a: [number, number], b: [number, number], k: number, h = 200, spin = 14): Coin {
  const e = eo(k);
  return { x: lerp(a[0], b[0], e), y: lerp(a[1], b[1], e) - Math.sin(k * Math.PI) * h, ry: 18 * Math.abs(Math.cos(k * spin)), fill: 1 };
}

/** 쾅! 하고 퍼지는 볼펜 선. r: 시작 반지름, far: 퍼지는 거리, flat: 납작한 정도 */
export function Burst({ x, y, p, r = 140, n = 10, far = 50, flat = 0.55 }: { x: number; y: number; p: number; r?: number; n?: number; far?: number; flat?: number }) {
  if (p <= 0 || p >= 1) return null;
  const r1 = r + far * eo(p);
  return (
    <Layer>
      <g opacity={1 - p * p}>
        {[...Array(n)].map((_, i) => {
          const a = (i / n) * Math.PI * 2, px = Math.cos(a) * r1, py = Math.sin(a) * r1 * flat;
          return <g key={i} transform={`translate(${x + px} ${y + py}) rotate(${(Math.atan2(Math.sin(a) * flat, Math.cos(a)) * 180) / Math.PI}) scale(${1.1 - p * 0.9} ${1 - p * 0.35})`}><Art id="pay-burst" /></g>;
        })}
      </g>
    </Layer>
  );
}

/** 맨 윗줄: 날짜와 날씨(돈주머니) */
export const DateLine = ({ date, p = 1 }: { date: string; p?: number }) => (
  <div className="pc-hand" style={{ left: 100, top: 40, fontSize: 44, ...(p < 1 ? write(p) : null) }}>
    {date} 날씨:
    <svg width="60" height="66" viewBox="-30 -34 60 66" style={{ position: 'absolute', left: '100%', top: -12, marginLeft: 8, overflow: 'visible' }}><Art id="pay-bag" /></svg>
  </div>
);

/** 2쪽 머리: 날짜 + 그 편의 첫 줄 */
export function Heading({ u, date, text, size = 54 }: { u: number; date: string; text: string; size?: number }) {
  return (
    <>
      <DateLine date={date} />
      <div className="pc-hand" style={{ left: 110, top: 140, fontSize: size, ...write(seg(u, 0, 0.6)) }}>{text}</div>
    </>
  );
}

/** 빨간 색연필로 두 번 겹쳐 친 동그라미 */
export const RedCircle = ({ p }: { p: number }) =>
  p <= 0 ? null : (
    <Layer>
      <g fill="none" stroke="#e0533d" strokeLinecap="round">
        <path pathLength={1} style={drawn(p)} strokeWidth="6" opacity=".9" d="M210 1100 C 160 1040, 330 1030, 450 1050 C 540 1065, 520 1150, 400 1158 C 290 1166, 190 1150, 205 1095" />
        <path pathLength={1} style={drawn(clamp(p * 1.25 - 0.25))} strokeWidth="4" opacity=".55" d="M222 1092 C 190 1046, 340 1038, 446 1044 C 552 1054, 540 1144, 404 1164 C 286 1176, 178 1150, 198 1086" />
      </g>
    </Layer>
  );

/** 맨 아래 잔액 줄. spent(0~1)만큼 줄어들다가 reveal 시각에 남은 돈이 빨갛게 커지고 동그라미가 쳐진다 */
export function Balance({ u, total, leftover, spent, reveal }: { u: number; total: number; leftover: number; spent: number; reveal: number }) {
  const final = u > reveal;
  const bal = total - (total - leftover) * clamp(spent);
  const circle = seg(u, reveal + 0.05, reveal + 0.55);
  return (
    <>
      <div className="pc-hand" style={{ left: 90, top: 1060, fontSize: 48, ...write(seg(u, 0.35, 0.8)) }}>
        <span className="pc-bal">잔액:</span>
        <span style={{ color: final ? '#e0533d' : INK, fontSize: final ? 64 : 48, display: 'inline-block', transform: final ? `scale(${1 + 0.35 * (1 - eo(seg(u, reveal, reveal + 0.35)))})` : undefined, transformOrigin: '0 70%' }}>
          {won(final ? leftover : Math.max(bal, leftover))}원
        </span>
      </div>
      <RedCircle p={circle} />
    </>
  );
}

/** 마지막 한 줄 낙서 */
export function Note({ u, at, x, y, text, size = 38, rot = -6 }: { u: number; at: number; x: number; y: number; text: string; size?: number; rot?: number }) {
  if (u < at) return null;
  return <div className="pc-hand" style={{ left: x, top: y, fontSize: size, transform: `rotate(${rot}deg)`, ...write(seg(u, at, at + 0.7)) }}>{text}</div>;
}
