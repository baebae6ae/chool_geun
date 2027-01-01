import { lazy, Suspense, useState } from 'react';
import { useBackHandler } from '../backStack';
import { EventIcon } from '../components/EventIcon';
import { HamsterSprite, type FrontAction } from '../components/hamster/HamsterSprite';
import { Medal } from '../components/Medal';
import { TabIcon } from '../components/TabIcon';
import { ACHIEVEMENTS, achievementContext, type Achievement } from '../domain/achievements';
import { DEFAULT_CUSTOM, SPECIES } from '../domain/customization';
import { dateKey, formatDotDate } from '../domain/date';
import { EVENT_BY_ID, GACHA_EVENTS, HOLIDAY_EVENTS, RARITIES, RARITY_LABEL, type GachaEvent } from '../domain/gacha';
import { BOND_LEVELS, BOND_TITLES, bondLevel, heartsToNext } from '../domain/play';
import { RARE_BEHAVIORS } from '../domain/rare';
import { isSupporter } from '../domain/support';
import { allStories, storyLength, type Story } from '../domain/theater';
import type { AppState } from '../domain/types';
import { VISITOR_COLOR, VISITOR_LINES } from '../domain/visitors';
import { openSheet } from '../sheets';

const Theater = lazy(() => import('../components/theater/Theater').then((m) => ({ default: m.Theater })));

type Page = 'event' | 'story' | 'medal' | 'friend';
const PAGE_KEY = 'hamster-dex-page';
const firstPage = (): Page => {
  try {
    const p = sessionStorage.getItem(PAGE_KEY) as Page | null;
    return p && ['event', 'story', 'medal', 'friend'].includes(p) ? p : 'event';
  } catch {
    return 'event';
  }
};
const dot = (t: number) => formatDotDate(dateKey(t));

/** 도감: 이벤트 · 썰 · 업적 · 친구. 모은 것만 크게, 남은 것은 숫자로만 */
export function Collection({ state }: { state: AppState }) {
  const [page, setPageState] = useState<Page>(firstPage);
  const setPage = (p: Page) => {
    setPageState(p);
    window.scrollTo(0, 0);
    try {
      sessionStorage.setItem(PAGE_KEY, p);
    } catch {
      // 무시
    }
  };
  const stories = allStories();
  const events = GACHA_EVENTS.length + HOLIDAY_EVENTS.length;
  const gotEvents = [...GACHA_EVENTS, ...HOLIDAY_EVENTS].filter((e) => state.collection[e.id]).length;
  const friends = SPECIES.filter((s) => !s.hidden);
  const counts: Record<Page, [number, number]> = {
    event: [gotEvents, events],
    story: [stories.filter((s) => state.stories?.seen?.[s.id]).length, stories.length],
    medal: [ACHIEVEMENTS.filter((x) => state.achievements?.[x.id]).length, ACHIEVEMENTS.length],
    friend: [friends.filter((s) => state.visitors?.[s.id]).length + RARE_BEHAVIORS.filter((r) => state.rare?.[r.id]).length, friends.length + RARE_BEHAVIORS.length],
  };
  const LABEL: Record<Page, string> = { event: '이벤트', story: '썰', medal: '업적', friend: '친구' };

  return (
    <div className="screen dex-screen">
      <header className="screen-head">
        <h1><TabIcon id="dex" /> 도감</h1>
        {isSupporter(state) && <span className="supporter-badge" title={`${state.support!.count}번 응원`}>💛 후원자</span>}
      </header>
      <div className="dex-tabs" role="tablist">
        {(Object.keys(LABEL) as Page[]).map((p) => (
          <button key={p} type="button" role="tab" aria-selected={page === p} className={page === p ? 'on' : ''} onClick={() => setPage(p)}>
            <b>{LABEL[p]}</b>
            <small>{counts[p][0]}/{counts[p][1]}</small>
          </button>
        ))}
      </div>
      {page === 'event' && <Events state={state} />}
      {page === 'story' && <Stories state={state} stories={stories} />}
      {page === 'medal' && <Medals state={state} />}
      {page === 'friend' && <Friends state={state} />}
    </div>
  );
}

/* ---------- 이벤트 ---------- */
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

/* ---------- 썰 ---------- */
const POSTER: FrontAction[] = ['shock', 'headhold', 'rotten', 'smug', 'cry', 'soul', 'doom', 'tongue', 'think', 'aha', 'resolve', 'shrug'];

function Stories({ state, stories }: { state: AppState; stories: Story[] }) {
  const [story, setStory] = useState<Story | null>(null);
  const seenAt = (s: Story) => state.stories?.seen?.[s.id] ?? 0;
  const seen = stories.filter(seenAt).sort((a, b) => seenAt(b) - seenAt(a));
  const left = stories.length - seen.length;
  return (
    <>
      {seen.length === 0 ? (
        <section className="card empty-card">
          <span className="empty-me"><HamsterSprite custom={state.custom} pose={{ pose: 'front', action: 'think' }} /></span>
          <b>아직 본 썰이 없어요</b>
          <p className="muted">퇴근하면 오늘 화면에 하루 하나씩 도착해요.</p>
        </section>
      ) : (
        <>
          {seen.length > 1 && (
            <button type="button" className="btn primary" onClick={() => setStory(seen[Math.floor(Math.random() * seen.length)])}>
              🎲 아무 썰이나 틀기
            </button>
          )}
          <div className="poster-grid">
            {seen.map((s) => (
              <button key={s.id} type="button" className={`poster p${s.no % 6}`} onClick={() => setStory(s)}>
                <small>{s.no}화</small>
                <span className="poster-me"><HamsterSprite custom={state.custom} pose={{ pose: 'front', action: POSTER[s.no % POSTER.length] }} still /></span>
                <b>{s.title}</b>
                <em>▶ {Math.round(storyLength(s) / 1000)}초</em>
              </button>
            ))}
          </div>
        </>
      )}
      <div className="dex-foot">
        <span>{left > 0 ? `아직 ${left}편 남았어요` : '전편 관람 완료!'}</span>
        <button type="button" className="mini-btn" onClick={() => openSheet('report')}>📮 내 썰 제보</button>
      </div>
      {story && (
        <Suspense fallback={null}>
          <Theater story={story} me={state.custom} onClose={() => setStory(null)} />
        </Suspense>
      )}
    </>
  );
}

/* ---------- 업적 ---------- */
function Medals({ state }: { state: AppState }) {
  const [picked, setPicked] = useState<Achievement | null>(null);
  useBackHandler(!!picked, () => setPicked(null));
  const ctx = achievementContext(state);
  const at = (x: Achievement) => state.achievements?.[x.id] ?? 0;
  const v = (x: Achievement) => Math.min(x.goal, Math.floor(x.value(ctx)));
  const got = ACHIEVEMENTS.filter(at).sort((a, b) => at(b) - at(a));
  const rest = ACHIEVEMENTS.filter((x) => !at(x)).sort((a, b) => v(b) / b.goal - v(a) / a.goal);
  const near = rest.filter((x) => v(x) > 0).slice(0, 3);
  const later = rest.filter((x) => !near.includes(x));
  const cell = (x: Achievement) => (
    <button key={x.id} type="button" className={`medal ${at(x) ? 'got' : ''}`} onClick={() => setPicked(x)}>
      <span><Medal glyph={x.glyph} tier={x.tier} locked={!at(x)} /></span>
      <b>{x.name}</b>
    </button>
  );
  return (
    <>
      {near.length > 0 && (
        <section className="card near">
          <div className="card-label">{v(near[0]) / near[0].goal >= 0.6 ? '거의 다 왔어요' : '지금 노리는 메달'}</div>
          {near.map((x) => (
            <div key={x.id} className="near-row">
              <span className="near-icon"><Medal glyph={x.glyph} tier={x.tier} /></span>
              <span>
                <b>{x.name}</b>
                <small>{x.desc}</small>
                <span className="near-bar"><i style={{ width: `${(v(x) / x.goal) * 100}%` }} /></span>
              </span>
              <em>{v(x)}/{x.goal}</em>
            </div>
          ))}
        </section>
      )}
      {got.length > 0 && (
        <section className="card">
          <div className="card-label">받은 메달 {got.length}개</div>
          <div className="medal-grid">{got.map(cell)}</div>
        </section>
      )}
      {later.length > 0 && (
        <section className="card later">
          <div className="card-label">남은 메달 {later.length}개</div>
          <div className="medal-grid">{later.map(cell)}</div>
        </section>
      )}
      {picked && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label={picked.name} onClick={() => setPicked(null)}>
          <div className="sheet gacha-card" onClick={(e) => e.stopPropagation()}>
            <div className="gacha-emoji"><Medal glyph={picked.glyph} tier={picked.tier} locked={!at(picked)} /></div>
            <div className="gacha-name">{picked.name}</div>
            <p className="gacha-desc">{picked.desc}</p>
            <p className="muted small">{at(picked) ? `${dot(at(picked))}에 받았어요` : `지금 ${v(picked)}/${picked.goal}`}</p>
            <button type="button" className="btn primary" onClick={() => setPicked(null)}>닫기</button>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- 친구 ---------- */
function Friends({ state }: { state: AppState }) {
  const hearts = state.bond?.hearts ?? 0;
  const lv = bondLevel(hearts);
  const next = heartsToNext(hearts);
  const base = BOND_LEVELS[lv - 1];
  const k = next == null ? 1 : (hearts - base) / (hearts + next - base);
  const [playing, setPlaying] = useState<string | null>(null);
  const [hello, setHello] = useState<string | null>(null);
  return (
    <>
      <section className="card bond-card">
        <span className="bond-me"><HamsterSprite custom={state.custom} pose={{ pose: 'front', action: lv >= 4 ? 'heart' : lv >= 2 ? 'wave' : 'idle' }} /></span>
        <span className="bond-text">
          <b>{state.settings?.hamsterName || '도토리'}</b>
          <small>{BOND_TITLES[lv - 1]}</small>
          <span className="near-bar heart"><i style={{ width: `${k * 100}%` }} /></span>
          <em>{next == null ? '더 친해질 수가 없어요' : `하트 ${next}개 더 모으면 「${BOND_TITLES[lv]}」`}</em>
        </span>
      </section>

      <section className="card">
        <div className="card-label">놀러 온 친구</div>
        <div className="friend-grid">
          {SPECIES.filter((s) => !s.hidden).map((s) => {
            const v = state.visitors?.[s.id];
            const on = hello === s.id;
            return (
              <button key={s.id} type="button" disabled={!v} className={`friend ${v ? 'got' : ''}`} onClick={() => setHello(on ? null : s.id)}>
                <span><HamsterSprite custom={{ ...DEFAULT_CUSTOM, species: s.id, color: VISITOR_COLOR[s.id], outfit: 'none' }} pose={{ pose: 'front', action: on ? 'wave' : 'idle' }} still={!on} /></span>
                <b>{v ? s.label : '???'}</b>
                <small>{v ? (on ? VISITOR_LINES[s.id].hello[v.count % 2] : `${v.count}번 놀러 옴`) : '아직 안 왔어요'}</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card">
        <div className="card-label">딱 걸린 순간</div>
        <div className="friend-grid">
          {RARE_BEHAVIORS.map((r) => {
            const at = state.rare?.[r.id];
            const on = playing === r.id;
            return (
              <button key={r.id} type="button" disabled={!at} className={`friend ${at ? 'got' : ''}`} onClick={() => setPlaying(on ? null : r.id)}>
                <span><HamsterSprite custom={state.custom} pose={{ pose: 'front', action: at && on ? r.id : 'idle' }} still={!on} /></span>
                <b>{at ? r.name : '???'}</b>
                <small>{at ? (on ? r.description : '눌러서 다시 보기') : '아직 못 봤어요'}</small>
              </button>
            );
          })}
        </div>
        <p className="tab-hint">켜 두고 보고 있으면 아주 가끔 딱 걸려요</p>
      </section>
    </>
  );
}
