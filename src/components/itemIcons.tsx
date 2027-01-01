import type { ReactNode } from 'react';
import names from '../assets/paint/items.json';
import { Art } from './Art';
import { ArtIcon } from './EventIcon';

/**
 * 사무실·카페·옥상 정원·캠핑장·바닷가 매점 물건 그림. 이름(WorkItem.name)으로 찾는다.
 * 밑그림은 src/dev/vector/itemIcons.tsx, 칠은 `npm run paint`.
 */
const NAMES = names as unknown as Record<string, string | [id: string, viewBox: string, cls: string]>;
export const hasItemIcon = (name: string) => name in NAMES;
export function itemIcon(name: string): ReactNode {
  const x = NAMES[name];
  return typeof x === 'string' ? <ArtIcon id={x} /> : <svg className={x[2]} viewBox={x[1]} aria-hidden><Art id={x[0]} /></svg>;
}
