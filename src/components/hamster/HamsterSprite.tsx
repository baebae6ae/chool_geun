/**
 * 캐릭터 그림. 털이 난 부위(몸·팔·귀·꼬리)는 미리 구운 이미지(looks.ts), 얼굴·손발·옷은 SVG로 그 위에 얹는다.
 * - 몸과 얼굴 틀은 다섯 종이 모두 같다. 자세가 바뀌어도 몸 크기와 얼굴 자리는 그대로다.
 * - 팔은 손이 갈 자리만 정하면 어깨 쪽에서 뻗어 나온다. 팔 뿌리는 몸 털에 스며들어 잘린 선이 없다.
 * - 정면 viewBox 0 0 120 120 (바닥 y≈107), 옆·자는 자세 0 0 140 100 (바닥 y≈92)
 */
import { createContext, useContext, useEffect, useId, type CSSProperties, type ReactNode } from 'react';
import type { Customization, Species } from '../../domain/types';
import { ellipsePath, HOLE, SHELL, shellUrl, VIEW_BOX, type View } from './costume';
import { FrontOutfit, HandItem, Hat, HeldProp, INK, CiderCan, PhoneScreen, Seed, SideOutfit, SLEEVE } from './gear';
import { ARM, boxOf, EAR_PATH, EYE, EYE_DX, EYE_DY, earOf, FY, LINE, LOAF, lookOf, MOCHI, MOCHI_S, partUrl, SFY, warmLook, type EarKind, type Look, type PartId } from './looks';
import './hamster.css';

export type FrontAction =
  | 'idle'
  | 'sniff'
  | 'groom'
  | 'nibble'
  | 'yawn'
  | 'sip'
  | 'look'
  | 'type'
  | 'typeFast'
  | 'wave'
  // 희귀 행동
  | 'stuff'
  | 'sneeze'
  | 'doze'
  | 'dizzy'
  | 'dance'
  // 반응·공유 카드용 자세
  | 'cheer'
  | 'heart'
  | 'shy'
  | 'hug'
  | 'doom'
  // 쉬는 날·퇴근 후 일과
  | 'meal'
  | 'game'
  | 'phone'
  | 'read'
  | 'shower'
  | 'snack'
  // 얄미운 움직임
  | 'smug'
  | 'tongue'
  | 'shrug'
  | 'slowclap'
  // 읽씹 전용 연기
  | 'phoneShow'
  | 'earplug'
  | 'phoneToss'
  | 'hipsway'
  | 'blowkiss'
  // 사이다 논파 전용 연기
  | 'slam'
  | 'cider'
  | 'ahh'
  // 썰 극장 전용 표정·동작
  | 'shock'
  | 'cry'
  | 'quake'
  | 'rotten'
  | 'resolve'
  | 'headhold'
  | 'kneel'
  | 'soul'
  | 'think'
  | 'aha'
  | 'tug'
  | 'poke';
export type SideAction = 'stand' | 'walk' | 'run' | 'sleep';
export type Pose = { pose: 'front'; action: FrontAction } | { pose: 'side'; action: SideAction };

interface Props {
  custom: Customization;
  pose: Pose;
  className?: string;
  /** 움직이지 않는 그림(공유 카드 등)이면 씨앗처럼 움직여야 어울리는 소품을 뺀다 */
  still?: boolean;
}

const EYE_INK = '#3b221a';
const EYE_C = EYE_INK;
const LINE_INK = '#6b3f31';
const MOUTH = '#e0625f';
const TONGUE = '#ff9c96';
const BLUE_EYE = '#6cbcf0';

export function HamsterSprite({ custom, pose, className = '', still = false }: Props) {
  const v = lookOf(custom.species ?? 'hamster', custom.color);
  useEffect(() => warmLook(v), [v]);
  if (pose.pose === 'front') return <FrontView v={v} action={pose.action} custom={custom} className={className} still={still} />;
  if (pose.action === 'sleep') return <SleepView v={v} custom={custom} className={className} />;
  return <SideView v={v} action={pose.action} custom={custom} className={className} />;
}

/** 구워 둔 털 이미지 한 장 */
function Fur({ v, part }: { v: Look; part: PartId }) {
  const b = boxOf(v.sp, part);
  return b && <image href={partUrl(v, part)} x={b[0]} y={b[1]} width={b[2]} height={b[3]} />;
}

/** (x, y)를 축으로 움직이는 묶음 (움직임은 className의 CSS가 정한다) */
function Swing({ cls, x, y, children }: { cls?: string; x: number; y: number; children: ReactNode }) {
  const style: CSSProperties = { transformBox: 'view-box', transformOrigin: `${x}px ${y}px` };
  return cls ? (
    <g className={cls} style={style}>
      {children}
    </g>
  ) : (
    <g>{children}</g>
  );
}

/* ============================ 얼굴 ============================ */

type EyeKind = 'open' | 'closed' | 'sleepy' | 'happy' | 'spiral' | 'squeeze' | 'doom' | 'smug' | 'wink' | 'fierce' | 'blank' | 'teary' | 'quake' | 'rotten' | 'resolve';
type MouthKind = 'w' | 'smile' | 'yawn' | 'wavy' | 'o' | 'frown' | 'smirk' | 'tongue' | 'kiss' | 'shout' | 'gasp' | 'grin' | 'line';

const EYES: Partial<Record<FrontAction, EyeKind>> = {
  doom: 'doom', shock: 'blank', soul: 'blank', cry: 'teary', quake: 'quake', headhold: 'quake', rotten: 'rotten', resolve: 'resolve',
  kneel: 'closed', think: 'closed', groom: 'closed', yawn: 'closed', shower: 'closed', doze: 'sleepy', dizzy: 'spiral',
  tug: 'squeeze', ahh: 'squeeze', earplug: 'squeeze', sneeze: 'squeeze', slam: 'fierce',
  smug: 'smug', shrug: 'smug', slowclap: 'smug', phoneShow: 'smug', hipsway: 'smug', tongue: 'wink', blowkiss: 'wink',
  phoneToss: 'happy', nibble: 'happy', sip: 'happy', cider: 'happy', dance: 'happy', cheer: 'happy', wave: 'happy', heart: 'happy', shy: 'happy', meal: 'happy', snack: 'happy', phone: 'happy',
};
const MOUTHS: Partial<Record<FrontAction, MouthKind>> = {
  doom: 'frown', kneel: 'frown', shock: 'gasp', aha: 'gasp', cry: 'wavy', quake: 'wavy', headhold: 'wavy', tug: 'wavy', dizzy: 'wavy', rotten: 'grin',
  resolve: 'line', think: 'line', poke: 'line', typeFast: 'line', soul: 'o', sneeze: 'o', slam: 'shout', yawn: 'yawn',
  smug: 'smirk', shrug: 'smirk', slowclap: 'smirk', phoneShow: 'smirk', tongue: 'tongue', hipsway: 'tongue', blowkiss: 'kiss',
  ahh: 'smile', earplug: 'smile', phoneToss: 'smile', wave: 'smile', dance: 'smile', cheer: 'smile', heart: 'smile', hug: 'smile', shower: 'smile', game: 'smile',
};

/** 반짝이는 눈 하나 (샴고양이는 파란 눈) */
export function Eye({ sp, x, y }: { sp: Species; x: number; y: number }) {
  const [rx, ry] = EYE;
  const cat = sp === 'cat';
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx + (cat ? 0.7 : 0)} ry={ry + (cat ? 0.5 : 0)} fill={EYE_INK} />
      {cat && <ellipse cx={x} cy={y + 0.3} rx={rx - 0.3} ry={ry - 0.4} fill={BLUE_EYE} />}
      {cat && <ellipse cx={x} cy={y} rx={rx * 0.52} ry={ry * 0.66} fill="#2a2233" />}
      {!cat && <ellipse cx={x} cy={y + ry * 0.5} rx={rx * 0.6} ry={ry * 0.32} fill="#a56a4c" opacity=".65" />}
      <circle cx={x - rx * 0.32} cy={y - ry * 0.4} r={rx * 0.38} fill="#fff" />
      <circle cx={x + rx * 0.4} cy={y + ry * 0.36} r={rx * 0.17} fill="#fff" opacity=".9" />
    </g>
  );
}

/** 감은 눈: 웃는 ⌒ / 편안한 ⌣ / 졸린 ― */
const lid = (x: number, y: number, kind: EyeKind) => (kind === 'happy' ? `M${x - 5} ${y + 2} q5 -7.2 10 0` : kind === 'sleepy' ? `M${x - 5} ${y + 1} h10` : `M${x - 5} ${y - 1} q5 5 10 0`);

/** 두 눈. (cx, y)는 두 눈 사이 가운데 */
export function Eyes({ sp, kind, cx, y }: { sp: Species; kind: EyeKind; cx: number; y: number }) {
  if (kind === 'happy' || kind === 'closed' || kind === 'sleepy')
    return <path d={`${lid(cx - EYE_DX, y, kind)} ${lid(cx + EYE_DX, y, kind)}`} fill="none" stroke={EYE_INK} strokeWidth="2.2" />;
  const open = kind === 'open' || kind === 'resolve' || kind === 'fierce' || kind === 'wink' || kind === 'teary';
  return (
    <>
      {open && (
        <g className="hs-blink">
          {kind !== 'wink' && <Eye sp={sp} x={cx - EYE_DX} y={y} />}
          <Eye sp={sp} x={cx + EYE_DX} y={y} />
        </g>
      )}
      {/* 특별한 표정은 눈 사이 간격 34짜리 틀에 그려 두고 얼굴 폭에 맞춰 넓힌다 */}
      <g transform={`translate(${cx} ${y}) scale(${EYE_DX / 17} 1.1) translate(-60 -57)`}>
        {kind === 'doom' ? (
          <g className="hs-doom-eyes">
            <ellipse cx="43" cy="58" rx="6" ry="5" fill="#f4f1e4" stroke={INK} strokeWidth="1.6" />
            <ellipse cx="77" cy="58" rx="6" ry="5" fill="#f4f1e4" stroke={INK} strokeWidth="1.6" />
            <circle cx="42" cy="60" r="1.5" fill={EYE_C} />
            <circle cx="78" cy="60" r="1.5" fill={EYE_C} />
            <path d="M36 55.6 h14 M70 55.6 h14" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M37.5 65 q5.5 3.2 11 0 M71.5 65 q5.5 3.2 11 0" stroke="#7a5d8c" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".75" />
            <path d="M36 51 l9 2.4 M84 51 l-9 2.4" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          </g>
        ) : kind === 'smug' ? (
          // 반쯤 감은 눈 + 한쪽 눈썹만 올린 "흥" 표정
          <g>
            <path d="M37 58 h12 M71 58 h12" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M39.4 58.6 a3.6 3.3 0 0 0 7.2 0z M73.4 58.6 a3.6 3.3 0 0 0 7.2 0z" fill={sp === 'cat' ? BLUE_EYE : EYE_C} stroke={sp === 'cat' ? INK : 'none'} strokeWidth=".8" />
            <path d="M37 53.4 q5 1.4 11 4 M71 49.6 q6 -4.6 12 -1.2" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
        ) : kind === 'blank' ? (
          // 너무 놀라 눈이 하얘짐 (흰자만)
          <g fill="#fff" stroke={INK} strokeWidth="2">
            <ellipse cx="43" cy="56.5" rx="6.4" ry="7.4" />
            <ellipse cx="77" cy="56.5" rx="6.4" ry="7.4" />
          </g>
        ) : kind === 'teary' ? (
          // 울먹울먹: 반짝이는 큰 눈 + 흐르는 눈물
          <g>
            {[43, 77].map((x) => (
              <g key={x}>
                <circle cx={x + 1.6} cy="59.6" r="1.5" fill="#fff" />
                <path d={`M${x - 5.6} 60.6 q5.6 3 11.2 0`} stroke="#5aa9e6" strokeWidth="2" fill="none" />
              </g>
            ))}
            <g className="hs-tears" stroke="#7cc4f2" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity=".9">
              <path d="M39 62 q-1 8 1 18" />
              <path d="M81 62 q1 8 -1 18" />
            </g>
          </g>
        ) : kind === 'quake' ? (
          // 동공 지진: 흰자 속 작은 눈동자가 덜덜
          <g>
            <g fill="#fff" stroke={INK} strokeWidth="1.8">
              <ellipse cx="43" cy="57" rx="5.6" ry="6.2" />
              <ellipse cx="77" cy="57" rx="5.6" ry="6.2" />
            </g>
            <g className="hs-quake" fill={EYE_C}>
              <circle cx="43" cy="57" r="1.9" />
              <circle cx="77" cy="57" r="1.9" />
            </g>
          </g>
        ) : kind === 'rotten' ? (
          // 썩은 미소: 반쯤 감긴 눈 + 처진 눈썹
          <g stroke={INK} strokeLinecap="round" fill="none">
            <path d="M37 57 q6 -3 12 0 M71 57 q6 -3 12 0" strokeWidth="2.6" />
            <path d="M39.6 57.6 a3.4 2.6 0 0 0 6.8 0z M73.6 57.6 a3.4 2.6 0 0 0 6.8 0z" fill={sp === 'cat' ? BLUE_EYE : EYE_C} stroke="none" />
            <path d="M37 49 q6 -2 11 1.6 M83 49 q-6 -2 -11 1.6" strokeWidth="1.8" />
          </g>
        ) : kind === 'resolve' ? (
          // 비장함: 날카로운 눈썹 + 눈빛 반짝
          <g>
            <path d="M35 51 l14 3.6 M85 51 l-14 3.6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            <path className="hs-glint" d={star(81, 53, 3.2)} fill="#fff" stroke="#ffd23c" strokeWidth=".8" />
          </g>
        ) : kind === 'fierce' ? (
          // 눈을 부릅뜨고 눈썹을 세운 "이건 못 참아" 표정
          <g>
            <path d="M36 51.6 l13 4.6 M84 51.6 l-13 4.6" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        ) : kind === 'wink' ? (
          // 한쪽 눈은 감고 메롱
          <g>
            <path d="M38.5 58.5 q4 -5.2 8 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>
        ) : kind === 'spiral' ? (
          <g stroke={INK} strokeWidth="1.6" fill="none">
            <path d="M43 57 m0 0 a1.2 1.2 0 1 1 1.2 1.2 a2.4 2.4 0 1 1 -2.4 -2.4 a3.6 3.6 0 1 1 3.6 3.6" />
            <path d="M77 57 m0 0 a1.2 1.2 0 1 1 1.2 1.2 a2.4 2.4 0 1 1 -2.4 -2.4 a3.6 3.6 0 1 1 3.6 3.6" />
          </g>
        ) : kind === 'squeeze' ? (
          <g stroke={INK} strokeWidth="2.3" fill="none">
            <path d="M40 54 l6 3 -6 3" />
            <path d="M80 54 l-6 3 6 3" />
          </g>
        ) : null}
      </g>
    </>
  );
}

/** 코 (오목눈이는 작은 부리) — (0,0)이 코 가운데 */
export function Nose({ sp, side = false }: { sp: Species; side?: boolean }) {
  if (sp === 'bird')
    return <path className="hs-nose" d={side ? 'M-1 -2.6 q5.4 .2 7 2.6 q-2.6 2 -7 2z' : 'M-3.2 -1.2 q3.2 -2 6.4 0 q-.8 3.4 -3.2 4.6 q-2.4 -1.2 -3.2 -4.6z'} fill="#f3a94a" stroke="#b87a34" strokeWidth=".8" />;
  return (
    <g transform={`scale(${sp === 'hamster' ? 1 : 0.86})`}>
      <path className="hs-nose" d="M-2.6 -1.2 q2.6 -1.5 5.2 0 q.7 .7 -.1 1.6 l-1.5 1.4 q-1 .8 -2 0 l-1.5 -1.4 q-.8 -.9 -.1 -1.6z" fill={sp === 'cat' ? '#c9777a' : '#f58b94'} />
    </g>
  );
}

const BEAK_OPEN: MouthKind[] = ['smile', 'yawn', 'o', 'tongue', 'shout', 'gasp', 'grin'];

/** 입 — (0,0)이 코 가운데 */
export function Mouth({ sp, kind }: { sp: Species; kind: MouthKind }) {
  if (sp === 'bird') return BEAK_OPEN.includes(kind) ? <path className="hs-mouth" d="M-2.6 2.4 q2.6 1.2 5.2 0 q-.5 4.6 -2.6 4.6 q-2.1 0 -2.6 -4.6z" fill={MOUTH} stroke="#b87a34" strokeWidth=".8" /> : null;
  if (kind === 'w') return <path className="hs-mouth" d="M-4.2 2.5 q.4 2.5 2.3 2.4 q1.8 -.1 1.9 -2.2 q.1 2.1 1.9 2.2 q1.9 .1 2.3 -2.4" fill="none" stroke={LINE_INK} strokeWidth="1.4" />;
  if (kind === 'smile')
    return (
      <g className="hs-mouth">
        <path d="M-4.6 3 q4.6 1 9.2 0 q-.5 6.2 -4.6 6.2 q-4.1 0 -4.6 -6.2z" fill={MOUTH} />
        <path d="M-2.8 7.8 q2.8 -2 5.6 0 q-1.2 1.3 -2.8 1.3 q-1.6 0 -2.8 -1.3z" fill={TONGUE} />
        <path d="M-4.6 3 q4.6 1 9.2 0 q-.5 6.2 -4.6 6.2 q-4.1 0 -4.6 -6.2z" fill="none" stroke={LINE_INK} strokeWidth="1.2" />
      </g>
    );
  return (
    <g transform="scale(.84) translate(-60 -61.4)">
      {kind === 'yawn' ? (
          <ellipse className="hs-yawn-mouth" cx="60" cy="69" rx="4.2" ry="5" fill={MOUTH} stroke={INK} strokeWidth="1.8" />
        ) : kind === 'frown' ? (
          <g className="hs-mouth">
            <path d="M53.5 71.5 q6.5 -6 13 0" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
            <path d="M66 67 q1.6 3 0 5" stroke="#8fd0ff" strokeWidth="1.2" fill="none" />
          </g>
        ) : kind === 'smirk' ? (
          <g className="hs-mouth" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round">
            <path d="M53.6 66.6 q6.4 4 13.2 -1.8" />
            <path d="M67.4 65.2 l1.8 -1.6" strokeWidth="1.4" />
          </g>
        ) : kind === 'gasp' ? (
          <g className="hs-mouth">
            <ellipse cx="60" cy="69" rx="4.4" ry="6.2" fill={MOUTH} stroke={INK} strokeWidth="1.8" />
            <ellipse cx="60" cy="72" rx="2.6" ry="2" fill={TONGUE} />
          </g>
        ) : kind === 'grin' ? (
          <g className="hs-mouth" stroke={INK} strokeLinejoin="round">
            <path d="M51 64.4 Q60 68 69 64.4 Q67.6 71.4 60 71.4 Q52.4 71.4 51 64.4Z" fill="#fff" strokeWidth="1.8" />
            <path d="M52.6 67 h14.8 M56 65.4 v5 M60 66 v5.4 M64 65.4 v5" strokeWidth="1" />
          </g>
        ) : kind === 'line' ? (
          <path className="hs-mouth" d="M55.6 67 h8.8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        ) : kind === 'shout' ? (
          <g className="hs-mouth" strokeLinejoin="round">
            <path d="M53 63.6 Q60 61.4 67 63.6 Q68 74.6 60 74.6 Q52 74.6 53 63.6Z" fill={MOUTH} stroke={INK} strokeWidth="1.8" />
            <path d="M55.6 71.4 Q60 68.2 64.4 71.4 Q62.4 73.6 60 73.6 Q57.6 73.6 55.6 71.4Z" fill={TONGUE} />
          </g>
        ) : kind === 'kiss' ? (
          <g className="hs-mouth" stroke={INK} strokeLinecap="round">
            <ellipse cx="60" cy="68" rx="2.6" ry="3.1" fill={MOUTH} strokeWidth="1.5" />
            <path d="M57 65.6 q3 -2.2 6 0" fill="none" strokeWidth="1.3" />
          </g>
        ) : kind === 'tongue' ? (
          <g className="hs-mouth">
            <path d="M55 64.6 Q60 68.4 65 64.6 Q64.4 69.6 60 69.6 Q55.6 69.6 55 64.6Z" fill={MOUTH} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
            <path className="hs-tongue" d="M56.8 67.6 q-.2 8.8 3.2 8.8 q3.4 0 3.2 -8.8z" fill={TONGUE} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M60 68.8 v5.6" stroke={INK} strokeWidth=".9" opacity=".6" />
          </g>
        ) : kind === 'wavy' ? (
          <path className="hs-mouth" d="M54.5 67 q2.75 -2.2 5.5 0 q2.75 2.2 5.5 0" stroke={INK} strokeWidth="1.7" fill="none" />
        ) : kind === 'o' ? (
          <ellipse className="hs-mouth" cx="60" cy="67.5" rx="2.4" ry="2.8" fill={MOUTH} stroke={INK} strokeWidth="1.6" />
      ) : null}
    </g>
  );
}

/* ============================ 손발 ============================ */

export function Foot({ v, x, y, s = 1 }: { v: Look; x: number; y: number; s?: number }) {
  const k = 0.78 * s * (v.sp === 'rabbit' || v.sp === 'lop' ? 1.12 : 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} stroke={v.ink} strokeWidth={(LINE * 1.15) / k}>
      {v.sp === 'bird' ? (
        <path d="M-7 -3 C-9.5 1 -8 3.6 -5 2.6 C-4 4.6 -1.6 4.8 0 3 C1.6 4.8 4 4.6 5 2.6 C8 3.6 9.5 1 7 -3 C4 -6 -4 -6 -7 -3Z" fill={v.foot} />
      ) : (
        <>
          <ellipse cx="0" cy="-1" rx="9.5" ry="5.2" fill={v.foot} />
          <path d="M-3 1.4 v2 M3 1.4 v2" fill="none" />
        </>
      )}
    </g>
  );
}

const Hand = ({ v, r = 1 }: { v: Look; r?: number }) => <ellipse rx={3.95 * r} ry={3.55 * r} fill={v.paw} stroke={v.ink} strokeWidth={LINE * 1.15} />;

/** 어깨에서 손끝까지 길이 */
const REACH = 19 * ARM;

type Pt = [number, number];
interface LimbProps {
  v: Look;
  /** 손이 갈 자리 */
  to: Pt;
  /** 팔이 뻗어 나오는 쪽. 없으면 몸 옆 어깨 */
  from?: Pt;
  /** 팔 굵기·길이 배율 */
  s?: number;
  cls?: string;
  /** 손이 팔 위로 (번쩍 든 팔은 손이 잘 보이게) */
  over?: boolean;
  children?: ReactNode;
}
/** 짧은 팔 하나: 길이는 늘 같고, 손이 to에 오도록 from 쪽에서 뻗는다 */
function Limb({ v, to, from, s = 1, cls, over = false, children }: LimbProps) {
  const [fx, fy] = from ?? [to[0] < 60 ? 32 : 88, 82];
  const a = Math.atan2(to[1] - fy, to[0] - fx);
  const root: Pt = [to[0] - Math.cos(a) * REACH * s, to[1] - Math.sin(a) * REACH * s];
  const hand = (
    <g transform={`translate(${to[0]} ${to[1]}) rotate(${(a * 180) / Math.PI - 90})`}>
      <Hand v={v} r={over ? 1.14 : 1} />
    </g>
  );
  return (
    <Swing cls={cls} x={root[0]} y={root[1]}>
      {!over && hand}
      <g transform={`translate(${root[0]} ${root[1]}) rotate(${(a * 180) / Math.PI - 90}) scale(${ARM * s})`}>
        <Fur v={v} part="arm" />
        <Sleeve capped={over} />
      </g>
      {over && hand}
      {children}
    </Swing>
  );
}

/** 소매 있는 옷을 입었을 때 팔에 입히는 소매 */
const OutfitCtx = createContext<Customization['outfit']>('none');
function Sleeve({ capped }: { capped: boolean }) {
  const c = SLEEVE[useContext(OutfitCtx)];
  return c ? (
    // 내린 팔은 어깨 쪽 선 없이 몸통 옷에 이어지고, 번쩍 든 팔은 둥근 어깨로 마무리한다
    <g stroke={INK} strokeWidth="1.9">
      {capped ? (
        <path d="M-8 1 C-9 -8.5 9 -8.5 8 1 L9.4 14 Q0 17.6 -9.4 14Z" fill={c.fill} />
      ) : (
        <>
          <path d="M-7.4 -3 L-9.4 14 Q0 17.6 9.4 14 L7.4 -3 Q0 -9 -7.4 -3Z" fill={c.fill} stroke="none" />
          <path d="M-7.6 0 L-9.4 14 Q0 17.6 9.4 14 L7.6 0" fill="none" />
        </>
      )}
      <path d="M-9 11 Q0 14.6 9 11 L9.6 14.4 Q0 18 -9.6 14.4Z" fill={c.cuff} strokeWidth="1.5" />
    </g>
  ) : null;
}

/** 가만히 있을 때 두 손 자리 */
const REST: Pt = [74.5, 91.5];
const flip = ([x, y]: Pt): Pt => [120 - x, y];
/** 소품과 함께 쓰는 손: 소품 틀(PROP)에 맞춘 자리 */
const PROP = 'translate(60 104) scale(.9) translate(-60 -101)';
const inProp = (x: number, y: number): Pt => [60 + (x - 60) * 0.9, 104 + (y - 101) * 0.9];

/** 번쩍 드는 팔: 각도(0 = 아래, 90 = 옆, 180 = 위)와 어깨 높이로 손 자리를 잡는다 */
function Raised({ v, side, a, y = 73, x = 35, cls, children }: { v: Look; side: 1 | -1; a: number; y?: number; x?: number; cls?: string; children?: (hand: Pt) => ReactNode }) {
  const r = (a * Math.PI) / 180;
  const s = 1.22;
  const from: Pt = [60 + side * x, y];
  const to: Pt = [from[0] + side * Math.sin(r) * REACH * s, from[1] + Math.cos(r) * REACH * s];
  return (
    <Limb v={v} from={from} to={to} s={s} cls={cls} over>
      {children?.(to)}
    </Limb>
  );
}

/** 짧은 검지 하나 */
function Finger({ v, at, dir }: { v: Look; at: Pt; dir: 'up' | 'right' }) {
  const d = dir === 'up' ? `M${at[0]} ${at[1] - 1} v-7` : `M${at[0] + 1} ${at[1]} h7`;
  return (
    <g fill="none">
      <path d={d} stroke={v.ink} strokeWidth="5.4" />
      <path d={d} stroke={v.paw} strokeWidth="3.2" />
    </g>
  );
}

/** 두 손으로 드는 커피잔 */
const Cup = ({ v }: { v: Look }) => (
  <g transform="translate(60 94)" stroke={v.ink} strokeWidth="1.4">
    <path d="M8 -4 q5 0 5 3.6 q0 3.6 -5 3.6" fill="none" />
    <path d="M-8 -7 h16 l-1.2 12 q-.3 2 -2.3 2 h-9 q-2 0 -2.3 -2z" fill="#a8d5f2" />
    <ellipse cy="-7" rx="8" ry="2" fill="#9a6a4c" />
  </g>
);

function FrontHands({ v, action, still }: { v: Look; action: FrontAction; still: boolean }) {
  const two = (p: Pt, cls: [string, string] | [] = [], over = false) => (
    <>
      <Limb v={v} to={flip(p)} cls={cls[0] && `hs-hand ${cls[0]}`} over={over} />
      <Limb v={v} to={p} cls={cls[1] && `hs-hand ${cls[1]}`} over={over} />
    </>
  );
  const up = (a: number, cls: [string, string], y?: number, x?: number) => (
    <>
      <Raised v={v} side={-1} a={a} y={y} x={x} cls={`hs-hand ${cls[0]}`} />
      <Raised v={v} side={1} a={a} y={y} x={x} cls={`hs-hand ${cls[1]}`} />
    </>
  );
  const rest = <Limb v={v} to={flip(REST)} />;
  switch (action) {
    case 'groom':
      return two([70, 78], ['hs-groom-l', 'hs-groom-r'], true);
    case 'nibble':
    case 'stuff':
      return (
        <g className="hs-nibble">
          {!still && <Seed x={60} y={86} />}
          {two([66.5, 89])}
        </g>
      );
    case 'sip':
      return (
        <g className="hs-sip">
          <Cup v={v} />
          {two([69, 95])}
        </g>
      );
    case 'doom':
      return two([73, 98], ['hs-tap-slow-l', 'hs-tap-slow-r']);
    case 'type':
    case 'typeFast':
      return two([73, 98], ['hs-tap-l', 'hs-tap-r']);
    case 'phoneShow':
      return <>{rest}<Raised v={v} side={1} a={158} cls="hs-hand hs-phone-arm" /></>;
    case 'earplug':
      return up(170, ['hs-ear-l', 'hs-ear-r'], 62, 33);
    case 'phoneToss':
      return (
        <>
          {rest}
          <Raised v={v} side={1} a={158} cls="hs-hand hs-toss-arm">
            {([x, y]) => (
              <g className="hs-toss-phone">
                <g transform={`translate(${x + 2} ${y - 14}) rotate(10) scale(.9)`}>
                  <PhoneScreen />
                </g>
              </g>
            )}
          </Raised>
        </>
      );
    case 'hipsway':
      return two([95, 90], [], true);
    case 'blowkiss':
      return <>{rest}<Limb v={v} from={[94, 88]} to={[71, 83]} s={1.15} cls="hs-hand hs-kiss-arm" /></>;
    case 'slam':
      // 책상을 내려치는 두 팔은 SlamDesk가 책상 위에 그린다
      return null;
    case 'think':
      return <>{rest}<Limb v={v} to={[66, 86]} cls="hs-hand hs-think" /></>;
    case 'aha':
      return <>{rest}<Raised v={v} side={1} a={156} cls="hs-hand hs-aha-arm">{(at) => <Finger v={v} at={at} dir="up" />}</Raised></>;
    case 'poke':
      return <>{rest}<Raised v={v} side={1} a={92} y={82} x={38} cls="hs-hand hs-poke-arm">{(at) => <Finger v={v} at={at} dir="right" />}</Raised></>;
    case 'tug':
      return (
        <g className="hs-hand hs-tug-hands">
          <Raised v={v} side={-1} a={86} y={78} x={37} />
          <Raised v={v} side={-1} a={86} y={90} x={34} />
        </g>
      );
    case 'shock':
      return (
        <g className="hs-hand hs-shock-hands">
          <Raised v={v} side={-1} a={104} y={78} x={33} />
          <Raised v={v} side={1} a={104} y={78} x={33} />
        </g>
      );
    case 'quake':
      return <g className="hs-hand hs-quake-hands">{two([88, 74], [], true)}</g>;
    case 'headhold':
      return (
        <g className="hs-hand hs-quake-hands">
          <Limb v={v} from={[34, 66]} to={[29, 46]} over />
          <Limb v={v} from={[86, 66]} to={[91, 46]} over />
        </g>
      );
    case 'cry':
      return <g className="hs-sob">{two([72, 85])}</g>;
    case 'resolve':
      return two([69, 91]);
    case 'kneel':
      return two([86, 101], [], true);
    case 'cider':
      return <g className="hs-can">{two(inProp(69, 91))}</g>;
    case 'ahh':
      return (
        <>
          {rest}
          <Raised v={v} side={1} a={150} cls="hs-hand hs-ahh-arm">
            {([x, y]) => (
              <g transform={`translate(${x + 2} ${y - 12}) rotate(12) scale(.9)`}>
                <CiderCan />
              </g>
            )}
          </Raised>
        </>
      );
    case 'smug':
      // 팔짱: 짧은 두 팔을 배 위에서 엇갈리게 얹는다
      return (
        <>
          <Limb v={v} from={[88, 84]} to={[56, 95]} s={1.5} over />
          <Limb v={v} from={[32, 84]} to={[68, 90]} s={1.5} />
        </>
      );
    case 'shrug':
      return up(76, ['hs-shrug-l', 'hs-shrug-r'], 78, 38);
    case 'slowclap':
      return two([68, 89], ['hs-clap-l', 'hs-clap-r']);
    case 'tongue':
      return up(144, ['hs-taunt-l', 'hs-taunt-r'], 70, 36);
    case 'meal':
      return <g className="hs-eat"><Limb v={v} to={inProp(45, 94)} /><Limb v={v} to={inProp(77, 90)} /></g>;
    case 'game':
      return <><Limb v={v} to={inProp(40, 97)} cls="hs-hand hs-tap-l" /><Limb v={v} to={inProp(80, 97)} cls="hs-hand hs-tap-r" /></>;
    case 'phone':
      return two(inProp(71, 96));
    case 'read':
      return two(inProp(80, 94));
    case 'shower':
      return (
        <>
          <Limb v={v} from={[34, 66]} to={[39, 45]} cls="hs-hand hs-groom-l" over />
          <Limb v={v} from={[86, 66]} to={[81, 45]} cls="hs-hand hs-groom-r" over />
        </>
      );
    case 'snack':
      return <><Limb v={v} to={inProp(46, 97)} /><g className="hs-nibble"><Limb v={v} to={[71, 83]} /></g></>;
    case 'yawn':
      return up(154, ['hs-stretch-l', 'hs-stretch-r'], 68, 37);
    case 'dance':
      return up(140, ['hs-dance-l', 'hs-dance-r'], 72, 36);
    case 'cheer':
      return up(146, ['hs-cheer-l', 'hs-cheer-r'], 71, 37);
    case 'hug':
      return up(104, ['hs-hug-l', 'hs-hug-r'], 76, 38);
    case 'sneeze':
      return two([67.5, 84]);
    case 'shy':
      return two([80, 77], [], true);
    case 'heart':
      return (
        <g className="hs-heart-hold">
          <g transform={PROP}>
            <path d="M60 101 C46 91 48 79 55 79 C58 79 60 81 60 83.5 C60 81 62 79 65 79 C72 79 74 91 60 101Z" fill="#ff8fa8" stroke={v.ink} strokeWidth="1.5" />
            <path d="M54 84 q-1.6 2 -.4 4" stroke="#fff" strokeWidth="1.4" fill="none" />
          </g>
          {two(inProp(71.5, 92))}
        </g>
      );
    case 'wave':
      return <>{rest}<Raised v={v} side={1} a={142} y={72} x={36} cls="hs-wave" /></>;
    default:
      return two(REST);
  }
}

/**
 * 오목눈이는 손이 없다: 몸 옆의 날개만 쓴다.
 * 접고 있다가, 신나면 두 날개를 들어 파닥, 인사는 한쪽 날개, 안아줄 땐 활짝.
 */
const WING: Partial<Record<FrontAction, 'up' | 'one' | 'open' | 'ear' | 'front'>> = {
  cheer: 'up', dance: 'up', yawn: 'up', tongue: 'up', slam: 'up', shock: 'open',
  headhold: 'ear', quake: 'ear', earplug: 'ear',
  wave: 'one', phoneShow: 'one', phoneToss: 'one', blowkiss: 'one', ahh: 'one', aha: 'one', poke: 'one',
  hug: 'open', shrug: 'open', hipsway: 'open', tug: 'open',
  sip: 'front', nibble: 'front', stuff: 'front', heart: 'front', cider: 'front', smug: 'front', slowclap: 'front', shy: 'front', sneeze: 'front', meal: 'front', phone: 'front', read: 'front', snack: 'front', game: 'front',
};
function Wing({ v, side, a, y = 70, cls }: { v: Look; side: 1 | -1; a: number; y?: number; cls?: string }) {
  const x = 60 + side * 38;
  return (
    <Swing cls={cls} x={x} y={y}>
      <g transform={`translate(${x} ${y}) rotate(${-side * a}) scale(.78)`}>
        <Fur v={v} part="arm" />
      </g>
    </Swing>
  );
}
function BirdWings({ v, action, still }: { v: Look; action: FrontAction; still: boolean }) {
  const mode = WING[action];
  const pair = (a: number, y?: number, flap = false) => (
    <>
      <Wing v={v} side={-1} a={a} y={y} cls={flap ? 'hs-flap-l' : undefined} />
      <Wing v={v} side={1} a={a} y={y} cls={flap ? 'hs-flap-r' : undefined} />
    </>
  );
  return (
    <>
      {(action === 'nibble' || action === 'stuff') && !still && <Seed x={60} y={90} />}
      {action === 'sip' && <g className="hs-sip"><Cup v={v} /></g>}
      {action === 'heart' && (
        <path className="hs-heart-hold" d="M60 103 C46 93 48 81 55 81 C58 81 60 83 60 85.5 C60 83 62 81 65 81 C72 81 74 93 60 103Z" fill="#ff8fa8" stroke={v.ink} strokeWidth="1.5" />
      )}
      {mode === 'up' ? pair(118, 68, true) : mode === 'open' ? pair(82) : mode === 'ear' ? pair(164, 66) : mode === 'front' ? pair(-26) : mode === 'one' ? (
        <>
          <Wing v={v} side={-1} a={4} />
          <Wing v={v} side={1} a={118} y={68} cls="hs-flap-r" />
        </>
      ) : pair(4)}
    </>
  );
}

/** 책상을 쾅! 내려치는 장면: 책상, 번쩍 든 두 팔, 충격 표시 (책상 앞쪽에서 캐릭터가 선 것처럼 보인다) */
function SlamDesk({ v }: { v: Look }) {
  const y = 92;
  const ray = (x: number, d: number) => `M${x + 12 * d} ${y - 8} l${7 * d} -4 M${x + 8 * d} ${y - 16} l${4 * d} -7 M${x + 14 * d} ${y - 1} l${7 * d} 0`;
  return (
    <>
      <g stroke={INK} strokeWidth="1.6">
        <rect x="6" y={y} width="108" height="8" rx="3" fill="#dba76d" />
        <rect x="9" y={y + 8} width="102" height="16" fill="#c4854a" />
        <path d={`M16 ${y + 3.4} h26 M60 ${y + 3.4} h12`} stroke="#b3763e" strokeWidth="1.2" fill="none" />
      </g>
      {v.sp !== 'bird' && (
        <>
          <Raised v={v} side={-1} a={150} y={74} x={35} cls="hs-hand hs-slam-l" />
          <Raised v={v} side={1} a={150} y={74} x={35} cls="hs-hand hs-slam-r" />
        </>
      )}
      <g className="hs-impact" fill="none" stroke="#e8504b" strokeWidth="2.6">
        <path d={ray(24, -1)} />
        <path d={ray(96, 1)} />
        <text x="85" y="19" fontSize="17" fontWeight="900" fontFamily="system-ui, sans-serif" fill="#e8504b" stroke="#fff" strokeWidth="3" paintOrder="stroke" transform="rotate(10 96 14)">쾅!</text>
      </g>
    </>
  );
}

/* ============================ 정면 (앉은 자세) ============================ */

/** 귀 자리: 머리 위 양쪽 (dx, y, 크기, 기울기)와 움직임 이름·축 */
const EAR_AT: Record<EarKind, { x: number; y: number; s: number; r: number; cls: string; pivot: Pt }> = {
  round: { x: 28, y: 33, s: 0.8, r: 20, cls: 'hs-ear', pivot: [24, 41] },
  long: { x: 15, y: 23, s: 0.86, r: 7, cls: 'hs-bun', pivot: [13, 36] },
  tri: { x: 25, y: 29, s: 0.95, r: 16, cls: 'hs-ear', pivot: [22, 39] },
  lop: { x: 31.5, y: 55, s: 0.96, r: -15, cls: 'hs-lop', pivot: [27, 37] },
};

function Ears({ v, halo = false }: { v: Look; halo?: boolean }) {
  const kind = earOf(v.sp);
  if (!kind) return null;
  const at = EAR_AT[kind];
  return (
    <>
      {([-1, 1] as const).map((s) => (
        <Swing key={s} cls={halo ? undefined : `${at.cls}-${s < 0 ? 'l' : 'r'}`} x={60 + s * at.pivot[0]} y={at.pivot[1]}>
          <g transform={`translate(${60 + s * at.x} ${at.y}) scale(${s * at.s} ${at.s}) rotate(${at.r})`}>{halo ? <path d={EAR_PATH[kind]} /> : <Fur v={v} part="ear" />}</g>
        </Swing>
      ))}
    </>
  );
}

/** 옷: 털 위에 살짝 부풀려 입힌다 (배 위쪽까지만, 얼굴은 안 가린다) */
const PUFF_OUT = 'translate(60 107) scale(1.035 1.02) translate(-60 -107)';
/** 몸을 감싸는 옷 (옆 윤곽선도 옷이 가린다). 값은 옷이 시작되는 높이 */
const WRAPS: Partial<Record<Customization['outfit'], number>> = { cardigan: 80, suit: 80, bubble: 80, skeleton: 80, hanbok: 80, scarf: 0 };

/** 통째로 쓰는 옷: 몸은 껍데기 모양(과 얼굴 구멍) 안쪽만 보인다 */
function Clad({ id, uid, view, children }: { id: Customization['outfit']; uid: string; view: View; children: ReactNode }) {
  const d = SHELL[id]?.[view];
  if (!d) return <>{children}</>;
  return (
    <>
      <clipPath id={`${uid}-clad`}>
        <path d={d} />
        <path d={ellipsePath(HOLE[view])} />
      </clipPath>
      <g clipPath={`url(#${uid}-clad)`}>{children}</g>
    </>
  );
}
const Shell = ({ id, view }: { id: Customization['outfit']; view: View }) => (SHELL[id] ? <image href={shellUrl(id, view)} x="0" y="0" width={VIEW_BOX[view][0]} height={VIEW_BOX[view][1]} /> : null);

function Wear({ id, uid }: { id: Customization['outfit']; uid: string }) {
  if (id === 'none') return null;
  if (SHELL[id]) return <Shell id={id} view="front" />;
  if (id === 'box') return <FrontOutfit id="box" />;
  const wrap = WRAPS[id] ?? null;
  return (
    <>
      <clipPath id={`${uid}-wear`}>
        <path d={MOCHI} transform={wrap === null ? undefined : PUFF_OUT} />
      </clipPath>
      <g clipPath={`url(#${uid}-wear)`}>
        <FrontOutfit id={id} />
      </g>
      {!!wrap && (
        <>
          <clipPath id={`${uid}-hem`}>
            <rect x="0" y={wrap} width="120" height="40" />
          </clipPath>
          <g clipPath={`url(#${uid}-hem)`}>
            <path d={MOCHI} transform={PUFF_OUT} fill="none" stroke={INK} strokeWidth="1.5" />
          </g>
        </>
      )}
      {(id === 'tie' || id === 'suit') && (
        <g stroke={INK} strokeWidth="1.1" transform={`translate(60 ${id === 'suit' ? 86 : 84.4}) scale(${id === 'suit' ? 0.9 : 1.05}) translate(-60 -78)`}>
          <path d="M55.5 78 l4.5 3 4.5 -3z" fill="#fff" />
          <path d="M58 80.6 h4 l2 12 -4 4 -4 -4z" fill={id === 'suit' ? '#d84b4b' : '#4f86e0'} />
        </g>
      )}
    </>
  );
}

const HOLDABLE: FrontAction[] = ['idle', 'sniff', 'look', 'type', 'wave', 'cheer'];

function FrontView({ v, action, custom, className, still }: { v: Look; action: FrontAction; custom: Customization; className: string; still: boolean }) {
  const uid = `hc-${useId().replace(/:/g, '')}`;
  const { sp } = v;
  const kind = earOf(sp);
  const eyes = EYES[action] ?? 'open';
  const eyeY = FY + EYE_DY + (action === 'look' ? -2 : 0);
  const holding = custom.hand !== 'none' && sp !== 'bird' && HOLDABLE.includes(action);
  const hold: Pt = action === 'wave' || action === 'cheer' ? [106, 57] : [REST[0] + 2, REST[1]];
  return (
    <svg viewBox="0 0 120 120" className={`hs hs-front act-${action} ${className}`} aria-hidden>
      <ellipse className="hs-shadow" cx="60" cy="108.5" rx="36" ry="3.8" fill="#784f32" opacity=".15" />

      <g className="hs-bob" strokeLinecap="round" strokeLinejoin="round">
        {/* 다크 모드에서만 보이는 밝은 테두리 (어두운 배경에 윤곽이 묻히지 않게) */}
        <g className="hs-halo" fill="none" strokeWidth="6">
          <Ears v={v} halo />
          <path d={MOCHI} />
        </g>
        {sp === 'cat' && (
          <g transform="translate(98 77) rotate(20)">
            <Fur v={v} part="tail" />
          </g>
        )}
        {kind !== 'lop' && <Ears v={v} />}
        <Clad id={custom.outfit} uid={uid} view="front"><Fur v={v} part="body" /></Clad>
        {action === 'stuff' && sp !== 'bird' && (
          <g className="hs-cheeks">
            <g transform="translate(24 82) rotate(-82) scale(.8)"><Fur v={v} part="puff" /></g>
            <g transform="translate(96 82) scale(-1 1) rotate(-82) scale(.8)"><Fur v={v} part="puff" /></g>
          </g>
        )}
        <Wear id={custom.outfit} uid={uid} />
        <Foot v={v} x={46} y={107} />
        <Foot v={v} x={74} y={107} />

        <Eyes sp={sp} kind={eyes} cx={60} y={eyeY} />
        <g transform={`translate(60 ${FY + 0.4})`}>
          <Mouth sp={sp} kind={MOUTHS[action] ?? 'w'} />
          <Nose sp={sp} />
        </g>
        {action === 'doze' && <circle className="hs-snot" cx="65" cy="75.5" r="3" fill="#d6efff" stroke="#8cc3e6" strokeWidth="1" />}
        {kind === 'lop' && <Ears v={v} />}

        {action !== 'ahh' || sp === 'bird' ? (
          <g transform={action === 'ahh' ? 'translate(2 6)' : PROP}>
            <HeldProp action={action} />
          </g>
        ) : null}
        <OutfitCtx.Provider value={custom.outfit}>{sp === 'bird' ? <BirdWings v={v} action={action} still={still} /> : <FrontHands v={v} action={action} still={still} />}</OutfitCtx.Provider>
        {holding && (
          <g className={action === 'wave' ? 'hs-wave' : undefined} style={action === 'wave' ? { transformBox: 'view-box', transformOrigin: '96px 72px' } : undefined}>
            <g transform={`translate(${hold[0]} ${hold[1]})`}>
              <g transform="rotate(18) scale(.7)"><HandItem id={custom.hand} /></g>
              <Hand v={v} />
            </g>
          </g>
        )}

        {action === 'slam' && <OutfitCtx.Provider value={custom.outfit}><SlamDesk v={v} /></OutfitCtx.Provider>}
        {custom.glasses && (
          <g stroke={INK} strokeWidth="1.6" fill="#ffffff" fillOpacity=".18">
            <circle cx={60 - EYE_DX} cy={eyeY} r="8.6" />
            <circle cx={60 + EYE_DX} cy={eyeY} r="8.6" />
            <path d={`M${60 - EYE_DX + 8.6} ${eyeY - 0.6} q${EYE_DX - 8.6} -4 ${2 * (EYE_DX - 8.6)} 0`} fill="none" />
          </g>
        )}
        <g transform={custom.hat === 'headset' ? 'translate(60 34) scale(1.2)' : 'translate(60 27)'}>
          <Hat id={custom.hat} side={false} />
        </g>
        {action === 'shower' && (
          // 머리 위 거품
          <g fill="#ffffff" stroke="#a9c4d4" strokeWidth="1.2" transform="translate(0 9)">
            <circle cx="39" cy="31" r="5.5" />
            <circle cx="44" cy="23" r="7.5" />
            <circle cx="55" cy="17" r="8.5" />
            <circle cx="67" cy="16" r="8" />
            <circle cx="77" cy="22" r="7.5" />
            <circle cx="82" cy="31" r="5.5" />
            <path d="M50 14 q3 -3 6 -1 M70 13 q3 -2 5 0" fill="none" stroke="#bfe3f7" strokeWidth="1.4" />
          </g>
        )}
      </g>

      {action === 'dizzy' && (
        <g className="hs-stars" fill="#ffd23c" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <path d={star(42, 12, 5)} />
          <path d={star(78, 10, 4.2)} />
          <path d={star(60, 4, 3.6)} />
        </g>
      )}
      {action === 'dance' && (
        <g className="hs-notes" fill={INK} fontFamily="system-ui, sans-serif" fontWeight="700">
          <text x="96" y="30" fontSize="13">♪</text>
          <text x="10" y="24" fontSize="11">♫</text>
        </g>
      )}
      {action === 'cheer' && (
        <g className="hs-sparkle" fill="#ffd23c" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <path d={star(14, 14, 5)} />
          <path d={star(106, 12, 4.4)} />
          <path d={star(60, 5, 3.4)} />
        </g>
      )}
      {(action === 'hug' || action === 'heart' || action === 'shy') && (
        <g className="hs-hearts" fill="#ff8fa8" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <path d="M101 24 c-6 -5 -7 -10 -3 -10 c2 0 3 1.2 3 2.6 c0 -1.4 1 -2.6 3 -2.6 c4 0 3 5 -3 10z" />
          <path d="M16 30 c-4.4 -3.6 -5 -7.4 -2.2 -7.4 c1.6 0 2.2 .9 2.2 1.9 c0 -1 .6 -1.9 2.2 -1.9 c2.8 0 2.2 3.8 -2.2 7.4z" />
        </g>
      )}
      {action === 'phoneShow' && (
        <g className="hs-phone-wag">
          <g transform="translate(108 41) rotate(8) scale(.9)">
            <PhoneScreen />
          </g>
        </g>
      )}
      {action === 'phoneToss' && sp === 'bird' && (
        <g className="hs-toss-phone">
          <g transform="translate(108 36) rotate(10) scale(.9)">
            <PhoneScreen />
          </g>
        </g>
      )}
      {action === 'earplug' && (
        <g className="hs-notes" fill={INK} fontFamily="system-ui, sans-serif" fontWeight="700">
          <text x="96" y="22" fontSize="13">♪</text>
          <text x="8" y="18" fontSize="11">♫</text>
          <text x="58" y="10" fontSize="10">♪</text>
        </g>
      )}
      {action === 'hipsway' && (
        <g className="hs-sparkle" fill="#ffd23c" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <path d={star(12, 24, 5)} />
          <path d={star(108, 20, 4.4)} />
        </g>
      )}
      {action === 'soul' && (
        // 영혼 이탈: 반투명한 작은 내가 스르르 빠져나간다
        <g className="hs-soul" opacity=".75">
          <path d="M60 4 C48 4 44 14 45 22 C46 30 44 34 40 38 C46 38 50 35 52 32 C54 36 58 37 62 34 C66 37 70 36 72 32 C74 35 78 37 82 36 C77 32 76 27 76 21 C76 12 71 4 60 4Z" fill="#f4f8ff" stroke="#9fb4d8" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M54 17 v3 M66 17 v3 M57 25 q3 2 6 0" stroke="#6f7fb5" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      )}
      {action === 'cider' && (
        <g className="hs-fizz" fill="#ffffff" stroke="#7fc6a0" strokeWidth="1.1">
          <circle cx="52" cy="80" r="2.2" />
          <circle cx="60" cy="74" r="2.8" />
          <circle cx="68" cy="79" r="2" />
          <circle cx="57" cy="68" r="1.6" />
        </g>
      )}
      {action === 'ahh' && (
        <>
          <g className="hs-fizz-loop" fill="#ffffff" stroke="#7fc6a0" strokeWidth="1.1">
            <circle cx="98" cy="22" r="2.4" />
            <circle cx="108" cy="16" r="1.8" />
            <circle cx="104" cy="28" r="1.5" />
          </g>
          <g className="hs-sparkle" fill="#ffd23c" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
            <path d={star(14, 22, 5)} />
            <path d={star(60, 6, 3.6)} />
          </g>
        </>
      )}
      {action === 'blowkiss' && (
        <g className="hs-kiss-heart">
          <path d="M80 70 c-6 -5 -7 -10 -3 -10 c2 0 3 1.2 3 2.6 c0 -1.4 1 -2.6 3 -2.6 c4 0 3 5 -3 10z" fill="#ff8fa8" stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        </g>
      )}
      {action === 'shower' && (
        <g className="hs-bubbles" fill="#e9f7ff" stroke="#8cc3e6" strokeWidth="1">
          <circle cx="104" cy="44" r="3.4" />
          <circle cx="111" cy="32" r="2.4" />
          <circle cx="14" cy="46" r="2.8" />
          <circle cx="9" cy="34" r="1.8" />
        </g>
      )}
      {action === 'phone' && (
        <g className="hs-hearts" fill="#ff8fa8" stroke={INK} strokeWidth="1" strokeLinejoin="round">
          <path d="M101 24 c-6 -5 -7 -10 -3 -10 c2 0 3 1.2 3 2.6 c0 -1.4 1 -2.6 3 -2.6 c4 0 3 5 -3 10z" />
        </g>
      )}
      {action === 'game' && (
        <g className="hs-sparkle" fill="#ffd23c" stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
          <path d={star(104, 20, 4.4)} />
        </g>
      )}
      {action === 'meal' && (
        <g className="hs-steam" stroke="#c8c0b8" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M53 86 q-2 -3 0 -6" />
          <path d="M60 85 q-2 -3 0 -6" />
          <path d="M67 86 q-2 -3 0 -6" />
        </g>
      )}
      {action === 'sneeze' && (
        <g className="hs-achoo">
          <g fill="#fff" stroke={INK} strokeWidth="1.2">
            <circle cx="112" cy="72" r="4" />
            <circle cx="119" cy="66" r="5" />
            <circle cx="122" cy="76" r="3.6" />
          </g>
          <text x="98" y="12" fontSize="11" fontWeight="800" fill={INK} fontFamily="system-ui, sans-serif">에취!</text>
        </g>
      )}
      {action === 'doom' && (
        <g>
          <path className="hs-sweat" d="M100 34 q4 6 0 9 q-4 -3 0 -9z" fill="#8fd0ff" stroke={INK} strokeWidth="1" />
          <g className="hs-soul" fill="#f2f2ea" stroke={INK} strokeWidth="1.2" strokeLinejoin="round">
            <path d="M18 30 q-7 -2 -6 -9 q1 -7 7 -6 q6 -1 7 6 q1 5 -3 7 l1 5 l-3 -3 l-3 3z" />
            <circle cx="16.5" cy="20.5" r="1" fill={INK} stroke="none" />
            <circle cx="21.5" cy="20.5" r="1" fill={INK} stroke="none" />
          </g>
          <g stroke={INK} strokeWidth="1.1" fill="none" strokeLinecap="round" opacity=".7">
            <path d="M34 12 q2 -3 0 -6" className="hs-fume" />
            <path d="M86 12 q2 -3 0 -6" className="hs-fume" />
          </g>
        </g>
      )}
      {action === 'typeFast' && <path className="hs-sweat" d="M98 30 q4 6 0 9 q-4 -3 0 -9z" fill="#8fd0ff" stroke={INK} strokeWidth="1" />}
      {action === 'sip' && (
        <g className="hs-steam" stroke="#c8c0b8" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M57 82 q-2 -3 0 -6" />
          <path d="M63 82 q-2 -3 0 -6" />
        </g>
      )}
    </svg>
  );
}

/* ============================ 옆모습 (걷기/달리기) ============================ */

/** 상자·목도리·사원증은 얼굴을 안 가리게 줄이고, 몸을 감싸는 옷은 그대로 */
const WEAR_S = 'translate(66 93) scale(.86) translate(-66 -92)';
const wearS = (id: Customization['outfit']) => (id === 'box' || id === 'scarf' || id === 'badge' ? WEAR_S : 'translate(0 2)');
const PUFF_S = 'translate(68 92) scale(1.03 1.02) translate(-68 -92)';

function SideWear({ id, uid, path, puff, wear, top }: { id: Customization['outfit']; uid: string; path: string; puff: string; wear: string; top: number }) {
  if (id === 'none' || id === 'tie' || SHELL[id]) return null;
  const wrap = id !== 'badge' && id !== 'scarf' && id !== 'sash';
  return (
    <>
      <clipPath id={`${uid}-wear`}>
        <path d={path} transform={wrap ? puff : undefined} />
      </clipPath>
      <g clipPath={`url(#${uid}-wear)`}>
        <g transform={wear}>
          <SideOutfit id={id} />
        </g>
      </g>
      {wrap && (
        <>
          <clipPath id={`${uid}-hem`}>
            <rect x="0" y={top} width="140" height="40" />
          </clipPath>
          <g clipPath={`url(#${uid}-hem)`}>
            <path d={path} transform={puff} fill="none" stroke={INK} strokeWidth="1.5" />
          </g>
        </>
      )}
    </>
  );
}

/** 옆모습 꼬리·귀 자리 (먼 귀는 몸 뒤, 가까운 귀는 몸 앞) */
const TAIL_S: Partial<Record<Species, string>> = { rabbit: 'translate(20 76)', lop: 'translate(20 76)', cat: 'translate(26 62) scale(-1.05 1.05) rotate(30)', bird: 'translate(30 70) rotate(68)' };
const EAR_S: Record<EarKind, { far?: string; near: string; cls: [string, string]; pivot: Pt }> = {
  round: { far: 'translate(93 32) rotate(22) scale(.64)', near: 'translate(74 31) rotate(-8) scale(.8)', cls: ['', 'hs-ear-r'], pivot: [75, 39] },
  long: { far: 'translate(88 21) rotate(8) scale(.84)', near: 'translate(73 21) rotate(-12) scale(.92)', cls: ['hs-bun-s2', 'hs-bun-s'], pivot: [77, 36] },
  tri: { far: 'translate(97 30) rotate(24) scale(.74)', near: 'translate(76 25) rotate(-6) scale(.9)', cls: ['', 'hs-ear-r'], pivot: [77, 35] },
  lop: { near: 'translate(76 51) rotate(8) scale(.95)', cls: ['', 'hs-lop-s'], pivot: [77, 34] },
};

function SideView({ v, action, custom, className }: { v: Look; action: SideAction; custom: Customization; className: string }) {
  const uid = `hs-${useId().replace(/:/g, '')}`;
  const { sp } = v;
  const kind = earOf(sp);
  const ear = kind && EAR_S[kind];
  const leg = action === 'stand' ? 'hs-leg' : 'hs-leg moving';
  const bird = sp === 'bird';
  return (
    <svg viewBox="0 0 140 100" className={`hs hs-side act-${action} ${className}`} aria-hidden>
      <ellipse className="hs-shadow" cx="68" cy="93.5" rx="40" ry="3.6" fill="#784f32" opacity=".15" />

      <g className="hs-bob" strokeLinecap="round" strokeLinejoin="round">
        <g className="hs-halo" fill="none" strokeWidth="6">
          {ear && kind && <g transform={ear.near}><path d={EAR_PATH[kind]} /></g>}
          <path d={MOCHI_S} />
        </g>
        {/* 먼 쪽 다리: 새는 다리가 두 개라 한쪽에 하나씩 */}
        {!bird && <g className={`${leg} leg-fb`}><Foot v={v} x={48} y={92.5} s={0.85} /></g>}
        <g className={`${leg} leg-ff`}><Foot v={v} x={bird ? 64 : 92} y={92.5} s={bird ? 0.85 : 0.75} /></g>
        {sp === 'hamster' && <circle cx="21.5" cy="77" r="3.8" fill={v.paw} stroke={v.ink} strokeWidth={LINE * 1.15} />}
        {TAIL_S[sp] && <g transform={TAIL_S[sp]}><Fur v={v} part="tail" /></g>}
        {ear?.far && (
          <Swing cls={ear.cls[0] || undefined} x={ear.pivot[0] + 12} y={ear.pivot[1]}>
            <g transform={ear.far}><Fur v={v} part="ear" /></g>
          </Swing>
        )}

        <Clad id={custom.outfit} uid={uid} view="side"><Fur v={v} part="side" /></Clad>
        <SideWear id={custom.outfit} uid={uid} path={MOCHI_S} puff={PUFF_S} wear={wearS(custom.outfit)} top={custom.outfit === 'box' ? 69 : 74} />
        {ear && (
          <Swing cls={ear.cls[1]} x={ear.pivot[0]} y={ear.pivot[1]}>
            <g transform={ear.near}><Fur v={v} part="ear" /></g>
          </Swing>
        )}

        <Shell id={custom.outfit} view="side" />
        <g className="hs-blink"><Eye sp={sp} x={95} y={SFY - 1} /></g>
        <g transform={`translate(${bird ? 113.5 : 114} ${SFY + 3})`}><Nose sp={sp} side /></g>
        {!bird && <path d={`M113.6 ${SFY + 6.4} q-.6 2.4 -2.6 2.3 q-1.8 0 -2.2 -1.8`} fill="none" stroke={LINE_INK} strokeWidth="1.4" />}
        {bird && <g transform="translate(62 62) rotate(58) scale(1.08)"><Fur v={v} part="arm" /></g>}

        {(custom.outfit === 'tie' || custom.outfit === 'suit') && (
          <path d="M101 77.6 l3.2 -.8 1.4 8.6 -2.4 2.6 -2 -2.4z" fill={custom.outfit === 'suit' ? '#d84b4b' : '#4f86e0'} stroke={INK} strokeWidth="1.1" />
        )}
        {custom.hand !== 'none' && !bird && (action === 'stand' || action === 'walk') && (
          <g transform="translate(97 85)">
            <g transform="scale(.8)"><HandItem id={custom.hand} /></g>
            <Hand v={v} />
          </g>
        )}

        {/* 가까운 쪽 다리 */}
        {!bird && <g className={`${leg} leg-nb`}><Foot v={v} x={55} y={93} /></g>}
        <g className={`${leg} leg-nf`}><Foot v={v} x={bird ? 78 : 82} y={93} s={bird ? 0.95 : 0.8} /></g>

        {custom.glasses && (
          <g stroke={INK} strokeWidth="1.6" fill="#ffffff" fillOpacity=".18">
            <circle cx="95" cy={SFY - 1} r="8" />
            <path d={`M87 ${SFY - 2} L76 ${SFY - 6}`} fill="none" />
          </g>
        )}
        <g transform="translate(86 31) rotate(14) scale(.82)">
          <Hat id={custom.hat} side />
        </g>
      </g>
    </svg>
  );
}

/** 자는 귀 자리: 살짝 눕힌다 */
const EAR_Z: Record<EarKind, { x: number; y: number; s: number; r: number }> = {
  round: { x: 33, y: 51, s: 0.76, r: 34 },
  long: { x: 27, y: 41, s: 0.84, r: 62 },
  tri: { x: 29, y: 47, s: 0.88, r: 28 },
  lop: { x: 43, y: 68, s: 0.88, r: -10 },
};

/** 자는 자세: 앞을 보고 납작 엎드려 눈 감고, 앞발은 턱 밑에 */
function SleepView({ v, custom, className }: { v: Look; custom: Customization; className: string }) {
  const uid = `hz-${useId().replace(/:/g, '')}`;
  const { sp } = v;
  const kind = earOf(sp);
  const at = kind && EAR_Z[kind];
  const ears = at && ([-1, 1] as const).map((s) => (
    <g key={s} transform={`translate(${70 + s * at.x} ${at.y}) scale(${s * at.s} ${at.s}) rotate(${at.r})`}><Fur v={v} part="ear" /></g>
  ));
  return (
    <svg viewBox="0 0 140 100" className={`hs hs-side act-sleep ${className}`} aria-hidden>
      <ellipse className="hs-shadow" cx="70" cy="93" rx="50" ry="3.8" fill="#784f32" opacity=".15" />
      <g className="hs-bob" strokeLinecap="round" strokeLinejoin="round">
        <g className="hs-halo" fill="none" strokeWidth="6"><path d={LOAF} /></g>
        {sp === 'cat' && <g transform="translate(117 74) rotate(38)"><Fur v={v} part="tail" /></g>}
        {kind !== 'lop' && ears}
        <Clad id={custom.outfit} uid={uid} view="loaf"><Fur v={v} part="loaf" /></Clad>
        <Shell id={custom.outfit} view="loaf" />
        <SideWear id={custom.outfit} uid={uid} path={LOAF} puff="translate(70 92) scale(1.02) translate(-70 -92)" wear="translate(70 94) scale(.92 .5) translate(-70 -92)" top={86} />
        {sp === 'bird' && ([-1, 1] as const).map((s) => (
          <g key={s} transform={`translate(${70 + s * 45} 66) rotate(${-s * 14}) scale(.66)`}><Fur v={v} part="arm" /></g>
        ))}
        <Eyes sp={sp} kind="closed" cx={70} y={71} />
        <g transform="translate(70 76)">
          <Mouth sp={sp} kind="w" />
          <Nose sp={sp} />
        </g>
        {kind === 'lop' && ears}
        {sp !== 'bird' && ([-1, 1] as const).map((s) => <g key={s} transform={`translate(${70 + s * 10} 89.5)`}><Hand v={v} r={1.2} /></g>)}
        {custom.glasses && (
          // 자는 동안엔 이마 위로
          <g stroke={INK} strokeWidth="1.5" fill="#ffffff" fillOpacity=".25">
            <circle cx="61" cy="55" r="6" />
            <circle cx="79" cy="55" r="6" />
            <path d="M67 54.5 h6" fill="none" />
          </g>
        )}
        <g transform="translate(70 47) rotate(-8) scale(.8)">
          <Hat id={custom.hat} side={false} />
        </g>
      </g>

      <g className="hs-zzz" fill={LINE_INK} fontWeight="800" fontFamily="system-ui, sans-serif">
        <text x="112" y="36" fontSize="10">z</text>
        <text x="121" y="25" fontSize="14">Z</text>
      </g>
    </svg>
  );
}

function star(cx: number, cy: number, r: number): string {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join(' L')}Z`;
}

