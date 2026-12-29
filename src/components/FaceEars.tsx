/** 카드·탭 위로 쏙 나온 귀. 고른 캐릭터의 귀 모양과 털 색을 그대로 쓴다 */
import type { CSSProperties } from 'react';
import type { Customization, Species } from '../domain/types';
import { mix, hex, rgb } from './hamster/color';
import { EAR_BOX, EAR_PATH, earOf, lookOf } from './hamster/looks';
import { HamsterSprite, type FrontAction } from './hamster/HamsterSprite';

type Who = Pick<Customization, 'species' | 'color'>;
const spOf = (c: Who): Species => c.species ?? 'hamster';
const WHITE: [number, number, number] = [255, 255, 255];

/** 털 색을 카드 바탕으로: 글씨가 잘 보이게 밝힌다 (진한 털일수록 더) */
export function furCard(c: Who): string {
  const g = rgb(lookOf(spOf(c), c.color).gold);
  const light = (g[0] * 0.3 + g[1] * 0.59 + g[2] * 0.11) / 255;
  return hex(mix(g, WHITE, light > 0.78 ? 0.18 : 0.52));
}

/** 귀가 카드 위로 나오는 높이(px) */
const RISE = { round: 17, long: 32, tri: 20, lop: 9, none: 14 } as const;
export const earRise = (c: Who) => RISE[earOf(spOf(c)) ?? 'none'];
/** 귀 그림의 맨 위 (EAR_PATH 좌표) */
const TOP = { round: -12, long: -24, tri: -16.5, lop: -21 } as const;
const SCALE = { round: 1.5, long: 1.35, tri: 1.45, lop: 1.45 } as const;
const TILT = { round: 0, long: -9, tri: -4, lop: 14 } as const;
/** 귀 바깥쪽 끝이 카드 가장자리에서 떨어진 거리 (늘어진 귀는 밖으로 살짝) */
const INSET = { round: 20, long: 24, tri: 20, lop: -17 } as const;

export function FaceEars({ custom, mini = false }: { custom: Who; mini?: boolean }) {
  const sp = spOf(custom);
  const look = lookOf(sp, custom.color);
  const kind = earOf(sp);
  const k = mini ? 0.5 : 1;
  const line = 2.4 / (mini ? 0.62 : 1);
  if (!kind)
    return (
      // 오목눈이: 귀 대신 머리깃과 날개
      <>
        <svg className="fe back" viewBox="-17 -17 34 28" style={{ left: '50%', width: 46 * k, height: 38 * k, top: -18 * k, marginLeft: -23 * k }} aria-hidden>
          <path d="M-13 10 C-17 3 -13 -4 -8 -4 C-9 -11 -2 -15 2 -11 C6 -14 12 -9 9 -4 C15 -3 16 5 12 10Z" fill={look.gold} stroke="var(--pl)" strokeWidth={mini ? 2.6 : 1.8} strokeLinejoin="round" />
        </svg>
        {!mini &&
          (['l', 'r'] as const).map((s) => (
            <svg key={s} className={`fe front ${s}`} viewBox="-10 -4 22 40" style={{ width: 24, height: 44, top: 30, [s === 'l' ? 'left' : 'right']: -8 } as CSSProperties} aria-hidden>
              <path d="M2 0 C10 4 12 20 4 34 C-3 32 -8 22 -7 12 C-6.5 5 -3 0 2 0Z" fill={look.ear} stroke="var(--pl)" strokeWidth="2.2" strokeLinejoin="round" />
            </svg>
          ))}
      </>
    );
  const [bx, by, bw, bh] = EAR_BOX[kind];
  const s = SCALE[kind] * k;
  const outer = hex(mix(rgb(look.ear), rgb(look.gold), kind === 'round' ? 0.6 : 0.25));
  return (
    <>
      {(['l', 'r'] as const).map((side) => (
        <svg
          key={side}
          className={`fe ${side} ${kind === 'lop' ? 'front' : 'back'}`}
          viewBox={`${bx} ${by} ${bw} ${bh}`}
          style={{ width: bw * s, height: bh * s, top: -RISE[kind] * k - (TOP[kind] - by) * s, [side === 'l' ? 'left' : 'right']: (INSET[kind] - 6) * (mini ? 0.35 : 1) } as CSSProperties}
          aria-hidden
        >
          <g transform={`rotate(${TILT[kind]})`}>
            <path d={EAR_PATH[kind]} fill={outer} stroke="var(--pl)" strokeWidth={line / SCALE[kind]} strokeLinejoin="round" />
            {kind !== 'lop' && <path d={EAR_PATH[kind]} transform={kind === 'long' ? 'translate(0 1) scale(.48 .7)' : 'translate(0 2) scale(.56)'} fill={look.earIn} />}
          </g>
        </svg>
      ))}
    </>
  );
}

/** 카드 한쪽에 앉아 말하는 캐릭터 */
export function Peek({ custom, action = 'idle' }: { custom: Customization; action?: FrontAction }) {
  return (
    <span className="peek" aria-hidden>
      <HamsterSprite custom={custom} pose={{ pose: 'front', action }} />
    </span>
  );
}
