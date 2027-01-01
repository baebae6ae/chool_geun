/**
 * 집 꾸미기 단계: 작업물을 완성한 날(진짜 출근)이 쌓이면 방이 점점 터무니없이 호화로워진다.
 * 원룸 → 러그 → 갤러리 → 커튼 → 벽난로 → 샹들리에 → 대리석 → 황금 → 햄스터 궁전.
 * 단계는 앞 단계 위에 계속 쌓이고, 몇몇은 더 비싼 걸로 갈아 끼운다 (러그 → 페르시안 융단 등).
 * - HouseWall: 벽지 (창문·시계보다 뒤)
 * - HouseDecor: 소품 (가구보다 뒤, 바닥·벽 위)
 * - 쳇바퀴·밥그릇·이불·의자는 props.tsx에서 단계에 맞춰 금색·왕실용으로 바뀐다
 * 위쪽 소품은 위에, 바닥 소품은 아래에 붙여서 방 높이가 달라도 제자리에 있다.
 */
import type { CSSProperties } from 'react';
import { Art, artUrl } from '../Art';
import type { Spots } from './brain';

export { HOUSE_LEVELS, houseLevel } from '../../domain/house';

/** 가구가 바뀌는 단계 */
export const LUX = { goldWheel: 7, royalBed: 8, goldBowl: 8, throne: 9 } as const;

/** 벽지: 땡땡이(3) → 줄무늬(4) → 다마스크(6) → 금빛(8) → 궁전(9) */
export function HouseWall({ level }: { level: number }) {
  if (level < 3) return null;
  const kind = level >= 9 ? 'palace' : level >= 8 ? 'gold' : level >= 6 ? 'damask' : level >= 4 ? 'stripe' : 'dots';
  return <div className={`house-wall ${kind}`} aria-hidden />;
}

/** 위·아래 svg의 공통 모양 */
const layer = (W: number, edge: 'top' | 'bottom'): CSSProperties => ({ position: 'absolute', left: 0, [edge]: 0, width: W, height: 130, zIndex: 0, pointerEvents: 'none', overflow: 'visible' });
/** 가로로 이어 붙이는 그림 (몰딩·바닥·카펫·천장 장식) */
const Strip = ({ id, edge, at, h }: { id: string; edge: 'top' | 'bottom'; at: number; h: number }) => (
  <div className="house-strip" style={{ [edge]: at, height: h, backgroundImage: `url(${artUrl(id)})` }} aria-hidden />
);

export function HouseDecor({ level, spots }: { level: number; spots: Spots }) {
  if (level < 2) return null;
  const { W } = spots;
  const wx = spots.window;
  const g = level >= 6 ? '-gold' : '';
  const rich = level >= 8;
  const palace = level >= 9;
  // 창문 오른쪽 ~ 시계 왼쪽 빈 벽
  const bL = wx + 50, bR = spots.desk - 24;
  const bx = Math.round((bL + bR) / 2);
  const bw = Math.max(40, bR - bL);
  // 벽난로: 쳇바퀴와 이불 사이 (창문 아래)
  const fL = spots.wheel + 52, fR = spots.bed - 46;
  const fx = Math.round((fL + fR) / 2);
  const fw = Math.max(44, Math.min(70, fR - fL));
  return (
    <>
      {/* ---------- 아래: 몰딩 · 바닥 · 벽난로 · 러그 · 카펫 · 보물 ---------- */}
      {level >= 6 && <Strip id={rich ? 'wains-gold' : 'wains'} edge="bottom" at={26} h={56} />}
      {level >= 5 && <Strip id={rich ? 'floor-gold' : level >= 7 ? 'floor-marble' : 'floor-plank'} edge="bottom" at={0} h={30} />}
      {level >= 7 && <Strip id="carpet" edge="bottom" at={0} h={16} />}
      <svg viewBox={`0 0 ${W} 130`} style={layer(W, 'bottom')} aria-hidden>
        {/* 벽난로 (5) — 7부터 대리석, 8부터 금 */}
        {level >= 5 && (
          <g transform={`translate(${fx} 0)`}>
            <Art id={rich ? 'fire-gold' : level >= 7 ? 'fire-marble' : 'fire-brick'} sx={fw / 60} />
            <g className="house-fire"><Art id="flame" sx={fw / 66} /><Art id="flame-in" sx={fw / 66} /></g>
            {/* 벽난로 위: 촛대(5) → 금 햄스터 동상(7) → 보물상자(8) */}
            {level < 7 &&
              [-fw / 2 + 4, fw / 2 - 4].map((x) => (
                <g key={x}><Art id="candle" x={x} y={25.4} /><Art id="candle-flame" className="house-flame" x={x} y={24.6} /></g>
              ))}
            {level >= 7 && <Art id="statue" x={rich ? -14 : 0} y={38} />}
            {rich && <Art id="chest" x={13} y={38} />}
          </g>
        )}
        {/* 러그(2) → 페르시안 융단(6) */}
        <Art id={level >= 6 ? 'persian' : 'rug'} x={(spots.bowl + spots.bed) / 2} y={112} />
        {/* 황금 저택(8): 바닥에 금화 더미, 왕실 침대 헤드보드 */}
        {rich && <><Art id="goldpile" x={spots.desk - 64} y={112} /><Art id="goldpile" x={18} y={112} /></>}
        {level >= LUX.royalBed && <Art id="headboard" x={spots.bed} />}
      </svg>

      {/* ---------- 위: 천장 · 액자 · 선반 · 커튼 · 샹들리에 · 깃발 ---------- */}
      {rich && <Strip id={palace ? 'trim-wave' : 'trim'} edge="top" at={0} h={18} />}
      <svg viewBox={`0 0 ${W} 130`} style={layer(W, 'top')} aria-hidden>
        {/* 빈 벽: 선반(2) + 초상화(3, 6부터 금, 9엔 왕관) */}
        {level >= 3 && <Art id={palace ? 'frame-crown' : `frame-ham${g}`} x={bx} />}
        <Art id={`bracket${g}`} x={bx + bw / 2 - 8} y={84} />
        <g transform={`translate(${bx - bw / 2 + 8} 84) scale(-1 1)`}><Art id={`bracket${g}`} /></g>
        <Art id={`board${g}`} x={bx} y={84} sx={bw / 63.6} />
        <Art id={`shelf-plant${g}`} x={bx - bw / 2 + 13} y={84} />
        <Art id={`shelf-book${g}`} x={bx + bw / 2 - 16} y={84} />
        {level >= 3 && <><Art id={`frame-seed${g}`} x={wx - 74} y={36} /><Art id={`frame-heart${g}`} x={wx - 74} y={62} /></>}
        {/* 창문: 화단(4) · 커튼(4) · 스테인드글라스+왕관(9) */}
        {palace && <><Art id="stained" x={wx} /><Art id="window-gold" x={wx} /></>}
        {level >= 4 && <><Art id={rich ? 'flowers-gold' : 'flowers'} x={wx} y={94} /><Art id={`curtain-${palace ? 'red' : rich ? 'purple' : 'pink'}`} x={wx} /></>}
        {palace && <Art id="crown" x={wx} y={8} />}
        {/* 샹들리에 (6) — 창문 앞에 매달린다. 8부터 두 배 */}
        {level >= 6 &&
          (rich ? [wx - 30, wx + 30] : [wx]).map((cx) => (
            <g key={cx} transform={`translate(${cx} 0)`}>
              <Art id="chandelier" />
              {[-22, -11, 0, 11, 22].map((x) => <Art key={x} id="candle-flame" className="house-flame" x={x} y={(x === 0 ? 26 : 17 + Math.abs(x) / 2.5) - 0.6} />)}
              {[-17, -6, 6, 17].map((x, i) => <Art key={x} id="crystal" className="house-twinkle" style={{ animationDelay: `${i * 0.35}s` }} x={x} y={34 - Math.abs(x) / 4} />)}
            </g>
          ))}
        {palace && [26, W - 26].map((x) => <Art key={x} id="banner" x={x} y={9} />)}
      </svg>

      {/* 대리석 기둥 (7) */}
      {level >= 7 && [0, 1].map((i) => <div key={i} className="house-pillar" style={{ [i ? 'right' : 'left']: i ? -2 : -2, backgroundImage: `url(${artUrl(rich ? 'pillar-gold' : 'pillar')})` }} aria-hidden />)}
      {/* 궁전: 반짝이 + 금화 비 */}
      {palace && (
        <div className="house-rain" aria-hidden>
          {[...Array(9)].map((_, i) => (
            <i key={i} className={i % 3 ? 'spark' : 'coin'} style={{ left: `${6 + ((i * 37) % 88)}%`, animationDelay: `${(i * 0.73) % 4}s`, animationDuration: `${3.2 + (i % 4) * 0.6}s`, ...(i % 3 ? null : { backgroundImage: `url(${artUrl('coin')})` }) }} />
          ))}
        </div>
      )}
    </>
  );
}
