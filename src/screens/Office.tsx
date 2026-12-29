import { useEffect, useRef, useState } from 'react';
import { HamsterSprite, type Pose } from '../components/hamster/HamsterSprite';
import { ItemIcon } from '../components/ItemIcon';
import { OfficeRoom } from '../components/OfficeRoom';
import { TabIcon } from '../components/TabIcon';
import { dateKey } from '../domain/date';
import { completedCount } from '../domain/engine';
import { ITEM_LINES, lockedLine } from '../domain/itemLines';
import { completedInSeason, formatWon } from '../domain/records';
import { progressAt } from '../domain/schedule';
import type { AppState } from '../domain/types';
import { SEASON_LENGTH, seasonDef, seasonLap, seasonTitle } from '../domain/workItems';

const WALK_MS = 650;
const clampX = (x: number) => Math.min(86, Math.max(14, x));

/** 사무실: 만든 물건이 놓인 방. 누르면 캐릭터가 걸어가서 한마디 한다 */
export function Office({ state, now, onOpenRecord }: { state: AppState; now: number; onOpenRecord: (date: string) => void }) {
  const total = completedCount(state.days);
  const current = Math.floor(total / SEASON_LENGTH) + 1;
  const [season, setSeason] = useState(current);
  const def = seasonDef(season);
  const done = completedInSeason(state.days, season);
  const full = done.size >= SEASON_LENGTH;
  const made = Object.values(state.days).filter((d) => d.completed && d.season === season);
  const earned = made.reduce((s, d) => s + d.earned, 0);

  // 지금 만드는 물건
  const today = state.days[dateKey(now)];
  const building = today && !today.completed && today.season === season ? today.workItemIndex : -1;
  const pct = today ? Math.floor((today.clockedOut ? today.progress : progressAt(today.date, today.schedule, now)) * 100) : 0;
  const nextIndex = season === current ? Array.from({ length: SEASON_LENGTH }, (_, i) => i).find((i) => !done.has(i)) ?? -1 : -1;

  const [sel, setSel] = useState<number | null>(null);
  const [me, setMe] = useState<{ x: number; pose: Pose; flip: boolean }>({ x: 30, pose: { pose: 'front', action: 'idle' }, flip: false });
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (i: number) => {
    setSel(i);
    // 물건을 가리지 않게 옆에 선다
    const at = def.items[i].pos.x;
    const x = done.has(i) ? clampX(at > 50 ? at - 17 : at + 17) : me.x;
    const arrive: Pose = { pose: 'front', action: !done.has(i) ? 'shrug' : i % 3 === 0 ? 'smug' : i % 3 === 1 ? 'tongue' : 'wave' };
    window.clearTimeout(timer.current);
    if (Math.abs(x - me.x) < 3) return setMe({ ...me, pose: arrive });
    setMe({ x, pose: { pose: 'side', action: 'run' }, flip: x < me.x });
    timer.current = window.setTimeout(() => setMe({ x, pose: arrive, flip: false }), WALK_MS);
  };
  const go = (d: number) => {
    window.clearTimeout(timer.current);
    setSeason((s) => s + d);
    setSel(null);
    setMe({ x: 30, pose: { pose: 'front', action: 'wave' }, flip: false });
  };

  const selDay = sel != null ? made.find((d) => d.workItemIndex === sel) : undefined;
  const line =
    sel == null
      ? total === 0
        ? '아직 텅 비었어요. 하루 일하면 하나씩 생겨요.'
        : null
      : done.has(sel)
        ? ITEM_LINES[def.theme][sel]
        : lockedLine(sel - nextIndex + 1);

  return (
    <div className="screen office-screen">
      <header className="screen-head">
        <h1>
          {def.theme === 'office' ? <TabIcon id="office" /> : def.icon} {def.room}
        </h1>
        {current > 1 && (
          <div className="step-nav">
            <button type="button" className="icon-btn" disabled={season <= 1} onClick={() => go(-1)} aria-label="이전 방">‹</button>
            <span>{season}번째 방</span>
            <button type="button" className="icon-btn" disabled={season >= current} onClick={() => go(1)} aria-label="다음 방">›</button>
          </div>
        )}
      </header>

      <OfficeRoom done={done} season={season} highlight={sel != null && done.has(sel) ? sel : undefined} onPick={pick}>
        <div className="office-me" style={{ left: `${me.x}%`, transitionDuration: `${WALK_MS}ms` }}>
          <div style={{ transform: me.flip ? 'scaleX(-1)' : undefined }}>
            <HamsterSprite custom={state.custom} pose={me.pose} />
          </div>
        </div>
        {line && (
          <p key={`${season}-${sel}`} className="office-say" style={{ '--x': `${me.x}%` } as React.CSSProperties} role="status">
            {line}
          </p>
        )}
      </OfficeRoom>

      {sel != null && done.has(sel) ? (
        <section className="card office-info">
          <span className="office-info-icon"><ItemIcon item={def.items[sel]} /></span>
          <span className="office-info-text">
            <b>{def.items[sel].name}</b>
            {selDay && <small>{Number(selDay.date.slice(5, 7))}월 {Number(selDay.date.slice(8))}일 · {formatWon(Math.floor(selDay.earned))} 번 날</small>}
          </span>
          {selDay && <button type="button" className="mini-btn" onClick={() => onOpenRecord(selDay.date)}>그날 보기</button>}
        </section>
      ) : (
        <p className="tab-hint">{done.size ? '물건을 눌러 보세요' : '첫 물건을 만드는 중이에요'}</p>
      )}

      <section className="card shelf">
        <div className="shelf-head">
          <span className="card-label">{seasonTitle(season).replace(/ \(.*\)/, '')}{seasonLap(season) > 1 && <small> {seasonLap(season)}회차</small>}</span>
          <b>{done.size}<small>/{SEASON_LENGTH}</small></b>
        </div>
        <div className="shelf-grid">
          {def.items.map((it, i) => {
            const on = done.has(i);
            const now = i === building || (building < 0 && i === nextIndex);
            return (
              <button
                key={it.day}
                type="button"
                className={`shelf-cell ${on ? 'on' : now ? 'now' : 'locked'} ${sel === i ? 'sel' : ''}`}
                style={now ? ({ '--k': `${i === building ? pct : 0}%` } as React.CSSProperties) : undefined}
                aria-label={on ? it.name : now ? `만드는 중 ${pct}%` : `아직 안 만든 물건 ${i + 1}`}
                onClick={() => pick(i)}
              >
                {on ? <ItemIcon item={it} /> : now && i === building ? <em>{pct}%</em> : now ? <em>다음</em> : <i>{i + 1}</i>}
              </button>
            );
          })}
        </div>
        {earned > 0 && (
          <p className="shelf-foot">
            {full ? '다 만들었어요! 이 방에서 ' : '이 방을 채우면서 '}
            <b>{formatWon(Math.floor(earned))}</b> 벌었어요
          </p>
        )}
      </section>
    </div>
  );
}
