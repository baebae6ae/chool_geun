/** 홍보 영상 찍기. node scripts/store/promo.mjs still 1,2,3 → 확인용 그림 / node scripts/store/promo.mjs frames → 전체 프레임 / node scripts/store/promo.mjs audio → 효과음 wav */
import { chromium, hiArt, open, step, S } from './promo-rec.mjs'; import fs from 'fs';
const [mode, arg] = process.argv.slice(2); const FPS = 30;
// SHORTS=toilet|meeting|second|coffee 이면 세로 쇼츠(src/dev/Shorts.tsx)를 찍는다
const N0 = process.env.SHORTS;
const V = N0 ? { q: `?shorts=hold&v=${N0}`, w: 1080, h: 1920, cues: '/src/dev/Shorts.tsx', out: `shorts-${N0}` } : { q: '?promo=hold', w: 1920, h: 1080, cues: '/src/dev/Promo.tsx', out: 'promo' };
const before = async (p) => {
  await p.route(/\/pclip\//, (r) => { const f = `${S}/clip/${r.request().url().split('/pclip/')[1]}`; return fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'image/jpeg' }) : (console.log('없음', f), r.fulfill({ status: 404 })); });
  await p.route(/\/pf\/Jua\.ttf/, (r) => r.fulfill({ path: `${S}/fonts/Jua.ttf`, contentType: 'font/ttf' }));
  await hiArt(p);
};
// 캐릭터는 털 그림이 다 준비돼야 나타난다(hs-wait). SVG 속 그림(image)도 기다린다
const ready = async (p) => { for (let i = 0; i < 300 && (await p.$('.hs-wait')); i++) await p.waitForTimeout(10); await p.evaluate(async () => { const had = (window.__had ??= new Set()); await Promise.all([...document.querySelectorAll('svg image')].map((e) => e.getAttribute('href')).filter((u) => u && !had.has(u) && had.add(u)).map((u) => { const im = new Image(); im.src = u; (window.__keep ??= []).push(im); return im.decode().catch(() => {}); })); await document.fonts.ready; await Promise.all([...document.images].map((i) => (i.complete ? i.decode?.().catch(() => {}) : new Promise((r) => { i.onload = i.onerror = r; })))); }); };
const b = await chromium.launch();
const p0 = await b.newPage(); await p0.goto('http://localhost:5179/?gallery&medals');
const END = N0 ? await p0.evaluate(async (v) => (await import('/src/dev/Shorts.tsx')).VIDEOS[v].stop, N0) : 32.2; await p0.close();
if (mode === 'audio') {
  const p = await b.newPage(); await p.goto('http://localhost:5179/?gallery&medals');
  const wav = await p.evaluate(async ([end, src, v]) => {
    const SR = 44100, off = new OfflineAudioContext(1, Math.ceil(end * SR), SR);
    window.AudioContext = function () { return new Proxy(off, { get: (o, k) => (k === 'resume' || k === 'close' ? () => Promise.resolve() : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) }); };
    const { playCues } = await import('/src/components/payday/paydaySfx.ts'); const mod = await import(src); const CUES = v ? mod.VIDEOS[v].cues : mod.CUES;
    playCues(CUES.map((c) => ({ ...c, at: Math.max(0, c.at - 0.05) })));
    const d = (await off.startRendering()).getChannelData(0); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x));
    const g = Math.min(1.4, 0.92 / m); const out = new Int16Array(d.length); for (let i = 0; i < d.length; i++) out[i] = d[i] * g * 32767;
    let s = ''; const u = new Uint8Array(out.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  }, [END, V.cues, N0]);
  const pcm = Buffer.from(wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(`${S}/${V.out}.wav`, Buffer.concat([h, pcm])); console.log('wav', pcm.length);
} else {
  const stills = mode === 'still' ? arg.split(',').map(Number).sort((x, y) => x - y) : null;
  const only = mode === 'frames' && arg ? arg.split('-').map(Number) : null; // 예: frames 415-447 → 그 프레임만 다시
  const dir = `${S}/${V.out === 'promo' ? '' : `${V.out}-`}${stills ? 'still' : 'frames'}`; if (!only) fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const N = Math.round(END * FPS), W = 4;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: W }, async (_, w) => {
    const p = await open(b, V.q, { w: V.w, h: V.h, s: stills ? 0.5 : 1, before }); for (let k = 0; k < 200 && !(await p.evaluate(() => !!window.__promo && !!document.querySelector('.pr'))); k++) { await p.waitForTimeout(60); await step(p, 100); } await ready(p);
    // 프레임 번호 = 가짜 시계로 흐른 시간. 구간을 나눠 맡고 앞부분은 시계만 돌린다
    const want = stills ? stills.filter((_, i) => i % W === w).map((s) => Math.round(s * FPS)) : Array.from({ length: Math.ceil(N / W) }, (_, i) => Math.floor((w * N) / W) + i).filter((i) => i < Math.floor(((w + 1) * N) / W) && (!only || (i >= only[0] && i <= only[1])));
    const set = new Set(want), lastF = Math.max(...want);
    if (!want.length) return;
    for (let i = Math.max(0, stills ? 0 : want[0] - 200); i <= lastF; i++) {
      const ms = i % 3 ? 33 : 34; await p.clock.runFor(ms); await p.evaluate(([t, d]) => { window.__promo(t); window.__sync(d); }, [i / FPS, ms]);
      if (set.has(i)) { await ready(p); await p.screenshot({ path: `${dir}/${stills ? (i / FPS).toFixed(2).padStart(5, '0') : String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: stills ? 80 : 95 }); }
    }
    console.log(w, Date.now() - t0, 'ms');
  }));
}
await b.close();
