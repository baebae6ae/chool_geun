/** 방에 쌓이는 돈: 벌 때마다 동전이 떨어지고, 열 닢이 모이면 지폐가 되어 더미에 얹힌다 */
import { memo, useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { Art } from '../Art';
import { coinSlot, noteSlot, pileHeight, pileOf, type NoteUnit } from '../../domain/pile';

/** 떨어지는 높이(px). 방 천장 위에서 시작한다 */
const FALL = 236;
const drop = (delay: number, y: number): CSSProperties => ({ '--fall': `${-(FALL - y)}px`, animationDelay: `${delay}ms` }) as CSSProperties;

const NoteAt = memo(function NoteAt({ i, unit, delay }: { i: number; unit: NoteUnit; delay: number | null }) {
  const s = noteSlot(i);
  return (
    <g transform={`translate(${s.x.toFixed(1)} ${(-s.y).toFixed(1)})`}>
      <g className={delay === null ? undefined : 'mp-drop'} style={delay === null ? undefined : drop(delay, s.y)}>
        <g transform={`rotate(${s.r.toFixed(0)})`}>
          <Art id={`note${unit}-${(i * 7 + (i >> 2)) % 6}`} />
        </g>
      </g>
    </g>
  );
});

interface Props {
  /** 가운데 위치 */
  x: number;
  /** 지금까지 번 돈과 오늘 다 벌면 받는 돈 */
  earned: number;
  total: number;
  /** 마지막으로 봤을 때 번 돈. 그 뒤에 번 만큼 한꺼번에 쏟아진다 */
  seen: number;
  onTouch?: () => void;
  layer: 'back' | 'front';
}

/** 앞으로 나온 지폐는 잠자리보다 앞에 그린다 */
const isFront = (i: number) => noteSlot(i).y < 9 && i % 2 === 0;

export function MoneyPile({ x, earned, total, seen, layer, onTouch }: Props) {
  const p = pileOf(earned, total);
  // 처음 나타날 때의 장수: 여기서부터 늘어난 것만 떨어지는 연출을 한다
  const from = useRef<{ notes: number; at: number; coins: number; coinsAt: number } | null>(null);
  if (from.current === null) {
    const s = pileOf(Math.min(seen, earned), total);
    from.current = { notes: s.notes, at: p.notes, coins: s.notes === p.notes ? s.coins : 0, coinsAt: p.coins };
  }
  const f = from.current;
  const burst = f.at - f.notes;
  const gap = burst > 0 ? Math.min(90, 1500 / burst) : 0;
  const delayOf = (i: number) => (i < f.notes ? null : i < f.at ? (i - f.notes) * gap : 0);
  const body = useRef<SVGGElement>(null);
  const jolt = () =>
    body.current?.animate?.([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.93) scaleX(1.02)' }, { transform: 'scaleY(1.03)' }, { transform: 'scaleY(1)' }], { duration: 320, easing: 'ease-out' });
  // 지폐가 새로 얹히는 순간 더미가 살짝 출렁
  const last = useRef(p.notes);
  useEffect(() => {
    const grew = p.notes > last.current;
    last.current = p.notes;
    if (!grew) return;
    const id = setTimeout(jolt, 420);
    return () => clearTimeout(id);
  }, [p.notes]);
  const order = useMemo(
    () =>
      Array.from({ length: p.notes }, (_, i) => i)
        .filter((i) => isFront(i) === (layer === 'front'))
        .sort((a, b) => noteSlot(b).y - noteSlot(a).y || a - b),
    [p.notes, layer],
  );
  if (!p.notes && !p.coins) return null;
  const top = pileHeight(p.notes);
  return (
    <>
      <svg
        className="mp"
        viewBox="-120 -240 240 252"
        style={{ left: x - 120, width: 240, height: 252, bottom: layer === 'back' ? 8 : 5, zIndex: layer === 'back' ? 1 : 4 }}
        aria-hidden
      >
        {layer === 'back' && p.notes > 3 && <ellipse cx="0" cy="3" rx={Math.min(100, 26 + top * 1.9)} ry="6" fill="#5a3a22" opacity="0.16" />}
        <g ref={body} className="mp-body">
          {/* 아래(앞)에 있는 지폐가 위로 오게 높은 자리부터 그린다 */}
          {order.map((i) => (
            <NoteAt key={i} i={i} unit={p.unit} delay={delayOf(i)} />
          ))}
        </g>
        {layer === 'front' &&
          Array.from({ length: p.coins }, (_, i) => {
            const s = coinSlot(i);
            const quiet = p.notes === f.at && i < f.coins;
            return (
              <g key={`${p.notes}-${i}`} transform={`translate(${s.x.toFixed(1)} ${(-s.y + 1).toFixed(1)})`}>
                <g className={quiet ? undefined : 'mp-drop coin'} style={quiet ? undefined : drop(p.notes === f.at && i < f.coinsAt ? burst * gap + i * 60 : 0, s.y)}>
                  <g transform={`rotate(${s.r.toFixed(0)})`}>
                    <Art id="coin" />
                  </g>
                </g>
              </g>
            );
          })}
      </svg>
      {layer === 'front' && onTouch && (
        <button
          type="button"
          className="habitat-thing"
          style={{ left: x - 84, bottom: 0, width: 168, height: 16 + top * 0.6, zIndex: 4 }}
          onClick={() => {
            jolt();
            onTouch();
          }}
          aria-label="쌓인 돈 세어 보기"
        />
      )}
    </>
  );
}
