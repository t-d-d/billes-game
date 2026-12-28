// Run before every commit: node tools/stamp.mjs
// Browsers keep files for a while, so each file is asked for by a name that changes when the file does. A phone can then
// never mix old files with new ones. When anything changed the version goes up by one, which open games look out for.
import { readFileSync as read, writeFileSync as write, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), hash = x => createHash('sha256').update(x).digest('hex').slice(0, 10);
export function stamped() {
  const of = f => `./${f}?${hash(read(root + f))}`, imports = { three: './vendor/three.module.min.js' };
  for (const f of readdirSync(root + 'game').filter(f => f.endsWith('.js')).sort()) if (f !== 'main.js') imports['./game/' + f] = of('game/' + f);
  for (const f of readdirSync(root + 'data', { recursive: true }).sort()) if (/\.(bin|json|webp|jpg)$/.test(f)) imports['data/' + f] = of('data/' + f);
  const old = read(root + 'index.html', 'utf8'), was = JSON.parse(read(root + 'version.json', 'utf8'));
  const page = v => old
    .replace(/(<script type="importmap">).*?(<\/script>)/s, (_, a, b) => a + JSON.stringify({ imports }) + b)
    .replace(/href="style\.css[^"]*"/, `href="${of('style.css').slice(2)}"`)
    .replace(/src="game\/main\.js[^"]*"/, `src="${of('game/main.js').slice(2)}"`)
    .replace(/window\.VERSION = \d+/, `window.VERSION = ${v}`);
  const all = hash(page(0)), v = all === was.all ? was.v : was.v + 1;
  return { html: page(v), old, version: { v, all }, was };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = stamped();
  write(root + 'index.html', s.html);
  write(root + 'version.json', JSON.stringify(s.version) + '\n');
  console.log(`version ${s.version.v}`);
}
