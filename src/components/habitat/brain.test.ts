import { describe, expect, it } from 'vitest';
import type { HamsterMood } from '../../domain/schedule';
import { endDay, initialScene, moneyBreak, partyTime, placeAt, planErrand, spotsFor, startDay, travel, type Step } from './brain';

const S = spotsFor(358);
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const MOODS: HamsterMood[] = ['holiday', 'beforeWork', 'arriving', 'starting', 'working', 'break', 'almostDone', 'oneMore', 'off'];

describe('habitat brain', () => {
  it('소품 위치가 왼쪽부터 쳇바퀴 → 돌아다닐 곳 → 책상 순서', () => {
    for (const W of [300, 358, 448]) {
      const s = spotsFor(W);
      expect(s.wheel).toBeLessThan(s.wanderMin);
      expect(s.wanderMin).toBeLessThanOrEqual(s.wanderMax);
      expect(s.wanderMax).toBeLessThan(s.desk);
      expect(s.desk).toBeLessThan(W);
    }
  });

  it('가까우면 종종걸음, 멀면 뽈뽈뽈 달리다 멈춰 두리번거리며 정확히 목적지에 도착', () => {
    expect(travel(100, 140, Math.random)).toEqual([{ t: 'move', to: 140, gait: 'walk' }]);
    const steps = travel(20, 330, seeded(3));
    const moves = steps.filter((s): s is Extract<Step, { t: 'move' }> => s.t === 'move');
    expect(moves.length).toBeGreaterThan(1);
    expect(moves.every((m) => m.gait === 'run')).toBe(true);
    expect(moves.at(-1)!.to).toBe(330);
    for (let i = 1; i < moves.length; i++) expect(moves[i].to).toBeGreaterThan(moves[i - 1].to);
    // 달리기 사이사이에 멈춰서 살피는 동작이 있다
    expect(steps.some((s) => s.t === 'act')).toBe(true);
  });

  it('모든 근무 상태에서 할 일을 만들고, 같은 일을 연달아 하지 않는다', () => {
    const rnd = seeded(42);
    for (const mood of MOODS) {
      let last: string | undefined;
      let x = S.desk;
      for (let i = 0; i < 60; i++) {
        const plan = planErrand(mood, S, x, rnd, last);
        expect(plan.steps.length).toBeGreaterThan(0);
        if (mood !== 'oneMore') expect(plan.name).not.toBe(last);
        for (const st of plan.steps) {
          if (st.t === 'move') {
            expect(st.to).toBeGreaterThanOrEqual(0);
            expect(st.to).toBeLessThanOrEqual(S.W);
            x = st.to;
          }
        }
        last = plan.name;
      }
    }
  });

  it('근무 중엔 책상·쳇바퀴·씨앗 그릇을 오가며 여러 가지를 한다', () => {
    const rnd = seeded(7);
    const names = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 80; i++) {
      last = planErrand('working', S, S.desk, rnd, last).name;
      names.add(last);
    }
    expect([...names].filter((n) => !n.startsWith('rare:')).sort()).toEqual(['eat', 'groom', 'sip', 'taunt', 'type', 'wander', 'wheel', 'yawn']);
  });

  it('얄미운 움직임: 근무 중에도 가끔 메롱·팔짱·으쓱·박수를 한다', () => {
    const rnd = seeded(11);
    const acts = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 400; i++) {
      const plan = planErrand('working', S, S.desk, rnd, last);
      last = plan.name;
      if (plan.name === 'taunt') for (const st of plan.steps) if (st.t === 'act') acts.add(st.pose.action);
    }
    expect([...acts].every((a) => ['smug', 'tongue', 'shrug', 'slowclap'].includes(a))).toBe(true);
    expect(acts.size).toBeGreaterThanOrEqual(3);
  });

  it('친밀도가 높을수록 하트·춤이 늘고, 낮으면 없다. 밤에 자는 중엔 없다', () => {
    const names = (bond: number, hour: number, mood: HamsterMood = 'working') => {
      const rnd = seeded(bond * 17 + hour);
      const out = new Set<string>();
      let last: string | undefined;
      for (let i = 0; i < 300; i++) {
        last = planErrand(mood, S, S.desk, rnd, last, 'floor', false, hour, bond).name;
        out.add(last);
      }
      return out;
    };
    expect(names(1, 12).has('love')).toBe(false);
    expect(names(3, 12).has('love')).toBe(true);
    expect(names(3, 12).has('dance')).toBe(false);
    expect(names(5, 12).has('dance')).toBe(true);
    expect(names(5, 3, 'holiday').has('love')).toBe(false);
  });

  it('희귀 행동: 근무 중에만 아주 가끔, 목격 표시(rare)가 붙은 동작이 들어 있다', () => {
    const always = () => 0;
    const plan = planErrand('working', S, S.desk, always);
    expect(plan.name).toBe('rare:stuff');
    expect(plan.steps.find((s) => s.t === 'act' && s.rare)).toMatchObject({ rare: 'stuff', pose: { action: 'stuff' } });
    // 잠자는 시간엔 희귀 행동 없음
    expect(planErrand('off', S, S.bed, always).name.startsWith('rare:')).toBe(false);

    const rnd = seeded(3);
    let rare = 0;
    for (let i = 0; i < 5000; i++) if (planErrand('working', S, S.desk, rnd).name.startsWith('rare:')) rare++;
    expect(rare).toBeGreaterThan(0);
    expect(rare).toBeLessThan(60);
  });

  it('월급날엔 춤을 춘다', () => {
    const rnd = seeded(5);
    const names = new Set<string>();
    for (let i = 0; i < 60; i++) names.add(planErrand('working', S, S.desk, rnd, undefined, 'floor', true).name);
    expect(names.has('payDance')).toBe(true);
  });

  it('의자 위에서 세수하면 의자에서 내려오지 않는다', () => {
    for (let i = 0; i < 40; i++) {
      const plan = planErrand('working', S, S.desk, seeded(i), undefined, 'desk');
      if (plan.name === 'groom' || plan.name === 'yawn') {
        expect(plan.steps).toHaveLength(1);
        expect(plan.steps[0]).toMatchObject({ t: 'act', place: 'desk' });
      }
    }
  });

  it('출근: 이불에서 일어나 하품·세수하고 책상으로 / 퇴근: 이불로 가서 꿀잠', () => {
    const start = startDay(S, S.bed, seeded(1));
    const acts = start.filter((s): s is Extract<Step, { t: 'act' }> => s.t === 'act').map((s) => s.pose.action);
    expect(acts.slice(0, 2)).toEqual(['yawn', 'groom']);
    expect(start.filter((s) => s.t === 'move').at(-1)).toMatchObject({ to: S.desk });
    expect(start.at(-1)).toMatchObject({ t: 'act', place: 'desk' });

    const end = endDay(S, S.desk, 'desk', seeded(1));
    expect(end[0]).toMatchObject({ t: 'act', place: 'desk', pose: { action: 'yawn' } });
    expect(end.filter((s) => s.t === 'move').at(-1)).toMatchObject({ to: S.bed });
    expect(end.at(-1)).toMatchObject({ t: 'act', place: 'bed', pose: { pose: 'side', action: 'sleep' } });
  });

  const namesAt = (mood: HamsterMood, hour: number, n = 80) => {
    const rnd = seeded(hour * 31 + 5);
    const names = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < n; i++) {
      const plan = planErrand(mood, S, S.bed, rnd, last, 'floor', false, hour);
      names.add(plan.name);
      last = plan.name;
    }
    return names;
  };

  it('밤에는 쉬는 날이든 퇴근 후든 거의 잠만 잔다', () => {
    for (const mood of ['holiday', 'off', 'beforeWork'] as HamsterMood[]) {
      for (const n of namesAt(mood, 3)) expect(['sleep', 'groom', 'eat']).toContain(n);
    }
  });

  it('쉬는 날엔 시간대마다 하는 일이 다르다 (브런치 → 게임·책 → 간식·드라마)', () => {
    const lunch = namesAt('holiday', 12);
    expect(lunch.has('meal')).toBe(true);
    expect(lunch.has('game')).toBe(false);
    const afternoon = namesAt('holiday', 15);
    expect(afternoon.has('game') && afternoon.has('read')).toBe(true);
    expect(afternoon.has('sleep')).toBe(false);
    const evening = namesAt('holiday', 21);
    expect(evening.has('phone') && evening.has('snack')).toBe(true);
  });

  it('평일 퇴근 후: 저녁 먹고, 밤엔 드라마·게임, 늦으면 씻고 잔다', () => {
    expect(namesAt('off', 19).has('meal')).toBe(true);
    const night = namesAt('off', 21);
    expect(night.has('phone') && night.has('game')).toBe(true);
    expect(night.has('sleep')).toBe(false);
    expect(namesAt('off', 23).has('sleep')).toBe(true);
  });

  it('처음 열었을 때: 출근 전·퇴근 후엔 이불에서 자고, 근무 중엔 책상에 있다', () => {
    expect(initialScene('beforeWork', S)[1]).toMatchObject({ t: 'act', place: 'bed', pose: { pose: 'side', action: 'sleep' } });
    expect(initialScene('off', S)[1]).toMatchObject({ t: 'act', place: 'bed', pose: { pose: 'side', action: 'sleep' } });
    // 쉬는 날 낮·퇴근 후 저녁엔 깨어 있다
    expect(initialScene('holiday', S, Math.random, 14)[1]).toMatchObject({ t: 'act', pose: { pose: 'front' } });
    expect(initialScene('off', S, Math.random, 20)[1]).toMatchObject({ t: 'act', pose: { pose: 'front' } });
    expect(initialScene('holiday', S, Math.random, 8)[1]).toMatchObject({ pose: { action: 'sleep' } });
    expect(initialScene('working', S)[1]).toMatchObject({ t: 'act', place: 'desk', pose: { action: 'type' } });
  });

  it('걸어오는 중에 부탁받은 일도 책상에 도착하면 책상에 앉아서 한다 (책상 뒤 바닥에 숨지 않는다)', () => {
    const slam = { pose: { pose: 'front', action: 'slam' }, place: 'floor' } as const;
    expect(placeAt(slam, S.desk, S, false)).toBe('desk');
    expect(placeAt(slam, S.desk, S, true)).toBe('desk');
    expect(placeAt(slam, S.eat, S, true)).toBe('floor');
    expect(placeAt(slam, S.bed, S, true)).toBe('bed');
    expect(placeAt(slam, S.bed, S, false)).toBe('floor');
    expect(placeAt({ ...slam, place: 'wheel' }, S.wheel, S, true)).toBe('wheel');
  });
});

describe('돈에 반응하기', () => {
  it('일하다 말고 돈더미로 가서 혼잣말을 한다', () => {
    const steps = moneyBreak(S, S.desk, seeded(5));
    expect(steps.filter((s) => s.t === 'move').at(-1)).toMatchObject({ to: S.bed });
    expect(steps.at(-1)).toMatchObject({ t: 'act', place: 'floor', money: true });
  });
  it('퇴근하면 만세 → 돈더미 위에서 춤 → 잠', () => {
    for (const here of ['desk', 'floor', 'wheel', 'bed'] as const) {
      const steps = partyTime(S, here, seeded(5));
      expect(steps.map((s) => (s.t === 'act' ? s.pose.action : s.t))).toEqual(['cheer', 'move', 'dance', 'yawn', 'sleep']);
      // 쳇바퀴나 이불에 있었으면 내려와서 한다
      expect(steps[0]).toMatchObject({ place: here === 'desk' ? 'desk' : 'floor' });
    }
  });
});
