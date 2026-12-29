/** 기획서 11~13. 일일 / 주간 / 월간 기록 집계 */
import { addDays, mondayOf } from './date';
import { daysUntilPayday } from './engine';
import { isBankDay, monthlyPay } from './schedule';
import { itemAt } from './workItems';
import type { DailyWork, Settings } from './types';

export function itemOf(day: Pick<DailyWork, 'season' | 'workItemIndex'>) {
  return itemAt(day.season, day.workItemIndex);
}

export interface WeekSlot {
  date: string;
  day: DailyWork | undefined;
}

/** 월~금 (주말 근무 시 월~일) 슬롯 */
export function weekSlots(key: string, days: Record<string, DailyWork>, includeWeekend: boolean): WeekSlot[] {
  const mon = mondayOf(key);
  const n = includeWeekend ? 7 : 5;
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(mon, i);
    return { date, day: days[date] };
  });
}

/** 월~금 5일 모두 완성하면 주간 결과물 완성 */
export function isWeekComplete(slots: WeekSlot[]): boolean {
  return slots.filter((s) => s.day?.completed).length >= 5;
}

/** 파트 하나에 들어가는 작업물 수 */
export const PART_SIZE = 5;

/**
 * 시즌을 작업물 5개씩 파트로 나눈다 (Day 1~5, 6~10, …).
 * 달력 주가 아니라 만든 순서대로 채워져서, 공휴일·연차·휴가로 쉰 날은 그냥 건너뛰고 다음 출근 때 이어서 채운다.
 * 작업물을 하나라도 만든 파트까지만 돌려준다.
 */
export function seasonParts(days: Record<string, DailyWork>, season: number): (DailyWork | undefined)[][] {
  const byIndex = new Map<number, DailyWork>();
  for (const d of Object.values(days)) if (d.completed && d.season === season && !byIndex.has(d.workItemIndex)) byIndex.set(d.workItemIndex, d);
  if (!byIndex.size) return [];
  const last = Math.max(...byIndex.keys());
  return Array.from({ length: Math.floor(last / PART_SIZE) + 1 }, (_, p) =>
    Array.from({ length: PART_SIZE }, (_, i) => byIndex.get(p * PART_SIZE + i)),
  );
}

export interface MonthSummary {
  workDays: number;
  workedMs: number;
  completed: number;
  gacha: number;
  earned: number;
  days: DailyWork[];
}

export function monthSummary(year: number, month: number, days: Record<string, DailyWork>): MonthSummary {
  const prefix = `${year}-${String(month).padStart(2, '0')}-`;
  const list = Object.values(days)
    .filter((d) => d.date.startsWith(prefix) && d.clockedOut)
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    workDays: list.length,
    workedMs: list.reduce((s, d) => s + d.workedMs, 0),
    completed: list.filter((d) => d.completed).length,
    gacha: list.reduce((s, d) => s + d.gacha.filter((g) => g.obtained).length, 0),
    earned: list.reduce((s, d) => s + d.earned, 0),
    days: list,
  };
}

/** 시즌별로 완성된 작업물 인덱스 */
export function completedInSeason(days: Record<string, DailyWork>, season: number): Set<number> {
  const set = new Set<number>();
  for (const d of Object.values(days)) if (d.completed && d.season === season) set.add(d.workItemIndex);
  return set;
}

export function formatWon(n: number, decimals = 0): string {
  return '₩ ' + n.toLocaleString('ko-KR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/** 월급날: 지난 월급날 다음 날부터 오늘까지 번 돈 (오늘은 지금까지 번 만큼) */
/**
 * 월급날 정산: 월급은 앱을 켠 날과 상관없이 정해진 만큼 들어온다.
 * 그래서 들어올 돈 = 설정한 월급 + 지난 월급날 이후 기록한 야근 수당. 출근 일수는 앱으로 기록한 날만 센다.
 */
export function paydaySummary(
  days: Record<string, DailyWork>,
  key: string,
  settings: Settings,
): { salary: number; overtime: number; total: number; workDays: number; since: string } {
  let prev = addDays(key, -1);
  for (let i = 0; i < 40 && daysUntilPayday(prev, settings.payday) !== 0; i++) prev = addDays(prev, -1);
  const since = addDays(prev, 1);
  let overtime = 0;
  let workDays = 0;
  for (const d of Object.values(days)) {
    if (d.date < since || d.date > key) continue;
    if (d.date === key || d.clockedOut) workDays++;
    overtime += d.overtimePay ?? 0;
  }
  const salary = monthlyPay(settings);
  return { salary, overtime, total: salary + overtime, workDays, since };
}

export interface CareerStats {
  completedDays: number;
  earned: number;
  workedHours: number;
  /** 연속 출근(쉬는 날은 끊지 않는다) */
  streak: number;
}

export function careerStats(days: Record<string, DailyWork>, overrides: Record<string, 'off' | 'on'> = {}): CareerStats {
  const done = Object.values(days)
    .filter((d) => d.completed)
    .map((d) => d.date)
    .sort();
  let earned = 0;
  let worked = 0;
  for (const d of Object.values(days)) {
    earned += d.earned || 0;
    worked += d.workedMs || 0;
  }
  let streak = 0;
  for (let i = done.length - 1; i >= 0; i--) {
    if (i < done.length - 1) {
      // 두 출근일 사이의 날이 전부 쉬는 날이어야 이어진 것으로 본다
      let k = addDays(done[i], 1);
      let ok = true;
      while (k < done[i + 1]) {
        if (isBankDay(k) && overrides[k] !== 'off') ok = false;
        k = addDays(k, 1);
      }
      if (!ok) break;
    }
    streak++;
  }
  return { completedDays: done.length, earned, workedHours: worked / 3_600_000, streak };
}

/** 번 돈을 다른 것으로 세어 보기 (가격은 milestones와 같다) */
const EXCHANGE = [
  { won: 23_000, emoji: '🍗', name: '치킨', unit: '마리' },
  { won: 10_000, emoji: '🍲', name: '국밥', unit: '그릇' },
  { won: 4_500, emoji: '☕', name: '아메리카노', unit: '잔' },
  { won: 1_800, emoji: '🍙', name: '삼각김밥', unit: '개' },
  { won: 15_000, emoji: '🎬', name: '영화', unit: '편' },
];
export function exchange(won: number, turn: number): { emoji: string; text: string } | null {
  const can = EXCHANGE.filter((x) => won >= x.won);
  if (!can.length) return null;
  const x = can[turn % can.length];
  return { emoji: x.emoji, text: `${x.name} ${Math.floor(won / x.won).toLocaleString('ko-KR')}${x.unit}` };
}

/** 최고 기록: 야근으로 제일 늦게 퇴근한 날, 이벤트를 제일 많이 당한 날(2개부터) */
export function bestOf(days: Record<string, DailyWork>) {
  let late: { date: string; leftAt: string; ms: number } | null = null;
  let unlucky: { date: string; n: number } | null = null;
  for (const d of Object.values(days)) {
    if (d.leftAt && d.overtimeMs && d.overtimeMs > (late?.ms ?? 0)) late = { date: d.date, leftAt: d.leftAt, ms: d.overtimeMs };
    const n = d.gacha.filter((g) => g.obtained).length;
    if (n >= 2 && n > (unlucky?.n ?? 0)) unlucky = { date: d.date, n };
  }
  return { late, unlucky };
}
