import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { unpack } from './pack.mjs'; import { comum } from './gerador/js/common.js'; import { withoutDetail } from './detail/block_file.mjs';
const Q = new URL('../game/arv/q/', import.meta.url), LOWEST = .3, HIGHEST = 6, FLOORS = new Set([12, 29, 37]), SHUTTER = 17, SEE_THROUGH = new Set([2, 23, 34]), out = [], garages = [], lifted = [];
for (const f of readdirSync(Q).filter(f => f.endsWith('.bin'))) {
  let b = gunzipSync(readFileSync(new URL(f, Q))); if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), o = 4 + n; comum(J); withoutDetail(J);
  for (const q of J.obras) {
    if (q.lift) lifted.push([f.slice(0, -4), J.obras.indexOf(q)]);
    const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), e = (q.b[0] - q.a[0]) / L, s = (q.b[1] - q.a[1]) / L;
    if (!q.cola) {
      for (const h of q.malhas) {
        const g = h.de === undefined ? h : J.comum[h.de]; if (!h.M?.length && !g.T.some(t => Math.round(t[0]) === SHUTTER)) continue; const use = h.M?.length ? h.M : [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]];
        for (let k = 0; k + 3 < g.n; k += 4) {
          const u16 = (at, i) => b.readUInt16LE(o + at + i * 2); const type = Math.round(g.T[u16(g.k, k)][0]); if (h.M?.length ? SEE_THROUGH.has(type) : type !== SHUTTER) continue; const V = [0, 1, 2, 3].map(c => [0, 1, 2].map(a => g.m[a] + u16(g.p, k + c + g.n * a) / 65535 * g.e[a]));
          for (const M of use) { const R = V.map(([x, y, z]) => [0, 4, 8].map(r => M[r] * x + M[r + 1] * y + M[r + 2] * z + M[r + 3])), low = Math.min(...R.map(v => v[1])), high = Math.max(...R.map(v => v[1])), wide = Math.hypot(Math.max(...R.map(v => v[0])) - Math.min(...R.map(v => v[0])), Math.max(...R.map(v => v[2])) - Math.min(...R.map(v => v[2]))); if (wide < 2.2 || wide > 7 || high - low < 1.8 || low > .4 || low < -.6) continue; const x = (R[0][0] + R[2][0]) / 2, z = (R[0][2] + R[2][2]) / 2; garages.push([f.slice(0, -4), J.obras.indexOf(q), +(q.a[0] + e * x - s * z).toFixed(1), +(q.a[1] + s * x + e * z).toFixed(1)]); }
        }
      }
      continue;
    }
    for (const g of q.malhas) {
      if (g.M?.length) continue;
      const u16 = (at, k) => b.readUInt16LE(o + at + k * 2), P = i => [0, 1, 2].map(k => g.m[k] + u16(g.p, i + g.n * k) / 65535 * g.e[k]), up = i => b.readInt8(o + g.N + g.n + i) > 100;
      for (let k = 0; k < g.t; k += 3) {
        const I = [0, 1, 2].map(c => g.n < 65536 ? u16(g.i, k + c) : b.readUInt32LE(o + g.i + (k + c) * 4)); if (!FLOORS.has(Math.round(g.T[u16(g.k, I[0])][0])) || !I.every(up)) continue;
        const T = I.map(P); if (!T.some(p => p[1] > LOWEST && p[1] < HIGHEST) || Math.max(Math.hypot(T[1][0] - T[0][0], T[1][2] - T[0][2]), Math.hypot(T[2][0] - T[0][0], T[2][2] - T[0][2])) < .8) continue;
        for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3 - i; j++) { const x = T[0][0] + (T[1][0] - T[0][0]) * i / 3 + (T[2][0] - T[0][0]) * j / 3, z = T[0][2] + (T[1][2] - T[0][2]) * i / 3 + (T[2][2] - T[0][2]) * j / 3; out.push([+(q.a[0] + e * x - s * z).toFixed(1), +(q.a[1] + s * x + e * z).toFixed(1)]); }
      }
    }
  }
}
process.stdout.write(JSON.stringify({ ramps: out, garages, lifted }));
