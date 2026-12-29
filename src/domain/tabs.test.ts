import { describe, expect, it } from 'vitest';
import { unlockProgress } from './customization';
import { ITEM_LINES } from './itemLines';
import { bestOf, exchange } from './records';
import type { DailyWork } from './types';
import { SEASONS } from './workItems';

describe('탭 화면', () => {
  it('모든 물건에 한마디가 있다', () => {
    for (const s of SEASONS) expect(ITEM_LINES[s.theme]).toHaveLength(s.items.length);
  });
  it('번 돈을 다른 것으로 센다. 못 사는 것은 건너뛴다', () => {
    expect(exchange(100, 0)).toBeNull();
    expect(exchange(23_000, 0)?.text).toBe('치킨 1마리');
    expect(exchange(5_000, 0)?.text).toBe('아메리카노 1잔');
    expect(exchange(5_000, 1)?.text).toBe('삼각김밥 2개');
  });
  it('최고 기록: 야근이 가장 길었던 날, 이벤트가 가장 많던 날', () => {
    const d = (date: string, x: Partial<DailyWork>) => ({ date, gacha: [], ...x }) as unknown as DailyWork;
    const g = { obtained: true } as DailyWork['gacha'][number];
    const days = { a: d('2027-03-01', { leftAt: '20:00', overtimeMs: 2, gacha: [g] }), b: d('2027-03-02', { leftAt: '00:30', overtimeMs: 9, gacha: [g, g] }) };
    expect(bestOf(days).late?.leftAt).toBe('00:30');
    expect(bestOf(days).unlucky).toEqual({ date: '2027-03-02', n: 2 });
    expect(bestOf({}).late).toBeNull();
  });
  it('해금까지 남은 정도', () => {
    const p = { completed: 5, collected: 30, bestRarity: -1, earned: 0 };
    expect(unlockProgress({ kind: 'completed', n: 10 }, p)).toEqual({ k: 0.5, text: '5/10' });
    expect(unlockProgress({ kind: 'collected', n: 25 }, p).k).toBe(1);
  });
});
