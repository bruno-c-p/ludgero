import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pack, unpack } from './aperta.mjs';
const Q = new URL('../game/arv/q/', import.meta.url), M = JSON.parse(readFileSync(0, 'utf8'));
for (const name in M) {
  const file = new URL(name + '.bin', Q); let b = readFileSync(file); if (b[0] === 31) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)); for (const i in M[name]) J.obras[i].alt = M[name][i];
  let j = Buffer.from(JSON.stringify(J)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const t = Buffer.alloc(4); t.writeUInt32LE(j.length); writeFileSync(file, pack(Buffer.concat([t, j, b.subarray(4 + n)])));
}
