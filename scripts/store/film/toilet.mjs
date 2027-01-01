/** 쇼츠 1편 「화장실 10분」의 대본: 휴대폰은 늘 같은 자리에 있고 세상만 바뀐다.
 *  마지막 말 "회의도 커피도 월급이면 당연히" → 첫 말 "화장실 10분도 월급으로 3,023원" 으로 이어지고, 마지막 화면도 첫 화면으로 이어진다. */
const cl = (x) => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a)), eo = (x) => 1 - (1 - x) ** 4, eio = (x) => x * x * (3 - 2 * x), mix = (a, b, k) => a + (b - a) * k, mv = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const HOUR = 18_137, ko = (n) => Math.round(n).toLocaleString('ko-KR'); const YEL = '#ffd94a';
const LEN = { loop: 78, toilet: 84, live: 84, meet: 62, coffee: 50, blank: 50, name: 66, day: 132 };
// 카메라 [자리, 보는 곳]
const WIDE = [[.34, 1.66, 6.5], [.17, .96, 0]], BATH = [[.24, 1.60, 6.0], [.15, .98, 0]], NEAR = [[.06, 1.56, 5.5], [0, .97, 0]];
const LIT = {
  bath: { sun: [-.55, .75, .62], sunc: [2.1, 2.0, 1.82], sky: [.66, .70, .71], glow: 1.02 },
  meet: { sun: [-.3, .9, .5], sunc: [.75, .76, .80], sky: [.62, .64, .70], glow: 1.0 },
  cafe: { sun: [-.80, .62, .28], sunc: [3.0, 2.35, 1.60], sky: [.72, .68, .64], glow: 1.02 },
};
/** 하루 해: 0 아침 → 1 저녁 */
const day = (k) => { const el = Math.sin(Math.PI * mix(.16, .93, k)), z = mix(.75, -.45, k); const w = cl(Math.abs(k - .45) * 1.9) ** 2; const sun = [-.85, .22 + .75 * el, z]; const n = Math.hypot(...sun); return { sun: sun.map((v) => v / n), sunc: mv([3.0, 2.75, 2.35], k < .45 ? [3.0, 2.1, 1.25] : [4.2, 1.55, .5], w), sky: mv([.74, .74, .76], k < .45 ? [.62, .62, .68] : [.66, .42, .32], w), glow: 1.02, day: k }; };
const SC = [
  { a: 0, clip: 'toilet', set: 0, lit: LIT.bath, from: WIDE, to: BATH, d: 2.7, text: (t) => [['화장실 10분도', 0, -1], [`월급으로 ${ko(mix(0, HOUR / 6, eio(seg(t, .15, 1))))}원`, 1, .12, YEL]] },
  { a: 2.7, clip: 'live', set: 3, lit: { ...day(.30) }, from: [[-.55, 1.72, 3.15], [.0, 1.22, 0]], to: [[.30, 1.58, 2.95], [.0, 1.235, 0]], d: 2.6, text: () => [['내 월급만 넣으면', 0, 0], ['초 단위로 계산해 줌', 1, .5, YEL]] },
  { a: 5.3, clip: 'meet', set: 1, lit: LIT.meet, from: NEAR, to: [[-.05, 1.6, 5.75], [0, .95, 0]], d: 2, text: (t) => [['회의 때 고개만 끄덕끄덕', 0, 0], [`1시간에 ${ko(mix(0, HOUR, eio(seg(t, .2, 1.15))))}원`, 1, .25, YEL]] },
  { a: 7.3, clip: 'coffee', set: 2, lit: LIT.cafe, from: NEAR, to: [[.10, 1.64, 5.7], [0, .95, 0]], d: 1.6, text: (t) => [['커피 타러 5분', 0, 0], [`${ko(mix(0, HOUR / 12, eio(seg(t, .15, .85))))}원`, 1, .2, YEL]] },
  { a: 8.9, clip: 'blank', set: 4, lit: { ...day(.62) }, from: NEAR, to: [[.0, 1.62, 5.7], [0, .95, 0]], d: 1.6, text: (t) => [['그냥 멍때리기 3분', 0, 0], [`${ko(mix(0, HOUR / 20, eio(seg(t, .15, .85))))}원`, 1, .2, YEL]] },
  { a: 10.5, clip: 'day', set: 3, lit: (k) => day(eio(seg(k, .02, .88))), from: [[-.45, 2.75, 5.6], [0, .96, 0]], to: [[.35, 2.35, 5.5], [0, 1.0, 0]], d: 4.3, text: () => [['출근부터 퇴근까지', 0, 0], ['오늘 치 월급이 보임', 1, .6, YEL]] },
  { a: 14.8, clip: 'name', set: 3, lit: { ...day(1) }, from: [[.35, 2.35, 5.5], [0, 1.0, 0]], to: [[.20, 2.05, 5.4], [0, 1.02, 0]], d: 2, tag: true, text: (t) => (t < .7 ? [['퇴근!', 2, 0, YEL]] : []) },
  { a: 16.8, clip: 'loop', set: 0, lit: LIT.bath, from: [[.50, 1.56, 5.3], [.12, 1.06, 0]], to: WIDE, d: 2.3, text: () => [['회의도 커피도 월급이면', 0, 0], ['당연히', 1, .8, YEL]] },
];
export const END = 19.1; export const SCENES = SC;
const run = (a, b, gap, sfx) => Array.from({ length: Math.floor((b - a) / gap) }, (_, i) => ({ at: a + i * gap, sfx }));
/** 효과음 (음악은 넣지 않는다) */
export const CUES = [...run(.15, 1, .07, 'tick'), { at: 1, sfx: 'ding' }, ...run(1.7, 2.7, .25, 'tick'), { at: 2.7, sfx: 'pop' }, { at: 3.2, sfx: 'pop' }, ...run(2.9, 5.2, .12, 'tick'), { at: 5.3, sfx: 'pop' }, ...run(5.5, 6.45, .07, 'tick'), { at: 6.45, sfx: 'ding' }, { at: 7.3, sfx: 'pop' }, ...run(7.45, 8.15, .07, 'tick'), { at: 8.15, sfx: 'ding' }, { at: 8.9, sfx: 'pop' }, ...run(9.05, 9.75, .07, 'tick'), { at: 9.75, sfx: 'ding' }, { at: 10.5, sfx: 'whoosh', dur: .6 }, { at: 11.1, sfx: 'pop' }, ...run(10.7, 14.4, .06, 'tick'), { at: 14.8, sfx: 'chime' }, { at: 15.5, sfx: 'twinkle' }, { at: 16.8, sfx: 'pop' }, { at: 17.6, sfx: 'thump' }];
const cam = (s, t) => { const k = eio(seg(t, 0, s.d)), c = mv(s.from[0], s.to[0], k), g = mv(s.from[1], s.to[1], k); const T = t + s.a, h = s.a === 0 ? seg(t, 0, .5) : s.clip === 'loop' ? 1 - seg(t, s.d - .5, s.d) : 1; c[0] += .018 * Math.sin(T * 1.7) * h; c[1] += .014 * Math.sin(T * 2.3 + 1) * h; g[0] += .004 * Math.sin(T * 2.9) * h; g[1] += .004 * Math.sin(T * 2.1 + 2) * h; return [c, g]; };
export function at(T, fps) {
  const s = [...SC].reverse().find((q) => T >= q.a - 1e-6), t = T - s.a; const [c0, t0] = cam(s, t), [c1, t1] = cam(s, t + .5 / fps); const lit = typeof s.lit === 'function' ? s.lit(t / s.d) : s.lit; const d = Math.hypot(...c0.map((v, i) => v - t0[i]));
  const text = s.text(t).flatMap(([str, row, a, c]) => { const k = a < 0 ? 1 : eo(seg(t, a, a + .22)); return k <= 0 ? [] : [{ s: str, y: row === 2 ? 400 : row ? 412 : 290, dy: (1 - k) * 26, z: 1, o: k, size: row === 2 ? 190 : str.startsWith('1시간에') ? 112 : str.length > 11 ? 98 : row ? 122 : 108, c }]; });
  if (text.length > 1 && /원$/.test(text[1].s)) text.push({ s: '월급 304만 7천 원 기준', y: 466, dy: 0, z: 1, o: .92 * text[1].o, size: 36, w: 600 });
  const g = s.tag ? eo(seg(t, .7, 1)) : 0;
  return { clip: s.clip, f: Math.min(LEN[s.clip] - 1, Math.round(t * fps)), set: s.set, day: 0, ...lit, c0, t0, c1, t1, F: 2.5, ap: d < 4 ? .07 : .13, foc: d, shade: 1, text, tag: s.tag && g > 0 ? { o: g, z: mix(.92, 1, g), dy: (1 - g) * 24 } : null };
}
