import { useEffect, useRef, useState } from 'react';
import { PAL_BY_ID, type Pal, type PalMove } from '../../domain/pals';
import { buzz } from '../../haptics';
import { PalImg } from '../PalImg';

/** 1초에 가는 거리(px)와 다음에 움직일 때까지 쉬는 시간(초) */
const GAIT: Record<PalMove, { speed: number; rest: [number, number] }> = {
  hop: { speed: 34, rest: [5, 12] },
  dash: { speed: 110, rest: [6, 14] },
  slow: { speed: 9, rest: [8, 18] },
  shake: { speed: 30, rest: [6, 13] },
};
const SIZE = 58;
const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 방에 데려다 둔 작은 친구들: 바닥 앞쪽을 어슬렁거리고, 누르면 한마디 한다 */
export function Pals({ ids, W }: { ids: string[]; W: number }) {
  const list = ids.map((id) => PAL_BY_ID[id]).filter(Boolean);
  return <>{list.map((p, i) => <OnePal key={p.id} pal={p} i={i} n={list.length} W={W} />)}</>;
}

function OnePal({ pal, i, n, W }: { pal: Pal; i: number; n: number; W: number }) {
  // 서로 겹치지 않게 바닥을 나눠 갖는다
  const lane = (W - 24) / n;
  const lo = 12 + lane * i, hi = Math.max(lo, 12 + lane * (i + 1) - SIZE);
  const [at, setAt] = useState(() => ({ x: lo + (hi - lo) * Math.random(), sec: 0, flip: Math.random() < 0.5 }));
  const [moving, setMoving] = useState(false);
  const [say, setSay] = useState<{ k: number; text: string } | null>(null);
  const x = useRef(at.x);
  const hush = useRef(0);

  useEffect(() => {
    if (reducedMotion()) return;
    const g = GAIT[pal.move];
    let t = 0;
    const go = () => {
      const to = lo + (hi - lo) * Math.random();
      const sec = Math.abs(to - x.current) / g.speed;
      if (Math.abs(to - x.current) > 14 && document.visibilityState === 'visible') {
        setAt({ x: to, sec, flip: to < x.current });
        setMoving(true);
        x.current = to;
        t = window.setTimeout(rest, sec * 1000);
      } else rest();
    };
    const rest = () => {
      setMoving(false);
      t = window.setTimeout(go, (g.rest[0] + Math.random() * (g.rest[1] - g.rest[0])) * 1000);
    };
    t = window.setTimeout(go, 1500 + Math.random() * 6000);
    return () => window.clearTimeout(t);
  }, [pal.move, lo, hi]);
  useEffect(() => () => window.clearTimeout(hush.current), []);

  const poke = () => {
    buzz(8);
    setSay((s) => {
      const rest = pal.lines.filter((l) => l !== s?.text);
      const from = rest.length ? rest : pal.lines;
      return { k: (s?.k ?? 0) + 1, text: from[Math.floor(Math.random() * from.length)] };
    });
    window.clearTimeout(hush.current);
    hush.current = window.setTimeout(() => setSay(null), 2600);
  };
  // 말풍선은 방 가장자리에서 안쪽으로
  const shift = Math.max(0, 74 - (at.x + SIZE / 2)) - Math.max(0, at.x + SIZE / 2 - (W - 74));
  return (
    <button
      type="button"
      className={`pal pal-${pal.move}${moving ? ' moving' : ''}`}
      style={{ transform: `translateX(${at.x}px)`, transitionDuration: `${at.sec}s`, bottom: 1 + (i % 2) * 4, zIndex: say ? 9 : 7 - (i % 2) }}
      onClick={poke}
      aria-label={pal.name}
    >
      {say && <span key={say.k} className="pal-say" style={{ '--shift': `${shift}px` } as React.CSSProperties} role="status">{say.text}</span>}
      <span key={`b${say?.k ?? 0}`} className={`pal-body${say ? ' boing' : ''}`}>
        <span className="pal-flip" style={pal.id === 'off' || pal.id === 'meet' ? { transform: `scaleX(${(pal.id === 'off') === at.flip ? -1 : 1})` } : undefined}><PalImg id={pal.id} /></span>
      </span>
    </button>
  );
}
