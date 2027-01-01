/**
 * 작은 친구들·통째로 쓰는 옷 그림 굽기: `npm run finds [이름 일부]` (예: npm run finds pal/pay)
 * ?finds&bake 화면의 그림을 투명 배경으로 찍어 public/fur/ 아래 webp로 저장한다. 앱 빌드에는 필요 없다.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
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
let n = 0, bytes = 0;
for (const el of await page.$$('[data-bake]')) {
  const [name, w] = await el.evaluate((e) => [e.dataset.bake, +e.dataset.w]);
  if (!name.includes(want)) continue;
  const png = (await el.screenshot({ omitBackground: true })).toString('base64');
  const data = await page.evaluate(async ([b64, W]) => {
    const im = new Image();
    im.src = `data:image/png;base64,${b64}`;
    await im.decode();
    const c = document.createElement('canvas');
    c.width = W;
    c.height = Math.round((im.height / im.width) * W);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/webp', 0.88).split(',')[1];
  }, [png, w]);
  const buf = Buffer.from(data, 'base64');
  writeFileSync(`public/fur/${name}.webp`, buf);
  n++;
  bytes += buf.length;
}
await browser.close();
await server.close();
console.log(`${n}개, ${Math.round(bytes / 1024)}KB → public/fur/{pal,wear}`);
