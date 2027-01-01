/** ?finds — 작은 친구들과 이상한 옷 그림 모아 보기. ?finds&bake 는 앱에 넣을 그림을 굽는다 (`npm run finds`) */
import { type ReactNode } from 'react';
import { HOLE, SHELL, VIEW_BOX, type View } from '../components/hamster/costume';
import { HamsterSprite, type Pose } from '../components/hamster/HamsterSprite';
import { DEFAULT_CUSTOM } from '../domain/customization';
import type { Customization } from '../domain/types';
import { smooth } from './fur';
import { Baked, blob, LINEP, PAL_ART } from './palArt';
import './finds.css';

/** 정해진 자리 흔들림 */
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v); };

/** 얼굴 구멍이 뚫린 껍데기: 구멍 가장자리엔 두께와 그늘 */
function Holed({ id, view, edge, children }: { id: 'onigiri' | 'toast'; view: View; edge: string; children: ReactNode }) {
  const [w, h] = VIEW_BOX[view], d = SHELL[id]![view], [cx, cy, rx, ry] = HOLE[view], k = `${id}-${view}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="fd-fig" data-bake={`wear/${k}`} data-w={w * 4}>
      <defs>
        <clipPath id={`${k}-c`}><path d={d} /></clipPath>
        <mask id={`${k}-m`}><rect x="-5" y="-5" width={w + 10} height={h + 10} fill="#fff" /><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" /></mask>
      </defs>
      <g mask={`url(#${k}-m)`}>
        {children}
        <g clipPath={`url(#${k}-c)`}><ellipse cx={cx} cy={cy} rx={rx + 1.6} ry={ry + 1.6} fill="none" stroke={edge} strokeWidth="3.4" opacity=".45" /></g>
        <path d={d} fill="none" stroke={id === 'toast' ? '#7c4a28' : '#a78a68'} strokeWidth="1.8" strokeLinejoin="round" />
      </g>
      <g clipPath={`url(#${k}-c)`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={edge} strokeWidth="1.5" /></g>
    </svg>
  );
}

const NORI: Record<View, number> = { front: 92, side: 80, loaf: 87 };
export function Onigiri({ view }: { view: View }) {
  const [w, h] = VIEW_BOX[view], n = NORI[view];
  return (
    <Holed id="onigiri" view={view} edge="#a78a68">
      <defs>
        <radialGradient id={`rice-${view}`} cx=".4" cy=".3" r=".85"><stop offset="0" stopColor="#fffefb" /><stop offset=".7" stopColor="#f8f2e6" /><stop offset="1" stopColor="#e6d9c3" /></radialGradient>
        <linearGradient id={`nori-${view}`} x1="0" x2="1"><stop offset="0" stopColor="#4c5f52" /><stop offset=".45" stopColor="#33423a" /><stop offset="1" stopColor="#25302b" /></linearGradient>
      </defs>
      <path d={SHELL.onigiri![view]} fill={`url(#rice-${view})`} />
      <g clipPath={`url(#onigiri-${view}-c)`}>
        {Array.from({ length: 230 }, (_, i) => {
          const x = 4 + rnd(i) * (w - 8), y = 4 + rnd(i + 500) * (n - 4);
          return <ellipse key={i} cx={x} cy={y} rx="3.5" ry="1.7" transform={`rotate(${rnd(i + 900) * 180} ${x} ${y})`} fill={rnd(i + 70) > 0.4 ? '#fffefa' : '#faf4e9'} stroke="#dccdb4" strokeWidth=".55" />;
        })}
        <path d={`M-2 ${n - 3} Q${w / 2} ${n + 4} ${w + 2} ${n - 3} V${h} H-2Z`} fill={`url(#nori-${view})`} stroke="#1f2924" strokeWidth="1.4" />
        {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${8 + rnd(i + 40) * (w - 16)} ${n + 3 + rnd(i + 80) * (h - n - 6)} l${1.5 + rnd(i) * 3} ${rnd(i + 3) - 0.5}`} stroke={i % 3 ? '#5f7566' : '#1d2621'} strokeWidth=".7" opacity=".75" />)}
        <path d={`M14 ${n + 3} q20 3.4 34 3.8`} stroke="#7d9484" strokeWidth="1.6" fill="none" opacity=".6" strokeLinecap="round" />
      </g>
    </Holed>
  );
}

const BUTTER: Record<View, string> = { front: '', side: 'translate(1 1)', loaf: 'translate(22 28) scale(.8 .62)' };
export function Toast({ view }: { view: View }) {
  const [w, h] = VIEW_BOX[view], d = SHELL.toast![view], cy = (h * 0.55).toFixed(1);
  return (
    <Holed id="toast" view={view} edge="#b06f38">
      <defs>
        <linearGradient id={`crust-${view}`} x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stopColor="#dda05c" /><stop offset="1" stopColor="#b26f37" /></linearGradient>
        <radialGradient id={`crumb-${view}`} cx=".42" cy=".4" r=".7"><stop offset="0" stopColor="#fff6dc" /><stop offset=".75" stopColor="#ffe9bd" /><stop offset="1" stopColor="#f3cb8a" /></radialGradient>
      </defs>
      <path d={d} fill={`url(#crust-${view})`} />
      <g transform={`translate(${w / 2} ${cy}) scale(.9 .88) translate(${-w / 2} -${cy})`}>
        <path d={d} fill={`url(#crumb-${view})`} />
        <g clipPath={`url(#toast-${view}-c)`}>{Array.from({ length: 90 }, (_, i) => <ellipse key={i} cx={w * (0.18 + rnd(i + 11) * 0.66)} cy={h * (0.16 + rnd(i + 222) * 0.74)} rx={0.6 + rnd(i) * 1.3} ry={0.5 + rnd(i + 5) * 0.8} fill="#e9bd7c" opacity=".55" />)}</g>
      </g>
      <g {...LINEP} transform={BUTTER[view]}>
        <path d="M43 22 q-1 -6 6 -6 h24 q7 0 6 6 q0 4 -3 4 q0 7 -3.4 7 q-3.4 0 -3.4 -6 h-20 q-6 1 -6.2 -5z" fill="#ffe27a" stroke="#c9962e" />
        <path d="M49 11 l22 -1.5 4.5 7 -1 6 -24 1.4 -4 -6z" fill="#ffd44e" stroke="#c9962e" /><path d="M46.5 17.6 l24 -1.4 5 .3 M70.5 16.2 l-.6 6.6" fill="none" stroke="#c9962e" strokeWidth="1.2" />
        <path d="M52 13.6 l10 -.8" stroke="#fff3b8" strokeWidth="2" />
      </g>
    </Holed>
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


const Plate = ({ name, children }: { name: string; children: ReactNode }) => <figure className="fd-plate">{children}<figcaption>{name}</figcaption></figure>;
const ids = Object.keys(PAL_ART);
const VIEWS: View[] = ['front', 'side', 'loaf'];
const Pal = ({ id, z }: { id: string; z?: boolean }) => {
  const A = PAL_ART[id];
  return <svg viewBox="0 0 120 120" className="fd-fig" data-bake={`pal/${id}${z ? '-z' : ''}`} data-w="300"><A z={z} /></svg>;
};
const Ham = ({ c, pose }: { c: Partial<Customization>; pose: Pose }) => <HamsterSprite custom={{ ...DEFAULT_CUSTOM, ...c }} pose={pose} still />;
const WORN: Partial<Customization>[] = [
  { outfit: 'onigiri' }, { outfit: 'toast' }, { hat: 'toupee' }, { hat: 'egg' }, { hat: 'cone', outfit: 'none' }, { hat: 'plunger', outfit: 'none' }, { hand: 'leek' }, { hand: 'fish' },
  { outfit: 'onigiri', species: 'rabbit' }, { outfit: 'toast', species: 'cat' }, { outfit: 'onigiri', species: 'bird' }, { outfit: 'toast', species: 'lop', hat: 'egg' },
];

export function Finds() {
  if (new URLSearchParams(location.search).has('bake'))
    return (
      <div className="fd-bake">
        {ids.flatMap((id) => [<Pal key={id} id={id} />, <Pal key={`${id}z`} id={id} z />])}
        {VIEWS.flatMap((v) => [<Onigiri key={`o${v}`} view={v} />, <Toast key={`t${v}`} view={v} />])}
        <svg viewBox="14 -16 96 64" className="fd-fig" data-bake="wear/toupee" data-w="384"><Toupee /></svg>
      </div>
    );
  return (
    <div className="fd">
      <section id="friends"><div className="fd-row small">{ids.map((id) => <Plate key={id} name={id}><Pal id={id} /></Plate>)}</div></section>
      <section id="blink"><div className="fd-row small">{ids.map((id) => <Plate key={id} name={id}><Pal id={id} z /></Plate>)}</div></section>
      <section id="clothes">
        <div className="fd-row small">{WORN.map((c, i) => <Plate key={i} name={Object.values(c).join(' ')}><Ham c={c} pose={{ pose: 'front', action: i % 3 === 1 ? 'wave' : 'idle' }} /></Plate>)}</div>
        <div className="fd-row small">{WORN.slice(0, 12).flatMap((c, i) => [<Plate key={i} name="옆"><Ham c={c} pose={{ pose: 'side', action: 'stand' }} /></Plate>, <Plate key={`z${i}`} name="잠"><Ham c={c} pose={{ pose: 'side', action: 'sleep' }} /></Plate>])}</div>
      </section>
    </div>
  );
}
