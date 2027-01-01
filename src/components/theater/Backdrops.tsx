/**
 * 썰 극장 배경: 사무실 · 회의실 · 탕비실 · 엘리베이터 · 퇴근길 지하철 · 화장실 · 복사실 · 바닷가 · 내 방 · 속마음 장소.
 * 세트는 4:3(400×300) 기준, 바닥선은 y=228. 배우는 그 위에 선다.
 * 그림은 scripts/paint/stage.py가 칠해 둔 낱장(st-*)이고, 여기서는 자리와 움직임, 글씨만 맡는다.
 * 뒤 레이어(Backdrop)와 앞 레이어(Foreground)를 나눠 깊이감과 초점 이동을 만든다.
 */
import type { ReactNode } from 'react';
import type { Bg } from '../../domain/theater';
import ends from '../../assets/paint/stage.json';
import { Art, preloadArt } from '../Art';

const INK = '#5a4636';
/** 바닷가 앞쪽 물결의 윗선 */
const WAVES = 'q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0 t28 0';

interface Props {
  door?: string;
  fridge?: string;
  lift?: string;
  printer?: string;
  stall?: string;
}

/** 이 장소들에 쓰는 그림을 미리 받아 둔다 (컷이 바뀔 때 빈 배경이 번쩍이지 않게) */
export function preloadSets(bgs: string[]) {
  const want = new Set([...bgs, 'desk', 'clock', ...(bgs.includes('clock') ? ['bigclock'] : [])]);
  return preloadArt((id) => want.has(id.match(/^st-([a-z]+)/)?.[1] ?? ''));
}

const Svg = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <svg className={`bd ${className}`} viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden>
    {children}
  </svg>
);

/** 벽·바닥 한 장. 그림 바깥은 끝 색으로 이어 둔다 */
function Base({ bg }: { bg: string }) {
  const [top, bottom] = (ends as Record<string, string[]>)[bg];
  return (
    <>
      <rect x="-700" y="-1100" width="1800" height="1100" fill={top} />
      <rect x="-700" y="228" width="1800" height="1100" fill={bottom} />
      <Art id={`st-${bg}`} />
    </>
  );
}

const T = ({ x, y, s, c = INK, r, children }: { x: number; y: number; s: number; c?: string; r?: string; children: ReactNode }) => (
  <text x={x} y={y} fontSize={s} fontWeight="900" fill={c} transform={r && `rotate(${r})`}>{children}</text>
);

const Clock = ({ x, y }: { x: number; y: number }) => (
  <>
    <Art id="st-clock" x={x} y={y} />
    <path className="bd-tick" d={`M${x} ${y} l-1.8 -13.6`} stroke="#e8504b" strokeWidth="1.1" strokeLinecap="round" style={{ transformOrigin: `${x}px ${y}px` }} />
  </>
);

export function Backdrop({ bg, props }: { bg: Bg; props: Props }) {
  const Set = SETS[bg];
  return (
    <Svg>
      <Base bg={bg} />
      {Set && <Set {...props} />}
    </Svg>
  );
}

export function Foreground({ bg }: { bg: Bg }) {
  if (bg === 'meeting') return <Svg><rect x="-700" y="400" width="1800" height="900" fill="#aa7748" /><Art id="st-meeting-table" /></Svg>;
  if (bg === 'subway') return <Svg><Art id="st-subway-front" /></Svg>;
  if (bg === 'home') return <Svg><Art id="st-home-blanket" /></Svg>; // 침대 위 이불: 누우면 몸을 덮는다
  if (bg === 'office') return <Svg><Art id="st-office-leaf" /></Svg>; // 앞쪽에 흐릿한 화분 잎: 깊이감
  if (bg === 'beach') {
    // 오른쪽 바다의 앞쪽 물결: 물에 들어간 배우의 아랫몸을 가린다 (잠기면 통째로)
    return (
      <Svg>
        <rect x="224" y="460" width="900" height="900" fill="#3595d0" />
        <Art id="st-beach-sea" />
        <path className="bd-wave" d={`M209 247 ${WAVES}`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".9" />
        <path className="bd-wave" d="M226 259 q14 -5 28 0 t28 0 t28 0 t28 0 t28 0 t28 0" fill="none" stroke="#e8f9ff" strokeWidth="1.8" strokeLinecap="round" opacity=".6" />
      </Svg>
    );
  }
  return null;
}

const SETS: Partial<Record<Bg, (p: Props) => ReactNode>> = {
  office: () => (
    <>
      <Art id="st-office-window" />
      <Clock x={70} y={60} />
      <Art id="st-office-poster" />
      <Art id="st-office-cabinet" />
    </>
  ),
  meeting: () => (
    <>
      <Art id="st-meeting-board" />
      <T x={232} y={62} s={14} c="#e8504b">???</T>
      <Clock x={346} y={58} />
    </>
  ),
  pantry: ({ fridge }) => (
    <>
      <Art id="st-pantry-shelf" />
      <Art id="st-pantry-counter" />
      <path d="M60 143 q4 -8 0 -14 M68 143 q4 -8 0 -14" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".8" fill="none" className="bd-steam" />
      {fridge === 'open' ? (
        <>
          <Art id="st-pantry-fridge-open" />
          <T x={244} y={106} s={7} r="-8 256 103">내 거!</T>
        </>
      ) : (
        <>
          <Art id="st-pantry-fridge" />
          <T x={319} y={157} s={6.2} r="6 333 155">푸딩 내 거</T>
        </>
      )}
    </>
  ),
  elevator: ({ lift }) => {
    const open = lift === 'open';
    return (
      <>
        <Art id="st-elevator-cab" />
        {/* 문 두 짝: 열리면 양옆 벽 속으로 들어간다 */}
        <clipPath id="bd-lift"><rect x="140" y="48" width="120" height="181" /></clipPath>
        <g clipPath="url(#bd-lift)">
          <g className="lift-door" style={{ transform: open ? 'translateX(-48px)' : 'none' }}><Art id="st-elevator-doorl" /></g>
          <g className="lift-door" style={{ transform: open ? 'translateX(48px)' : 'none' }}><Art id="st-elevator-doorr" /></g>
        </g>
        <Art id="st-elevator-frame" />
        <T x={183} y={32} s={15} c={open ? '#7dffa8' : '#ffb347'}>1F ▼</T>
        <Art id="st-elevator-btn" />
      </>
    );
  },
  subway: () => (
    <>
      <clipPath id="bd-tunnel"><path d="M30 40 h90 a10 10 0 0 1 10 10 v66 a10 10 0 0 1 -10 10 h-90 a10 10 0 0 1 -10 -10 v-66 a10 10 0 0 1 10 -10z" /></clipPath>
      {/* 창문: 어두운 터널에 불빛이 휙휙 */}
      {[-120, 20, 160, 300, 440].map((x) => (
        <g key={x} transform={`translate(${x - 20} 0)`}>
          <Art id="st-subway-pane" />
          <g clipPath="url(#bd-tunnel)">
            <rect className="bd-tunnel" x="140" y="70" width="34" height="6" rx="3" fill="#ffd27a" opacity=".85" />
            <rect className="bd-tunnel slow" x="160" y="96" width="22" height="4" rx="2" fill="#fff" opacity=".5" />
          </g>
          <Art id="st-subway-window" />
        </g>
      ))}
      <Art id="st-subway-rail" />
      {[-30, 50, 130, 210, 290, 370, 450].map((x, i) => (
        <g key={x} className="bd-strap" style={{ transformOrigin: `${x}px 14px`, animationDelay: `${i * 0.2}s` }}>
          <Art id="st-subway-strap" x={x} y={14} />
        </g>
      ))}
      <Art id="st-subway-seat" />
    </>
  ),
  building: () => (
    <>
      <Art id="st-building-side" />
      <Art id="st-building-main" />
    </>
  ),
  halo: () => (
    <>
      <g className="bd-rays" style={{ transformOrigin: '200px 170px' }}><Art id="st-halo-rays" x={200} y={170} /></g>
      <Art id="st-halo-clouds" />
    </>
  ),
  rain: () => (
    <>
      <g className="bd-rain" stroke="#b9cdf0" strokeWidth="1.8" strokeLinecap="round" opacity=".75">
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M${132 + i * 7.6} ${48 + ((i * 29) % 90)} l${-2.4 - (i % 3)} ${14 + (i % 3) * 6}`} opacity={0.5 + (i % 3) * 0.25} />
        ))}
      </g>
      <Art id="st-rain-cloud" />
    </>
  ),
  space: () => (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} className="bd-star" cx={((i * 97) % 440) - 20} cy={((i * 53) % 420) - 200} r={i % 3 ? 1.5 : 2.2} fill="#fff" style={{ animationDelay: `${(i % 5) * 0.23}s` }} />
      ))}
      <Art id="st-space-planet" />
    </>
  ),
  restroom: ({ stall }) => (
    <>
      <Art id="st-restroom-sink" />
      <Art id="st-restroom-wall" />
      {[154, 234, 314].map((x, i) =>
        i === 2 && stall === 'open' ? (
          <Art key={x} id="st-restroom-open" />
        ) : (
          <g key={x}>
            {/* 문 아래로 보이는 발 + 폰 불빛 */}
            <ellipse cx={x + 28} cy="225" rx="7" ry="3.4" fill="#4a4d5a" />
            <ellipse cx={x + 44} cy="225" rx="7" ry="3.4" fill="#4a4d5a" />
            <path className="bd-glow" d={`M${x + 20} 224 h32`} stroke="#9fd8ff" strokeWidth="2" opacity=".8" />
            <Art id="st-restroom-door" x={x} />
            <T x={x + 25} y={47.2} s={7.4} c="#fff">사용중</T>
          </g>
        ),
      )}
    </>
  ),
  copyroom: ({ printer }) => {
    const jam = printer === 'jam';
    const ok = printer === 'ok';
    return (
      <>
        <Art id="st-copyroom-board" />
        <T x={252} y={63} s={6.8} r="-4 274 65">용지 걸림 시</T>
        <T x={252} y={74} s={6.8} c="#e8504b" r="-4 274 65">IT팀 ☎1234</T>
        <T x={311.5} y={82} s={5.8} r="5 326 80">A4 아껴 써</T>
        <Art id="st-copyroom-box" />
        <T x={318} y={216} s={10}>A4</T>
        {ok && <g className="bd-print"><Art id="st-copyroom-print" /></g>}
        <Art id="st-copyroom-mfp" />
        <rect x="125" y="129" width="40" height="13" rx="2" fill={jam ? '#ffd0cc' : ok ? '#c9f5d3' : '#cfe3ff'} />
        <T x={127} y={138.6} s={7.6} c={jam ? '#c0322d' : '#2d2018'}>{jam ? '용지 걸림' : ok ? '인쇄 중…' : '대기'}</T>
        <circle className={jam ? 'bd-blink' : undefined} cx="131" cy="150" r="3.4" fill={jam ? '#e8504b' : ok ? '#4fcf6d' : '#b5bcc7'} stroke="#3e414e" strokeWidth="1" />
        {jam && <Art id="st-copyroom-jam" />}
      </>
    );
  },
  beach: () => (
    <>
      <g className="bd-wave" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7">
        <path d="M60 132 q10 -5 20 0 M180 150 q10 -5 20 0 M290 136 q10 -5 20 0 M350 170 q10 -5 20 0 M250 196 q10 -5 20 0" />
      </g>
      <Art id="st-beach-mat" />
      <Art id="st-beach-parasol" />
    </>
  ),
  home: () => (
    <>
      <Art id="st-home-door" />
      <Art id="st-home-window" />
      <Art id="st-home-poster" />
      <T x={244} y={62} s={9} c="#e8504b" r="3 267 67">운동 D-1</T>
      <T x={246} y={79} s={7} r="3 267 67">(매일 D-1)</T>
      <Art id="st-home-bag" />
      <Art id="st-home-bed" />
    </>
  ),
};
