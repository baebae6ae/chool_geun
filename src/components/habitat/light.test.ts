import { describe, expect, it } from 'vitest';
import { spotsFor } from './brain';
import { lightAt, roomLight } from './light';

const at = (hour: number, level = 5) => roomLight({ spots: spotsFor(358), H: 236, hour, level, laptop: true, lit: false, lights: [], ease: 0 });
/** (x, y) 자리에 곱해지는 빛 */
const px = (o: ReturnType<typeof at>, x: number, y: number) => {
  const i = (Math.floor(y / 2) * o.w + Math.floor(x / 2)) * 4;
  return [o.map[i], o.map[i + 1], o.map[i + 2]];
};

describe('방의 빛', () => {
  it('자정을 넘어도, 몇 분 사이에도 밝기가 튀지 않는다', () => {
    expect(lightAt(0).amb).toEqual(lightAt(24).amb);
    for (let h = 0; h < 24; h += 1 / 12) for (const i of [0, 1, 2]) expect(Math.abs(lightAt(h).amb[i] - lightAt(Math.min(24, h + 1 / 12)).amb[i])).toBeLessThan(0.05);
  });
  it('밤이 낮보다 어둡지만 햄스터가 안 보일 만큼은 아니다', () => {
    const { bed } = spotsFor(358);
    for (const level of [1, 5, 9]) {
      const day = px(at(13, level), bed, 170), night = px(at(2, level), bed, 170);
      expect(night[2]).toBeLessThan(day[2]);
      expect(Math.max(...night)).toBeGreaterThan(95);
    }
  });
  it('밤엔 벽난로 옆이 구석보다 따뜻하다', () => {
    const s = spotsFor(358), o = at(22), fire = (s.wheel + 52 + s.bed - 46) / 2;
    const near = px(o, fire + 50, 190), far = px(o, 350, 20);
    expect(near[0] / near[2]).toBeGreaterThan(far[0] / far[2] + 0.3);
  });
});
