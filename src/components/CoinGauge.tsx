/**
 * 번 돈 카드의 볼주머니. 돈이 벌리는 대로 구멍이 하나씩 채워지며 볼이 빵빵해지고,
 * 동전 한 닢어치가 차면 툭 뱉어서 홀쭉해진다. 그다음 동전이 언제 나올지 눈으로 보인다.
 */
import { useEffect, useRef } from 'react';

export const GAUGE = 10;

export function CoinGauge({ value, coin, coins, live, full = false }: { value: () => number; coin: number; /** 이미 뱉은 동전 수 */ coins: number; live: boolean; /** 오늘 치를 다 벌었으면 볼이 가득 */ full?: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const ref = useRef({ value, coin, coins });
  ref.current = { value, coin, coins };
  useEffect(() => {
    const box = el.current;
    const card = box?.parentElement;
    if (!box || !card) return;
    let shown = -1;
    const paint = () => {
      const r = ref.current;
      // 꽉 찬 채로 기다렸다가 동전이 나가는 순간(coins가 늘 때) 비워진다
      const n = full ? GAUGE : Math.max(0, Math.min(GAUGE, Math.floor((r.value() / r.coin - r.coins) * GAUGE + 1e-6)));
      if (n === shown) return;
      const first = shown < 0;
      shown = n;
      [...box.children].forEach((c, i) => c.classList.toggle('on', i < n));
      box.classList.toggle('still', first);
      card.style.setProperty('--puff', (n / GAUGE).toFixed(2));
    };
    paint();
    if (!live) return;
    const id = setInterval(paint, 120);
    return () => clearInterval(id);
  }, [live, coins, coin, full]);
  return (
    <div ref={el} className={`coin-gauge${live || full ? '' : ' rest'}`} aria-hidden>
      {Array.from({ length: GAUGE }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
