import { Medals } from './Medals';
import { useState, type CSSProperties } from 'react';
import { DiaryEditor } from '../components/DiaryEditor';
import { EventIcon } from '../components/EventIcon';
import { earRise, FaceEars, furCard } from '../components/FaceEars';
import { HamsterSprite } from '../components/hamster/HamsterSprite';
import { ItemIcon } from '../components/ItemIcon';
import { LeftSheet } from '../components/LeftSheet';
import { TabIcon } from '../components/TabIcon';
import { CAREER_TITLES, careerTitle, speciesWord } from '../domain/customization';
import { burnedList, forget } from '../domain/dragon';
import { addDays, dateKey, formatKoreanDate, mondayOf, weekday } from '../domain/date';
import { EVENT_BY_ID } from '../domain/gacha';
import { holidayName } from '../domain/holidays';
import { overtimeTotals } from '../domain/overtime';
import { bestOf, careerStats, exchange, formatWon, itemOf, monthSummary } from '../domain/records';
import { dayBounds, earnedAt, isWorkday } from '../domain/schedule';
import type { AppState, DailyWork, Diary, Settings } from '../domain/types';

type Override = 'off' | 'on' | null;

/** 출근한 날: 퇴근했거나, 출근시간이 지난 오늘 */
const worked = (d: DailyWork | undefined, now: number) => !!d && (d.clockedOut || now >= dayBounds(d.date, d.schedule).start);
const hours = (ms: number) => (Math.round(ms / 360_000) / 10).toLocaleString('ko-KR');
const obtained = (state: AppState, date: string) => [...(state.days[date]?.gacha ?? []), ...(state.holidays?.[date]?.gacha ?? [])].filter((g) => g.obtained && EVENT_BY_ID[g.eventId]);

interface Props {
  state: AppState;
  now: number;
  focusDate?: string;
  onDayOverride: (date: string, v: Override) => void;
  /** 퇴근 시각 기록·수정 (null이면 정시 퇴근) */
  onLeft: (date: string, left: string | null) => void;
  /** 그날의 일기 고치기 */
  onDiary: (date: string, patch: Partial<Diary>) => void;
  onState: (fn: (s: AppState) => AppState) => void;
}

/** 기록: 이번 달 번 돈 → 달력에서 날짜를 누르면 바로 아래에 그날 → 지금까지 */
export function Records({ state, now, focusDate, onDayOverride, onLeft, onDiary, onState }: Props) {
  const today = dateKey(now);
  const lastDone = Object.values(state.days).filter((d) => d.clockedOut).map((d) => d.date).sort().at(-1);
  const [sel, setSel] = useState(focusDate ?? (state.days[today] ? today : (lastDone ?? today)));
  const [ym, setYm] = useState(() => ({ y: Number(sel.slice(0, 4)), m: Number(sel.slice(5, 7)) }));
  const [editLeft, setEditLeft] = useState(false);
  const [unit, setUnit] = useState(0);

  const prefix = `${ym.y}-${String(ym.m).padStart(2, '0')}`;
  const sum = monthSummary(ym.y, ym.m, state.days);
  const ot = overtimeTotals(state.days, prefix);
  // 오늘 지금까지 번 돈도 이번 달에 넣는다
  const live = state.days[today];
  const liveWon = live && !live.clockedOut && today.startsWith(prefix) ? earnedAt(today, live.schedule, live.hourly, now) : 0;
  const total = Math.floor(sum.earned + liveWon);
  const thing = exchange(total, unit);
  const shift = (delta: number) => {
    const t = new Date(ym.y, ym.m - 1 + delta, 1);
    setYm({ y: t.getFullYear(), m: t.getMonth() + 1 });
  };
  const day = state.days[sel];

  return (
    <div className="screen rec">
      <header className="screen-head">
        <h1><TabIcon id="records" /> 기록</h1>
        <div className="step-nav">
          <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="이전 달">‹</button>
          <span>{ym.y === new Date(now).getFullYear() ? '' : `${ym.y}년 `}{ym.m}월</span>
          <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="다음 달">›</button>
        </div>
      </header>

      <button type="button" className="ob-face rec-face" style={{ '--fur': furCard(state.custom), '--ear': `${earRise(state.custom)}px` } as CSSProperties} onClick={() => setUnit((u) => u + 1)}>
        <FaceEars custom={state.custom} />
        <span className="hero-face"><i /><i /></span>
        <small>{ym.m}월에 번 돈</small>
        <b>{formatWon(total)}</b>
        <span className="rec-thing" key={unit}>{thing ? `${thing.emoji} ${thing.text}` : '아직 한 푼도 안 벌었어요'}</span>
      </button>
      {sum.workDays > 0 && (
        <p className="rec-sub">
          {sum.workDays}일 출근 · {hours(sum.workedMs)}시간 근무{ot.days > 0 && ` · 야근 ${hours(ot.ms)}시간`}
        </p>
      )}

      <Calendar ym={ym} state={state} now={now} sel={sel} onPick={setSel} />

      {day && worked(day, now) ? (
        <DayCard key={sel} day={day} state={state} now={now} onEditLeft={() => setEditLeft(true)} onDiary={(p) => onDiary(sel, p)} />
      ) : (
        <PlanCard key={sel} date={sel} today={today} state={state} settings={state.settings!} onPick={(v) => onDayOverride(sel, v)} />
      )}

      <Career state={state} onPick={(d) => { setSel(d); setYm({ y: Number(d.slice(0, 4)), m: Number(d.slice(5, 7)) }); document.querySelector('.rec-cal')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} />

      <Ashes state={state} onForget={(k) => onState((s) => forget(s, k))} />

      <Medals state={state} />

      {editLeft && day && (
        <LeftSheet
          when={formatKoreanDate(sel)}
          workEnd={day.schedule.workEnd}
          onPick={(left) => {
            onLeft(sel, left);
            setEditLeft(false);
          }}
          onLater={() => setEditLeft(false)}
        />
      )}
    </div>
  );
}

/** 달력: 출근한 날엔 그날 만든 물건, 쉬는 날엔 휴일 이벤트 */
function Calendar({ ym, state, now, sel, onPick }: { ym: { y: number; m: number }; state: AppState; now: number; sel: string; onPick: (d: string) => void }) {
  const first = `${ym.y}-${String(ym.m).padStart(2, '0')}-01`;
  const last = new Date(ym.y, ym.m, 0).getDate();
  const cells: string[] = [];
  for (let d = mondayOf(first); cells.length % 7 || d <= addDays(first, last - 1); d = addDays(d, 1)) cells.push(d);
  const today = dateKey(now);
  return (
    <section className="card rec-cal">
      {['월', '화', '수', '목', '금', '토', '일'].map((w) => <span key={w} className="rec-cal-head">{w}</span>)}
      {cells.map((d) => {
        if (d.slice(0, 7) !== first.slice(0, 7)) return <span key={d} />;
        const day = state.days[d];
        const on = worked(day, now);
        const off = !!state.settings && !isWorkday(d, state.settings);
        const ov = state.settings?.dayOverrides?.[d];
        const hol = !on && obtained(state, d)[0];
        const red = !!holidayName(d) || weekday(d) === 0;
        return (
          <button
            type="button"
            key={d}
            aria-label={`${formatKoreanDate(d)}${on ? ' 출근' : off ? ' 쉬는 날' : ''}`}
            aria-pressed={d === sel}
            className={`rec-day ${on ? 'on' : off ? 'off' : ''} ${d === today ? 'today' : ''} ${d === sel ? 'sel' : ''} ${red ? 'red' : weekday(d) === 6 ? 'blue' : ''}`}
            onClick={() => onPick(d)}
          >
            <small>{Number(d.slice(8))}</small>
            <span>{on ? <ItemIcon item={itemOf(day)} /> : hol ? <EventIcon id={hol.eventId} emoji={EVENT_BY_ID[hol.eventId].emoji} /> : ov ? <em>{ov === 'off' ? '쉼' : '출근'}</em> : null}</span>
            {on && day.diary?.mood && <i>{day.diary.mood}</i>}
            {on && !!day.overtimeMs && <u aria-label="야근" />}
          </button>
        );
      })}
    </section>
  );
}

/** 고른 날: 출근한 날 */
function DayCard({ day, state, now, onEditLeft, onDiary }: { day: DailyWork; state: AppState; now: number; onEditLeft: () => void; onDiary: (p: Partial<Diary>) => void }) {
  const item = itemOf(day);
  const got = obtained(state, day.date);
  const [open, setOpen] = useState<string | null>(null);
  const picked = open ? EVENT_BY_ID[open] : null;
  const earned = day.clockedOut ? day.earned : earnedAt(day.date, day.schedule, day.hourly, now);
  return (
    <section className="card day-card">
      <div className="day-top">
        <span className="day-item"><ItemIcon item={item} /></span>
        <span>
          <small>{formatKoreanDate(day.date)}</small>
          <b>{formatWon(Math.floor(earned))}</b>
          <small>{day.completed ? `${item.name} 완성` : day.clockedOut ? `${item.name} ${Math.floor(day.progress * 100)}%에서 퇴근` : `${item.name} 만드는 중`}</small>
        </span>
      </div>
      {day.clockedOut && (
        <button type="button" className="day-row" onClick={onEditLeft}>
          <span>퇴근</span>
          <b>
            {day.leftAt ?? day.schedule.workEnd}
            {day.overtimeMs ? <em>야근 {hours(day.overtimeMs)}시간</em> : null}
          </b>
          <small>고치기</small>
        </button>
      )}
      {!!day.overtimePay && <div className="day-row"><span>야근수당</span><b>+{formatWon(Math.floor(day.overtimePay))}</b></div>}
      {!!day.overtimeOwed && <div className="day-row owed"><span>벌었어야 할 돈</span><b>{formatWon(Math.floor(day.overtimeOwed))}</b></div>}
      {got.length > 0 && (
        <div className="day-events">
          <span>이날 당한 일</span>
          {got.map((g) => (
            <button key={g.at} type="button" className={open === g.eventId ? 'on' : ''} aria-label={EVENT_BY_ID[g.eventId].name} onClick={() => setOpen(open === g.eventId ? null : g.eventId)}>
              <EventIcon id={g.eventId} emoji={EVENT_BY_ID[g.eventId].emoji} />
            </button>
          ))}
        </div>
      )}
      {picked && <p className="day-event"><b>{picked.name}</b> {picked.description}</p>}
      {day.clockedOut && <DiaryEditor diary={day.diary} onChange={onDiary} label="그날 기분" />}
      {day.clockedOut && day.completed && day.comment && <p className="day-comment">“{speciesWord(day.comment, state.custom.species)}”</p>}
    </section>
  );
}

/** 고른 날: 쉬는 날이거나 아직 안 온 날. 연차·휴무를 여기서 바로 정한다 */
function PlanCard({ date, today, state, settings, onPick }: { date: string; today: string; state: AppState; settings: Settings; onPick: (v: Override) => void }) {
  const ov = settings.dayOverrides?.[date];
  const base = isWorkday(date, { ...settings, dayOverrides: undefined });
  const works = ov ? ov === 'on' : base;
  const past = date < today;
  const got = obtained(state, date);
  const why = holidayName(date) ?? (ov === 'off' ? '직접 정한 휴무' : ov === 'on' ? '직접 정한 출근' : null);
  return (
    <section className="card plan-card">
      <span className="plan-me">
        <HamsterSprite custom={state.custom} pose={{ pose: 'front', action: works ? (past ? 'think' : 'doom') : 'cheer' }} />
      </span>
      <span className="plan-text">
        <small>{formatKoreanDate(date)}{why && ` · ${why}`}</small>
        <b>{works ? (past ? '기록이 없어요' : '출근하는 날') : past ? '쉬었어요' : '쉬는 날!'}</b>
        {got.map((g) => (
          <span key={g.at} className="plan-event"><EventIcon id={g.eventId} emoji={EVENT_BY_ID[g.eventId].emoji} /> {EVENT_BY_ID[g.eventId].name}</span>
        ))}
        {!past && (
          <button type="button" className="mini-btn" onClick={() => onPick(ov ? null : base ? 'off' : 'on')}>
            {works ? '🏖️ 쉬는 날로 바꾸기' : '💼 출근하는 날로 바꾸기'}
          </button>
        )}
      </span>
    </section>
  );
}

/** 지금까지: 직급과 최고 기록 */
function Career({ state, onPick }: { state: AppState; onPick: (date: string) => void }) {
  const c = careerStats(state.days, state.settings?.dayOverrides);
  if (!c.completedDays) return null;
  const ot = overtimeTotals(state.days);
  const next = CAREER_TITLES.find((t) => t.n > c.completedDays);
  const from = [...CAREER_TITLES].reverse().find((t) => t.n <= c.completedDays)!.n;
  const best = bestOf(state.days);
  return (
    <section className="card career-card">
      <div className="career-top">
        <span>
          <small>지금 직급</small>
          <b>{careerTitle(c.completedDays, state.custom.species)}</b>
        </span>
        {next && <em>{speciesWord(next.title, state.custom.species)}까지 {next.n - c.completedDays}일</em>}
      </div>
      {next && <span className="near-bar"><i style={{ width: `${((c.completedDays - from) / (next.n - from)) * 100}%` }} /></span>}
      <dl className="career-list">
        <div><dt>지금까지 번 돈</dt><dd>{formatWon(Math.floor(c.earned))}</dd></div>
        <div><dt>출근</dt><dd>{c.completedDays}일 <small>{Math.round(c.workedHours).toLocaleString('ko-KR')}시간</small></dd></div>
        <div><dt>연속 출근</dt><dd>{c.streak}일째</dd></div>
        {ot.pay > 0 && <div><dt>야근수당</dt><dd>{formatWon(Math.floor(ot.pay))}</dd></div>}
        {ot.owed > 0 && <div className="owed"><dt>벌었어야 할 돈</dt><dd>{formatWon(Math.floor(ot.owed))}</dd></div>}
      </dl>
      {(best.late || best.unlucky) && (
        <div className="best">
          {best.late && <button type="button" onClick={() => onPick(best.late!.date)}><small>제일 늦은 퇴근</small><b>{best.late.leftAt}</b><em>{formatKoreanDate(best.late.date)}</em></button>}
          {best.unlucky && <button type="button" onClick={() => onPick(best.unlucky!.date)}><small>제일 다사다난한 날</small><b>이벤트 {best.unlucky.n}개</b><em>{formatKoreanDate(best.unlucky.date)}</em></button>}
        </div>
      )}
    </section>
  );
}

/** 드래곤이 없애 준 것들. 자꾸 살아나는 것이 맨 위 */
function Ashes({ state, onForget }: { state: AppState; onForget: (key: string) => void }) {
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const list = burnedList(state).sort((a, b) => b.count - a.count || b.last - a.last);
  if (!list.length) return null;
  const total = list.reduce((n, b) => n + b.count, 0);
  return (
    <section className="card ash-card">
      <header>
        <span><small>용이 없앤 것</small><b>{total}개</b></span>
      </header>
      <ul>
        {(all ? list : list.slice(0, 5)).map((b) => (
          <li key={b.key}>
            <button type="button" className="ash-row" aria-expanded={open === b.key} onClick={() => setOpen(open === b.key ? null : b.key)}>
              <s>{b.text}</s>
              <em>{b.count > 1 ? `${b.count}번째 소멸` : '소멸'}</em>
            </button>
            {open === b.key && (
              <p>
                {formatKoreanDate(dateKey(b.first))}{b.count > 1 && ` 첫 등장, ${b.count - 1}번 부활`}
                <button type="button" className="mini-btn" onClick={() => onForget(b.key)}>기록 지우기</button>
              </p>
            )}
          </li>
        ))}
      </ul>
      {list.length > 5 && <button type="button" className="mini-btn" onClick={() => setAll((v) => !v)}>{all ? '접기' : `${list.length - 5}개 더 보기`}</button>}
    </section>
  );
}
