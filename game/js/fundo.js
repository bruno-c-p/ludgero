// O fundo da cidade: cada casa de bairro como uma caixa com telhado, feita com o que a lista das quadras já traz. É o que aparece a mais de 800 m, então a cidade inteira cabe numa malha só.
import { NF } from './fatia.js';
const BEIRAL = .5;
// L: quadras de bairro, com .alturas[i] = piso da obra i. Devolve a malha no formato do quadra_w.js, com um pedaço (q) por quadra, na ordem de L
export function fundo(L) {
  const p = [], n = [], c = [], u = [], a = [], I = [], q = [];
  for (const Q of L) {
    const i0 = I.length, b = { im: 0, ra: 0, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 };
    Q.obras.forEach((o, io) => { if (!o.fundo) return; const [xl, zl] = o.a, W = Math.hypot(o.b[0] - xl, o.b[1] - zl), e = (o.b[0] - xl) / W, s = (o.b[1] - zl) / W, y0 = Q.alturas[io];
      // face de 3 ou 4 cantos, virada para fora do ponto m
      const face = (V, m, cor, T, uv) => { const P = V.map(([x, y, z]) => [xl + e * x - s * z, y0 + y, zl + s * x + e * z]), v0 = p.length / 3, A = P[0], B = P[1], C = P[2], X = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], Y = [C[0] - A[0], C[1] - A[1], C[2] - A[2]]; let N = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; const k = Math.hypot(...N) || 1, mx = xl + e * m[0] - s * m[2], mz = zl + s * m[0] + e * m[2], fora = N[0] * (A[0] - mx) + N[1] * (A[1] - y0 - m[1]) + N[2] * (A[2] - mz) > 0 ? 1 : -1; N = N.map(v => v / k * fora);
        P.forEach((v, j) => { p.push(...v); n.push(...N.map(v => Math.round(v * 127)), 0); for (const d of [16, 8, 0]) { const h = (cor >> d & 255) / 255; c.push(Math.round(h * h * 255)); } c.push(255); u.push(...uv[j]); a.push(...T); b.x0 = Math.min(b.x0, v[0]); b.x1 = Math.max(b.x1, v[0]); b.y0 = Math.min(b.y0, v[1]); b.y1 = Math.max(b.y1, v[1]); b.z0 = Math.min(b.z0, v[2]); b.z1 = Math.max(b.z1, v[2]); });
        for (let j = 2; j < P.length; j++) fora > 0 ? I.push(v0, v0 + j - 1, v0 + j) : I.push(v0, v0 + j, v0 + j - 1); };
      for (const [k, parede, topo, telha, tipo, oitao, eixo] of o.fundo) { const [x0, x1, z0, z1, , h] = o.solidos[k], m = [(x0 + x1) / 2, h / 2, (z0 + z1) / 2], sd = (io * 7 + k) % 97;
        for (const [A, B] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); face([[A[0], -1, A[1]], [B[0], -1, B[1]], [B[0], h, B[1]], [A[0], h, A[1]]], m, parede, [4, sd, l, h], [[0, -1], [l, -1], [l, h], [0, h]]); }
        const T = [tipo, sd, x1 - x0, z1 - z0]; if (topo - h < .5) { face([[x0, topo, z0], [x1, topo, z0], [x1, topo, z1], [x0, topo, z1]], m, telha, T, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]); continue; }
        // duas águas quando há oitão, senão quatro com a cumeeira no lado comprido. D(l, t): l ao longo da cumeeira, t atravessado
        const lx = eixo ? eixo === 1 : x1 - x0 >= z1 - z0, D = (l, y, t) => lx ? [l, y, t] : [t, y, l], l0 = (lx ? x0 : z0) - BEIRAL, l1 = (lx ? x1 : z1) + BEIRAL, t0 = (lx ? z0 : x0) - BEIRAL, t1 = (lx ? z1 : x1) + BEIRAL, tm = (t0 + t1) / 2, g = (t1 - t0) / 2, r = Math.hypot(g, topo - h), w = eixo ? 0 : Math.min(g, (l1 - l0) / 2);
        for (const t of [t0, t1]) face([D(l0, h, t), D(l1, h, t), D(l1 - w, topo, tm), D(l0 + w, topo, tm)], m, telha, T, [[l0, 0], [l1, 0], [l1 - w, r], [l0 + w, r]]);
        for (const [l, k] of eixo ? [[l0 + BEIRAL, l0 + BEIRAL], [l1 - BEIRAL, l1 - BEIRAL]] : [[l0, l0 + w], [l1, l1 - w]]) face([D(l, h, t0), D(l, h, t1), D(k, topo, tm)], m, eixo ? oitao : telha, eixo ? [4, sd, t1 - t0, topo] : T, [[t0, 0], [t1, 0], [tm, r]]); } });
    b.i = i0; b.fim = new Uint32Array(NF).fill(I.length - i0); b.x = (b.x0 + b.x1) / 2; b.y = (b.y0 + b.y1) / 2; b.z = (b.z0 + b.z1) / 2; b.r = Math.hypot(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0) / 2; q.push(b);
  }
  return { p: new Float32Array(p), n: new Int8Array(n), c: new Uint8Array(c), u: new Float32Array(u), a: new Float32Array(a), I: new Uint32Array(I), q };
}
