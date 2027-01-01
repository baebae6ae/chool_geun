/**
 * 칠해 둔 그림 한 장 (src/assets/paint). 원래 SVG 좌표 그대로 놓이게 자리표(box.json)와 함께 쓴다.
 * 다시 그리려면 scripts/paint를 고치고 `npm run paint`.
 */
import type { CSSProperties } from 'react';
import box from '../assets/paint/box.json';

const files = import.meta.glob<string>('../assets/paint/*.webp', { eager: true, query: '?url', import: 'default' });
const boxes = box as unknown as Record<string, [number, number, number, number]>;
export const artUrl = (id: string): string => files[`../assets/paint/${id}.webp`] ?? '';
export const hasArt = (id: string): boolean => id in boxes;

/** SVG 안에 놓는 그림. (x, y)는 그림의 기준점, sx는 가로로만 늘리는 배율 */
export function Art({ id, x = 0, y = 0, sx = 1, className, style }: { id: string; x?: number; y?: number; sx?: number; className?: string; style?: CSSProperties }) {
  const b = boxes[id];
  if (!b) return null;
  return <image href={artUrl(id)} x={x + b[0] * sx} y={y + b[1]} width={b[2] * sx} height={b[3]} preserveAspectRatio={sx === 1 ? undefined : 'none'} className={className} style={style} />;
}

/** 이 이름으로 시작하는 그림들을 미리 받아 둔다 (연출 중에 빈 자리가 번쩍이지 않게) */
export function preloadArt(want: (id: string) => boolean) {
  for (const id of Object.keys(boxes)) {
    if (!want(id) || !artUrl(id)) continue;
    const im = new Image();
    im.src = artUrl(id);
    im.decode?.().catch(() => {});
  }
}
