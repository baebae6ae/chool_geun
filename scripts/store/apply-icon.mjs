/** 고른 아이콘(손 흔들기)을 웹·안드로이드·스토어·첫 화면 파일 전부에 적용한다. icon.mjs가 만든 고해상도 캐릭터를 쓴다 */
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const S = process.env.STORE_ART ?? '/tmp/store-art';
const ham = `data:image/png;base64,${fs.readFileSync(`${S}/icon/p-wave-none.png`).toString('base64')}`;
const BG = 'radial-gradient(circle at 50% 38%,#e6f8ee,#b2e3cc 85%)';
const CREAM = '#fdf5e8';
const size = (f) => { const d = fs.readFileSync(f); return [d.readUInt32BE(16), d.readUInt32BE(20)]; };
const R = 'android/app/src/main/res';
const jobs = [];
/** k: 캐릭터 폭 / 짧은 변 */
const add = (f, o) => fs.existsSync(f) && jobs.push([f, o]);
const FULL = { bg: BG, k: 1.064, y: -0.003 };
add('store/icon-512.png', FULL);
add('public/icon-192.png', FULL);
add('public/icon-512.png', FULL);
add('public/apple-touch-icon.png', FULL);
add('public/icon-maskable-512.png', { bg: BG, k: 0.92 });
add('assets/icon-background.png', { bg: BG, k: 0 });
add('assets/icon-foreground.png', { k: 0.68 });
add('assets/icon-only.png', { ...FULL, r: '22%' });
for (const f of ['assets/splash.png', 'assets/splash-dark.png']) add(f, { bg: CREAM, k: 0.3 });
for (const d of fs.readdirSync(R)) {
  // 적응형 아이콘은 xml에서 16.7%를 안으로 들여서, 이 그림 전체가 눈에 보이는 영역이 된다
  add(`${R}/${d}/ic_launcher_background.png`, { bg: BG, k: 0 });
  add(`${R}/${d}/ic_launcher_foreground.png`, { k: 1 });
  add(`${R}/${d}/ic_launcher.png`, { ...FULL, r: '22%' });
  add(`${R}/${d}/ic_launcher_round.png`, { ...FULL, k: 1, r: '50%' });
  if (d.startsWith('drawable')) add(`${R}/${d}/splash.png`, { bg: CREAM, k: 0.3 });
}
const b = await chromium.launch();
const N = 4;
await Promise.all(Array.from({ length: N }, async (_, w) => {
  const p = await b.newPage();
  for (const [f, o] of jobs.filter((_, i) => i % N === w)) {
    const [W, H] = size(f);
    const c = Math.min(W, H) * o.k;
    await p.setViewportSize({ width: W, height: H });
    // 그림 한가운데(몸 중심)를 화면 한가운데에: 캐릭터 그림은 120칸 중 y 66이 몸 중심
    await p.setContent(`<body style="margin:0;background:transparent"><div style="position:relative;overflow:hidden;width:${W}px;height:${H}px;border-radius:${o.r ?? 0};background:${o.bg ?? 'transparent'}">${c ? `<img src="${ham}" style="position:absolute;width:${c}px;left:${W / 2 - c * 0.508}px;top:${H / 2 - c * 0.545 + H * (o.y ?? 0)}px">` : ''}</div>`);
    await p.screenshot({ path: f, omitBackground: true });
  }
}));
// 브라우저 탭 아이콘 (SVG 안에 작은 그림을 넣는다)
const p = await b.newPage({ viewport: { width: 192, height: 192 } });
await p.setContent(`<img id="i" src="data:image/png;base64,${fs.readFileSync('public/icon-192.png').toString('base64')}">`);
const webp = await p.evaluate(() => { const i = document.getElementById('i'); const c = document.createElement('canvas'); c.width = c.height = 192; c.getContext('2d').drawImage(i, 0, 0, 192, 192); return c.toDataURL('image/webp', 0.9); });
fs.writeFileSync('public/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><clipPath id="r"><rect width="192" height="192" rx="42"/></clipPath><image href="${webp}" width="192" height="192" clip-path="url(#r)"/></svg>\n`);
await b.close();
console.log(jobs.length, '개');
