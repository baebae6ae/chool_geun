import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** 썰 대본(stories.json), 사이다 대화(chat.json)을 사이트에 함께 올린다 (앱은 이 파일들로 새 콘텐츠를 받아온다) */
function storiesFile(): Plugin {
  return {
    name: 'stories-json',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'stories.json', source: readFileSync('src/content/stories.json', 'utf-8') });
      this.emitFile({ type: 'asset', fileName: 'events.json', source: readFileSync('src/content/events.json', 'utf-8') });
      this.emitFile({ type: 'asset', fileName: 'pals.json', source: readFileSync('src/content/pals.json', 'utf-8') });
      this.emitFile({ type: 'asset', fileName: 'chat.json', source: readFileSync('src/content/chat.json', 'utf-8') });
    },
  };
}

/** 그림 묶음 파일을 만든다 (쓰는 쪽과 모양 설명은 src/pack.ts) */
function artPacks(): Plugin {
  const ID = 'virtual:packs';
  let build = false;
  const out: Record<string, { file: string; data: Uint8Array }> = {};
  const collect = () => {
    const groups: Record<string, [string, string][]> = { main: [], stage: [] };
    const webp = (dir: string) => readdirSync(dir).filter((f) => f.endsWith('.webp')).sort().map((f) => [f.slice(0, -5), `${dir}/${f}`] as [string, string]);
    for (const [id, path] of webp('src/assets/paint')) groups[/^(st|pay)-/.test(id) ? 'stage' : 'main'].push([`art/${id}`, path]);
    for (const sub of ['pal', 'wear']) for (const [id, path] of webp(`public/fur/${sub}`)) groups.main.push([`${sub}/${id}`, path]);
    for (const ver of readdirSync('public/fur').filter((d) => /^\d+$/.test(d)))
      for (const [id, path] of webp(`public/fur/${ver}`)) (groups[id.split('-').slice(0, 2).join('-')] ??= []).push([`fur/${id}`, path]);
    for (const [name, list] of Object.entries(groups)) {
      let at = 0;
      const head: Record<string, [number, number]> = {};
      const files = list.map(([k, path]) => { const b = readFileSync(path); head[k] = [at, b.length]; at += b.length; return b; });
      const h = Buffer.from(JSON.stringify(head));
      const n = Buffer.alloc(4);
      n.writeUInt32LE(h.length);
      const data = Buffer.concat([n, h, ...files]);
      out[name] = { file: `packs/${name}-${createHash('sha256').update(data).digest('hex').slice(0, 10)}.pack`, data };
    }
  };
  return {
    name: 'art-packs',
    configResolved(c) { build = c.command === 'build'; },
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return;
      if (build) collect();
      return `export default ${JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, `./${v.file}`])))}`;
    },
    generateBundle() {
      for (const v of Object.values(out)) this.emitFile({ type: 'asset', fileName: v.file, source: v.data });
    },
  };
}

export default defineConfig({
  plugins: [react(), storiesFile(), artPacks()],
  base: './',
  // 작은 그림도 글자로 바꿔 넣지 않고 파일로 둔다 (첫 화면 코드가 커지지 않게)
  build: { assetsInlineLimit: (file) => (file.includes('/assets/paint/') ? false : undefined) },
});
