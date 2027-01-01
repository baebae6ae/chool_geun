/**
 * 세로 홍보 쇼츠 (개발용, 1080×1920). ?shorts&v=toilet|meeting|second|coffee 로 연다. 찍는 법은 scripts/store/README.md.
 * - 언제나 중심 기능(월급이 실시간으로 쌓이는 걸 본다)이 주인공이다. 다른 기능은 양념으로만.
 * - 돈을 벌어 주는 앱(앱테크)으로 보이면 안 된다. 회사에서 받는 내 월급을 시간으로 계산해 보여 줄 뿐이다:
 *   숫자판은 "○○분 치 월급"과 기준 월급을 적고, "+₩"·쏟아지는 동전·"벌었습니다"·"앱을 켜 두면" 같은 말은 쓰지 않는다.
 * - 마지막 말은 문장 중간에서 끊기고, 첫 말이 그 문장을 완성한다 ("회의도 커피도 월급이면 당연히" → "화장실 10분도 월급으로 3,023원"). 말줄임표는 붙이지 않는다.
 * - 글자는 쇼츠·릴스·틱톡 버튼이 덮지 않는 곳(위 220px 아래, 아래 420px 위)에만 둔다.
 */
import { flushSync } from 'react-dom';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { GoalIconArt } from '../components/GoalIconArt';
import type { FrontAction } from '../components/hamster/HamsterSprite';
import { MoneyPile } from '../components/habitat/MoneyPile';
import { clamp, eio, eo, lerp, seg } from '../components/payday/kit';
import { Actor, at, Clip, last, look, Pop, Rays, shake, Slam } from './Promo';
import './promo.css';
import './shorts.css';

const HAM = look('hamster', 'tie');
const BOSS = look('cat', 'suit', { glasses: true });
const LINE = '#5b3a2a';
/** 앱 장면과 같은 시급 (월급 304만 7천 원) */
const HOUR = 18_137;
const SEC = HOUR / 3600;
type P = { t: number };
type Cue = { at: number; sfx: string; dur?: number };
type Scene = [number, (p: P) => ReactNode];
const ko = (n: number) => Math.floor(n).toLocaleString('ko-KR');
const fill = (background: string): CSSProperties => at({ inset: 0, background });

/* ───────── 부품 ───────── */
/** 자막 한 줄. now면 쾅 찍히지 않고 처음부터 떠 있다 (영상 첫 프레임용) */
const Cap = ({ t, a = 0.03, y = 222, hot = false, size = 128, now = false, children }: { t: number; a?: number; y?: number; hot?: boolean; size?: number; now?: boolean; children: ReactNode }) => {
  const h = <h1 className={`sh-cap ${hot ? 'hot' : ''}`} style={{ fontSize: size }}>{children}</h1>;
  const s: CSSProperties = { left: 0, right: 0, top: y, textAlign: 'center' };
  return now ? <div style={at(s)}>{h}</div> : <Slam t={t} a={a} style={s}>{h}</Slam>;
};
/** 앱의 「오늘 번 돈」 판과 같은 모양의 미터기 */
function Meter({ won, label, pop = 0 }: { won: number; label: string; pop?: number }) {
  return (
    <div className="sh-meter" style={{ transform: `scale(${1 + 0.07 * pop})` }}>
      <i /><i />
      <small>{label}</small>
      <b style={won >= 1e6 ? { fontSize: 122 } : undefined}>₩ {ko(won)}<em>.{String(Math.floor((won % 1) * 100)).padStart(2, '0')}</em></b>
      <u>월급 304만 7천 원 기준</u>
    </div>
  );
}
/** 차오르다가 정확히 그 시간 치 금액에서 멈춘다 (더 오르면 적힌 시간과 안 맞는다) */
const climb = (t: number, a: number, d: number, from: number, to: number) => lerp(from, to, eo(seg(t, a, a + d)));
const bump = (t: number, x: number) => Math.max(0, 1 - Math.abs(t - x) / 0.12);
const COINS = Array.from({ length: 22 }, (_, i) => ({ x: 40 + ((i * 397) % 940), a: (i * 0.19) % 2.4, r: (i * 73) % 360, s: 62 + ((i * 31) % 40) }));
const Coins = ({ t, a = 0 }: { t: number; a?: number }) => (
  <>{COINS.map((c, i) => {
    const k = (t - a - c.a) / 1.1;
    return k < 0 || k > 1 ? null : <div key={i} className="pr-coin" style={{ left: c.x, top: -120 + k * k * 2100, width: c.s, height: c.s, transform: `rotate(${c.r}deg) scaleX(${Math.abs(Math.cos(t * 7 + i))})` }}>₩</div>;
  })}</>
);
const Bubble = ({ t, a, x, y, children }: { t: number; a: number; x: number; y: number; children: ReactNode }) => <Pop t={t} a={a} style={{ left: x, top: y, transformOrigin: '30% 100%' }}><div className="sh-say">{children}</div></Pop>;

/** 앱 화면. 위쪽은 자막 자리로 비우고 아래로 내린다 */
const DOWN = 330;
const Phone = ({ name, f, z = 1 }: { name: string; f: number; z?: number }) => (
  <div style={{ ...fill('#fff5e1'), overflow: 'hidden' }}>
    <div style={at({ left: 0, top: DOWN, width: 1080, height: 1920, transformOrigin: '540px 290px', transform: `scale(${z})` })}><Clip name={name} t={f / 30} style={{ width: 1080, height: 1920, display: 'block' }} /></div>
    <div style={at({ left: 0, right: 0, top: 0, height: DOWN + 126, background: 'linear-gradient(#ffc27a,#fff5e1 80%,#fff5e1 97%,#fff5e100)' })} />
  </div>
);
/** 진짜 앱: 숫자가 1/100초로 오른다 */
const Live = (a: string, b: string) => ({ t }: P) => (
  <>
    <Phone name="sm1" f={Math.min(109, Math.round(t * 30))} z={lerp(1, 1.1, eio(seg(t, 0, 2.6)))} />
    <Cap t={t} y={225} size={118}>{a}</Cap>
    <Cap t={t} a={0.6} y={355} hot size={126}>{b}</Cap>
  </>
);
/** 하루 빨리감기: 지폐가 산더미로 (장면의 from~to 프레임을 dur초 동안) */
const Lapse = (a: string, b: string, dur: number, from = 0, to = 129) => ({ t }: P) => (
  <>
    <Phone name="sm2" f={Math.round(lerp(from, to, clamp(t / dur)))} />
    <Cap t={t} y={225} size={124}>{a}</Cap>
    <Cap t={t} a={Math.min(1, dur * 0.35)} y={355} hot size={140}>{b}</Cap>
  </>
);
/** 퇴근 → 앱 이름 */
function Done({ t }: P) {
  const tag = 0.7;
  return (
    <>
      <Phone name="sm2" f={Math.min(229, 130 + Math.round(t * 30))} z={1 + 0.04 * eo(seg(t, 0, 0.3))} />
      {t < tag ? <Cap t={t} a={0} y={255} hot size={210}>퇴근!</Cap> : (
        <Pop t={t} a={tag} from={0.5} style={{ left: 0, right: 0, top: 245, display: 'flex', justifyContent: 'center' }}>
          <div className="sh-tag"><img alt="" src="/icon-512.png" /><span><b>월급 햄스터</b><small>내 월급 실시간 계산 앱</small></span></div>
        </Pop>
      )}
    </>
  );
}
/** 마지막 말: 돈더미에 앉아 문장을 끝맺지 않는다. 끝맺음은 영상의 첫 말 */
const Talk = (a: string, b: string, action: FrontAction) => ({ t }: P) => (
  <>
    <div style={fill('linear-gradient(#ffe3b3,#ffc98a)')} /><Rays t={t} a="#ffffff55" y={50} />
    <div style={at({ inset: 0, transformOrigin: '540px 900px', transform: `scale(${1 + 0.1 * eio(seg(t, 0, 1.8))})` })}>
      <div className="sh-pile"><MoneyPile x={120} earned={145_000} total={145_096} seen={145_000} layer="back" /></div>
      <Actor c={HAM} action={action} x={540} y={1215} w={640} />
      <div className="sh-pile"><MoneyPile x={120} earned={145_000} total={145_096} seen={145_000} layer="front" /></div>
    </div>
    <Cap t={t} size={112}>{a}</Cap>
    <Cap t={t} a={0.75} y={352} hot size={140}>{b}</Cap>
  </>
);
const clinks = (from: number, to: number, gap: number): Cue[] => Array.from({ length: Math.max(0, Math.floor((to - from) / gap)) }, (_, i) => ({ at: from + i * gap, sfx: 'clink' }));
const liveCue = (a: number): Cue[] => [{ at: a, sfx: 'pop' }, { at: a + 0.6, sfx: 'thump' }, ...Array.from({ length: 12 }, (_, i) => ({ at: a + 0.1 + i * 0.2, sfx: 'tick' }))];
const lapseCue = (a: number, b: number): Cue[] => [{ at: a, sfx: 'whoosh', dur: 0.5 }, { at: a + 1, sfx: 'thump' }, ...clinks(a + 0.2, b, 0.07)];
const doneCue = (a: number): Cue[] => [{ at: a, sfx: 'slam' }, { at: a + 0.05, sfx: 'chime' }, { at: a + 0.7, sfx: 'twinkle' }];
const talkCue = (a: number): Cue[] => [{ at: a, sfx: 'pop' }, { at: a + 0.75, sfx: 'sting' }];
const countCue = (a: number, d: number): Cue[] => [...clinks(a, a + d, 0.08), { at: a + d, sfx: 'ding' }];

/* ───────── 1. 화장실 ───────── */
function Toilet({ t, back }: P & { back: boolean }) {
  return (
    <svg viewBox="0 0 1080 1920" style={at({ inset: 0, width: 1080, height: 1920 })} stroke={LINE} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
      {back ? (
        <>
          <rect x="-20" y="-20" width="1120" height="1960" fill="#cfeee6" stroke="none" />
          {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M0 ${i * 120 + 20}H1080`} stroke="#b4dfd5" strokeWidth="6" />)}
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${i * 120} 0V1180`} stroke="#b4dfd5" strokeWidth="6" />)}
          <rect x="-20" y="1180" width="1120" height="800" fill="#9fcfc4" stroke="none" />
          <path d="M0 1180H1080" />
          {/* 물탱크 */}
          <rect x="270" y="560" width="540" height="430" rx="46" fill="#fff" />
          <rect x="240" y="520" width="600" height="92" rx="40" fill="#fff" />
          <rect x="700" y="648" width="74" height="26" rx="13" fill="#d7dde2" />
          {/* 휴지 */}
          <path d={`M905 760 h96 v${150 + Math.sin(t * 2) * 8} q-24 20 -48 0 t-48 0z`} fill="#fff" />
          <ellipse cx="953" cy="742" rx="66" ry="62" fill="#fff" />
          <ellipse cx="953" cy="742" rx="20" ry="19" fill="#e7c9a4" />
        </>
      ) : (
        <>
          {/* 변기 몸통과 앉는 자리 (캐릭터 발보다 앞) */}
          <path d="M330 1085 Q350 1245 430 1290 L405 1385 Q540 1420 675 1385 L650 1290 Q730 1245 750 1085Z" fill="#fff" />
          <path d="M262 1060 Q262 1150 540 1150 Q818 1150 818 1060 Q818 1028 770 1030 Q680 1092 540 1092 Q400 1092 310 1030 Q262 1028 262 1060Z" fill="#fff" />
        </>
      )}
    </svg>
  );
}
function ToiletHook({ t }: P) {
  const z = 1.05 + 0.05 * eio(seg(t, 0, 2.4)); // 흔들려도 가장자리가 비지 않게 조금 크게
  return (
    <>
      <div style={at({ inset: 0, transformOrigin: '540px 900px', transform: `scale(${z}) ${shake(t, 0.55, 0.3, 20)}` })}>
        <Toilet t={t} back />
        <Actor c={HAM} action="phone" x={540} y={1120} w={600} />
        <Toilet t={t} back={false} />
      </div>
      <Cap t={t} now size={136}>화장실 10분도</Cap>
      <Cap t={t} a={0.55} y={362} hot size={132}>월급으로 3,023원</Cap>
      <Meter label="화장실 10분 치 월급" won={climb(t, 0, 0.75, 0, HOUR / 6)} pop={bump(t, 0.75)} />
    </>
  );
}
/** 회의실. 회의가 길어질수록 창밖이 어두워지고 시계가 돈다 */
function Room({ t, min, ham, say, sayAt = 0, glad = 0 }: P & { min: number; ham: FrontAction; say?: string; sayAt?: number; glad?: number }) {
  const nod = Math.abs(Math.sin(t * 7.5));
  const dusk = clamp(min / 120) * 200; // 파랑 → 노을 (가운데에 크림색을 거쳐 잿빛이 되지 않게)
  const hand = (deg: number, len: number, w: number) => <path d={`M0 0V${-len}`} stroke={LINE} strokeWidth={w} strokeLinecap="round" transform={`rotate(${deg})`} />;
  return (
    <>
      <div style={fill('linear-gradient(#e6ecf5,#cfdaea)')} />
      {glad > 0 && <Rays t={t} a={`rgba(255,214,90,${0.55 * glad})`} x={70} y={50} />}
      <svg viewBox="0 0 1080 1920" style={at({ inset: 0, width: 1080, height: 1920 })} stroke={LINE} strokeWidth="9">
        <rect x="800" y="510" width="220" height="170" rx="20" fill={dusk < 100 ? `color-mix(in srgb, #ffe2a8 ${dusk}%, #a9d8f5)` : `color-mix(in srgb, #ff9d5c ${dusk - 100}%, #ffe2a8)`} />
        <path d="M910 510V680" />
        <circle cx="700" cy="594" r="72" fill="#fff" />
        <g transform="translate(700 594)">{hand(min * 6, 48, 9)}{hand(300 + min / 2, 32, 12)}</g>
      </svg>
      <Actor c={BOSS} action="smug" x={265} y={1110} w={470} style={`rotate(${Math.sin(t * 5) * 2}deg)`} />
      <Actor c={HAM} action={ham} x={770} y={1120 - glad * Math.abs(Math.sin(t * 9)) * 60} w={520} style={glad ? '' : `translateY(${nod * 20}px) rotate(${nod * 4}deg)`} />
      <div className="sh-table" />
      {say && <Bubble t={t} a={sayAt} x={34} y={525}>{say}</Bubble>}
    </>
  );
}
const ToiletMeet = ({ t }: P) => (
  <>
    <Room t={t} min={60 * eo(seg(t, 0.1, 0.9))} ham="idle" say="그래서 말인데~" />
    <Cap t={t} size={116}>회의에서 고개만 끄덕임</Cap>
    <Meter label="회의 1시간 치 월급" won={climb(t, 0.1, 0.8, 0, HOUR)} pop={bump(t, 0.9)} />
  </>
);
const Simple = (bg: string, ray: string, action: FrontAction, cap: string, label: string, to: number) => ({ t }: P) => (
  <>
    <div style={fill(bg)} /><Rays t={t} a={ray} y={45} />
    <Actor c={HAM} action={action} x={540} y={1130} w={700} />
    <Cap t={t} y={250} size={150}>{cap}</Cap>
    <Meter label={label} won={climb(t, 0.08, 0.65, 0, to)} pop={bump(t, 0.73)} />
  </>
);

/* ───────── 2. 회의 ───────── */
const LONG: [number, number, number, string, FrontAction][] = [[0, 0, 10, '그래서 말인데~', 'idle'], [2.3, 10, 30, '아 그리고', 'shy'], [3.8, 30, 60, '처음부터 다시 볼까?', 'heart']];
function MeetHook({ t }: P) {
  const [a, from, to, say, ham] = last(LONG, (r) => t >= r[0]);
  const min = lerp(from, to, eo(seg(t, a + 0.05, a + 0.8)));
  return (
    <>
      <Room key={a} t={t} min={min} ham={ham} say={say} sayAt={a} />
      {a === 0 ? <><Cap t={t} now size={122}>회의가 길어져도</Cap><Cap t={t} a={0.55} y={352} hot size={140}>월급은 나옵니다</Cap></>
        : <Cap key={a} t={t} a={a + 0.05} y={260} hot size={170}>{a < 3 ? '30분째' : '1시간째'}</Cap>}
      <Meter label={`회의 ${Math.round(min) >= 60 ? '1시간' : `${Math.round(min)}분`} 치 월급`} won={climb(t, a + 0.05, 0.75, (HOUR * from) / 60, (HOUR * to) / 60)} pop={bump(t, a + 0.8)} />
    </>
  );
}
const MeetGlad = ({ t }: P) => (
  <>
    <Room t={t} min={60 + 60 * eo(seg(t, 0.9, 1.9))} ham={t < 0.85 ? 'idle' : 'cheer'} say="마지막으로 하나만 더" glad={seg(t, 0.85, 1)} />
    {t > 0.85 && <><Cap t={t} a={0.88} size={110}>(속으로)</Cap><Cap t={t} a={1.05} y={340} hot size={150}>이것도 월급!</Cap></>}
    <Meter label={t < 0.95 ? '회의 1시간 치 월급' : t > 1.75 ? '회의 2시간 치 월급' : `회의 1시간 ${Math.round(60 * eo(seg(t, 0.9, 1.9)))}분 치 월급`} won={climb(t, 0.9, 1, HOUR, HOUR * 2)} pop={bump(t, 1.9)} />
  </>
);

/* ───────── 3. 회사에서 1초 ───────── */
function SecondHook({ t }: P) {
  return (
    <>
      <div style={fill('linear-gradient(#cdeaf7,#a9d5ec)')} /><Rays t={t} a="#ffffff66" y={45} />
      <Actor c={HAM} action="idle" x={540} y={1110} w={680} style={shake(t, 0.55, 0.3, 18)} />
      <Cap t={t} now size={136}>회사에서 1초는</Cap>
      <Cap t={t} a={0.55} y={362} hot size={146}>월급으로 5원</Cap>
      <Meter label={`근무 시간 ${(1 + t).toFixed(1)}초 치 월급`} won={(1 + t) * SEC} pop={t < 1 ? 0 : 0.6 * Math.max(0, 1 - (t % 1) / 0.16)} />
    </>
  );
}

/* ───────── 4. 커피 ───────── */
const Coffee = () => (
  <svg viewBox="0 0 48 48" className="goal-art" stroke="#5f3f31" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M12 15h24l-3 27a3 3 0 0 1-3 2.6H18a3 3 0 0 1-3-2.6z" fill="#fffaf2" />
    <path d="M13.3 24h21.4l-1.3 11.500H14.600z" fill="#c98b5a" />
    <path d="M10 10.500a3 3 0 0 1 3-3h22a3 3 0 0 1 3 3V15H10z" fill="#7a4d38" />
    <path d="M25 7.500 27.500 1.500" fill="none" />
  </svg>
);
const Chicken = () => (
  <svg viewBox="0 0 48 48" className="goal-art" stroke="#5f3f31" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M18 31 9.500 39.500a3.600 3.600 0 1 0-3.500 3.800 3.600 3.600 0 1 0 4.800 2.200L20.500 35z" fill="#fffaf2" transform="translate(1 -3)" />
    <path d="M17 33c-4-5-2-14 5-20S39 4 43 9s2 15-4 21-17 8-22 3z" fill="#d98a3d" />
    <path d="M25 17c3-4 7-6 10-6M22 24c0-2 .6-3.500 1.500-5" fill="none" stroke="#f7c27c" />
  </svg>
);
const clock = (won: number) => {
  const m = Math.round((won / HOUR) * 60);
  return m >= 480 ? `${Math.floor(m / 480)}일 ${Math.floor((m % 480) / 60)}시간` : m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`;
};
/** 물건 하나: 가격이 될 때까지 미터기가 오른다 */
function Shop({ t, art, price, ham, bg, d = 0.9 }: P & { art: ReactNode; price: number; ham: FrontAction; bg: string; d?: number }) {
  const won = price * eo(seg(t, 0.05, 0.05 + d));
  return (
    <>
      <div style={fill(bg)} /><Rays t={t} a="#ffffff4d" y={45} />
      <Actor c={HAM} action={ham} x={330} y={1120} w={560} />
      <div className="sh-item" style={{ transform: `rotate(${Math.sin(t * 3) * 4}deg) scale(${0.94 + 0.06 * eo(seg(t, 0, 0.3))})` }}>{art}<span>{ko(price)}원</span></div>
      <Meter label={`일한 시간 ${clock(won)}`} won={won} pop={bump(t, 0.05 + d)} />
    </>
  );
}
const BuyHook = ({ t }: P) => (
  <><Shop t={t} art={<Coffee />} price={4_500} ham="sip" bg="linear-gradient(#f6e2c8,#e9c49a)" d={0.8} /><Coins t={t} a={0.6} /><Cap t={t} now size={138}>커피 한 잔 삽니다</Cap><Cap t={t} a={0.55} y={365} hot size={144}>15분 치 월급</Cap></>
);
const Buy = (art: ReactNode, price: number, ham: FrontAction, bg: string, a: string, b: string, d = 0.8) => ({ t }: P) => (
  <><Shop t={t} art={art} price={price} ham={t < d * 0.6 ? 'idle' : ham} bg={bg} d={d} /><Cap t={t} size={138}>{a}</Cap><Cap t={t} a={d * 0.75} y={365} hot size={138}>{b}</Cap></>
);
/** 갖고 싶은 것을 정해 둔 진짜 앱 화면: 번 돈 → 남은 시간 순서로 본다 */
const Goal = ({ t }: P) => {
  const k = eio(seg(t, 0.9, 1.6));
  return (
    <div style={{ ...fill('#fff5e1'), overflow: 'hidden' }}>
      <div style={at({ left: 0, top: lerp(DOWN, 0, k), width: 1080, height: 1920, transformOrigin: '540px 1400px', transform: `scale(${lerp(1, 1.06, k)})` })}><Clip name="sm3" t={Math.min(99, Math.round(t * 30)) / 30} style={{ width: 1080, height: 1920, display: 'block' }} /></div>
      <div style={at({ left: 0, right: 0, top: 0, height: DOWN + 190, background: `linear-gradient(#ffc27a,#fff5e1 ${lerp(70, 84, k)}%,#fff5e1 ${lerp(86, 92, k)}%,#fff5e100)`, opacity: 1, clipPath: `inset(0 0 ${lerp(64, 0, k)}px 0)` })} />
      <Cap t={t} y={225} size={112}>갖고 싶은 거 정하면</Cap>
      <Cap t={t} a={1.1} y={350} hot size={124}>남은 시간이 보임</Cap>
    </div>
  );
};

/* ───────── 영상 네 편 ───────── */
export const VIDEOS: Record<string, { stop: number; scenes: Scene[]; cues: Cue[] }> = {
  toilet: {
    stop: 18,
    scenes: [[0, ToiletHook], [2.4, Live('내 월급만 넣으면', '초 단위로 계산해 줌')], [5.2, ToiletMeet], [6.9, Simple('linear-gradient(#f6e2c8,#e9c49a)', '#ffffff44', 'sip', '커피 타러 감', '커피 5분 치 월급', HOUR / 12)], [8.2, Simple('linear-gradient(#dcd8f2,#bdb6e2)', '#ffffff30', 'doze', '그냥 멍때림', '멍 3분 치 월급', HOUR / 20)], [9.5, Lapse('출근부터 퇴근까지', '오늘 치 월급 계산', 4.3)], [13.8, Done], [16, Talk('회의도 커피도 월급이면', '당연히', 'smug')]],
    cues: [...clinks(0.05, 0.75, 0.08), { at: 0.55, sfx: 'slam' }, { at: 0.8, sfx: 'chime' }, ...clinks(1.1, 2.3, 0.21), ...liveCue(2.4), ...[5.2, 6.9, 8.2].flatMap((a) => [{ at: a, sfx: 'pop' }, ...countCue(a + 0.1, 0.7)]), ...lapseCue(9.5, 13.8), ...doneCue(13.8), ...talkCue(16)],
  },
  meeting: {
    stop: 17.2,
    scenes: [[0, MeetHook], [5.3, Live('책상 밑에서 몰래 보는', '내 월급 계산기')], [7.9, MeetGlad], [10.5, Lapse('회의만 하다 끝나도', '하루 치 월급', 2.6, 20, 129)], [13.1, Done], [15.2, Talk('팀장님 천천히 하세요', '어차피', 'smug')]],
    cues: [{ at: 0.02, sfx: 'pop' }, ...countCue(0.05, 0.75), { at: 0.55, sfx: 'slam' }, ...[2.3, 3.8].flatMap((a) => [{ at: a, sfx: 'pop' }, { at: a + 0.06, sfx: 'thump' }, ...countCue(a + 0.1, 0.7)]), ...liveCue(5.3), { at: 7.9, sfx: 'pop' }, { at: 8.78, sfx: 'chime' }, { at: 8.95, sfx: 'slam' }, ...countCue(8.9, 0.9), ...lapseCue(10.5, 13.1), ...doneCue(13.1), ...talkCue(15.2)],
  },
  second: {
    stop: 16.6,
    scenes: [[0, SecondHook], [2.5, Simple('linear-gradient(#dcd8f2,#bdb6e2)', '#ffffff40', 'yawn', '하품하다 1분', '1분 치 월급', HOUR / 60)], [4, Simple('linear-gradient(#dff3d8,#bfe3b4)', '#ffffff55', 'groom', '딴생각 10분', '10분 치 월급', HOUR / 6)], [5.5, Simple('linear-gradient(#ffe7a8,#ffcf70)', '#ffffff66', 'typeFast', '일하는 척 1시간', '1시간 치 월급', HOUR)], [7.2, Live('이걸 내 월급으로', '계산해 주는 앱')], [9.9, Lapse('하루 일하면', '얼마인지도 보임', 2.6)], [12.5, Done], [14.6, Talk('한 달 월급을', '쪼개고 쪼개면', 'smug')]],
    cues: [{ at: 0.55, sfx: 'slam' }, ...[1, 2].map((a) => ({ at: a, sfx: 'tick' })), ...[2.5, 4, 5.5].flatMap((a) => [{ at: a, sfx: 'pop' }, ...countCue(a + 0.1, 0.65)]), ...liveCue(7.2), ...lapseCue(9.9, 12.5), ...doneCue(12.5), ...talkCue(14.6)],
  },
  coffee: {
    stop: 18,
    scenes: [[0, BuyHook], [2.4, Buy(<Chicken />, 22_000, 'cheer', 'linear-gradient(#ffe7a8,#ffcf70)', '치킨 한 마리는', '1시간 13분 치')], [4.2, Buy(<GoalIconArt id="shoes" />, 139_000, 'dizzy', 'linear-gradient(#d4ecf7,#acd3ea)', '운동화는', '하루가 통째로')], [6.1, Buy(<GoalIconArt id="phone" />, 1_500_000, 'shock', 'linear-gradient(#f3c9c4,#dc8f8a)', '새 폰은', '10일 넘게', 1.1)], [8.4, Goal], [11.4, Lapse('오늘 일한 만큼', '바로바로 계산', 2.6)], [14, Done], [16, Talk('폰은 다음에 사고', '오늘은 일단', 'shrug')]],
    cues: [...countCue(0.05, 0.75), { at: 0.55, sfx: 'slam' }, ...clinks(1.1, 2.3, 0.21), ...[2.4, 4.2].flatMap((a) => [{ at: a, sfx: 'pop' }, ...countCue(a + 0.05, 0.75)]), { at: 6.1, sfx: 'pop' }, ...clinks(6.15, 7.1, 0.06), { at: 6.95, sfx: 'slam' }, { at: 7.1, sfx: 'sad' }, { at: 8.4, sfx: 'pop' }, { at: 9.3, sfx: 'whoosh', dur: 0.5 }, { at: 9.5, sfx: 'thump' }, ...lapseCue(11.4, 14), ...doneCue(14), ...talkCue(16)],
  },
};

export function Shorts() {
  const q = new URLSearchParams(location.search);
  const v = VIDEOS[q.get('v') ?? ''] ?? VIDEOS.toilet;
  const hold = q.get('shorts') === 'hold';
  const [t, setT] = useState(0);
  useEffect(() => {
    (window as unknown as { __promo?: (x: number) => void }).__promo = (x) => flushSync(() => setT(x));
    if (hold) return;
    const t0 = performance.now();
    let raf = 0;
    const loop = () => {
      setT(((performance.now() - t0) / 1000) % v.stop);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [v, hold]);
  const [a, Cur] = last(v.scenes, (s) => t >= s[0]);
  return <div className="pr sh"><div key={a} className="pr-scene"><Cur t={t - a} /></div></div>;
}
