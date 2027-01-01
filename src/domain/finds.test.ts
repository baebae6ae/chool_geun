import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HATS } from './customization';
import { addDays } from './date';
import { createInitialState, playerProgress } from './engine';
import { clearFresh, foundOf, freshFinds, hasNewFinds, isNewFind, markPeeked, MAX_PALS, owns, settleFinds } from './finds';
import { applyPals, PAL_BY_ID, PALS, palUrl, refreshPals, validPal } from './pals';
import type { AppState, DailyWork } from './types';

const day = (date: string, x: Partial<DailyWork> = {}) => ({ date, gacha: [], clockedOut: true, completed: true, earned: 0, ...x }) as unknown as DailyWork;
const base = (seed = 1): AppState => ({ ...createInitialState(seed), settings: {} as AppState['settings'] });
/** n일 출근하고 하루씩 정산 */
function live(s: AppState, n: number, from = '2027-01-04') {
  const log: (string | null)[] = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(from, i);
    const before = Object.keys(s.finds?.got ?? {}).length;
    s = settleFinds({ ...s, days: { ...s.days, [d]: day(d) } }, 1000 + i);
    log.push(Object.keys(s.finds!.got).length > before ? s.finds!.fresh!.at(-1)! : null);
  }
  return { s, log };
}

describe('출근하다 얻는 것', () => {
  it('처음 퇴근한 날 작은 친구가 꼭 오고, 바로 방에 산다', () => {
    for (let seed = 1; seed < 20; seed++) {
      const s0 = settleFinds(base(seed), 1);
      expect(s0.finds).toMatchObject({ got: {}, last: '' });
      const { s, log } = live(s0, 1);
      expect(log[0]).toMatch(/^pal:/);
      expect(s.custom.pals).toEqual([log[0]!.slice(4)]);
      expect(hasNewFinds(s)).toBe(true);
    }
  });

  it('평균 이틀 남짓에 하나, 나흘을 넘겨 허탕 치지 않고, 중복은 없다', () => {
    let got = 0, days = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const { s, log } = live(settleFinds(base(seed), 1), 40);
      const keys = log.filter(Boolean);
      expect(new Set(keys).size).toBe(keys.length);
      expect(s.finds!.fresh!.every((k) => foundOf(k))).toBe(true);
      let dry = 0;
      for (const k of log) {
        dry = k ? 0 : dry + 1;
        expect(dry).toBeLessThanOrEqual(3);
      }
      expect(s.custom.pals!.length).toBeLessThanOrEqual(MAX_PALS);
      got += keys.length;
      days += log.length;
    }
    expect(days / got).toBeGreaterThan(1.8);
    expect(days / got).toBeLessThan(2.6);
  });

  it('같은 날은 다시 계산해도 그대로고, 안 한 날 여러 개를 한꺼번에 해도 결과가 같다', () => {
    const start = settleFinds(base(7), 1);
    const { s } = live(start, 9);
    expect(settleFinds(s, 99999)).toBe(s);
    const all = settleFinds({ ...start, days: s.days }, 5);
    expect(Object.keys(all.finds!.got)).toEqual(Object.keys(s.finds!.got));
  });

  it('일하는 중인 오늘은 뽑지 않고, 조기 퇴근한 날도 출근한 날로 친다', () => {
    const s0 = settleFinds(base(3), 1);
    const on = { ...s0, days: { '2027-01-04': day('2027-01-04', { clockedOut: false, completed: false }) } };
    expect(settleFinds(on, 2)).toBe(on);
    const early = settleFinds({ ...s0, days: { '2027-01-04': day('2027-01-04', { completed: false, early: true }) } }, 2);
    expect(early.finds!.fresh).toHaveLength(1);
  });

  it('쓰던 사람: 예전에 열어 둔 것은 그대로 내 것이고, 지난 날로 한꺼번에 쏟아지지 않는다', () => {
    const days = Object.fromEntries(Array.from({ length: 30 }, (_, i) => addDays('2027-01-04', i)).map((d) => [d, day(d)]));
    const old = { ...base(5), days };
    const s = settleFinds(old, 9);
    const p = playerProgress(s);
    const has = (id: string) => owns(s, p, 'hat', id, HATS.find((h) => h.id === id)!.unlock);
    expect([has('none'), has('cup'), has('stapler'), has('eraser')]).toEqual([true, true, true, true]);
    expect([has('egg'), has('headset'), has('santa')]).toEqual([false, false, false]);
    expect(s.finds!.fresh ?? []).toHaveLength(0);
    expect(hasNewFinds(s)).toBe(false);
    // 다음 출근일엔 첫 친구
    expect(live(s, 1, '2027-02-03').log[0]).toMatch(/^pal:/);
  });

  it('다 모으면 조용히 넘어가고, 새 친구가 추가되면 다시 나온다', () => {
    const { s } = live(settleFinds(base(2), 1), 200);
    const n = Object.keys(s.finds!.got).length;
    expect(live(s, 10, '2027-09-01').log.every((x) => x === null)).toBe(true);
    applyPals([{ id: 'late', name: '지각', move: 'hop', lines: ['죄송합니다.'] }]);
    expect(palUrl('late')).toMatch(/^https:/);
    expect(palUrl('pay')).not.toMatch(/^https:/);
    const more = live(s, 5, '2027-10-01').s;
    expect(more.finds!.got['pal:late']).toBeTruthy();
    expect(Object.keys(more.finds!.got)).toHaveLength(n + 1);
  });

  it('알렸으면 비우고, 꾸미기를 보고 나오면 새것 표시가 사라진다', () => {
    const { s, log } = live(settleFinds(base(4), 1), 1);
    expect(freshFinds(s)[0].key).toBe(log[0]);
    expect(isNewFind(s.finds, log[0]!)).toBe(true);
    const seen = markPeeked(clearFresh(s), 5000);
    expect(freshFinds(seen)).toHaveLength(0);
    expect(hasNewFinds(seen)).toBe(false);
    expect(markPeeked(seen, 6000)).toBe(seen);
  });
});

describe('작은 친구', () => {
  it('앱에 든 친구는 모두 형식이 맞고 그림(뜬 눈·감은 눈)이 있다', () => {
    const inApp = PALS.filter((p) => p.id !== 'late');
    expect(inApp.length).toBeGreaterThanOrEqual(13);
    for (const p of inApp) {
      expect(validPal(p), p.id).toBe(true);
      for (const z of ['', '-z']) expect(existsSync(`public/fur/pal/${p.id}${z}.webp`), p.id + z).toBe(true);
    }
  });
  it('이상한 형식은 안 받고, 받은 목록을 붙인다', async () => {
    const ok = { id: 'remote1', name: '원격', move: 'slow', lines: ['안녕'] };
    const json = { pals: [{ id: '../x', name: 'x', move: 'hop', lines: ['x'] }, { ...ok, id: 'noline', lines: [] }, ok] };
    expect(await refreshPals((async () => ({ ok: true, json: async () => json })) as unknown as typeof fetch)).toBe(true);
    expect(PAL_BY_ID.remote1.name).toBe('원격');
    expect(PAL_BY_ID.noline).toBeUndefined();
  });
});
