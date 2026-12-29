/** 갖고 싶은 것: 홈 카드와 정하는 시트 */
import { useEffect, useState } from 'react';
import { useBackHandler } from '../backStack';
import { buyGoal, clearGoal, etaText, GOAL_ICONS, goalProgress, MAX_GOAL, setGoal, workSpan } from '../domain/goal';
import { formatWon } from '../domain/records';
import { hourlyWage } from '../domain/schedule';
import type { AppState, GoalIcon, Settings } from '../domain/types';
import { buzz } from '../haptics';
import { now as clockNow } from '../store';
import { GoalIconArt } from './GoalIconArt';
import { HamsterSprite } from './hamster/HamsterSprite';

type S = AppState & { settings: Settings };

export function GoalCard({ state, now, onState, onBought }: { state: S; now: number; onState: (fn: (s: AppState) => AppState) => void; onBought: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const g = state.goal;
  const p = g ? goalProgress(state, g, state.settings, now) : null;
  const done = !!p && p.left <= 0;
  return (
    <>
      {g && p ? (
        <section className={`goal-card ${done ? 'done' : ''}`} aria-label="갖고 싶은 것">
          <button type="button" className="goal-main" onClick={() => setOpen(true)} aria-label={`${g.name} 고치기`}>
            <span className="goal-icon"><GoalIconArt id={g.icon} /></span>
            <span className="goal-body">
              <span className="goal-top">
                <b>{g.name}</b>
                <small>{formatWon(g.price)}</small>
              </span>
              <span className="goal-bar">
                <i style={{ width: `${Math.max(3, p.k * 100)}%` }} />
                {/* 갖고 싶은 것을 향해 막대 위를 걸어간다 */}
                <span className="goal-runner" style={{ left: `${Math.min(96, Math.max(5, p.k * 100))}%` }} aria-hidden>
                  <HamsterSprite custom={state.custom} pose={done ? { pose: 'front', action: 'cheer' } : { pose: 'side', action: 'walk' }} still />
                </span>
              </span>
              <span className="goal-say">
                {done ? (
                  <b>다 벌었어요! 이제 사도 돼요</b>
                ) : (
                  <>
                    <b>{workSpan(p.workMs, state.settings)}</b> 더 일하면 내 거
                    {p.eta && <em>{etaText(p.eta, now)}</em>}
                  </>
                )}
              </span>
            </span>
          </button>
          {done && (
            <button
              type="button"
              className="btn primary goal-buy"
              onClick={() => {
                buzz([30, 40, 60]);
                onBought(g.name);
                onState((s) => buyGoal(s, clockNow()));
              }}
            >
              샀어요!
            </button>
          )}
        </section>
      ) : (
        <button type="button" className="goal-empty" onClick={() => setOpen(true)}>
          <span className="goal-icon"><GoalIconArt id="gift" /></span>
          <span>
            <b>갖고 싶은 거 있어요?</b>
            <small>몇 시간 일하면 되는지 알려 드릴게요</small>
          </span>
        </button>
      )}
      {open && <GoalSheet state={state} onState={onState} onClose={() => setOpen(false)} />}
    </>
  );
}

const PLUS = [10_000, 50_000, 100_000, 1_000_000];

function GoalSheet({ state, onState, onClose }: { state: S; onState: (fn: (s: AppState) => AppState) => void; onClose: () => void }) {
  const g = state.goal;
  const [name, setName] = useState(g?.name ?? '');
  const [price, setPrice] = useState(g?.price ?? 0);
  const [icon, setIcon] = useState<GoalIcon>(g?.icon ?? 'gift');
  useBackHandler(true, onClose);
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => void (document.body.style.overflow = '');
  }, []);
  const wage = hourlyWage(state.settings);
  const ok = !!name.trim() && price > 0;
  const bought = state.goalsDone ?? [];
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="갖고 싶은 것 정하기" onClick={onClose}>
      <form
        className="sheet goal-sheet"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return;
          onState((s) => setGoal(s, { name, price, icon }, clockNow()));
          onClose();
        }}
      >
        <h3>뭐가 갖고 싶어요?</h3>
        <div className="goal-icons" role="radiogroup" aria-label="그림 고르기">
          {GOAL_ICONS.map((i) => (
            <button key={i.id} type="button" role="radio" aria-checked={icon === i.id} aria-label={i.label} className={icon === i.id ? 'on' : ''} onClick={() => setIcon(i.id)}>
              <GoalIconArt id={i.id} />
            </button>
          ))}
        </div>
        <label className="goal-field">
          이름
          <input type="text" value={name} maxLength={20} placeholder="예: 무선 이어폰" onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="goal-field">
          가격
          <span className="goal-price">
            <input
              type="text"
              inputMode="numeric"
              value={price ? price.toLocaleString('ko-KR') : ''}
              placeholder="0"
              onChange={(e) => setPrice(Math.min(MAX_GOAL, Number(e.target.value.replace(/\D/g, '')) || 0))}
            />
            원
          </span>
        </label>
        <div className="goal-plus">
          {PLUS.map((n) => (
            <button key={n} type="button" className="chip" onClick={() => setPrice((p) => Math.min(MAX_GOAL, p + n))}>
              +{n / 10_000}만
            </button>
          ))}
        </div>
        <p className="goal-preview" aria-live="polite">
          {price > 0 && wage > 0 ? (
            <>
              시급 {formatWon(Math.round(wage))}이면 <b>{workSpan((price / wage) * 3_600_000, state.settings)}</b>어치예요
            </>
          ) : (
            '가격을 넣으면 근무 시간으로 바꿔 드려요'
          )}
        </p>
        <button type="submit" className="btn primary" disabled={!ok}>
          {g ? '이걸로 고치기' : '이거 살 때까지 버티기'}
        </button>
        <div className="goal-foot">
          {g && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                onState(clearGoal);
                onClose();
              }}
            >
              마음이 식었어요
            </button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>
            닫기
          </button>
        </div>
        {bought.length > 0 && (
          <div className="goal-bought">
            <small>벌어서 산 것</small>
            <ul>
              {[...bought].reverse().slice(0, 6).map((b) => (
                <li key={b.at}>
                  <GoalIconArt id={b.icon} />
                  <span>{b.name}</span>
                  <em>{formatWon(b.price)}</em>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </div>
  );
}
