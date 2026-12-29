import { pathToFileURL } from 'node:url';
const LEVELS = 14;
const TARGETS = {
  corpo0: [['corpo0', 'roda0'], .45, .0012, 24], interior0: [['corpo0', 'interior0'], .38, .0012, 44], volante0: [['volante0'], .12, .0012, 24], roda0: [['roda0_'], .20, .0012, 24], roda0t: [['roda0t_'], .20, .0012, 24], roda1t: [['roda1t_'], .20, .003, 24],
  corpo1: [['corpo1', 'roda1'], .45, .003, 32], roda1: [['roda1_'], .20, .003, 24], inteiro1: [['inteiro1'], .45, .004, 32], inteiro2: [['inteiro2'], .45, .008, 64] };
const SPREAD = Array.from({ length: 16 }, (_, i) => { const a = (i + .5) * .754878 % 1, b = (i + .5) * .569840 % 1, [u, v] = a + b > 1 ? [1 - a, 1 - b] : [a, b]; return [u, v, 1 - u - v]; });
const rayFan = RAYS => Array.from({ length: RAYS }, (_, i) => { const u = (i + .5) / RAYS, r = Math.sqrt(u), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
export function buildTree(T) {
  const n = T.length / 9, o = new Uint32Array(n), C = new Float32Array(n * 3), cx = [], fi = []; for (let i = 0; i < n; i++) { o[i] = i; for (let k = 0; k < 3; k++) C[i * 3 + k] = (T[i * 9 + k] + T[i * 9 + 3 + k] + T[i * 9 + 6 + k]) / 3; }
  const build = (a, b) => { const id = fi.length / 2; fi.push(0, 0); const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { for (let j = 0; j < 3; j++) { const v = T[o[i] * 9 + j * 3 + k]; if (v < m[k]) m[k] = v; if (v > m[k + 3]) m[k + 3] = v; } const v = C[o[i] * 3 + k]; if (v < c[k]) c[k] = v; if (v > c[k + 3]) c[k + 3] = v; }
    for (const v of m) cx.push(v); const e = [0, 1, 2].map(k => c[k + 3] - c[k]), k = e.indexOf(Math.max(...e)); if (b - a <= 4 || e[k] < 1e-7) { fi[id * 2] = a; fi[id * 2 + 1] = a - b; return id; }
    o.subarray(a, b).sort((p, q) => C[p * 3 + k] - C[q * 3 + k]); const h = a + b >> 1; const l = build(a, h), r = build(h, b); fi[id * 2] = l; fi[id * 2 + 1] = r; return id; };
  build(0, n); return { T, o, cx: Float32Array.from(cx), fi: Int32Array.from(fi) };
}
const stack = new Int32Array(256); let hitBack = 0;
export function castRay({ T, o, cx, fi }, x, y, z, dx, dy, dz, tm) {
  const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let s = 0; stack[s++] = 0; hitBack = 0;
  while (s) { const i = stack[--s], c = i * 6; const a = (cx[c] - x) * ix, b = (cx[c + 3] - x) * ix, d = (cx[c + 1] - y) * iy, e = (cx[c + 4] - y) * iy, f = (cx[c + 2] - z) * iz, g = (cx[c + 5] - z) * iz, t0 = Math.max(Math.min(a, b), Math.min(d, e), Math.min(f, g)), t1 = Math.min(Math.max(a, b), Math.max(d, e), Math.max(f, g)); if (t1 < 0 || t0 > t1 || t0 > tm) continue;
    const l = fi[i * 2], r = fi[i * 2 + 1]; if (r > 0) { const p = l * 6, q = r * 6, w = (cx[q] + cx[q + 3] - cx[p] - cx[p + 3]) * dx + (cx[q + 1] + cx[q + 4] - cx[p + 1] - cx[p + 4]) * dy + (cx[q + 2] + cx[q + 5] - cx[p + 2] - cx[p + 5]) * dz; if (w > 0) { stack[s++] = r; stack[s++] = l; } else { stack[s++] = l; stack[s++] = r; } continue; }
    for (let q = l; q < l - r; q++) { const k = o[q] * 9, ax = T[k + 3] - T[k], ay = T[k + 4] - T[k + 1], az = T[k + 5] - T[k + 2], bx = T[k + 6] - T[k], by = T[k + 7] - T[k + 1], bz = T[k + 8] - T[k + 2], px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-14) continue; const inv = 1 / det, sx = x - T[k], sy = y - T[k + 1], sz = z - T[k + 2], u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (bx * qx + by * qy + bz * qz) * inv; if (t > 0 && t < tm) { tm = t; hitBack = det < 0 && t < .06 ? 1 : 0; } } }
  return tm;
}
/** With `panels`, only the corners of broad panels are written. Returns how many vertices those are. */
export function occlude(M, axles, stride, panels = false) {
  let written = 0;
  const tri = (m, move) => { const r = new Float32Array(m.I.length * 3); for (let i = 0; i < m.I.length; i++) { const p = [m.P[m.I[i] * 3], m.P[m.I[i] * 3 + 1], m.P[m.I[i] * 3 + 2]]; r.set(move ? move(p) : p, i * 3); } return r; };
  const concat = L => { const r = new Float32Array(L.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of L) { r.set(x, o); o += x.length; } return r; };
  const scene = q => concat(q.flatMap(k => { const m = M[k.replace('_', '')]; if (!m) return []; return /^roda.$/.test(k) ? [[1, axles.xd, axles.zd], [-1, axles.xd, axles.zd], [1, axles.xt, axles.zt], [-1, axles.xt, axles.zt], ...(axles.zu === undefined ? [] : [[1, axles.xt, axles.zu], [-1, axles.xt, axles.zu]])].map(([s, x, z], i) => tri(i > 1 && M[k + 't'] || m, p => [s * (p[0] + x), p[1] + axles.r, s * p[2] + z])) : [tri(m)]; }));
  for (const k in TARGETS) {
    const m = M[k]; if (!m) continue; const [casters, D, lift, RAYS] = TARGETS[k], DIR = rayFan(RAYS), A = buildTree(scene(casters)), n = m.P.length / 3, ao = new Float32Array(n), bad = new Uint8Array(n);
    const lookFrom = (i, side, q = m.P.subarray(i * 3, i * 3 + 3)) => {
      let nx = m.N[i * 3] * side, ny = m.N[i * 3 + 1] * side, nz = m.N[i * 3 + 2] * side; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const s = nz < 0 ? -1 : 1, a = -1 / (s + nz), b = nx * ny * a, ux = 1 + s * nx * nx * a, uy = s * b, uz = -s * nx, vx = b, vy = s + ny * ny * a, vz = -ny;
      const x = q[0] + nx * lift, y = q[1] + ny * lift, z = q[2] + nz * lift; let o = 0, c = 0;
      for (const [p, q, w] of DIR) { const t = castRay(A, x, y, z, ux * p + vx * q + nx * w, uy * p + vy * q + ny * w, uz * p + vz * q + nz * w, D); if (t < D) { c += hitBack; o += 1 - t / D; } }
      return [1 - o / RAYS, c > RAYS * .4 ? 1 : 0];
    };
    const measure = (i, q) => { let [a, r] = lookFrom(i, 1, q); if (r || a < .35) { const [b, s] = lookFrom(i, -1, q); if (!s && (r || b > a)) { a = b; r = 0; } if (a < .08) r = 1; } return [a, r]; };
    if (!panels) for (let i = 0; i < n; i++) [ao[i], bad[i]] = measure(i);
    for (let v = 0; v < 6; v++) { const S = new Float32Array(n), Q = new Uint16Array(n); for (let t = 0; t < m.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = m.I[t + e], b = m.I[t + (e + 1) % 3]; if (bad[a] && !bad[b]) { S[a] += ao[b]; Q[a]++; } if (bad[b] && !bad[a]) { S[b] += ao[a]; Q[b]++; } } let fixed = 0; for (let i = 0; i < n; i++) if (bad[i] && Q[i]) { ao[i] = S[i] / Q[i]; bad[i] = 0; fixed++; } if (!fixed) break; }
    // A triangle broader than the rays reach has corners that say nothing about its inside: a thin trim over them would darken the whole panel. Each corner takes the mean over the quarter of the triangle next to it, at uneven points that no row of ribs can match.
    const S = new Float32Array(n), Q = new Float32Array(n);
    for (let t = 0; t < m.I.length; t += 3) {
      const T = [0, 1, 2].map(k => m.I[t + k]), p = T.map(i => m.P.subarray(i * 3, i * 3 + 3)), e = [0, 1, 2].map(k => [0, 1, 2].map(c => p[(k + 1) % 3][c] - p[k][c])), area = Math.hypot(e[0][1] * e[1][2] - e[0][2] * e[1][1], e[0][2] * e[1][0] - e[0][0] * e[1][2], e[0][0] * e[1][1] - e[0][1] * e[1][0]);
      if (area <= D * Math.max(...e.map(v => Math.hypot(...v)))) continue;
      T.forEach((i, k) => { for (const w of SPREAD) { const [a, r] = measure(i, [0, 1, 2].map(c => (p[0][c] * w[0] + p[1][c] * w[1] + p[2][c] * w[2] + p[k][c]) / 2)); if (!r) { S[i] += a * area; Q[i] += area; } } });
    }
    for (let i = 0; i < n; i++) if (Q[i]) { ao[i] = S[i] / Q[i]; written++; }
    for (let i = 0; i < n; i++) if (!panels || Q[i]) m.C[i * stride + 3] = Math.round(Math.round(ao[i] * LEVELS) / LEVELS * 255);
  }
  if (M.inteiro1 && M.inteiro2) matchFar(M.inteiro1, M.inteiro2, stride);
  return written;
}
/** The far mesh drops trims, ribs and the gaps between planks, and with them their shade. Each of its materials takes the mean occlusion of the same material in the near mesh, so the colour does not change with the distance. */
function matchFar(near, far, stride) {
  const key = (m, i) => m.C[i * stride] << 16 | m.C[i * stride + 1] << 8 | m.C[i * stride + 2], means = m => { const R = new Map(); for (let t = 0; t < m.I.length; t += 3) { const [a, b, c] = [0, 1, 2].map(k => m.I[t + k]), u = [0, 1, 2].map(k => m.P[b * 3 + k] - m.P[a * 3 + k]), v = [0, 1, 2].map(k => m.P[c * 3 + k] - m.P[a * 3 + k]), s = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]), e = R.get(key(m, a)) || [0, 0]; e[0] += s * (m.C[a * stride + 3] + m.C[b * stride + 3] + m.C[c * stride + 3]); e[1] += s; R.set(key(m, a), e); } return R; };
  const A = means(near), B = means(far); for (let i = 0; i < far.P.length / 3; i++) { const a = A.get(key(far, i)), b = B.get(key(far, i)); if (a?.[1] && b?.[0]) far.C[i * stride + 3] = Math.min(255, Math.round(far.C[i * stride + 3] * a[0] / a[1] * b[1] / b[0])); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { readVehicle, rewrite } = await import('./arquivo.mjs');
  const panels = process.argv.includes('--panels'); // only the street file, and in it only the broad panels and the match of the far mesh
  for (const name of process.argv.slice(2).filter(a => a !== '--panels')) {
    const F = (panels ? [name + '.bin'] : [name + '.bin', name + '.perto.bin']).map(a => [a, readVehicle(a)]), M = {}, L = F[0][1].J.L;
    for (const [, { J, body }] of F) for (const q of J.pecas) { const v = (T, i, n) => new T(body.buffer.slice(body.byteOffset + i, body.byteOffset + i + n * T.BYTES_PER_ELEMENT)), p = v(Int16Array, q.p, q.n * 4), r = v(Int16Array, q.q, q.n * 4), P = new Float32Array(q.n * 3), N = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 4 + k] / 32767 * L; N[i * 3 + k] = r[i * 4 + k] / 32767; } M[q.nome] = { P, N, C: body.subarray(q.c, q.c + q.n * 4), I: v(q.n < 65536 ? Uint16Array : Uint32Array, q.i, q.ni) }; }
    const w = occlude(M, F[0][1].J.eixo, 4, panels); console.log(name, w, 'panel corners,', F.map(([a, x]) => (rewrite(a, x) / 1e6).toFixed(3) + ' MB').join(' and '));
  }
}
