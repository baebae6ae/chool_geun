import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CINEMA_END, PAGE2, withPage1 } from '../../domain/paydayCinema';
import { EPISODES } from './episodes';

describe('월급날 새 편 효과음', () => {
  it('편마다 효과음이 연출 안에서 시간 순서대로 울린다', () => {
    for (const [id, ep] of Object.entries(EPISODES)) {
      const page2 = ep.cues(2_918_960);
      expect(page2.every((c) => c.at >= 0 && c.at + PAGE2 < CINEMA_END), id).toBe(true);
      const all = withPage1(page2);
      expect(all.every((c, i) => i === 0 || c.at >= all[i - 1].at), id).toBe(true);
    }
  });
});

describe('월급날 손글씨 글꼴', () => {
  it('화면에 쓰는 글자가 글꼴에 다 들어 있다 (없으면 scripts/paint/font.py를 다시 돌린다)', () => {
    const have = new Set(readFileSync('src/assets/fonts/gaegu-diary.txt', 'utf8'));
    const src = ['components/payday/PaydayCinema.tsx', 'components/payday/episodes.tsx', 'components/payday/kit.tsx', 'domain/paydayCinema.ts']
      .map((f) => readFileSync(`src/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''))
      .join('');
    expect([...new Set(src)].filter((c) => c > '~' && c !== '›' && !have.has(c))).toEqual([]);
  });
});
