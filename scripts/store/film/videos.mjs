/** 휴대폰 쇼츠 네 편의 대본. 휴대폰은 늘 비슷한 자리에 있고 장소와 빛만 바뀐다.
 *  마지막 말이 첫 말로 이어지고, 마지막 화면도 첫 화면으로 이어진다 (loop 장면의 끝 = 첫 장면의 시작). */
const cl = (x) => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - (1 - x) ** 4, eio = (x) => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k, mv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const HOUR = 18_137, YEL = '#ffd94a', ko = (n) => Math.round(n).toLocaleString('ko-KR');
/** a초부터 b초까지 from → to 로 올라가는 금액 */
const won = (t, to, { from = 0, a = .15, b = .9 } = {}) => `${ko(mix(from, to, eio(seg(t, a, b))))}원`;
// 카메라 [자리, 보는 곳]. SIDE는 오른쪽에 소품이 있을 때 (휴대폰이 왼쪽으로 비켜선다)
const C = { PWIDE: [[.40, 1.68, 6.95], [.24, .97, 0]], PSIDE: [[.30, 1.62, 6.45], [.22, .99, 0]], PLOOP: [[.50, 1.56, 5.5], [.14, 1.06, 0]], WIDE: [[.34, 1.66, 6.5], [.17, .96, 0]], SIDE: [[.24, 1.60, 6.0], [.15, .98, 0]], NEAR: [[.06, 1.56, 5.5], [0, .97, 0]], BACK: [[-.05, 1.62, 5.75], [0, .95, 0]], MAC0: [[-.55, 1.72, 3.15], [0, 1.22, 0]], MAC1: [[.30, 1.58, 2.95], [0, 1.235, 0]], LOOP: [[.50, 1.56, 5.3], [.12, 1.06, 0]], HIGH0: [[-.45, 2.75, 5.6], [0, .96, 0]], HIGH1: [[.35, 2.35, 5.5], [0, 1.0, 0]], END: [[.20, 2.05, 5.4], [0, 1.02, 0]] };
const L = {
  bath: { sun: [-.55, .75, .62], sunc: [2.1, 2.0, 1.82], sky: [.66, .70, .71] },
  meet: { sun: [-.3, .9, .5], sunc: [.95, .95, .98], sky: [.66, .68, .74] },
  cafe: { sun: [-.80, .62, .28], sunc: [3.0, 2.35, 1.60], sky: [.72, .68, .64] },
  shop: { sun: [-.62, .66, .42], sunc: [2.5, 2.25, 1.95], sky: [.74, .73, .72] },
  under: { sun: [-.2, .95, .25], sunc: [.50, .50, .55], sky: [.16, .165, .20], glow: 1.08 },
};
/** 하루 해: 0 아침 → 1 저녁 */
const day = (k) => { const el = Math.sin(Math.PI * mix(.16, .93, k)), w = cl(Math.abs(k - .45) * 1.9) ** 2, s = [-.85, .22 + .75 * el, mix(.75, -.45, k)], n = Math.hypot(...s); return { sun: s.map((v) => v / n), sunc: mv([3.0, 2.75, 2.35], k < .45 ? [3.0, 2.1, 1.25] : [4.2, 1.55, .5], w), sky: mv([.74, .74, .76], k < .45 ? [.62, .62, .68] : [.66, .42, .32], w), day: k }; };
/** 회의실: 형광등은 그대로, 창밖 빛만 저문다 */
const dusk = (k) => ({ ...L.meet, sunc: mv(L.meet.sunc, [1.5, .78, .42], k), sky: mv(L.meet.sky, [.62, .47, .44], k) });
/** 장면 하나. from→to: 카메라, d: 길이, text(t): [글자, 줄, 나오는 때(-1이면 처음부터), 색] */
const sc = (a, d, clip, set, lit, from, to, text, more = {}) => ({ a, d, clip, set, lit, from: C[from] ?? from, to: C[to] ?? to, text, ...more });
const two = (a, b, at = .2) => (t) => [[a, 0, 0], [typeof b === 'function' ? b(t) : b, 1, at, YEL]];
const bye = (a, lit) => sc(a, 2, 'name', 3, lit ?? day(1), 'HIGH1', 'END', (t) => (t < .7 ? [['퇴근!', 2, 0, YEL]] : []), { tag: true });
const lapse = (a, d, x, y, set = 3) => sc(a, d, 'day', set, (k) => (set === 1 ? dusk : day)(eio(seg(k, .02, .88))), set === 1 ? 'BACK' : 'HIGH0', set === 1 ? 'NEAR' : 'HIGH1', two(x, y, .5), { fit: 131 });
const run = (a, b, gap, sfx = 'tick') => Array.from({ length: Math.max(0, Math.floor((b - a) / gap + 1e-6)) }, (_, i) => ({ at: a + i * gap, sfx }));
// 효과음 (음악은 넣지 않는다)
const count = (a, d = .75) => [...run(a + .15, a + .15 + d, .07), { at: a + .15 + d, sfx: 'ding' }];
const cut = (a) => ({ at: a, sfx: 'pop' });
const liveS = (a, d) => [cut(a), { at: a + .5, sfx: 'pop' }, ...run(a + .2, a + d - .1, .12)];
const lapS = (a, d) => [{ at: a, sfx: 'whoosh', dur: .6 }, { at: a + .5, sfx: 'pop' }, ...run(a + .2, a + d * .9, .06)];
const byeS = (a) => [{ at: a, sfx: 'chime' }, { at: a + .7, sfx: 'twinkle' }];
const endS = (a, at) => [cut(a), { at: a + at, sfx: 'thump' }];
const BASE = '월급 304만 7천 원 기준';

export const VIDEOS = {
  toilet: {
    end: 19.1,
    scenes: [
      sc(0, 2.7, 'toilet', 0, L.bath, 'WIDE', 'SIDE', (t) => [['화장실 10분도', 0, -1], [`월급으로 ${won(t, HOUR / 6, { b: 1 })}`, 1, .12, YEL]], { note: BASE }),
      sc(2.7, 2.6, 'live', 3, day(.3), 'MAC0', 'MAC1', two('내 월급만 넣으면', '초 단위로 계산해 줌', .5)),
      sc(5.3, 2, 'meet', 1, L.meet, 'SIDE', 'WIDE', two('회의 때 고개만 끄덕끄덕', (t) => `1시간에 ${won(t, HOUR, { a: .2, b: 1.15 })}`), { note: BASE }),
      sc(7.3, 1.6, 'coffee', 2, L.cafe, 'NEAR', 'BACK', two('커피 타러 5분', (t) => won(t, HOUR / 12)), { note: BASE }),
      sc(8.9, 1.6, 'blank', 4, day(.62), 'NEAR', 'BACK', two('그냥 멍때리기 3분', (t) => won(t, HOUR / 20)), { note: BASE }),
      lapse(10.5, 4.3, '출근부터 퇴근까지', '오늘 치 월급이 보임'),
      bye(14.8),
      sc(16.8, 2.3, 'loop', 0, L.bath, 'LOOP', 'WIDE', two('회의도 커피도 월급이면', '당연히', .8), { loop: true }),
    ],
    cues: [...count(0, .85), ...run(1.75, 2.7, .25), ...liveS(2.7, 2.6), cut(5.3), ...count(5.3, .95), cut(7.3), ...count(7.3), cut(8.9), ...count(8.9), ...lapS(10.5, 4.3), ...byeS(14.8), ...endS(16.8, .8)],
  },
  meeting: {
    end: 17.6,
    scenes: [
      sc(0, 2.4, 'm1', 1, dusk(0), 'WIDE', 'SIDE', (t) => [['회의가 길어져도', 0, -1], ['월급은 나옵니다', 1, .5, YEL]]),
      sc(2.4, 1.5, 'm1', 1, dusk(.12), 'SIDE', 'WIDE', two('30분째', (t) => won(t, HOUR / 2, { from: HOUR / 6 }), .1), { off: 72, note: BASE }),
      sc(3.9, 1.6, 'm1', 1, dusk(.3), 'SIDE', 'WIDE', two('1시간째', (t) => won(t, HOUR, { from: HOUR / 2 }), .1), { off: 117, note: BASE }),
      sc(5.5, 2.7, 'under', 5, L.under, [[.10, 1.42, 4.9], [0, .98, 0]], [[.0, 1.36, 4.5], [0, 1.02, 0]], two('책상 밑에서 몰래 보는', '내 월급 계산기', .5)),
      sc(8.2, 2.3, 'm2', 1, (k) => dusk(mix(.45, 1, eio(k))), 'SIDE', 'WIDE', two('“마지막으로 하나만 더”', (t) => `2시간에 ${won(t, HOUR * 2, { from: HOUR, a: .55, b: 1.5 })}`, .5), { note: BASE }),
      lapse(10.5, 2.9, '회의만 하다 끝나도', '하루 치 월급'),
      bye(13.4),
      sc(15.4, 2.2, 'mloop', 1, dusk(0), 'LOOP', 'WIDE', two('팀장님 천천히 하세요', '어차피', .75), { loop: true }),
    ],
    cues: [{ at: .5, sfx: 'thump' }, ...count(.9, .7), cut(2.4), ...count(2.4), cut(3.9), ...count(3.9), ...liveS(5.5, 2.7), cut(8.2), ...count(8.6, .95), ...lapS(10.5, 2.9), ...byeS(13.4), ...endS(15.4, .75)],
  },
  second: {
    end: 17.2,
    scenes: [
      sc(0, 2.6, 's1', 6, L.shop, 'PWIDE', 'PSIDE', () => [['회사에서 1초는', 0, -1], ['월급으로 5원', 1, .5, YEL]], { note: BASE }),
      sc(2.6, 1.6, 's2', 2, L.cafe, 'NEAR', 'BACK', two('하품하다 1분', (t) => won(t, HOUR / 60)), { note: BASE }),
      sc(4.2, 1.6, 's3', 4, day(.42), 'NEAR', 'BACK', two('딴생각 10분', (t) => won(t, HOUR / 6)), { note: BASE }),
      sc(5.8, 1.8, 's4', 7, { ...day(.5), sunc: [1.5, 1.4, 1.25] }, 'NEAR', 'BACK', two('일하는 척 1시간', (t) => won(t, HOUR)), { note: BASE }),
      sc(7.6, 2.6, 'live', 3, day(.3), 'MAC0', 'MAC1', two('이걸 내 월급으로', '계산해 주는 앱', .5)),
      lapse(10.2, 2.9, '하루 일하면', '얼마인지도 보임'),
      bye(13.1),
      sc(15.1, 2.1, 'sloop', 6, L.shop, 'PLOOP', 'PWIDE', two('한 달 월급을', '쪼개고 쪼개면', .7), { loop: true }),
    ],
    cues: [{ at: .5, sfx: 'thump' }, ...run(0, 2.6, 1), cut(2.6), ...count(2.6), cut(4.2), ...count(4.2), cut(5.8), ...count(5.8), { at: 7.6, sfx: 'pop' }, { at: 8.1, sfx: 'pop' }, ...run(7.8, 10.1, .12), ...lapS(10.2, 2.9), ...byeS(13.1), ...endS(15.1, .7)],
  },
  coffee: {
    end: 18.6,
    scenes: [
      sc(0, 2.5, 'c1', 8, L.shop, 'PWIDE', 'PSIDE', () => [['커피 한 잔 삽니다', 0, -1], ['15분 치 월급', 1, .5, YEL]], { note: `4,500원 · ${BASE}` }),
      sc(2.5, 1.9, 'c2', 9, { ...L.shop, sunc: [2.7, 2.2, 1.6] }, 'PSIDE', 'PWIDE', two('치킨 한 마리는', '1시간 13분 치'), { note: `22,000원 · ${BASE}` }),
      sc(4.4, 1.9, 'c3', 10, L.shop, 'PSIDE', 'PWIDE', two('운동화는', '하루가 통째로'), { note: `139,000원 · ${BASE}` }),
      sc(6.3, 2.1, 'c4', 11, { ...L.shop, sky: [.66, .68, .76], sunc: [1.9, 1.9, 2.0] }, 'PSIDE', 'PWIDE', two('새 폰은', '10일 넘게', .35), { note: `1,500,000원 · ${BASE}` }),
      sc(8.4, 3, 'cg', 3, day(.4), [[-.30, 1.62, 5.6], [0, .97, 0]], [[.22, 1.50, 5.0], [0, .985, 0]], two('갖고 싶은 거 정하면', '남은 시간이 보임', .9), { glowCard: (t) => eo(seg(t, .9, 1.2)) * (.72 + .28 * Math.cos((t - 1.2) * 5)) }),
      lapse(11.4, 2.9, '오늘 일한 만큼', '바로바로 계산'),
      bye(14.3),
      sc(16.3, 2.3, 'cloop', 8, L.shop, 'PLOOP', 'PWIDE', two('폰은 다음에 사고', '오늘은 일단', .8), { loop: true }),
    ],
    cues: [{ at: .5, sfx: 'ding' }, ...run(1.2, 2.5, .25), ...[2.5, 4.4].flatMap((a) => [cut(a), { at: a + .2, sfx: 'ding' }]), cut(6.3), { at: 6.65, sfx: 'slam' }, cut(8.4), { at: 9.3, sfx: 'pop' }, ...run(8.6, 11.2, .12), ...lapS(11.4, 2.9), ...byeS(14.3), ...endS(16.3, .8)],
  },
};

/** 가로 홍보 영상(src/dev/Promo.tsx)의 월급 장면: 휴대폰은 오른쪽, 글자 자리는 왼쪽. 글자는 Promo가 얹는다 */
VIDEOS.promo = { end: 5, land: true, cues: [], scenes: [sc(0, 5, 'promo', 3, day(.36), [[-.52, 1.50, 3.9], [-.62, .93, 0]], [[-.34, 1.42, 3.35], [-.57, .98, 0]], () => [])] };

const cam = (s, t) => {
  const k = eio(seg(t, 0, s.d)), c = mv(s.from[0], s.to[0], k), g = mv(s.from[1], s.to[1], k), T = t + s.a;
  // 첫 장면의 처음과 마지막 장면의 끝은 손떨림이 없어야 이어진다
  const h = s.a === 0 ? seg(t, 0, .5) : s.loop ? 1 - seg(t, s.d - .5, s.d) : 1;
  c[0] += .018 * Math.sin(T * 1.7) * h; c[1] += .014 * Math.sin(T * 2.3 + 1) * h; g[0] += .004 * Math.sin(T * 2.9) * h; g[1] += .004 * Math.sin(T * 2.1 + 2) * h;
  // 장면이 바뀔 때 살짝 다가왔다 자리 잡는다
  const p = s.a === 0 ? 0 : .045 * (1 - eo(seg(t, 0, .4))); for (let i = 0; i < 3; i++) c[i] = mix(c[i], g[i], p);
  return [c, g];
};
/** T초의 화면. len(clip) = 찍어 둔 프레임 수 */
export function shotAt(V, T, fps, len) {
  const s = [...V.scenes].reverse().find((q) => T >= q.a - 1e-6), t = T - s.a, [c0, t0] = cam(s, t), [c1, t1] = cam(s, t + .5 / fps), lit = typeof s.lit === 'function' ? s.lit(t / s.d) : s.lit, d = Math.hypot(...c0.map((v, i) => v - t0[i]));
  const text = s.text(t).flatMap(([str, row, a, c]) => { const k = a < 0 ? 1 : eo(seg(t, a, a + .22)); return k <= 0 ? [] : [{ s: str, y: row === 2 ? 400 : row ? 412 : 290, dy: (1 - k) * 26, z: 1, o: k, size: row === 2 ? 190 : /^[12]시간에/.test(str) ? 112 : str.length > 11 ? 98 : row ? 122 : 108, c }]; });
  if (s.note && text.length > 1) text.push({ s: s.note, y: 466, dy: 0, z: 1, o: .95 * text[1].o, size: 36, w: 600 });
  const g = s.tag ? eo(seg(t, .7, 1)) : 0, n = len(s.clip) - 1;
  const f = s.fit ? Math.round(n * seg(t, 0, s.d - 1 / fps)) : Math.min(n, (s.off ?? 0) + Math.round(t * fps));
  return { clip: s.clip, f, set: s.set, day: 0, glow: 1.02, ...lit, c0, t0, c1, t1, F: 2.5, ap: d < 4 ? .07 : .13, foc: d, time: T, hl: s.glowCard?.(t) ?? 0, text, tag: g > 0 ? { o: g, z: mix(.92, 1, g), dy: (1 - g) * 24 } : null };
}
