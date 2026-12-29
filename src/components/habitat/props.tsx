/** 서식지 소품. 각각 bottom-center 기준으로 absolute 배치된다. */
import type { SeasonId } from '../../domain/seasons';
import type { CSSProperties } from 'react';
import { sampleShape, tuftPath, rand01 } from '../hamster/geometry';
import type { Customization } from '../../domain/types';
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
const RUNGS = Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2);

export function Wheel({ x, layer, spinning, dir, gold = false }: { x: number; layer: 'back' | 'front'; spinning: boolean; dir: 1 | -1; gold?: boolean }) {
  const cls = `wheel-rot ${spinning ? 'spin' : ''} ${dir < 0 ? 'ccw' : ''}`;
  return (
    <svg viewBox="0 0 100 108" style={place(x, 100, 14, layer === 'back' ? 1 : 7)} aria-hidden>
      {layer === 'back' ? (
        <g>
          <path d="M50 52 L26 106 M50 52 L74 106" stroke={gold ? '#d4a23a' : '#d9ae82'} strokeWidth="5" strokeLinecap="round" />
          <rect x="18" y="102" width="64" height="6" rx="3" fill={gold ? '#b8862a' : '#c99d70'} />
          <circle cx="50" cy="52" r="45" fill={gold ? '#fff2c4' : '#fff5e6'} opacity=".75" />
          <g className={cls}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path
                key={i}
                d={`M50 52 L${50 + 42 * Math.cos((i * Math.PI) / 3)} ${52 + 42 * Math.sin((i * Math.PI) / 3)}`}
                stroke={gold ? '#f2c14e' : '#ecd2b0'}
                strokeWidth="2"
              />
            ))}
          </g>
          <circle cx="50" cy="52" r="4.5" fill={gold ? '#e0533d' : '#d9ae82'} />
        </g>
      ) : (
        <g>
          <circle cx="50" cy="52" r="45" fill="none" stroke={gold ? '#f2c14e' : '#efc99a'} strokeWidth={gold ? 5 : 4} />
          <g className={cls}>
            {RUNGS.map((a, i) => (
              <circle key={i} cx={50 + 45 * Math.cos(a)} cy={52 + 45 * Math.sin(a)} r="2.2" fill={gold ? (i % 3 ? '#b8862a' : '#4fc3f7') : '#d3a26f'} />
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}

/* ---------- 책상 (의자 = 뒤, 책상·노트북 = 앞) ---------- */
export function DeskBack({ x, throne = false }: { x: number; throne?: boolean }) {
  return (
    <svg className="pencil" viewBox="0 0 90 100" style={{ ...place(x, 90, 14, 2), overflow: 'visible' }} aria-hidden>
      {throne ? (
        // 궁전: 왕좌
        <g>
          <path d="M22 60 V8 q23 -16 46 0 V60Z" fill="#b8333b" stroke="#b8862a" strokeWidth="3" />
          <path d="M28 56 V12 q17 -11 34 0 V56" fill="none" stroke="#f2c14e" strokeWidth="1.6" />
          <path d="M33 -8 L33 -18 L39 -12 L45 -22 L51 -12 L57 -18 L57 -8Z" fill="#f2c14e" stroke="#b8862a" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="45" cy="-22" r="2.4" fill="#e0533d" />
          {[[36, 24], [45, 20], [54, 24], [36, 40], [45, 36], [54, 40]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="1.6" fill="#f2c14e" />)}
        </g>
      ) : (
        <>
          <rect x="27" y="22" width="36" height="34" rx="9" fill="#b4d3ee" />
          <rect x="31" y="26" width="28" height="26" rx="7" fill="#d3e6f6" />
        </>
      )}
    </svg>
  );
}

export function DeskFront({ x, custom, mugTaken = false }: { x: number; custom: Customization; mugTaken?: boolean }) {
  return (
    <svg className="pencil" viewBox="0 0 96 100" style={place(x, 96, 14, 6)} aria-hidden>
      {/* 다리 */}
      <rect x="8" y="58" width="6" height="42" rx="2" fill="#d79d70" />
      <rect x="82" y="58" width="6" height="42" rx="2" fill="#d79d70" />
      <rect x="10" y="80" width="76" height="4" rx="2" fill="#e5b48a" opacity=".6" />
      {/* 상판 */}
      <rect x="2" y="52" width="92" height="8" rx="3" fill="#f0c08f" />
      <rect x="2" y="58" width="92" height="3" fill="#d9a070" />
      {/* 노트북 뒷면 */}
      {custom.laptop && (
        <g>
          <rect x="26" y="35" width="44" height="18" rx="3.5" fill="#e4e8f0" stroke="#aeb5bf" strokeWidth="1.2" />
          <g transform="translate(48 44) rotate(-14)">
            <path d="M0 -5 Q4 -1 0 5 Q-4 -1 0 -5Z" fill="#aeb5bf" />
          </g>
        </g>
      )}
      {/* 머그 */}
      {custom.mug && !mugTaken && (
        <g>
          <path d="M81 42 q5 0 5 4 q0 4 -5 4" stroke="#5b8fc4" strokeWidth="1.8" fill="none" />
          <path d="M71 40 h11 l-1 11 q-.2 1.6 -1.8 1.6 h-5.4 q-1.6 0 -1.8 -1.6z" fill="#8fc3e8" stroke="#5b8fc4" strokeWidth="1" />
          <g className="prop-steam" stroke="#c9c1b8" strokeWidth="1.3" fill="none" strokeLinecap="round">
            <path d="M74 36 q-2 -4 0 -8" />
            <path d="M79 36 q-2 -4 0 -8" />
          </g>
        </g>
      )}
      <Deco id={custom.deco} />
    </svg>
  );
}

function Deco({ id }: { id: Customization['deco'] }) {
  switch (id) {
    case 'plant':
      return (
        <g>
          <path d="M14 36 C6 30 6 20 12 16 C16 22 16 30 14 36Z" fill="#7fb77e" />
          <path d="M14 36 C22 28 26 20 22 14 C16 18 13 28 14 36Z" fill="#95c994" />
          <path d="M7 36 h14 l-2 16 h-10z" fill="#e8894a" />
          <rect x="6" y="35" width="16" height="4" rx="2" fill="#d9712f" />
        </g>
      );
    case 'doll':
      return (
        <g>
          <circle cx="9" cy="30" r="3.2" fill="#c98a55" />
          <circle cx="19" cy="30" r="3.2" fill="#c98a55" />
          <circle cx="14" cy="37" r="8" fill="#d9a06f" />
          <ellipse cx="14" cy="50" rx="8" ry="5" fill="#d9a06f" />
          <circle cx="11" cy="36" r="1.2" fill="#3a2a20" />
          <circle cx="17" cy="36" r="1.2" fill="#3a2a20" />
          <ellipse cx="14" cy="39.5" rx="2.6" ry="2" fill="#f1d3b3" />
        </g>
      );
    case 'cactus':
      return (
        <g>
          <rect x="10" y="22" width="9" height="24" rx="4.5" fill="#6fae73" />
          <rect x="4" y="30" width="7" height="5" rx="2.5" fill="#6fae73" />
          <rect x="4" y="26" width="5" height="9" rx="2.5" fill="#6fae73" />
          <path d="M7 44 h15 l-2 8 h-11z" fill="#ecd2b0" />
        </g>
      );
    case 'cake':
      return (
        <g>
          <ellipse cx="14" cy="50" rx="12" ry="3" fill="#fff" />
          <rect x="5" y="37" width="18" height="13" rx="3.5" fill="#ffd9e0" />
          <path d="M5 41 q2.2 3 4.5 0 q2.2 3 4.5 0 q2.2 3 4.5 0 q2.2 3 4.5 0 V37 H5z" fill="#fffaf0" />
          <circle cx="14" cy="34.5" r="2.6" fill="#e8504b" />
        </g>
      );
    case 'sunflower':
      return (
        <g>
          <rect x="13" y="22" width="2" height="26" rx="1" fill="#6fae73" />
          <path d="M14 36 C8 34 6 28 8 25 C12 27 14 31 14 36Z" fill="#95c994" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx="14" cy="13" rx="2.6" ry="5" fill="#ffd54a" transform={`rotate(${a} 14 19)`} />
          ))}
          <circle cx="14" cy="19" r="4.4" fill="#8a5a36" />
          <path d="M7 44 h14 l-2 8 h-10z" fill="#e8a074" />
        </g>
      );
    case 'jackolantern':
      return (
        <g>
          <circle className="prop-glow" cx="14" cy="38" r="15" fill="#ffb347" opacity=".35" />
          <path d="M13 26 q-1 -5 4 -7 l1.6 3 q-2.4 1 -1.6 4z" fill="#6aa84f" stroke="#4d7f3a" strokeWidth=".8" />
          <ellipse cx="14" cy="38" rx="12" ry="11" fill="#ff9a3c" stroke="#d9711f" strokeWidth="1" />
          <path d="M9 28 Q6 38 9 48 M19 28 Q22 38 19 48" fill="none" stroke="#e07a1c" strokeWidth="1" />
          <path className="prop-glow" d="M7.6 35 l3.4 -4.4 l3.4 4.4z M14.4 35 l3.4 -4.4 l3.4 4.4z" fill="#ffe36b" />
          <path className="prop-glow" d="M8 41.4 q6 6 12 0 l-1.4 4.2 l-2.6 -2 l-2 3 l-2 -3 l-2.6 2z" fill="#ffe36b" />
        </g>
      );
    case 'tteokguk':
      // 새해 떡국
      return (
        <g>
          <path d="M9 24 q-2 -4 1 -7 M14 23 q-2 -4 1 -7 M19 24 q-2 -4 1 -7" fill="none" stroke="#c9c2b8" strokeWidth="1" strokeLinecap="round" />
          <path d="M2 34 h24 a12 11 0 0 1 -24 0z" fill="#fffdf7" stroke="#8a5a36" strokeWidth="1" />
          <ellipse cx="14" cy="34" rx="12" ry="3" fill="#fff4dc" stroke="#8a5a36" strokeWidth=".8" />
          <ellipse cx="9" cy="33.6" rx="2.6" ry="1.4" fill="#ffffff" stroke="#c9c2b8" strokeWidth=".6" />
          <ellipse cx="15" cy="34.6" rx="2.6" ry="1.4" fill="#ffffff" stroke="#c9c2b8" strokeWidth=".6" />
          <path d="M18 33 l4 -.8" stroke="#ffd54a" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M11 32.4 l2 1" stroke="#6fbd82" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="10" y="44" width="8" height="3" rx="1" fill="#e8c9a0" />
          <path d="M23 26 l5 -12 M25 27 l5 -12" stroke="#c99a70" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
    case 'bokjumeoni':
      // 설날 복주머니
      return (
        <g>
          <path d="M8 31 Q1 50 14 51 Q27 50 20 31Z" fill="#e0443f" stroke="#a8302c" strokeWidth="1" strokeLinejoin="round" />
          <path d="M8.5 31 Q14 27 19.5 31" fill="#e0443f" stroke="#a8302c" strokeWidth="1" />
          <rect x="8" y="29.6" width="12" height="3.4" rx="1.6" fill="#ffd54a" stroke="#c9a12f" strokeWidth=".8" />
          <path d="M11 33 q-3 5 -1 9 M17 33 q3 5 1 9" fill="none" stroke="#ffd54a" strokeWidth="1.2" />
          <circle cx="14" cy="42" r="4" fill="#ffd54a" stroke="#c9a12f" strokeWidth=".8" />
          <path d="M12 42 h4 M14 40 v4" stroke="#c9302c" strokeWidth="1" />
        </g>
      );
    case 'kite':
      // 설날 방패연
      return (
        <g>
          <path d="M14 34 q-4 5 0 9 q4 4 0 9" fill="none" stroke="#8a5a36" strokeWidth=".9" />
          <rect x="4" y="8" width="20" height="26" rx="1.5" fill="#fffdf7" stroke="#8a5a36" strokeWidth="1" />
          <rect x="4" y="8" width="20" height="5" fill="#e0443f" />
          <path d="M4 34 L24 8 M24 34 L4 8" stroke="#c9b8a0" strokeWidth=".7" />
          <circle cx="14" cy="22" r="4.4" fill="#f6e7cf" stroke="#8a5a36" strokeWidth=".9" />
          <path d="M4 34 h20" stroke="#4aa3e8" strokeWidth="2" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <rect x="12" y="46" width="5" height="6" rx="1" fill="#8a5a36" />
          <path d="M14.5 12 L24 26 H5z" fill="#4f9c64" stroke="#2f7044" strokeWidth=".8" strokeLinejoin="round" />
          <path d="M14.5 20 L26 36 H3z" fill="#5fae73" stroke="#2f7044" strokeWidth=".8" strokeLinejoin="round" />
          <path d="M14.5 29 L28 47 H1z" fill="#6fbd82" stroke="#2f7044" strokeWidth=".8" strokeLinejoin="round" />
          <path d="M14.5 6 l1.7 3.6 3.9 .5 -2.9 2.7 .8 3.9 -3.5 -1.9 -3.5 1.9 .8 -3.9 -2.9 -2.7 3.9 -.5z" fill="#ffd54a" stroke="#d9a11f" strokeWidth=".6" />
          <circle className="prop-blink" cx="11" cy="31" r="1.8" fill="#e8504b" />
          <circle className="prop-blink b" cx="19" cy="38" r="1.8" fill="#4aa3e8" />
          <circle className="prop-blink" cx="9" cy="43" r="1.8" fill="#ffd54a" />
          <circle className="prop-blink b" cx="21" cy="26" r="1.5" fill="#ff8fb0" />
        </g>
      );
    case 'lantern':
      return (
        <g>
          <circle cx="14" cy="38" r="13" fill="#ffe28a" opacity=".35" />
          <path d="M9 28 Q14 20 19 28" fill="none" stroke="#7a6a58" strokeWidth="1.6" />
          <rect x="8" y="28" width="12" height="3" rx="1.5" fill="#7a6a58" />
          <rect x="8" y="31" width="12" height="15" rx="3.5" fill="#ffd36e" />
          <rect x="8" y="46" width="12" height="3" rx="1.5" fill="#7a6a58" />
          <path d="M11 34 v9 M17 34 v9" stroke="#f0a63a" strokeWidth="1" />
        </g>
      );
    default:
      return null;
  }
}

/* ---------- 해바라기씨 그릇 ---------- */
const SEEDS = Array.from({ length: 9 }, (_, i) => ({
  x: 12 + (i % 5) * 5 + rand01(i) * 2,
  y: 6 + Math.floor(i / 5) * 3 + rand01(i + 9) * 1.5,
  r: -40 + rand01(i + 20) * 80,
}));

export function Bowl({ x, gold = false }: { x: number; gold?: boolean }) {
  return (
    <svg className="pencil" viewBox="0 0 46 22" style={{ ...place(x, 46, 12, 2), overflow: 'visible' }} aria-hidden>
      <ellipse cx="23" cy="8" rx="20" ry="5" fill={gold ? '#ffe08a' : '#f0b8c0'} />
      {SEEDS.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.r})`}>
          <ellipse rx="1.6" ry="2.8" fill="#4a4540" />
          <path d="M0 -2.2 V2.2" stroke="#efe9df" strokeWidth=".5" />
        </g>
      ))}
      {gold && (
        // 황금 밥그릇: 씨앗 대신 보석이 넘친다
        <g>
          <path d="M8 6 l3 -5 l3 5z" fill="#4fc3f7" stroke="#2a8fc0" strokeWidth=".5" />
          <path d="M20 4 l3 -6 l3 6 l-3 3z" fill="#e0533d" stroke="#a8302c" strokeWidth=".5" />
          <path d="M31 6 l3 -4 l3 4 l-3 2z" fill="#6fd08c" stroke="#3f8f57" strokeWidth=".5" />
        </g>
      )}
      <path d="M3 8 Q4 20 23 20 Q42 20 43 8 Q23 14 3 8Z" fill={gold ? '#f2c14e' : '#f4a6b3'} stroke={gold ? '#b8862a' : '#d9848f'} strokeWidth="1" />
      <path d="M8 13 Q23 17 38 13" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".6" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- 솜 이불 둥지 ---------- */
const NEST_BACK = tuftPath(
  sampleShape(22, (t) => [45 + 42 * Math.cos(t), 26 + (Math.sin(t) < 0 ? 16 : 6) * Math.sin(t)]),
  (i) => 1.2 + 1.4 * rand01(i + 77),
  0.3,
);
const NEST_FRONT = tuftPath(
  sampleShape(18, (t) => [45 + 44 * Math.cos(t), 32 + (Math.sin(t) < 0 ? 5 : 3) * Math.sin(t)]),
  (i) => 1 + 1.2 * rand01(i + 90),
  0.3,
);

/** low: 돈더미에 파묻혀서 햄스터보다 뒤로 간다 */
export function Nest({ x, layer, royal = false, low = false }: { x: number; layer: 'back' | 'front'; royal?: boolean; low?: boolean }) {
  return (
    <svg className="pencil" viewBox="0 0 90 38" style={place(x, 90, 8, layer === 'back' || low ? 1 : 4)} aria-hidden>
      {layer === 'back' ? (
        <path d={NEST_BACK} fill={royal ? '#c9a6ee' : '#fbf4e8'} stroke={royal ? '#b8862a' : '#e3d5bf'} strokeWidth="1.2" />
      ) : (
        <>
          <path d={NEST_FRONT} fill={royal ? '#9b6bd1' : '#fffaf2'} stroke={royal ? '#b8862a' : '#e3d5bf'} strokeWidth={royal ? 1.6 : 1.2} />
          {royal && <path d="M8 33 Q45 39 82 33" fill="none" stroke="#f2c14e" strokeWidth="1.6" strokeDasharray="3 2" />}
        </>
      )}
    </svg>
  );
}

/* ---------- 바닥 (톱밥) ---------- */
const SHAVINGS = Array.from({ length: 70 }, (_, i) => ({
  x: rand01(i) * 100,
  y: 3 + rand01(i + 300) * 20,
  r: rand01(i + 600) * 180,
  l: 1.5 + rand01(i + 900) * 2.5,
}));

export function Floor() {
  return (
    <svg className="habitat-floor" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden>
      <rect width="100" height="26" fill="var(--floor)" />
      {SHAVINGS.map((s, i) => (
        <path
          key={i}
          d={`M${s.x} ${s.y} l${s.l * Math.cos(s.r)} ${s.l * 0.4 * Math.sin(s.r)}`}
          stroke="var(--floor-2)"
          strokeWidth=".9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <rect width="100" height="1" fill="var(--line)" />
    </svg>
  );
}

/* ---------- 벽: 시간 따라 바뀌는 창밖 + 진짜 시계 ---------- */
type Sky = { top: string; bottom: string; night: boolean; sun?: string };
function skyAt(h: number): Sky {
  if (h < 5 || h >= 20) return { top: '#1f2a4d', bottom: '#3b4a7a', night: true };
  if (h < 7) return { top: '#f6b9a8', bottom: '#fde3c4', night: false, sun: '#ffd18a' };
  if (h < 16) return { top: '#9fd0f0', bottom: '#dff1fb', night: false, sun: '#ffe38a' };
  if (h < 18) return { top: '#f7c78d', bottom: '#fde9c8', night: false, sun: '#ffc46b' };
  return { top: '#e98a7a', bottom: '#f6c49a', night: false, sun: '#ffb36b' };
}

export function Window({ x, now }: { x: number; now: number }) {
  const d = new Date(now);
  const h = d.getHours() + d.getMinutes() / 60;
  const sky = skyAt(h);
  // 해/달이 시간에 따라 창 안을 가로지른다
  const dayT = Math.min(1, Math.max(0, (h - 6) / 13));
  const nightT = h >= 20 ? (h - 20) / 9 : (h + 4) / 9;
  const t = sky.night ? nightT : dayT;
  const bx = 12 + 68 * t;
  const by = 44 - 30 * Math.sin(Math.PI * t);
  return (
    <svg viewBox="0 0 96 70" style={hang(x, 96, 24)} aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
        <clipPath id="win">
          <rect x="6" y="6" width="84" height="56" rx="3" />
        </clipPath>
      </defs>
      <rect x="1" y="1" width="94" height="66" rx="7" fill="#f6dfc4" />
      <g clipPath="url(#win)">
        <rect x="6" y="6" width="84" height="56" fill="url(#sky)" />
        {sky.night ? (
          <g>
            {[
              [18, 16],
              [34, 28],
              [58, 14],
              [74, 30],
              [46, 44],
              [80, 12],
            ].map(([sx, sy], i) => (
              <circle key={i} cx={sx} cy={sy} r={i % 2 ? 0.9 : 1.3} fill="#fff" className="win-star" style={{ animationDelay: `${i * 0.7}s` }} />
            ))}
            <circle cx={bx} cy={by} r="7" fill="#fdf3c8" />
            <circle cx={bx + 3.5} cy={by - 2} r="6" fill={sky.top} />
          </g>
        ) : (
          <g>
            <circle cx={bx} cy={by} r="7.5" fill={sky.sun} />
            <g className="win-cloud" fill="#fff" opacity=".9">
              <ellipse cx="30" cy="24" rx="10" ry="4" />
              <ellipse cx="36" cy="21" rx="7" ry="4.5" />
            </g>
            <g className="win-cloud slow" fill="#fff" opacity=".75">
              <ellipse cx="66" cy="40" rx="9" ry="3.4" />
              <ellipse cx="71" cy="37.5" rx="6" ry="3.6" />
            </g>
          </g>
        )}
        <path d="M6 54 Q30 46 50 52 T90 48 V62 H6Z" fill={sky.night ? '#2c3558' : '#c9eab8'} opacity=".8" />
      </g>
      <path d="M48 6 V62 M6 34 H90" stroke="#f6dfc4" strokeWidth="3" />
      <rect x="-2" y="63" width="100" height="6" rx="3" fill="#ecd2b0" />
    </svg>
  );
}

export function WallClock({ x, now }: { x: number; now: number }) {
  const d = new Date(now);
  const m = d.getMinutes() + d.getSeconds() / 60;
  const hr = (d.getHours() % 12) + m / 60;
  const hand = (deg: number, len: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `M20 20 L${20 + len * Math.cos(a)} ${20 + len * Math.sin(a)}`;
  };
  return (
    <svg className="pencil" viewBox="0 0 40 40" style={hang(x, 36, 20)} aria-hidden>
      <circle cx="20" cy="20" r="18" fill="#fffaf2" stroke="#c9a57c" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <circle key={i} cx={20 + 13.5 * Math.cos(a)} cy={20 + 13.5 * Math.sin(a)} r={i % 3 === 0 ? 1.3 : 0.7} fill="#b59a7c" />;
      })}
      <path d={hand(hr * 30, 8)} stroke="#3a2a20" strokeWidth="2.4" strokeLinecap="round" />
      <path d={hand(m * 6, 12)} stroke="#3a2a20" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="20" r="1.8" fill="#e8894a" />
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
      <i className="today-shelf" aria-hidden />
      <small>오늘 완성!</small>
    </div>
  );
}

/* ---------- 계절 이벤트 방 장식 (벽 위쪽 줄 장식) ---------- */
type Pt = [number, number];
const quad = (a: Pt, c: Pt, b: Pt, t: number): Pt => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

/** 천장에 늘어뜨린 줄 위의 점들 (두 번 처지는 곡선) */
function wirePoints(W: number, n: number): { d: string; pts: Pt[] } {
  const a: Pt = [-4, 4], m: Pt = [W / 2, 8], b: Pt = [W + 4, 4];
  const c1: Pt = [W * 0.25, 34], c2: Pt = [W * 0.75, 34];
  const half = Math.ceil(n / 2);
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const first = i < half;
    const k = first ? (i + 0.5) / half : (i - half + 0.5) / (n - half);
    pts.push(first ? quad(a, c1, m, k) : quad(m, c2, b, k));
  }
  return { d: `M${a[0]} ${a[1]} Q${c1[0]} ${c1[1]} ${m[0]} ${m[1]} Q${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`, pts };
}

export function SeasonDecor({ id, W }: { id: SeasonId; W: number }) {
  const n = Math.max(6, Math.round(W / 46));
  const { d, pts } = wirePoints(W, n);
  const style: CSSProperties = { position: 'absolute', left: 0, top: 0, width: W, height: 70, zIndex: 0, pointerEvents: 'none' };
  if (id === 'halloween') {
    return (
      <svg viewBox={`0 0 ${W} 70`} style={style} aria-hidden>
        {/* 거미줄 */}
        <g stroke="#ffffff" strokeWidth="1" fill="none" opacity=".75" strokeLinecap="round">
          <path d="M0 0 L66 0 M0 0 L0 66 M0 0 L52 40 M0 0 L38 54 M0 0 L62 20" />
          <path d="M16 0 Q13 13 0 16 M32 0 Q26 26 0 32 M48 0 Q39 39 0 48 M62 0 Q50 50 0 62" />
        </g>
        <path d={d} stroke="#6b4a3a" strokeWidth="1.4" fill="none" />
        {pts.map(([x, y], i) =>
          i % 2 === 0 ? (
            <g key={i} transform={`translate(${x} ${y + 7})`}>
              <path d="M0 -8 q-1 -4 3 -5" stroke="#6aa84f" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <ellipse cx="0" cy="0" rx="8" ry="7" fill="#ff9a3c" stroke="#d9711f" strokeWidth="1" />
              <path className="prop-glow" d="M-4.4 -2.4 l2.2 -3 l2.2 3z M0.2 -2.4 l2.2 -3 l2.2 3z M-4 2 q4 4 8 0" fill="#ffe36b" stroke="#ffe36b" strokeWidth="1.2" strokeLinejoin="round" />
            </g>
          ) : (
            <g key={i} transform={`translate(${x} ${y + 9})`}>
              <g className="bat">
                <path d="M0 0 q-5 -7 -12 -4 q3 2 3 6 q4 -3 5 1 q2 -3 4 0 q1 -4 5 -1 q0 -4 3 -6 q-7 -3 -8 4z" fill="#4b3a63" stroke="#2f2440" strokeWidth=".8" strokeLinejoin="round" />
                <circle cx="-1" cy="1.2" r=".9" fill="#ffe36b" />
                <circle cx="1.4" cy="1.2" r=".9" fill="#ffe36b" />
              </g>
            </g>
          ),
        )}
      </svg>
    );
  }
  if (id === 'newyear') {
    // 새해: 알록달록 삼각 깃발 줄 + 벽에 붙은 해돋이
    const flags = ['#e8504b', '#ffd54a', '#4aa3e8', '#5bc27a', '#ff8fb0'];
    return (
      <svg viewBox={`0 0 ${W} 70`} style={style} aria-hidden>
        <path d={d} stroke="#8b5e3c" strokeWidth="1.2" fill="none" />
        {pts.map(([x, y], i) => (
          <path key={i} d={`M${x - 6} ${y - 1} L${x + 6} ${y - 1} L${x} ${y + 12}Z`} fill={flags[i % flags.length]} stroke="#8b5e3c" strokeWidth=".7" strokeLinejoin="round" />
        ))}
        <g transform={`translate(${Math.round(W * 0.27)} 50)`}>
          <path d="M-14 6 a14 14 0 0 1 28 0z" fill="#ffb347" stroke="#e08a2c" strokeWidth=".9" />
          <path d="M0 -12 V-16 M-11 -7 l-3 -3 M11 -7 l3 -3" stroke="#ff9a3c" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-20 6 h40" stroke="#4aa3e8" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }
  if (id === 'seollal') {
    // 설날: 청사초롱 + 색동 띠
    const stripes = ['#e8504b', '#ffd54a', '#5bc27a', '#4aa3e8', '#f7b6c8'];
    return (
      <svg viewBox={`0 0 ${W} 70`} style={style} aria-hidden>
        <path d={d} stroke="#6b4a3a" strokeWidth="1.2" fill="none" />
        {pts.map(([x, y], i) =>
          i % 2 === 0 ? (
            <g key={i} transform={`translate(${x} ${y})`}>
              <path d="M0 0 v3" stroke="#6b4a3a" strokeWidth="1" />
              <rect x="-4" y="3" width="8" height="2.2" rx=".6" fill="#3a2a1e" />
              <path d="M-6 5.2 h12 v5 h-12z" fill="#e8504b" stroke="#a82f29" strokeWidth=".6" />
              <path className="prop-glow" d="M-6 10.2 h12 v6 h-12z" fill="#4a7fd1" stroke="#2f5aa0" strokeWidth=".6" />
              <rect x="-4" y="16.2" width="8" height="2" rx=".6" fill="#3a2a1e" />
              <path d="M0 18.2 v4" stroke="#e8504b" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ) : (
            <g key={i} transform={`translate(${x - 2.5} ${y})`}>
              {stripes.map((c, k) => (
                <rect key={k} x="0" y={k * 2.4} width="5" height="2.4" fill={c} />
              ))}
            </g>
          ),
        )}
      </svg>
    );
  }
  // 크리스마스: 반짝이는 전구 줄 + 리스
  const colors = ['#e8504b', '#ffd54a', '#4aa3e8', '#5bc27a', '#ff8fb0'];
  return (
    <svg viewBox={`0 0 ${W} 70`} style={style} aria-hidden>
      <path d={d} stroke="#3f7a52" strokeWidth="1.8" fill="none" />
      {pts.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d="M-1.6 0 h3.2 v3 h-3.2z" fill="#6b4a3a" />
          <ellipse className={`prop-blink${i % 2 ? ' b' : ''}`} cx="0" cy="8" rx="3.6" ry="5" fill={colors[i % colors.length]} stroke="#8b5e3c" strokeWidth=".8" />
        </g>
      ))}
      <g transform={`translate(${Math.round(W * 0.27)} 46)`}>
        <circle r="13" fill="none" stroke="#3f8f57" strokeWidth="6" />
        <circle r="13" fill="none" stroke="#5fae73" strokeWidth="2" strokeDasharray="3 4" />
        <path d="M-7 12 l-5 8 l6 -2 z M7 12 l5 8 l-6 -2 z" fill="#d6453d" stroke="#a82f29" strokeWidth=".8" />
        <circle cy="11" r="3.4" fill="#e8504b" stroke="#a82f29" strokeWidth=".8" />
        <circle cx="-5" cy="-6" r="1.6" fill="#ffd54a" />
        <circle cx="6" cy="-3" r="1.6" fill="#ffd54a" />
      </g>
    </svg>
  );
}
