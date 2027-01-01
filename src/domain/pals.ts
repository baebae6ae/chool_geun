/**
 * 작은 친구들: 회사에 사는 것들. 이름·대사는 pals.json, 그림은 public/fur/pal/<id>.webp (눈 감은 그림은 -z).
 * 사이트에 올린 pals.json에 새 친구가 있으면 앱 업데이트 없이 받아서 목록에 붙인다 (그림도 사이트에서 가져온다).
 * 새 친구 넣기: palArt.tsx에 그림 → `npm run finds pal/<id>` → pals.json 맨 아래에 한 줄.
 */
import { packed } from '../pack';
import bundled from '../content/pals.json';

export type PalMove = 'hop' | 'slow' | 'dash' | 'shake';
export interface Pal {
  id: string;
  name: string;
  move: PalMove;
  lines: string[];
}

const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
export function validPal(x: unknown): x is Pal {
  const p = x as Pal;
  return !!p && typeof p.id === 'string' && /^[a-z][a-z0-9-]{1,15}$/.test(p.id) && str(p.name, 12) && ['hop', 'slow', 'dash', 'shake'].includes(p.move) && Array.isArray(p.lines) && p.lines.length > 0 && p.lines.every((l) => str(l, 40));
}

export const PALS: Pal[] = [];
export const PAL_BY_ID: Record<string, Pal> = {};
const inApp = new Set<string>();

/** 모르던 친구만 붙인다 (이미 있으면 이름·대사만 최신으로) */
export function applyPals(list: unknown[]): number {
  let added = 0;
  for (const x of list) {
    if (!validPal(x)) continue;
    const p: Pal = { id: x.id, name: x.name, move: x.move, lines: x.lines };
    if (PAL_BY_ID[p.id]) {
      Object.assign(PAL_BY_ID[p.id], p);
      continue;
    }
    PALS.push(p);
    PAL_BY_ID[p.id] = p;
    added++;
  }
  return added;
}

const SITE = 'https://baebae6ae.github.io/chool_geun/';
const CACHE_KEY = 'hamster-pals:v1';
applyPals(bundled.pals);
for (const p of PALS) inApp.add(p.id);
try {
  if (typeof localStorage !== 'undefined') applyPals(JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null')?.pals ?? []);
} catch {
  // 무시
}

/** 그림 주소: 앱에 든 친구는 앱에서, 나중에 온 친구는 사이트에서 */
export const palUrl = (id: string, blink = false) => {
  const file = `${id}${blink ? '-z' : ''}`;
  return inApp.has(id) ? packed(`pal/${file}`, `${import.meta.env.BASE_URL}fur/pal/${file}.webp`) : `${SITE}fur/pal/${file}.webp`;
};

export async function refreshPals(fetcher: typeof fetch = fetch): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetcher(`${SITE}pals.json?h=${Math.floor(Date.now() / 3_600_000)}`, { cache: 'no-cache', signal: ctrl.signal });
    clearTimeout(timer);
    if (!r.ok) return false;
    const list = ((await r.json())?.pals ?? []).filter(validPal);
    if (!list.length) return false;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ pals: list }));
    } catch {
      // 저장 못 해도 이번 실행 동안은 쓴다
    }
    return applyPals(list) > 0;
  } catch {
    return false;
  }
}
