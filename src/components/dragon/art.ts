/** 드래곤 그림이 무대(9:16)에서 놓이는 자리 0~1. scripts/dragon/pack.py가 만든다 */
export const LAYERS = {
  bg: { x: 0, y: 0, w: 1, h: 1 },
  bolt: { x: 0, y: 0, w: 1, h: 1 },
  stone: { x: 0.1125, y: 0.5305, w: 0.7556, h: 0.4289 },
  stone2: { x: 0.1125, y: 0.5305, w: 0.7556, h: 0.4289 },
  hold: { x: 0, y: 0.0523, w: 1, h: 0.8344 },
  loom: { x: 0, y: 0, w: 1, h: 1 },
  roar: { x: 0, y: 0, w: 1, h: 1 },
  claw: { x: 0.0431, y: -0.3, w: 1.3556, h: 1.1094 },
  foot: { x: 0.0556, y: 0, w: 0.8972, h: 0.95 },
  tail: { x: -0.1014, y: 0.1859, w: 1.5014, h: 0.5578 },
  eye: { x: 0, y: 0, w: 1, h: 1 },
  tie: { x: 0, y: 0.0563, w: 1, h: 0.9437 },
} as const;
export type Layer = keyof typeof LAYERS;
/** 불이 나오는 입 */
export const MOUTH: [number, number] = [0.55, 0.305];
/** 그림이 바뀌면 달라진다. 저장된 옛 그림이 새 자리에 끼워지지 않게 주소에 붙인다 */
export const ART_V = '253e620a';
