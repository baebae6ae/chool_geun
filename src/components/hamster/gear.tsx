/** 캐릭터가 입고 쓰고 드는 것들: 옷, 모자, 손에 든 사무용품, 일과 소품 */
import type { Customization } from '../../domain/types';
import { TOUPEE_URL } from './costume';
import type { FrontAction } from './HamsterSprite';

export const INK = '#7a5040';

const OUTFIT_COLOR: Record<Customization['outfit'], string> = {
  none: 'transparent',
  tie: '#3d6fd8',
  cardigan: '#f6c7d6',
  suit: '#3b3f4a',
  badge: 'transparent',
  bubble: '#cfe8f7',
  box: '#d9aa6e',
  onigiri: 'transparent',
  toast: 'transparent',
  skeleton: '#3b3350',
  scarf: '#d6453d',
  sash: '#fffdf6',
  hanbok: '#f7b6c8',
};

/** 화면이 보이는 폰: 받은 메시지에 "읽음 ✓✓"이 떠 있다 */
export function PhoneScreen() {
  return (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <rect x="-11" y="-19" width="22" height="38" rx="5" fill="#3d4156" />
      <rect x="-8.4" y="-15" width="16.8" height="30" rx="2.6" fill="#f3f7ff" stroke="none" />
      <rect x="-6.6" y="-12" width="11.4" height="6.4" rx="2.4" fill="#ffe56b" stroke="none" />
      <path d="M-4.4 -8.8 h6.8" stroke="#b8860b" strokeWidth="1" />
      <rect x="-4.6" y="-3" width="11.4" height="6.4" rx="2.4" fill="#cfe3ff" stroke="none" />
      <path d="M-2.4 0.2 h6.8" stroke="#6a8fc9" strokeWidth="1" />
      <path d="M-6.8 9 l2 2 l4 -4.6 M-3.4 9 l2 2 l4 -4.6" stroke="#3b82f6" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** 사이다 캔 (원점이 캔의 한가운데) */
export function CiderCan() {
  return (
    <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
      <rect x="-7" y="-11" width="14" height="22" rx="3.2" fill="#eefaf2" />
      <rect x="-7" y="-3.5" width="14" height="10" fill="#46b97a" stroke="none" />
      <path d="M-7 -3.5 h14 M-7 6.5 h14" fill="none" />
      <ellipse cy="-11" rx="6.4" ry="1.9" fill="#c9d0d6" />
      <path d="M-2.4 -11.4 h4.4" strokeWidth="1.2" fill="none" />
      <circle cx="-2.4" cy="0" r="1.4" fill="#fff" stroke="none" />
      <circle cx="2.2" cy="2.4" r="1.1" fill="#fff" stroke="none" />
      <circle cx="0" cy="-1.6" r=".8" fill="#fff" stroke="none" />
    </g>
  );
}

/** 쉬는 날 일과에서 손에 든 물건 (손·날개는 이 위에 그린다) */
export function HeldProp({ action }: { action: FrontAction }) {
  switch (action) {
    case 'cider':
      return (
        <g className="hs-can">
          <g transform="translate(60 88)">
            <CiderCan />
          </g>
        </g>
      );
    case 'ahh':
      return (
        <g>
          <g className="hs-ahh-can">
            <g transform="translate(107 40) rotate(14)">
              <CiderCan />
            </g>
          </g>
        </g>
      );
    case 'meal':
      // 밥그릇과 젓가락
      return (
        <g className="hs-eat" stroke={INK} strokeLinejoin="round">
          <path d="M72 93 L83 70 M75 94 L87 72" stroke="#b07a4a" strokeWidth="2.2" />
          <path d="M44 84 h32 q-1.5 14 -16 14 q-14.5 0 -16 -14z" fill="#f4f7fb" strokeWidth="1.8" />
          <path d="M46.5 90 h27" stroke="#7fb3e0" strokeWidth="2" />
          <path d="M45 84 q15 -10 30 0z" fill="#fffdf6" strokeWidth="1.6" />
        </g>
      );
    case 'game':
      // 휴대용 게임기
      return (
        <g stroke={INK} strokeLinejoin="round">
          <rect x="37" y="84" width="46" height="17" rx="7" fill="#8d97e6" strokeWidth="1.8" />
          <rect x="51" y="86.5" width="18" height="12" rx="2" fill="#c9f0d2" strokeWidth="1.3" />
          <path d="M57 94 h2.6 v-2.6 h2.6 v2.6" fill="none" stroke="#4a8f5a" strokeWidth="1.4" />
          <path d="M42.5 92.5 h6 M45.5 89.5 v6" strokeWidth="2" />
          <circle cx="74.5" cy="90" r="1.9" fill="#ff8fa8" strokeWidth="1" />
          <circle cx="78" cy="94" r="1.9" fill="#ffd23c" strokeWidth="1" />
        </g>
      );
    case 'phone':
      // 휴대폰 (뒷면이 보인다)
      return (
        <g stroke={INK} strokeLinejoin="round">
          <rect x="50.5" y="75" width="19" height="27" rx="4" fill="#f3b8c8" strokeWidth="1.8" />
          <rect x="54" y="78.5" width="6" height="6" rx="2" fill="#5c5560" strokeWidth="1" />
          <circle cx="57" cy="81.5" r="1.3" fill="#9aa4b8" stroke="none" />
        </g>
      );
    case 'read':
      // 펼친 책 (표지가 보인다)
      return (
        <g stroke={INK} strokeLinejoin="round">
          <path d="M40 78 q10 -3 20 4 q10 -7 20 -4" fill="#fffdf6" strokeWidth="1.5" />
          <path d="M60 82 L40 78 L40 98 L60 102z" fill="#7fb3e0" strokeWidth="1.8" />
          <path d="M60 82 L80 78 L80 98 L60 102z" fill="#6aa0d2" strokeWidth="1.8" />
          <path d="M45 85 l9 1.8 M66 86.8 l9 -1.8" stroke="#fffdf6" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'snack':
      // 과자 봉지와 입에 넣는 과자 한 조각
      return (
        <g stroke={INK} strokeLinejoin="round">
          <g transform="rotate(-8 54 92)">
            <path d="M42 81 h24 l-2 21 h-20z" fill="#ffcf4a" strokeWidth="1.8" />
            <path d="M42 81 l2 -3 2 3 2 -3 2 3 2 -3 2 3 2 -3 2 3 2 -3 2 3 2 -3 2 3" fill="#ffe08a" strokeWidth="1.2" />
            <circle cx="54" cy="92" r="4.6" fill="#ff8a5c" strokeWidth="1.2" />
          </g>
          <g className="hs-nibble">
            <path d="M64 72 q4 -4 9 -1 q-3 5 -9 1z" fill="#f6d06a" strokeWidth="1.2" />
          </g>
        </g>
      );
    default:
      return null;
  }
}

export function Seed({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-14) scale(1.3)`}>
      <path d="M0 -6.5 Q5 -1 0 6.5 Q-5 -1 0 -6.5Z" fill="#4a4540" stroke={INK} strokeWidth="1" />
      <path d="M-1.6 -4 Q-2.3 0 -1.4 4.2 M1.6 -4 Q2.3 0 1.4 4.2" stroke="#efe9df" strokeWidth=".8" fill="none" />
    </g>
  );
}

/** 몸을 감싸는 옷의 윗선: 턱 밑으로 둥글게 */
const NECK = 'M6 78 Q60 95 114 78 V124 H6Z';
/** 소매가 있는 옷의 소매 색 (소매 끝 띠) */
export const SLEEVE: Partial<Record<Customization['outfit'], { fill: string; cuff: string }>> = {
  cardigan: { fill: OUTFIT_COLOR.cardigan, cuff: '#fbe3ea' },
  suit: { fill: '#454a58', cuff: '#ffffff' },
  skeleton: { fill: OUTFIT_COLOR.skeleton, cuff: '#f4f1ff' },
  hanbok: { fill: OUTFIT_COLOR.hanbok, cuff: '#7cc0e8' },
};

/** 정면 옷 (얼굴 아래, 배 위). 몸 모양으로 잘려서 그려진다. 상자만 몸 앞에 그대로 놓인다 */
export function FrontOutfit({ id }: { id: Customization['outfit'] }) {
  const col = OUTFIT_COLOR[id];
  const g = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (id) {
    case 'cardigan':
      return (
        <g {...g}>
          <path d="M6 78 Q36 88 51 86.6 L53 124 H6Z M114 78 Q84 88 69 86.6 L67 124 H114Z" fill={col} />
          <path d="M51 86.6 L53 124 M69 86.6 L67 124" stroke="#fbe3ea" strokeWidth="3.4" fill="none" />
          {[92, 98.5].map((y) => <circle key={y} cx="52" cy={y} r="1.3" fill="#c9708a" stroke="none" />)}
        </g>
      );
    case 'suit':
      return (
        <g {...g}>
          <path d={NECK} fill="#454a58" />
          <path d="M48 85.4 Q60 88 72 85.4 L60 104Z" fill="#fff" />
          <path d="M48 85.2 L42 88 L47 93 L45 95.5 L60 105 M72 85.2 L78 88 L73 93 L75 95.5 L60 105" fill="#383c48" />
        </g>
      );
    case 'badge':
      return (
        <g {...g}>
          <path d="M31 78 L60 94 L89 78" stroke="#4f86e0" strokeWidth="3" fill="none" />
          <rect x="49" y="92" width="22" height="14.5" rx="2.6" fill="#fff" />
          <path d="M49.4 96 V94.6 q0 -2.2 2.2 -2.2 h16.8 q2.2 0 2.2 2.2 V96Z" fill="#4f86e0" stroke="none" />
          <circle cx="54.6" cy="101" r="2.7" fill="#f5c9a0" strokeWidth=".9" />
          <path d="M60 99.6 h7 M60 102.8 h5" stroke="#9aa3b2" strokeWidth="1.2" />
        </g>
      );
    case 'bubble':
      return (
        <g {...g}>
          <path d={NECK} fill="#b4dcf3" />
          <g fill="#eef8ff" stroke="#7fb2d2" strokeWidth="1">
            {[[22, 90], [34, 95], [47, 97.5], [60, 98.5], [73, 97.5], [86, 95], [98, 90], [28, 102], [41, 105], [54, 107], [67, 107], [80, 105], [92, 102]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="4.9" />
            ))}
          </g>
        </g>
      );
    case 'skeleton':
      // 해골 티셔츠
      return (
        <g {...g}>
          <path d={NECK} fill={col} />
          <path d="M53 94.5 q0 -5 7 -5 q7 0 7 5 q0 3.4 -2.6 4 v1.8 h-8.8 v-1.8 q-2.6 -.6 -2.6 -4z" fill="#f4f1ff" stroke="none" />
          <ellipse cx="57" cy="94.8" rx="1.6" ry="1.9" fill={col} stroke="none" />
          <ellipse cx="63" cy="94.8" rx="1.6" ry="1.9" fill={col} stroke="none" />
          <path d="M52 104 q8 3.4 16 0 M46 98 q1.4 5 5 7 M74 98 q-1.4 5 -5 7" stroke="#f4f1ff" strokeWidth="1.8" fill="none" />
        </g>
      );
    case 'sash':
      // 새해 어깨띠
      return (
        <g {...g}>
          <path d="M12 76 L20 70.5 L104 101 L98 112Z" fill={col} />
          <path d="M13.6 78 L21 73 M95 109.6 L100.6 101.6" stroke="#e0533d" strokeWidth="2" />
          <text transform="translate(60.5 96.4) rotate(21)" fontSize="9" fontWeight="900" fill="#e0533d" stroke="none" textAnchor="middle" fontFamily="sans-serif">
            칼퇴
          </text>
        </g>
      );
    case 'hanbok':
      // 설날 한복: 흰 깃, 빨간 고름
      return (
        <g {...g}>
          <path d={NECK} fill={col} />
          <path d="M45 84.5 L61 99 L76 84.5" fill="none" stroke={INK} strokeWidth="6" />
          <path d="M45 84.5 L61 99 L76 84.5" fill="none" stroke="#fffdf6" strokeWidth="3.8" />
          <path d="M61 98 q-7 .4 -8.6 -3.6 q4.8 -2.4 8.6 3.6z" fill="#d8443f" strokeWidth="1" />
          <path d="M61 98 Q56.6 103 55 110 M61 98 Q63.6 104 63 110" fill="none" stroke="#d8443f" strokeWidth="3" />
        </g>
      );
    case 'scarf':
      // 빨간 목도리: 턱 밑에 두른 띠와 늘어진 끝자락
      return (
        <g {...g}>
          <path d="M71 90 L81 88.4 L84.6 105 L73.4 107Z" fill={col} />
          <path d="M72 96 L82.4 94.2 M73 101.4 L83.6 99.6" stroke="#fff4dc" strokeWidth="1.8" fill="none" />
          <path d="M6 74 Q60 93 114 74 L112 83 Q60 102 8 83Z" fill={col} />
          <path d="M27 81.4 l-.8 7.6 M43 85.4 l-.4 7.6 M60 86.4 v7.6 M77 85.4 l.4 7.6 M93 81.4 l.8 7.6" stroke="#fff4dc" strokeWidth="2.4" fill="none" />
        </g>
      );
    case 'box':
      // 택배 상자에 쏙
      return (
        <g {...g}>
          <path d="M15 90 L7 84.6 L19 82 L25 89Z M105 90 L113 84.6 L101 82 L95 89Z" fill="#eccb9a" />
          <path d="M15 89 H105 L102 108.4 H18Z" fill={col} />
          <path d="M55 89 h10 l-.6 19.4 h-8.8z" fill="#f3e2c0" strokeWidth="0" />
          <path d="M83 97 h8 M87 94 v6" stroke="#8d5d36" strokeWidth="1.6" />
        </g>
      );
    default:
      return null;
  }
}

/** 머리 위에 올리는 사무용품. (0,0)은 머리 꼭대기 가운데, 위쪽이 -y */
export function Hat({ id, side }: { id: Customization['hat']; side: boolean }) {
  switch (id) {
    case 'postit':
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" transform="rotate(-7)">
          <path d="M-12 -17 H12 V4 L5 10 H-12Z" fill="#ffe56b" />
          <path d="M12 4 L5 4 L5 10Z" fill="#f2c94a" />
          <path d="M-7 -10 H7 M-7 -5 H5" stroke="#d9a63a" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case 'cup':
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-10 -22 H10 L15 4 H-15Z" fill="#fff" />
          <path d="M-12.5 -9 H12.5 L13.8 -2 H-13.8Z" fill="#e8504b" stroke="none" />
          <path d="M-14 4 q14 5 28 0" fill="none" />
          <ellipse cx="0" cy="-22" rx="10" ry="2.4" fill="#f4efe6" />
        </g>
      );
    case 'toupee':
      // 부장님 가발: 털을 심어 구운 그림 (원래 좌표는 정면 그림 틀)
      return <image href={TOUPEE_URL} x="-46" y="-43" width="96" height="64" />;
    case 'egg':
      // 머리에 떨어진 계란프라이
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" transform="translate(0 2)">
          <path d="M-27 4 C-34 -6 -22 -14 -13 -11 C-8 -20 9 -20 13 -12 C24 -15 33 -5 26 3 C25 13 17 8 16 15 C14 20 9 18 9 11 C0 9 -6 14 -12 9 C-18 13 -25 11 -27 4Z" fill="#fffef8" />
          <circle cx="1" cy="-4" r="8.6" fill="#ffc23a" stroke="#c98a1e" />
          <path d="M-4 -7.4 q2.4 -3.4 6 -3.2" stroke="#fff3c0" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'cone':
      // 어디선가 가져온 안전콘
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" transform="rotate(5)">
          <path d="M-4.6 -33 Q0 -35.4 4.6 -33 L15 3 H-15Z" fill="#ff7a3c" />
          <path d="M-7.4 -23 H7.4 L9.9 -14.6 H-9.9Z M-12 -7 H12 L14 -.4 H-14Z" fill="#fffdf6" stroke="none" />
          <path d="M-4.6 -33 Q0 -35.4 4.6 -33 L15 3 H-15Z" fill="none" />
          <path d="M-21 3 h42 q2 0 2 2.4 q0 3.4 -3 3.4 h-40 q-3 0 -3 -3.4 q0 -2.4 2 -2.4z" fill="#f0662a" />
        </g>
      );
    case 'plunger':
      // 뚫어뻥. 답답한 회의에 쓴다
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" transform="rotate(-6)">
          <rect x="-3" y="-38" width="6" height="26" rx="2.6" fill="#e2b27a" />
          <path d="M-1 -35 v18" stroke="#f6d9ae" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M-6 -13 h12 C8 -8 19 -7 20 5 C20 9 -20 9 -20 5 C-19 -7 -8 -8 -6 -13Z" fill="#e0524c" />
          <path d="M-13 0 q3 -5 8 -6.6" stroke="#ff9d93" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'stapler':
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" transform="translate(0 -4) rotate(-4)">
          <rect x="-17" y="-8" width="34" height="12" rx="4.5" fill="#e8504b" />
          <path d="M-17 -8 Q-16 -19 -4 -18 H17 L17 -9 Z" fill="#7a8190" />
          <path d="M-12 -14 H8" stroke="#c9cdd4" strokeWidth="2" strokeLinecap="round" />
          <rect x="-13" y="2" width="26" height="3.5" rx="1.7" fill="#d6d9e0" stroke="none" />
          <path d="M11 -4 L16 -4" stroke="#fff" strokeWidth="2" opacity=".6" strokeLinecap="round" />
        </g>
      );
    case 'mouse':
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" transform="translate(0 2) scale(1.25)">
          <path d="M0 -28 q10 -10 18 -2 q4 5 -2 9" fill="none" stroke="#6f7480" strokeWidth="2" />
          <path d="M-12 4 Q-14 -22 0 -22 Q14 -22 12 4 Q0 9 -12 4Z" fill="#f3f5fa" />
          <path d="M0 -22 V-9 M-12.5 -10 Q0 -6 12.5 -10" fill="none" />
          <path d="M-6 -21 Q-10 -14 -10 -10" fill="none" stroke="#fff" strokeWidth="2.4" opacity=".8" />
        </g>
      );
    case 'eraser':
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" transform="rotate(5)">
          <rect x="-16" y="-14" width="32" height="16" rx="4" fill="#ffb3c1" />
          <path d="M3 -14 H12 Q16 -14 16 -10 V-2 Q16 2 12 2 H3Z" fill="#7fb4ea" />
          <path d="M-10 -8 H-3" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        </g>
      );
    case 'tape':
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
          <ellipse cx="0" cy="-8" rx="17" ry="11" fill="#f2d08a" />
          <ellipse cx="0" cy="-9" rx="9" ry="5.5" fill="#fff4dc" />
          <path d="M-17 -8 q-6 6 -3 14 l9 -1" fill="#f6dfa8" />
        </g>
      );
    case 'pumpkin':
      // 잭오랜턴 호박 모자
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-3 -21 q-1 -7 5 -9 l2 4 q-3 1 -2 5z" fill="#6aa84f" />
          <ellipse cx="0" cy="-9" rx="18" ry="12" fill="#ff9a3c" />
          <path d="M-7 -20 Q-10 -9 -7 2 M7 -20 Q10 -9 7 2" fill="none" stroke="#e07a1c" strokeWidth="1.4" />
          <path d="M-11 -12 l4 -5 l4 5z M3 -12 l4 -5 l4 5z" fill="#4a2c10" stroke="none" />
          <path d="M-8 -5 q8 6 16 0" fill="none" stroke="#4a2c10" strokeWidth="2" />
        </g>
      );
    case 'witch':
      // 마녀 모자
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-12 -3 Q-6 -20 4 -36 Q6 -26 12 -3Z" fill="#4b3a63" />
          <path d="M4 -36 q8 -2 10 4 q-5 -2 -10 -1" fill="#4b3a63" />
          <path d="M-11.4 -9 Q0 -5 11.6 -9 L12.4 -3 Q0 1 -12.4 -3Z" fill="#a874d8" />
          <rect x="-3.6" y="-8.4" width="7.2" height="6.4" rx="1" fill="#ffd54a" strokeWidth="1.2" />
          <ellipse cx="0" cy="-1" rx="24" ry="5.5" fill="#3a2c4e" />
        </g>
      );
    case 'partyhat':
      // 새해 고깔모자
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-12 -2 L1 -34 L14 -2Z" fill="#ffd54a" />
          <path d="M-7 -14 L8 -10 M-3.6 -23 L5 -21" stroke="#e0533d" strokeWidth="3" />
          <path d="M-12 -2 Q1 3 14 -2" fill="none" />
          <circle cx="1" cy="-35" r="4.4" fill="#e0533d" />
          <circle cx="-4" cy="-6" r="1.4" fill="#4aa3e8" stroke="none" />
          <circle cx="8" cy="-17" r="1.4" fill="#4aa3e8" stroke="none" />
        </g>
      );
    case 'sunband':
      // 해돋이 머리띠
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M-24 2 Q0 -12 24 2" fill="none" stroke="#e0533d" strokeWidth="5" />
          <path d="M-24 2 Q0 -12 24 2" fill="none" />
          <path d="M-9 -6 a9 9 0 0 1 18 0z" fill="#ffb347" />
          <path d="M0 -19 V-23 M-11 -14 l-3 -3 M11 -14 l3 -3 M-15 -6 h-4 M15 -6 h4" stroke="#ff9a3c" strokeWidth="2.2" />
        </g>
      );
    case 'bokgeon':
      // 설날 복건
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          <path d="M13 -8 L26 6 L20 8 L10 -2Z" fill="#2f3442" />
          <path d="M-17 -1 Q-15 -25 0 -27 Q15 -25 17 -1Z" fill="#2f3442" />
          <path d="M-16.4 -7 Q0 -3 16.4 -7" fill="none" stroke="#d9b45a" strokeWidth="2.6" />
          <circle cx="0" cy="-16" r="3.2" fill="#d9b45a" />
        </g>
      );
    case 'santa':
      // 산타 모자
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M-16 -5 Q-12 -32 12 -28 Q24 -26 26 -14 Q19 -20 15 -6Z" fill="#e0443f" />
          <rect x="-19" y="-9" width="38" height="10" rx="5" fill="#fffdf6" />
          <circle cx="26" cy="-13" r="5.6" fill="#fffdf6" />
        </g>
      );
    case 'antlers':
      // 루돌프 뿔
      return (
        <g stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M-12 0 Q-14 -14 -22 -22 M-16 -10 Q-24 -10 -27 -16 M-19 -17 Q-21 -26 -18 -29" stroke="#8a5a36" strokeWidth="3.6" />
          <path d="M12 0 Q14 -14 22 -22 M16 -10 Q24 -10 27 -16 M19 -17 Q21 -26 18 -29" stroke="#8a5a36" strokeWidth="3.6" />
          <path d="M-12 0 Q-14 -14 -22 -22 M-16 -10 Q-24 -10 -27 -16 M-19 -17 Q-21 -26 -18 -29 M12 0 Q14 -14 22 -22 M16 -10 Q24 -10 27 -16 M19 -17 Q21 -26 18 -29" stroke="#c18e5e" strokeWidth="1.2" />
          <circle cx="0" cy="-3" r="0" />
        </g>
      );
    case 'headset':
      return side ? (
        <g stroke={INK} strokeWidth="1.4">
          <path d="M-18 16 Q-16 -14 10 -14" stroke="#333" strokeWidth="3.4" fill="none" />
          <rect x="-24" y="10" width="10" height="15" rx="4" fill="#555" />
        </g>
      ) : (
        <g stroke={INK} strokeWidth="1.4">
          <path d="M-34 24 Q-34 -12 0 -12 Q34 -12 34 24" stroke="#333" strokeWidth="3.6" fill="none" />
          <rect x="-40" y="20" width="10" height="16" rx="4" fill="#555" />
          <rect x="30" y="20" width="10" height="16" rx="4" fill="#555" />
        </g>
      );
    default:
      return null;
  }
}

/** 손에 든 사무용품. (0,0)이 쥐는 곳, 위쪽이 -y */
export function HandItem({ id }: { id: Customization['hand'] }) {
  switch (id) {
    case 'pencil':
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round" transform="rotate(18)">
          <rect x="-3" y="-30" width="6" height="28" rx="1" fill="#ffd23c" />
          <path d="M-3 -30 L3 -30 L0 -37Z" fill="#f5d6b0" />
          <path d="M-1 -34.5 L1 -34.5 L0 -37Z" fill="#555" stroke="none" />
          <rect x="-3" y="-4" width="6" height="5" rx="1" fill="#ffb3c1" />
          <path d="M-3 -4 H3" stroke="#c9cdd4" strokeWidth="2" />
        </g>
      );
    case 'leek':
      // 대파. 장 보고 바로 출근했다
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" transform="rotate(14)">
          <path d="M-3 -22 C-9 -32 -9 -42 -13 -48 C-6 -46 -3 -38 -1 -30 C-2 -42 1 -50 4 -55 C7 -46 5 -38 2 -30 C5 -37 10 -42 15 -43 C12 -36 7 -30 3 -22Z" fill="#6fb55a" />
          <path d="M-3 -22 h6 L3.4 2 Q0 4 -3.4 2Z" fill="#fffdf2" />
          <path d="M-3 -22 h6 l.1 6 h-6.2z" fill="#c8e6a4" stroke="none" />
          <path d="M-2.4 3 l-1.4 4 M0 3.4 v4.4 M2.4 3 l1.4 4" strokeWidth="1.2" />
        </g>
      );
    case 'fish':
      // 붕어빵. 결재선보다 따뜻하다
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" transform="rotate(-68) translate(18 0)">
          <path d="M-19 0 C-13 -11 5 -12 12 -2.4 L21 -8.4 Q23.4 0 21 8.4 L12 2.4 C5 12 -13 11 -19 0Z" fill="#dd9a52" />
          <path d="M-15 0 C-10 -7.6 3 -8.4 9 -1.4 M-6 -6.6 Q-2 0 -6 6.6 M0 -6.4 q3 3 0 6.2 M0 .8 q3 3 0 5.6 M5 -4.4 q2.4 2 0 4 M16 -3.6 l3 -1.8 M16 0 h3.6 M16 3.6 l3 1.8" fill="none" stroke="#a8652c" strokeWidth="1.3" />
          <circle cx="-11.6" cy="-2" r="1.6" fill="#5a3216" stroke="none" />
        </g>
      );
    case 'highlighter':
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round" transform="rotate(14)">
          <rect x="-4.5" y="-26" width="9" height="24" rx="2" fill="#fff6a0" />
          <path d="M-4.5 -26 L4.5 -26 L2.6 -32 H-2.6Z" fill="#ff7aa8" />
          <rect x="-4.5" y="-8" width="9" height="8" rx="2" fill="#9aa3b2" />
        </g>
      );
    case 'calculator':
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round" transform="rotate(-8)">
          <rect x="-10" y="-24" width="20" height="26" rx="3" fill="#dfe3ea" />
          <rect x="-7" y="-21" width="14" height="6" rx="1.2" fill="#b9e6c4" />
          {[-6, 0, 6].flatMap((x) => [-9, -3, 3].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.7" fill="#7d8290" stroke="none" />))}
        </g>
      );
    case 'stamp':
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinejoin="round">
          <rect x="-4" y="-30" width="8" height="15" rx="3.5" fill="#c46a4a" />
          <rect x="-9" y="-15" width="18" height="7" rx="2" fill="#8d5d36" />
          <rect x="-8" y="-8" width="16" height="6" rx="1.5" fill="#e8504b" />
        </g>
      );
    default:
      return null;
  }
}

export function SideOutfit({ id }: { id: Customization['outfit'] }) {
  if (id === 'none' || id === 'tie') return null;
  const col = OUTFIT_COLOR[id];
  if (id === 'badge') {
    return (
      <g stroke={INK} strokeWidth="1.4" strokeLinejoin="round">
        <path d="M96 74 L100 96" stroke="#3d6fd8" strokeWidth="3" fill="none" />
        <rect x="93" y="94" width="14" height="11" rx="2" fill="#fff" />
        <rect x="93" y="94" width="14" height="4" rx="1.5" fill="#3d6fd8" />
      </g>
    );
  }
  if (id === 'scarf') {
    return (
      <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M84 70 Q98 84 114 70 L116 82 Q98 98 86 82Z" fill={col} />
        <path d="M92 76 l-1 8 M100 80 l0 8 M108 76 l1 8" stroke="#fff4dc" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M86 82 L80 104 L92 104 L96 88Z" fill={col} />
      </g>
    );
  }
  if (id === 'box') {
    return (
      <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
        <path d="M22 70 H116 L120 100 H18Z" fill={col} />
        <path d="M22 70 L28 63 H110 L116 70Z" fill="#e8c18c" />
        <path d="M70 63 V100" stroke="#f3e2c0" strokeWidth="8" />
      </g>
    );
  }
  return (
    <g>
      <path d="M0 72 Q66 88 140 68 V100 H0Z" fill={col} stroke={INK} strokeWidth="2" opacity={id === 'bubble' ? 0.92 : 1} />
      {id === 'skeleton' && (
        <g stroke="#f4f1ff" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M70 80 V98 M48 84 q10 6 22 1 M52 91 q9 5 18 1 M56 97 q7 3 14 0" />
        </g>
      )}
      {id === 'suit' && <path d="M94 74 L108 76 L102 94Z" fill="#fff" stroke={INK} strokeWidth="1.2" />}
      {id === 'bubble' && (
        <g fill="#fff" fillOpacity=".7" stroke="#8fb9d6" strokeWidth="1">
          {[[20, 82], [40, 86], [60, 88], [80, 86], [100, 82], [118, 78], [30, 94], [52, 96], [74, 95], [96, 92]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4.4" />
          ))}
        </g>
      )}
    </g>
  );
}
