import { createRequire } from 'module';
import fs from 'fs';
import { hiArt } from './promo-rec.mjs';
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const S = (process.env.STORE_ART ?? '/tmp/store-art'), out = `${S}/cap`;
const b = await chromium.launch();
await Promise.all([
  (async () => {
    const p = await b.newPage(); await hiArt(p); await p.goto('http://localhost:5179/?gallery&medals');
    const list = [['ham-wave', 'hamster', 'none', 'wave'], ['ham-cheer', 'hamster', 'tie', 'cheer'], ['ham-smug', 'hamster', 'tie', 'smug'], ['ham-quake', 'hamster', 'tie', 'quake'], ['ham-doom', 'hamster', 'none', 'doom', 1], ['ham-heart', 'hamster', 'tie', 'heart'], ['ham-aha', 'hamster', 'tie', 'aha'], ['ham-cry', 'hamster', 'none', 'cry'], ['ham-hug', 'hamster', 'hanbok', 'hug'],
      ['rab-heart', 'rabbit', 'cardigan', 'heart'], ['bird-heart', 'bird', 'scarf', 'heart'], ['cat-heart', 'cat', 'suit', 'heart'], ['cat-rotten', 'cat', 'suit', 'rotten'], ['cat-smug', 'cat', 'suit', 'smug'], ['lop-wave', 'lop', 'none', 'wave'], ['lop-idle', 'lop', 'none', 'idle'], ['rab-cheer', 'rabbit', 'none', 'cheer'], ['ham-idle', 'hamster', 'none', 'idle'], ['ham-run', 'hamster', 'tie', 'run']];
    const r = await p.evaluate(async (l) => { const m = await import('/src/shareCard.tsx'); return Promise.all(l.map(([, species, outfit, action, tired]) => m.posePng({ species, color: 'natural', outfit, hat: 'none', hand: 'none', glasses: false }, action === 'run' ? { pose: 'side', action } : { pose: 'front', action }, 840, !!tired))); }, list);
    r.forEach((x, i) => fs.writeFileSync(`${out}/c-${list[i][0]}.png`, Buffer.from(x, 'base64')));
  })(),
  (async () => {
    const p = await b.newPage({ viewport: { width: 1200, height: 1100 }, deviceScaleFactor: 2.8 }); await hiArt(p); await p.goto('http://localhost:5179/?gallery&house'); await p.waitForTimeout(1500);
    const f = p.locator('.habitat');
    for (const i of [0, 4, 8]) await f.nth(i).screenshot({ path: `${out}/room${i + 1}.png` });
  })(),
  // 배경: 앱에 그려 둔 장소
  ...['home', 'office', 'building', 'halo'].map(async (k) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 2 }); await hiArt(p); await p.goto('http://localhost:5179/?gallery&set=' + k); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/set-${k}.jpg`, quality: 92 });
  }),
]);
await b.close();
