/**
 * 드래곤 소각: 오늘 열받은 일을 적으면 거대한 비석에 새겨져 떨어지고, 흑룡이 세상 진지하게 없애 준다.
 * 재료는 앱이 아니라 내 하루가 댄다. 없앤 것은 전부 기억해서, 같은 걸 또 적으면 "n번째 부활"로 돌아온다.
 * 적은 내용은 이 기기(state.burned)에만 남고 어디로도 보내지 않는다.
 */
import { dateKey, weekday } from './date';
import { daysUntilPayday } from './engine';
import { EVENT_BY_ID } from './gacha';
import { liveOvertime } from './overtime';
import { isWorkday } from './schedule';
import type { AppState } from './types';

/** 없애는 방식: 화염(꾹), 발톱(긋기), 짓밟기(두드리기), 꼬리(옆으로 밀기) */
export const WAYS = ['fire', 'claw', 'stomp', 'tail'] as const;
export type Way = (typeof WAYS)[number];

export interface Burned {
  text: string;
  count: number;
  first: number;
  last: number;
  way: Way;
}

/** 비석에 새길 수 있는 글자 수 */
export const WISH_MAX = 18;
/** 기억하는 개수 (넘으면 오래 안 나온 것부터 잊는다) */
export const BURNED_MAX = 200;

/** 줄바꿈·중복 공백을 정리하고 길이를 맞춘다 */
export function cleanWish(raw: string): string {
  return [...raw.replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, WISH_MAX).join('').trim();
}

/** 띄어쓰기·대소문자·문장부호는 달라도 같은 저주로 본다 */
export const wishKey = (text: string) => cleanWish(text).toLowerCase().replace(/[\s!?.~…,]/g, '') || cleanWish(text);

export const burnedCount = (state: Pick<AppState, 'burned'>, text: string) => state.burned?.[wishKey(text)]?.count ?? 0;

/** 최근에 없앤 순서 */
export const burnedList = (state: Pick<AppState, 'burned'>): (Burned & { key: string })[] =>
  Object.entries(state.burned ?? {}).map(([key, b]) => ({ key, ...b })).sort((a, b) => b.last - a.last);

export function burn(state: AppState, raw: string, way: Way, now: number): AppState {
  const text = cleanWish(raw);
  if (!text) return state;
  const key = wishKey(text);
  const prev = state.burned?.[key];
  const all = { ...state.burned, [key]: { text, count: (prev?.count ?? 0) + 1, first: prev?.first ?? now, last: now, way } };
  const keep = Object.entries(all).sort((a, b) => b[1].last - a[1].last).slice(0, BURNED_MAX);
  return { ...state, burned: Object.fromEntries(keep) };
}

export function forget(state: AppState, key: string): AppState {
  const { [key]: _, ...rest } = state.burned ?? {};
  return { ...state, burned: rest };
}

/** 바로 전과 다른 방식을 고른다 */
export function pickWay(state: Pick<AppState, 'burned'>, rnd: () => number = Math.random): Way {
  const last = burnedList(state)[0]?.way;
  const pool = WAYS.filter((w) => w !== last);
  return pool[Math.floor(rnd() * pool.length)];
}

/** 이벤트 중에서 열받는 것만 (칭찬이나 간식을 태우면 안 된다) */
const ANNOYING: Record<string, string> = {
  c03: '프린터 종이 걸림', c07: '메신저 알림', c08: '의자 삐걱', c09: '마우스 배터리', c11: '회의록 당번', c12: '사원증 두고 옴',
  c14: '업데이트 알림', c15: '최종_최종.pptx', c16: '사무실 에어컨', c18: '잘못 걸린 전화', c19: '옆자리 재채기', c20: '영수증 정리',
  u02: '갑자기 생긴 회의', u03: '이것도 부탁해요~', u07: '와이파이 끊김', u10: '버그',
  'w-charger': '충전기 실종', 'w-meta-meeting': '회의를 위한 회의', 'w-pen-dry': '볼펜 잉크 끝',
};

const WEEKDAY_WISH = ['일요일 저녁', '월요일', '화요일', '수요일', '목요일', '금요일 오후 회의', '토요일 업무 연락'];

/** 한 번만 눌러도 되게 띄우는 추천. 전부 앱이 아는 진짜 내 기록에서 나온다 */
export function suggestWishes(state: AppState, now: number): string[] {
  const key = dateKey(now);
  const day = state.days[key];
  const out: string[] = [];
  const add = (t: string | undefined) => t && !out.some((o) => wishKey(o) === wishKey(t)) && out.push(cleanWish(t));
  const got = [...(day?.gacha ?? [])].filter((g) => g.obtained && EVENT_BY_ID[g.eventId]).reverse();
  got.forEach((g) => add(ANNOYING[g.eventId]));
  const ot = liveOvertime(state, key, now)?.ms ?? day?.overtimeMs ?? 0;
  if (ot >= 600_000) add(ot >= 3_600_000 ? `야근 ${Math.floor(ot / 3_600_000)}시간` : `야근 ${Math.floor(ot / 60_000)}분`);
  add(WEEKDAY_WISH[weekday(key)]);
  if (state.settings) {
    const left = state.settings.payday ? daysUntilPayday(key, state.settings.payday) : 0;
    if (left > 0) add(`월급날까지 ${left}일`);
    if (!isWorkday(key, state.settings)) add('내일 출근');
  }
  // 자주 되살아나는 것
  const [worst] = burnedList(state).filter((b) => b.count >= 2).sort((a, b) => b.count - a.count);
  add(worst?.text);
  return out.slice(0, 5);
}

/** 글자 폭: 한글 1, 영문·숫자 0.55, 공백 0.3 */
const width = (s: string) => [...s].reduce((n, c) => n + (c === ' ' ? 0.3 : /[ -~]/.test(c) ? 0.55 : 1), 0);

/** 비석 칸(가로 w, 세로 h)에 글자가 가장 크게 들어가는 줄바꿈과 글자 크기 */
export function fitLines(text: string, w: number, h: number, maxLines = 3): { lines: string[]; size: number } {
  const units = cleanWish(text).split(' ').flatMap((word) => {
    const c = [...word];
    const parts: { t: string; glue: boolean }[] = [];
    const step = c.length > 8 ? Math.ceil(c.length / Math.ceil(c.length / 5)) : c.length;
    for (let i = 0; i < c.length; i += step) parts.push({ t: c.slice(i, i + step).join(''), glue: i > 0 });
    return parts;
  });
  let best = { lines: [text], size: 0 };
  const walk = (i: number, lines: string[]) => {
    if (i === units.length) {
      const size = Math.min(w / Math.max(...lines.map(width)), h / (lines.length * 1.16), h * 0.52);
      if (size > best.size + 0.01) best = { lines, size };
      return;
    }
    const u = units[i];
    if (lines.length) walk(i + 1, [...lines.slice(0, -1), lines[lines.length - 1] + (u.glue ? '' : ' ') + u.t]);
    if (lines.length < maxLines) walk(i + 1, [...lines, u.t]);
  };
  walk(0, []);
  return best;
}
