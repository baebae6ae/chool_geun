/** 비석에 글자 새기기: 파인 홈(위쪽 가장자리는 그늘, 바닥은 달아오름)을 캔버스로 그린다 */
import { fitLines } from '../../domain/dragon';

export const FONT = "'Stone Carve', 'Nanum Myeongjo', 'Noto Serif KR', serif";
/** 비석 그림 안에서 글자가 들어가는 칸 (0~1) */
export const FIELD = { x: 0.1, y: 0.2, w: 0.8, h: 0.7 };

const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });

export async function loadStoneFont(text: string) {
  try {
    await Promise.race([document.fonts.load(`800 60px 'Stone Carve'`, text), new Promise((r) => setTimeout(r, 2500))]);
  } catch {
    // 글꼴이 없으면 기기 명조로 새긴다
  }
}

/** stone: 새긴 비석, mask: 글자만 (녹일 때 쓴다), glow: 글자에서 새어 나오는 빛 */
export function engrave(img: HTMLImageElement, text: string) {
  // 글자가 또렷하게 그림보다 크게 새긴다
  const w = Math.round(img.naturalWidth * 1.4);
  const h = Math.round(img.naturalHeight * 1.4);
  const f = { x: FIELD.x * w, y: FIELD.y * h, w: FIELD.w * w, h: FIELD.h * h };
  const { lines, size } = fitLines(text, f.w, f.h);
  const write = (c: CanvasRenderingContext2D) => {
    c.font = `800 ${size}px ${FONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    lines.forEach((l, i) => {
      const y = f.y + f.h / 2 + (i - (lines.length - 1) / 2) * size * 1.16;
      c.fillText(l, f.x + f.w / 2, y, f.w);
      c.lineWidth = size * 0.022;
      c.strokeText(l, f.x + f.w / 2, y, f.w);
    });
  };
  const paint = (color: string) => {
    const cv = canvas(w, h);
    const c = cv.getContext('2d')!;
    c.fillStyle = c.strokeStyle = color;
    write(c);
    return cv;
  };
  const mask = paint('#fff');
  // 글자 자리만 뚫린 판: 그림자를 홈 안으로 드리운다
  const hole = canvas(w, h);
  const hc = hole.getContext('2d')!;
  hc.fillRect(0, 0, w, h);
  hc.globalCompositeOperation = 'destination-out';
  hc.drawImage(mask, 0, 0);

  const cut = canvas(w, h);
  const cc = cut.getContext('2d')!;
  cc.drawImage(mask, 0, 0);
  cc.globalCompositeOperation = 'source-in';
  const g = cc.createLinearGradient(0, f.y, 0, f.y + f.h);
  g.addColorStop(0, '#ff6a14');
  g.addColorStop(1, '#ffa23a');
  cc.fillStyle = g;
  cc.fillRect(0, 0, w, h);
  cc.globalCompositeOperation = 'source-atop';
  const shade = (blur: number, dx: number, dy: number, color: string, times = 1) => {
    cc.shadowColor = color;
    cc.shadowBlur = blur;
    cc.shadowOffsetX = dx;
    cc.shadowOffsetY = dy;
    for (let i = 0; i < times; i++) cc.drawImage(hole, 0, 0);
  };
  shade(size * 0.10, size * 0.012, size * 0.035, '#c22a02', 2);
  shade(size * 0.055, size * 0.018, size * 0.045, '#3a0a02', 2);
  shade(size * 0.02, size * 0.014, size * 0.03, '#090304', 2);

  const stone = canvas(w, h);
  const c = stone.getContext('2d')!;
  c.drawImage(img, 0, 0, w, h);
  // 홈 아래쪽 모서리에 걸리는 빛, 위쪽 모서리 그늘
  c.globalAlpha = 0.5;
  c.drawImage(paint('#a9a6a8'), size * 0.012, size * 0.028);
  c.globalAlpha = 0.75;
  c.drawImage(paint('#050304'), -size * 0.008, -size * 0.014);
  c.globalAlpha = 1;
  c.drawImage(cut, 0, 0);

  const glow = canvas(w, h);
  const gc = glow.getContext('2d')!;
  gc.shadowColor = '#ff5a10';
  gc.shadowBlur = size * 0.35;
  gc.globalAlpha = 0.55;
  gc.drawImage(cut, 0, 0);
  gc.drawImage(cut, 0, 0);
  // 돌 바깥으로 새지 않게
  gc.globalAlpha = 1;
  gc.shadowBlur = 0;
  gc.globalCompositeOperation = 'destination-in';
  gc.drawImage(img, 0, 0, w, h);
  return { stone, mask, glow };
}
