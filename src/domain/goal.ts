/** 갖고 싶은 것: 가격을 '몇 시간 더 일하면 되는지'로 바꿔 준다 */
import { addDays, dateKey } from './date';
import { earnedAt, hourlyWage, isWorkday, scheduleDailyMs, timeAtFraction, progressAt } from './schedule';
import type { AppState, Goal, GoalIcon, Settings } from './types';

export const GOAL_ICONS: { id: GoalIcon; label: string }[] = [
  { id: 'gift', label: '선물' },
  { id: 'earbuds', label: '이어폰' },
  { id: 'phone', label: '전자기기' },
  { id: 'shoes', label: '신발' },
  { id: 'bag', label: '가방' },
  { id: 'plane', label: '여행' },
  { id: 'game', label: '게임' },
  { id: 'food', label: '맛있는 것' },
];
export const MAX_GOAL = 1_000_000_000;

const dayMoney = (d: AppState['days'][string], now: number) =>
  (d.clockedOut ? d.earned : earnedAt(d.date, d.schedule, d.hourly, now)) + (d.overtimePay ?? 0);

/** 앱을 쓰면서 번 돈 전부 (오늘 버는 중인 돈 포함) */
export function lifetimeEarned(state: Pick<AppState, 'days'>, now: number): number {
  return Object.values(state.days).reduce((s, d) => s + dayMoney(d, now), 0);
}

/** 이번 달에 번 돈 */
export function monthEarned(state: Pick<AppState, 'days'>, now: number): number {
  const m = dateKey(now).slice(0, 7);
  return Object.values(state.days).reduce((s, d) => (d.date.startsWith(m) ? s + dayMoney(d, now) : s), 0);
}

/** 새로 정한다. 오늘 번 돈부터 쳐 준다 (0%에서 시작하면 섭섭하니까) */
export function setGoal(state: AppState, input: { name: string; price: number; icon: GoalIcon }, now: number): AppState {
  const name = input.name.trim().slice(0, 20);
  const price = Math.min(MAX_GOAL, Math.floor(input.price));
  if (!name || !(price > 0)) return state;
  if (state.goal) return { ...state, goal: { ...state.goal, name, price, icon: input.icon } };
  const today = state.days[dateKey(now)];
  const base = lifetimeEarned(state, now) - (today ? dayMoney(today, now) : 0);
  return { ...state, goal: { name, price, icon: input.icon, at: now, base } };
}

export function clearGoal(state: AppState): AppState {
  const { goal: _goal, ...rest } = state;
  return rest;
}

/** 샀다! 목록에 남기고 비운다 */
export function buyGoal(state: AppState, now: number): AppState {
  if (!state.goal) return state;
  const { name, price, icon } = state.goal;
  return { ...clearGoal(state), goalsDone: [...(state.goalsDone ?? []), { name, price, icon, at: now }].slice(-50) };
}

export interface GoalProgress {
  saved: number;
  left: number;
  /** 0~1 */
  k: number;
  /** 더 일해야 하는 시간 (ms) */
  workMs: number;
  /** 다 버는 시각 (너무 멀면 null) */
  eta: number | null;
}

export function goalProgress(state: Pick<AppState, 'days'>, goal: Goal, settings: Settings, now: number): GoalProgress {
  const saved = Math.max(0, lifetimeEarned(state, now) - goal.base);
  const left = Math.max(0, goal.price - saved);
  const hourly = hourlyWage(settings);
  return {
    saved: Math.min(saved, goal.price),
    left,
    k: Math.min(1, saved / goal.price),
    workMs: hourly > 0 ? (left / hourly) * 3_600_000 : 0,
    eta: left > 0 ? earnBy(state, settings, now, left) : now,
  };
}

/** 지금부터 won원을 더 버는 시각. 쉬는 날·점심시간은 건너뛴다 (3년 안에 못 벌면 null) */
export function earnBy(state: Pick<AppState, 'days'>, settings: Settings, now: number, won: number): number | null {
  const wage = hourlyWage(settings);
  if (!(wage > 0) || scheduleDailyMs(settings) <= 0) return null;
  let left = won;
  let key = dateKey(now);
  for (let i = 0; i < 1100; i++, key = addDays(key, 1)) {
    const day = state.days[key];
    if (day?.clockedOut || (!day && !isWorkday(key, settings))) continue;
    const sched = day?.schedule ?? settings;
    const hourly = day?.hourly ?? wage;
    const total = earnedAt(key, sched, hourly, Infinity);
    const done = i === 0 ? progressAt(key, sched, now) * total : 0;
    if (total - done >= left && total > 0) return timeAtFraction(key, sched, (done + left) / total);
    left -= total - done;
  }
  return null;
}

/** 근무 시간을 '2일 1시간 30분'으로 (하루 = 하루 근무 시간) */
export function workSpan(ms: number, settings: Settings): string {
  const day = Math.max(1, Math.round(scheduleDailyMs(settings) / 60_000));
  const min = Math.max(1, Math.ceil(ms / 60_000 - 1e-6));
  const d = Math.floor(min / day);
  const h = Math.floor((min % day) / 60);
  const m = (min % day) % 60;
  if (d >= 10) return `${d}일`;
  return [d && `${d}일`, h && `${h}시간`, m && !(d && h) && `${m}분`].filter(Boolean).join(' ');
}

const WD = ['일', '월', '화', '수', '목', '금', '토'];
/** '오늘 15:48' · '목요일 15:48' · '4월 2일 목요일' */
export function etaText(eta: number, now: number): string {
  const d = new Date(eta);
  const days = Math.round((new Date(dateKey(eta) + 'T12:00:00').getTime() - new Date(dateKey(now) + 'T12:00:00').getTime()) / 86_400_000);
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  if (days <= 0) return `오늘 ${hm}`;
  if (days === 1) return `내일 ${hm}`;
  if (days < 7) return `${WD[d.getDay()]}요일 ${hm}`;
  const year = d.getFullYear() === new Date(now).getFullYear() ? '' : `${d.getFullYear()}년 `;
  return `${year}${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일`;
}
