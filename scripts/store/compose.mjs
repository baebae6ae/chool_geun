import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const S = (process.env.STORE_ART ?? '/tmp/store-art'), C = `${S}/cap`;
const outDir = process.argv[2]; const only = process.argv[3]; // 'graphics'면 가로 그래픽 두 장만
fs.mkdirSync(outDir, { recursive: true });
const d = (f, t = 'image/png') => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`;
const img = (n) => d(`${C}/${n}.png`);
const css = `
@font-face{font-family:Jua;src:url(${d(`${S}/fonts/Jua.ttf`, 'font/ttf')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;font-family:Jua;color:#5b3a2a;position:relative}
.bg{position:absolute;inset:0;background-image:radial-gradient(#fff9 3px,transparent 3.6px);background-size:54px 54px}
.head{position:absolute;left:84px;top:104px;right:60px;z-index:5}
.pill{display:inline-block;padding:15px 34px 17px;border-radius:99px;color:#fff;font-size:42px;line-height:1.1;background:var(--c)}
h1{font-weight:400;font-size:104px;line-height:1.13;margin-top:22px;letter-spacing:-1px;text-shadow:0 5px 0 #fffc}h1 b{font-weight:400;color:var(--c)}
.sub{font-size:41px;line-height:1.38;margin-top:26px;color:#8b5f4a}
.phone{position:absolute;border:16px solid #4a2f28;border-radius:78px;overflow:hidden;box-shadow:0 34px 70px #5b3a2a4d;background:#fff}
.phone img{display:block;width:100%}
.ch{position:absolute;z-index:4;filter:drop-shadow(0 14px 16px #5b3a2a40)}
.em{position:absolute;z-index:4;font-size:92px;line-height:1;font-family:'Noto Color Emoji'}
.blob{position:absolute;border-radius:50%;background:#fff6}
`;
const phone = (n, l, t, w, r) => `<div class="phone" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg)"><img src="${img(n)}"></div>`;
const ch = (n, l, t, w, r = 0, x = '') => `<img class="ch" src="${img('c-' + n)}" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg) ${x}">`;
const em = (e, l, t, r = 0, s = 92) => `<div class="em" style="left:${l}px;top:${t}px;font-size:${s}px;transform:rotate(${r}deg)">${e}</div>`;
const head = (p, h, s) => `<div class="head"><span class="pill">${p}</span><h1>${h}</h1><div class="sub">${s}</div></div>`;
const room = (n, l, t, w, r, tag, cls = '') => `<div class="room ${cls}" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg)"><img src="${img(n)}"><span>${tag}</span></div>`;
const card = (n, name, l, t, bg) => `<div class="card" style="left:${l}px;top:${t}px;background:${bg}"><img src="${img('c-' + n)}"><span>${name}</span></div>`;
const pages = {
  '01-home': { bg: 'linear-gradient(180deg,#ffe8d6,#fff0cc 70%)', c: '#e2873a', html: head('공지사항', '열심히 하신 만큼<br><b>1/100초 단위로</b><br>보여드려요!', '월급이 오르는 속도는 보여드립니다.<br>월급이 오르는 건… 그건 저희 소관이 아니라서요 <span style="font-family:Noto Color Emoji">😊</span>') + '<div class="blob" style="left:640px;top:640px;width:560px;height:560px"></div>' + phone('home1', 60, 880, 740, -4) + ch('ham-wave', 610, 640, 470, 5) + em('💰', 66, 748, -10) },
  '02-cider': { bg: 'linear-gradient(180deg,#d9f5ec,#cdeef5 70%)', c: '#2ba89c', html: head('메신저 기능 개선', '어이없는 대화엔<br><b>사이다로 쾅!</b>', '책상 쾅! 치고 시원하게 한마디 날려 드려요.<br>실제로 보내지는 않으니 안심하세요 ^^') + phone('cider2', 214, 690, 800, 3) + ch('ham-smug', -52, 1440, 460, -7) + em('💢', 96, 740, -10) + em('🥤', 940, 600, 12, 100) },
  '03-theater': { bg: 'linear-gradient(180deg,#fff0c9,#ffe3c4 75%)', c: '#ee9a35', html: head('퇴근 복지', '퇴근하면<br><b>썰 한 편</b><br>배달해 드려요', '직장인 공감 썰이 애니메이션으로 도착해요.<br>새 썰은 계속 들어옵니다 (할부처럼요)') + phone('th5', 270, 830, 740, 4) + ch('cat-rotten', -40, 1370, 500, -6) + em('🎬', 930, 700, 10, 104) + em('🍿', 84, 1130, -12, 104) },
  '04-dragon': { dark: 1, bg: 'radial-gradient(circle at 60% 66%,#7a1c12,#1a0808 62%)', c: '#ffb03b', pill: '#c8372d', html: head('스트레스 관리', '오늘 열받은 일은<br><b>용이 없애 드려요</b>', '태우고, 긋고, 밟고, 날려 버리세요.<br>단, 월요일은 다음 주에 부활합니다 <span style="font-family:Noto Color Emoji">😊</span>') + phone('dr1', 376, 610, 630, -3) + ch('ham-quake', -30, 1400, 470, -6) + em('🔥', 954, 560, 10, 104) },
  '05-characters': { bg: 'linear-gradient(180deg,#fde6f1,#e6eefc 80%)', c: '#e2698f', pill: '#6dab72', html: head('복지 안내', '저희 회사는<br><b>동물 4종</b>이<br>대신 일해요!', '마음에 드는 직원을 골라 주세요.<br>50일 근속하면 숨은 직원도…?') + card('ham-heart', '햄스터', 66, 760, '#fff3e0') + card('rab-heart', '토끼', 556, 760, '#ffe9f0') + card('bird-heart', '오목눈이', 66, 1230, '#e8f3fd') + card('cat-heart', '고양이', 556, 1230, '#efe9fb') + ch('lop-idle', 312, 1650, 456, 0, ';filter:brightness(0) opacity(.86)') + '<div style="position:absolute;left:0;right:0;top:1766px;text-align:center;font-size:120px;color:#fff;z-index:6">?</div>' },
  '06-house': { bg: 'linear-gradient(180deg,#efe4fb,#fff0c4 85%)', c: '#8c5fc4', html: head('사내 복리후생', '출근했더니<br>원룸이 <b>궁전</b>이<br>됐어요', '출근할수록 햄스터 집이 넓… 아니 화려해져요.<br>현실 집은… 그것도 저희 소관이 아니라서요 <span style="font-family:Noto Color Emoji">😊</span>') + room('room1', 60, 772, 480, -4, '0일') + room('room5', 520, 880, 510, 3, '100일') + room('room9', 32, 1262, 1016, -1.5, '365일', 'big') + em('👑', 470, 1150, -8, 150) + em('✨', 944, 1190, 8, 104) + em('✨', 20, 1770, -8, 104) },
  '07-overtime': { bg: 'linear-gradient(180deg,#dbe2b8,#b6c48f 80%)', c: '#667a45', html: head('신규 기능 출시', '<b>야근 기능</b>이<br>있어요!<br>언제든 이용해보세요!', '영혼이 빠져나가고 방이 썩어가는 건<br>저희가 드리는 무료 서비스입니다') + '<div class="blob" style="left:640px;top:640px;width:560px;height:560px;background:#fff2"></div>' + phone('ot2', 90, 900, 740, -4) + ch('ham-doom', 600, 660, 480, 5) + em('🪰', 96, 770, -10) + em('🪰', 940, 1280, 14, 84) },
  '08-clock-landscape': { bg: 'linear-gradient(180deg,#ffdfe6,#e8dcfa 85%)', c: '#b36bd0', html: head('퇴근 시간 안내', '퇴근 시간은<br><b>이렇게 잘 보이는데</b>', '눕히면 탁상시계!<br>퇴근까지 1/100초 단위로 흘러갑니다') + phone('clock2', 28, 1010, 1024, -4) + ch('lop-wave', 70, 690, 440, -5) + em('⏰', 880, 850, 10, 120) + `<img class="ch" src="${img('c-ham-run')}" style="left:430px;top:1520px;width:470px">` + em('💨', 250, 1660, 0, 150) },
};
const extra = `
.room{position:absolute;border:12px solid #fff;border-radius:44px;overflow:visible;box-shadow:0 24px 50px #5b3a2a47;z-index:2}.room img{display:block;width:100%;border-radius:32px}
.room span{position:absolute;left:24px;top:-34px;background:#5b3a2a;color:#fff;font-size:40px;padding:9px 26px 11px;border-radius:99px}
.room.big{border-color:#ffd65a;box-shadow:0 0 0 8px #fff,0 0 90px #ffc93c,0 30px 60px #5b3a2a55;z-index:3}.room.big span{background:#e0a01c;font-size:52px;top:-44px}
.card{position:absolute;width:458px;height:440px;border-radius:52px;border:9px solid #fff;box-shadow:0 18px 40px #5b3a2a26}.card img{width:360px;position:absolute;left:40px;top:2px}
.card span{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);background:#5b3a2a;color:#fff;font-size:40px;padding:9px 30px 11px;border-radius:99px;white-space:nowrap}`;
const b = await chromium.launch();
const shot = async (name, html, w, h, file = `${outDir}/${name}.png`) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({ path: file }); await p.close(); };
const clockCard = (w) => `<div class="cc" style="width:${w}px"><div class="t">15:42<small>05<i>.57</i></small></div><p>퇴근까지 2시간 17분 54초</p><div class="m"><span>오늘 번 돈</span>₩ 99,063<i>.07</i></div></div>`;
const wide = `body{background:linear-gradient(110deg,#fff0d6,#ffe6da 45%,#def2e6);} .cc{position:absolute;background:#fffaf0;border:4px solid #3f2b22;border-radius:34px;box-shadow:12px 14px 0 #3f2b2222;text-align:center;padding:22px 26px 28px;color:#34251c}
.cc .t{font-size:92px;line-height:1.1}.cc small{font-size:38px;margin-left:22px}.cc i{font-style:normal;color:#a86422}.cc p{font-size:25px;color:#6b5242;margin:4px 0 14px}.cc .m{background:#fff1bd;border:3px solid #dcb14b;border-radius:22px;font-size:54px;padding:10px 0 12px;line-height:1.15}.cc .m span{display:block;font-size:22px;color:#7a5c2a}.cc .m i{font-size:34px}`;
const graphics = {
  'feature-graphic-1024x500': [1024, 500, `body{width:1024px;height:500px}${wide}h1{font-size:62px;line-height:1.2;margin:18px 0 0;letter-spacing:0;text-shadow:0 3px 0 #fffc}.pill{font-size:26px;padding:8px 22px 10px}`, `<div style="position:absolute;left:54px;top:64px;--c:#ee9a35"><span class="pill">직장인 출근 친구</span><h1>출근하면<br>번 돈이 <b style="color:#e2762a">실시간</b>으로</h1><div style="font-size:36px;margin-top:22px"><span style="font-family:Noto Color Emoji">🐹</span> 월급 햄스터</div><div style="font-size:23px;margin-top:10px;color:#8b5f4a">실시간 월급 · 퇴근 시계 · 직장 썰 애니메이션</div></div><div style="position:absolute;left:556px;top:112px">${clockCard(400)}</div>` + ch('ham-cheer', 812, -8, 200, 8) + ch('cat-heart', 452, 352, 158, -8)],
  'youtube-thumbnail-1280x720': [1280, 720, `body{width:1280px;height:720px}${wide}h1{font-size:88px;line-height:1.16;margin:22px 0 0;letter-spacing:0}.pill{font-size:32px;padding:10px 28px 12px}.chip{display:inline-block;border:3px solid #5b3a2a;border-radius:99px;padding:6px 20px 8px;font-size:27px;margin-right:12px;background:#fffaf0}`, `<div style="position:absolute;left:78px;top:96px;--c:#ee9a35"><span class="pill">직장인 출근 친구</span><h1>출근하면<br>번 돈이<br><b style="color:#e2762a">실시간으로</b> 쌓여요</h1><div style="font-size:44px;margin:26px 0 22px"><span style="font-family:Noto Color Emoji">🐹</span> 월급 햄스터</div><span class="chip">퇴근 카운트다운</span><span class="chip">썰 극장</span><span class="chip">드래곤 소각</span></div><div style="position:absolute;left:770px;top:168px">${clockCard(430)}</div>` + ch('ham-cheer', 1040, -22, 238, 8) + ch('cat-heart', 760, 470, 236, -8) + ch('rab-cheer', 1006, 476, 230, 5)],
};
await Promise.all([
  ...Object.entries(pages).filter(([k]) => !only || k.startsWith(only)).map(([k, v]) => shot(k, `<style>${css}${extra}body{background:${v.bg};--c:${v.c}}${v.dark ? 'h1{color:#fff;text-shadow:0 5px 0 #0006}.sub{color:#f3d5c8}.bg{opacity:.12}.phone{border-color:#0b0505;box-shadow:0 0 110px #ff4a1c88}' : ''}${v.pill ? `.pill{background:${v.pill}}` : ''}</style><div class="bg"></div>${v.html}`, 1080, 1920)),
  ...(only && only !== 'graphics' ? [] : Object.entries(graphics).map(([k, [w, h, c, html]]) => shot(k, `<style>${css}${c}</style>${html}`, w, h))),
]);
await b.close();
