/**
 * 작은 친구들·통째로 쓰는 옷 그림 굽기: `npm run finds [이름 일부]` (예: npm run finds pal/pay)
 * ?finds&bake 화면의 그림을 투명 배경으로 크게 찍고, scripts/paint/pals.py가 방과 같은 빛을 입혀 public/fur/ 아래 webp로 저장한다. 앱 빌드에는 필요 없다.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const want = process.argv[2] ?? '';
for (const d of ['pal', 'wear']) mkdirSync(`public/fur/${d}`, { recursive: true });
const server = await createServer({ server: { port: 5192 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 4 });
page.on('pageerror', (e) => console.error(e.message));
await page.goto('http://localhost:5192/?finds&bake');
await page.addStyleTag({ content: 'html, body, body::before, body::after, #root { background: none !important; }' });
await page.waitForSelector('[data-bake="wear/toupee"] image');
await page.evaluate(() => Promise.all([document.fonts.load('20px Jua', '최종넵사직서'), document.fonts.ready]));
await page.waitForTimeout(500);
const raw = mkdtempSync(`${tmpdir()}/finds-`);
let n = 0;
const width = {};
for (const el of await page.$$('[data-bake]')) {
  const [name, w] = await el.evaluate((e) => [e.dataset.bake, +e.dataset.w]);
  if (!name.includes(want)) continue;
  const file = name.replace('/', '__');
  await el.screenshot({ omitBackground: true, path: `${raw}/${file}.png` });
  width[file] = w;
  n++;
}
await browser.close();
await server.close();
writeFileSync(`${raw}/width.json`, JSON.stringify(width));
console.log(`${n}개`);
execFileSync('python3', ['scripts/paint/pals.py', raw, 'public/fur'], { stdio: 'inherit' });
