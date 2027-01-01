import { expect, it } from 'vitest';
import { unpack } from './pack';

it('그림 묶음을 낱장으로 푼다', async () => {
  const head = new TextEncoder().encode(JSON.stringify({ 'art/a': [0, 3], 'art/b': [3, 2] }));
  const buf = new Uint8Array(4 + head.length + 5);
  new DataView(buf.buffer).setUint32(0, head.length, true);
  buf.set(head, 4);
  buf.set([1, 2, 3, 4, 5], 4 + head.length);
  const m = unpack(buf.buffer);
  expect([...m.keys()]).toEqual(['art/a', 'art/b']);
  expect([...new Uint8Array(await m.get('art/b')!.arrayBuffer())]).toEqual([4, 5]);
});
