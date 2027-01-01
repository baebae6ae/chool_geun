/** 「휴대폰 영상」에 쓸 진짜 앱 화면을 고화질로 찍는다 → $STORE_ART/film/<이름>/0000.jpg + 시각(json) */
import { chromium, hiArt, open, step, S } from '../promo-rec.mjs'; import fs from 'fs';
const src = fs.readFileSync(new URL('../shorts-clips.mjs', import.meta.url), 'utf8');
const seedState = new Function(`return ${src.slice(src.indexOf('const seedState = ') + 18, src.indexOf('\n};') + 2)}`)();
const hi = hiArt;
const only = process.argv[2]?.split(',');
const b = await chromium.launch(); const t0 = Date.now();
/** jump(i): i번째 프레임 전에 건너뛸 시간(ms). next: 끊지 않고 이어서 찍을 장면 (마지막 장면 → 첫 장면이 똑같이 이어지게) */
async function rec(name, hms, warm, frames, jump = () => 0, goal, next) {
  if (only && !only.includes(name)) return;
  const p = await open(b, '', { w: 412, h: 846, s: 3, at: new Date(`2027-03-16T${hms}`).getTime(), before: async (p) => { await hi(p); await p.addInitScript(seedState, goal); } });
  for (let i = 0; i < 100 && !(await p.$('.habitat')); i++) { await step(p, 50); await p.waitForTimeout(60); }
  if (!(await p.$('.habitat'))) throw new Error(`${name}: 앱 화면이 안 떴다`);
  // 알림 창, "+100"(돈을 주는 앱처럼 보인다), 퇴근 직전 시계의 두근거림(찍으면 숫자가 빠진다)은 뺀다
  await p.addStyleTag({ content: '.overlay,.toast,[class*=toast],.habitat-bubble,.coin-pop{display:none!important}.big-clock *{animation:none!important}' });
  for (let i = 0; i < warm; i++) await step(p, 100);
  for (const [n, count, go = () => 0] of [[name, frames, jump], ...(next ? [next] : [])]) {
    const dir = `${S}/film/${n}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const at = [];
    for (let i = 0; i < count; i++) {
      const j = go(i); if (j) await p.clock.fastForward(Math.round(j)); await step(p, i % 3 ? 33 : 34);
      at.push(await p.evaluate(() => new Date().toTimeString().slice(0, 8) + `.${String(Date.now() % 1000).padStart(3, '0')}`));
      await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
    }
    fs.writeFileSync(`${dir}/at.json`, JSON.stringify(at)); console.log(n, count, at[0], at.at(-1), Date.now() - t0);
  }
  await p.close();
}
/** 처음과 끝이 부드럽게, a번째부터 n프레임 동안 m분만큼 시계를 돌린다 */
const ease = (a, n, m) => { const e = (x) => x * x * (3 - 2 * x); return (i) => (i < a || i >= a + n ? 0 : m * 60_000 * (e((i - a + 1) / n) - e((i - a) / n)) - 33); };
const sum = (...fs_) => (i) => fs_.reduce((s, f) => s + f(i), 0);
/** 아침에 정해 둔 「갖고 싶은 것」: 일한 만큼 막대가 차고, 다 벌면 카드가 바뀐다 */
const want = (name, price, icon) => ({ name, price, icon, at: 0, base: 0 });
const coffee = want('아이스 아메리카노', 4500, 'gift');
const jobs = [
  ['day', '08:59:57', 20, 132, ease(3, 112, 540)], ['under', '15:05:00', 30, 84],
  ['live', '14:40:00', 30, 84], ['loop', '14:19:52', 57, 70, undefined, undefined, ['toilet', 84, ease(4, 26, 10)]], ['cg', '14:20:00', 30, 92, undefined, want('새 운동화', 139000, 'shoes')], ['m2', '16:00:00', 20, 70, ease(16, 28, 60)],
  ['promo', '14:20:00', 30, 150], ['name', '18:00:20', 80, 62], ['meet', '15:00:00', 20, 62, ease(6, 30, 60)], ['mloop', '14:59:48', 98, 67, undefined, undefined, ['m1', 166, sum(ease(6, 24, 10), ease(75, 22, 20), ease(120, 22, 30))]], ['sloop', '09:59:48', 99, 64, undefined, undefined, ['s1', 80]],
  ['cloop', '08:59:53', 76, 70, undefined, coffee, ['c1', 76, ease(8, 24, 15)]], ['c2', '08:59:58', 30, 58, ease(5, 24, 73), want('치킨', 22000, 'food')], ['c3', '08:59:58', 30, 58, ease(5, 30, 520), want('새 운동화', 139000, 'shoes')], ['c4', '08:59:58', 30, 64, ease(5, 30, 541), want('새 폰', 1500000, 'phone')],
  ['coffee', '16:10:00', 20, 50, ease(5, 22, 5)], ['blank', '16:30:00', 20, 50, ease(5, 22, 3)], ['s2', '10:40:00', 20, 50, ease(5, 22, 1)], ['s3', '11:10:00', 20, 50, ease(5, 22, 10)], ['s4', '14:00:00', 20, 56, ease(5, 22, 60)],
];
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift()); ) await rec(...j); }));
await b.close();
