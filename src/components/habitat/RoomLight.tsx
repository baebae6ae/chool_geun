/** 방에 빛을 입힌다 (계산은 light.ts). 시각이 5분 바뀌거나 방이 바뀔 때만 다시 그린다 */
import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { SeasonId } from '../../domain/seasons';
import type { Spots } from './brain';
import { seasonLights } from './props';
import { lightAt, needsLamp, roomLight } from './light';

const STEP = 5 * 60_000;
const mq = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-color-scheme: dark)');
const isDark = () => {
  const t = typeof document === 'undefined' ? undefined : document.documentElement.dataset.theme;
  return t ? t === 'dark' : !!mq?.matches;
};
const watchDark = (on: () => void) => {
  mq?.addEventListener('change', on);
  const mo = new MutationObserver(on);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => {
    mq?.removeEventListener('change', on);
    mo.disconnect();
  };
};

interface Props { spots: Spots; now: number; level: number; laptop: boolean; lit: boolean; rotting: boolean; season: SeasonId | null }

/** 햄스터 털에 묻는 불빛의 세기 (0~1). 벽난로가 켜진 방에서만, 어두울수록 잘 보인다 */
export const rimPower = (now: number, level: number): number => {
  const d = new Date(now);
  const fire = level >= 5 ? lightAt(d.getHours() + d.getMinutes() / 60).fire : 0;
  return fire < 0.35 ? 0 : Math.round(fire * 20) / 20; // 환한 낮엔 티가 안 나서 아예 안 그린다
};

/** 가구보다 뒤: 그림자와 바닥 햇살. 앞쪽 두 장도 여기서 같이 그려 준다 */
export function RoomLight({ spots, now, level, laptop, lit, rotting, season }: Props) {
  const floor = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement>(null);
  const dark = useSyncExternalStore(watchDark, isDark, () => false);
  // 정각(출근·퇴근)을 피해 2분 30초에 바꾼다
  const slot = Math.floor((now - STEP / 2) / STEP);
  const d = new Date(slot * STEP + STEP / 2);
  const hour = d.getHours() + d.getMinutes() / 60;
  const lamp = lit && needsLamp(hour);
  const drawn = useRef(false);
  useLayoutEffect(() => {
    const draw = () => {
      drawn.current = true;
      const H = floor.current?.parentElement?.clientHeight || 236;
      const out = roomLight({ spots, H, hour, level, laptop, lit: lamp, lights: season ? seasonLights(season, spots.W) : [], ease: dark ? 0.5 : rotting ? 0.6 : 0 });
      for (const [ref, px] of [[floor, out.floor], [map, out.map], [glow, out.glow]] as const) {
        const c = ref.current;
        if (!c) continue;
        if (c.width !== out.w) c.width = out.w;
        if (c.height !== out.h) c.height = out.h;
        c.getContext('2d')?.putImageData(new ImageData(px as Uint8ClampedArray<ArrayBuffer>, out.w, out.h), 0, 0);
      }
    };
    // 처음에만 바로 그리고, 그 뒤로는 화면이 한가할 때 바꾼다 (퇴근 연출이 끊기지 않게)
    if (!drawn.current) return draw();
    if (typeof requestIdleCallback === 'undefined') {
      const t = setTimeout(draw, 400);
      return () => clearTimeout(t);
    }
    const t = requestIdleCallback(draw, { timeout: 4000 });
    return () => cancelIdleCallback(t);
  }, [spots, hour, level, laptop, lamp, rotting, dark, season]);
  return (
    <>
      <canvas ref={floor} className="room-light shade" aria-hidden />
      <canvas ref={map} className="room-light map" aria-hidden />
      <canvas ref={glow} className="room-light glow" aria-hidden />
    </>
  );
}
