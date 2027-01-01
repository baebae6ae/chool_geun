/** 「휴대폰 영상」에 쓸 진짜 앱 화면을 고화질로 찍는다 → $STORE_ART/film/<이름>/0000.jpg + 시각(json) */
import { chromium, open, step, S } from '../promo-rec.mjs'; import fs from 'fs';
const src = fs.readFileSync(new URL('../shorts-clips.mjs', import.meta.url), 'utf8');
const seedState = new Function(`return ${src.slice(src.indexOf('const seedState = ') + 18, src.indexOf('\n};') + 2)}`)();
const hi = (p) => p.route(/\/fur\/1\/(\w+-natural-\w+)\.webp/, (r) => { const f = `${S}/hi/${r.request().url().match(/(\w+-natural-\w+)\.webp/)[1]}.webp`; return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue(); });
const only = process.argv[2]?.split(',');
const b = await chromium.launch(); const t0 = Date.now();
/** jump(i): i번째 프레임 전에 건너뛸 시간(ms) */
async function rec(name, hms, warm, frames, jump = () => 0) {
  if (only && !only.includes(name)) return;
  const p = await open(b, '', { w: 412, h: 846, s: 3, at: new Date(`2027-03-16T${hms}`).getTime(), before: async (p) => { await hi(p); await p.addInitScript(seedState); } });
  for (let i = 0; i < 100 && !(await p.$('.habitat')); i++) { await step(p, 50); await p.waitForTimeout(60); }
  await p.addStyleTag({ content: '.overlay,.toast,[class*=toast],.habitat-bubble{display:none!important}' });
  for (let i = 0; i < warm; i++) await step(p, 100);
  const dir = `${S}/film/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const at = [];
  for (let i = 0; i < frames; i++) {
    const j = jump(i); if (j) await p.clock.fastForward(Math.round(j)); await step(p, i % 3 ? 33 : 34);
    at.push(await p.evaluate(() => new Date().toTimeString().slice(0, 8)));
    await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  fs.writeFileSync(`${dir}/at.json`, JSON.stringify(at)); await p.close(); console.log(name, at[0], at.at(-1), Date.now() - t0);
}
/** 처음과 끝이 부드럽게, a번째부터 n프레임 동안 ms만큼 시계를 돌린다 */
const ease = (a, n, ms) => { const e = (x) => x * x * (3 - 2 * x); return (i) => (i < a || i >= a + n ? 0 : ms * (e((i - a + 1) / n) - e((i - a) / n)) - 33); };
const MIN = 60_000;
await Promise.all([
  (async () => { await rec('loop', '14:19:52', 54, 78); await rec('toilet', '14:19:55', 50, 84, ease(4, 26, 10 * MIN)); })(),
  (async () => { await rec('live', '14:40:00', 30, 84); await rec('meet', '15:00:00', 20, 62, ease(6, 30, 60 * MIN)); })(),
  (async () => { await rec('coffee', '16:10:00', 20, 50, ease(5, 22, 5 * MIN)); await rec('blank', '16:30:00', 20, 50, ease(5, 22, 3 * MIN)); await rec('name', '18:00:20', 30, 66); })(),
  rec('day', '08:59:57', 20, 132, ease(3, 112, 9 * 60 * MIN)),
]);
await b.close();
