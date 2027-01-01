import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../screens/SettingsForm';
import { applySettings, createInitialState, reconcile, unseenGacha } from './engine';
import { settleFinds } from './finds';
import type { AppState, Settings } from './types';

const at = (iso: string) => new Date(iso).getTime();
const open = (s: AppState, iso: string) => settleFinds(reconcile(s, at(iso)).state, at(iso));
const fresh = (iso: string, settings: Partial<Settings> = {}) => open(applySettings(createInitialState(1), { ...DEFAULT_SETTINGS, ...settings }, at(iso)), iso);
const auto = (s: AppState) => Object.values(s.days).filter((d) => d.auto).map((d) => d.date).sort();

describe('앱을 안 연 출근일', () => {
  // 2027-03-15(월)에 열고 2027-03-23(화)에 다시 연다
  const before = fresh('2027-03-15T14:00:00');
  const after = open(before, '2027-03-23T09:30:00');

  it('사이의 출근일만 채운다 (주말은 빼고)', () => {
    expect(auto(after)).toEqual(['2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19', '2027-03-22']);
    expect(after.days['2027-03-15'].auto).toBeUndefined();
    expect(after.days['2027-03-23'].auto).toBeUndefined();
  });
  it('하루치 돈이 연 날과 같고, 작업물이 이어진다', () => {
    for (const k of auto(after)) expect(after.days[k]).toMatchObject({ earned: after.days['2027-03-15'].earned, completed: true, clockedOut: true });
    const index = Object.keys(after.days).sort().map((k) => after.days[k].workItemIndex);
    expect(index).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
  it('이벤트는 앱을 연 날에만: 채운 날에는 없고 밀린 창도 안 생긴다', () => {
    expect(auto(after).every((k) => after.days[k].gacha.length === 0)).toBe(true);
    expect(unseenGacha(after).every((g) => !after.days[g.date].auto)).toBe(true);
    // 퇴근길에 따라오는 것도 연 날(15일)까지만
    expect(after.finds!.last).toBe('2027-03-15');
  });
  it('이 기능이 생기기 전의 빈 날은 그대로 둔다', () => {
    const old = { ...before, seenOn: undefined };
    const first = open(old, '2027-03-23T09:30:00');
    expect(auto(first)).toEqual([]);
    expect(Object.keys(first.days).sort()).toEqual(['2027-03-15', '2027-03-23']);
    // 그다음부터는 채운다
    expect(auto(open(first, '2027-03-25T09:30:00'))).toEqual(['2027-03-24']);
  });
  it('이미 있는 기록은 건드리지 않고, 여러 번 열어도 같다', () => {
    const again = open(after, '2027-03-23T09:31:00');
    expect(auto(again)).toEqual(auto(after));
    for (const k of Object.keys(after.days).filter((k) => k < '2027-03-23')) expect(again.days[k]).toEqual(after.days[k]);
  });
  it('직접 쉬는 날로 정한 날과 공휴일은 채우지 않는다', () => {
    const s = fresh('2027-03-15T14:00:00', { dayOverrides: { '2027-03-17': 'off' } });
    expect(auto(open(s, '2027-03-19T09:30:00'))).toEqual(['2027-03-16', '2027-03-18']);
    expect(auto(open(fresh('2027-05-04T14:00:00'), '2027-05-06T09:30:00'))).toEqual([]);
  });
  it('지나간 주말은 나중에 주말 근무로 바꿔도 새로 생기지 않는다', () => {
    const s = { ...after, settings: { ...after.settings!, weekendWork: true } };
    expect(auto(open(s, '2027-03-24T09:30:00'))).toEqual(auto(after));
  });
  it('기기 시계가 몇 년 뒤로 갔다 와도 가짜 기록이 쏟아지지 않는다', () => {
    const future = open(before, '2031-03-17T09:30:00');
    expect(auto(future)).toEqual([]);
    expect(auto(open(future, '2027-03-15T15:00:00'))).toEqual([]);
  });
});
