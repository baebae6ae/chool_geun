import type { ReactNode } from 'react';
import { seasonDef, type RoomTheme } from '../domain/workItems';
import { Art } from './Art';
import { ItemIcon } from './ItemIcon';
import { hasItemIcon } from './itemIcons';

interface Props {
  done: Set<number>;
  /** 고른 물건 (통통 튄다) */
  highlight?: number;
  season?: number;
  /** 있으면 물건을 눌러 볼 수 있다 */
  onPick?: (index: number) => void;
  /** 방에 사는 캐릭터 */
  children?: ReactNode;
}

/** 바닥(책상 위)에 놓인 물건인지, 벽에 걸린 물건인지, 하늘에 뜬 것인지 */
function standOf(pos: { y: number; size: number }, theme: RoomTheme): 'floor' | 'wall' | 'air' {
  if (pos.y + pos.size * 4.2 > 56) return 'floor';
  return theme === 'office' || theme === 'cafe' ? 'wall' : 'air';
}

/**
 * 완성한 작업물이 누적 배치되는 햄스터 사무실.
 * 1번(벽)은 방 자체, 2번(책상)은 그려진 책상으로 표현하고 나머지는 오브젝트.
 */
export function OfficeRoom({ done, highlight, season = 1, onPick, children }: Props) {
  const def = seasonDef(season);
  const first = def.theme === 'office';
  const hasWall = !first || done.has(0);
  return (
    <div className={`office ${hasWall ? 'office-walled' : 'office-empty'} office-theme-${def.theme}`}>
      {first && done.has(1) && (
        <button type="button" className={`office-desk on-floor ${highlight === 1 ? 'pop' : ''}`} aria-label="책상" disabled={!onPick} onClick={() => onPick?.(1)}>
          <svg viewBox="-2 48 100 54" aria-hidden><Art id="table" /></svg>
        </button>
      )}
      {def.items.map((item, i) => {
        if ((first && i < 2) || !done.has(i)) return null;
        return (
          <button
            type="button"
            key={item.day}
            className={`office-obj on-${standOf(item.pos, def.theme)} ${hasItemIcon(item.name) ? 'drawn' : ''} ${highlight === i ? 'pop' : ''}`}
            style={{ left: `${item.pos.x}%`, top: `${item.pos.y}%`, fontSize: `${item.pos.size}em` }}
            aria-label={item.name}
            disabled={!onPick}
            onClick={() => onPick?.(i)}
          >
            <ItemIcon item={item} />
          </button>
        );
      })}
      {children}
      {hasWall && <div className={`office-light${def.theme === 'camp' && done.has(1) ? ' fire' : ''}`} aria-hidden />}
    </div>
  );
}
