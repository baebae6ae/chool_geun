import { createRequire } from 'module';
import fs from 'fs';
import { hiArt } from './promo-rec.mjs';
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const S = (process.env.STORE_ART ?? '/tmp/store-art'), out = `${S}/cap`;
const only = process.argv[2];
const pret = fs.readFileSync(`${S}/fonts/PretendardVariable.woff2`).toString('base64');
const b = await chromium.launch();
const KEY = '2027-03-16';
const base = { species: 'hamster', color: 'natural', outfit: 'tie', glasses: false, hat: 'none', hand: 'none', laptop: true, mug: true, deco: 'plant', bg: 'default' };
const page = async (path, { time, custom, done = 110, extra = {}, today = false, w = 390, h = 780, s = 3 } = {}) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s, locale: 'ko-KR' });
  p.on('pageerror', (e) => console.log('ERR', path, e.message));
  await hiArt(p); await p.route(/github\.io/, (r) => r.abort());
  if (time) await p.clock.install({ time: new Date(`${KEY}T${time}`) });
  await p.addInitScript((a) => {
    const f = () => { const st = document.createElement('style'); st.textContent = `@font-face{font-family:Pretendard;font-weight:45 920;src:url(data:font/woff2;base64,${a.pret}) format('woff2-variations')}`; document.head.append(st); };
    document.addEventListener('DOMContentLoaded', f);
    if (!a.custom) return;
    const sched = { workStart: '09:00', workEnd: '18:00', lunchStart: '12:00', lunchEnd: '13:00' }; const days = {};
    let d = new Date('2027-03-15T12:00:00'), n = 0;
    while (n < a.done) { if (d.getDay() % 6) { const k = d.toISOString().slice(0, 10); days[k] = { date: k, season: Math.floor((a.done - 1 - n) / 20) + 1, workItemIndex: (a.done - 1 - n) % 20, schedule: sched, hourly: 18141, openedAt: 0, endTime: 0, progress: 1, completed: true, clockedOut: true, early: false, earned: 145124, workedMs: 288e5, gacha: [], comment: '', celebrated: true, leftAsked: true }; n++; } d = new Date(d - 864e5); }
    if (a.today) days['2027-03-16'] = { ...Object.values(days)[0], date: '2027-03-16', season: Math.floor(a.done / 20) + 1, workItemIndex: a.done % 20 };
    localStorage.setItem('hamster-worklog:v1', JSON.stringify({ version: 1, seed: 28, whatsNew: 99, houseSeen: 9, paydaySeen: '2027-02-25', bond: { hearts: 150 }, settings: { salary: 3047000, payday: 25, monthWorkDays: 21, weekendWork: false, holidaysOff: true, ...sched, hamsterName: '도토리', notifications: false }, custom: a.custom, days, collection: {}, achievements: {}, notif: { date: '', count: 0 }, ...a.extra }));
  }, { pret, custom, done, extra, today });
  await p.goto('http://localhost:5179/' + path);
  return p;
};
const calm = async (p) => { for (let i = 0; i < 5; i++) { await p.waitForTimeout(1500); const g = p.locator('.overlay .btn.primary'); if (!(await g.count())) break; await g.first().click({ timeout: 3000 }).catch(() => {}); } await p.addStyleTag({ content: '.toast,.review-ask,[class*=toast]{display:none!important}' }); };
const shot = (p, n) => p.screenshot({ path: `${out}/${n}.png` });
const jobs = {
  home: async () => { const p = await page('', { time: '14:20:00', custom: { ...base, hat: 'postit' } }); await calm(p); for (let i = 0; i < 4; i++) { await shot(p, `home${i}`); await p.waitForTimeout(2600); } },
  cider: async () => { // 대화가 보이게 조금 내려서, 햄스터가 책상에 앉아 있을 때 누른다 (걷는 중에 누르면 책상 뒤로 숨는다)
    const p = await page('', { time: '16:40:00', custom: base, h: 800 }); await calm(p);
    await p.locator('button', { hasText: '사이다 날리기' }).last().click({ timeout: 20000 }); await p.getByText('사이다 날리기!').waitFor({ timeout: 20000 });
    await p.waitForFunction(() => /· (열일 중|커피 마시는 중)/.test(document.body.innerText), null, { timeout: 50000, polling: 50 });
    await p.getByText('사이다 날리기!').click(); await p.evaluate(() => { const r = document.querySelector('.habitat'); r.scrollIntoView({ block: 'start' }); });
    for (let i = 1; i < 9; i++) { await p.waitForTimeout(800); await shot(p, `cider${i}`); } },
  ot: async () => { const p = await page('', { time: '19:41:00', custom: base, today: true, extra: { overtime: { date: KEY, startedAt: new Date(`${KEY}T18:00:00`).getTime() } } }); await calm(p); for (let i = 0; i < 3; i++) { await shot(p, `ot${i}`); await p.waitForTimeout(3000); } },
  clock: async () => { const p = await page('', { time: '15:42:00', custom: { ...base, species: 'lop' }, w: 844, h: 390, extra: { chat: { [KEY]: { doneAt: 1 } } } }); await calm(p); for (let i = 0; i < 3; i++) { await shot(p, `clock${i}`); await p.waitForTimeout(3000); } },
  theater: async () => { const p = await page('?theater=ceo-lift&color=natural', {}); for (let i = 0; i < 34; i++) { await p.waitForTimeout(350); await shot(p, `th${i}`); } },
  dragon: async () => { // 비석 글자가 녹아내리는 순간. 불은 WebGL이라 따로 연다
    const gl = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await gl.newPage({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, locale: 'ko-KR' }); await hiArt(p); await p.goto('http://localhost:5179/?dragon&way=fire&wish=' + encodeURIComponent('월요일'));
    await p.waitForSelector('.dragon.act', { timeout: 60000 }); await p.waitForTimeout(600); await p.mouse.move(195, 560); await p.mouse.down();
    for (let i = 0; i < 6; i++) { await p.waitForTimeout(250); await shot(p, `dr${i}`); } await gl.close(); },
  gacha: async () => { const p = await page('', { time: '14:20:00', custom: { ...base, species: 'cat' } }); await p.waitForTimeout(3500); await shot(p, 'gacha0'); },
};
await Promise.all(Object.entries(jobs).filter(([k]) => !only || only.split(',').includes(k)).map(([k, f]) => f().catch((e) => console.log(k, e.message.slice(0, 200)))));
await b.close();
