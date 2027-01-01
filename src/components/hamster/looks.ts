/**
 * 캐릭터 생김새: 다섯 종 공통의 몸 틀과 종마다 다른 색·귀·꼬리.
 * 털은 미리 구워 둔 이미지(public/fur)로 그리고, 여기에는 그 이미지를 놓을 틀과 선·손발 색만 있다.
 * 털 그림을 고치려면 src/dev/furSpecs.ts를 바꾸고 `npm run fur`로 다시 굽는다.
 */
import { decodeAll, openPack, packed, within } from '../../pack';
import { COLORS } from '../../domain/customization';
import type { HamsterColor, Species } from '../../domain/types';
import { hex, mix, rgb } from './color';

export type Box = [x: number, y: number, w: number, h: number];
export type PartId = 'body' | 'side' | 'loaf' | 'arm' | 'tail' | 'ear' | 'puff';

/** 정면 (0 0 120 120, 바닥 y≈107) / 옆 (0 0 140 100, 바닥 y≈92) / 엎드려 자는 몸 (0 0 140 100) */
export const MOCHI = 'M60 25 C85 25 100 41 102 67 C104 93 91 107 60 107 C29 107 16 93 18 67 C20 41 35 25 60 25Z';
export const MOCHI_S = 'M52 92 C32 92 23 82 23 63 C24 40 41 26 65 26 C92 26 112 41 114 63 C115 82 106 92 86 92Z';
export const LOAF = 'M70 45 C98 45 118 57 121 74 C123 87 112 92 70 92 C28 92 17 87 19 74 C22 57 42 45 70 45Z';

/** 모든 종 공통 얼굴 틀: 정면 코 높이, 눈 간격·높이, 눈 크기, 옆얼굴 높이 */
export const FY = 73;
export const EYE_DX = 19;
export const EYE_DY = -5.5;
export const EYE: [number, number] = [4.6, 5.2];
export const SFY = 62;
export const LINE = 0.95;
/** 팔 크기 (짧고 통통하게) */
export const ARM = 0.68;

export type EarKind = 'round' | 'long' | 'tri' | 'lop';
export const earOf = (sp: Species): EarKind | null => (sp === 'hamster' ? 'round' : sp === 'rabbit' ? 'long' : sp === 'cat' ? 'tri' : sp === 'lop' ? 'lop' : null);
export const EAR_BOX: Record<EarKind, Box> = { round: [-18, -18, 36, 36], long: [-16, -31, 32, 54], tri: [-19, -23, 38, 42], lop: [-17, -27, 36, 56] };
export const EAR_PATH: Record<EarKind, string> = {
  round: 'M0 -12 C8 -12 12.5 -6 12.5 1 C12.5 8 7 12 0 12 C-7 12 -12.5 8 -12.5 1 C-12.5 -6 -8 -12 0 -12Z',
  long: 'M0 -24 C6.5 -24 9.5 -15 9.5 -3 C9.5 8 7 16 0 16 C-7 16 -9.5 8 -9.5 -3 C-9.5 -15 -6.5 -24 0 -24Z',
  tri: 'M1 -16 C4 -16.5 6 -13 9 -6 C12 1 13 7 12 11 C6 14 -8 14 -13 10 C-13 4 -9 -5 -4 -13 C-2.4 -15.4 -1 -16 1 -16Z',
  lop: 'M-2 -20 C5 -21 9 -14 10 -2 C11 10 8 21 1 21 C-6 21 -10 11 -9 -1 C-8.4 -11 -7 -19 -2 -20Z',
};
const TAIL_BOX: Record<Species, Box> = { hamster: [-14, -14, 28, 28], rabbit: [-14, -14, 28, 28], lop: [-14, -14, 28, 28], bird: [-14, -8, 28, 56], cat: [-18, -26, 38, 52] };

export function boxOf(sp: Species, part: PartId): Box | null {
  switch (part) {
    case 'body':
      return [0, 12, 120, 106];
    case 'side':
      return [0, 14, 140, 88];
    case 'loaf':
      return [4, 32, 132, 68];
    case 'arm':
      return sp === 'bird' ? [-17, -12, 34, 54] : [-14, -10, 28, 42];
    case 'tail':
      return sp === 'hamster' ? null : TAIL_BOX[sp];
    case 'ear': {
      const e = earOf(sp);
      return e && EAR_BOX[e];
    }
    case 'puff':
      return sp === 'bird' ? null : [-20, -20, 40, 40];
  }
}
export const PARTS: PartId[] = ['body', 'side', 'loaf', 'arm', 'tail', 'ear', 'puff'];

export interface Look {
  sp: Species;
  color: HamsterColor;
  /** 몸 / 정수리·등 / 배·주둥이 / 그늘 / 외곽선 */
  gold: string;
  deep: string;
  cream: string;
  shade: string;
  paleShade?: string;
  ink: string;
  /** 귀(포인트) 색과 귀 안쪽 */
  ear: string;
  earIn: string;
  paw: string;
  foot: string;
}

type Base = Omit<Look, 'sp' | 'color'>;
/** 타고난 색: 종마다 제일 잘 어울리는 색 */
const NATURAL: Record<Species, Base> = {
  hamster: { gold: '#fdcd99', deep: '#f8ba80', cream: '#fff7ec', shade: '#dd9862', ink: '#8f5f49', ear: '#d29a70', earIn: '#ffc4bf', paw: '#ffc3bf', foot: '#ffc3bf' },
  rabbit: { gold: '#fff1de', deep: '#fce4c9', cream: '#fffdf9', shade: '#dfb48c', paleShade: '#efc6a0', ink: '#a07860', ear: '#fbe2c6', earIn: '#ffc4c0', paw: '#fff7ec', foot: '#fff3e4' },
  bird: { gold: '#ffffff', deep: '#fbf8f5', cream: '#ffffff', shade: '#c4b6b0', paleShade: '#dcd0cc', ink: '#8a766c', ear: '#7a6256', earIn: '#ffffff', paw: '#f6b45e', foot: '#f6b45e' },
  cat: { gold: '#fff2e0', deep: '#fce8d0', cream: '#fffaf3', shade: '#d3a882', paleShade: '#ecc6a2', ink: '#80594a', ear: '#96694f', earIn: '#f3b3ab', paw: '#a47860', foot: '#a47860' },
  lop: { gold: '#f3d0ae', deep: '#e8b993', cream: '#fff6ea', shade: '#c18c64', ink: '#8a5c48', ear: '#c4906c', earIn: '#ffc4bf', paw: '#fbe6cf', foot: '#f8dcbf' },
};

/** 꾸미기에서 고른 털 색을 종의 무늬 자리에 맞춰 입힌다 (무늬 위치는 그대로, 색만 바뀐다) */
function tint(sp: Species, id: HamsterColor): Base {
  const v = NATURAL[sp];
  const p = COLORS.find((x) => x.id === id);
  if (id === 'natural' || !p) return v;
  const c = { body: rgb(p.body), shade: rgb(p.shade), cream: rgb(p.cream), ear: rgb(p.ear), line: rgb(p.line) };
  const body = sp === 'cat' ? mix(c.cream, c.body, 0.16) : c.body;
  // 진한 무늬(샴 포인트·오목눈이 날개·늘어진 귀): 털 색과 같은 계열의 짙은 색
  const point = sp === 'cat' ? mix(c.line, c.ear, 0.45) : sp === 'bird' ? mix(c.ear, c.line, 0.45) : sp === 'rabbit' ? mix(body, c.shade, 0.25) : c.ear;
  const paw = sp === 'cat' ? hex(mix(point, [255, 235, 220], 0.12)) : sp === 'rabbit' || sp === 'lop' ? hex(mix(body, c.cream, 0.7)) : v.paw;
  return {
    gold: hex(body),
    deep: hex(mix(body, c.shade, 0.32)),
    cream: hex(c.cream),
    shade: hex(mix(c.shade, c.line, 0.3)),
    paleShade: hex(mix(c.shade, c.cream, 0.12)),
    ink: hex(mix(c.line, [116, 80, 66], 0.5)),
    ear: hex(point),
    earIn: v.earIn === '#ffffff' ? '#ffffff' : v.earIn,
    paw,
    foot: paw,
  };
}

const looks = new Map<string, Look>();
export function lookOf(sp: Species, color: HamsterColor): Look {
  const id = `${sp}-${color}`;
  let l = looks.get(id);
  if (!l) looks.set(id, (l = { sp, color, ...tint(sp, color) }));
  return l;
}

/** 털 이미지 주소. 다시 구우면 FUR_VERSION을 올린다 (예전 그림이 저장돼 있어도 새로 받게) */
export const FUR_VERSION = 2;
export const partUrl = (l: Look, part: PartId) => packed(`fur/${l.sp}-${l.color}-${part}`, `${import.meta.env.BASE_URL}fur/${FUR_VERSION}/${l.sp}-${l.color}-${part}.webp`);

const warmed = new Map<Look, Promise<void>>();
const ready = new Set<Look>();
const waiting = new Set<() => void>();
export const isReady = (l: Look) => ready.has(l);
export const onReady = (f: () => void) => {
  waiting.add(f);
  return () => void waiting.delete(f);
};
/** 이 캐릭터의 모든 부위를 미리 풀어 둔다. 다 되기 전에는 그리지 않아서 눈만 먼저 떠다니지 않는다 */
export function warmLook(l: Look): Promise<void> {
  let p = warmed.get(l);
  if (!p) {
    const load = async () => {
      await openPack(`${l.sp}-${l.color}`);
      await decodeAll(PARTS.filter((x) => boxOf(l.sp, x)).map((x) => partUrl(l, x)), true);
    };
    p = within(load().catch(() => {}), 6000).then(() => {
      ready.add(l);
      waiting.forEach((f) => f());
    });
    warmed.set(l, p);
  }
  return p;
}

const inlined = new Map<string, Promise<string>>();
/** 그림 파일로 내보낼 때: SVG 속 그림(털·옷·얼굴)을 글자로 바꿔 넣는다 (SVG를 그림으로 만들면 바깥 파일을 못 읽는다) */
export async function inlineFur(svg: string): Promise<string> {
  const urls = [...new Set([...svg.matchAll(/href="(blob:[^"]+|[^"]+\.webp)"/g)].map((m) => m[1]))];
  const data = await Promise.all(
    urls.map((u) => {
      let p = inlined.get(u);
      if (!p) {
        p = fetch(u)
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('털 이미지를 불러오지 못했어요'))))
          .then(
            (b) =>
              new Promise<string>((ok, no) => {
                const f = new FileReader();
                f.onload = () => ok(f.result as string);
                f.onerror = () => no(new Error('털 이미지를 읽지 못했어요'));
                f.readAsDataURL(b);
              }),
          );
        p.catch(() => inlined.delete(u));
        inlined.set(u, p);
      }
      return p;
    }),
  );
  return urls.reduce((s, u, i) => s.replaceAll(`href="${u}"`, `href="${data[i]}"`), svg);
}
