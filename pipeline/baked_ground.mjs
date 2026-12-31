import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { unpack } from './pack.mjs'; import { heightAt } from './ground.mjs';
const B = new URL('../game/blood/', import.meta.url), W = JSON.parse(readFileSync(new URL('../data/world.json', B))), N = W.N, NZ = W.NZ || N, CLOSE = 2.5, SAMPLE = 1.5, SOLID = 9, POST = 7;
const open = b => b[0] === 31 ? gunzipSync(b) : b, header = f => { const b = readFileSync(new URL(f, B)), n = b.readUInt32LE(0); return [JSON.parse(open(b.subarray(4, 4 + n))), b.subarray(4 + n)]; };
const cells = new Uint8Array((N - 1) * (NZ - 1)), mark = (x, z) => { const i = Math.floor((x - W.X0) / 4), j = Math.floor((z - W.Z0) / 4); if (i >= 0 && j >= 0 && i < N - 1 && j < NZ - 1) cells[j * (N - 1) + i] = 1; };
function triangle(a, b, c) {
  const n = Math.max(1, Math.ceil(Math.max(Math.hypot(b[0] - a[0], b[2] - a[2]), Math.hypot(c[0] - a[0], c[2] - a[2]), Math.hypot(c[0] - b[0], c[2] - b[2])) / SAMPLE));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n; mark(a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v); }
}
function pavement() {
  const [J] = header('pele.bin'), parts = [];
  for (const q of J.blocos) {
    const file = parts[q.p] ||= readFileSync(new URL(`piso/${q.p}.bin`, B)), b = gunzipSync(file.subarray(q.at, q.at + q.t)), I = new Uint32Array(q.ni), from = new Int32Array(q.nv * 3), P = [0, 1, 2].map(() => new Int32Array(q.nv)); let top = 0;
    for (let k = 0; k < q.ni; k++) { const d = b[k] | b[k + q.ni] << 8 | b[k + q.ni * 2] << 16 | b[k + q.ni * 3] << 24; I[k] = top - d; if (!d) top++; }
    top = 0;
    for (let k = 0; k < q.ni; k++) {
      const a = I[k]; if (a !== top) continue; top++; if (!a) continue;
      const t = k / 3 | 0, p = I[t * 3 + (k + 1) % 3], r = I[t * 3 + (k + 2) % 3], base = p < a ? p : r < a ? r : a - 1; let f = [base, base, base];
      if (p < a && r < a) for (let u = t - 1; u >= 0 && u >= t - 32; u--) { const T = [I[u * 3], I[u * 3 + 1], I[u * 3 + 2]], o = T.find(x => x !== p && x !== r); if (o !== undefined && T.includes(p) && T.includes(r)) { f = [p, r, o]; break; } }
      from.set(f, a * 3);
    }
    let at = q.ni * 4;
    for (let c = 0; c < 3; c++) {
      const w = J.larg[q.k * 7 + c]; if (!w) continue;
      for (let s = 0; s < 32; s += w * 8) { const V = new Int32Array(q.nv), bits = 32 - w * 8; for (let k = 0; k < q.nv; k++) { let e = 0; for (let y = 0; y < w; y++) e |= b[at + k + y * q.nv] << 8 * y; e = e >>> 1 ^ -(e & 1); V[k] = e + (k ? V[from[k * 3]] + V[from[k * 3 + 1]] - V[from[k * 3 + 2]] : 0) << bits >>> bits; } at += w * q.nv; for (let k = 0; k < q.nv; k++) P[c][k] |= V[k] << s; }
    }
    const v = k => [P[0][k] / 1024, P[1][k] / 1024, P[2][k] / 1024], [x0, x1, , , z0, z1] = q.c;
    for (let k = 0; k < q.nv; k += 97) { const p = v(k); if (p[0] < x0 - 2 || p[0] > x1 + 2 || p[2] < z0 - 2 || p[2] > z1 + 2) throw Error('pavement did not unpack: ' + [q.k, k, p, q.c]); }
    for (let k = 0; k < q.ni; k += 3) triangle(v(I[k]), v(I[k + 1]), v(I[k + 2]));
  }
  for (let k = 0; k < J.postes.length; k += 6) mark(J.postes[k], J.postes[k + 2]);
}
function detail() {
  const [J, near] = header('detalhe.bin'), parts = [], plain = b => b.toString('latin1', 0, 4) === 'PLN1' ? unpack(b) : b, read = q => plain(gunzipSync((q.l === undefined ? near : parts[q.l] ||= readFileSync(new URL(`detalhe/${q.l}.bin`, B))).subarray(q.at, q.at + q.t)));
  for (const q of J.blocos) { const b = read(q), v = k => [b.readInt32LE(k * 28) / 1024, b.readInt32LE(k * 28 + 4) / 1024, b.readInt32LE(k * 28 + 8) / 1024], low = p => p[1] < heightAt(p[0], p[2]) + CLOSE; for (let k = 0; k < q.ni; k += 3) { const T = [0, 1, 2].map(e => v(b.readUInt32LE(q.nv * 28 + (k + e) * 4))); if (T.some(low)) triangle(...T); } }
  const s = read(J.solidos); for (let k = 0; k < s.length / 4 / SOLID; k++) { const [x, z, c, d, hx, hz] = Array.from({ length: 6 }, (_, i) => s.readInt32LE((k * SOLID + i) * 4) / 1000), n = Math.ceil(hx / SAMPLE) + 1, m = Math.ceil(hz / SAMPLE) + 1; for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) mark(x + c * hx * i / n - d * hz * j / m, z + d * hx * i / n + c * hz * j / m); }
  for (const l of Object.values(J.obj)) for (const c of l) mark(c[0], c[2]);
  for (const c of J.postes) mark(c[0], c[2]);
}
pavement(); detail(); writeFileSync(process.argv[2], cells); console.log('ground cells under baked meshes:', cells.reduce((a, b) => a + b, 0), 'of', cells.length);
