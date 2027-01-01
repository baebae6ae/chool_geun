import { useState } from 'react';
import { useBackHandler } from '../backStack';
import { EventIcon } from '../components/EventIcon';
import { TabIcon } from '../components/TabIcon';
import { dateKey, formatDotDate } from '../domain/date';
import { EVENT_BY_ID, GACHA_EVENTS, HOLIDAY_EVENTS, RARITIES, RARITY_LABEL, type GachaEvent } from '../domain/gacha';
import { isSupporter } from '../domain/support';
import type { AppState } from '../domain/types';

const dot = (t: number) => formatDotDate(dateKey(t));

/** 도감: 회사에서·쉬는 날에 당한 이벤트. 모은 것만 크게, 남은 것은 숫자로만 */
export function Collection({ state }: { state: AppState }) {
  return (
    <div className="screen dex-screen">
      <header className="screen-head">
        <h1><TabIcon id="dex" /> 도감</h1>
        {isSupporter(state) && <span className="supporter-badge" title={`${state.support!.count}번 응원`}>💛 후원자</span>}
      </header>
      <Events state={state} />
    </div>
  );
}

const WORST = ['이쯤 되면 이게 본업이에요', '또 만났네요, 반갑지 않게', '슬슬 정들려고 해요'];

function Events({ state }: { state: AppState }) {
  const [holiday, setHoliday] = useState(false);
  const [picked, setPicked] = useState<GachaEvent | null>(null);
  useBackHandler(!!picked, () => setPicked(null));
  const all: GachaEvent[] = holiday ? HOLIDAY_EVENTS : GACHA_EVENTS;
  // 희귀한 것부터, 모은 것만
  const owned = [...RARITIES].reverse().flatMap((r) => all.filter((e) => e.rarity === r && state.collection[e.id]));
  const worst = Object.entries(state.collection)
    .filter(([id, c]) => EVENT_BY_ID[id] && c.count >= 3)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 3);
  const at = picked ? owned.findIndex((e) => e.id === picked.id) : -1;
  const got = picked && state.collection[picked.id];
  return (
    <>
      {worst.length > 0 && (
        <section className="card worst">
          <div className="card-label">제일 많이 당한 일</div>
          <ol>
            {worst.map(([id, c], i) => (
              <li key={id}>
                <button type="button" onClick={() => { setHoliday(HOLIDAY_EVENTS.some((e) => e.id === id)); setPicked(EVENT_BY_ID[id]); }}>
                  <em>{i + 1}</em>
                  <span className="worst-icon"><EventIcon id={id} emoji={EVENT_BY_ID[id].emoji} /></span>
                  <span>
                    <b>{EVENT_BY_ID[id].name}</b>
                    <small>{WORST[i]}</small>
                  </span>
                  <strong>{c.count}번</strong>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
      <div className="seg" role="tablist" aria-label="이벤트 종류">
        {[false, true].map((h) => (
          <button key={String(h)} type="button" role="tab" aria-selected={holiday === h} className={holiday === h ? 'on' : ''} onClick={() => setHoliday(h)}>
            {h ? '쉬는 날' : '회사에서'}
          </button>
        ))}
      </div>
      {[...RARITIES].reverse().map((r) => {
        const list = all.filter((e) => e.rarity === r);
        const have = list.filter((e) => state.collection[e.id]);
        if (!list.length) return null;
        return (
          <section key={r} className={`dex-shelf rarity-${r}`}>
            <div className="dex-shelf-head">
              <span className="rarity-badge">{RARITY_LABEL[r]}</span>
              <span className="dex-shelf-bar"><i style={{ width: `${(have.length / list.length) * 100}%` }} /></span>
              <small>{have.length === list.length ? '다 모았다!' : `${have.length}/${list.length}`}</small>
            </div>
            {have.length > 0 && (
              <div className="ev-grid">
                {have.map((e) => (
                  <button key={e.id} type="button" className="ev-card" onClick={() => setPicked(e)}>
                    <span><EventIcon id={e.id} emoji={e.emoji} /></span>
                    <b>{e.name}</b>
                    {state.collection[e.id].count > 1 && <em>×{state.collection[e.id].count}</em>}
                  </button>
                ))}
              </div>
            )}
          </section>
        );
      })}
      <p className="tab-hint">{holiday ? '쉬는 날 낮에 하루 1~3번 찾아와요' : '일하는 동안 하루 1~3번 찾아와요. 당하면 모여요'}</p>

      {picked && got && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={picked.name} onClick={() => setPicked(null)}>
          <div className={`sheet gacha-card rarity-${picked.rarity}`} onClick={(e) => e.stopPropagation()}>
            <div className="rarity-badge">{RARITY_LABEL[picked.rarity]}</div>
            <div className="sheet-flip" key={picked.id}>
              <div className="gacha-emoji"><EventIcon id={picked.id} emoji={picked.emoji} /></div>
              <div className="gacha-name">{picked.name}</div>
              <p className="gacha-desc">{picked.description}</p>
            </div>
            <p className="muted small">{dot(got.firstObtainedAt)}에 처음 · 지금까지 {got.count}번</p>
            <div className="sheet-nav">
              <button type="button" className="icon-btn" disabled={at <= 0} onClick={() => setPicked(owned[at - 1])} aria-label="이전">‹</button>
              <button type="button" className="btn primary" onClick={() => setPicked(null)}>닫기</button>
              <button type="button" className="icon-btn" disabled={at < 0 || at >= owned.length - 1} onClick={() => setPicked(owned[at + 1])} aria-label="다음">›</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
