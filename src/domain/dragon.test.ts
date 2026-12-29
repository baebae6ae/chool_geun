import { describe, expect, it } from 'vitest';
import { splitPoly } from '../components/dragon/stage';
import { burn, BURNED_MAX, burnedCount, burnedList, cleanWish, fitLines, forget, pickWay, suggestWishes, WAYS, WISH_MAX, wishKey } from './dragon';
import { createInitialState } from './engine';
import type { AppState, DailyWork } from './types';

const base = (): AppState => createInitialState(1);
const T = new Date('2026-12-28T15:00:00+09:00').getTime();

describe('드래곤 소각', () => {
  it('적은 말을 다듬는다: 공백·줄바꿈 정리, 길이 제한, 이모지는 쪼개지 않는다', () => {
    expect(cleanWish('  프린터\n또   걸림 ')).toBe('프린터 또 걸림');
    expect([...cleanWish('가'.repeat(50))]).toHaveLength(WISH_MAX);
    expect(cleanWish('🔥'.repeat(30))).toBe('🔥'.repeat(WISH_MAX));
    expect(cleanWish('   ')).toBe('');
  });

  it('띄어쓰기나 느낌표가 달라도 같은 것으로 세고, 또 적으면 부활 횟수가 는다', () => {
    let s = burn(base(), '프린터 또 걸림', 'fire', 1);
    s = burn(s, '프린터또걸림!!', 'claw', 2);
    expect(burnedCount(s, '프린터 또 걸림')).toBe(2);
    expect(burnedList(s)).toHaveLength(1);
    expect(burnedList(s)[0]).toMatchObject({ text: '프린터또걸림!!', count: 2, first: 1, last: 2, way: 'claw' });
    expect(wishKey('!!!')).toBe('!!!');
  });

  it('빈 말은 기록하지 않고, 기록은 지울 수 있고, 너무 많으면 오래된 것부터 잊는다', () => {
    const s0 = base();
    expect(burn(s0, '  ', 'fire', 1)).toBe(s0);
    let s = s0;
    for (let i = 0; i < BURNED_MAX + 5; i++) s = burn(s, `일 ${i}`, 'fire', i);
    expect(burnedList(s)).toHaveLength(BURNED_MAX);
    expect(burnedCount(s, '일 0')).toBe(0);
    expect(burnedCount(forget(s, wishKey('일 100')), '일 100')).toBe(0);
  });

  it('같은 방식이 연달아 나오지 않고, 네 가지가 다 나온다', () => {
    let s = base();
    const seen = new Set<string>();
    let prev = '';
    for (let i = 0; i < 80; i++) {
      const w = pickWay(s, () => (i * 0.37) % 1);
      expect(w).not.toBe(prev);
      seen.add(w);
      s = burn(s, `일 ${i % 7}`, w, i + 1);
      prev = w;
    }
    expect(seen.size).toBe(WAYS.length);
  });

  it('추천은 오늘 진짜 있었던 일에서만 나온다 (좋은 일은 안 태운다)', () => {
    expect(suggestWishes(base(), T)).toEqual(['월요일']);
    const g = (eventId: string, obtained = true) => ({ eventId, at: T, obtained });
    const day = { date: '2026-12-28', gacha: [g('c03'), g('u09'), g('u02', false)], overtimeMs: 2 * 3_600_000 + 5 } as unknown as DailyWork;
    const s = { ...base(), days: { '2026-12-28': day } };
    expect(suggestWishes(s, T)).toEqual(['프린터 종이 걸림', '야근 2시간', '월요일']);
    const again = burn(burn(s, '부장님 아재개그', 'fire', 1), '부장님 아재개그', 'claw', 2);
    expect(suggestWishes(again, T)).toContain('부장님 아재개그');
    for (const w of suggestWishes(again, T)) expect([...w].length).toBeLessThanOrEqual(WISH_MAX);
  });

  it('비석 글자는 칸을 넘지 않고, 짧은 말은 크게 새긴다', () => {
    const wide = (l: string) => [...l].reduce((n, c) => n + (c === ' ' ? 0.3 : /[ -~]/.test(c) ? 0.55 : 1), 0);
    for (const t of ['월요일', '프린터 또 걸림', '가나다라마바사아자차카타파하가나다라', 'ASAP please check', '월급날까지 12일']) {
      const { lines, size } = fitLines(t, 400, 300);
      expect(lines.join('').replace(/ /g, '')).toBe(t.replace(/ /g, ''));
      expect(Math.max(...lines.map(wide)) * size).toBeLessThanOrEqual(400.01);
      expect(lines.length * size * 1.16).toBeLessThanOrEqual(300.01);
      expect(size).toBeGreaterThan(40);
    }
    expect(fitLines('프린터 또 걸림', 400, 300).lines).toEqual(['프린터', '또 걸림']);
  });

  it('그은 선대로 갈라진다: 조각 넓이를 더하면 원래 비석', () => {
    const box: [number, number][] = [[0, 0], [100, 0], [100, 80], [0, 80]];
    const area = (o: [number, number][]) => Math.abs(o.reduce((n, p, i) => n + p[0] * o[(i + 1) % o.length][1] - p[1] * o[(i + 1) % o.length][0], 0)) / 2;
    const parts = splitPoly(box, [0, 0], [100, 80]).flatMap((p) => splitPoly(p, [0, 70], [100, 10]));
    expect(parts).toHaveLength(4);
    expect(parts.reduce((n, p) => n + area(p), 0)).toBeCloseTo(8000);
  });
});
