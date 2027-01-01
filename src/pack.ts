/**
 * 그림 묶음. 그림 수백 장을 하나씩 받으면 조각조각 늦게 뜨므로, 빌드할 때 묶음 파일(packs/*.pack)로도 만들어 둔다(vite.config.ts).
 *  - main: 방·소품·아이콘·작은 친구 / stage: 썰 극장·월급날 / <종>-<색>: 그 캐릭터의 털
 *  - 한 번 받은 묶음은 기기에 저장해 두고, 다음부터는 켜자마자 통째로 꺼내 쓴다
 *  - 묶음이 없으면(첫 방문, 개발 서버, 앱) 낱장 파일 주소를 그대로 쓴다. 앱은 낱장이 이미 기기 안에 있어서 묶음을 뺀다(package.json의 capacitor:sync:before)
 */
import packs from 'virtual:packs';
import { isNative } from './platform';

const STORE = 'hamster-packs';
const blobs = new Map<string, Blob>();
const given = new Map<string, string>();
const opened = new Map<string, Promise<boolean>>();

/** 그림 주소. 한 번 내준 주소는 끝까지 그대로 쓴다 (중간에 바뀌면 깜빡인다) */
export function packed(key: string, file: string): string {
  const had = given.get(key);
  if (had) return had;
  const b = blobs.get(key);
  const url = b ? URL.createObjectURL(b) : file;
  if (url) given.set(key, url);
  return url;
}

const full = (name: string) => new URL(packs[name], document.baseURI).href;
const store = async () => (typeof caches === 'undefined' ? null : caches.open(STORE).catch(() => null));

async function read(name: string, cachedOnly: boolean): Promise<ArrayBuffer | null> {
  const c = await store();
  const hit = await c?.match(full(name)).catch(() => undefined);
  if (hit) return hit.arrayBuffer();
  if (cachedOnly) return null;
  const r = await fetch(full(name));
  if (!r.ok) return null;
  const buf = await r.arrayBuffer();
  // 저장이 안 되더라도(용량 부족 등) 이번에는 쓸 수 있다
  await c?.put(full(name), new Response(buf)).catch(() => {});
  return buf;
}

/** 묶음 풀기: [머리말 길이 4바이트][머리말 JSON {이름: [시작, 길이]}][그림들] */
export function unpack(buf: ArrayBuffer): Map<string, Blob> {
  const n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as Record<string, [number, number]>;
  return new Map(Object.entries(head).map(([k, [at, len]]) => [k, new Blob([new Uint8Array(buf, 4 + n + at, len)], { type: 'image/webp' })]));
}

/** 묶음을 열어 둔다. 쓸 수 있게 되면 true. cachedOnly면 이미 저장된 것만 연다 */
export function openPack(name: string, cachedOnly = false): Promise<boolean> {
  if (isNative || !packs[name]) return Promise.resolve(false);
  const had = opened.get(name);
  if (had) return had;
  const p = read(name, cachedOnly)
    .then((buf) => {
      if (!buf) return false;
      for (const [k, b] of unpack(buf)) blobs.set(k, b);
      return true;
    })
    .catch(() => false);
  opened.set(name, p);
  // 못 열었으면 다음에 다시 시도할 수 있게 둔다
  void p.then((ok) => ok || opened.delete(name));
  return p;
}

/** 첫 화면이 다 뜬 뒤 한가할 때: 묶음을 받아 두고 지난 버전 묶음은 지운다 */
export async function keepPacks(): Promise<void> {
  if (isNative || !packs.main) return;
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  await openPack('main');
  const c = await store();
  if (!c) return;
  // 썰 극장·월급날, 그리고 꾸미기 탭에 나란히 나오는 다섯 종의 기본 색
  for (const name of Object.keys(packs)) {
    if (name !== 'stage' && !name.endsWith('-natural')) continue;
    if (!(await c.match(full(name)))) await read(name, false).catch(() => null);
  }
  const now = new Set(Object.keys(packs).map(full));
  for (const k of await c.keys()) if (!now.has(k.url)) await c.delete(k);
}

const held = new Map<string, HTMLImageElement>();
/** 그림을 미리 풀어 두고 붙들고 있는다. 다 되면(또는 못 받으면) 끝난다 */
export function decodeAll(urls: Iterable<string>, hold = false): Promise<void> {
  return Promise.all(
    [...new Set(urls)].filter((u) => u && !held.has(u)).map((u) => {
      const im = new Image();
      im.src = u;
      if (hold) held.set(u, im);
      return im.decode ? im.decode().catch(() => {}) : undefined;
    }),
  ).then(() => {});
}

export const within = <T,>(p: Promise<T>, ms: number): Promise<T | void> => Promise.race([p, new Promise<void>((ok) => setTimeout(ok, ms))]);
