/**
 * 방에 쌓이는 돈: 오늘 번 돈을 동전과 지폐로 바꾼다.
 * 동전 10개가 모이면 지폐 1장. 방에 있는 걸 다 세면 (동전 한 닢 단위까지) 정확히 오늘 번 돈이다.
 * 하루치가 너무 많거나 적어 보이지 않게, 하루에 버는 돈에 맞춰 지폐 단위를 고른다.
 */
export type NoteUnit = 1_000 | 5_000 | 10_000 | 50_000;
const UNITS: NoteUnit[] = [1_000, 5_000, 10_000, 50_000];
/** 방에 놓는 지폐 수의 한도 (이보다 많아지면 더 큰 지폐로) */
export const MAX_NOTES = 170;

export function noteUnit(dayTotal: number): NoteUnit {
  return UNITS.find((u) => dayTotal / u <= MAX_NOTES) ?? 50_000;
}

export interface Pile {
  unit: NoteUnit;
  notes: number;
  coins: number;
}

export function pileOf(earned: number, dayTotal: number): Pile {
  const unit = noteUnit(Math.max(earned, dayTotal));
  const c = Math.floor(Math.max(0, earned) / (unit / 10) + 1e-9);
  return { unit, notes: Math.min(MAX_NOTES * 2, Math.floor(c / 10)), coins: c % 10 };
}

export interface Slot {
  x: number;
  y: number;
  /** 기울기 (도) */
  r: number;
}
const rand = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** i번째 지폐가 놓이는 자리 (가운데 바닥이 0,0 · 위가 +). 많아질수록 넓고 높아지는 언덕 모양 */
export const PILE_W = 82;
export const PILE_H = 40;
export function noteSlot(i: number): Slot {
  const g = Math.sqrt((i + 1) / 145);
  const w = Math.min(1.12, 0.34 + 0.66 * g) * PILE_W;
  const u = (rand(i) + rand(i + 500) * 0.6) / 1.6;
  const k = (u * 2 - 1) * (1 + 0.12 * rand(i + 900));
  const h = pileHeight(i + 1) * Math.max(0, 1 - k * k);
  return { x: k * w, y: h * (0.82 + 0.18 * rand(i + 77)), r: (rand(i + 40) - 0.5) * 46 - k * 22 };
}
/** 지폐가 n장일 때 가운데 높이(px) */
export function pileHeight(n: number): number {
  return Math.min(1.12, Math.sqrt(Math.max(0, n) / 145)) * PILE_H;
}
/** 아직 지폐가 못 된 동전 자리 (바닥 앞쪽) */
export function coinSlot(i: number): Slot {
  const order = [4, 6, 2, 8, 1, 9, 3, 7, 0, 5][i % 10];
  return { x: (order - 4.6) * 16 + (rand(i + 13) - 0.5) * 8, y: rand(i + 31) * 7, r: (rand(i + 3) - 0.5) * 24 };
}

const UNIT_NAME: Record<NoteUnit, string> = { 1_000: '천 원', 5_000: '오천 원', 10_000: '만 원', 50_000: '오만 원' };
const PILE_LINES = ['세다가 해 지겠네. 아, 해 지면 퇴근이지?', '만지지 마요. 닳아요', '이거 다 제가 번 거예요. 아마도', '돈 냄새 킁킁… 좋다', '여기 누우면 허리가 싹 나아요'];
/** 일하다 말고 돈더미에 올라갔을 때 */
export const MONEY_LINES = ['잔액 확인 중이에요. 방해 금지', '이 맛에 출근하죠. 이 맛 아니면 안 하고요', '제 돈이에요. 쳐다만 보세요', '음~ 푹신해. 역시 돈방석', '땀 냄새 아니고 돈 냄새예요'];
/** 돈더미를 눌렀을 때: 몇 장인지 세어 주고 한마디 */
export function pileLine(p: Pile, rnd: () => number = Math.random): string {
  const coins = p.coins ? ` 동전 ${p.coins}닢` : '';
  const count = p.notes ? `${UNIT_NAME[p.unit]}짜리 ${p.notes}장${coins}!` : `동전 ${p.coins}닢…!`;
  return p.notes < 3 ? `${count} 아직 바닥이 다 보여요` : `${count} ${PILE_LINES[Math.floor(rnd() * PILE_LINES.length)]}`;
}
