import type { ReactNode } from 'react';
import { Art, hasArt } from './Art';
import { EXTRA_ICONS, type Shape } from '../domain/remoteEvents';

/**
 * 도감 이벤트·희귀 행동 아이콘. 밑그림은 src/dev/vector/EventIcon.tsx, 칠은 `npm run paint`.
 * 나중에 사이트에서 받은 이벤트는 도형 목록(EXTRA_ICONS)으로 그리고, 그것도 없으면 이모지로 대체한다.
 */
export const K = '#8b5e3c';
export const C = {
  peach: '#ffd2a1',
  cream: '#fff4dc',
  white: '#ffffff',
  gray: '#d9dde3',
  blue: '#bcdcf5',
  green: '#bfe5b4',
  yellow: '#ffe08a',
  red: '#f59a90',
  pink: '#ffc2d0',
  brown: '#c89268',
  purple: '#d5c4f2',
  orange: '#ffbb7a',
  dark: '#7d8290',
};

export function S({ children }: { children: ReactNode }) {
  return (
    <svg className="ev-svg" viewBox="0 0 48 48" fill="none" stroke={K} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

/** 칠한 아이콘 한 장 (48칸) */
export const ArtIcon = ({ id }: { id: string }) => <svg className="ev-svg" viewBox="0 0 48 48" aria-hidden><Art id={id} /></svg>;

export const hasEventIcon = (id: string) => hasArt(`ev-${id}`);

/** 사이트에서 받은 이벤트: 도형 목록을 같은 색연필 스타일로 그린다 */
export function ShapeIcon({ shapes }: { shapes: Shape[] }) {
  const col = (v?: string) => (v === undefined ? undefined : v === 'none' ? 'none' : v.startsWith('#') ? v : ((C as Record<string, string>)[v] ?? K));
  return (
    <S>
      {shapes.map((x, i) => {
        const common = { fill: col(x.fill) ?? 'none', stroke: col(x.stroke), strokeWidth: x.sw };
        if (x.t === 'path') return <path key={i} d={x.d} {...common} />;
        if (x.t === 'circle') return <circle key={i} cx={x.cx} cy={x.cy} r={x.r} {...common} />;
        if (x.t === 'ellipse') return <ellipse key={i} cx={x.cx} cy={x.cy} rx={x.rx} ry={x.ry} {...common} />;
        return <rect key={i} x={x.x} y={x.y} width={x.w} height={x.h} rx={x.rx} {...common} />;
      })}
    </S>
  );
}

export function EventIcon({ id, emoji }: { id: string; emoji: string }) {
  const extra = EXTRA_ICONS[id];
  return <>{hasEventIcon(id) ? <ArtIcon id={`ev-${id}`} /> : (extra ? <ShapeIcon shapes={extra} /> : emoji)}</>;
}
