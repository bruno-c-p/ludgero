import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pack, unpack } from './pack.mjs'; import { floorAt, mm } from './ground.mjs';
const Q = new URL('../game/arv/q/', import.meta.url), M = JSON.parse(readFileSync(0, 'utf8')), absolute = process.argv.includes('--floors'), changed = [];
for (const name in M) {
  const file = new URL(name + '.bin', Q); let b = readFileSync(file); if (b[0] === 31) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)); let same = true;
  for (const i in M[name]) { const o = J.obras[i], [floor, terrace, lift] = [M[name][i]].flat(), alt = absolute ? mm(floor - floorAt(o.a, o.b, o.D)) : floor; if ((o.alt || 0) !== alt) { o.alt = alt; same = false; } if (terrace && !o.terrace) { o.terrace = 1; same = false; } if (lift && !o.lift) { o.lift = 1; same = false; } }
  if (same) continue; changed.push(name);
  let j = Buffer.from(JSON.stringify(J)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const t = Buffer.alloc(4); t.writeUInt32LE(j.length); writeFileSync(file, pack(Buffer.concat([t, j, b.subarray(4 + n)])));
}
console.log('floor offsets changed in', changed.length, 'blocks');
