import { Art } from './Art';

/** 하단 탭·화면 제목에 쓰는 아이콘 (이모지 대신 — 기기마다 모양이 달라 서식지 그림과 따로 놀았다). 밑그림은 src/dev/vector/TabIcon.tsx */
export type IconId = 'home' | 'office' | 'dex' | 'records' | 'custom' | 'settings';

export function TabIcon({ id, className = '' }: { id: IconId; className?: string }) {
  return (
    <svg className={`draw-icon ${className}`} viewBox="0 0 32 32" aria-hidden>
      <Art id={`tab-${id}`} />
    </svg>
  );
}
