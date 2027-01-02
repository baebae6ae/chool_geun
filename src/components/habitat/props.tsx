/** 서식지 소품. 각각 bottom-center 기준으로 absolute 배치된다. */
import type { SeasonId } from '../../domain/seasons';
import type { CSSProperties } from 'react';
import { spotsFor } from './brain';
import type { Customization } from '../../domain/types';
import { Art } from '../Art';
import { ItemIcon } from '../ItemIcon';
import { hasItemIcon } from '../itemIcons';

const place = (x: number, w: number, bottom = 14, z = 1): CSSProperties => ({
  position: 'absolute',
  left: 0,
  bottom,
  width: w,
  transform: `translateX(${x - w / 2}px)`,
  zIndex: z,
  pointerEvents: 'none',
});
/** 벽에 거는 물건은 위쪽 기준 */
const hang = (x: number, w: number, top: number): CSSProperties => ({
  position: 'absolute',
  left: 0,
  top,
  width: w,
  transform: `translateX(${x - w / 2}px)`,
  zIndex: 0,
  pointerEvents: 'none',
});

/* ---------- 쳇바퀴 ---------- */
export function Wheel({ x, layer, spinning, dir, gold = false }: { x: number; layer: 'back' | 'front'; spinning: boolean; dir: 1 | -1; gold?: boolean }) {
  const cls = `wheel-rot ${spinning ? 'spin' : ''} ${dir < 0 ? 'ccw' : ''}`;
  const g = gold ? '-gold' : '';
  return (
    <svg viewBox="0 0 100 108" style={{ ...place(x, 100, 14, layer === 'back' ? 1 : 7), overflow: 'visible' }} aria-hidden>
      {layer === 'back' ? (
        <>
          <Art id={`wheel-stand${g}`} />
          <g className={cls}><Art id={`wheel-spokes${g}`} /></g>
          <Art id={`wheel-hub${g}`} />
        </>
      ) : (
        <>
          <Art id={`wheel-ring${g}`} />
          <g className={cls}><Art id={`wheel-knobs${g}`} /></g>
        </>
      )}
    </svg>
  );
}

/* ---------- 책상 (의자 = 뒤, 책상·노트북 = 앞) ---------- */
export function DeskBack({ x, throne = false }: { x: number; throne?: boolean }) {
  return (
    <svg viewBox="0 0 90 100" style={{ ...place(x, 90, 14, 2), overflow: 'visible' }} aria-hidden>
      <Art id={throne ? 'throne' : 'chair'} />
    </svg>
  );
}

/** 책상 소품. 불빛이 있는 것은 불 켜진 그림이 따로 깜빡인다 */
function Deco({ id }: { id: string }) {
  return (
    <>
      <Art id={`deco-${id}`} />
      <Art id={`deco-${id}-glow`} className="prop-glow" />
      <Art id={`deco-${id}-blink`} className="prop-blink" />
      <Art id={`deco-${id}-blinkb`} className="prop-blink b" />
    </>
  );
}

export function DeskFront({ x, custom, mugTaken = false }: { x: number; custom: Customization; mugTaken?: boolean }) {
  return (
    <svg viewBox="0 0 96 100" style={{ ...place(x, 96, 14, 6), overflow: 'visible' }} aria-hidden>
      <Art id="table" />
      {custom.deco !== 'none' && <Deco id={custom.deco} />}
      {custom.laptop && <Art id="laptop" />}
      {custom.mug && !mugTaken && (
        <>
          <g className="prop-steam" stroke="#fff" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".8">
            <path d="M74.5 37 q-2.4 -3 -.4 -6 q1.4 -2.4 0 -4.6" />
            <path d="M79 37 q-2.4 -3 -.4 -6 q1.4 -2.4 0 -4.6" />
          </g>
          <Art id="mug" />
        </>
      )}
    </svg>
  );
}

/* ---------- 해바라기씨 그릇 ---------- */
export function Bowl({ x, gold = false }: { x: number; gold?: boolean }) {
  return (
    <svg viewBox="0 0 46 22" style={{ ...place(x, 46, 12, 2), overflow: 'visible' }} aria-hidden>
      <Art id={gold ? 'bowl-gold' : 'bowl'} />
    </svg>
  );
}

/* ---------- 솜 이불 둥지 ---------- */
/** low: 돈더미에 파묻혀서 햄스터보다 뒤로 간다 */
export function Nest({ x, layer, royal = false, low = false }: { x: number; layer: 'back' | 'front'; royal?: boolean; low?: boolean }) {
  return (
    <svg viewBox="0 0 90 38" style={{ ...place(x, 90, 8, layer === 'back' || low ? 1 : 4), overflow: 'visible' }} aria-hidden>
      <Art id={`nest-${layer}${royal ? '-royal' : ''}`} />
    </svg>
  );
}

/* ---------- 바닥: 톱밥·잔디. 배경(data-bg)에 따라 habitat.css가 그림을 고른다 ---------- */
export const Floor = () => <div className="habitat-floor" aria-hidden />;

/* ---------- 벽: 시간 따라 바뀌는 창밖 + 진짜 시계 ---------- */
type Sky = 'night' | 'dawn' | 'day' | 'late' | 'sunset';
export function skyAt(h: number): Sky {
  if (h < 5 || h >= 20) return 'night';
  if (h < 7) return 'dawn';
  if (h < 16) return 'day';
  return h < 18 ? 'late' : 'sunset';
}
const hourOf = (now: number) => {
  const d = new Date(now);
  return d.getHours() + d.getMinutes() / 60;
};

export function Window({ x, now }: { x: number; now: number }) {
  const h = hourOf(now);
  const sky = skyAt(h);
  const night = sky === 'night';
  // 해/달이 시간에 따라 창 안을 가로지른다
  const dayT = Math.min(1, Math.max(0, (h - 6) / 13));
  const nightT = h >= 20 ? (h - 20) / 9 : (h + 4) / 9;
  const t = night ? nightT : dayT;
  const bx = 12 + 68 * t;
  const by = 44 - 30 * Math.sin(Math.PI * t);
  return (
    <svg viewBox="0 0 96 70" style={{ ...hang(x, 96, 24), overflow: 'visible' }} aria-hidden>
      <defs>
        <clipPath id="win">
          <rect x="5" y="5" width="86" height="58" rx="2" />
        </clipPath>
      </defs>
      <g clipPath="url(#win)">
        <Art id={`sky-${sky}`} />
        {night ? (
          <>
            {[[18, 16], [34, 28], [58, 14], [74, 30], [46, 40], [80, 12]].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={i % 2 ? 0.7 : 1} fill="#fff" className="win-star" style={{ animationDelay: `${i * 0.7}s` }} />
            ))}
            <Art id="moon" x={bx} y={by} />
          </>
        ) : (
          <>
            <Art id={`sun-${sky}`} x={bx} y={by} />
            <g className="win-cloud"><Art id="cloud1" x={31} y={23} /></g>
            <g className="win-cloud slow"><g transform="translate(70 40) scale(.8)" opacity=".9"><Art id="cloud1" /></g></g>
          </>
        )}
        <Art id={`hills-${sky}`} />
      </g>
      <Art id="window" />
    </svg>
  );
}

export function WallClock({ x, now }: { x: number; now: number }) {
  const d = new Date(now);
  const m = d.getMinutes() + d.getSeconds() / 60;
  const hr = (d.getHours() % 12) + m / 60;
  const hand = (deg: number, len: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `M${20 - 1.8 * Math.cos(a)} ${20 - 1.8 * Math.sin(a)} L${20 + len * Math.cos(a)} ${20 + len * Math.sin(a)}`;
  };
  const hands = [
    <path key="h" d={hand(hr * 30, 8.4)} strokeWidth="2.5" />,
    <path key="m" d={hand(m * 6, 12.4)} strokeWidth="1.7" />,
  ];
  return (
    <svg viewBox="0 0 40 40" style={{ ...hang(x, 36, 20), overflow: 'visible' }} aria-hidden>
      <Art id="clock" />
      <g strokeLinecap="round" fill="none">
        <g stroke="#5a2f20" opacity=".28" transform="translate(.7 1.2)">{hands}</g>
        <g stroke="#4b342a">{hands}</g>
        <g stroke="#9a7a68" opacity=".7" transform="translate(-.25 -.35) scale(.998)" style={{ strokeWidth: 0.5 }}><path d={hand(hr * 30, 7.8)} strokeWidth=".6" /><path d={hand(m * 6, 11.8)} strokeWidth=".4" /></g>
      </g>
      <circle cx="20" cy="20" r="2.1" fill="#d8783a" />
      <circle cx="19.5" cy="19.4" r=".9" fill="#ffc48f" />
    </svg>
  );
}

/* ---------- 오늘 완성한 작업물: 그날 하루만 쳇바퀴 위 작은 벽 선반에 올라간다 (지난 것은 사무실 탭에서) ---------- */
export interface Trophy {
  emoji: string;
  name: string;
  pos: { size: number };
}

export function TodayItem({ item, x }: { item: Trophy; x: number }) {
  return (
    <div className="today-item" style={{ left: x }} title={`오늘 완성: ${item.name}`} aria-label={`오늘 완성한 작업물 ${item.name}`}>
      <span className={hasItemIcon(item.name) ? 'drawn' : undefined}>
        <ItemIcon item={item} />
      </span>
      <svg className="today-shelf" viewBox="-27 -3 58 18" aria-hidden><Art id="shelf-today" /></svg>
      <small>오늘 완성!</small>
    </div>
  );
}

/* ---------- 계절 이벤트 방 장식 (벽 위쪽 줄 장식) ---------- */
type Pt = [number, number];

/** 천장에 늘어뜨린 줄 (두 번 처지는 곡선) 위의 점들. 그림 cord.webp와 같은 곡선이다 */
function wirePoints(W: number, n: number): Pt[] {
  const half = Math.ceil(n / 2);
  return Array.from({ length: n }, (_, i) => (i < half ? [((i + 0.5) / half) * (W / 2), 0] : [W / 2 + ((i - half + 0.5) / (n - half)) * (W / 2), 0]));
}
const wireY = (x: number, W: number): number => {
  const k = (x / W) * 2;
  const [a, b, t] = k <= 1 ? [4, 8, k] : [8, 4, k - 1];
  return (1 - t) * (1 - t) * a + 2 * (1 - t) * t * 34 + t * t * b;
};

/** 줄에 매단 것이 시계·액자·창문 왼쪽 액자에 가려지지 않게 옆으로 비킨다 */
function dodge(x: number, W: number): number {
  const s = spotsFor(W);
  for (const [at, r] of [[s.desk, 25], [s.window - 72, 14]]) if (Math.abs(x - at) < r) return at + (x < at ? -r : r);
  return x;
}

const hungPoints = (W: number): Pt[] => wirePoints(W, Math.max(6, Math.round(W / 46))).map(([x]) => { const k = dodge(x, W); return [k, wireY(k, W)]; });
/** 밤에 빛나는 계절 장식(전구·호박등·등롱)의 자리 */
export const seasonLights = (id: SeasonId, W: number): Pt[] =>
  id === 'newyear' ? [] : hungPoints(W).filter(([x], i) => id === 'christmas' || (i % 2 === 0 && Math.abs(x - spotsFor(W).window) >= 52)).map(([x, y]) => [x, y + (id === 'christmas' ? 6 : 11)]);

const CORD: Record<SeasonId, string> = { halloween: 'cord', newyear: 'cord', seollal: 'cord', christmas: 'cord-xmas' };
export function SeasonDecor({ id, W }: { id: SeasonId; W: number }) {
  const pts = hungPoints(W);
  const side = spotsFor(W).window - 104;
  // 큰 장식은 창문 뒤에 반쯤 가리느니 뺀다
  const hid = (x: number) => (id === 'halloween' || id === 'seollal') && Math.abs(x - spotsFor(W).window) < 52;
  const style: CSSProperties = { position: 'absolute', left: 0, top: 0, width: W, height: 90, zIndex: 0, pointerEvents: 'none', overflow: 'visible' };
  return (
    <svg viewBox={`0 0 ${W} 90`} style={style} aria-hidden>
      {id === 'halloween' && <Art id="web" />}
      <Art id={CORD[id]} sx={W / 362} />
      {pts.map(([x, y], i) =>
        hid(x) ? null : id === 'halloween' ? (
          i % 2 === 0 ? (
            <g key={i}><Art id="pumpkin" x={x} y={y + 9} /><Art id="pumpkin-lit" className="prop-glow" x={x} y={y + 9} /></g>
          ) : (
            <g key={i} className="bat"><Art id="bat" x={x} y={y + 9} /></g>
          )
        ) : id === 'newyear' ? (
          <Art key={i} id={`flag${i % 5}`} x={x} y={y} />
        ) : id === 'seollal' ? (
          i % 2 === 0 ? (
            <g key={i}><Art id="lantern" x={x} y={y} /><Art id="lantern-lit" className="prop-glow" x={x} y={y} /></g>
          ) : (
            <Art key={i} id="saekdong" x={x - 2.8} y={y} />
          )
        ) : (
          <g key={i} className={`bulb-lit${i % 2 ? ' b' : ''}`}><Art id={`bulb${i % 5}`} x={x} y={y} /></g>
        ),
      )}
      {id === 'newyear' && <Art id="sunrise" x={side} y={50} />}
      {id === 'christmas' && <Art id="wreath" x={side} y={48} />}
    </svg>
  );
}
