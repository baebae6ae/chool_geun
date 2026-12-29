import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const S = (process.env.STORE_ART ?? '/tmp/store-art'), O = `${S}/icon`;
const b = await chromium.launch();
// 고해상도 캐릭터 (털을 12배로 다시 굽는다)
const poses = [['idle', 'none'], ['smug', 'none'], ['wave', 'none'], ['idle', 'tie'], ['cheer', 'tie'], ['wave', 'tie']];
await Promise.all(poses.map(async ([a, o]) => {
  if (fs.existsSync(`${O}/p-${a}-${o}.png`)) return;
  const p = await b.newPage(); await p.goto('http://localhost:5179/?gallery&medals');
  const png = await p.evaluate(async ([action, outfit]) => {
    const [L, F, B, C] = await Promise.all(['/src/components/hamster/looks.ts', '/src/dev/furSpecs.ts', '/src/dev/fur.ts', '/src/shareCard.tsx'].map((x) => import(x)));
    const look = L.lookOf('hamster', 'natural'); const sp = F.furSpecs(look); const real = window.fetch;
    window.fetch = async (u) => { const m = String(u).match(/hamster-natural-(\w+)\.webp/); return m ? real(B.bakeFur(sp[m[1]], 13, 'image/png')) : real(u); };
    return C.posePng({ species: 'hamster', color: 'natural', outfit, hat: 'none', hand: 'none', glasses: false }, { pose: 'front', action }, 1500);
  }, [a, o]);
  fs.writeFileSync(`${O}/p-${a}-${o}.png`, Buffer.from(png, 'base64'));
}));
const I = (n) => `data:image/png;base64,${fs.readFileSync(`${O}/p-${n}.png`).toString('base64')}`;
const V = {
  A: ['radial-gradient(circle at 50% 38%,#e6f8ee,#b2e3cc 85%)', 'idle-none', 1330, -153, -150],
  B: ['radial-gradient(circle at 50% 38%,#fff0b8,#ffcf5c 88%)', 'smug-none', 1330, -153, -150],
  C: ['radial-gradient(circle at 50% 38%,#e6f8ee,#b2e3cc 85%)', 'wave-none', 1090, -48, -30],
  D: ['radial-gradient(circle at 50% 38%,#ffe1d6,#ff9f86 90%)', 'idle-tie', 1190, -83, -84],
};
await Promise.all(Object.entries(V).map(async ([k, [bg, n, w, l, t]]) => {
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  await p.setContent(`<body style="margin:0;width:1024px;height:1024px;overflow:hidden;position:relative;background:${bg}"><img src="${I(n)}" style="position:absolute;width:${w}px;left:${l}px;top:${t}px">`);
  await p.screenshot({ path: `${O}/${k}.png` });
}));
const D = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
const jua = `data:font/ttf;base64,${fs.readFileSync(`${S}/fonts/Jua.ttf`).toString('base64')}`;
const all = [['지금', D(process.cwd() + '/store/icon-512.png')], ...['A', 'B', 'C', 'D'].map((k) => [k, D(`${O}/${k}.png`)])];
const names = { 지금: '지금', A: 'A. 얼굴 꽉', B: 'B. 얄미움', C: 'C. 인사', D: 'D. 넥타이' };
const fake = ['#5b8def', '#4bbf73', '#f2a33a', '#8a6de0', '#ea5a5a', '#38b6c4', '#777f8f', '#f06fa7'];
const wall = (bg, col, r) => `<div class="wall" style="background:${bg};color:${col}">${[0, 1, 2].map((i) => `<div class="app"><i style="background:${fake[i]};border-radius:${r}"></i></div>`).join('')}${all.map(([k, s], j) => `<div class="app"><img style="border-radius:${r}" src="${s}"><span>${k}</span></div>${j < 4 && j % 2 ? `<div class="app"><i style="background:${fake[j + 3]};border-radius:${r}"></i></div>` : ''}`).join('')}<div class="app"><i style="background:${fake[7]};border-radius:${r}"></i></div></div>`;
const p = await b.newPage({ viewport: { width: 1500, height: 760 }, deviceScaleFactor: 1.4 });
await p.setContent(`<style>@font-face{font-family:Jua;src:url(${jua})}body{margin:0;padding:30px;font-family:Jua;background:#faf6ef;color:#4a332a}.big{display:flex;gap:24px}.big div{text-align:center;font-size:28px}.big img{width:264px;border-radius:60px;display:block;margin-bottom:10px;box-shadow:0 8px 24px #0002}.wall{display:flex;gap:20px;padding:24px 26px 16px;border-radius:30px;margin-top:22px;align-items:flex-start}.app{width:88px;text-align:center;font-size:18px}.app img,.app i{width:84px;height:84px;display:block;margin:0 auto 5px}</style>
<div class="big">${all.map(([k, s]) => `<div><img src="${s}">${names[k]}</div>`).join('')}</div>${wall('linear-gradient(100deg,#c9def5,#f5dbe8)', '#333', '50%')}${wall('linear-gradient(100deg,#1d2433,#3a2f4d)', '#eee', '26px')}`);
await p.screenshot({ path: `${O}/compare.png` });
await b.close();
