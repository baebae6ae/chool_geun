/** 책상 소품의 평면 밑그림. `npm run paint`가 이걸 칠해서 앱에 넣는다 */
import type { Customization } from '../../domain/types';

export function Deco({ id }: { id: Customization['deco'] }) {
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
