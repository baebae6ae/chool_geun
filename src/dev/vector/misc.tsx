/** 평면 밑그림. 앱에는 안 들어간다: `npm run paint`가 이 그림을 칠해 src/assets/paint에 굽는다 */
import { INK, SLEEVE } from './gear';

const star = (r = 5) => `M${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return `${(q * Math.cos(a)).toFixed(2)} ${(q * Math.sin(a)).toFixed(2)}`; }).join(' L')}Z`;
const line = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** 이름 → [자리, 그림] */
export const MISC: Record<string, [[number, number, number, number], React.ReactNode]> = {
  cup: [[-12, -12, 30, 24], <g {...line} strokeWidth="1.4"><path d="M8 -4 q5 0 5 3.6 q0 3.6 -5 3.6" fill="none" stroke="#7fb6da" strokeWidth="2.4" /><path d="M-8 -7 h16 l-1.2 12 q-.3 2 -2.3 2 h-9 q-2 0 -2.3 -2z" fill="#a8d5f2" /><ellipse cy="-7" rx="8" ry="2" fill="#9a6a4c" /></g>],
  slamdesk: [[0, 88, 120, 32], <g {...line} strokeWidth="1.6"><rect x="9" y="99" width="102" height="17" fill="#c4854a" /><rect x="6" y="92" width="108" height="8" rx="3" fill="#dba76d" /></g>],
  star: [[-8, -8, 16, 17], <path d={star()} fill="#ffd23c" {...line} strokeWidth="1.1" />],
  heart: [[-8, -7, 16, 17], <path d="M0 6 c-6 -5 -7 -10 -3 -10 c2 0 3 1.2 3 2.6 c0 -1.4 1 -2.6 3 -2.6 c4 0 3 5 -3 10z" fill="#ff8fa8" {...line} strokeWidth="1" />],
  'heart-big': [[-18, -14, 36, 32], <g><path d="M0 12 C-14 2 -12 -10 -5 -10 C-2 -10 0 -8 0 -5.5 C0 -8 2 -10 5 -10 C12 -10 14 2 0 12Z" fill="#ff8fa8" {...line} /><path d="M-6.5 -5 q-1.6 2 -.4 4" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" /></g>],
  sweat: [[-5, -3, 10, 15], <path d="M0 0 q4 6 0 9 q-4 -3 0 -9z" fill="#8fd0ff" {...line} strokeWidth="1" />],
  foam: [[30, 4, 62, 38], <g fill="#ffffff" stroke="#a9c4d4" strokeWidth="1.2"><circle cx="39" cy="31" r="5.5" /><circle cx="82" cy="31" r="5.5" /><circle cx="44" cy="23" r="7.5" /><circle cx="77" cy="22" r="7.5" /><circle cx="55" cy="17" r="8.5" /><circle cx="67" cy="16" r="8" /></g>],
  glasses: [[28, -12, 64, 24], <g fill="none" stroke={INK} strokeWidth="1.7"><circle cx="41" cy="0" r="8.6" fill="#ffffff" fillOpacity=".16" stroke="none" /><circle cx="79" cy="0" r="8.6" fill="#ffffff" fillOpacity=".16" stroke="none" /><path d="M49.6 -.6 q10.4 -4 20.8 0" /><circle cx="41" cy="0" r="8.6" /><circle cx="79" cy="0" r="8.6" /><path d="M36 -3.4 l3.4 -2.6 M74 -3.4 l3.4 -2.6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" /></g>],
  soul: [[34, -2, 54, 46], <g><path d="M60 4 C48 4 44 14 45 22 C46 30 44 34 40 38 C46 38 50 35 52 32 C54 36 58 37 62 34 C66 37 70 36 72 32 C74 35 78 37 82 36 C77 32 76 27 76 21 C76 12 71 4 60 4Z" fill="#f4f8ff" stroke="#9fb4d8" strokeWidth="1.6" strokeLinejoin="round" /><path d="M54 17 v3 M66 17 v3 M57 25 q3 2 6 0" stroke="#6f7fb5" strokeWidth="1.6" strokeLinecap="round" fill="none" /></g>],
  chip: [[60, 65, 18, 14], <path d="M64 72 q4 -4 9 -1 q-3 5 -9 1z" fill="#f6d06a" {...line} strokeWidth="1.2" />],
  ...Object.fromEntries(Object.entries(SLEEVE).flatMap(([id, c]) => [
    [`sleeve-${id}`, [[-13, -9, 26, 30], <g {...line}><path d="M-7.4 -3 L-9.4 14 Q0 17.6 9.4 14 L7.4 -3 Q0 -9 -7.4 -3Z" fill={c.fill} /><path d="M-9 11 Q0 14.6 9 11 L9.6 14.4 Q0 18 -9.6 14.4Z" fill={c.cuff} /></g>]],
    [`sleeve-${id}-cap`, [[-13, -10, 26, 31], <g {...line}><path d="M-8 1 C-9 -8.5 9 -8.5 8 1 L9.4 14 Q0 17.6 -9.4 14Z" fill={c.fill} /><path d="M-9 11 Q0 14.6 9 11 L9.6 14.4 Q0 18 -9.6 14.4Z" fill={c.cuff} /></g>]],
  ])),
};
