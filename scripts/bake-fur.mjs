/**
 * 털 이미지 굽기: `npm run fur [종 또는 부위 이름 일부]` (예: npm run fur cat, npm run fur -- -arm)
 * 개발 서버를 띄워 ?gallery&bake 화면에서 캔버스로 크게 그린 뒤, scripts/paint/fur.py가 빛을 입혀 public/fur/<버전>/에 저장한다.
 * 플레이라이트(playwright)가 있어야 한다. 앱 빌드에는 필요 없다 (구운 이미지를 저장소에 넣어 둔다).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const want = process.argv[2] ?? '';
const version = readFileSync('src/components/hamster/looks.ts', 'utf-8').match(/FUR_VERSION = (\d+)/)[1];
// FUR_OUT: 영상용으로 줄이지 않은 그림을 다른 폴더에 (PAINT_OUT과 함께 쓴다)
const dir = process.env.FUR_OUT ?? `public/fur/${version}`;
mkdirSync(dir, { recursive: true });
const raw = mkdtempSync(`${tmpdir()}/fur-`);
const server = await createServer({ server: { port: 5191 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
const N = 4;
let total = 0;
await Promise.all(
  Array.from({ length: N }, async (_, w) => {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error(e.message));
    await page.goto('http://localhost:5191/?gallery&bake');
    await page.waitForFunction(() => window.furJobs);
    const names = (await page.evaluate(() => window.furJobs.map((j) => j.name))).map((n, i) => [n, i]).filter(([n]) => n.includes(want));
    for (const [name, i] of names.filter((_, k) => k % N === w)) {
      const buf = Buffer.from((await page.evaluate((k) => window.furJobs[k].run(10, 'image/png'), i)).split(',')[1], 'base64');
      writeFileSync(`${raw}/${name}.png`, buf);
      total++;
    }
  }),
);
await browser.close();
await server.close();
console.log(`${total}개`);
execFileSync('python3', ['scripts/paint/fur.py', raw, dir], { stdio: 'inherit' });
