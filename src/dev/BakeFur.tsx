/** ?gallery&bake — scripts/bake-fur.mjs가 열어서 털 이미지를 굽는 화면 */
import { boxOf, lookOf, PARTS, type PartId } from '../components/hamster/looks';
import { COLORS, SPECIES } from '../domain/customization';
import { bakeFur } from './fur';
import { furSpecs } from './furSpecs';

declare global {
  interface Window {
    furJobs?: { name: string; run: (scale?: number, type?: string) => string }[];
  }
}

export function BakeFur() {
  window.furJobs = SPECIES.flatMap((s) =>
    COLORS.flatMap((c) => {
      const look = lookOf(s.id, c.id);
      return PARTS.filter((p: PartId) => boxOf(s.id, p)).map((p) => ({ name: `${s.id}-${c.id}-${p}`, run: (scale = 5, type?: string) => bakeFur(furSpecs(look)[p]!, scale, type) }));
    }),
  );
  return <p>{window.furJobs.length}</p>;
}
