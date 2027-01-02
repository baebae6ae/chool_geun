/**
 * 업데이트 소식: 업데이트한 뒤 처음 켰을 때 한 번만 "이번에 새로 생긴 것"을 보여 준다.
 * 본 버전은 기기 저장소(state.whatsNew)에 남아서 다음부터는 뜨지 않는다. 앱·웹 모두 같다.
 * 새 소식은 NEWS 맨 위에 버전을 1 올려서 추가한다. 여러 버전을 건너뛰고 업데이트한 사람에게는
 * 못 본 버전의 소식을 모두 (새것부터) 보여 준다.
 */
import type { AppState } from './types';

export interface NewsItem {
  icon: string;
  text: string;
}

export const NEWS: { version: number; items: NewsItem[] }[] = [
  {
    version: 14,
    items: [
      { icon: '📒', text: '앱을 깜빡한 출근일도 번 돈과 작업물이 기록돼요. 월급은 앱을 안 켜도 들어오니까요. 이벤트는 앱을 켠 날에만 만나요' },
      { icon: '🕯️', text: '방에 진짜 빛이 들어요. 낮엔 햇살, 해 질 녘엔 노을, 밤엔 벽난로 불빛. 야경은 퇴근하고 보는 게 제맛이죠' },
    ],
  },
  {
    version: 13,
    items: [
      { icon: '🐹', text: '돈이 찰수록 번 돈 카드의 볼이 빵빵해져요. 꽉 차면 방에 동전을 툭 뱉고, 열 닢이 모이면 지폐가 돼요' },
      { icon: '💸', text: '안 보는 동안 쌓인 돈이 켤 때 한꺼번에 쏟아져요. 돈더미는 눌러도 돼요. 세는 건 친구가 할게요' },
      { icon: '🏃', text: '퇴근 10초 전부터 같이 세어 드려요. 그다음은 직접 보세요' },
    ],
  },
  {
    version: 12,
    items: [
      { icon: '🎒', text: '퇴근하면 가끔 뭔가 따라와요. 회사에 사는 작은 친구일 수도, 이상한 옷일 수도 있어요. 뭐가 나올지는 저도 몰라요' },
      { icon: '🧸', text: '따라온 친구는 방에서 같이 살아요. 누르면 한마디씩 해요 (꾸미기 → 친구)' },
      { icon: '🧹', text: '화면을 비웠어요. 꾸미기엔 가진 것만, 도감엔 이벤트만 있어요. 업적은 기록 탭 맨 아래로 이사했어요' },
    ],
  },
  {
    version: 11,
    items: [{ icon: '🐹', text: '앱 이름이 「월급 햄스터」로 바뀌었어요. 쌓아 둔 기록은 그대로예요' }],
  },
  {
    version: 10,
    items: [
      { icon: '🐉', text: '드래곤이 완전히 새로 왔어요. 오늘 열받은 일을 적으면 거대한 비석에 새겨져 떨어지고, 흑룡이 없애 줘요' },
      { icon: '🔥', text: '꾹 눌러 태우고, 긋고, 밟고, 날려 버리세요. 할 때마다 방식이 달라요' },
      { icon: '🪦', text: "또 적으면 'n번째 부활'로 돌아와요. 없앤 것들은 기록 탭에 남아요. 적은 말은 내 폰에만 저장돼요" },
    ],
  },
  {
    version: 9,
    items: [
      { icon: '💰', text: '번 돈이 방에 진짜로 쌓여요. 벌 때마다 동전이 짤랑, 모이면 지폐로! 퇴근하면 돈더미 위에 누워요' },
      { icon: '📌', text: '번 돈이 화면 맨 위에 딱 붙었어요. 다른 소식은 아래에 작게 접어 뒀어요' },
      { icon: '🎁', text: '갖고 싶은 걸 정하면 몇 시간 더 일해야 하는지 알려 줘요' },
      { icon: '🧸', text: '앱 전체가 복슬복슬한 친구들에게 어울리게 새 옷을 입었어요' },
      { icon: '🛋️', text: '사무실·도감·기록·꾸미기를 새로 꾸몄어요. 물건을 누르면 한마디씩 해요' },
    ],
  },
  {
    version: 8,
    items: [
      { icon: '🐹', text: '친구들 털이 복슬복슬해졌어요. 다섯 마리 전부, 모든 자세를 새로 그렸어요' },
      { icon: '🌱', text: "꾸미기 털 색상에 '타고난 색'이 생겼어요" },
    ],
  },
  {
    version: 7,
    items: [
      { icon: '💸', text: '월급날엔 다이어리 연출이 나와요. 월급이 들어오고… 30분 뒤…' },
      { icon: '🕕', text: '"어제 몇 시에 퇴근했어요?" 팝업 대신, 야근한 날만 홈에서 바로 고쳐요' },
      { icon: '🥤', text: '사이다 날리기 대사를 80개 전부 새로 썼어요' },
    ],
  },
  {
    version: 6,
    items: [
      { icon: '📮', text: '겪은 썰이나 어이없는 대화를 제보하면 각색해서 앱에 실어 드려요 (설정 → 제보·응원)' },
      { icon: '☕', text: '재밌게 쓰고 계시다면 커피 한 잔으로 개발자를 응원할 수 있어요' },
    ],
  },
  {
    version: 5,
    items: [
      { icon: '🐉', text: '회사 다 부숴버리고 싶을 땐 홈의 「드래곤 변신하기」! 할 때마다 다른 장면과 엔딩' },
      { icon: '🎃', text: '이벤트 아이템은 꾸미기에서 바로 「써 보기」, 받는 날엔 알림도 떠요' },
    ],
  },
  {
    version: 4,
    items: [
      { icon: '🍿', text: '썰 극장에 새 썰이 잔뜩 들어왔어요 (총 33편)' },
      { icon: '🚽', text: '화장실 · 복사실 · 바닷가 · 내 방 무대도 새로 생겼어요' },
    ],
  },
  {
    version: 3,
    items: [
      { icon: '🎬', text: '퇴근하면 홈 화면에 「오늘의 썰」이 도착해요. 직장인 썰을 짧은 애니메이션으로!' },
    ],
  },
  {
    version: 2,
    items: [
      { icon: '🐰', text: '토끼가 귀가 쫑긋 선 일반 토끼로 바뀌었어요' },
      { icon: '❔', text: '출근 50일을 채우면 히든 캐릭터가 열려요' },
    ],
  },
  {
    version: 1,
    items: [
      { icon: '🥤', text: "근무 중 어이없는 대화가 오면 '사이다 날리기!'로 쾅!" },
      { icon: '📵', text: "퇴근 후 가짜 업무 연락은 '읽씹하기!'" },
      { icon: '📱', text: '홈 화면 위젯: 앱을 안 열어도 퇴근까지 남은 시간' },
      { icon: '🛋️', text: "주말·저녁 일과와 쉬는 날에도 쌓이는 '누워서 번 돈'" },
      { icon: '💕', text: '쓰다듬기 친밀도, 방 안 물건 누르기' },
      { icon: '🎃', text: '계절 이벤트 한정 아이템과 업적 메달' },
      { icon: '🏢', text: '사무실 결과물이 파트별로 바뀌어 휴일·연차에도 끊기지 않아요' },
    ],
  },
];

export const WHATS_NEW_VERSION = Math.max(...NEWS.map((n) => n.version));

/** 이 기기에서 아직 못 본 소식 (새것부터) */
export function unseenNews(state: AppState): NewsItem[] {
  const seen = state.whatsNew ?? 0;
  return NEWS.filter((n) => n.version > seen).flatMap((n) => n.items);
}

/** 이 기기에서 아직 이번 소식을 못 봤는지 (처음 설정 중인 새 사용자는 제외) */
export function whatsNewPending(state: AppState): boolean {
  return !!state.settings && (state.whatsNew ?? 0) < WHATS_NEW_VERSION;
}

/** 이번 소식을 본 것으로 기록 (새로 시작한 사용자도 이걸로 기록해서 지난 소식이 뜨지 않게 한다) */
export function markWhatsNewSeen(state: AppState): AppState {
  return (state.whatsNew ?? 0) >= WHATS_NEW_VERSION ? state : { ...state, whatsNew: WHATS_NEW_VERSION };
}
