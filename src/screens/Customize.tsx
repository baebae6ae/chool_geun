import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DeskBack, DeskFront, Floor, Window } from '../components/habitat/props';
import { HamsterSprite, type FrontAction } from '../components/hamster/HamsterSprite';
import { TabIcon } from '../components/TabIcon';
import {
  BACKGROUNDS, COLORS, DECOS, GLASSES_UNLOCK, HANDS, HATS, isUnlocked, OUTFITS, SPECIES, unlockProgress, unlockText,
  type CatalogItem, type Unlock,
} from '../domain/customization';
import { dateKey } from '../domain/date';
import { playerProgress } from '../domain/engine';
import { activeSeason, daysUntilSeason, nextSeasonItem, seasonDays, seasonRangeText, SEASON_BY_ID } from '../domain/seasons';
import type { AppState, Customization } from '../domain/types';
import { buzz } from '../haptics';
import { now as clockNow } from '../store';

type Patch = Partial<Customization>;
type Cat = 'species' | 'color' | 'hat' | 'outfit' | 'hand' | 'desk' | 'bg';
const CATS: { id: Cat; label: string }[] = [
  { id: 'species', label: '친구' },
  { id: 'color', label: '털' },
  { id: 'hat', label: '머리' },
  { id: 'outfit', label: '옷' },
  { id: 'hand', label: '손' },
  { id: 'desk', label: '책상' },
  { id: 'bg', label: '방' },
];

/** 갈아입힐 때 하는 말 */
const SAY: Record<Cat | 'none' | 'random' | 'try', string[]> = {
  species: ['오늘부터 제가 출근할게요.', '교대 근무예요. 인수인계는 없어요.', '저 골랐죠? 안목 있네요.'],
  color: ['염색했어요. 회사에는 비밀이에요.', '털 색 바꾼다고 일이 줄진 않네요.', '이 색, 저니까 소화하는 거예요.'],
  hat: ['머리가 무거워요. 일 때문은 아니에요.', '이거 쓰고 회의 들어가도 돼요?', '잘 어울리죠? 알아요.'],
  outfit: ['꾸민 듯 안 꾸민 듯. 꾸몄어요.', '이 옷 입고 야근은 못 해요.', '새 옷이에요. 간식 묻히면 안 되는데.'],
  hand: ['일하는 척하기 딱 좋네요.', '들고만 있을게요. 쓰는 건 아니에요.', '바빠 보이죠? 작전이에요.'],
  desk: ['책상은 꾸몄으니까 일은 내일부터.', '자리가 좋아지면 일이 잘 될까요? 아니요.', '예쁘다. 이제 앉기 싫어요.'],
  bg: ['이사했어요. 짐은 누가 옮겼죠?', '여기도 회사예요? 실망이에요.', '전망 좋다. 월세는 안 낼게요.'],
  none: ['역시 자연스러운 게 최고죠.', '홀가분해요. 퇴근도 이렇게 하고 싶다.'],
  random: ['이게… 최선이에요?', '저를 장난감으로 보는 거죠?', '눈 감고 골랐어요? 저도 감을래요.', '의외로 괜찮은데요. 분하다.'],
  try: ['입어만 보는 거예요. 아직 제 거 아니에요.', '사 주세요. 아니, 출근해 주세요.', '갖고 싶죠? 저도요.'],
};
const any = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const HAPPY: FrontAction[] = ['cheer', 'wave', 'smug', 'tongue', 'hipsway'];

/** 꾸미기: 위에는 늘 내 캐릭터, 아래에서 골라 바로 입혀 본다. 잠긴 것도 입어는 볼 수 있다 */
export function Customize({ state, onChange }: { state: AppState; onChange: (c: Customization) => void }) {
  const p = playerProgress(state);
  const c = state.custom;
  const [cat, setCat] = useState<Cat>('species');
  const [trying, setTrying] = useState<{ key: string; patch: Patch; unlock: Unlock } | null>(null);
  const [say, setSay] = useState<{ n: number; text: string; action: FrontAction } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const shown = trying ? { ...c, ...trying.patch } : c;

  const talk = (kind: keyof typeof SAY, action = any(HAPPY)) => {
    setSay((s) => ({ n: (s?.n ?? 0) + 1, text: any(SAY[kind]), action }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSay(null), 3600);
  };
  const wear = (patch: Patch, kind: keyof typeof SAY = cat) => {
    setTrying(null);
    buzz(12);
    talk(kind);
    onChange({ ...c, ...patch });
  };
  const pickCat = (id: Cat) => {
    setCat(id);
    setTrying(null);
    setSay(null);
    // 목록을 내려 둔 채로 바꾸면 새 목록의 처음부터 보이게
    window.scrollTo(0, Math.min(window.scrollY, 60));
  };
  const open = (u: Unlock) => isUnlocked(u, p);
  const random = () => {
    const from = <T extends string>(l: CatalogItem<T>[]) => any(l.filter((i) => open(i.unlock))).id;
    wear({ color: from(COLORS), hat: from(HATS), outfit: from(OUTFITS), hand: from(HANDS), deco: from(DECOS), glasses: open(GLASSES_UNLOCK) && Math.random() < 0.4 }, 'random');
  };

  const tile = (key: string, label: string, on: boolean, patch: Patch, unlock: Unlock, art: ReactNode, opt: { hidden?: boolean; none?: boolean } = {}) => {
    const has = open(unlock);
    const masked = !!opt.hidden && !has;
    const pr = has ? null : unlockProgress(unlock, p);
    return (
      <button
        key={key}
        type="button"
        className={`wear ${on && !trying ? 'on' : ''} ${has ? '' : 'locked'} ${masked ? 'masked' : ''} ${trying?.key === key ? 'trying' : ''}`}
        aria-pressed={on}
        aria-label={masked ? '히든' : has ? label : `${label}, 잠김: ${unlockText(unlock)}`}
        onClick={() => {
          if (has) return wear(patch, opt.none ? 'none' : cat);
          if (!masked) talk('try', 'think');
          setTrying({ key, patch: masked ? {} : patch, unlock });
        }}
      >
        <span className="wear-art">{art}</span>
        <b>{masked ? '???' : label}</b>
        {pr && <span className="wear-lock"><i style={{ width: `${pr.k * 100}%` }} /></span>}
      </button>
    );
  };
  const wearing = (patch: Patch) => <HamsterSprite custom={{ ...c, ...patch }} pose={{ pose: 'front', action: 'idle' }} still />;
  const desk = (patch: Patch, x = 50) => <span className="wear-desk"><DeskFront x={x} custom={{ ...c, laptop: false, mug: false, deco: 'none', ...patch }} /></span>;
  const list = <T extends string>(items: CatalogItem<T>[], value: T, patch: (id: T) => Patch, art = (id: T) => wearing(patch(id))) =>
    // 가진 것을 앞에, 잠긴 것은 가까운 순으로
    [...items]
      .sort((a, b) => Number(open(b.unlock)) - Number(open(a.unlock)) || (open(a.unlock) ? 0 : unlockProgress(b.unlock, p).k - unlockProgress(a.unlock, p).k))
      .map((i) => tile(i.id, i.label, value === i.id, patch(i.id), i.unlock, art(i.id), { hidden: i.hidden, none: i.id === 'none' }));

  const pr = trying && unlockProgress(trying.unlock, p);
  return (
    <div className="screen cz">
      <header className="screen-head">
        <h1><TabIcon id="custom" /> 꾸미기</h1>
        <button type="button" className="mini-btn" onClick={random}>🎲 아무거나</button>
      </header>

      <div className="cz-top">
        <div className="habitat cz-stage" data-bg={shown.bg ?? 'default'}>
          <Window x={62} now={clockNow()} />
          <Floor />
          <div className="cz-me">
            <HamsterSprite custom={shown} pose={{ pose: 'front', action: say?.action ?? 'idle' }} />
          </div>
          <div className="cz-desk">
            <DeskBack x={60} />
            <div className="cz-sitter"><HamsterSprite custom={shown} pose={{ pose: 'front', action: 'type' }} className="no-shadow" /></div>
            <DeskFront x={60} custom={shown} />
          </div>
          {say && <p key={say.n} className="cz-say" role="status">{say.text}</p>}
          {trying && pr && (
            <div className="cz-try">
              <span>
                <b>{unlockText(trying.unlock).replace(/ 벌기$/, '')}</b>{trying.unlock.kind === 'earned' ? ' 벌면' : '하면'} 내 거
              </span>
              {pr.text && <em>{pr.text}</em>}
              <button type="button" onClick={() => setTrying(null)}>벗기</button>
            </div>
          )}
        </div>
        <div className="cz-tabs" role="tablist" aria-label="꾸미기 종류">
          {CATS.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={cat === x.id} className={cat === x.id ? 'on' : ''} onClick={() => pickCat(x.id)}>
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <div className="wear-grid" key={cat}>
        {cat === 'species' && list(SPECIES, c.species ?? 'hamster', (species) => ({ species }))}
        {cat === 'color' && list(COLORS, c.color, (color) => ({ color }))}
        {cat === 'hat' && (
          <>
            {tile('glasses', c.glasses ? '안경 벗기' : '안경', c.glasses, { glasses: !c.glasses }, GLASSES_UNLOCK, wearing({ glasses: true, hat: 'none' }))}
            {list(HATS, c.hat, (hat) => ({ hat }))}
          </>
        )}
        {cat === 'outfit' && list(OUTFITS, c.outfit, (outfit) => ({ outfit }))}
        {cat === 'hand' && list(HANDS, c.hand, (hand) => ({ hand }))}
        {cat === 'desk' && (
          <>
            {tile('laptop', c.laptop ? '노트북 치우기' : '노트북', c.laptop, { laptop: !c.laptop }, { kind: 'default' }, desk({ laptop: true }, 32))}
            {tile('mug', c.mug ? '머그컵 치우기' : '머그컵', c.mug, { mug: !c.mug }, { kind: 'default' }, desk({ mug: true }, 4))}
            {list(DECOS, c.deco, (deco) => ({ deco }), (deco) => desk({ deco }))}
          </>
        )}
        {cat === 'bg' && list(BACKGROUNDS, c.bg ?? 'default', (bg) => ({ bg }), (bg) => <span className="habitat wear-room" data-bg={bg}><Floor /></span>)}
      </div>

      {(cat === 'hat' || cat === 'outfit' || cat === 'desk') && <SeasonNote state={state} />}
    </div>
  );
}

/** 계절 이벤트: 지금(또는 곧) 받을 수 있는 한정 아이템 안내와 출석 도장 */
function SeasonNote({ state }: { state: AppState }) {
  const key = dateKey(clockNow());
  const now = activeSeason(key);
  const soon = daysUntilSeason(key);
  const event = now?.event ?? (soon && soon.days <= 21 ? soon.event : null);
  if (!event) return null;
  const days = now ? seasonDays(state)[event.id] : 0;
  const next = now && nextSeasonItem(state, event.id);
  return (
    <section className="card season-card">
      <div className="card-label">
        {event.emoji} {SEASON_BY_ID[event.id].name} 한정 <small>{seasonRangeText(event)}</small>
      </div>
      <ol className="season-stamps" aria-label={`이벤트 기간에 ${days}일 접속`}>
        {Array.from({ length: Math.max(...event.items.map((i) => i.days)) }, (_, k) => {
          const prize = event.items.find((i) => i.days === k + 1);
          const done = days > k;
          return (
            <li key={k} className={`${done ? 'done' : ''} ${prize ? 'prize' : ''}`}>
              {prize ? (done ? prize.emoji : '🎁') : done ? '🐾' : k + 1}
            </li>
          );
        })}
      </ol>
      <p className="muted small">
        {!now ? `${soon!.days}일 뒤에 시작해요. 기간 중에 앱을 켜면 한정 아이템을 받아요.` : next ? `${next.remaining}일 더 켜면 「${next.item.label}」을 받아요.` : '한정 아이템을 다 받았어요!'}
      </p>
    </section>
  );
}
