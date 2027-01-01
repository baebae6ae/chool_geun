/** 작은 친구들 그림. `npm run finds`로 public/fur/pal에 구워 둔다 (앱에는 구운 그림만 들어간다) */
import type { ReactNode } from 'react';
import { mix, type RGB } from '../components/hamster/color';
import { INK } from '../components/hamster/gear';
import { Eye, Eyes, Foot, Mouth } from '../components/hamster/HamsterSprite';
import { lookOf, type Look } from '../components/hamster/looks';
import { bakeFur, smooth, type FurSpec } from './fur';
import { furSpecs } from './furSpecs';

export const me = lookOf('hamster', 'natural');
export const LINEP = { stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const PINK: RGB = [255, 140, 140];
export const ell = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.hypot((x - cx) / rx, (y - cy) / ry);
export const soft = (d: number, a = 0.5, b = 1.1) => 1 - smooth(a, b, d);
export const cheeks = (k: RGB, x: number, y: number, cy: number, dx = 24, a = 0.55) => mix(k, PINK, soft(ell(Math.abs(x - 60), y, dx, cy, 7.5, 5), 0.05) * a);

/** 털 한 덩어리 친구의 기본 설정 */
export const blob = (o: Partial<FurSpec> & Pick<FurSpec, 'path' | 'center' | 'color' | 'shade' | 'ink'>): FurSpec => ({
  box: [0, 0, 120, 120], light: [255, 250, 236], line: 0.95,
  flow: (x, y) => { const dx = x - o.center[0], dy = y - o.center[1] + 6, d = Math.hypot(dx, dy) || 1; return Math.atan2(dy / d + 0.25, dx / d); },
  len: (x, y) => 2.6 + smooth(6, 30, Math.hypot(x - o.center[0], y - o.center[1])) * 3.4,
  far: (x, y) => Math.hypot(x - o.center[0], y - o.center[1] + 6),
  tuft: () => 3.1, seed: 11, ...o,
});
const cache = new Map<string, string>();
export const Baked = ({ id, spec }: { id: string; spec: () => FurSpec }) => {
  const s = spec();
  if (!cache.has(id)) cache.set(id, bakeFur(s, 8, 'image/png'));
  const [x, y, w, h] = s.box;
  return <image href={cache.get(id)} x={x} y={y} width={w} height={h} />;
};
export const Shadow = ({ rx = 32, y = 108.5 }) => <ellipse cx="60" cy={y} rx={rx} ry="3.6" fill="#784f32" opacity=".15" />;
export const Paw = ({ x, y, c, ink, r = 4 }: { x: number; y: number; c: string; ink: string; r?: number }) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.9} fill={c} stroke={ink} strokeWidth="1.1" />;

/** z: 눈을 감은 그림 (깜빡일 때) */
type P = { z?: boolean };

/* ───────── 작은 친구들 ───────── */

/** 월급이: 월급날에만 와서 인사하자마자 봇짐 메고 떠난다 */
export function Paybee({ z }: P) {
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
          <Eyes sp="hamster" kind={z ? 'closed' : 'happy'} cx={60} y={60} />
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
export function Monday({ z }: P) {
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
            {!z && <Eye sp="hamster" x={x} y={68} />}
            <path d={`M${x - 5.4} 67.8 q-.4 -6.6 5.4 -6.6 q5.8 0 5.4 6.6 q-5.4 1.2 -10.8 0z`} fill="#8e9ab3" /><path d={`M${x - 6.6} 67.6 q6.6 1.5 13.2 0`} stroke="#3b3a4c" strokeWidth="2.3" fill="none" />
            <path d={`M${x - 4.6} 76 q4.6 2.6 9.2 0`} stroke="#66718f" strokeWidth="1.5" fill="none" />
          </g>
        ))}
        <ellipse cx="60" cy="72.6" rx="3" ry="2.1" fill="#5d5a72" />
        <path d="M52.5 82 q3.6 -4.2 7.5 -1.4 q3.9 -2.8 7.5 1.4" stroke="#4b4a60" strokeWidth="2" fill="none" />
        <Paw x={33} y={97} c="#b9c3d4" ink="#4a5268" r={5} /><Paw x={87} y={97} c="#b9c3d4" ink="#4a5268" r={5} />
      </g>
      <Drop x={15} y={88} /><Drop x={106} y={82} s={1.2} /><Drop x={99} y={52} s={0.8} />
      {(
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
export function Caffeine({ z }: P) {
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
            <circle cx={x + (i ? -1.6 : 1.6)} cy="61.6" r={z ? 1.9 : 3.3} fill="#3b221a" />{!z && <circle cx={x + (i ? -2.6 : 0.6)} cy="60.4" r="1.1" fill="#fff" />}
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

const J = { fontFamily: 'Jua', stroke: 'none', textAnchor: 'middle' as const };
const look = (ink: string, skin: string): Look => ({ ...me, ink, foot: skin, paw: skin });

/** 넵: 대답이 먼저 나가는 말풍선 */
export function Yes({ z }: P) {
  const v = look('#8f6a1e', '#ffd9a0');
  return (
    <>
      <Shadow rx={34} />
      <Foot v={v} x={52} y={107} /><Foot v={v} x={80} y={107} />
      <Baked id="yes" spec={() => blob({
        path: 'M64 30 C90 30 106 44 106 65 C106 88 90 102 64 103 C55 103 48 102 42 99 C35 104 25 106 16 104 C23 99 27 94 27 88 C23 82 21 74 21 65 C21 44 38 30 64 30Z', center: [62, 68], shade: [222, 150, 40], ink: [138, 98, 30],
        color: (x, y) => cheeks(mix(mix([255, 226, 104], [255, 206, 76], smooth(58, 34, y) * 0.7), [255, 246, 206], soft(ell(x, y, 62, 71, 11, 7)) * 0.9), x - 2, y, 71, 25),
      })} />
      <g strokeLinecap="round" strokeLinejoin="round">
        {z ? <Eyes sp="hamster" kind="closed" cx={62} y={64} /> : <Eyes sp="hamster" kind="resolve" cx={62} y={64} />}
        <g transform="translate(62 70)"><Mouth sp="hamster" kind="shout" /></g>
        <text x="63" y="99" fontSize="15" fill="#8f5a1a" {...J}>넵!</text>
        <Paw x={41} y={88} c="#ffd9a0" ink="#8f6a1e" r={4.8} />
        {/* 경례 */}
        <g transform="translate(91 72) rotate(-150) scale(.82)"><Baked id="yes-arm" spec={() => ({ ...furSpecs(me).arm!, color: () => [255, 218, 92], shade: [222, 150, 40], ink: [138, 98, 30] })} /></g>
        <Paw x={97.6} y={54} c="#ffd9a0" ink="#8f6a1e" r={4.8} />
      </g>
      <Drop x={109} y={42} s={1.1} /><Drop x={113} y={56} s={0.8} /><Drop x={17} y={46} />
    </>
  );
}

/** 칼퇴: 여섯 시에 이미 없다 */
export function Leaver({ z }: P) {
  const v = look('#3d6b73', '#ffd0b4');
  return (
    <>
      <Shadow rx={26} />
      <g stroke="#9bc7cc" strokeWidth="2.6" strokeLinecap="round" fill="none"><path d="M6 52 h15 M2 66 h17 M8 80 h12" /></g>
      <g fill="#fff6e3" stroke="#c9a77c" strokeWidth="1.2"><circle cx="17" cy="103" r="5" /><circle cx="9" cy="99" r="3.2" /><circle cx="26" cy="105" r="2.8" /></g>
      <g transform="rotate(13 62 100)">
        {/* 뒤로 날리는 가방 */}
        <g {...LINEP} transform="translate(24 70) rotate(-24)">
          <path d="M-7 -9 q0 -6 7 -6 q7 0 7 6" fill="none" strokeWidth="2.6" />
          <rect x="-14" y="-9" width="28" height="20" rx="4" fill="#b9774a" /><path d="M-14 -1 h28" fill="none" stroke="#7f4c2d" strokeWidth="1.5" /><rect x="-3.4" y="-3.6" width="6.8" height="5.6" rx="1.4" fill="#ffd76a" strokeWidth="1.2" />
        </g>
        <g transform="rotate(38 46 100)"><Foot v={v} x={44} y={104} /></g>
        <g transform="rotate(-30 82 98)"><Foot v={v} x={84} y={98} /></g>
        <Baked id="off" spec={() => blob({
          path: 'M64 30 C84 30 98 45 98 66 C98 87 84 100 64 100 C44 100 30 87 30 66 C30 45 44 30 64 30Z', center: [64, 65], shade: [52, 132, 140], ink: [44, 92, 100], light: [226, 255, 252], paleShade: [120, 186, 188],
          color: (x, y) => cheeks(mix(mix([142, 218, 214], [104, 192, 194], smooth(56, 32, y) * 0.7), [232, 252, 248], soft(ell(x, y, 66, 69, 11, 7)) * 0.9), x - 6, y, 69, 23),
        })} />
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M33 47 Q64 34 95 47 L96.6 53.4 Q64 40 31.4 53.4Z" fill="#fffaf0" stroke={INK} strokeWidth="1.5" /><path d="M62 38.8 l4 .2 .4 6.6 -4.6 -.2z" fill="#e9605a" />
          <path d="M33 50 q-10 -3 -15 2 M32.4 52 q-8 2 -11 8" stroke={INK} strokeWidth="4" fill="none" /><path d="M33 50 q-10 -3 -15 2 M32.4 52 q-8 2 -11 8" stroke="#fffaf0" strokeWidth="1.8" fill="none" />
          <Eyes sp="hamster" kind={z ? 'closed' : 'resolve'} cx={66} y={62} />
          <g transform="translate(66 67)"><Mouth sp="hamster" kind="smile" /></g>
          {/* 배꼽시계: 정각 여섯 시 */}
          <circle cx="64" cy="88" r="9.6" fill="#fffdf6" stroke="#3d6b73" strokeWidth="1.7" /><path d="M64 81.6 v12.6" stroke="#3b221a" strokeWidth="1.9" /><circle cx="64" cy="88" r="1.5" fill="#e9605a" />
          <Paw x={44} y={80} c="#ffd0b4" ink="#3d6b73" r={4.6} /><Paw x={90} y={76} c="#ffd0b4" ink="#3d6b73" r={4.6} />
        </g>
      </g>
    </>
  );
}

/** 최종: 진짜 마지막 파일 (아님) */
export function Final({ z }: P) {
  const v = look('#8a7a6a', '#ffcdb8');
  const note = (x: number, y: number, r: number, c: string, t: string, w: number) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d={`M${-w / 2} -6.6 H${w / 2} V3.6 l-3 3 H${-w / 2}Z`} fill={c} stroke={INK} strokeWidth="1.1" /><path d={`M${w / 2} 3.6 h-3 v3`} fill="none" stroke={INK} strokeWidth="1" />
      <text y="3.2" fontSize="8.6" fill="#5a3a2c" {...J}>{t}</text>
    </g>
  );
  return (
    <>
      <Shadow rx={34} />
      <Foot v={v} x={47} y={107} /><Foot v={v} x={74} y={107} />
      <g transform="rotate(-3 60 66)">
        <Baked id="final" spec={() => blob({
          path: 'M34 24 L76 24 L96 44 L97 96 C97 101 94 104 89 104 L32 104 C27 104 24 101 24 96 L25 33 C25 27 28 24 34 24Z', center: [60, 64], shade: [190, 176, 160], ink: [126, 110, 94], paleShade: [206, 194, 180],
          color: (x, y) => cheeks(mix([255, 253, 246], [246, 240, 228], smooth(50, 100, y)), x, y, 70, 24, 0.42), len: () => 3.4, tuft: () => 2,
        })} />
        <path d="M76 23 L97 45 L80 46 Q76.4 46 76 42Z" fill="#e9dfcd" stroke="#8a7a6a" strokeWidth="1.5" strokeLinejoin="round" />
        {note(44, 31, -7, '#ffe27a', '최종', 24)}{note(52, 43.6, 3, '#ffb9c4', '진짜최종', 39)}
      </g>
      <g strokeLinecap="round" strokeLinejoin="round">
        <Eyes sp="hamster" kind={z ? 'closed' : 'rotten'} cx={60} y={66} />
        <g transform="translate(60 72)"><Mouth sp="hamster" kind="wavy" /></g>
      </g>
      {note(60, 92, -4, '#b9e6c4', '이게진짜최종', 54)}
      <Paw x={33} y={86} c="#ffcdb8" ink="#8a7a6a" r={4.6} /><Paw x={88} y={85} c="#ffcdb8" ink="#8a7a6a" r={4.6} />
    </>
  );
}

/** 회의: 돌고 돌아 제자리인 달팽이 */
export function Meeting({ z }: P) {
  return (
    <>
      <ellipse cx="62" cy="108" rx="48" ry="3.8" fill="#784f32" opacity=".15" />
      <Baked id="meet-body" spec={() => blob({
        box: [0, 40, 124, 76], path: 'M28 54 C42 52 50 64 51 82 C70 92 96 90 116 101 C120 105 116 108 108 108 L26 108 C13 108 7 98 7 82 C7 66 14 55 28 54Z', center: [32, 86], shade: [200, 150, 110], ink: [132, 96, 74],
        color: (x, y) => { const k = mix(mix([255, 232, 204], [250, 214, 180], smooth(74, 56, y) * 0.5), [255, 250, 240], soft(ell(x, y, 29, 84, 9, 6)) * 0.9); return mix(k, PINK, soft(ell(Math.abs(x - 29), y, 15, 86, 6, 4), 0.05) * 0.5); },
        len: () => 3.6, tuft: () => 2.3,
      })} />
      <Baked id="meet-shell" spec={() => blob({
        path: 'M76 22 C97 22 113 38 113 60 C113 82 97 97 76 97 C55 97 40 82 40 60 C40 38 55 22 76 22Z', center: [76, 60], shade: [112, 84, 160], ink: [92, 70, 132], light: [244, 236, 255], paleShade: [176, 156, 210],
        color: (x, y) => {
          const r = Math.hypot(x - 76, y - 60), a = Math.atan2(y - 60, x - 76);
          const t = (((r / 11.5 - a / (Math.PI * 2)) % 1) + 1) % 1;
          return mix([206, 186, 240], [142, 112, 200], 1 - smooth(0.16, 0.3, Math.abs(t - 0.5)));
        },
        flow: (x, y) => Math.atan2(y - 60, x - 76) + 1.25, far: (x, y) => Math.hypot(x - 76, y - 60), len: () => 4.2, tuft: () => 2.8,
      })} />
      <g strokeLinecap="round" strokeLinejoin="round">
        {[[20, 40, 23, 60], [40, 38, 35, 60]].map(([x, y, bx, by]) => (
          <g key={x}>
            <path d={`M${bx} ${by} Q${bx} ${y + 12} ${x} ${y}`} stroke="#84604a" strokeWidth="7" fill="none" /><path d={`M${bx} ${by} Q${bx} ${y + 12} ${x} ${y}`} stroke="#ffe3c6" strokeWidth="4.4" fill="none" />
            <circle cx={x} cy={y} r="8.6" fill="#fffdf8" stroke="#84604a" strokeWidth="1.6" />
            {!z && <circle cx={x + 1} cy={y + 2.6} r="3.2" fill="#3b221a" />}
            <path d={z ? `M${x - 8.6} ${y} a8.6 8.6 0 1 0 17.2 0 a8.6 8.6 0 1 0 -17.2 0z` : `M${x - 8.6} ${y} a8.6 8.6 0 0 1 17.2 0z`} fill="#f6cfa8" stroke="#84604a" strokeWidth="1.6" />
            {z && <path d={`M${x - 6} ${y + 2} q6 3.4 12 0`} stroke="#84604a" strokeWidth="1.8" fill="none" />}
          </g>
        ))}
        <path d="M24.5 84.5 q2 -2.4 4.5 0 q2.5 2.4 4.5 0" stroke="#6a4636" strokeWidth="1.8" fill="none" />
      </g>
      {/* 아까 한 얘기 */}
      <g strokeLinejoin="round"><path d="M92 4 h22 q5 0 5 5 v6 q0 5 -5 5 h-13 l-6 5 v-5 q-7 0 -7 -5 v-6 q0 -5 4 -5z" fill="#fffdf6" stroke={INK} strokeWidth="1.5" /><g fill={INK}><circle cx="96.6" cy="12" r="1.7" /><circle cx="103.4" cy="12" r="1.7" /><circle cx="110.2" cy="12" r="1.7" /></g></g>
    </>
  );
}

/** 사직서: 늘 품속에만 있다 */
export function Resign({ z }: P) {
  const v = look('#2c3350', '#ffcdb8');
  return (
    <>
      <Shadow rx={38} />
      <Foot v={v} x={46} y={107} /><Foot v={v} x={74} y={107} />
      <g transform="rotate(4 60 60)">
        <Baked id="quit" spec={() => blob({
          path: 'M32 12 L88 12 C92 12 94 14 94 18 L94 88 L26 88 L26 18 C26 14 28 12 32 12Z', center: [60, 50], shade: [204, 184, 158], ink: [134, 112, 92], paleShade: [214, 198, 176],
          color: (x, y) => cheeks(mix([255, 253, 247], [248, 240, 226], smooth(20, 80, y)), x, y, 53, 24, 0.5), len: () => 3.2, tuft: () => 1.9,
        })} />
        <text x="60" y="34" fontSize="17" fill="#4a3a34" letterSpacing="1.5" {...J}>사직서</text>
        <g strokeLinecap="round" strokeLinejoin="round">
          {z ? <Eyes sp="hamster" kind="closed" cx={60} y={48} /> : <Eyes sp="hamster" kind="open" cx={60} y={48} />}
          {!z && <path d="M34.5 41.4 q5 -3.4 9 -1.4 M85.5 41.4 q-5 -3.4 -9 -1.4" stroke="#4a3a34" strokeWidth="1.7" fill="none" />}
          <g transform="translate(60 52.6)"><Mouth sp="hamster" kind="w" /></g>
        </g>
      </g>
      {/* 양복 안주머니 */}
      <path d="M17 64 Q60 70 103 64 L101 92 Q100 106 86 106 H34 Q20 106 19 92Z" fill="#47507a" stroke="#2c3350" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M17 64 Q60 70 103 64 L102.6 73 Q60 79 17.6 73Z" fill="#59639a" stroke="#2c3350" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M25 78 L26.6 92 Q27.4 99.6 35 99.6 H85 Q92.6 99.6 93.4 92 L95 78" fill="none" stroke="#aab4e6" strokeWidth="1.4" strokeDasharray="3.4 3" strokeLinecap="round" />
      <circle cx="60" cy="86" r="4.6" fill="#ffd76a" stroke="#2c3350" strokeWidth="1.5" /><path d="M58.4 84.6 h.01 M61.6 84.6 h.01 M58.4 87.6 h.01 M61.6 87.6 h.01" stroke="#2c3350" strokeWidth="1.5" strokeLinecap="round" />
      <Paw x={37} y={67.4} c="#ffcdb8" ink="#86705c" r={4.8} /><Paw x={84} y={67.4} c="#ffcdb8" ink="#86705c" r={4.8} />
    </>
  );
}

/** 멘탈: 금은 갔지만 안 깨졌다 */
export function Mental({ z }: P) {
  const v = look('#a8566a', '#ffd0cc');
  return (
    <>
      <Shadow rx={28} />
      <Foot v={v} x={49} y={106.5} /><Foot v={v} x={71} y={106.5} />
      <Baked id="mental" spec={() => blob({
        path: 'M60 40 C66 26 88 22 99 36 C110 51 103 72 84 89 C74 98 66 103 60 104 C54 103 46 98 36 89 C17 72 10 51 21 36 C32 22 54 26 60 40Z', center: [60, 66], shade: [222, 104, 128], ink: [160, 78, 98], light: [255, 246, 246],
        color: (x, y) => cheeks(mix(mix([255, 176, 190], [250, 146, 168], smooth(60, 28, y) * 0.6), [255, 232, 232], soft(ell(x, y, 60, 69, 11, 7)) * 0.9), x, y, 69, 25, 0.6),
      })} />
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M81 25 l-6 8 7 5 -6 8 5 5" stroke="#a8566a" strokeWidth="2.4" fill="none" /><path d="M75 33 l-5 1.6 M76 46 l-4.6 2" stroke="#a8566a" strokeWidth="1.6" fill="none" />
        <g transform="translate(36 41) rotate(-24)" {...LINEP} strokeWidth="1.3"><rect x="-12" y="-4.8" width="24" height="9.6" rx="4.8" fill="#f8d3a0" /><rect x="-4" y="-4.8" width="8" height="9.6" fill="#fbe6c8" /><path d="M-8.6 -1.4 h.01 M-8.6 1.6 h.01 M8.6 -1.4 h.01 M8.6 1.6 h.01" strokeWidth="1.5" /></g>
        {z ? <Eyes sp="hamster" kind="closed" cx={60} y={62} /> : (
          <>
            <Eyes sp="hamster" kind="open" cx={60} y={62} />
            <path d="M36 67.4 q5 3.4 10 0 M74 67.4 q5 3.4 10 0" stroke="#7cc4f2" strokeWidth="2.6" fill="none" />
            <path d="M35.6 54.4 q5 -4.4 10 -2.6 M84.4 54.4 q-5 -4.4 -10 -2.6" stroke="#7a3f4e" strokeWidth="1.7" fill="none" />
          </>
        )}
        <g transform="translate(60 66.6)"><Mouth sp="hamster" kind="wavy" /></g>
        {/* 괜찮다는 엄지 */}
        <Paw x={37} y={86} c="#ffd0cc" ink="#a8566a" r={4.6} />
        <g transform="translate(92 80)" stroke="#a8566a" strokeWidth="1.3" fill="#ffd0cc"><path d="M-2.6 -4 q-.8 -7 2.6 -7 q3 0 2.6 7z" /><ellipse rx="5.4" ry="5" /></g>
      </g>
      <path d="M8 62 q-3 4 0 8 M3 64 q-2 2.4 0 5 M112 62 q3 4 0 8 M117 64 q2 2.4 0 5" stroke="#e58aa0" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </>
  );
}

/** 법카: 남의 돈으로 호탕하다 */
export function Card({ z }: P) {
  const v = look('#2b2e48', '#ffcdb8');
  return (
    <>
      <Shadow rx={38} />
      <Foot v={v} x={45} y={107} /><Foot v={v} x={76} y={107} />
      <g transform="rotate(-5 60 66)">
        <Baked id="card" spec={() => blob({
          path: 'M20 32 L100 32 C106 32 109 35 109 41 L109 93 C109 99 106 102 100 102 L20 102 C14 102 11 99 11 93 L11 41 C11 35 14 32 20 32Z', center: [60, 67], shade: [34, 38, 78], ink: [34, 36, 64], light: [190, 198, 255], paleShade: [70, 76, 130],
          color: (x, y) => cheeks(mix(mix([92, 100, 172], [66, 72, 138], smooth(34, 100, y)), [40, 42, 74], (1 - smooth(5.4, 6.6, Math.abs(y - 44)))), x, y, 78, 29, 0.35), flow: () => 0.35, far: (x) => x, len: () => 3.6, tuft: () => 2.1,
        })} />
        <g strokeLinejoin="round" stroke={INK} strokeWidth="1.3">
          <rect x="19" y="84" width="16" height="12" rx="2.6" fill="#ffd76a" /><path d="M19 90 h5 M30 90 h5 M24 84 v12 M30 84 v12" fill="none" strokeWidth="1" />
          <text x="86" y="95" fontSize="12" fill="#ffe28c" {...J}>법인</text>
        </g>
      </g>
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M29 62 Q60 53 91 57" stroke="#1d1d2b" strokeWidth="3" fill="none" />
        <path d="M33 61 h21 q2 0 1.6 3 q-1.6 11 -11 11 q-10 0 -12 -10 q-.6 -4 .4 -4z M64 59 h21 q2 0 1.6 3 q-1.6 11 -11 11 q-10 0 -12 -10 q-.6 -4 .4 -4z" fill="#26263a" stroke="#14141f" strokeWidth="1.6" />
        {z ? <path d="M66 60 l15 11 M70 59.6 l9 7" stroke="#fff" strokeWidth="2" opacity=".9" /> : <path d="M37 64 l7 7 M42 63.4 l4 4 M68 62 l7 7 M73 61.4 l4 4" stroke="#9fb0ff" strokeWidth="1.8" opacity=".85" />}
        <path d="M52 80.4 q9 6 19 -1.6 q-.8 9 -9 9.2 q-8 0 -10 -7.6z" fill="#fff" stroke={INK} strokeWidth="1.6" /><path d="M58 82.6 v4.4 M64 82.4 v4.6" stroke={INK} strokeWidth="1" />
        <Paw x={17} y={74} c="#ffcdb8" ink="#2b2e48" r={5} />
        {/* 내가 쏜다 */}
        <g transform="translate(110 58)" stroke="#2b2e48" strokeWidth="1.3" fill="#ffcdb8"><path d="M-2 -3 l-1 -9 q2.4 -3 4.6 0 l.6 9z" /><ellipse rx="5.4" ry="5" /></g>
        <g fill="#ffd23c" stroke="#a87418" strokeWidth="1"><path d="M102 24 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" /><path d="M14 20 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" /></g>
      </g>
    </>
  );
}

/** 점심: 하루 중 제일 중요한 일정 */
export function Lunch({ z }: P) {
  const v = look('#5a7396', '#ffcdb8');
  return (
    <>
      <Shadow rx={32} />
      <Foot v={v} x={47} y={107} s={0.95} /><Foot v={v} x={73} y={107} s={0.95} />
      <path d="M92 20 L78 62 M102 24 L84 62" stroke="#7c4a28" strokeWidth="5" strokeLinecap="round" /><path d="M92 20 L78 62 M102 24 L84 62" stroke="#c98a52" strokeWidth="2.8" strokeLinecap="round" />
      <Baked id="lunch" spec={() => blob({
        path: 'M60 26 C84 26 102 42 103 66 C103 80 90 86 60 86 C30 86 17 80 17 66 C18 42 36 26 60 26Z', center: [60, 60], shade: [206, 190, 168], ink: [134, 116, 98], paleShade: [222, 208, 188],
        color: (x, y) => cheeks(mix([255, 255, 252], [250, 246, 236], smooth(40, 80, y)), x, y, 64, 25, 0.55),
        flow: (x, y) => x * 2.1 + y * 1.7, len: () => 4.6, tuft: (x) => 2.6 + Math.sin(x * 1.3) * 0.9,
      })} />
      {/* 계란프라이 모자 */}
      <path d="M36 30 C32 20 44 14 54 17 C62 9 78 12 80 20 C90 22 90 32 80 34 C76 40 66 36 60 37 C50 42 38 38 36 30Z" fill="#fffef8" stroke={INK} strokeWidth="1.6" /><circle cx="61" cy="25" r="8" fill="#ffc23a" stroke="#c98a1e" strokeWidth="1.4" /><path d="M56.4 22.6 q2 -3.4 5.4 -3.4" stroke="#fff3c0" strokeWidth="1.9" strokeLinecap="round" fill="none" />
      <g strokeLinecap="round" strokeLinejoin="round">
        <Eyes sp="hamster" kind={z ? 'closed' : 'open'} cx={60} y={56} />
        <g transform="translate(60 60.6)"><Mouth sp="hamster" kind="smile" /></g>
        <path d="M68 70.6 q2 1.4 1.2 4.4 q-1.6 1.4 -2.6 -.4z" fill="#bfe3fb" stroke="#6c9cc4" strokeWidth=".9" />
        <circle cx="39" cy="68.6" r="1.7" fill="#fff" stroke="#cbb79a" strokeWidth=".8" />
      </g>
      <path d="M13 72 H107 Q105 95 86 103 Q82 106 76 106 H44 Q38 106 34 103 Q15 95 13 72Z" fill="#f4f8fd" stroke="#5a7396" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M13.6 77 H106.4 Q105.6 82 103.6 86 H16.4 Q14.4 82 13.6 77Z" fill="#7fb0e2" /><g fill="#f4f8fd">{[24, 36, 48, 60, 72, 84, 96].map((x) => <path key={x} d={`M${x - 3.4} 81.6 l3.4 -3 3.4 3 -3.4 3z`} />)}</g>
      <path d="M22 91 Q26 97 33 100" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <Paw x={31} y={74} c="#ffcdb8" ink="#86705c" r={4.8} /><Paw x={89} y={74} c="#ffcdb8" ink="#86705c" r={4.8} />
    </>
  );
}

/** 눈치: 남들이 일어나나 보는 중 */
export function Peek({ z }: P) {
  return (
    <>
      <ellipse cx="60" cy="108.5" rx="44" ry="3.6" fill="#784f32" opacity=".15" />
      <Baked id="peek" spec={() => blob({
        path: 'M60 18 C84 18 98 34 98 57 C98 80 84 94 60 94 C36 94 22 80 22 57 C22 34 36 18 60 18Z', center: [60, 54], shade: [92, 138, 70], ink: [74, 104, 58], light: [246, 255, 226], paleShade: [150, 184, 120],
        color: (x, y) => cheeks(mix(mix([176, 214, 132], [146, 192, 104], smooth(48, 20, y) * 0.7), [232, 246, 206], soft(ell(x, y, 60, 60, 12, 8)) * 0.8), x, y, 59, 27, 0.42),
      })} />
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 19 q-3 -10 -12 -9 q1 9 12 9z M60 19 q2 -12 13 -11 q0 11 -13 11z" fill="#8cc464" stroke="#4c6b3c" strokeWidth="1.5" />
        {[43, 77].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="48" rx="10.4" ry="11.4" fill="#fffdf8" stroke="#3b4a2e" strokeWidth="1.7" />
            {z ? <><ellipse cx={x} cy="48" rx="10.4" ry="11.4" fill="#a8d07c" stroke="#3b4a2e" strokeWidth="1.7" /><path d={`M${x - 8} 50 q8 4.6 16 0`} stroke="#3b4a2e" strokeWidth="2" fill="none" /></> : <><circle cx={x + 5} cy="49" r="4.6" fill="#3b221a" /><circle cx={x + 3.6} cy="47" r="1.5" fill="#fff" /></>}
          </g>
        ))}
        <path d="M34 32 q7 -4 13 -1 M86 29 q-7 -4.6 -13 -.6" stroke="#3b4a2e" strokeWidth="2" fill="none" />
      </g>
      {/* 사무실 파티션 */}
      <rect x="10" y="66" width="100" height="41" rx="5" fill="#cfd8e6" stroke="#5f6f8a" strokeWidth="1.9" /><rect x="15" y="73" width="90" height="29" rx="3" fill="#b4c2d8" /><rect x="10" y="66" width="100" height="6" rx="3" fill="#eef2f8" stroke="#5f6f8a" strokeWidth="1.5" />
      <g strokeLinejoin="round"><path d="M68 78 h20 v15 l-4.6 4.6 h-15.4z" fill="#ffe27a" stroke={INK} strokeWidth="1.2" /><text x="78" y="91" fontSize="9.6" fill="#5a3a2c" {...J}>5:59</text><path d="M28 79 l17 -1 1 17 -17 1z" fill="#ffc4cc" stroke={INK} strokeWidth="1.2" /><path d="M32 84 l9 -.6 M32.4 88 l9 -.6 M32.6 92 l5 -.3" stroke="#a8566a" strokeWidth="1.3" strokeLinecap="round" /></g>
      <Paw x={37} y={66.6} c="#ffd6b8" ink="#4c6b3c" r={5.2} /><Paw x={83} y={66.6} c="#ffd6b8" ink="#4c6b3c" r={5.2} />
      <Drop x={104} y={40} s={1.1} />
    </>
  );
}

/** 연차: 찾지 마세요 */
export function DayOff({ z }: P) {
  const v = look('#b0603c', '#ffdcbc');
  return (
    <>
      <Shadow rx={34} />
      <Foot v={v} x={46} y={107} /><Foot v={v} x={74} y={107} />
      <Baked id="leave" spec={() => blob({
        path: 'M60 30 C82 30 96 46 97 68 C98 92 84 105 60 105 C36 105 22 92 23 68 C24 46 38 30 60 30Z', center: [60, 67], shade: [226, 116, 74], ink: [160, 86, 56], light: [255, 246, 230],
        color: (x, y) => cheeks(mix(mix([255, 176, 132], [252, 148, 104], smooth(58, 30, y) * 0.6), [255, 236, 214], soft(ell(x, y, 60, 69, 11, 7)) * 0.9), x, y, 69, 25, 0.55),
      })} />
      <g strokeLinecap="round" strokeLinejoin="round">
        <Eyes sp="hamster" kind={z ? 'happy' : 'closed'} cx={60} y={62} />
        <g transform="translate(60 67)"><Mouth sp="hamster" kind="smile" /></g>
        {/* 밀짚모자와 선글라스 */}
        <path d="M17 42 Q60 22 103 42 Q100 51 60 46 Q20 51 17 42Z" fill="#f7d58a" stroke="#a9762e" strokeWidth="1.7" />
        <path d="M33 37 Q35 11 60 11 Q85 11 87 37 Q60 29 33 37Z" fill="#fbe0a0" stroke="#a9762e" strokeWidth="1.7" /><path d="M33.4 36.6 Q34 31 35 27.4 Q60 20 85 27.4 Q86 31 86.6 36.6 Q60 28.6 33.4 36.6Z" fill="#e9605a" stroke="#a9762e" strokeWidth="1.3" />
        <path d="M42 18 q6 -3 12 -3.4 M66 15 q8 1 11 5" stroke="#d2a44c" strokeWidth="1.3" fill="none" />
        {/* 튜브 */}
        <path d="M14 86 C14 76 34 78 60 78 C86 78 106 76 106 86 C106 99 86 103 60 103 C34 103 14 99 14 86Z" fill="#fffdf8" stroke={INK} strokeWidth="1.8" />
        <g fill="#58b4e4"><path d="M24 79.6 l14 -1.4 -3 23 q-9 -1.6 -14 -5z M52 78 h16 l1 25 h-18z M82 78.2 l14 1.4 3 16.6 q-5 3.4 -14 5z" /></g>
        <path d="M14 86 C14 76 34 78 60 78 C86 78 106 76 106 86 C106 99 86 103 60 103 C34 103 14 99 14 86Z" fill="none" stroke={INK} strokeWidth="1.8" /><path d="M22 84 Q38 81.4 60 81.6" stroke="#fff" strokeWidth="2.4" opacity=".8" fill="none" />
        <Paw x={33} y={79} c="#ffdcbc" ink="#b0603c" r={4.8} />
        {/* 주스 */}
        <g transform="translate(97 66) rotate(8)" {...LINEP} strokeWidth="1.4"><path d="M3 -9 l5 -12 5 1" fill="none" stroke="#e9605a" strokeWidth="2.6" /><path d="M-8 -9 h17 l-2.6 20 h-11.8z" fill="#fff8e0" /><path d="M-7.4 -4 h15.8 l-2 15 h-11.8z" fill="#ffb03c" stroke="none" /><path d="M-8 -9 h17 l-2.6 20 h-11.8z" fill="none" /><circle cx="-7" cy="-10" r="5" fill="#ffd76a" /></g>
        <Paw x={92} y={74} c="#ffdcbc" ink="#b0603c" r={4.8} />
      </g>
    </>
  );
}

/** 그림 id는 domain/finds.ts의 친구 id와 같다 */
export const PAL_ART: Record<string, (p: P) => ReactNode> = {
  pay: Paybee, mon: Monday, caf: Caffeine, yes: Yes, off: Leaver, final: Final, meet: Meeting, quit: Resign, mental: Mental, card: Card, lunch: Lunch, peek: Peek, leave: DayOff,
};
