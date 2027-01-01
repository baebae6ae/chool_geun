import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DeskBack, DeskFront, Floor, Window } from '../components/habitat/props';
import { HamsterSprite, type FrontAction } from '../components/hamster/HamsterSprite';
import { PalImg } from '../components/PalImg';
import { artUrl } from '../components/Art';
import { TabIcon } from '../components/TabIcon';
import {
  BACKGROUNDS, COLORS, DECOS, GLASSES_UNLOCK, HANDS, HATS, OUTFITS, SPECIES,
  type CatalogItem,
} from '../domain/customization';
import { dateKey } from '../domain/date';
import { playerProgress } from '../domain/engine';
import { isNewFind, MAX_PALS, owns, type Slot } from '../domain/finds';
import { PAL_BY_ID, PALS } from '../domain/pals';
import { activeSeason, daysUntilSeason, nextSeasonItem, seasonDays, seasonRangeText, SEASON_BY_ID } from '../domain/seasons';
import type { AppState, Customization } from '../domain/types';
import { buzz } from '../haptics';
import { now as clockNow } from '../store';

type Patch = Partial<Customization>;
type Cat = 'species' | 'pal' | 'color' | 'hat' | 'outfit' | 'hand' | 'desk' | 'bg';
const CATS: { id: Cat; label: string }[] = [
  { id: 'species', label: '나' },
  { id: 'pal', label: '친구' },
  { id: 'color', label: '털' },
  { id: 'hat', label: '머리' },
  { id: 'outfit', label: '옷' },
  { id: 'hand', label: '손' },
  { id: 'desk', label: '책상' },
  { id: 'bg', label: '방' },
];

const SLOT_CAT: Record<Slot, Cat> = { pal: 'pal', hat: 'hat', glasses: 'hat', outfit: 'outfit', hand: 'hand', deco: 'desk', color: 'color', bg: 'bg' };

/** 갈아입힐 때 하는 말 */
const SAY: Record<Cat | 'none' | 'random', string[]> = {
  species: ['오늘부터 제가 출근할게요.', '교대 근무예요. 인수인계는 없어요.', '저 골랐죠? 안목 있네요.'],
  color: ['염색했어요. 회사에는 비밀이에요.', '털 색 바꾼다고 일이 줄진 않네요.', '이 색, 저니까 소화하는 거예요.'],
  hat: ['머리가 무거워요. 일 때문은 아니에요.', '이거 쓰고 회의 들어가도 돼요?', '잘 어울리죠? 알아요.'],
  outfit: ['꾸민 듯 안 꾸민 듯. 꾸몄어요.', '이 옷 입고 야근은 못 해요.', '새 옷이에요. 간식 묻히면 안 되는데.'],
  hand: ['일하는 척하기 딱 좋네요.', '들고만 있을게요. 쓰는 건 아니에요.', '바빠 보이죠? 작전이에요.'],
  desk: ['책상은 꾸몄으니까 일은 내일부터.', '자리가 좋아지면 일이 잘 될까요? 아니요.', '예쁘다. 이제 앉기 싫어요.'],
  bg: ['이사했어요. 짐은 누가 옮겼죠?', '여기도 회사예요? 실망이에요.', '전망 좋다. 월세는 안 낼게요.'],
  none: ['역시 자연스러운 게 최고죠.', '홀가분해요. 퇴근도 이렇게 하고 싶다.'],
  random: ['이게… 최선이에요?', '저를 장난감으로 보는 거죠?', '눈 감고 골랐어요? 저도 감을래요.', '의외로 괜찮은데요. 분하다.'],
  pal: ['쟤도 월급 받아요?', '제 자리 뺏으면 안 돼요.', '회사에 저런 애도 있었어요?'],
};
const any = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const HAPPY: FrontAction[] = ['cheer', 'wave', 'smug', 'tongue', 'hipsway'];

/** 꾸미기: 위에는 늘 내 캐릭터, 아래에는 가진 것만. 아직 못 얻은 것은 있는지도 안 알려 준다 */
export function Customize({ state, onChange }: { state: AppState; onChange: (c: Customization) => void }) {
  const p = playerProgress(state);
  const c = state.custom;
  const [cat, setCat] = useState<Cat>('species');
  const [say, setSay] = useState<{ n: number; text: string; action: FrontAction } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const talk = (kind: keyof typeof SAY, action = any(HAPPY)) => {
    setSay((s) => ({ n: (s?.n ?? 0) + 1, text: any(SAY[kind]), action }));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSay(null), 3600);
  };
  const wear = (patch: Patch, kind: keyof typeof SAY = cat) => {
    buzz(12);
    talk(kind);
    onChange({ ...c, ...patch });
  };
  const pickCat = (id: Cat) => {
    setCat(id);
    setSay(null);
    // 목록을 내려 둔 채로 바꾸면 새 목록의 처음부터 보이게
    window.scrollTo(0, Math.min(window.scrollY, 60));
  };
  const has = (slot: Slot | 'species') => (i: CatalogItem<string>) => owns(state, p, slot, i.id, i.unlock);
  const glasses = owns(state, p, 'glasses', 'on', GLASSES_UNLOCK);
  const random = () => {
    const from = <T extends string>(slot: Slot, l: CatalogItem<T>[]) => any(l.filter(has(slot))).id;
    wear({ color: from('color', COLORS), hat: from('hat', HATS), outfit: from('outfit', OUTFITS), hand: from('hand', HANDS), deco: from('deco', DECOS), glasses: glasses && Math.random() < 0.4 }, 'random');
  };

  const tile = (key: string, label: string, on: boolean, patch: Patch, art: ReactNode, opt: { none?: boolean; isNew?: boolean } = {}) => (
    <button key={key} type="button" className={`wear ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => wear(patch, opt.none ? 'none' : cat)}>
      {opt.isNew && <i className="wear-new">NEW</i>}
      <span className="wear-art">{art}</span>
      <b>{label}</b>
    </button>
  );
  const wearing = (patch: Patch) => <HamsterSprite custom={{ ...c, ...patch }} pose={{ pose: 'front', action: 'idle' }} still />;
  const desk = (patch: Patch, x = 50) => <span className="wear-desk"><DeskFront x={x} custom={{ ...c, laptop: false, mug: false, deco: 'none', ...patch }} /></span>;
  const newOf = (slot: Slot | 'species', id: string) => isNewFind(state.finds, `${slot}:${id}`);
  const list = <T extends string>(slot: Slot | 'species', items: CatalogItem<T>[], value: T, patch: (id: T) => Patch, art = (id: T) => wearing(patch(id))) =>
    // 새로 얻은 것을 앞에
    items
      .filter(has(slot))
      .sort((a, b) => Number(newOf(slot, b.id)) - Number(newOf(slot, a.id)))
      .map((i) => tile(i.id, i.label, value === i.id, patch(i.id), art(i.id), { none: i.id === 'none', isNew: newOf(slot, i.id) }));

  const pals = (c.pals ?? []).filter((id) => PAL_BY_ID[id]);
  const myPals = PALS.filter((x) => state.finds?.got[`pal:${x.id}`] !== undefined).sort((a, b) => Number(newOf('pal', b.id)) - Number(newOf('pal', a.id)));
  // 누르면 방에 오고, 다시 누르면 간다. 자리가 차면 제일 먼저 온 친구가 비켜 준다
  const callPal = (id: string) => ({ pals: pals.includes(id) ? pals.filter((x) => x !== id) : [...pals, id].slice(-MAX_PALS) });

  return (
    <div className="screen cz">
      <header className="screen-head">
        <h1><TabIcon id="custom" /> 꾸미기</h1>
        <button type="button" className="mini-btn" onClick={random}>🎲 아무거나</button>
      </header>

      <div className="cz-top">
        <div className="habitat cz-stage" data-bg={c.bg ?? 'default'}>
          <img className="wall-light" src={artUrl('wall-light')} alt="" aria-hidden />
          <Window x={62} now={clockNow()} />
          <Floor />
          <div className="cz-me">
            <HamsterSprite custom={c} pose={{ pose: 'front', action: say?.action ?? 'idle' }} />
          </div>
          <div className="cz-desk">
            <DeskBack x={60} />
            <div className="cz-sitter"><HamsterSprite custom={c} pose={{ pose: 'front', action: 'type' }} className="no-shadow" /></div>
            <DeskFront x={60} custom={c} />
          </div>
          <div className="cz-pals">{pals.map((id) => <span key={id}><PalImg id={id} /></span>)}</div>
          {say && <p key={say.n} className="cz-say" role="status">{say.text}</p>}
        </div>
        <div className="cz-tabs" role="tablist" aria-label="꾸미기 종류">
          {CATS.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={cat === x.id} className={cat === x.id ? 'on' : ''} onClick={() => pickCat(x.id)}>
              {x.label}
              {Object.keys(state.finds?.got ?? {}).some((k) => SLOT_CAT[k.split(':')[0] as Slot] === x.id && isNewFind(state.finds, k)) && <i className="tab-new" aria-label="새것 있음" />}
            </button>
          ))}
        </div>
      </div>

      <div className="wear-grid" key={cat}>
        {cat === 'species' && list('species', SPECIES, c.species ?? 'hamster', (species) => ({ species }))}
        {cat === 'pal' && myPals.map((x) => tile(x.id, x.name, pals.includes(x.id), callPal(x.id), <PalImg id={x.id} />, { isNew: newOf('pal', x.id) }))}
        {cat === 'color' && list('color', COLORS, c.color, (color) => ({ color }))}
        {cat === 'hat' && (
          <>
            {glasses && tile('glasses', c.glasses ? '안경 벗기' : '안경', c.glasses, { glasses: !c.glasses }, wearing({ glasses: true, hat: 'none' }), { isNew: newOf('glasses', 'on') })}
            {list('hat', HATS, c.hat, (hat) => ({ hat }))}
          </>
        )}
        {cat === 'outfit' && list('outfit', OUTFITS, c.outfit, (outfit) => ({ outfit }))}
        {cat === 'hand' && list('hand', HANDS, c.hand, (hand) => ({ hand }))}
        {cat === 'desk' && (
          <>
            {tile('laptop', c.laptop ? '노트북 치우기' : '노트북', c.laptop, { laptop: !c.laptop }, desk({ laptop: true }, 32))}
            {tile('mug', c.mug ? '머그컵 치우기' : '머그컵', c.mug, { mug: !c.mug }, desk({ mug: true }, 4))}
            {list('deco', DECOS, c.deco, (deco) => ({ deco }), (deco) => desk({ deco }))}
          </>
        )}
        {cat === 'bg' && list('bg', BACKGROUNDS, c.bg ?? 'default', (bg) => ({ bg }), (bg) => <span className="habitat wear-room" data-bg={bg}><Floor /></span>)}
      </div>
      {cat === 'pal' && !myPals.length ? (
        <section className="card empty-card">
          <b>아직 혼자예요</b>
          <p className="muted">회사에 이상한 애들이 산대요. 출근하다 보면 하나씩 따라와요.</p>
        </section>
      ) : (
        cat !== 'species' && <p className="tab-hint">{cat === 'pal' ? `방에는 ${MAX_PALS}명까지 같이 살 수 있어요` : '출근하다 보면 이상한 게 하나씩 생겨요'}</p>
      )}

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
        {!now ? `${soon!.days}일 뒤에 시작해요. 기간 중에 앱을 켜면 한정 아이템을 받아요.` : next ? `${next.remaining}일 더 켜면 선물이 하나 와요.` : '한정 아이템을 다 받았어요!'}
      </p>
    </section>
  );
}
