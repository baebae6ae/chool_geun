/**
 * 출근하다 얻는 것. 퇴근하면 가끔 아무거나 하나(작은 친구·모자·옷·손에 든 것·책상·방·털 색)가 따라온다.
 * - 조건도, 남은 개수도 보여 주지 않는다. 출근한 날에만 생기고 중복은 없다.
 * - 평균 이틀에 한 번쯤. 사흘 연달아 허탕이면 그다음 날은 꼭 준다. 처음 한 번은 꼭, 작은 친구로 준다.
 * - 같은 날은 몇 번을 계산해도 결과가 같다 (앱을 껐다 켜도 다시 뽑히지 않는다).
 */
import { BACKGROUNDS, COLORS, DECOS, GLASSES_UNLOCK, HANDS, HATS, isUnlocked, OUTFITS, type CatalogItem, type Progress, type Unlock } from './customization';
import { playerProgress } from './engine';
import { PAL_BY_ID, PALS } from './pals';
import { createRng } from './random';
import type { AppState, Customization, Finds } from './types';

export type Slot = 'pal' | 'hat' | 'outfit' | 'hand' | 'deco' | 'color' | 'bg' | 'glasses';
const CATALOG: [Slot, CatalogItem<string>[]][] = [
  ['hat', HATS], ['outfit', OUTFITS], ['hand', HANDS], ['deco', DECOS], ['color', COLORS], ['bg', BACKGROUNDS],
  ['glasses', [{ id: 'on', label: '안경', emoji: '👓', unlock: GLASSES_UNLOCK }]],
];
export const MAX_PALS = 3;
const CHANCE = 0.4;
const DRY_LIMIT = 3;

const drawable = (u: Unlock) => u.kind !== 'default' && u.kind !== 'season';
const GEAR: { key: string; unlock: Unlock }[] = CATALOG.flatMap(([slot, list]) => list.filter((i) => drawable(i.unlock)).map((i) => ({ key: `${slot}:${i.id}`, unlock: i.unlock })));

export interface Found {
  key: string;
  slot: Slot;
  id: string;
  name: string;
  /** 바로 입혀 볼 때 바뀌는 값 (작은 친구는 없음) */
  patch: Partial<Customization>;
}

export function foundOf(key: string): Found | null {
  const [slot, id] = key.split(':') as [Slot, string];
  if (slot === 'pal') return PAL_BY_ID[id] ? { key, slot, id, name: PAL_BY_ID[id].name, patch: {} } : null;
  const item = CATALOG.find(([s]) => s === slot)?.[1].find((i) => i.id === id);
  return item ? { key, slot, id, name: item.label, patch: slot === 'glasses' ? { glasses: true } : ({ [slot]: id } as Partial<Customization>) } : null;
}

/** 가졌는지. 처음부터 있는 것·계절 한정·롭이어는 예전 규칙 그대로 */
export function owns(state: Pick<AppState, 'finds'>, p: Progress, slot: Slot | 'species', id: string, unlock: Unlock): boolean {
  if (slot === 'species' || !drawable(unlock) || !state.finds) return isUnlocked(unlock, p);
  return `${slot}:${id}` in state.finds.got;
}

/** 처음 한 번: 예전 방식으로 열어 둔 것을 모두 옮겨 온다. 이미 지난 출근일로는 뽑지 않는다 */
function migrate(state: AppState): Finds {
  const p = playerProgress(state);
  const got: Finds['got'] = {};
  for (const g of GEAR) if (isUnlocked(g.unlock, p)) got[g.key] = 0;
  const last = Object.values(state.days).reduce((m, d) => (d.clockedOut && d.date > m ? d.date : m), '');
  return { got, last, dry: DRY_LIMIT };
}

/** 새로 퇴근한 날만큼 뽑는다. 바뀐 게 없으면 받은 상태를 그대로 돌려준다 */
export function settleFinds(state: AppState, now: number): AppState {
  if (!state.settings) return state;
  const before = state.finds ?? migrate(state);
  const days = Object.values(state.days).filter((d) => d.clockedOut && !d.auto && d.date > before.last).map((d) => d.date).sort();
  if (!days.length) return state.finds ? state : { ...state, finds: before };
  let { dry } = before;
  const got = { ...before.got };
  const fresh = [...(before.fresh ?? [])];
  let pals = state.custom.pals ?? [];
  for (const day of days) {
    const rnd = createRng(`${state.seed}:${day}:find`);
    if (rnd() >= CHANCE && dry < DRY_LIMIT) {
      dry++;
      continue;
    }
    const friends = PALS.map((x) => `pal:${x.id}`).filter((k) => !(k in got));
    const gear = GEAR.map((g) => g.key).filter((k) => !(k in got));
    const first = !Object.keys(got).some((k) => k.startsWith('pal:'));
    const pool = friends.length && (first || !gear.length || rnd() < 0.5) ? friends : gear;
    if (!pool.length) continue;
    const key = pool[Math.floor(rnd() * pool.length)];
    got[key] = now;
    fresh.push(key);
    dry = 0;
    // 친구는 바로 방에 들어와 산다 (자리가 있으면)
    if (key.startsWith('pal:') && pals.length < MAX_PALS) pals = [...pals, key.slice(4)];
  }
  return { ...state, custom: pals === state.custom.pals ? state.custom : { ...state.custom, pals }, finds: { ...before, got, last: days[days.length - 1], dry, fresh } };
}

/** 아직 말 안 한 것 */
export const freshFinds = (state: Pick<AppState, 'finds'>): Found[] => (state.finds?.fresh ?? []).map(foundOf).filter((x): x is Found => !!x);
export const clearFresh = (state: AppState): AppState => (state.finds?.fresh?.length ? { ...state, finds: { ...state.finds, fresh: [] } } : state);

/** 꾸미기에서 아직 안 본 것이 있는지 / 이것이 새것인지 */
export const isNewFind = (f: Finds | undefined, key: string) => !!f && (f.got[key] ?? 0) > (f.peeked ?? 0);
export const hasNewFinds = (state: Pick<AppState, 'finds'>) => !!state.finds && Object.values(state.finds.got).some((t) => t > (state.finds!.peeked ?? 0));
export const markPeeked = (state: AppState, now: number): AppState => (hasNewFinds(state) ? { ...state, finds: { ...state.finds!, peeked: now } } : state);
