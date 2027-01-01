import type { Glyph, Tier } from '../domain/achievements';
import { Art } from './Art';

/** 업적 메달. 잠겨 있으면 회색 실루엣으로 보인다. 밑그림은 src/dev/vector/Medal.tsx */
export function Medal({ glyph, tier, locked = false }: { glyph: Glyph; tier: Tier; locked?: boolean }) {
  return (
    <svg className="ev-svg" viewBox="0 0 48 48" aria-hidden>
      <Art id={`medal-${locked ? 'locked' : tier}`} />
      <g transform="translate(0 3)" opacity={locked ? 0.35 : 1} style={locked ? { filter: 'grayscale(1)' } : undefined}>
        <Art id={`glyph-${glyph}`} />
      </g>
    </svg>
  );
}
