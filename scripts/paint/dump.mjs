/** 평면 밑그림(src/dev/vector)을 SVG 조각으로 뽑아 flat.json에 적는다. build.py가 읽어서 칠한다 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createElement as E, Fragment } from 'react';
import { renderToStaticMarkup as R } from 'react-dom/server';
import { createServer } from 'vite';

const s = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const L = (p) => s.ssrLoadModule(p);
const V = '/src/dev/vector/';
const [g, c, d, it, ev, tab, goal, medal, misc, k] = await Promise.all([L(`${V}gear.tsx`), L('/src/domain/customization.ts'), L(`${V}deco.tsx`), L(`${V}itemIcons.tsx`), L(`${V}EventIcon.tsx`), L(`${V}TabIcon.tsx`), L(`${V}GoalIconArt.tsx`), L(`${V}Medal.tsx`), L(`${V}misc.tsx`), L('/src/components/hamster/looks.ts')]);
const out = [];
/** n 이름, b 자리, f 조각, px 칸당 픽셀, t 종류 */
const add = (t, n, b, f, px = 4, o = {}) => f && out.push({ t, n, b, f, px, ...o });
const node = (x) => R(E(Fragment, null, x));
/** <svg> 한 장 → 안쪽 그림 (바깥에 적힌 선·칠은 <g>로 옮긴다) */
const open = (x) => {
  const m = node(x), h = m.match(/<svg[^>]*>/)[0];
  const at = [...h.matchAll(/ ((?:fill|stroke|stroke-width|stroke-linecap|stroke-linejoin)="[^"]*")/g)].map((a) => a[1]).join(' ');
  return `<g ${at}>${m.slice(m.indexOf(h) + h.length, m.lastIndexOf('</svg>'))}</g>`;
};
const pad = (w, p) => [-p, -p, w + 2 * p, w + 2 * p];

// 모자·손에 든 것
const HAT = [-46, -46, 92, 90];
for (const { id } of c.HATS) {
  const a = R(E(g.Hat, { id, side: false })), b = R(E(g.Hat, { id, side: true }));
  add('gear', `hat-${id}`, HAT, a);
  if (a !== b) add('gear', `hat-${id}-side`, HAT, b);
}
for (const { id } of c.HANDS) add('gear', `hand-${id}`, [-46, -62, 92, 90], R(E(g.HandItem, { id })));
// 옷: 몸 모양으로 잘라 둔다 (정면 / 옆 / 엎드린 자세)
const PUFF = { front: 'translate(60 107) scale(1.035 1.02) translate(-60 -107)', side: 'translate(68 92) scale(1.03 1.02) translate(-68 -92)', loaf: 'translate(70 92) scale(1.02) translate(-70 -92)' };
const HEM = { cardigan: 80, suit: 80, bubble: 80, skeleton: 80, hanbok: 80, scarf: 0 };
for (const { id } of c.OUTFITS) {
  const f = R(E(g.FrontOutfit, { id }));
  if (id === 'box') add('gear', 'wear-box', [0, 60, 120, 64], f);
  else if (f) add('wear', `wear-${id}`, [10, 62, 100, 50], f, 4, { clip: k.MOCHI, ct: id in HEM ? PUFF.front : '', hem: HEM[id] || null });
  const q = ['onigiri', 'toast'].includes(id) ? '' : R(E(g.SideOutfit, { id }));
  if (!q) continue;
  const wrap = !['badge', 'scarf', 'sash'].includes(id);
  const small = ['box', 'scarf', 'badge'].includes(id);
  add('wear', `side-${id}`, [14, 56, 110, 42], `<g transform="${small ? 'translate(66 93) scale(.86) translate(-66 -92)' : 'translate(0 2)'}">${q}</g>`, 4, { clip: k.MOCHI_S, ct: wrap ? PUFF.side : '', hem: wrap ? (id === 'box' ? 69 : 74) : null });
  add('wear', `loaf-${id}`, [12, 70, 116, 28], `<g transform="translate(70 94) scale(.92 .5) translate(-70 -92)">${q}</g>`, 4, { clip: k.LOAF, ct: wrap ? PUFF.loaf : '', hem: wrap ? 86 : null });
}
// 일과 소품
for (const a of ['meal', 'game', 'phone', 'read', 'snack']) add('gear', `held-${a}`, [34, 64, 56, 42], R(E(g.HeldProp, { action: a })).replace(/<g class="hs-nibble">.*?<\/g>/, ''));
add('gear', 'phonescreen', [-15, -23, 32, 48], R(E(g.PhoneScreen)));
add('gear', 'cider', [-11, -16, 24, 32], R(E(g.CiderCan)));
add('gear', 'seed', [-9, -11, 20, 24], R(E(g.Seed, { x: 0, y: 0 })));
for (const [n, [b, x]] of Object.entries(misc.MISC)) add('gear', n, b, node(x));
// 책상 소품
for (const { id } of c.DECOS) {
  if (id === 'none' || id === 'plant') continue;
  const f = R(E(d.Deco, { id }));
  add('deco', `deco-${id}`, [-6, 2, 42, 56], f);
  for (const cls of ['prop-glow', 'prop-blink', 'prop-blink b']) if (f.includes(`class="${cls}"`)) add('deco', `deco-${id}-${cls.replace('prop-', '').replace(' ', '')}`, [-6, 2, 42, 56], f, 4, { only: cls });
}
// 아이콘
const names = {}, seen = new Map();
for (const [name, x] of Object.entries(it.ITEM_ICONS)) {
  if (!x) continue;
  const m = node(x), vb = m.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  if (!seen.has(m)) { seen.set(m, `it-${seen.size}`); add('item', seen.get(m), [vb[0] - 3, vb[1] - 3, vb[2] + 6, vb[3] + 6], open(x), 4, { label: name }); }
  names[name] = vb[2] === 48 && vb[3] === 48 ? seen.get(m) : [seen.get(m), vb.join(' '), m.match(/class="([^"]+)"/)[1]];
}
writeFileSync('src/assets/paint/items.json', JSON.stringify(names));
for (const [id, x] of Object.entries(ev.ICONS)) add('event', `ev-${id}`, pad(48, 3), open(x));
// 사이트로 보내는 이벤트(events.json)의 도형 그림도 미리 칠해 둔다
const { ShapeIcon } = await L('/src/components/EventIcon.tsx');
for (const x of JSON.parse(readFileSync('src/content/events.json', 'utf-8')).events) if (x.icon) add('event', `ev-${x.id}`, pad(48, 3), open(E(ShapeIcon, { shapes: x.icon })));
for (const id of ['home', 'office', 'dex', 'records', 'custom', 'settings']) add('icon', `tab-${id}`, pad(32, 2), open(E(tab.TabIcon, { id })), 5);
for (const [id, x] of Object.entries(goal.ART)) add('icon', `goal-${id}`, pad(48, 2), node(x));
for (const t of ['bronze', 'silver', 'gold', 'locked']) add('icon', `medal-${t}`, pad(48, 2), open(E(medal.MedalBase, { tier: t })));
for (const id of medal.GLYPHS) add('icon', `glyph-${id}`, pad(48, 2), open(E(medal.MedalGlyph, { glyph: id })));
writeFileSync('scripts/paint/flat.json', JSON.stringify(out));
console.log(`밑그림 ${out.length}개`);
await s.close();
process.exit(0);
