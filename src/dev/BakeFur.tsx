/** ?gallery&bake — scripts/bake-fur.mjs가 열어서 털 이미지를 굽는 화면 */
import { boxOf, lookOf, PARTS, type PartId } from '../components/hamster/looks';
import { COLORS, SPECIES } from '../domain/customization';
import { bakeFur } from './fur';
import { furSpecs } from './furSpecs';

declare global {
  interface Window {
    furJobs?: { name: string; run: () => string }[];
  }
}

export function BakeFur() {
  window.furJobs = SPECIES.flatMap((s) =>
    COLORS.flatMap((c) => {
      const look = lookOf(s.id, c.id);
      return PARTS.filter((p: PartId) => boxOf(s.id, p)).map((p) => ({ name: `${s.id}-${c.id}-${p}`, run: () => bakeFur(furSpecs(look)[p]!, 5) }));
    }),
  );
  return <p>{window.furJobs.length}</p>;
}
