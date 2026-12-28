/**
 * 털 이미지 굽기: `npm run fur [종 또는 부위 이름 일부]` (예: npm run fur cat, npm run fur -- -arm)
 * 개발 서버를 띄워 ?gallery&bake 화면에서 캔버스로 그린 뒤 public/fur/<버전>/에 저장한다.
 * 플레이라이트(playwright)가 있어야 한다. 앱 빌드에는 필요 없다 (구운 이미지를 저장소에 넣어 둔다).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const want = process.argv[2] ?? '';
const version = readFileSync('src/components/hamster/looks.ts', 'utf-8').match(/FUR_VERSION = (\d+)/)[1];
const dir = `public/fur/${version}`;
mkdirSync(dir, { recursive: true });
const server = await createServer({ server: { port: 5191 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const N = 4;
let total = 0, bytes = 0;
await Promise.all(
  Array.from({ length: N }, async (_, w) => {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error(e.message));
    await page.goto('http://localhost:5191/?gallery&bake');
    await page.waitForFunction(() => window.furJobs);
    const names = (await page.evaluate(() => window.furJobs.map((j) => j.name))).map((n, i) => [n, i]).filter(([n]) => n.includes(want));
    for (const [name, i] of names.filter((_, k) => k % N === w)) {
      const buf = Buffer.from((await page.evaluate((k) => window.furJobs[k].run(), i)).split(',')[1], 'base64');
      writeFileSync(`${dir}/${name}.webp`, buf);
      total++;
      bytes += buf.length;
    }
  }),
);
await browser.close();
await server.close();
console.log(`${total}개, ${Math.round(bytes / 1024)}KB → ${dir}`);
