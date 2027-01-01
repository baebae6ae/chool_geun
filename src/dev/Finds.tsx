/** ?finds — 「볼주머니에서 나오는 것」 시안: 회사에 사는 작은 친구들과 이상한 옷 (아직 앱에 쓰지 않는다) */
import { type ReactNode } from 'react';
import { mix, type RGB } from '../components/hamster/color';
import { Floor, Window } from '../components/habitat/props';
import { INK } from '../components/hamster/gear';
import { Eye, Eyes, Foot, HamsterSprite, Mouth, Nose } from '../components/hamster/HamsterSprite';
import { EYE_DY, FY, lookOf, type Look } from '../components/hamster/looks';
import { DEFAULT_CUSTOM } from '../domain/customization';
import { bakeFur, smooth, type FurSpec } from './fur';
import { furSpecs } from './furSpecs';
import './finds.css';

const me = lookOf('hamster', 'natural');
const custom = { ...DEFAULT_CUSTOM, species: 'hamster' as const, color: 'natural' as const, outfit: 'tie' as const };
const bare = { ...custom, outfit: 'none' as const };
const LINEP = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const PINK: RGB = [255, 140, 140];
const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
const soft = (d: number, a = 0.5, b = 1.1) => 1 - smooth(a, b, d);
const cheeks = (k: RGB, x: number, y: number, cy: number, dx = 24, a = 0.55) => mix(k, PINK, soft(ell(Math.abs(x - 60), y, dx, cy, 7.5, 5), 0.05) * a);

/** 털 한 덩어리 친구의 기본 설정 */
const blob = (o: Partial<FurSpec> & Pick<FurSpec, 'path' | 'center' | 'color' | 'shade' | 'ink'>): FurSpec => ({
  box: [0, 0, 120, 120], light: [255, 250, 236], line: 0.95,
  flow: (x, y) => { const dx = x - o.center[0], dy = y - o.center[1] + 6, d = Math.hypot(dx, dy) || 1; return Math.atan2(dy / d + 0.25, dx / d); },
  len: (x, y) => 2.6 + smooth(6, 30, Math.hypot(x - o.center[0], y - o.center[1])) * 3.4,
  far: (x, y) => Math.hypot(x - o.center[0], y - o.center[1] + 6),
  tuft: () => 3.1, seed: 11, ...o,
});
const cache = new Map<string, string>();
const Baked = ({ id, spec }: { id: string; spec: () => FurSpec }) => {
  const s = spec();
  if (!cache.has(id)) cache.set(id, bakeFur(s, 8, 'image/png'));
  const [x, y, w, h] = s.box;
  return <image href={cache.get(id)} x={x} y={y} width={w} height={h} />;
};
const Shadow = ({ rx = 32, y = 108.5 }) => <ellipse cx="60" cy={y} rx={rx} ry="3.6" fill="#784f32" opacity=".15" />;
const Paw = ({ x, y, c, ink, r = 4 }: { x: number; y: number; c: string; ink: string; r?: number }) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.9} fill={c} stroke={ink} strokeWidth="1.1" />;
const Fig = ({ children, className = '' }: { children: ReactNode; className?: string }) => <svg viewBox="0 0 120 120" className={`fd-fig ${className}`}>{children}</svg>;

/* ───────── 작은 친구들 ───────── */

/** 월급이: 월급날에만 와서 인사하자마자 봇짐 메고 떠난다 */
export function Paybee() {
  const look: Look = { ...me, ink: '#9a6a2a', foot: '#ffc3a0', paw: '#ffc3a0' };
  return (
    <>
      <Shadow rx={24} />
      <g fill="#fff6e3" stroke="#c9a77c" strokeWidth="1.2"><circle cx="103" cy="103" r="5" /><circle cx="111" cy="99" r="3.4" /><circle cx="113" cy="106" r="2.6" /></g>
      <g transform="rotate(-9 60 100)">
        <g {...LINEP}>
          <path d="M74 84 L108 30" stroke="#a8713d" strokeWidth="3.4" />
          <path d="M104 37 q-12 -9 -14 -1 q0 5 12 4 q-3 1 2 -3z M106 37 q7 -13 12 -6 q3 5 -10 8z" fill="#f4837b" />
          <path d="M104 37 Q88 42 86 54 Q85 68 101 69 Q119 69 118 54 Q116 42 106 37Z" fill="#e9605a" />
          <path d="M103 41 q-7 4 -9 11 M107 41 q5 4 6 10" fill="none" stroke="#b9433f" strokeWidth="1.3" />
          <ellipse cx="105" cy="37.6" rx="4" ry="3.2" fill="#f4837b" />
          <g fill="#fff3e6" stroke="none"><circle cx="93" cy="58" r="2" /><circle cx="102" cy="52" r="2" /><circle cx="111" cy="58" r="2" /><circle cx="102" cy="63.4" r="2" /></g>
        </g>
        <Foot v={look} x={47} y={104} />
        <g transform="rotate(-34 76 98)"><Foot v={look} x={78} y={102} /></g>
        <Baked id="pay" spec={() => blob({
          path: 'M60 32 C80 32 94 46 94 67 C94 88 80 101 60 101 C40 101 26 88 26 67 C26 46 40 32 60 32Z', center: [60, 66], shade: [226, 140, 40], ink: [148, 98, 36],
          color: (x, y) => cheeks(mix(mix([255, 212, 92], [250, 184, 62], smooth(56, 34, y) * 0.7), [255, 242, 200], soft(ell(x, y, 60, 66, 11, 7)) * 0.9), x, y, 67),
        })} />
        <g strokeLinecap="round" strokeLinejoin="round">
          <Eyes sp="hamster" kind="happy" cx={60} y={60} />
          <g transform="translate(60 66)"><Mouth sp="hamster" kind="smile" /></g>
          <circle cx="60" cy="88" r="9.4" fill="#ffe894" stroke="#b8792a" strokeWidth="1.6" />
          <path d="M55 84.6 l2.3 7 2.7 -6 2.7 6 2.3 -7 M54 88 h12" fill="none" stroke="#b8792a" strokeWidth="1.5" />
          <g transform="translate(33 74) rotate(146) scale(.86)"><Baked id="pay-arm" spec={() => ({ ...furSpecs(me).arm!, color: () => [255, 210, 92], shade: [226, 140, 40], ink: [148, 98, 36] })} /></g>
          <Paw x={23.6} y={59} c="#ffe2b0" ink="#9a6a2a" r={4.6} /><Paw x={86} y={75} c="#ffe2b0" ink="#9a6a2a" r={4.6} />
          <path d="M11 56 q-3 -5 0 -9 M17 49 q-1 -4 2 -7" stroke="#d9a63a" strokeWidth="1.8" fill="none" />
        </g>
      </g>
    </>
  );
}

const Drop = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -5 q4.4 5.6 0 8 q-4.4 -2.4 0 -8z" fill="#a9d4f2" stroke="#6c9cc4" strokeWidth="1" />;

/** 월요일: 크고 축축하고 무겁다 */
export function Monday({ cloud = true }: { cloud?: boolean }) {
  return (
    <>
      <ellipse cx="60" cy="108" rx="52" ry="5.4" fill="#a9cbe4" opacity=".75" /><ellipse cx="44" cy="107.4" rx="15" ry="1.5" fill="#fff" opacity=".6" />
      <Baked id="mon" spec={() => blob({
        path: 'M60 26 C77 26 87 42 92 63 C97 82 110 98 100 104 C92 109 76 106 60 107 C44 106 28 109 20 104 C10 98 23 82 28 63 C33 42 43 26 60 26Z', center: [60, 72], shade: [76, 88, 112], ink: [74, 82, 104], light: [226, 236, 246], paleShade: [126, 138, 162],
        color: (x, y) => cheeks(mix(mix([146, 158, 180], [118, 130, 156], smooth(56, 28, y) * 0.8), [206, 214, 226], Math.max(soft(ell(x, y, 60, 74, 13, 8)), soft(ell(x, y, 60, 101, 24, 10)) * 0.5)), x, y, 76, 25, 0.24),
        flow: (x, y) => Math.PI / 2 - (x - 60) * 0.012 + (y < 40 ? (60 - x) * 0.02 : 0), far: (_x, y) => y, len: () => 7.4, tuft: (_x, y) => (y > 98 ? 4.6 : 3.4),
      })} />
      <g strokeLinecap="round" strokeLinejoin="round">
        {[41, 79].map((x) => (
          <g key={x}>
            <Eye sp="hamster" x={x} y={68} />
            <path d={`M${x - 5.4} 67.8 q-.4 -6.6 5.4 -6.6 q5.8 0 5.4 6.6 q-5.4 1.2 -10.8 0z`} fill="#8e9ab3" /><path d={`M${x - 6.6} 67.6 q6.6 1.5 13.2 0`} stroke="#3b3a4c" strokeWidth="2.3" fill="none" />
            <path d={`M${x - 4.6} 76 q4.6 2.6 9.2 0`} stroke="#66718f" strokeWidth="1.5" fill="none" />
          </g>
        ))}
        <ellipse cx="60" cy="72.6" rx="3" ry="2.1" fill="#5d5a72" />
        <path d="M52.5 82 q3.6 -4.2 7.5 -1.4 q3.9 -2.8 7.5 1.4" stroke="#4b4a60" strokeWidth="2" fill="none" />
        <Paw x={33} y={97} c="#b9c3d4" ink="#4a5268" r={5} /><Paw x={87} y={97} c="#b9c3d4" ink="#4a5268" r={5} />
      </g>
      <Drop x={15} y={88} /><Drop x={106} y={82} s={1.2} /><Drop x={99} y={52} s={0.8} />
      {cloud && (
        <g strokeLinejoin="round" strokeLinecap="round">
          <path d="M38 20 q-8 -1 -7 -8 q2 -7 10 -5 q4 -8 14 -6 q8 -4 14 3 q11 -2 12 7 q0 8 -9 9z" fill="#8c97ad" stroke="#5b657d" strokeWidth="1.6" />
          <path d="M40 9 q5 -5 11 -3" stroke="#b6bfd0" strokeWidth="2" fill="none" />
          <path d="M42 24 l-2 5 M52 24 l-1.4 4 M70 24 l-2 5 M79 23 l-1.4 4" stroke="#7fb0d8" strokeWidth="1.8" />
        </g>
      )}
    </>
  );
}

/** 카페인: 눈을 못 감는 커피콩 */
export function Caffeine() {
  const look: Look = { ...me, ink: '#4a2a1c', foot: '#c98f66', paw: '#c98f66' };
  const line = (y: number) => 60 + 5 * Math.sin(((y - 30) / 72) * Math.PI * 2);
  return (
    <>
      <Shadow rx={23} />
      <Foot v={look} x={49} y={107} s={0.9} /><Foot v={look} x={71} y={107} s={0.9} />
      <g transform="rotate(5 60 66)">
        <Baked id="caf" spec={() => blob({
          path: 'M60 27 C79 27 91 44 91 67 C91 90 78 105 60 105 C42 105 29 90 29 67 C29 44 41 27 60 27Z', center: [60, 66], shade: [70, 36, 20], ink: [64, 34, 22], light: [238, 190, 146], paleShade: [170, 110, 74],
          color: (x, y) => {
            const k = mix([158, 100, 64], [126, 74, 46], smooth(60, 30, y) * 0.6);
            const seam = (1 - smooth(2, 4.2, Math.abs(x - line(y)))) * Math.max(smooth(52, 47, y), smooth(82, 86, y));
            return cheeks(mix(mix(k, [208, 156, 112], soft(ell(x, y, 60, 76, 12, 6)) * 0.7), [66, 34, 22], seam), x, y, 78, 23, 0.45);
          },
          len: () => 3.6, tuft: () => 2.3,
        })} />
        <path d="M60.6 29 Q67 37 63.6 48" fill="none" stroke="#40201480" strokeWidth="3.4" strokeLinecap="round" /><path d="M63.4 31 Q69.4 38 66.6 47" fill="none" stroke="#d9a67c" strokeWidth="1" strokeLinecap="round" opacity=".7" />
      </g>
      <g strokeLinecap="round" strokeLinejoin="round">
        {[46.5, 73.5].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="61" r="11.4" fill="#fffdf8" stroke="#40241a" strokeWidth="1.7" />
            <path d={i ? `M${x + 5} 53 l2.4 -2 M${x + 8} 57 l2 -.6 M${x + 7} 67 l2.6 1` : `M${x - 5} 53 l-2.4 -2 M${x - 8} 57 l-2 -.6 M${x - 7} 67 l-2.6 1`} stroke="#ef8f88" strokeWidth="1" fill="none" />
            <circle cx={x + (i ? -1.6 : 1.6)} cy="61.6" r="3.3" fill="#3b221a" /><circle cx={x + (i ? -2.6 : 0.6)} cy="60.4" r="1.1" fill="#fff" />
          </g>
        ))}
        <path d="M50 79 l3.3 -2.6 3.3 2.6 3.4 -2.6 3.4 2.6 3.3 -2.6 3.3 2.6" stroke="#40241a" strokeWidth="1.9" fill="none" />
        <g {...LINEP}>
          <path d="M70 88 q8 -1 7 4.6 q-1 4.4 -7 3.6" fill="none" stroke={INK} strokeWidth="3.6" /><path d="M70 88 q8 -1 7 4.6 q-1 4.4 -7 3.6" fill="none" stroke="#fff" strokeWidth="1.4" />
          <path d="M48.5 85 h23 l-1.8 12.6 q-.5 2.4 -3 2.4 h-13.4 q-2.5 0 -3 -2.4z" fill="#fffaf0" /><ellipse cx="60" cy="85" rx="11.5" ry="2.3" fill="#6d3f28" />
          <path d="M52 92 h16" stroke="#f0a35c" strokeWidth="2.2" />
        </g>
        <Paw x={45.6} y={93} c="#c98f66" ink="#4a2a1c" r={4.6} /><Paw x={78} y={93} c="#c98f66" ink="#4a2a1c" r={4.6} />
        <path d="M21 50 q-3.4 4 0 8 q3.4 4 0 8 M14 54 q-2.6 3 0 6 M99 50 q3.4 4 0 8 q-3.4 4 0 8 M106 54 q2.6 3 0 6" stroke="#b98a68" strokeWidth="1.8" fill="none" />
      </g>
    </>
  );
}

/* ───────── 이상한 옷 ───────── */

/** 옷 구멍으로 나온 얼굴: 털이 구멍 밖으로 삐져나온다 */
function Face({ cy, rx, ry, children }: { cy: number; rx: number; ry: number; children: ReactNode }) {
  const y = cy - FY + 2;
  return (
    <>
      <g transform={`translate(0 ${y})`}>
        <Baked id={`face-${rx}-${ry}`} spec={() => {
          const s = furSpecs(me).body!, c = FY - 2, k = 0.56;
          return { ...s, center: [60, c], tuft: () => 3.2, line: 0.9, path: `M60 ${c - ry} C${60 + rx * k} ${c - ry} ${60 + rx} ${c - ry * k} ${60 + rx} ${c} C${60 + rx} ${c + ry * k} ${60 + rx * k} ${c + ry} 60 ${c + ry} C${60 - rx * k} ${c + ry} ${60 - rx} ${c + ry * k} ${60 - rx} ${c} C${60 - rx} ${c - ry * k} ${60 - rx * k} ${c - ry} 60 ${c - ry}Z` };
        }} />
      </g>
      <g transform={`translate(0 ${y})`} strokeLinecap="round" strokeLinejoin="round">{children}</g>
    </>
  );
}
const Smile = ({ kind = 'open', mouth = 'w' }: { kind?: 'open' | 'happy' | 'smug'; mouth?: 'w' | 'smile' | 'smirk' }) => (
  <>
    <Eyes sp="hamster" kind={kind} cx={60} y={FY + EYE_DY} />
    <g transform={`translate(60 ${FY + 0.4})`}><Mouth sp="hamster" kind={mouth} /><Nose sp="hamster" /></g>
  </>
);
/** 정해진 자리 흔들림 */
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

export function Onigiri() {
  const shape = 'M60 5 C69 5 75 10 80 20 L110 79 C117 94 109 107 95 107 L25 107 C11 107 3 94 10 79 L40 20 C45 10 51 5 60 5Z';
  return (
    <>
      <Shadow rx={46} />
      <defs>
        <clipPath id="oni"><path d={shape} /></clipPath>
        <radialGradient id="rice" cx=".4" cy=".3" r=".85"><stop offset="0" stopColor="#fffefb" /><stop offset=".7" stopColor="#f8f2e6" /><stop offset="1" stopColor="#e6d9c3" /></radialGradient>
        <linearGradient id="nori" x1="0" x2="1"><stop offset="0" stopColor="#4c5f52" /><stop offset=".45" stopColor="#33423a" /><stop offset="1" stopColor="#25302b" /></linearGradient>
      </defs>
      <path d={shape} fill="url(#rice)" />
      <g clipPath="url(#oni)">
        {Array.from({ length: 230 }, (_, i) => {
          const x = 6 + rnd(i) * 108, y = 6 + rnd(i + 500) * 84;
          return <ellipse key={i} cx={x} cy={y} rx="3.5" ry="1.7" transform={`rotate(${rnd(i + 900) * 180} ${x} ${y})`} fill={rnd(i + 70) > 0.4 ? '#fffefa' : '#faf4e9'} stroke="#dccdb4" strokeWidth=".55" />;
        })}
        <path d="M-2 86 Q60 94 122 86 V112 H-2Z" fill="url(#nori)" stroke="#1f2924" strokeWidth="1.4" />
        {Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${8 + rnd(i + 40) * 104} ${91 + rnd(i + 80) * 15} l${1.5 + rnd(i) * 3} ${rnd(i + 3) - 0.5}`} stroke={i % 3 ? '#5f7566' : '#1d2621'} strokeWidth=".7" opacity=".75" />)}
        <path d="M14 93 q20 4 34 4.4" stroke="#7d9484" strokeWidth="1.6" fill="none" opacity=".6" strokeLinecap="round" />
      </g>
      <path d={shape} fill="none" stroke="#a78a68" strokeWidth="1.8" />
      <ellipse cx="60" cy="60.5" rx="33.5" ry="26.5" fill="#cdb593" opacity=".55" />
      <Face cy={60} rx={31} ry={24}><Smile /></Face>
      <Paw x={36} y={94} c={me.paw} ink={me.ink} r={5} /><Paw x={84} y={94} c={me.paw} ink={me.ink} r={5} />
      <Foot v={me} x={46} y={107.5} /><Foot v={me} x={74} y={107.5} />
    </>
  );
}

export function Toast() {
  const shape = 'M21 46 C5 42 5 13 31 11 C42 7 78 7 89 11 C115 13 115 42 99 46 L100 97 C100 104 96 107 89 107 L31 107 C24 107 20 104 20 97Z';
  return (
    <>
      <Shadow rx={42} />
      <defs>
        <linearGradient id="crust" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#dda05c" /><stop offset="1" stopColor="#b26f37" /></linearGradient>
        <radialGradient id="crumb" cx=".42" cy=".4" r=".7"><stop offset="0" stopColor="#fff6dc" /><stop offset=".75" stopColor="#ffe9bd" /><stop offset="1" stopColor="#f3cb8a" /></radialGradient>
      </defs>
      <path d={shape} transform="translate(4 1)" fill="#9c5f30" stroke="#7c4a28" strokeWidth="1.8" strokeLinejoin="round" />
      <path d={shape} fill="url(#crust)" stroke="#7c4a28" strokeWidth="1.8" strokeLinejoin="round" />
      <g transform="translate(60 60) scale(.885 .885) translate(-60 -60)">
        <path d={shape} fill="url(#crumb)" />
        {Array.from({ length: 90 }, (_, i) => {
          const x = 18 + rnd(i + 11) * 84, y = 16 + rnd(i + 222) * 86;
          return <ellipse key={i} cx={x} cy={y} rx={0.6 + rnd(i) * 1.3} ry={0.5 + rnd(i + 5) * 0.8} fill="#e9bd7c" opacity=".55" />;
        })}
      </g>
      <g {...LINEP}>
        <path d="M43 22 q-1 -6 6 -6 h24 q7 0 6 6 q0 4 -3 4 q0 7 -3.4 7 q-3.4 0 -3.4 -6 h-20 q-6 1 -6.2 -5z" fill="#ffe27a" stroke="#c9962e" />
        <path d="M49 11 l22 -1.5 4.5 7 -1 6 -24 1.4 -4 -6z" fill="#ffd44e" stroke="#c9962e" /><path d="M46.5 17.6 l24 -1.4 5 .3 M70.5 16.2 l-.6 6.6" fill="none" stroke="#c9962e" strokeWidth="1.2" />
        <path d="M52 13.6 l10 -.8" stroke="#fff3b8" strokeWidth="2" />
      </g>
      <ellipse cx="60" cy="66.5" rx="34" ry="28" fill="#d99f5a" opacity=".5" />
      <Face cy={66} rx={31.5} ry={25.5}><Smile kind="happy" mouth="smile" /></Face>
      <Paw x={31} y={95} c={me.paw} ink={me.ink} r={5} /><Paw x={89} y={95} c={me.paw} ink={me.ink} r={5} />
      <Foot v={me} x={46} y={107.5} /><Foot v={me} x={74} y={107.5} />
    </>
  );
}

/** 부장님 가발: 2대 8 가르마. 조금 삐뚤어졌다 */
export const Toupee = () => (
  <g transform="rotate(10 60 26) translate(1 -3)">
    <path d="M33 39 Q60 29 90 41" stroke="#8f5f49" strokeWidth="4" opacity=".22" fill="none" strokeLinecap="round" />
    <Baked id="toupee" spec={() => blob({
      box: [14, -8, 96, 60], path: 'M32 38 C27 22 40 11 60 11 C80 11 93 21 91 38 C89 42 86 38 82 32 C70 36 46 30 32 38Z', center: [61, 21], shade: [22, 14, 14], ink: [40, 27, 25], light: [168, 140, 128], paleShade: [40, 30, 30],
      color: () => [78, 55, 48], flow: (x, y) => (x < 79 ? Math.PI - 0.05 - smooth(62, 32, x) * 1.3 + (y < 16 ? 0.2 : 0) : 0.5 + smooth(80, 92, x) * 0.9), far: (x) => Math.abs(x - 79), len: () => 7, tuft: (_x, y) => (y > 31 ? 2.6 : 0.9), seed: 4,
    })} />
    <g fill="none" strokeLinecap="round">
      <path d="M77.6 14.4 Q81 21 80.6 31" stroke="#f2cda6" strokeWidth="2.2" />
      <path d="M40 23 Q52 14 70 16.4" stroke="#fff" strokeWidth="2.4" opacity=".42" /><path d="M43 28 Q54 20 72 22" stroke="#fff" strokeWidth="1.2" opacity=".25" />
      <path d="M57 11.6 q-5 -8 2.4 -12 M62 11.4 q1 -6 6.4 -7" stroke="#4a322c" strokeWidth="1.5" />
    </g>
  </g>
);

/* ───────── 볼주머니 ───────── */

/** 한쪽 볼만 불룩: 안에 든 것의 모서리가 비친다 */
const Lump = ({ kind }: { kind: 'a' | 'b' }) => (
  <g>
    <defs>
      <linearGradient id="lump-g" gradientUnits="userSpaceOnUse" x1="84.5" x2="96" y1="78" y2="78"><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
      <mask id="lump-m" maskUnits="userSpaceOnUse" x="60" y="40" width="70" height="80"><rect x="60" y="40" width="70" height="80" fill="url(#lump-g)" /></mask>
    </defs>
    <g mask="url(#lump-m)">
      <g transform="translate(95.5 77)">
        <Baked id={`lump-${kind}`} spec={() => ({
          ...furSpecs(me).puff!, box: [-30, -30, 60, 60], fade: undefined, center: [0, 0], line: 0.95,
          path: kind === 'a' ? 'M-16 -15 C-6 -21 5 -22 10 -17 C14 -11 22 -2 22.5 8 C22.5 16 8 20 -4 19 C-18 18 -22 -6 -16 -15Z' : 'M-16 -16 C-6 -22 12 -23 17 -17 C19 -13 17 -10 18 -6 C23 -5 24 2 20 6 C19 10 20 14 15 17 C8 21 -8 21 -14 17 C-22 8 -22 -8 -16 -16Z',
          color: (x, y) => mix(mix([253, 205, 153], [255, 232, 200], soft(ell(x, y, 8, -6, 9, 7)) * 0.6), PINK, soft(ell(x, y, 2, 1, 9, 6), 0.05) * 0.5), flow: (x, y) => Math.atan2(y + 2, x + 14), far: (x, y) => Math.hypot(x + 14, y), len: () => 4.4, tuft: () => 2.8,
        })} />
      </g>
    </g>
  </g>
);
function Cheeky({ lump = 'a', action = 'idle' }: { lump?: 'a' | 'b'; action?: 'idle' | 'shrug' }) {
  return <span className="fd-stack"><HamsterSprite custom={custom} pose={{ pose: 'front', action }} still /><Fig className="over"><Lump kind={lump} /></Fig></span>;
}

const Plate = ({ name, children }: { name: string; children: ReactNode }) => <figure className="fd-plate">{children}<figcaption>{name}</figcaption></figure>;
const At = ({ x, y, w, flip, children }: { x: number; y: number; w: number; flip?: boolean; children: ReactNode }) => <div className="fd-at" style={{ left: x, bottom: y, width: w, transform: flip ? 'scaleX(-1)' : undefined }}>{children}</div>;
const Room = ({ children }: { children: ReactNode }) => <div className="habitat fd-room" data-bg="default"><Window x={60} now={new Date('2027-03-16T14:00:00').getTime()} /><Floor />{children}</div>;
const Ham = ({ action = 'idle' as const, c = custom }: { action?: 'idle' | 'stretch' | 'cheer' | 'wave' | 'look' | 'smug'; c?: typeof custom | typeof bare }) => <HamsterSprite custom={c} pose={{ pose: 'front', action: action as 'idle' }} still />;

export function Finds() {
  return (
    <div className="fd">
      <section id="friends">
        <div className="fd-row">
          <Plate name="월급이"><Fig><Paybee /></Fig></Plate>
          <Plate name="월요일"><Fig><Monday /></Fig></Plate>
          <Plate name="카페인"><Fig><Caffeine /></Fig></Plate>
        </div>
      </section>
      <section id="clothes">
        <div className="fd-row">
          <Plate name="삼각김밥"><Fig><Onigiri /></Fig></Plate>
          <Plate name="식빵"><Fig><Toast /></Fig></Plate>
          <Plate name="부장님 가발"><span className="fd-stack"><Ham /><Fig className="over"><Toupee /></Fig></span></Plate>
        </div>
      </section>
      <section id="cheek">
        <div className="fd-row">
          <Plate name="출근길, 볼이 불룩하다"><Cheeky /></Plate>
          <Plate name="“아무거또 아닌데여”"><Cheeky lump="b" action="shrug" /></Plate>
          <Plate name="퇴근하면, 퉤">
            <span className="fd-stack spit"><HamsterSprite custom={custom} pose={{ pose: 'front', action: 'sneeze' }} still />
              <Fig className="over">
                <g stroke="#7fb5dc" strokeWidth="1.1" fill="#dff1ff"><circle cx="67" cy="83" r="2.4" /><circle cx="74" cy="80.5" r="3.2" /><circle cx="76" cy="88" r="1.9" /><circle cx="82.5" cy="84.5" r="2.3" /></g>
                <g transform="translate(73 54) rotate(28 30 30) scale(.52)"><Caffeine /></g>
              </Fig>
            </span>
          </Plate>
        </div>
      </section>
      <section id="room">
        <Room>
          <At x={34} y={12} w={56}><Fig><Caffeine /></Fig></At>
          <At x={104} y={8} w={92}><Fig><Toast /></Fig></At>
          <At x={196} y={5} w={88}><Fig><Monday /></Fig></At>
          <At x={300} y={13} w={60}><Fig><Paybee /></Fig></At>
        </Room>
      </section>
    </div>
  );
}
