/** 캐릭터가 입고 쓰고 드는 것들: 모자, 손에 든 사무용품, 일과 소품. 밑그림은 src/dev/vector/gear.tsx */
import type { Customization } from '../../domain/types';
import { Art, hasArt } from '../Art';
import { TOUPEE_URL } from './costume';
import type { FrontAction } from './HamsterSprite';

export const INK = '#7a5040';

/** 화면이 보이는 폰: 받은 메시지에 "읽음 ✓✓"이 떠 있다 */
export const PhoneScreen = () => <Art id="phonescreen" />;
/** 사이다 캔 (원점이 캔의 한가운데) */
export const CiderCan = () => <Art id="cider" />;
export const Seed = ({ x, y }: { x: number; y: number }) => <Art id="seed" x={x} y={y} />;

/** 쉬는 날 일과에서 손에 든 물건 (손·날개는 이 위에 그린다) */
export function HeldProp({ action }: { action: FrontAction }) {
  switch (action) {
    case 'cider':
      return <g className="hs-can"><Art id="cider" x={60} y={88} /></g>;
    case 'ahh':
      return <g className="hs-ahh-can"><g transform="translate(107 40) rotate(14)"><CiderCan /></g></g>;
    case 'meal':
      return <g className="hs-eat"><Art id="held-meal" /></g>;
    case 'snack':
      return <><Art id="held-snack" /><g className="hs-nibble"><Art id="chip" /></g></>;
    case 'game':
    case 'phone':
    case 'read':
      return <Art id={`held-${action}`} />;
    default:
      return null;
  }
}

export function Hat({ id, side }: { id: Customization['hat']; side: boolean }) {
  if (id === 'toupee') return <image href={TOUPEE_URL} x="-46" y="-43" width="96" height="64" />;
  return <Art id={side && hasArt(`hat-${id}-side`) ? `hat-${id}-side` : `hat-${id}`} />;
}

/** 손에 든 사무용품 (손 위치 기준, 손은 원점) */
export const HandItem = ({ id }: { id: Customization['hand'] }) => <Art id={`hand-${id}`} />;
