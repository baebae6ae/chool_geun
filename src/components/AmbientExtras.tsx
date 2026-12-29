import { useEffect, useRef, useState } from 'react';
import { now as clockNow } from '../store';
import { pickComfort, pickQuote } from '../domain/quotes';
import { speciesWord } from '../domain/customization';
import type { Customization, Species } from '../domain/types';
import { Peek } from './FaceEars';

const p2 = (n: number) => String(n).padStart(2, '0');

/**
 * 켜놓고 보는 큰 시계. 시·분·초와 1/100초까지 requestAnimationFrame으로 직접 그려서
 * 초 뒤의 작은 숫자가 정신없이 굴러간다. (React 재렌더링 없이 글자만 바꿔 가볍다)
 * '동작 줄이기' 설정이면 초 단위로만 갱신한다.
 */
export function BigClock({
  now,
  info,
  dateText,
  countdown,
  beat,
}: {
  now: number;
  info?: string;
  dateText?: string;
  /** 있으면 info 대신 '퇴근까지 3시간 39분 42.57초'가 1/100초 단위로 줄어든다 */
  countdown?: { label: string; target: number };
  /** 퇴근이 코앞이면 시간이 두근두근한다. dur: 한 번 뛰는 초, k: 0~1 얼마나 가까운지 */
  beat?: { dur: number; k: number } | null;
}) {
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const cdRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const target = countdown?.target ?? null;
  // 첫 렌더 값만 쓴다 — 이후 글자는 아래 requestAnimationFrame이 직접 바꾸므로 React가 덮어쓰지 않게 고정
  const [initDigits] = useState(() => {
    const d = new Date(now);
    return [p2(d.getHours()), p2(d.getMinutes()), p2(d.getSeconds()), '00'].join('');
  });

  useEffect(() => {
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const last: string[] = [];
    const paint = () => {
      const t = clockNow();
      const d = new Date(t);
      const cs = reduce ? '00' : p2(Math.floor((t % 1000) / 10));
      const str = `${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}${cs}`;
      for (let i = 0; i < 8; i++) {
        if (last[i] !== str[i]) {
          last[i] = str[i];
          const el = refs.current[i];
          if (el) el.textContent = str[i];
        }
      }
      if (target !== null) {
        const left = Math.max(0, target - t);
        const parts = [
          String(Math.floor(left / 3_600_000)),
          p2(Math.floor((left % 3_600_000) / 60_000)),
          p2(Math.floor((left % 60_000) / 1000)),
          reduce ? '' : p2(Math.floor((left % 1000) / 10)),
        ];
        parts.forEach((v, i) => {
          const el = cdRefs.current[i];
          if (el && el.textContent !== v) el.textContent = v;
        });
      }
    };
    paint();
    if (reduce) {
      const id = setInterval(paint, 1000);
      return () => clearInterval(id);
    }
    let raf = 0;
    const loop = () => {
      paint();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const digit = (i: number) => (
    <span key={i} className="bc-d" ref={(el) => void (refs.current[i] = el)}>
      {initDigits[i]}
    </span>
  );
  const cur = new Date(now);
  const spoken = `현재 시각 ${cur.getHours()}시 ${cur.getMinutes()}분`;
  return (
    <section
      className={beat ? 'big-clock beating' : 'big-clock'}
      aria-label={spoken}
      style={beat ? ({ '--beat': `${beat.dur.toFixed(2)}s`, '--beat-k': beat.k.toFixed(2) } as React.CSSProperties) : undefined}
    >
      {dateText && <div className="bc-date">{dateText}</div>}
      <div className="bc-time" aria-hidden>
        {digit(0)}
        {digit(1)}
        <span className="bc-colon">:</span>
        {digit(2)}
        {digit(3)}
        <span className="bc-sec">
          {digit(4)}
          {digit(5)}
          <span className="bc-cs">
            <span className="bc-dot">.</span>
            {digit(6)}
            {digit(7)}
          </span>
        </span>
      </div>
      {countdown ? (
        <div className="bc-info bc-count">
          {countdown.label}{' '}
          <span ref={(el) => void (cdRefs.current[0] = el)}>0</span>시간{' '}
          <span ref={(el) => void (cdRefs.current[1] = el)}>00</span>분{' '}
          <span ref={(el) => void (cdRefs.current[2] = el)}>00</span>
          <span className="bc-cs2">
            .<span ref={(el) => void (cdRefs.current[3] = el)}>00</span>
          </span>
          초
        </div>
      ) : (
        info && <div className="bc-info">{info}</div>
      )}
    </section>
  );
}

/**
 * 오늘의 한마디: 하루(그리고 시간대)마다 정해진 문구 하나. 눌러도 바뀌지 않는다.
 * 위로 버튼을 누른 직후에만 위로 문구가 잠깐 뜨고, 카드를 누르면 원래 한마디로 돌아간다.
 */
export function QuoteCard({
  dateKey,
  off,
  payday,
  comfort = 0,
  species,
  custom,
}: {
  custom: Customization;
  species?: Species;
  dateKey: string;
  off: boolean;
  payday: boolean;
  /** 올라갈 때마다 위로 문구를 보여준다 (0이면 일반 한마디) */
  comfort?: number;
}) {
  const [seenComfort, setSeenComfort] = useState(0);
  const showComfort = comfort > 0 && comfort !== seenComfort;
  const text = speciesWord(showComfort ? pickComfort(dateKey, comfort) : pickQuote({ key: dateKey, off, payday }), species);
  return (
    <div
      className={`quote-card ${showComfort ? 'comfort' : ''}`}
      onClick={() => showComfort && setSeenComfort(comfort)}
      role={showComfort ? 'button' : 'note'}
      aria-label={showComfort ? '햄스터의 위로, 누르면 한마디로 돌아가요' : '오늘의 한마디'}
    >
      <Peek custom={custom} action={showComfort ? 'hug' : 'idle'} />
      <span className="quote-label">{showComfort ? '햄스터의 위로' : '오늘의 한마디'}</span>
      <span className="quote-text" key={showComfort ? comfort : 0}>
        {text}
      </span>
    </div>
  );
}
