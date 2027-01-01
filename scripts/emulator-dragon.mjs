// 드래곤 소각만 자세히 재는 점검: 캔버스·WebGL이 그려지는지, 초당 몇 장인지, 네 방식이 끝까지 가는지
// 실행: DRAGON_ONLY=1 bash scripts/emulator-e2e.sh
// 원인을 가를 때: DRAGON_ONLY=tail,tail+noflip 처럼 순서와 바꿀 조건을 적는다
import CDP from 'chrome-remote-interface';
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const OUT = 'e2e-out';
const KEY = 'hamster-worklog:v1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const save = () => fs.writeFileSync(`${OUT}/results.json`, JSON.stringify({ results, errors: [] }, null, 2));
const log = (name, ok, detail) => { results.push({ name, ok, detail }); save(); console.log(ok ? 'PASS' : 'FAIL', name, typeof detail === 'string' ? detail : JSON.stringify(detail)); };
setTimeout(() => { log('점검 시간 초과', false, '10분'); process.exit(3); }, 10 * 60 * 1000).unref();
const t = (await CDP.List({ port: 9222 })).find((x) => x.type === 'page');
const { Runtime, Page } = await CDP({ port: 9222, target: t.webSocketDebuggerUrl, local: true });
await Runtime.enable();
await Page.enable();
Runtime.exceptionThrown((e) => log('웹 오류', false, e.exceptionDetails?.exception?.description ?? ''));
const ev = async (x, ms = 40000) => {
  const r = await Promise.race([Runtime.evaluate({ expression: x, awaitPromise: true, returnByValue: true }), sleep(ms).then(() => { throw new Error('응답 없음: ' + x.slice(0, 70)); })]);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const until = async (x, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(x)) return true; await sleep(250); } throw new Error('시간 초과: ' + x.slice(0, 70)); };
const shot = async (n) => { try { fs.writeFileSync(`${OUT}/dragon-${n}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 1e8, timeout: 30000 })); } catch (e) { console.log('캡처 실패', n, e.message.slice(0, 100)); } };
const fps = (ms = 2000) => ev(`new Promise((ok) => { let n = 0, max = 0, last = performance.now(); const t0 = last; const f = (t) => { n++; max = Math.max(max, t - last); last = t; if (t - t0 < ${ms}) requestAnimationFrame(f); else ok({ fps: +(n * 1000 / (t - t0)).toFixed(1), 최장ms: Math.round(max) }); }; requestAnimationFrame(f); })`);
const run = async (name, fn) => { try { log(name, true, (await fn()) ?? ''); } catch (e) { log(name, false, String(e.message).split('\n')[0]); } };

await run('기기', () => ev(`(() => { const g = document.createElement('canvas').getContext('webgl'); const d = g?.getExtension('WEBGL_debug_renderer_info'); return { chrome: navigator.userAgent.match(/Chrome\\/[\\d.]+/)?.[0], dpr: devicePixelRatio, gl: d && g.getParameter(d.UNMASKED_RENDERER_WEBGL), reduce: matchMedia('(prefers-reduced-motion: reduce)').matches }; })()`));
await ev(`localStorage['${KEY}'] = JSON.stringify({ version: 1, seed: 28, whatsNew: 99, houseSeen: 9, bond: { hearts: 0 }, settings: { salary: 3000000, payday: 25, monthWorkDays: 21, weekendWork: false, holidaysOff: true, workStart: '09:00', workEnd: '18:00', lunchStart: '12:00', lunchEnd: '13:00', hamsterName: '도토리', notifications: false }, custom: { species: 'hamster', color: 'natural', outfit: 'tie', glasses: false, hat: 'none', hand: 'none', laptop: true, mug: true, deco: 'plant', bg: 'default' }, days: {}, collection: {}, achievements: {}, notif: { date: '', count: 0 } })`);
await Page.reload();
await sleep(5000);
await ev(`document.querySelectorAll('.overlay .btn.primary').forEach((b) => b.click())`);
await sleep(1500);
await run('홈 화면 속도', () => fps());
// 캔버스가 화면에 나오는지: 기본 / 소프트웨어 / WebGL
await run('캔버스 시험', async () => {
  await ev(`(() => { const box = document.createElement('div'); box.id = 'probe'; box.style.cssText = 'position:fixed;inset:0;z-index:999;background:#fff;display:flex'; document.body.append(box);
    [{}, { willReadFrequently: true }].forEach((o, i) => { const c = document.createElement('canvas'); c.width = 820; c.height = 1458; c.style.cssText = 'width:33%;height:60%'; box.append(c); const x = c.getContext('2d', o); let n = 0; const f = () => { if (!c.isConnected) return; x.clearRect(0, 0, 820, 1458); x.fillStyle = i ? 'green' : 'red'; x.fillRect(0, 0, 820, 700 + (n++ % 50) * 10); requestAnimationFrame(f); }; f(); });
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; c.style.cssText = 'width:33%;height:60%'; box.append(c); const g = c.getContext('webgl', { preserveDrawingBuffer: true }); if (g) { g.clearColor(0, 0, 1, 1); g.clear(g.COLOR_BUFFER_BIT); } })()`);
  await sleep(1500);
  await shot('0-probe');
  const r = await fps();
  await ev(`document.querySelector('#probe').remove()`);
  return r;
});
const WAYS = ['fire', 'claw', 'stomp', 'tail'];
const CSS = {
  noflip: '.dragon .dr-flip{transform:none!important}',
  nolayer: '.dragon *{will-change:auto!important}',
};
const spec = (process.env.DRAGON_ONLY ?? '').split(',').filter((x) => WAYS.includes(x.split('+')[0]));
for (const item of spec.length ? spec : ['tail', 'fire', 'claw', 'stomp']) {
  const [way, ...opt] = item.split('+');
  await run(`드래곤 ${item}`, async () => {
    const r = {};
    const at = (x) => console.log(new Date().toISOString().slice(11, 19), item, x);
    await ev(`(() => { let s = document.querySelector('#probe-css'); if (!s) { s = document.createElement('style'); s.id = 'probe-css'; document.head.append(s); } s.textContent = ${JSON.stringify(opt.map((o) => CSS[o] ?? '').join(''))}; })()`);
    await ev(`[...document.querySelectorAll('button')].find((b) => /드래곤 소각/.test(b.textContent)).click()`);
    await until(`!!document.querySelector('#dr-wish')`, 10000);
    await sleep(1800);
    r.적기 = await fps(1500);
    if (way === 'tail') await shot('1-write');
    // 원하는 방식이 뽑히게 고르는 순간에만 난수를 고정한다
    await ev(`(() => { const s = JSON.parse(localStorage['${KEY}']); const last = Object.values(s.burned ?? {}).sort((a, b) => b.last - a.last)[0]?.way; const pool = ${JSON.stringify(WAYS)}.filter((w) => w !== last); const old = Math.random; Math.random = () => (pool.indexOf('${way}') + 0.5) / pool.length; const i = document.querySelector('#dr-wish'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '월요일'); i.dispatchEvent(new Event('input', { bubbles: true })); setTimeout(() => { document.querySelector('.dr-field button').click(); Math.random = old; }, 300); })()`);
    await until(`!!document.querySelector('.dragon.face')`, 40000);
    at('강림');
    r.강림 = await fps(1200);
    r.캔버스 = await ev(`(() => { const c = document.querySelector('.dragon canvas'); return [c.width, c.height, Math.round(c.getBoundingClientRect().width)]; })()`);
    await shot(`2-${way}-face`);
    await until(`!!document.querySelector('.dragon.act .dr-touch')`, 20000);
    at('차례');
    r.차례 = await fps(1200);
    at('차례 속도 잼');
    r.동작 = await ev(`document.querySelector('.dr-touch').getAttribute('aria-label')`);
    const key = (k) => ev(`document.querySelector('.dr-touch')?.dispatchEvent(new KeyboardEvent('${k}', { key: ' ', bubbles: true, cancelable: true }))`);
    const t0 = Date.now();
    await key('keydown');
    at('누름');
    await sleep(way === 'fire' ? 900 : 250);
    await shot(`3-${way}-act`);
    r.없애는중 = await fps(1000);
    while (!(await ev(`!!document.querySelector('.dragon.gone')`)) && Date.now() - t0 < 45000) { if (way !== 'fire') await key('keydown'); await sleep(500); }
    r.걸린초 = +((Date.now() - t0) / 1000).toFixed(1);
    await until(`!!document.querySelector('.dragon.gone')`, 1000);
    await until(`!document.querySelector('.dragon')`, 20000);
    return r;
  });
}
save();
process.exit(results.every((r) => r.ok) ? 0 : 1);
