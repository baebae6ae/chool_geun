import { describe, expect, it } from 'vitest';
import { buyGoal, earnBy, etaText, goalProgress, lifetimeEarned, setGoal, workSpan } from './goal';
import { noteSlot, noteUnit, pileHeight, pileOf } from './pile';
import type { AppState, DailyWork, Settings } from './types';

const sched = { workStart: '09:00', workEnd: '18:00', lunchStart: '12:00', lunchEnd: '13:00' };
// 월급 168만 ÷ (8시간 × 21일) = 시급 1만 원, 하루 8만 원
const settings = { ...sched, salary: 1_680_000, payday: 25, monthWorkDays: 21, weekendWork: false, holidaysOff: true, hamsterName: '햄', notifications: false } as Settings;
const day = (date: string, done: boolean): DailyWork =>
  ({ date, season: 1, workItemIndex: 0, schedule: sched, hourly: 10_000, openedAt: 0, endTime: null, progress: done ? 1 : 0, completed: done, clockedOut: done, early: false, earned: done ? 80_000 : 0, workedMs: 0, gacha: [], comment: '', celebrated: done }) as DailyWork;
const at = (s: string) => new Date(s).getTime();
const base = (days: DailyWork[]) => ({ version: 1, settings, days: Object.fromEntries(days.map((d) => [d.date, d])) }) as unknown as AppState;

describe('갖고 싶은 것', () => {
  const st = base([day('2027-03-15', true), day('2027-03-16', false)]); // 화요일 근무 중
  const now = at('2027-03-16T11:00:00');
  it('오늘 번 돈부터 쳐 준다', () => {
    const s = setGoal(st, { name: ' 이어폰 ', price: 120_000, icon: 'earbuds' }, now);
    expect(s.goal).toMatchObject({ name: '이어폰', base: 80_000 });
    const p = goalProgress(s, s.goal!, settings, now);
    expect(p.saved).toBeCloseTo(20_000);
    expect(p.left).toBeCloseTo(100_000);
    expect(p.workMs).toBeCloseTo(10 * 3_600_000);
    // 오늘 6시간(6만) + 내일 4시간(점심 건너뛰고 14시)
    expect(p.eta).toBe(at('2027-03-17T14:00:00'));
  });
  it('주말·퇴근한 날은 건너뛴다', () => {
    const fri = base([day('2027-03-19', true)]);
    expect(earnBy(fri, settings, at('2027-03-19T19:00:00'), 10_000)).toBe(at('2027-03-22T10:00:00'));
  });
  it('빈 이름·0원은 받지 않고, 고쳐도 모은 돈은 그대로', () => {
    expect(setGoal(st, { name: ' ', price: 1, icon: 'gift' }, now).goal).toBeUndefined();
    expect(setGoal(st, { name: 'a', price: 0, icon: 'gift' }, now).goal).toBeUndefined();
    const s = setGoal(st, { name: 'a', price: 5, icon: 'gift' }, now);
    expect(setGoal(s, { name: 'b', price: 9, icon: 'gift' }, now + 9e6).goal).toMatchObject({ name: 'b', base: 80_000, at: now });
  });
  it('샀으면 목록에 남기고 비운다', () => {
    const s = buyGoal(setGoal(st, { name: '치킨', price: 100, icon: 'food' }, now), now);
    expect(s.goal).toBeUndefined();
    expect(s.goalsDone).toEqual([{ name: '치킨', price: 100, icon: 'food', at: now }]);
  });
  it('야근수당도 번 돈이다', () => {
    expect(lifetimeEarned(base([{ ...day('2027-03-15', true), overtimePay: 15_000 }]), now)).toBe(95_000);
  });
  it('말로 바꾸기', () => {
    expect(workSpan(17.5 * 3_600_000, settings)).toBe('2일 1시간');
    expect(workSpan(90 * 60_000, settings)).toBe('1시간 30분');
    expect(workSpan(1000, settings)).toBe('1분');
    expect(etaText(at('2027-03-18T15:48:00'), now)).toBe('목요일 15:48');
    expect(etaText(at('2027-04-02T15:48:00'), now)).toBe('4월 2일 금요일');
  });
});

describe('방에 쌓이는 돈', () => {
  it('다 세면 오늘 번 돈', () => {
    const p = pileOf(78_650, 145_000);
    expect(p).toEqual({ unit: 1_000, notes: 78, coins: 6 });
    expect(pileOf(0, 145_000)).toEqual({ unit: 1_000, notes: 0, coins: 0 });
  });
  it('많이 벌면 큰 지폐로, 너무 많지 않게', () => {
    expect(noteUnit(480_000)).toBe(5_000);
    expect(noteUnit(1_500_000)).toBe(10_000);
    for (const t of [50_000, 160_000, 480_000, 900_000, 5_000_000]) expect(pileOf(t, t).notes).toBeLessThanOrEqual(170);
  });
  it('쌓일수록 높아지고 자리는 늘 같다', () => {
    expect(pileHeight(140)).toBeGreaterThan(pileHeight(20));
    expect(noteSlot(12)).toEqual(noteSlot(12));
    for (let i = 0; i < 170; i++) expect(Math.abs(noteSlot(i).x)).toBeLessThan(110);
  });
});
