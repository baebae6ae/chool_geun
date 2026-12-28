/**
 * 캐릭터 새 그림체 시안 (개발용). 정면 viewBox 0 0 120 120, 바닥 y≈107 — 지금 그림과 같은 틀이라 나중에 갈아 끼우기 쉽다.
 * 리그: 몸·얼굴 비율은 자세와 상관없이 고정, 팔은 어깨(몸 안쪽)를 축으로 각도만 바뀐다.
 */
type Style = 'sticker' | 'soft' | 'pencil';
type Arm = { a: number; bend?: number }; // a: 아래(0°)에서 바깥쪽으로 도는 각도
type Pose = { name: string; l: Arm; r: Arm; eyes?: 'open' | 'happy' | 'shock' | 'closed'; mouth?: 'w' | 'open' | 'o' | 'line'; tilt?: number; bob?: number; prop?: 'laptop' | 'cup' };

const POSES: Pose[] = [
  { name: '가만히', l: { a: -28 }, r: { a: -28 }, eyes: 'open', mouth: 'w' },
  { name: '손 흔들기', l: { a: -28 }, r: { a: 140 }, eyes: 'happy', mouth: 'open', tilt: 4 },
  { name: '만세', l: { a: 128 }, r: { a: 128 }, eyes: 'happy', mouth: 'open', bob: -4 },
  { name: '타자', l: { a: -55 }, r: { a: -55 }, eyes: 'open', mouth: 'line', prop: 'laptop' },
  { name: '커피', l: { a: -62 }, r: { a: -62 }, eyes: 'closed', mouth: 'w', prop: 'cup' },
  { name: '깜짝', l: { a: 70 }, r: { a: 70 }, eyes: 'shock', mouth: 'o' },
];

const PAL = { body: '#f6c28b', shade: '#e3a46c', belly: '#fff3e2', ear: '#e9a877', earIn: '#f7b4b6', paw: '#f9c3c3', ink: '#5b3a2e', blush: '#ff9aa6', nose: '#f07f8e' };

function strokeOf(style: Style) {
  return style === 'soft' ? { stroke: 'none', sw: 0 } : { stroke: PAL.ink, sw: style === 'pencil' ? 2.2 : 2.6 };
}

const BODY = 'M60 24 C89 24 103 45 103 72 C103 97 88 107 60 107 C32 107 17 97 17 72 C17 45 31 24 60 24Z';

function ArmShape({ side, arm, style, uid }: { side: 1 | -1; arm: Arm; style: Style; uid: string }) {
  const { stroke, sw } = strokeOf(style);
  const sx = 60 + side * 25;
  const sy = 76;
  // 짧고 통통한 팔: 어깨에서 손끝까지 15
  return (
    <g transform={`translate(${sx} ${sy}) rotate(${-side * arm.a})`}>
      <rect x="-6" y="-4" width="12" height="20" rx="6" fill={style === 'soft' ? `url(#${uid}-armg)` : PAL.body} stroke={stroke} strokeWidth={sw} />
      <ellipse cx="0" cy="14" rx="5" ry="4.2" fill={PAL.paw} stroke={style === 'soft' ? 'none' : stroke} strokeWidth={sw * 0.8} />
    </g>
  );
}

function Face({ p, style }: { p: Pose; style: Style }) {
  const ink = PAL.ink;
  const eye = (x: number) => {
    switch (p.eyes) {
      case 'happy':
        return <path d={`M${x - 5} ${62} q5 -6 10 0`} fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />;
      case 'closed':
        return <path d={`M${x - 5} ${60} q5 5 10 0`} fill="none" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />;
      case 'shock':
        return (
          <g>
            <circle cx={x} cy={60} r="6.4" fill="#fff" stroke={ink} strokeWidth="1.8" />
            <circle cx={x} cy={60} r="2" fill={ink} />
          </g>
        );
      default:
        return (
          <g>
            <ellipse cx={x} cy={60} rx="5" ry="6" fill={ink} />
            <circle cx={x - 1.7} cy={57.6} r="2" fill="#fff" />
            <circle cx={x + 1.6} cy={62.4} r=".9" fill="#fff" opacity=".9" />
          </g>
        );
    }
  };
  const mouth = () => {
    switch (p.mouth) {
      case 'open':
        return <path d="M54.5 71 q5.5 7 11 0 z" fill="#e0625f" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />;
      case 'o':
        return <ellipse cx="60" cy="74" rx="3.4" ry="4.2" fill="#e0625f" stroke={ink} strokeWidth="1.6" />;
      case 'line':
        return <path d="M56 72 h8" stroke={ink} strokeWidth="2" strokeLinecap="round" />;
      default:
        return <path d="M54.5 70.5 q2.75 3 5.5 0 q2.75 3 5.5 0" fill="none" stroke={ink} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />;
    }
  };
  return (
    <g>
      <ellipse cx="38" cy="70" rx="7" ry="4.2" fill={PAL.blush} opacity={style === 'soft' ? 0.55 : 0.5} />
      <ellipse cx="82" cy="70" rx="7" ry="4.2" fill={PAL.blush} opacity={style === 'soft' ? 0.55 : 0.5} />
      {eye(46)}
      {eye(74)}
      <path d="M57.6 66 h4.8 q.8 0 .3 .8 l-2 2.2 q-.7 .7 -1.4 0 l-2 -2.2 q-.5 -.8 .3 -.8z" fill={PAL.nose} />
      {mouth()}
    </g>
  );
}

export function NewHamster({ p, style, uid }: { p: Pose; style: Style; uid: string }) {
  const { stroke, sw } = strokeOf(style);
  const armsBehind = (a: Arm) => a.a > 100; // 높이 든 팔은 몸 뒤가 아니라 앞이지만, 어깨선이 덜 보이게
  void armsBehind;
  return (
    <svg viewBox="0 0 120 120" width="100%" height="100%" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`${uid}-bg`} cx=".38" cy=".32" r=".8">
          <stop offset=".0" stopColor="#ffe2bf" />
          <stop offset=".55" stopColor={PAL.body} />
          <stop offset="1" stopColor={PAL.shade} />
        </radialGradient>
        <linearGradient id={`${uid}-armg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PAL.body} />
          <stop offset="1" stopColor={PAL.shade} />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d={BODY} />
        </clipPath>
        <filter id={`${uid}-grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="3" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.15  0 0 0 -1.2 0.75" />
          <feComposite in2="SourceGraphic" operator="in" />
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
      </defs>
      {/* 그림자 */}
      <ellipse cx="60" cy="108" rx="34" ry="4.5" fill="rgba(90,60,40,.16)" />
      <g transform={`translate(0 ${p.bob ?? 0}) rotate(${p.tilt ?? 0} 60 100)`}>
        {/* 귀 */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <circle cx={60 + s * 28} cy="32" r="11.5" fill={PAL.ear} stroke={stroke} strokeWidth={sw} />
            <circle cx={60 + s * 28} cy="33" r="6.2" fill={PAL.earIn} />
          </g>
        ))}
        {/* 발 */}
        {[-1, 1].map((s) => (
          <ellipse key={s} cx={60 + s * 16} cy="105" rx="9" ry="5" fill={PAL.paw} stroke={stroke} strokeWidth={sw} />
        ))}
        {/* 몸 */}
        <g filter={style === 'pencil' ? `url(#${uid}-grain)` : undefined}>
          <path d={BODY} fill={style === 'soft' ? `url(#${uid}-bg)` : PAL.body} />
          <g clipPath={`url(#${uid}-clip)`}>
            {style === 'sticker' && <path d="M103 60 C100 92 84 107 60 107 C34 107 19 96 17 78 C30 98 80 104 103 60Z" fill={PAL.shade} opacity=".55" />}
            <ellipse cx="60" cy="90" rx="28" ry="20" fill={PAL.belly} opacity={style === 'soft' ? 0.85 : 1} />
            {style !== 'soft' && <ellipse cx="44" cy="40" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 44 40)" />}
          </g>
        </g>
        <path d={BODY} fill="none" stroke={stroke} strokeWidth={sw} />
        <Face p={p} style={style} />
        {p.prop === 'laptop' && (
          <g>
            <path d="M30 98 h60 l-4 -22 h-52z" fill="#cfd8e6" stroke={PAL.ink} strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="60" cy="87" r="2.6" fill="#fff" />
          </g>
        )}
        {p.prop === 'cup' && (
          <g transform="translate(60 92)">
            <path d="M-9 -9 h18 l-1.5 15 q-.4 2.4 -2.8 2.4 h-9.4 q-2.4 0 -2.8 -2.4z" fill="#9fcff0" stroke={PAL.ink} strokeWidth="2" />
            <ellipse cy="-9" rx="9" ry="2.2" fill="#7a4a2e" />
            <path d="M-3 -16 q-2 -4 0 -7 M3 -16 q-2 -4 0 -7" stroke="#c9c1b8" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </g>
        )}
        <ArmShape side={-1} arm={p.l} style={style} uid={uid} />
        <ArmShape side={1} arm={p.r} style={style} uid={uid} />
      </g>
    </svg>
  );
}

/** 옆모습 (viewBox 0 0 140 100, 바닥 y≈92): 정면과 같은 몸 비율을 옆으로 돌린 것 */
export function NewHamsterSide({ style, uid, step = 0 }: { style: Style; uid: string; step?: number }) {
  const { stroke, sw } = strokeOf(style);
  const BODY_S = 'M36 90 C18 90 14 70 20 56 C27 38 48 28 72 28 C98 28 116 44 116 66 C116 84 104 90 92 90Z';
  return (
    <svg viewBox="0 0 140 100" width="100%" height="100%" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`${uid}-sbg`} cx=".6" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffe2bf" />
          <stop offset=".55" stopColor={PAL.body} />
          <stop offset="1" stopColor={PAL.shade} />
        </radialGradient>
        <clipPath id={`${uid}-sclip`}><path d={BODY_S} /></clipPath>
      </defs>
      <ellipse cx="68" cy="93" rx="44" ry="4.5" fill="rgba(90,60,40,.16)" />
      {[[44, step ? -3 : 3], [86, step ? 3 : -3]].map(([x, dx], i) => (
        <ellipse key={i} cx={x + dx} cy="90" rx="8" ry="4.5" fill={PAL.paw} stroke={stroke} strokeWidth={sw} />
      ))}
      <circle cx="74" cy="31" r="11" fill={PAL.ear} stroke={stroke} strokeWidth={sw} />
      <circle cx="75" cy="32" r="6" fill={PAL.earIn} />
      <path d={BODY_S} fill={style === 'soft' ? `url(#${uid}-sbg)` : PAL.body} />
      <g clipPath={`url(#${uid}-sclip)`}>
        {style === 'sticker' && <path d="M14 70 C30 92 100 96 118 64 L118 100 L14 100Z" fill={PAL.shade} opacity=".55" />}
        <ellipse cx="96" cy="78" rx="22" ry="14" fill={PAL.belly} />
      </g>
      <path d={BODY_S} fill="none" stroke={stroke} strokeWidth={sw} />
      <ellipse cx="96" cy="56" rx="4.6" ry="5.6" fill={PAL.ink} />
      <circle cx="94.6" cy="53.8" r="1.8" fill="#fff" />
      <ellipse cx="100" cy="66" rx="6" ry="3.6" fill={PAL.blush} opacity=".5" />
      <path d="M114 60 q3 1 2.4 3.4" fill={PAL.nose} stroke={PAL.nose} strokeWidth="2" strokeLinecap="round" />
      <g transform={`translate(96 78) rotate(${step ? -25 : 15})`}>
        <ellipse cx="0" cy="5" rx="5.4" ry="7.5" fill={PAL.body} stroke={stroke} strokeWidth={sw} />
        <ellipse cx="0" cy="10" rx="4" ry="3.2" fill={PAL.paw} />
      </g>
    </svg>
  );
}

export function NewCharSheet() {
  const styles: [Style, string][] = [
    ['sticker', 'A. 깔끔 스티커 (굵은 외곽선 + 셀 음영)'],
    ['soft', 'B. 말랑 파스텔 (외곽선 없이 부드러운 음영)'],
    ['pencil', 'C. 색연필 정돈 (지금 질감 + 고정 비율)'],
  ];
  return (
    <div style={{ padding: 12, background: '#faf6ef', width: 1180, fontFamily: 'sans-serif' }}>
      {styles.map(([st, label]) => (
        <div key={st} style={{ marginBottom: 10 }}>
          <div style={{ fontWeight: 800, fontSize: 15, margin: '4px 0' }}>{label}</div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
            {POSES.map((p, i) => (
              <figure key={i} style={{ margin: 0, width: 140, textAlign: 'center', fontSize: 12 }}>
                <div style={{ width: 140, height: 140 }}><NewHamster p={p} style={st} uid={`${st}${i}`} /></div>
                {p.name}
              </figure>
            ))}
            {[0, 1].map((k) => (
              <figure key={k} style={{ margin: 0, width: 150, textAlign: 'center', fontSize: 12 }}>
                <div style={{ width: 150, height: 108 }}><NewHamsterSide style={st} uid={`${st}s${k}`} step={k} /></div>
                옆 걷기 {k + 1}
              </figure>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
