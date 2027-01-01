/** 휴대폰 영상: 진짜 앱 화면(clips.mjs)을 진짜 같은 책상·화장실에 놓고 찍는다.
 *  V=toilet|meeting|second|coffee|promo node film.mjs still 0,1.5,3 [횟수] / node film.mjs frames [횟수] [처음-끝]  → $STORE_ART/film/{still,out}-$V */
import { chromium, S } from '../promo-rec.mjs'; import fs from 'fs';
import { shotAt, VIDEOS } from './videos.mjs';
const NAME = process.env.V ?? 'toilet', VID = VIDEOS[NAME], END = VID.end, CUES = VID.cues;
const [mode = 'still', a1 = '0', a2, a3] = process.argv.slice(2); const FPS = 30, D = `${S}/film`; const still = mode === 'still';
const SPP = +((still ? a2 : a1) || 8), N = Math.round(END * FPS);
const range = a3?.split('-').map(Number) ?? (!still && a2?.includes('-') ? a2.split('-').map(Number) : [0, N - 1]);
const list = still ? a1.split(',').map((t) => Math.round(+t * FPS)) : Array.from({ length: range[1] - range[0] + 1 }, (_, i) => range[0] + i);
const dir = `${D}/${still ? 'still' : 'out'}-${NAME}`; fs.mkdirSync(dir, { recursive: true }); if (still) for (const f of fs.readdirSync(dir)) fs.rmSync(`${dir}/${f}`);
const len = (c) => JSON.parse(fs.readFileSync(`${D}/${c}/at.json`, 'utf8')).length;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const t0 = Date.now();
if (mode === 'audio') { // 효과음 wav (개발 서버가 켜져 있어야 한다)
  const q = await b.newPage(); await q.goto('http://localhost:5179/?gallery&medals');
  const wav = await q.evaluate(async ([end, cues]) => {
    const SR = 44100; const { playCues } = await import('/src/components/payday/paydaySfx.ts');
    const mixd = async (list) => {
      const off = new OfflineAudioContext(1, Math.ceil(end * SR), SR);
      window.AudioContext = function () { return new Proxy(off, { get: (o, k) => (k === 'resume' || k === 'close' ? () => Promise.resolve() : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) }); };
      playCues(list.map((c) => ({ ...c, at: Math.max(0, c.at - .05) }))); return (await off.startRendering()).getChannelData(0);
    };
    const A = await mixd(cues.filter((c) => c.sfx !== 'tick')), B = await mixd(cues.filter((c) => c.sfx === 'tick')), d = A.map((v, i) => v + .42 * B[i]); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); const g = Math.min(1.4, .85 / m), out = new Int16Array(d.length); for (let i = 0; i < d.length; i++) out[i] = d[i] * g * 32767;
    let s = ''; const u = new Uint8Array(out.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s);
  }, [END, CUES]);
  const pcm = Buffer.from(wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(`${D}/sound-${NAME}.wav`, Buffer.concat([h, pcm])); console.log('wav', pcm.length); await b.close(); process.exit(0);
}
const p = await b.newPage(); p.on('console', (m) => { if (!/ReadPixels|GPU stall/.test(m.text())) console.log(m.text().slice(0, 700)); }); p.on('pageerror', (e) => console.log('ERR', e.message));
await p.route('http://film/**', (r) => { const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: '<body></body>' }); const f = u.startsWith('/fonts/') ? `${S}${u}` : u === '/icon.png' ? 'public/icon-512.png' : `${D}${u}`; return fs.existsSync(f) ? r.fulfill({ path: f }) : (console.log('없음', f), r.fulfill({ status: 404 })); });
await p.goto('http://film/');
await p.evaluate(async ([frag, W, H]) => {
  for (const [n, f] of [['Pre', 'PretendardVariable.woff2'], ['Jua', 'Jua.ttf']]) { const ff = new FontFace(n, `url(/fonts/${f})`, n === 'Pre' ? { weight: '100 900' } : {}); await ff.load(); document.fonts.add(ff); }
  const load = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }); const icon = await load('/icon.png');
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  const mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.log(g.getShaderInfoLog(o)); return o; };
  // 장면(SET)마다 따로 컴파일한다: 그 장면에 없는 물건은 계산에서 아예 빠져 훨씬 빠르다
  const VS = mk(g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}'), progs = {}; let P, loc;
  const use = (set) => {
    if (!progs[set]) { const q = g.createProgram(); g.attachShader(q, VS); g.attachShader(q, mk(g.FRAGMENT_SHADER, frag.replace('uniform int SET,SPP;', `const int SET=${set}; uniform int SPP;`))); g.linkProgram(q); if (!g.getProgramParameter(q, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(q)); progs[set] = [q, {}]; }
    [P, loc] = progs[set]; g.useProgram(P);
  };
  const U = (n) => (loc[n] ??= g.getUniformLocation(P, n)); const TW = 1236, TH = 2640, HL = [40, 1651, 1156, 337, 66]; const tc = document.createElement('canvas'); tc.width = TW; tc.height = TH; const tx = tc.getContext('2d', { willReadFrequently: true }); const tiny = document.createElement('canvas'); tiny.width = tiny.height = 4; const tt = tiny.getContext('2d', { willReadFrequently: true });
  g.getExtension('EXT_color_buffer_float'); const LW = Math.round(W * 2 / 3), LH = Math.round(H * 2 / 3), LT = g.createTexture(), FB = g.createFramebuffer(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, LT); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, LW, LH, 0, g.RGBA, g.HALF_FLOAT, null); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, FB); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, LT, 0); g.activeTexture(g.TEXTURE0);
  const T = g.createTexture(); g.bindTexture(g.TEXTURE_2D, T); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
  const o = document.createElement('canvas'); o.width = W; o.height = H; const x = o.getContext('2d'); const ats = {}; g.enable(g.SCISSOR_TEST); g.viewport(0, 0, W, H);
  window.shot = async (s, spp, seed, q) => {
    const im = await load(`/${s.clip}/${String(s.f).padStart(4, '0')}.jpg`); const ta = (ats[s.clip] ??= await (await fetch(`/${s.clip}/at.json`)).json());
    // 상태 표시줄 + 앱 화면
    tx.fillStyle = '#fff5e1'; tx.fillRect(0, 0, TW, TH); tx.drawImage(im, 0, 102); tx.fillStyle = '#3b2a22'; tx.font = '700 44px Pre'; tx.textBaseline = 'middle'; const [hh, mm] = ta[s.f].split(':'); tx.fillText(`${+hh}:${mm}`, 84, 62);
    tx.strokeStyle = '#3b2a22'; tx.lineWidth = 4; tx.beginPath(); tx.roundRect(1078, 44, 66, 34, 10); tx.stroke(); tx.beginPath(); tx.roundRect(1085, 51, 42, 20, 5); tx.fill(); for (let i = 0; i < 4; i++) { tx.beginPath(); tx.roundRect(1010 + i * 13, 70 - i * 8, 8, 8 + i * 8, 2); tx.fill(); }
    if (s.hl > 0) { tx.save(); tx.globalAlpha = s.hl; tx.strokeStyle = '#ff7a2f'; tx.lineWidth = 15; tx.shadowColor = '#ff9a3d'; tx.shadowBlur = 60; tx.beginPath(); tx.roundRect(...HL); tx.stroke(); tx.stroke(); tx.restore(); }
    tt.drawImage(tc, 0, 0, 4, 4); const d = tt.getImageData(0, 0, 4, 4).data; const av = [0, 0, 0]; for (let i = 0; i < 16; i++) for (let k = 0; k < 3; k++) av[k] += (d[i * 4 + k] / 255) ** 2.2 / 16;
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, tc); g.generateMipmap(g.TEXTURE_2D);
    use(s.set); g.uniform2f(U('RL'), LW, LH); g.uniform1i(U('LOW'), 1); g.uniform1i(U('SCR'), 0); g.uniform3fv(U('C0'), s.c0); g.uniform3fv(U('T0'), s.t0); g.uniform3fv(U('C1'), s.c1); g.uniform3fv(U('T1'), s.t1); g.uniform1f(U('F'), s.F); g.uniform1f(U('AP'), s.ap); g.uniform1f(U('FOC'), s.foc); g.uniform1f(U('GLOW'), s.glow); g.uniform1i(U('SPP'), spp); g.uniform1f(U('SEED'), seed % 97 + .37); g.uniform3fv(U('SUN'), s.sun); g.uniform3fv(U('SUNC'), s.sunc); g.uniform3fv(U('SKY'), s.sky); g.uniform1f(U('DAY'), s.day); g.uniform1f(U('TIME'), s.time); { const [h, m, c] = ta[s.f].split(':').map(Number); g.uniform1f(U('CLK'), (h % 12) * 3600 + m * 60 + c); } g.uniform3fv(U('AVG'), av);
    for (const pass of [0, 1]) { const w = pass ? W : LW, h = pass ? H : LH; g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, pass ? LT : null); g.activeTexture(g.TEXTURE0); g.bindFramebuffer(g.FRAMEBUFFER, pass ? null : FB); g.viewport(0, 0, w, h); g.uniform2f(U('R'), w, h); g.uniform1i(U('PASS'), pass); for (let y = 0; y < h; y += 128) { g.scissor(0, y, w, 128); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); } }
    x.globalAlpha = 1; x.drawImage(c, 0, 0); const K = W / 1080; x.save(); x.scale(K, K);
    // 글자: 진짜 영상 자막처럼 굵고 단순하게
    if (s.text.length || s.tag) { const gr = x.createLinearGradient(0, 0, 0, 800); gr.addColorStop(0, 'rgba(24,15,10,.10)'); gr.addColorStop(.42, 'rgba(24,15,10,.20)'); gr.addColorStop(1, 'rgba(24,15,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 1080, 800); }
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    for (const l of s.text) { x.save(); x.globalAlpha = l.o; x.translate(540, l.y + l.dy); x.scale(l.z, l.z); x.font = `${l.w ?? 800} ${l.size}px Pre`; x.letterSpacing = `${-l.size * .035}px`; x.shadowColor = 'rgba(25,12,4,.55)'; x.shadowBlur = 26 * K; x.shadowOffsetY = 4 * K; x.fillStyle = l.c ?? '#fff'; x.fillText(l.s, 0, 0); x.shadowBlur = 6 * K; x.shadowOffsetY = 2 * K; x.fillText(l.s, 0, 0); x.restore(); }
    if (s.tag) { const k = s.tag; x.save(); x.globalAlpha = k.o; x.translate(540, 360 + k.dy); x.scale(k.z, k.z); x.letterSpacing = '-4px'; x.font = '800 104px Pre'; const w = x.measureText('월급 햄스터').width, L = -(w + 190) / 2; x.shadowColor = 'rgba(25,12,4,.5)'; x.shadowBlur = 26 * K; x.save(); x.beginPath(); x.roundRect(L, -84, 160, 160, 38); x.fillStyle = '#fff'; x.fill(); x.shadowColor = 'transparent'; x.clip(); x.drawImage(icon, L, -84, 160, 160); x.restore(); x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText('월급 햄스터', L + 190, 12); x.font = '600 44px Pre'; x.letterSpacing = '-1px'; x.fillText('내 월급 실시간 계산 앱', L + 193, 72); x.restore(); }
    x.restore(); return o.toDataURL('image/jpeg', q);
  };
}, [fs.readFileSync(new URL('./film.frag', import.meta.url), 'utf8'), ...(VID.land ? (still ? [1280, 720] : [1920, 1080]) : still ? [720, 1280] : [1080, 1920])]);
for (const i of list) { const shot = shotAt(VID, i / FPS, FPS, len); const u = await p.evaluate(([s, n, e, q]) => window.shot(s, n, e, q), [shot, SPP, i + 1, still ? .9 : .96]); fs.writeFileSync(`${dir}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); if (still || i % 30 === 0) console.log(i, Date.now() - t0, 'ms'); }
await b.close();
