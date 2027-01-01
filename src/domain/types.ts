export type Rarity = 'COMMON' | 'UNCOMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

/** 하루의 근무 스케줄 (HH:mm). 기록마다 스냅샷으로 저장해 설정을 바꿔도 과거 기록이 변하지 않게 한다. */
export interface Schedule {
  workStart: string;
  workEnd: string;
  lunchStart: string;
  lunchEnd: string;
}

/** 기획서 17. User */
export interface Settings extends Schedule {
  /** 월급 (원) — 월급으로 입력할 때 */
  salary: number;
  /** 연봉으로 입력할지 월급으로 입력할지 (없으면 월급 — 예전 기록 호환) */
  payMode?: 'annual' | 'monthly';
  /** 연봉 (세전, 원) */
  annualSalary?: number;
  /** 부양가족 수 (본인 포함) */
  dependents?: number;
  /** 월 비과세 식대 (원) */
  mealAllowance?: number;
  /** 연봉에 퇴직금 포함 */
  severanceIncluded?: boolean;
  /** 사용자가 직접 고친 세후 월급 (없으면 자동 계산) */
  netOverride?: number | null;
  /** 번 돈을 세전으로 보기 */
  showGross?: boolean;
  /** 급여일 (1~31) */
  payday: number;
  /** 월 근무일수 */
  monthWorkDays: number;
  /** 주말 근무 여부 */
  weekendWork: boolean;
  /** 공휴일엔 쉰다 (없으면 쉼) */
  holidaysOff?: boolean;
  /** 날짜별로 직접 정한 쉬는 날(연차·회사 휴무·임시공휴일) / 출근하는 날 */
  dayOverrides?: Record<string, 'off' | 'on'>;
  /** 임금 방식: 야근하면 수당(1.5배)을 받는지, 포괄임금제라 추가 수당이 없는지 (없으면 수당 지급) */
  wageType?: 'overtime' | 'inclusive';
  /** 어제 몇 시에 퇴근했는지 물어보기 (없으면 물어봄) */
  askLeftTime?: boolean;
  hamsterName: string;
  /** 브라우저 알림 사용 */
  notifications: boolean;
}

/** natural: 종마다 다른 타고난 색 */
export type HamsterColor = 'natural' | 'golden' | 'white' | 'gray' | 'choco' | 'cream' | 'silver';
/** 머리 위: 사무용품 */
export type HatId = 'none' | 'headset' | 'postit' | 'cup' | 'stapler' | 'mouse' | 'eraser' | 'tape' | 'pumpkin' | 'witch' | 'santa' | 'antlers' | 'partyhat' | 'sunband' | 'bokgeon' | 'toupee' | 'egg' | 'cone' | 'plunger';
/** 몸: 업무복·사무용품 */
export type OutfitId = 'none' | 'tie' | 'suit' | 'cardigan' | 'badge' | 'bubble' | 'box' | 'skeleton' | 'scarf' | 'sash' | 'hanbok' | 'onigiri' | 'toast';
/** 손에 든 것 */
export type HandId = 'none' | 'pencil' | 'highlighter' | 'calculator' | 'stamp' | 'leek' | 'fish';
export type DecoId = 'none' | 'plant' | 'doll' | 'cactus' | 'cake' | 'sunflower' | 'lantern' | 'jackolantern' | 'tree' | 'tteokguk' | 'bokjumeoni' | 'kite';
export type RoomBg = 'default' | 'cafe' | 'garden' | 'camp';

export type Species = 'hamster' | 'rabbit' | 'bird' | 'cat' | 'lop';

export interface Customization {
  /** 캐릭터 (없으면 햄스터) */
  species?: Species;
  color: HamsterColor;
  glasses: boolean;
  hat: HatId;
  outfit: OutfitId;
  hand: HandId;
  laptop: boolean;
  mug: boolean;
  deco: DecoId;
  /** 서식지 배경 (없으면 기본) */
  bg?: RoomBg;
  /** 방에 데려다 둔 작은 친구들 (최대 3) */
  pals?: string[];
}

export interface Finds {
  got: Record<string, number>;
  /** 마지막으로 뽑기를 한 출근일 */
  last: string;
  /** 연달아 허탕 친 날 수 */
  dry: number;
  /** 얻었다고 아직 말 안 한 것 */
  fresh?: string[];
  /** 꾸미기를 마지막으로 본 시각 (그 뒤에 얻은 것엔 NEW) */
  peeked?: number;
}

export interface GachaDraw {
  eventId: string;
  /** 발생 예정 시각 (epoch ms) */
  at: number;
  /** 발생 시각이 지나 도감에 반영됨 */
  obtained: boolean;
  /** 사용자가 팝업을 확인함 */
  seen: boolean;
}

/** 기획서 17. DailyWork (+ 일일 기록에 필요한 값) */
export interface DailyWork {
  date: string;
  season: number;
  /** 시즌 내 작업물 인덱스 (0~19) */
  workItemIndex: number;
  schedule: Schedule;
  /** 시간당 급여 (그날 기준) */
  hourly: number;
  /** 오늘 처음 앱을 연 시각 */
  openedAt: number;
  /** 퇴근 처리된 시각 (자동이면 퇴근시간) */
  endTime: number | null;
  progress: number;
  completed: boolean;
  clockedOut: boolean;
  /** 퇴근시간 전에 직접 퇴근함 */
  early: boolean;
  earned: number;
  workedMs: number;
  gacha: GachaDraw[];
  comment: string;
  /** 퇴근 연출을 이미 봤는지 */
  celebrated: boolean;
  /** 앱을 안 연 출근일을 나중에 채운 기록 (번 돈과 작업물만 있고 이벤트는 없다) */
  auto?: boolean;
  /** 실제로 퇴근한 시각 (HH:mm) — 야근 기록 */
  leftAt?: string | null;
  /** 퇴근 시각을 물어봤거나 기록했는지 */
  leftAsked?: boolean;
  /** 야근한 시간 (ms) */
  overtimeMs?: number;
  /** 야근으로 실제 더 받은 돈 (수당 지급 방식) */
  overtimePay?: number;
  /** 야근을 했지만 못 받은 돈 = 벌었어야 할 돈 (포괄임금제) */
  overtimeOwed?: number;
  /** 오늘의 한 줄 일기 (사용자가 남긴 기분·메모) */
  diary?: Diary;
}

export interface Diary {
  mood?: string;
  memo?: string;
}

/** 기획서 17. Collection */
export interface CollectionEntry {
  firstObtainedAt: number;
  count: number;
}

/** 갖고 싶은 것 아이콘 */
export type GoalIcon = 'gift' | 'earbuds' | 'phone' | 'shoes' | 'bag' | 'plane' | 'game' | 'food';
export interface Goal {
  name: string;
  price: number;
  icon: GoalIcon;
  /** 정한 시각 */
  at: number;
  /** 정했을 때까지 번 돈 전부 (그 뒤에 번 돈만 친다) */
  base: number;
}

export interface AppState {
  version: 1;
  /** 마지막으로 앱을 켠 날. 이날과 오늘 사이의 출근일을 채운다 (이 값이 생기기 전의 빈 날은 그대로 둔다) */
  seenOn?: string;
  /** 기기별 랜덤 시드 — 날짜와 합쳐 가챠 스케줄을 결정적으로 만든다 */
  seed: number;
  settings: Settings | null;
  custom: Customization;
  days: Record<string, DailyWork>;
  collection: Record<string, CollectionEntry>;
  /** 하루 최대 3회 알림 제한용 */
  notif: { date: string; count: number };
  /** 친밀도: 쓰다듬고 간식 줄수록 쌓이는 하트 (하루 최대 10개) */
  bond?: { hearts: number; today?: { date: string; n: number } };
  /** 누적 기록 (업적용) */
  stats?: { pet?: number; feed?: number; hug?: number; ignored?: number; chatWins?: number; dragon?: number; escapes?: number; paydays?: number; things?: Partial<Record<'window' | 'clock' | 'wheel' | 'nest' | 'desk', number>> };
  /** (없어진 기능: 놀러 온 손님. 예전 기록을 읽을 때만 남아 있다) */
  visitors?: Partial<Record<Species, { first: number; count: number }>>;
  /** 평일 저녁 가짜 업무 연락을 읽씹한 날 */
  evening?: Record<string, { readAt: number }>;
  /** 썰 극장: 본 썰(처음 본 시각)과 날짜별 오늘의 썰 */
  stories?: { seen?: Record<string, number>; days?: Record<string, string> };
  /** 히든 캐릭터가 열렸다고 알려 준 시각 */
  revealed?: { lop?: number };
  /** 이 기기에서 이미 본 업데이트 소식 버전 */
  whatsNew?: number;
  /** 근무 중 어이없는 대화에 사이다를 날린 날 */
  chat?: Record<string, { doneAt: number }>;
  /** Play 별점 창을 띄운 횟수와 마지막 시각 */
  reviewAsk?: { count: number; last: number };
  /** 개발자 응원(후원) 기록: 고마워서 남겨 둔다 (도감 후원자 배지) */
  support?: { count: number; first: number; last: number };
  /** 보낸 제보 수 */
  reports?: number;
  /** 달성한 업적 (id → 처음 달성한 시각) */
  achievements?: Record<string, number>;
  /** 계절 이벤트 기간에 앱을 켠 날짜들 (`이벤트:연도` → 날짜 목록) */
  seasons?: Record<string, string[]>;
  /** 쉬는 날의 휴일 이벤트 (그날 앱을 열었을 때 정해진다) */
  holidays?: Record<string, { gacha: GachaDraw[] }>;
  /** 희귀 행동을 처음 목격한 시각 */
  rare?: Partial<Record<string, number>>;
  /** 월급날 축하를 본 날짜 */
  paydaySeen?: string;
  /** (없어진 기능: 퇴근 탈출) */
  escapes?: Partial<Record<string, { date: string }>>;
  /** 집 업그레이드 연출을 본 단계 */
  houseSeen?: number;
  /** 월급날 다이어리 본 편 */
  paydayEps?: Partial<Record<string, { date: string }>>;
  /** 드래곤이 없애 준 것들 (이 기기에만 남는다) */
  burned?: Record<string, { text: string; count: number; first: number; last: number; way: 'fire' | 'claw' | 'stomp' | 'tail' }>;
  /** 출근하다 얻은 것: `종류:id` → 얻은 시각 (domain/finds.ts) */
  finds?: Finds;
  /** 갖고 싶은 것 (하나만) */
  goal?: Goal;
  /** 다 벌어서 산 것 */
  goalsDone?: { name: string; price: number; icon: GoalIcon; at: number }[];
  /** 지금 야근 중 (야근하기를 누른 뒤 진짜 퇴근을 누르기 전) */
  overtime?: { date: string; startedAt: number };
}
