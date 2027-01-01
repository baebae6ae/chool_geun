/** 가짜 시계로 한 프레임씩 넘기며 찍는다: 타이머·rAF는 playwright 시계, CSS 애니메이션은 직접 시각을 맞춘다 */
import { createRequire } from 'module';
import fs from 'fs';
export const S = (process.env.STORE_ART ?? '/tmp/store-art');
export const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
export const T0 = new Date('2027-03-16T09:00:00').getTime();
export async function open(b, path, { w, h, s = 1, before, at = T0 } = {}) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: s });
  p.on('pageerror', (e) => console.log('ERR', path, e.message));
  await p.route(/github\.io/, (r) => r.abort());
  if (before) await before(p);
  await p.clock.install({ time: at - 5000 }); await p.clock.pauseAt(at + 10); // 여유 5초: 컴퓨터가 바빠도 안 끊긴다
  await p.addInitScript(() => {
    const born = new Map(); let now = 0;
    window.__sync = (dt) => {
      now += dt;
      for (const a of document.getAnimations()) {
        if (!born.has(a)) { born.set(a, now - dt); a.pause(); }
        const t = now - born.get(a); const end = a.effect?.getComputedTiming().endTime ?? Infinity;
        if (t >= end) { a.currentTime = end; if (a.playState !== 'finished') a.finish(); } else a.currentTime = t;
      }
    };
  });
  await p.goto('http://localhost:5179/' + path);
  return p;
}
export async function step(p, ms) { await p.clock.runFor(ms); await p.evaluate((d) => window.__sync(d), ms); }

/** 크게 찍어도 선명하게: 앱에 넣으려고 줄이기 전의 그림(promo-hi.mjs)으로 바꿔 준다 */
export async function hiArt(p) {
  const give = (dir) => (r) => { if (!['image', 'fetch'].includes(r.request().resourceType())) return r.continue(); const f = `${S}/hi2/${dir}/${new URL(r.request().url()).pathname.split('/').pop()}`; return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/webp' }) : r.continue(); };
  await p.route(/\/fur\/\d+\/[\w-]+\.webp/, give('fur')); await p.route(/\/assets\/paint\/[\w-]+\.webp/, give('paint'));
}
