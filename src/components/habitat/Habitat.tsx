import { pileHeight, pileOf } from '../../domain/pile';
import { MoneyPile } from './MoneyPile';
import { COIN_MS } from '../../moneyFx';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { HamsterMood } from '../../domain/schedule';
import type { Customization } from '../../domain/types';
import { HamsterSprite, type FrontAction, type Pose } from '../hamster/HamsterSprite';
import { ACTIVITY_LABEL, endDay, initialScene, moneyBreak, MONEY_BREAK, partyTime, placeAt, planErrand, spotsFor, startDay, travel, type Place, type Step } from './brain';
import { buzz } from '../../haptics';
import { THING_ACTION, THING_LABEL, type Thing } from '../../domain/play';
import type { RareId } from '../../domain/rare';
import { Pals } from './Pals';
import { RotLayer, rotLevel } from './RotLayer';
import { Bowl, DeskBack, DeskFront, Floor, Nest, SeasonDecor, TodayItem, WallClock, Wheel, Window, type Trophy } from './props';
import type { SeasonId } from '../../domain/seasons';
import type { Vibe } from '../../domain/weekVibe';
import { HouseDecor, HouseWall, LUX } from './House';
import { rimPower, RoomLight } from './RoomLight';
import './habitat.css';

/** 방에 쌓이는 돈 */
export interface PileInfo {
  earned: number;
  total: number;
  /** 마지막으로 봤을 때 번 돈 (그 뒤에 번 만큼 쏟아진다) */
  seen: number;
  /** 바뀌면 쏟아지는 연출을 처음부터 */
  run: string;
}

/** 돈에 일어난 일: 동전이 떨어짐 · 지폐가 됨 · 환산 단계를 넘음 · 밀린 돈이 쏟아짐 · 퇴근 10초 전 · 퇴근 */
export interface Cash {
  id: number;
  kind: 'coin' | 'note' | 'big' | 'pour' | 'last' | 'party';
}

interface Props {
  cash?: Cash | null;
  /** 돈더미에 올라가 흐뭇해하기 시작할 때 */
  onMoney?: () => void;
  /** 방 벽 앞에 겹쳐 놓는 것 (퇴근 카운트다운) */
  children?: React.ReactNode;
  /** 있으면 이불 둘레에 돈이 쌓인다 */
  pile?: PileInfo | null;
  onPile?: () => void;
  custom: Customization;
  mood: HamsterMood;
  name: string;
  now: number;
  /** 탁상시계 화면: 주어진 칸 높이에 맞춰 방 전체를 확대 */
  fit?: boolean;
  /** 오늘 완성한 작업물 (그날 하루만 벽 선반에 올라간다) */
  today?: Trophy | null;
  /** 햄스터 머리 위 말풍선. key가 바뀔 때마다 새로 뜬다 */
  bubble?: { key: string; text: string } | null;
  /** 월급날엔 가끔 춤춘다 */
  payday?: boolean;
  /** 요일 분위기: 월요병(방이 흐리고 축 처짐) · 불금(방이 들썩) */
  vibe?: Vibe | null;
  /** 집 꾸미기 단계 (1~9). 출근이 쌓일수록 방이 좋아진다 */
  house?: number;
  /** 화면을 보고 있을 때 희귀 행동이 시작됨 */
  onRare?: (id: RareId) => void;
  /** 사용자가 햄스터와 논다: 쓰다듬기·간식 주기·위로(안아주기). 쓰다듬었을 때 고른 동작도 알려 준다 */
  onInteract?: (kind: 'pet' | 'feed' | 'hug', action?: FrontAction) => void;
  /** 방 안 물건(창문·시계·쳇바퀴·이불·노트북)을 눌렀다 */
  onTouch?: (thing: Thing) => void;
  /** 친밀도 단계 (1~5). 이름 옆에 ♥로 보여 준다 */
  bond?: number;
  /** id가 바뀔 때마다 퇴근 후 업무 연락을 얄밉게 읽씹하는 연기를 한다 */
  /** 읽씹·사이다 같은 전용 연기: 정해진 동작을 차례로 한다 */
  moment?: { id: number; beats: { action: FrontAction; ms: number }[] } | null;
  /** 지금 계절 이벤트 기간이면 방을 꾸민다 */
  season?: SeasonId | null;
  /** id가 바뀔 때마다 햄스터가 해당 반응을 한다 (위로 버튼) */
  reaction?: { id: number; action: 'hug' } | null;
  /** 야근 중이면 지금까지의 야근 시간(분). 햄스터는 죽상이 되고 방은 썩어간다 */
  overtimeMin?: number | null;
}

interface View {
  pose: Pose;
  place: Place;
  facing: 1 | -1;
}

/** 새로고침해도 하던 일을 이어가도록 잠깐 기억해 둔다 */
interface Snapshot {
  at: number;
  mood: HamsterMood;
  W: number;
  last?: string;
  queue: Step[];
}
const SNAP_KEY = 'hamster-habitat:v1';
const SNAP_TTL = 10 * 60_000;

function readSnapshot(mood: HamsterMood, W: number): Snapshot | null {
  try {
    const snap = JSON.parse(localStorage.getItem(SNAP_KEY) || 'null') as Snapshot | null;
    if (!snap || !Array.isArray(snap.queue) || snap.queue.length === 0) return null;
    if (Date.now() - snap.at > SNAP_TTL || snap.mood !== mood || Math.abs(snap.W - W) > 40) return null;
    return snap;
  } catch {
    return null;
  }
}

const SPEED = { walk: 44, run: 125 };
/** 장소별로 햄스터가 올라앉는 높이(px)와 크기 */
const LIFT: Record<Place, number> = { floor: 0, desk: 48, wheel: 16, bed: 5 };
const SCALE: Record<Place, number> = { floor: 1, desk: 1, wheel: 0.76, bed: 1 };
const IN_OFFICE: HamsterMood[] = ['arriving', 'starting', 'working', 'break', 'almostDone', 'oneMore'];
const SLEEP_LABEL: Partial<Record<HamsterMood, string>> = {
  off: '퇴근하고 꿀잠 중',
  beforeWork: '출근 전 쿨쿨',
  holiday: '쉬는 날 늦잠 중',
};

/** 개발용: `?hspeed=4` 로 햄스터 시간을 빠르게 */
const HSPEED = (() => {
  try {
    return Number(new URLSearchParams(location.search).get('hspeed')) || 1;
  } catch {
    return 1;
  }
})();

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * 햄스터가 사는 작은 사무실. 조작 없이 켜두면 햄스터가 알아서
 * 일하고, 쳇바퀴 돌고, 씨앗 먹고, 세수하고, 졸고, 출퇴근한다.
 */
/** 방의 기준 높이. 탁상시계 화면에선 이 높이를 칸에 맞춰 확대한다 */
const BASE_H = 236;

export function Habitat({ custom, mood, name, now, fit = false, today = null, bubble, payday = false, vibe = null, house = 1, onRare, onInteract, onTouch, bond, season, moment, reaction, overtimeMin = null, pile = null, onPile, cash = null, onMoney, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const bubbleEl = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const actor = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(358);
  const spots = useMemo(() => spotsFor(W), [W]);

  const [view, setView] = useState<View>({
    pose: { pose: 'front', action: 'idle' },
    place: 'floor',
    facing: 1,
  });
  const [heart, setHeart] = useState(0);

  const x = useRef(spots.desk);
  const queue = useRef<Step[]>([]);
  const cur = useRef<{ step: Step; since: number } | null>(null);
  const moodRef = useRef(mood);
  const spotsRef = useRef(spots);
  const viewRef = useRef(view);
  const started = useRef(false);
  const lastErrand = useRef<string | undefined>(undefined);
  const paydayRef = useRef(payday);
  const bondRef = useRef(bond ?? 1);
  const vibeRef = useRef(vibe);
  vibeRef.current = vibe;
  bondRef.current = bond ?? 1;
  const hourRef = useRef(new Date(now).getHours());
  hourRef.current = new Date(now).getHours();
  const overtimeOn = overtimeMin !== null;
  const overtimeRef = useRef(overtimeOn);
  overtimeRef.current = overtimeOn;
  const onRareRef = useRef(onRare);
  const onInteractRef = useRef(onInteract);
  const onTouchRef = useRef(onTouch);
  const onMoneyRef = useRef(onMoney);
  onMoneyRef.current = onMoney;
  const taps = useRef<number[]>([]);
  const feedUntil = useRef(0);
  spotsRef.current = spots;
  // 돈더미가 어느 정도 쌓이면 그 위에 올라가 눕는다
  const pileTop = pile ? pileHeight(pileOf(pile.earned, pile.total).notes) : 0;
  const raised = pileTop > 12;
  const raisedRef = useRef(raised);
  raisedRef.current = raised;
  const liftOf = (p: Place) => LIFT[p] + (p === 'bed' && raised ? pileTop * 0.62 : 0);
  paydayRef.current = payday;
  onRareRef.current = onRare;
  onInteractRef.current = onInteract;
  onTouchRef.current = onTouch;

  const patch = useCallback((p: Partial<View>) => {
    const next = { ...viewRef.current, ...p };
    const v = viewRef.current;
    if (
      next.pose.pose === v.pose.pose &&
      next.pose.action === v.pose.action &&
      next.place === v.place &&
      next.facing === v.facing
    )
      return;
    viewRef.current = next;
    setView(next);
  }, []);

  const placeActor = useCallback(() => {
    if (actor.current) {
      actor.current.style.transform = `translateX(${x.current - 46}px)`;
      // 벽난로 쪽 털이 밝다: 가까울수록 세게. 걷는 내내 다시 칠하지 않게 세기는 몇 단계로만 바꾼다
      const s = spotsRef.current;
      const d = x.current - ((s.wheel + 52 + s.bed - 46) / 2);
      const near = `${Math.round(Math.max(0, 1 - Math.abs(d) / 260) * 5) / 5}`;
      const side = near === '0' ? '' : (d > 0) === (viewRef.current.facing > 0) ? 'l' : 'r';
      const el = actor.current;
      if (el.dataset.fire !== side) el.dataset.fire = side;
      if (el.style.getPropertyValue('--near') !== near) el.style.setProperty('--near', near);
    }
    // 말풍선은 가구보다 앞 층에 따로 있어서 위치만 따라간다 (방 가장자리에선 안쪽으로)
    if (bubbleEl.current) {
      const W = spotsRef.current.W;
      const bx = Math.min(Math.max(x.current, 100), W - 100);
      bubbleEl.current.style.left = `${bx}px`;
      bubbleEl.current.style.setProperty('--tail', `${Math.max(-80, Math.min(80, x.current - bx))}px`);
    }
  }, []);

  // 제자리에서 돌아서도 불빛은 벽난로 쪽에 남는다
  useLayoutEffect(placeActor, [view.facing, placeActor]);

  /** 지금 하던 일 + 남은 할 일을 저장 */
  const saveSnapshot = useCallback(() => {
    const steps: Step[] = [{ t: 'set', x: x.current, facing: viewRef.current.facing }];
    const c = cur.current;
    if (c?.step.t === 'act') {
      const left = c.step.ms - (performance.now() - c.since) * HSPEED;
      if (left > 400) steps.push({ ...c.step, ms: left });
    } else if (c?.step.t === 'move') {
      steps.push(c.step);
    }
    steps.push(...queue.current);
    const snap: Snapshot = { at: Date.now(), mood: moodRef.current, W: spotsRef.current.W, last: lastErrand.current, queue: steps };
    try {
      localStorage.setItem(SNAP_KEY, JSON.stringify(snap));
    } catch {
      // 저장 못 해도 동작에는 지장 없음
    }
  }, []);

  /** 방의 논리 폭 (확대 전) */
  const logicalW = useCallback(() => {
    const f = frame.current;
    if (fit && f && f.clientHeight > 0) return f.clientWidth / Math.max(1, f.clientHeight / BASE_H);
    return box.current?.clientWidth || 358;
  }, [fit]);

  // 폭 측정
  useLayoutEffect(() => {
    const f = frame.current;
    if (!f) return;
    const measure = () => {
      setZoom(fit && f.clientHeight > 0 ? Math.max(1, f.clientHeight / BASE_H) : 1);
      setW(Math.round(logicalW()));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(f);
    return () => ro.disconnect();
  }, [fit, logicalW]);

  // 근무 상태 변화 → 할 일 다시 짜기
  useEffect(() => {
    const prev = moodRef.current;
    moodRef.current = mood;
    const W0 = logicalW();
    const s = started.current ? spotsRef.current : spotsFor(W0);
    if (!started.current) {
      started.current = true;
      const snap = readSnapshot(mood, W0);
      queue.current = snap ? snap.queue : initialScene(mood, raisedRef.current && mood === 'off' ? { ...s, window: s.bed } : s, Math.random, hourRef.current);
      lastErrand.current = snap?.last;
      cur.current = null;
      return;
    }
    if (prev === mood) return;
    const wasWorking = IN_OFFICE.includes(prev);
    const isWorking = IN_OFFICE.includes(mood);
    if (wasWorking && !isWorking) {
      queue.current = endDay(s, x.current, viewRef.current.place);
    } else if (!wasWorking && isWorking) {
      queue.current = startDay(s, x.current);
    } else {
      queue.current = [];
    }
    // 이동 중이면 멈추지 말고 목적지까지 가게 두고, 행동 중이면 바로 다음 할 일로
    if (cur.current?.step.t !== 'move') cur.current = null;
  }, [mood, logicalW]);

  // 야근 시작·끝 → 하던 일을 접고 새로 짠다
  const prevOvertime = useRef(overtimeOn);
  useEffect(() => {
    if (prevOvertime.current === overtimeOn) return;
    prevOvertime.current = overtimeOn;
    queue.current = [];
    if (cur.current?.step.t !== 'move') cur.current = null;
  }, [overtimeOn]);

  // 폭이 바뀌면 위치 보정
  useEffect(() => {
    x.current = Math.min(Math.max(x.current, -80), spots.W + 80);
    placeActor();
  }, [spots, placeActor]);

  // 메인 루프
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const instant = reducedMotion();

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000) * HSPEED;
      last = now;

      if (!cur.current) {
        if (queue.current.length === 0 && overtimeRef.current) {
          // 야근: 책상에 붙박이. 가끔 커피로 연명하거나 졸다 깬다
          const r = Math.random();
          const hold = (action: FrontAction, ms: number): Step => ({ t: 'act', pose: { pose: 'front', action }, ms, place: 'desk' });
          queue.current = [
            ...travel(x.current, spotsRef.current.desk, Math.random),
            r < 0.55 ? hold('doom', 7000 + Math.random() * 5000) : r < 0.72 ? hold('sip', 4500) : r < 0.88 ? hold('doze', 3200) : hold('dizzy', 2600),
            hold('doom', 5000),
          ];
          lastErrand.current = 'overtime';
        }
        if (queue.current.length === 0) {
          // 퇴근하면 창가 대신 돈더미 위에서 논다
          const s = spotsRef.current;
          const shiny = raisedRef.current && IN_OFFICE.includes(moodRef.current) && moodRef.current !== 'oneMore' && lastErrand.current !== 'money' && Math.random() < MONEY_BREAK;
          const plan = shiny ? { name: 'money', steps: moneyBreak(s, x.current) } : planErrand(
            moodRef.current,
            raisedRef.current && moodRef.current === 'off' ? { ...s, window: s.bed, wanderMin: s.bed - 8, wanderMax: s.bed + 8 } : s,
            x.current,
            Math.random,
            lastErrand.current,
            viewRef.current.place,
            paydayRef.current,
            hourRef.current,
            bondRef.current,
            vibeRef.current,
          );
          lastErrand.current = plan.name;
          queue.current = plan.steps;
        }
        const step = queue.current.shift()!;
        cur.current = { step, since: now };
        if (step.t === 'set') {
          if (step.x !== undefined) x.current = step.x;
          if (step.facing !== undefined) patch({ facing: step.facing });
          placeActor();
          cur.current = null;
          saveSnapshot();
        } else if (step.t === 'act') {
          patch({ pose: step.pose, place: placeAt(step, x.current, spotsRef.current, raisedRef.current) });
          if (step.money && document.visibilityState === 'visible') onMoneyRef.current?.();
          if (step.rare && document.visibilityState === 'visible') onRareRef.current?.(step.rare);
          saveSnapshot();
        } else {
          const dir = step.to >= x.current ? 1 : -1;
          patch({ pose: { pose: 'side', action: step.gait }, place: 'floor', facing: dir });
        }
      } else {
        const { step, since } = cur.current;
        if (step.t === 'move') {
          const dir = step.to >= x.current ? 1 : -1;
          const slow = vibeRef.current === 'monday' && step.gait === 'walk' ? 0.55 : 1; // 월요일엔 좀비 걸음
          const nx = instant ? step.to : x.current + dir * SPEED[step.gait] * slow * dt;
          if ((dir > 0 && nx >= step.to) || (dir < 0 && nx <= step.to)) {
            x.current = step.to;
            cur.current = null;
          } else {
            x.current = nx;
          }
          placeActor();
        } else if (step.t === 'act' && (now - since) * HSPEED >= step.ms) {
          cur.current = null;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onHide = () => {
      if (document.visibilityState === 'hidden') saveSnapshot();
    };
    window.addEventListener('pagehide', saveSnapshot);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      cancelAnimationFrame(raf);
      saveSnapshot();
      window.removeEventListener('pagehide', saveSnapshot);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [patch, placeActor, saveSnapshot]);

  /** 하던 일을 (이동 중이 아니면) 멈추고 주어진 동작을 먼저 한다 */
  const inject = useCallback((steps: Step[]) => {
    queue.current.unshift(...steps);
    if (cur.current?.step.t !== 'move') cur.current = null;
  }, []);
  const act = (action: FrontAction, ms: number, pl: Place = 'floor'): Step => ({
    t: 'act',
    pose: { pose: 'front', action },
    ms,
    place: pl,
  });

  // 쓰다듬기: 누를 때마다 다른 반응 (손 흔들기·부끄·하트·응원). 연달아 누르면 신나서 춤
  const poke = () => {
    if (cur.current?.step.t === 'move') return;
    const pl = viewRef.current.place;
    let chosen: FrontAction | undefined;
    const t = Date.now();
    taps.current = [...taps.current.filter((x) => t - x < 4000), t];
    if (pl === 'bed') {
      inject([act('yawn', 2800)]);
    } else if (taps.current.length >= 6) {
      taps.current = [];
      inject([act('dance', 3200, pl)]);
    } else {
      // 귀엽게 받아 주다가, 가끔은 얄밉게 굴기도 한다
      const picks = ['wave', 'shy', 'heart', 'cheer', 'smug', 'tongue'] as const;
      let a: (typeof picks)[number];
      do a = picks[Math.floor(Math.random() * picks.length)];
      while (a === viewRef.current.pose.action && picks.length > 1);
      chosen = a;
      inject([act(a, a === 'wave' ? 1500 : a === 'smug' || a === 'tongue' ? 2600 : 2000, pl)]);
    }
    setHeart((h) => h + 1);
    onInteractRef.current?.('pet', chosen);
    buzz(8);
  };

  // 방 안 물건 누르기: 얄미운 움직임과 한마디
  const touch = (thing: Thing) => {
    const pl = viewRef.current.place;
    if (cur.current?.step.t !== 'move') {
      inject([act(THING_ACTION[thing], 2600, pl === 'wheel' || pl === 'bed' ? 'floor' : pl)]);
    }
    onTouchRef.current?.(thing);
    buzz(6);
  };

  // 간식 주기: 그릇 쪽으로 가서 냠냠 → 볼이 빵빵 → 고마워서 하트
  const feed = () => {
    const t = Date.now();
    if (t < feedUntil.current) return;
    feedUntil.current = t + 5000;
    const s = spotsRef.current;
    inject([
      ...travel(x.current, s.eat, Math.random),
      act('nibble', 3400),
      act('stuff', 2200),
      act('heart', 1800),
    ]);
    onInteractRef.current?.('feed');
    buzz(10);
  };

  // 읽씹하기(읽음 보여주기 → 귀 막기 → 폰 던지기 → 씰룩 → 손키스)나 사이다(책상 쾅 → 벌컥 → 캬~) 같은 전용 연기
  const lastMoment = useRef(0);
  useEffect(() => {
    if (!moment || moment.id === lastMoment.current) return;
    lastMoment.current = moment.id;
    const pl = viewRef.current.place === 'bed' || viewRef.current.place === 'wheel' ? 'floor' : viewRef.current.place;
    inject(moment.beats.map((b) => act(b.action, b.ms, pl)));
  }, [moment, inject]);

  // 돈이 떨어지면 쿵 하고 몸이 튀고, 지폐가 되면 만세, 많이 모이면 춤
  const lift = useRef<HTMLDivElement>(null);
  const lastCash = useRef(0);
  useEffect(() => {
    if (!cash || cash.id === lastCash.current) return;
    lastCash.current = cash.id;
    const hop = (h: number) => {
      if (reducedMotion()) return;
      // translate·scale은 따로 더해지는 속성이라 자리 잡는 transform과 부딪히지 않는다
      lift.current?.animate?.(
        [
          { translate: '0 0', scale: '1 1' },
          { translate: '0 0', scale: '1.07 0.9', offset: 0.18 },
          { translate: `0 ${-h}px`, scale: '0.96 1.06', offset: 0.5 },
          { translate: '0 0', scale: '1.06 0.92', offset: 0.82 },
          { translate: '0 0', scale: '1 1' },
        ],
        { duration: 420, easing: 'ease-out' },
      );
    };
    /** 걷던 중이면 잠깐 멈춰서 하고, 가던 길을 마저 간다 */
    const now = (action: FrontAction, ms: number) => {
      const c = cur.current;
      const going = c?.step.t === 'move' ? c.step : null;
      const pl = viewRef.current.place;
      queue.current.unshift(act(action, ms, pl === 'wheel' || pl === 'bed' ? 'floor' : pl), ...(going ? [going] : []));
      cur.current = null;
    };
    const ids: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, fn: () => void) => ids.push(setTimeout(fn, ms));
    const awake = IN_OFFICE.includes(moodRef.current) && !overtimeRef.current;
    if (cash.kind === 'party') {
      queue.current = partyTime(spotsRef.current, viewRef.current.place);
      cur.current = null;
    } else if (cash.kind === 'last') {
      // 마지막 10초: 일은 안 하고 시계만 본다
      if (awake) now('look', 11_000);
    } else if (cash.kind === 'pour') {
      if (awake) later(350, () => now('cheer', 2300));
      [800, 1300, 1800].forEach((t) => later(t, () => hop(5)));
    } else {
      later(COIN_MS, () => hop(7));
      if (awake && cash.kind === 'note') later(1250, () => now('cheer', 1700));
      if (awake && cash.kind === 'big') later(900, () => now('dance', 3200));
    }
  }, [cash]);

  // 위로 버튼: 두 팔을 벌려 안아주기
  const lastReaction = useRef(0);
  useEffect(() => {
    if (!reaction || reaction.id === lastReaction.current) return;
    lastReaction.current = reaction.id;
    inject([act('hug', 5200, viewRef.current.place === 'bed' ? 'floor' : viewRef.current.place)]);
    onInteractRef.current?.('hug');
  }, [reaction, inject]);

  const { pose, place, facing } = view;
  const rim = rimPower(now, house);
  const onWheel = place === 'wheel';
  const hour = new Date(now).getHours();
  const label =
    onWheel && pose.action === 'run'
      ? '쳇바퀴 도는 중'
      : pose.action === 'sleep'
        ? mood === 'holiday' && hour >= 12
          ? hour < 19 ? '낮잠 자는 중' : ACTIVITY_LABEL.sleep
          : (SLEEP_LABEL[mood] ?? ACTIVITY_LABEL.sleep)
        : pose.action === 'meal'
          ? hour < 10
            ? '아침 먹는 중'
            : hour < 15
              ? mood === 'holiday' ? '브런치 먹는 중' : '점심 먹는 중'
              : '저녁 먹는 중'
          : ACTIVITY_LABEL[pose.action];

  return (
    <div className="habitat-wrap">
      <div className="habitat-frame" ref={frame}>
      <div
        className={`habitat${rim ? ' firelit' : ''}${overtimeOn ? ' rotting' : ''}${vibe ? ` vibe-${vibe}` : ''}`}
        data-bg={custom.bg ?? 'default'}
        ref={box}
        style={{
          ...({ '--rim': rim } as React.CSSProperties),
          ...(fit ? { width: W, height: BASE_H, margin: 0, transform: `scale(${zoom})`, transformOrigin: '0 0' } : null),
          ...(overtimeOn ? ({ '--rot': rotLevel(overtimeMin ?? 0) } as React.CSSProperties) : null),
        }}
      >
        <HouseWall level={house} />
        {season && <SeasonDecor id={season} W={W} />}
        {vibe && <div className={`vibe-tint vibe-tint-${vibe}`} aria-hidden />}
        {vibe === 'friday' && (
          <div className="vibe-notes" aria-hidden>
            {['♪', '♫', '♪', '♬'].map((n, i) => (
              <span key={i} style={{ left: `${14 + i * 22}%`, animationDelay: `${i * 0.9}s` }}>{n}</span>
            ))}
          </div>
        )}
        <Window x={spots.window} now={now} />
        {today && <TodayItem item={today} x={spots.wheel + 4} />}
        <WallClock x={spots.desk} now={now} />
        <Floor />
        <HouseDecor level={house} spots={spots} />
        <RoomLight spots={spots} now={now} level={house} laptop={!!custom.laptop} lit={IN_OFFICE.includes(mood)} rotting={overtimeOn} season={season ?? null} />
        <Wheel x={spots.wheel} layer="back" spinning={onWheel && pose.action === 'run'} dir={facing} gold={house >= LUX.goldWheel} />
        <Nest x={spots.bed} layer="back" royal={house >= LUX.royalBed} />
        <Bowl x={spots.bowl} gold={house >= LUX.goldBowl} />
        <button
          type="button"
          className="habitat-bowl-hit"
          style={{ left: spots.bowl - 24 }}
          onClick={feed}
          aria-label="해바라기씨 주기"
        />
        {/* 눌러 볼 수 있는 물건들 */}
        <button type="button" className="habitat-thing" style={{ left: spots.window - 48, top: 24, width: 96, height: 70 }} onClick={() => touch('window')} aria-label={`${THING_LABEL.window} 누르기`} />
        <button type="button" className="habitat-thing" style={{ left: spots.desk - 18, top: 20, width: 36, height: 36 }} onClick={() => touch('clock')} aria-label={`${THING_LABEL.clock} 누르기`} />
        <button type="button" className="habitat-thing" style={{ left: spots.wheel - 45, bottom: 14, width: 90, height: 98 }} onClick={() => touch('wheel')} aria-label={`${THING_LABEL.wheel} 누르기`} />
        <button type="button" className="habitat-thing" style={{ left: spots.bed - 45, bottom: 8, width: 90, height: 38 }} onClick={() => touch('nest')} aria-label={`${THING_LABEL.nest} 누르기`} />
        {custom.laptop && (
          <button type="button" className="habitat-thing" style={{ left: spots.desk - 22, bottom: 58, width: 44, height: 26 }} onClick={() => touch('desk')} aria-label={`${THING_LABEL.desk} 누르기`} />
        )}
        {pile && <i className="mp-at" style={{ left: spots.bed }} aria-hidden />}
        {pile && <MoneyPile key={`b${pile.run}`} layer="back" x={spots.bed} earned={pile.earned} total={pile.total} seen={pile.seen} />}
        <DeskBack x={spots.desk} throne={house >= LUX.throne} />

        <div
          ref={actor}
          className="habitat-actor"
          style={{ zIndex: place === 'bed' || place === 'desk' ? 3 : 5 }}
          onClick={poke}
          role="button"
          tabIndex={-1}
          aria-label={`${name || '햄스터'} 쓰다듬기`}
        >
          {place !== 'floor' && <span className="actor-shade" style={{ bottom: liftOf(place) - 4 }} aria-hidden />}
          <div
            className="habitat-lift"
            ref={lift}
            style={{ transform: `translateY(${-liftOf(place)}px) scale(${SCALE[place]})` }}
          >
            <div className={`habitat-flip pose-${pose.pose}`} style={{ transform: `scaleX(${facing})` }}>
              <HamsterSprite
                custom={custom}
                pose={pose}
                className={place === 'floor' ? '' : 'no-shadow'}
              />
            </div>
          </div>
          {vibe === 'monday' && place !== 'bed' && (
            <svg className="vibe-cloud" viewBox="0 0 60 44" aria-hidden>
              <g className="vibe-rain" stroke="#7d93b8" strokeWidth="2" strokeLinecap="round">
                <path d="M18 26 l-2 6 M30 28 l-2 6 M42 26 l-2 6" />
                <path d="M24 34 l-2 6 M36 34 l-2 6" />
              </g>
              <path d="M14 24 a8 8 0 0 1 4 -15 a11 11 0 0 1 21 -2 a9 9 0 0 1 8 17z" fill="#b8c2d3" stroke="#8b97ad" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          )}
          {heart > 0 && (
            <span key={heart} className="habitat-heart" aria-hidden>
              ♥
            </span>
          )}
        </div>

        {bubble && (
          <div
            key={bubble.key}
            ref={(el) => {
              bubbleEl.current = el;
              placeActor();
            }}
            className="habitat-bubble"
            style={{ bottom: 10 + 70 * SCALE[place] + liftOf(place) + 4 }}
            role="status"
          >
            {bubble.text}
          </div>
        )}
        <Nest x={spots.bed} layer="front" royal={house >= LUX.royalBed} low={raised} />
        {pile && <MoneyPile key={`f${pile.run}`} layer="front" x={spots.bed} earned={pile.earned} total={pile.total} seen={pile.seen} onTouch={onPile} />}
        <DeskFront x={spots.desk} custom={custom} mugTaken={place === 'desk' && pose.action === 'sip'} />
        <Wheel x={spots.wheel} layer="front" spinning={onWheel && pose.action === 'run'} dir={facing} gold={house >= LUX.goldWheel} />
        {!!custom.pals?.length && <Pals ids={custom.pals} W={W} />}
        {children}
        {mood === 'oneMore' && !children && <div className="habitat-speech">조금만 더...</div>}
        {overtimeOn && <RotLayer />}
      </div>
      </div>
      <div className="habitat-status" aria-live="polite">
        {name || '햄스터'}
        {bond ? <span className="habitat-bond" title={`친밀도 ${bond}단계`}> ♥{bond}</span> : null}
        {' · '}
        {label}
      </div>
    </div>
  );
}
