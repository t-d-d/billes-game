import test from 'node:test';
import assert from 'node:assert/strict';
import { stamped } from '../tools/stamp.mjs';

test('the page names the files as they are now: if not, run node tools/stamp.mjs', () => {
  const s = stamped();
  assert.deepEqual(s.version, s.was);
  assert.ok(s.html === s.old);
});
