/** 영상용 큰 그림: 앱에 넣으려고 줄이기 전 크기로 뽑는다 → $STORE_ART/hi2/{fur,paint}. 앱 그림은 건드리지 않는다 */
import { execFileSync } from 'child_process'; import fs from 'fs'; import { S } from './promo-rec.mjs';
const env = { ...process.env, PAINT_OUT: `${S}/hi2/paint`, FUR_OUT: `${S}/hi2/fur` }; for (const d of [env.PAINT_OUT, env.FUR_OUT]) fs.mkdirSync(d, { recursive: true });
const run = (c, a) => execFileSync(c, a, { env, stdio: 'inherit' });
run('node', ['scripts/bake-fur.mjs', 'natural']);
run('python3', ['scripts/paint/build.py', ...'floor wall- wains pillar trim sky- hills- sun- cloud window clock frame- board bracket shelf- wheel- curtain flowers crown chandelier crystal candle fire flame statue chest persian rug goldpile headboard banner throne table laptop mug deco-plant chair bowl nest carpet beam stained coin eye nose beak foot hand arm tie wear-tie wear-suit wear-cardigan wear-scarf foam cider glasses st-home st-office st-building st-elevator st-clock'.split(' ')]);
