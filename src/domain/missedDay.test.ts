import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../screens/SettingsForm';
import { applySettings, createInitialState, markCelebrated, missedDay, reconcile } from './engine';
import type { AppState } from './types';

const at = (iso: string) => new Date(iso).getTime();
const open = (s: AppState, iso: string) => reconcile(s, at(iso)).state;
const fresh = (iso: string) => open(applySettings(createInitialState(1), DEFAULT_SETTINGS, at(iso)), iso);

describe('퇴근을 못 보고 지나간 날', () => {
  it('어제 열었다가 퇴근을 못 봤으면 다음 날 알려 준다', () => {
    const s = open(fresh('2027-03-16T14:00:00'), '2027-03-17T09:10:00');
    expect(missedDay(s, '2027-03-17')).toMatchObject({ date: '2027-03-16', clockedOut: true });
    expect(missedDay(s, '2027-03-17')!.earned).toBeGreaterThan(0);
  });
  it('한 번 알려 줬거나 퇴근을 봤으면 다시 안 나온다', () => {
    const s = open(fresh('2027-03-16T14:00:00'), '2027-03-17T09:10:00');
    expect(missedDay(markCelebrated(s, '2027-03-16'), '2027-03-17')).toBeNull();
  });
  it('금요일을 못 봤으면 월요일에도 알려 준다. 일주일이 넘은 옛 기록은 말하지 않는다', () => {
    const s = fresh('2027-03-19T14:00:00');
    expect(missedDay(open(s, '2027-03-22T09:10:00'), '2027-03-22')?.date).toBe('2027-03-19');
    // 안 연 날을 채우기 전 버전에서 넘어온 기록
    expect(missedDay(open({ ...s, seenOn: undefined }, '2027-03-29T09:10:00'), '2027-03-29')).toBeNull();
  });
  it('아예 안 연 날도 번 돈을 알려 준다', () => {
    expect(missedDay(open(fresh('2027-03-16T14:00:00'), '2027-03-18T09:10:00'), '2027-03-18')).toMatchObject({ date: '2027-03-17', auto: true });
  });
  it('처음 시작한 날과 오늘 퇴근에는 나오지 않는다', () => {
    expect(missedDay(fresh('2027-03-16T19:00:00'), '2027-03-16')).toBeNull();
  });
});
