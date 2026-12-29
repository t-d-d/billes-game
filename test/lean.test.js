import test from 'node:test';
import assert from 'node:assert/strict';
import { lean, thin, held } from '../game/lean.js';

test('a shape is let go once the graphics chip has it, and counted until it is thrown away', () => {
  let off;
  const a = { array: new Float32Array(30) }, g = { attributes: { a }, index: null, addEventListener: (_, f) => (off = f) };
  lean(g);
  assert.equal(a.array.length, 30); // not before
  a.onUploadCallback();
  assert.deepEqual([a.array.length, a.array.BYTES_PER_ELEMENT, held.shapes], [0, 4, 120]);
  off();
  assert.equal(held.shapes, 0);
});
test('a painted picture is let go too', () => {
  const c = { width: 64, height: 32, getContext() {} }, t = thin({ image: c }), d = thin({ image: { data: new Uint8Array(4), width: 1, height: 1 } });
  t.onUpdate(), d.onUpdate();
  assert.deepEqual([c.width, c.height, d.image.data], [1, 1, null]);
});
