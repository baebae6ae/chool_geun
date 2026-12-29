/** 개발용: ?dragon&wish=프린터 또 걸림&way=fire|claw|stomp|tail&count=3 으로 드래곤 소각을 바로 연다 (wish가 없으면 적는 화면부터) */
import { useState } from 'react';
import { Dragon } from '../components/dragon/Dragon';
import { WAYS, wishKey, type Way } from '../domain/dragon';
import { createInitialState } from '../domain/engine';
import type { AppState } from '../domain/types';

export function DragonDev() {
  const p = new URLSearchParams(location.search);
  const wish = p.get('wish') ?? undefined;
  const way = WAYS.find((w) => w === p.get('way')) as Way | undefined;
  const count = Number(p.get('count') ?? 0);
  const state: AppState = { ...createInitialState(1), burned: wish && count ? { [wishKey(wish)]: { text: wish, count, first: 0, last: 0, way: 'fire' } } : undefined };
  const [open, setOpen] = useState(true);
  return open ? <Dragon state={state} now={Date.now()} wish={wish} way={way} onBurn={() => {}} onClose={() => setOpen(false)} /> : <button onClick={() => setOpen(true)}>다시 열기</button>;
}
