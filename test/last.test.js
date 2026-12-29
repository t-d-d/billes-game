import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readLast, note } from '../game/last.js';

const now = 1e12, n = { x: 100, z: -50, h: 1, v: 112, secs: 300, mb: 400, at: now - 60e3 };
test('a ride that was cut off goes on where it was, and the menu says so', () => {
  const r = readLast(JSON.stringify({ ...n, how: 'ride' }), now);
  assert.equal(r.from.x, 100);
  assert.match(r.cut, /after 5 minutes, in version 112, using 400 MB/);
  assert.ok(readLast(JSON.stringify({ ...n, how: 'ride', at: now - 5 * 3600e3 }), now).from);
});
test('a ride that was cut off in its first seconds is not tried again at that place', () => {
  const r = readLast(JSON.stringify({ ...n, secs: 6, how: 'ride' }), now);
  assert.equal(r.from, null);
  assert.match(r.cut, /less than a minute/);
});
test('a ride that the player left goes on for half an hour, without a word about it', () => {
  assert.deepEqual([readLast(JSON.stringify({ ...n, how: 'away' }), now).cut, readLast(JSON.stringify({ ...n, how: 'away', at: now - 3600e3 }), now).from], ['', null]);
  assert.ok(readLast(JSON.stringify({ ...n, how: 'away' }), now).from);
});
test('what the menu says is kept when the page is opened once more', () => {
  assert.equal(readLast(JSON.stringify({ ...n, how: 'away', said: 'Last ride' }), now).cut, 'Last ride');
});
test('no note, or a broken one, starts a new game', () => {
  for (const t of [null, '', '{', 'null', '{"x":1}', JSON.stringify({ ...n, x: null })]) assert.deepEqual(readLast(t, now), { from: null, cut: '' });
});
test('a note can be read back', () => {
  let kept;
  note((k, v) => (kept = v), { ...n, how: 'ride' });
  assert.equal(readLast(kept, now).from.z, -50);
});
// the check for a new version, as it stands in the page
test('a new version never opens the page again in the middle of a game', async () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), src = page.match(/<script>\n(\/\/ Is there[\s\S]*?)<\/script>/)[1];
  const go = async (state, game, version = 9999) => {
    let gone = '', asks = [];
    const document = { hidden: false, body: { dataset: { state } }, addEventListener: (_, f) => asks.push(f) };
    new Function('window', 'document', 'location', 'fetch', 'addEventListener', src)({ game }, document, { search: '', replace: u => (gone = u) }, async () => ({ json: async () => ({ v: version }) }), () => {});
    await new Promise(r => setTimeout(r, 5));
    return gone;
  };
  assert.equal(await go('load'), './?v=9999'); // just opened
  assert.equal(await go('menu', { begun: false }), './?v=9999');
  assert.equal(await go('menu', { begun: true, left: Date.now() - 5000 }), ''); // back from another app
  assert.equal(await go('drive', { begun: true, left: 0 }), '');
  assert.equal(await go('map', { begun: true, left: Date.now() }), '');
  assert.equal(await go('menu', { begun: true, left: Date.now() - 11 * 60e3 }), './?v=9999'); // left alone for long
});
