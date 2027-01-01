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
@font-face{font-family:Pret;font-weight:45 920;src:url(${d(`${S}/fonts/PretendardVariable.woff2`, 'font/woff2')})}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;overflow:hidden;font-family:Jua;color:#4a2f22;position:relative;background:var(--w)}
.set{position:absolute;filter:blur(var(--b,5px)) var(--f,saturate(1));}
.wash{position:absolute;inset:0;background:linear-gradient(180deg,var(--w) 0,var(--w) 20%,color-mix(in srgb,var(--w) 78%,transparent) 36%,color-mix(in srgb,var(--w) 22%,transparent) 58%,transparent 78%)}
.head{position:absolute;left:78px;top:92px;right:40px;z-index:5}
.pill{display:inline-block;padding:15px 34px 17px;border-radius:99px;color:#fff;font-size:42px;line-height:1.1;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 82%,#fff),var(--c));border:5px solid #5b3a2a;box-shadow:0 7px 0 #5b3a2a33}
h1{font-weight:400;font-size:106px;line-height:1.13;margin-top:24px;letter-spacing:-1px;text-shadow:0 0 26px var(--w),0 5px 0 #fffc}h1 b{font-weight:400;color:var(--c)}
.sub{font-size:41px;line-height:1.38;margin-top:24px;color:#75503d;text-shadow:0 0 16px var(--w),0 0 8px var(--w)}
.emo{font-family:'Noto Color Emoji'}
.phone{position:absolute;padding:9px;border-radius:84px;background:linear-gradient(135deg,#6d5a55,#2b2220 22%,#1c1615 70%,#57463f);box-shadow:0 0 0 3px #120d0c,0 50px 90px -10px #2b150866,0 18px 34px #2b150844}
.phone .scr{position:relative;border:9px solid #0f0c0b;border-radius:76px;overflow:hidden;background:var(--s,#fff5e4)}
.phone img{display:block;width:100%}
.phone .bar{height:62px;position:relative;color:#3f2a20;font-family:Jua;font-size:30px;padding:15px 52px 0}
.phone .bar:after{content:'';position:absolute;right:52px;top:19px;width:44px;height:22px;border:4px solid #3f2a20;border-radius:7px;background:linear-gradient(90deg,#3f2a20 74%,transparent 74%) content-box;padding:2px}
.phone .cam{position:absolute;left:50%;top:17px;width:30px;height:30px;margin-left:-15px;border-radius:50%;background:#120d0c;z-index:3}
.phone.land .bar{display:none}.phone.land .cam{left:18px;top:50%;margin:-15px 0 0}
.ch{position:absolute;z-index:4;filter:drop-shadow(0 16px 16px #2b150838)}
.pr{position:absolute;z-index:4;filter:drop-shadow(0 12px 12px #2b150844)}
`;
const phone = (n, l, t, w, r, bar = '', cls = '') => `<div class="phone ${cls}" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg)"><div class="scr">${bar === null ? '' : `<div class="bar">${bar}</div>`}<i class="cam"></i><img src="${img(n)}"></div></div>`;
const ch = (n, l, t, w, r = 0, x = '') => `<img class="ch" src="${img('c-' + n)}" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg);${x}">`;
/** 앱에 칠해 둔 소품 (줄이기 전 크기) */
const prop = (n, l, t, w, r = 0) => `<img class="pr" src="${d(`${S}/hi2/paint/${n}.webp`, 'image/webp')}" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg)">`;
/** 배경: 앱에 그려 둔 장소. x는 왼쪽으로 민 거리, 폭은 4:3 */
const set = (n, x, y, w) => `<img class="set" src="${d(`${C}/set-${n}.jpg`, 'image/jpeg')}" style="left:${-x}px;top:${y}px;width:${w}px"><div class="wash"></div>`;
const head = (p, h, s) => `<div class="head"><span class="pill">${p}</span><h1>${h}</h1><div class="sub">${s}</div></div>`;
const room = (n, l, t, w, r, tag, cls = '') => `<div class="room ${cls}" style="left:${l}px;top:${t}px;width:${w}px;transform:rotate(${r}deg)"><img src="${img(n)}"><span>${tag}</span></div>`;
const tag = (name, x, y) => `<div class="tag" style="left:${x}px;top:${y}px">${name}</div>`;
const smile = '<span class="emo">😊</span>';
const pages = {
  '01-home': { w: '#ffefd9', c: '#e0782a', html: set('office', 900, 20, 2540) + head('공지사항', '열심히 하신 만큼<br><b>1/100초 단위로</b><br>보여드려요!', `월급이 오르는 속도는 보여드립니다.<br>월급이 오르는 건… 그건 저희 소관이 아니라서요 ${smile}`) + phone('home1', 70, 752, 800, -3, '14:20') + ch('ham-wave', 622, 1480, 456, 2) },
  '02-cider': { w: '#d8f3ee', c: '#14918c', html: set('office', 300, 20, 2540) + head('메신저 기능 개선', '어이없는 대화엔<br><b>사이다로 쾅!</b>', '책상 쾅! 치고 시원하게 한마디 날려 드려요.<br>실제로 보내지는 않으니 안심하세요 ^^') + phone('cider5', 300, 606, 724, 2.5, '16:40') + ch('ham-smug', -46, 1462, 470, -5) + prop('cider', 70, 1246, 160, -12) },
  '03-theater': { w: '#fff0cf', c: '#d97e17', html: set('building', 720, 40, 2500) + head('퇴근 복지', '퇴근하면<br><b>썰 한 편</b><br>배달해 드려요', '직장인 공감 썰이 애니메이션으로 도착해요.<br>새 썰은 계속 들어옵니다 (할부처럼요)') + phone('th7', 300, 770, 730, 3, '18:04') + ch('cat-rotten', -56, 1430, 500, -4) },
  '04-dragon': { dark: 1, w: '#1a0808', c: '#ffb03b', pill: '#c8372d', html: `<img class="set" style="left:-420px;top:0;width:1920px" src="${d(process.cwd() + '/public/dragon/bg.webp', 'image/webp')}"><div class="wash"></div>` + head('스트레스 관리', '오늘 열받은 일은<br><b>용이 없애 드려요</b>', `태우고, 긋고, 밟고, 날려 버리세요.<br>단, 월요일은 다음 주에 부활합니다 ${smile}`) + phone('dr1', 340, 600, 680, -2.5, null) + ch('ham-quake', -40, 1420, 490, -4) },
  '05-characters': { w: '#dff0fb', c: '#dd5b82', pill: '#5a9f63', html: set('building', 780, -40, 2640) + head('복지 안내', '저희 회사는<br><b>동물 4종</b>이<br>대신 일해요!', '마음에 드는 직원을 골라 주세요.<br>50일 근속하면 숨은 직원도…?') + ch('lop-idle', 318, 716, 440, 0, 'z-index:2;filter:brightness(0) invert(.13)') + '<div class="q">?</div>' + ch('bird-heart', 4, 866, 480) + ch('cat-heart', 578, 866, 480) + ch('ham-heart', 18, 1352, 520) + ch('rab-heart', 528, 1352, 520) + tag('오목눈이', 244, 1282) + tag('고양이', 818, 1282) + tag('햄스터', 278, 1816) + tag('토끼', 788, 1816) },
  '06-house': { w: '#f1e4fb', c: '#8450c4', html: set('halo', 760, 260, 2500) + head('사내 복리후생', '출근했더니<br>원룸이 <b>궁전</b>이<br>됐어요', `출근할수록 햄스터 집이 넓… 아니 화려해져요.<br>현실 집은… 그것도 저희 소관이 아니라서요 ${smile}`) + room('room1', 52, 772, 490, -4, '0일') + room('room5', 524, 880, 516, 3, '100일') + room('room9', 30, 1230, 1020, -1.5, '365일', 'big') + prop('crown', 440, 1108, 220, -6) },
  '07-overtime': { w: '#d3dcae', c: '#5b7238', f: 'saturate(.55) brightness(.82) sepia(.35) hue-rotate(28deg)', html: set('office', 1100, 20, 2540) + head('신규 기능 출시', '<b>야근 기능</b>이<br>있어요!<br>언제든 이용해보세요!', '영혼이 빠져나가고 방이 썩어가는 건<br>저희가 드리는 무료 서비스입니다') + phone('ot2', 70, 770, 790, -3, '19:41', 'ot') + ch('ham-doom', 628, 1420, 490, 4) },
  '08-clock-landscape': { w: '#fbe3ee', c: '#a557c6', html: set('office', 300, 20, 2540) + head('퇴근 시간 안내', '퇴근 시간은<br><b>이렇게 잘 보이는데</b>', '눕히면 탁상시계!<br>퇴근까지 1/100초 단위로 흘러갑니다') + phone('clock0', 20, 880, 1040, -3, null, 'land') + ch('lop-wave', 28, 1410, 470, -3) + ch('ham-run', 500, 1420, 500) },
};
const extra = `
.room{position:absolute;border:12px solid #fff;border-radius:54px;box-shadow:0 26px 50px #3b1f4a55;z-index:2;background:#fff}.room img{display:block;width:100%;border-radius:42px}
.room span{position:absolute;left:26px;top:-36px;background:#5b3a2a;color:#fff;font-size:42px;padding:9px 28px 11px;border-radius:99px}
.room.big{border-color:#ffd65a;box-shadow:0 0 0 8px #fff,0 0 100px #ffc93c,0 34px 60px #3b1f4a66;z-index:3}.room.big span{background:#c98712;font-size:54px;top:-46px}
.tag{position:absolute;z-index:6;transform:translateX(-50%);background:#5b3a2a;color:#fff;font-size:42px;padding:8px 30px 11px;border-radius:99px;border:5px solid #fff;white-space:nowrap}
.q{position:absolute;left:318px;width:450px;top:846px;text-align:center;font-size:130px;color:#fff;z-index:3}
.phone.ot{--s:#b9c19a}`;
/** 앱의 돈 판 모양. 15:42:05.57까지의 하루치(월급 304만 7천 원 기준)를 앱과 똑같이 계산한 숫자 */
const board = (l, t, k) => `<div class="bo" style="left:${l}px;top:${t}px;transform:scale(${k}) rotate(2deg)"><i></i><i></i><small>오늘 번 돈</small><b><s>₩</s> 103,408<em>.42</em></b><p><u>15:42</u> 퇴근까지 2시간 17분 54초</p></div>`;
const wide = `.head{position:static}.bo{position:absolute;transform-origin:0 0;z-index:3;width:640px;background:linear-gradient(#ffdfb5,#ffcf98);border:8px solid #5b3a2a;border-radius:76px;padding:20px 30px 24px;text-align:center;color:#3f2a20;box-shadow:0 12px 0 #5b3a2a40,0 30px 60px #3b1f0a55;white-space:nowrap}
.bo>i{position:absolute;top:-46px;width:96px;height:56px;border:8px solid #5b3a2a;border-bottom:0;border-radius:56px 56px 0 0;background:#eeb27c}.bo>i:nth-child(1){left:64px}.bo>i:nth-child(2){right:64px}
.bo small{display:block;font-size:38px;color:#a8561f}.bo b{display:block;font-weight:400;font-size:104px;line-height:1.12}.bo s{text-decoration:none;font-family:Pret;font-weight:600;font-size:88px}.bo em{font-style:normal;font-size:60px;color:#b5651d}.bo p{font-size:32px;color:#75503d;margin-top:4px}.bo u{text-decoration:none;font-size:42px;color:#3f2a20;margin-right:10px}
.wash{background:linear-gradient(90deg,var(--w) 0,color-mix(in srgb,var(--w) 86%,transparent) 36%,transparent 74%)}
.ic{display:flex;align-items:center;gap:.4em}.ic img{width:1.5em;border-radius:26%;box-shadow:0 4px 10px #2b150833}`;
const icon = `<img src="${d(process.cwd() + '/store/icon-512.png')}">`;
const graphics = {
  'feature-graphic-1024x500': [1024, 500, `body{width:1024px;height:500px;--w:#fff0da;--b:3px}${wide}h1{font-size:68px;line-height:1.16;margin:16px 0 0}.pill{font-size:25px;padding:8px 22px 10px;border-width:4px}`, set('office', 20, -226, 1100) + `<div style="position:absolute;left:54px;top:54px;z-index:5;--c:#e0782a"><span class="pill">직장인 출근 친구</span><h1>내 월급이<br><b>실시간</b>으로<br>쌓여요</h1><div class="ic" style="font-size:36px;margin-top:20px">${icon}월급 햄스터</div></div>` + board(486, 62, 0.77) + ch('ham-wave', 742, 244, 256, 3) + ch('cat-heart', 498, 268, 232, -3)],
  'youtube-thumbnail-1280x720': [1280, 720, `body{width:1280px;height:720px;--w:#fff0da;--b:4px}${wide}h1{font-size:102px;line-height:1.14;margin:20px 0 0}.pill{font-size:32px;padding:10px 28px 12px}.chip{display:inline-block;border:4px solid #5b3a2a;border-radius:99px;padding:6px 20px 8px;font-size:27px;margin-right:12px;background:#fffaf0}`, set('office', 20, -260, 1380) + `<div style="position:absolute;left:66px;top:66px;z-index:5;--c:#e0782a"><span class="pill">직장인 출근 친구</span><h1>내 월급이<br><b>실시간</b>으로<br>쌓여요</h1><div class="ic" style="font-size:46px;margin:24px 0 22px">${icon}월급 햄스터</div><span class="chip">퇴근 시계</span><span class="chip">썰 극장</span><span class="chip">드래곤 소각</span></div>` + board(606, 92, 0.96) + ch('ham-wave', 906, 340, 366, 3) + ch('cat-heart', 590, 382, 322, -3)],
};
const b = await chromium.launch();
const shot = async (name, html, w, h, file = `${outDir}/${name}.png`) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({ path: file }); await p.close(); };
await Promise.all([
  ...Object.entries(pages).filter(([k]) => !only || k.startsWith(only)).map(([k, v]) => shot(k, `<style>${css}${extra}body{--w:${v.w};--c:${v.c}${v.f ? `;--f:${v.f}` : ''}}${v.dark ? 'h1{color:#fff;text-shadow:0 5px 0 #0006}.sub{color:#f3d5c8}.phone{box-shadow:0 0 0 3px #120d0c,0 0 130px #ff4a1caa}' : ''}${v.pill ? `.pill{background:${v.pill}}` : ''}</style>${v.html}`, 1080, 1920)),
  ...(only && only !== 'graphics' ? [] : Object.entries(graphics).map(([k, [w, h, c, html]]) => shot(k, `<style>${css}${c}</style>${html}`, w, h))),
]);
await b.close();
