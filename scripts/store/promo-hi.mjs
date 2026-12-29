import { chromium, S } from './promo-rec.mjs'; import fs from 'fs';
const b = await chromium.launch();
const jobs = ['hamster', 'cat', 'rabbit', 'bird', 'lop'].flatMap((s) => ['body', 'arm', 'ear', 'tail', 'side'].map((x) => [s, x])).filter(([s, x]) => !(s !== 'hamster' && x === 'side'));
await Promise.all([0, 1, 2, 3].map(async (w) => { const p = await b.newPage(); await p.goto('http://localhost:5179/?gallery&medals');
  for (const [s, x] of jobs.filter((_, i) => i % 4 === w)) { const f = `${S}/hi/${s}-natural-${x}.webp`; if (fs.existsSync(f)) continue;
    const d = await p.evaluate(async ([s, x]) => { const [L, F, B] = await Promise.all(['/src/components/hamster/looks.ts', '/src/dev/furSpecs.ts', '/src/dev/fur.ts'].map((m) => import(m))); const sp = F.furSpecs(L.lookOf(s, 'natural'))[x]; return sp ? B.bakeFur(sp, s === 'hamster' ? 13 : 9, 'image/webp', 0.92) : null; }, [s, x]);
    if (d) fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); } }));
await b.close();
