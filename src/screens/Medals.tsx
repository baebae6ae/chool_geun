import { useState } from 'react';
import { useBackHandler } from '../backStack';
import { Medal } from '../components/Medal';
import { ACHIEVEMENTS, achievementContext, type Achievement } from '../domain/achievements';
import { dateKey, formatDotDate } from '../domain/date';
import type { AppState } from '../domain/types';

const dot = (t: number) => formatDotDate(dateKey(t));

/** 업적: 받은 메달과 지금 가까운 것만 (남은 것은 안 보여 준다). 기록 탭 맨 아래 */
export function Medals({ state }: { state: AppState }) {
  const [picked, setPicked] = useState<Achievement | null>(null);
  useBackHandler(!!picked, () => setPicked(null));
  const ctx = achievementContext(state);
  const at = (x: Achievement) => state.achievements?.[x.id] ?? 0;
  const v = (x: Achievement) => Math.min(x.goal, Math.floor(x.value(ctx)));
  const got = ACHIEVEMENTS.filter(at).sort((a, b) => at(b) - at(a));
  const rest = ACHIEVEMENTS.filter((x) => !at(x)).sort((a, b) => v(b) / b.goal - v(a) / a.goal);
  const near = rest.filter((x) => v(x) > 0).slice(0, 3);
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
