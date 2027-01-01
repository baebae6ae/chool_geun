import type { GoalIcon } from '../domain/types';
import { Art, hasArt } from './Art';

/** 갖고 싶은 것 그림 (48칸). 밑그림은 src/dev/vector/GoalIconArt.tsx */
export function GoalIconArt({ id }: { id: GoalIcon }) {
  return (
    <svg viewBox="0 0 48 48" className="goal-art" aria-hidden>
      <Art id={hasArt(`goal-${id}`) ? `goal-${id}` : 'goal-gift'} />
    </svg>
  );
}
