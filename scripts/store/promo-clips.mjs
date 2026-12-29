import { chromium, open, step, S } from './promo-rec.mjs'; import fs from 'fs';
const only = process.argv[2]; const FPS = 30;
const hi = async (p) => { await p.route(/\/fur\/1\/(\w+-natural-\w+)\.webp/, (r) => { const f = `${S}/hi/${r.request().url().match(/(\w+-natural-\w+)\.webp/)[1]}.webp`; return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue(); }); };
const b = await chromium.launch();
/** from~to(초) 구간만 찍고 나머지는 시계만 돌린다 */
const rec = async (p, name, from, to, clip) => { fs.mkdirSync(`${S}/clip/${name}`, { recursive: true }); const a = Math.round(from * FPS), e = Math.round(to * FPS); for (let i = 0; i <= e; i++) { await step(p, i % 3 ? 33 : 34); if (i >= a) await p.screenshot({ path: `${S}/clip/${name}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92, clip }); } };
const theater = (a, z) => async () => { const p = await open(b, '?theater=ceo-lift&color=natural', { w: 1024, h: 624, s: 1.6, before: hi }); await p.waitForTimeout(500); await rec(p, 'theater', a, z, { x: 9, y: 55, width: 1006, height: 562 }); };
const dragon = (a, z) => async () => { const p = await open(b, '?dragon&color=natural', { w: 1000, h: 640, s: 1.6, before: hi }); await p.waitForTimeout(500); for (let i = 0; i < 70; i++) await step(p, 100); await rec(p, 'dragon', a, z); };
const jobs = {
  th1: theater(4.15, 6.4), th2: theater(8.55, 9.5), th3: theater(18.15, 19), th4: theater(13.95, 15.2), th5: theater(20.75, 22.95),
  dr1: dragon(0.45, 1.3), dr2: dragon(2.9, 4.35), dr3: dragon(5.9, 7.0),
  home: async () => {
    const KEY = '2027-03-16';
    const p = await open(b, '', { w: 390, h: 780, s: 1.25, at: new Date('2027-03-16T14:20:00').getTime(), before: async (p) => { await hi(p); await p.addInitScript(() => {
      const pf = () => { const st = document.createElement('style'); st.textContent = "@font-face{font-family:Pretendard;font-weight:45 920;src:url(/pf/Pretendard.woff2)}.toast,[class*=toast]{display:none!important}"; document.head.append(st); }; document.addEventListener('DOMContentLoaded', pf);
      const sched = { workStart: '09:00', workEnd: '18:00', lunchStart: '12:00', lunchEnd: '13:00' }, days = {}; let d = new Date('2027-03-15T12:00:00'), n = 0;
      while (n < 110) { if (d.getDay() % 6) { const k = d.toISOString().slice(0, 10); days[k] = { date: k, season: Math.floor((109 - n) / 20) + 1, workItemIndex: (109 - n) % 20, schedule: sched, hourly: 18141, openedAt: 0, endTime: 0, progress: 1, completed: true, clockedOut: true, early: false, earned: 145124, workedMs: 288e5, gacha: [], comment: '', celebrated: true, leftAsked: true }; n++; } d = new Date(d - 864e5); }
      localStorage.setItem('hamster-worklog:v1', JSON.stringify({ version: 1, seed: 28, whatsNew: 99, houseSeen: 9, paydaySeen: '2027-02-25', chat: { '2027-03-16': { doneAt: 1 } }, bond: { hearts: 150 }, settings: { salary: 3047000, payday: 25, monthWorkDays: 21, weekendWork: false, holidaysOff: true, ...sched, hamsterName: '햄찌', notifications: false }, custom: { species: 'hamster', color: 'natural', outfit: 'tie', glasses: false, hat: 'none', hand: 'none', laptop: true, mug: true, deco: 'plant', bg: 'default' }, days, collection: {}, achievements: {}, notif: { date: '', count: 0 } }));
    }); await p.route('**/pf/Pretendard.woff2', (r) => r.fulfill({ path: `${S}/fonts/PretendardVariable.woff2` })); } });
    await p.waitForTimeout(400);
    for (let k = 0; k < 5; k++) { for (let i = 0; i < 15; i++) await step(p, 100); const g = p.locator('.overlay .btn.primary'); if (!(await g.count())) break; await g.first().click({ timeout: 2000, force: true }).catch(() => {}); }
    await rec(p, 'home', 0, 4.95);
  },
};
const t = Date.now(); const q = Object.entries(jobs).filter(([k]) => !only || only.split(',').includes(k));
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = q.shift()); ) { await j[1]().catch((e) => console.log(j[0], e.message.slice(0, 300))); console.log(j[0], Date.now() - t); } })); await b.close();
