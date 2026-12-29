import fs from 'fs'; import path from 'path'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from './pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const source = fs.readFileSync(ROOT + 'game/js/aperto.js', 'utf8'), undo = new Function('return ' + source.match(/function desfaz[\s\S]*?\n\}/)[0])();
const js = d => { const b = new Uint8Array(d), n = new DataView(b.buffer, b.byteOffset).getUint32(4, true), L = JSON.parse(Buffer.from(b.subarray(8, 8 + n)).toString()), s = b.slice(8 + n), o = new Uint8Array(s); for (const [i, m, c, w] of L) undo(s, o, i, m, c, w); return Buffer.from(o); };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? walk(path.join(d, x.name)) : x.name.endsWith('.bin') && !x.name.endsWith('.b.bin') ? [path.join(d, x.name)] : []);
const r = []; let n = 0, first = true;
for (const f of ['game/data', 'game/arv', 'game/blood'].flatMap(d => walk(ROOT + d))) {
  let d = fs.readFileSync(f); if (d[0] === 31 && d[1] === 139) try { d = gunzipSync(d); } catch { continue; }
  if (d.toString('latin1', 0, 4) !== 'PLN1') continue; n++;
  const a = abre(d).d; if (MUTATED && first) { a[a.length >> 1] ^= 1; first = false; }
  if (!a.equals(js(d))) r.push(path.relative(ROOT, f));
}
const v = r.length ? 'REFUTED' : 'PROVED';
console.log(`${v} K9 the port opens the ${n} published PLN1 files the same as desfaz in game/js/aperto.js${r.length ? ` (${r.length}: ${r.slice(0, 3).join(', ')}) [expected PROVED]` : ''}`);
process.exit(r.length ? 1 : 0);
