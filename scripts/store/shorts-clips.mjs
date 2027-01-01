/** 쇼츠 「월급 미터기」에 쓸 홈 화면을 세로로 찍는다. sm1: 돈이 실시간으로 오르는 오후 2시 20분 / sm3: 갖고 싶은 것을 정해 둔 화면 / sm2: 9시부터 6시까지 빨리감기(지폐가 쌓인다) → 퇴근 */
import { chromium, open, step, S } from './promo-rec.mjs'; import fs from 'fs';
const seedState = (goal) => {
  const sched = { workStart: '09:00', workEnd: '18:00', lunchStart: '12:00', lunchEnd: '13:00' };
  localStorage.setItem('hamster-worklog:v1', JSON.stringify({ version: 1, seed: 28, whatsNew: 99, houseSeen: 9, paydaySeen: '2027-02-25', chat: { '2027-03-16': { doneAt: 1 } }, bond: { hearts: 150 }, settings: { salary: 3047000, payday: 25, monthWorkDays: 21, weekendWork: false, holidaysOff: true, ...sched, hamsterName: '도토리', notifications: false }, custom: { species: 'hamster', color: 'natural', outfit: 'tie', glasses: false, hat: 'none', hand: 'none', laptop: true, mug: true, deco: 'plant', bg: 'default' }, days: {}, collection: {}, achievements: {}, notif: { date: '', count: 0 }, ...(goal ? { goal } : {}) }));
};
const hi = (p) => p.route(/\/fur\/1\/(\w+-natural-\w+)\.webp/, (r) => { const f = `${S}/hi/${r.request().url().match(/(\w+-natural-\w+)\.webp/)[1]}.webp`; return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue(); });
const b = await chromium.launch(); const t0 = Date.now();
async function rec(name, hm, warm, frames, tick, goal) {
  const p = await open(b, '', { w: 432, h: 768, s: 2.5, at: new Date(`2027-03-16T${hm}`).getTime(), before: async (p) => { await hi(p); await p.addInitScript(seedState, goal); } });
  for (let i = 0; i < 100 && !(await p.$('.habitat')); i++) { await step(p, 50); await p.waitForTimeout(60); }
  // 업적 알림·이벤트 창은 이 영상에서 할 얘기가 아니라 가린다
  await p.addStyleTag({ content: '.overlay,.toast,[class*=toast],.habitat-bubble{display:none!important}' });
  for (let i = 0; i < warm; i++) await step(p, 100);
  const dir = `${S}/clip/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < frames; i++) { await tick(p, i); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
  console.log(name, Date.now() - t0);
}
const norm = (p, i) => step(p, i % 3 ? 33 : 34);
await Promise.all([
  rec('sm1', '14:20:00', 50, 110, norm),
  rec('sm3', '14:20:00', 50, 100, norm, { name: '새 운동화', price: 139000, icon: 'shoes', at: 0, base: 0 }),
  rec('sm2', '08:59:58', 20, 230, async (p, i) => { if (i < 130) await p.clock.fastForward(251_000); await norm(p, i); }),
]);
await b.close();
