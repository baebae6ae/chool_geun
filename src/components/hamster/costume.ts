/**
 * 통째로 뒤집어쓰는 옷 (삼각김밥·식빵). 얼굴 구멍이 난 껍데기 그림을 몸 위에 덮는다.
 * 껍데기는 src/dev/Finds.tsx에서 그리고 `npm run finds`로 public/fur/wear에 굽는다.
 */
import { packed } from '../../pack';
import type { OutfitId } from '../../domain/types';

export type View = 'front' | 'side' | 'loaf';
/** 얼굴 구멍: 가운데와 반지름 */
type Hole = [cx: number, cy: number, rx: number, ry: number];
export const HOLE: Record<View, Hole> = { front: [60, 70, 32.5, 23.5], side: [101, 62, 21, 20], loaf: [70, 73, 32, 15.5] };
export const VIEW_BOX: Record<View, [number, number]> = { front: [120, 112], side: [140, 100], loaf: [140, 100] };

export const SHELL: Partial<Record<OutfitId, Record<View, string>>> = {
  onigiri: {
    front: 'M60 5 C69 5 75 10 80 20 L110 79 C117 94 109 107 95 107 L25 107 C11 107 3 94 10 79 L40 20 C45 10 51 5 60 5Z',
    side: 'M64 4 C72 4 77 8 81 16 L112 70 C118 82 113 93 101 93 L29 93 C16 93 11 82 17 70 L47 16 C51 8 56 4 64 4Z',
    loaf: 'M70 30 C80 30 88 34 96 42 L124 74 C132 86 126 93 112 93 L28 93 C14 93 8 86 16 74 L44 42 C52 34 60 30 70 30Z',
  },
  toast: {
    front: 'M21 46 C5 42 5 13 31 11 C42 7 78 7 89 11 C115 13 115 42 99 46 L100 97 C100 104 96 107 89 107 L31 107 C24 107 20 104 20 97Z',
    side: 'M24 44 C10 40 11 14 34 12 C45 8 84 8 95 12 C117 14 118 40 105 44 L106 84 C106 90 103 93 97 93 L31 93 C25 93 22 90 22 84Z',
    loaf: 'M22 58 C6 54 8 36 31 35 C46 32 94 32 109 35 C132 36 134 54 118 58 L121 86 C121 91 118 93 113 93 L27 93 C22 93 19 91 19 86Z',
  },
};
export const ellipsePath = ([cx, cy, rx, ry]: Hole) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
export const shellUrl = (id: OutfitId, view: View) => packed(`wear/${id}-${view}`, `${import.meta.env.BASE_URL}fur/wear/${id}-${view}.webp`);
export const toupeeUrl = () => packed('wear/toupee', `${import.meta.env.BASE_URL}fur/wear/toupee.webp`);
