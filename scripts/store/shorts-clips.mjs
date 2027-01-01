/** 세로 쇼츠에 쓸 드래곤 장면을 1080×1920으로 찍는다 (앱 화면 그대로, 글자만 앱 버튼에 안 가리는 자리로). node scripts/store/shorts-clips.mjs */
import { chromium, open, step, S } from './promo-rec.mjs'; import fs from 'fs';
// 위 11%·아래 20%는 쇼츠·릴스의 버튼과 제목이 덮는다
const CSS = '.dragon .dr-close,.dragon .dr-hint{display:none!important}.dragon .dr-title{top:13%!important}.dragon .dr-title.low{top:auto!important;bottom:0!important;padding-bottom:42%!important}.dragon .dr-write{padding-bottom:44%!important}.dragon .dr-write label{font-size:1.9rem!important}';
const t0 = Date.now();
async function rec(name, query, { type = '', idle = 0, frames = 520, css = '' } = {}) {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await open(b, query, { w: 432, h: 768, s: 2.5 });
  await p.addStyleTag({ content: CSS + css }); await p.waitForTimeout(1500);
  const dir = `${S}/clip/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const marks = {}; let was = '', press = -1;
  for (let i = 0; i < 100 && !(await p.$(type ? '.dragon.write' : '.dragon.fall')); i++) { await step(p, 16); await p.waitForTimeout(100); }
  if (type) for (let i = 0; i < 25; i++) await step(p, 100);
  for (let i = 0; i < frames; i++) {
    if (type) { const k = [6, 11, 16].indexOf(i); if (k >= 0) await p.fill('#dr-wish', type.slice(0, k + 1)); if (i === 26) { await p.click('.dr-field button', { force: true, noWaitAfter: true }); await p.waitForTimeout(1500); } }
    await step(p, i % 3 ? 33 : 34);
    const c = await p.evaluate(() => document.querySelector('.dragon')?.className ?? '');
    if (c !== was) { marks[c.split(' ')[1] ?? 'end'] = i; was = c; if (c.includes('act')) { await p.waitForTimeout(600); press = i + idle; } }
    if (i === press) { await p.mouse.move(216, 560); await p.mouse.down(); marks.press = i; }
    if (!c) break;
    await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 93 });
  }
  fs.writeFileSync(`${S}/clip/${name}.json`, JSON.stringify(marks)); console.log(name, marks, Date.now() - t0); await b.close();
}
const q = encodeURIComponent('월요일');
// sh3: 강림 글자 없이 (그 자리에 자막을 넣는다)
const jobs = { sh3: () => rec('sh3', '?dragon&way=fire', { type: '월요일', frames: 215, css: '.dragon .dr-title{display:none!important}' }), sh1: () => rec('sh1', '?dragon&way=fire', { type: '월요일' }), sh2: () => rec('sh2', `?dragon&way=fire&wish=${q}&count=1`, { idle: 30, frames: 330 }) };
await Promise.all(Object.entries(jobs).filter(([k]) => !process.argv[2] || process.argv[2] === k).map(([, f]) => f()));
