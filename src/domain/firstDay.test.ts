import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../screens/SettingsForm';
import { applySettings, createInitialState, firstDay, reconcile, unseenGacha } from './engine';

const start = (iso: string, seed = 1) => {
  const t = new Date(iso).getTime();
  return firstDay(reconcile(applySettings(createInitialState(seed), DEFAULT_SETTINGS, t), t).state, t);
};

describe('처음 시작한 날', () => {
  it('지나간 이벤트 알림은 하나까지만 뜬다', () => {
    for (let i = 0; i < 20; i++) expect(unseenGacha(start('2027-03-16T17:50:00', i)).length).toBeLessThanOrEqual(1);
  });
  it('퇴근 뒤에 시작하면 퇴근 연출이 바로 뜨지 않는다', () => {
    const d = start('2027-03-16T20:30:00').days['2027-03-16'];
    expect(d.clockedOut).toBe(true);
    expect(d.celebrated).toBe(true);
  });
  it('첫날이 월급날이어도 월급날 연출은 다음 달부터', () => {
    expect(start('2027-03-25T10:30:00').paydaySeen).toBe('2027-03-25');
  });
  it('월급날이 아닌 날 시작하면 월급날 도장을 받은 것으로 치지 않는다', () => {
    expect(start('2027-03-16T14:10:00').paydaySeen).toBeUndefined();
  });
});
