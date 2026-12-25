// Fora da linha principal: baixa uma quadra da cidade, desfaz o aperto e monta a malha pronta para a placa. Quem manda e recebe é quadras.js.
//   { t: 'baixa', nome, url }                      só adianta a rede
//   { t: 'monta', id, nome, url, alturas, chao }   alturas[i] = piso da obra i; chao = pedaço do relevo { u, v, w, h, X0, Z0, a }
import { abre } from './aperto.js'; import { fatia, raro, blocos } from './fatia.js'; import { comum } from './comum.js'; import { panos, mede, peitoris } from './sujeira.js';
const VEM = new Map(), baixa = (nome, url) => VEM.get(nome) || VEM.set(nome, abre(url)).get(nome);
onmessage = async ({ data: d }) => {
  if (d.t === 'baixa') { baixa(d.nome, d.url).catch(() => VEM.delete(d.nome)); return; }
  try { const b = await baixa(d.nome, d.url); VEM.delete(d.nome); const r = monta(b, d.alturas, d.chao, d.nome.startsWith('longe/')); postMessage({ id: d.id, ...r }, [r.p, r.n, r.c, r.u, r.a, r.t, r.I].map(x => x.buffer)); } catch (e) { VEM.delete(d.nome); postMessage({ id: d.id, erro: e.message }); }
};
const relevo = ({ u: iu, v: iv, w, X0, Z0, a }) => (x, z) => { const u = (x - X0) / 4, v = (z - Z0) / 4, i = u | 0, j = v | 0, f = u - i, g = v - j, k = (j - iv) * w + i - iu, h00 = a[k], h10 = a[k + 1], h01 = a[k + w], h11 = a[k + w + 1]; return f + g < 1 ? h00 + (h10 - h00) * f + (h01 - h00) * g : h11 + (h01 - h11) * (1 - f) + (h10 - h11) * (1 - g); }; // a mesma conta de H() em world.js
// quanto a calçada desce na guia rebaixada: a mesma conta de rebaixo() em piso.js
const liso = (a, b, x) => { const t = x < a ? 0 : x > b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); }, desce = l => (x, z) => { let m = 0; for (const [rx, rz, tx, tz, nx, nz, hw] of l) { const X = x - rx, Z = z - rz, u = Math.abs(X * tx + Z * tz), v = X * nx + Z * nz; if (u < hw + .5 && v < 1.3 && v > -.6) m = Math.max(m, .115 * (1 - liso(hw, hw + .45, u)) * (1 - liso(.18, 1.3, v))); } return m; };
const R255 = x => Math.round((x < 0 ? 0 : x > 1 ? 1 : x) * 255), UM = [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]];
function monta(b, alturas, chao, longe) {
  const t = new DataView(b.buffer, b.byteOffset).getUint32(0, true), J = comum(JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + t)))), buf = b.slice(4 + t).buffer, H = chao && relevo(chao); let nv = 0, ni = 0;
  for (const o of J.obras) for (const g of o.malhas) { const k = (g.M || UM).length; nv += g.n * k; ni += g.t * k; }
  let P = new Float32Array(nv * 3), Nn = new Int8Array(nv * 4), Cc = new Uint8Array(nv * 4), Uu = new Float32Array(nv * 2), Aa = new Float32Array(nv * 4), ix = new Uint32Array(ni), dono = new Uint16Array(nv), piso = []; let v = 0, f = 0;
  J.obras.forEach((o, io) => {
    const f0 = f;
    const [xl, zl] = o.a, L = Math.hypot(o.b[0] - xl, o.b[1] - zl), a = (o.b[0] - xl) / L, s = (o.b[1] - zl) / L, y0 = alturas[io];
    for (const g of o.malhas) {
      const n = g.n, n2 = n * 2, p = new Uint16Array(buf, g.p, n * 3), N = new Int8Array(buf, g.N, n * 3), c = new Uint8Array(buf, g.c, n * 3), u = new Int16Array(buf, g.u, n * 2), k = new Uint16Array(buf, g.k, n), ig = new (n < 65536 ? Uint16Array : Uint32Array)(buf, g.i, g.t), E = g.e.map(q => q / 65535);
      for (const M of g.M || UM) {
        const i0 = v; dono.fill(io, v, v + n); for (let i = 0; i < n; i++, v++) {
          const X = g.m[0] + p[i] * E[0], Y = g.m[1] + p[i + n] * E[1], Z = g.m[2] + p[i + n2] * E[2], x = M[0] * X + M[1] * Y + M[2] * Z + M[3], y = M[4] * X + M[5] * Y + M[6] * Z + M[7], z = M[8] * X + M[9] * Y + M[10] * Z + M[11], A = N[i] / 127, B = N[i + n] / 127, D = N[i + n2] / 127, nx = M[0] * A + M[1] * B + M[2] * D, ny = M[4] * A + M[5] * B + M[6] * D, nz = M[8] * A + M[9] * B + M[10] * D, wx = xl + a * x - s * z, wz = zl + s * x + a * z, v3 = v * 3, v4 = v * 4, T = g.T[k[i]];
          P[v3] = wx; P[v3 + 1] = y + (o.cola ? H(wx, wz) : y0); P[v3 + 2] = wz; Nn[v4] = Math.round((a * nx - s * nz) * 127); Nn[v4 + 1] = Math.round(ny * 127); Nn[v4 + 2] = Math.round((s * nx + a * nz) * 127);
          for (let q = 0; q < 3; q++) { const e = Math.fround(c[i + n * q] / 255 * (c[i + n * q] / 255)); Cc[v4 + q] = R255(e); } Cc[v4 + 3] = 255; Uu[v * 2] = u[i] / 256; Uu[v * 2 + 1] = u[i + n] / 256; Aa[v4] = T[0]; Aa[v4 + 1] = T[1]; Aa[v4 + 2] = T[2]; Aa[v4 + 3] = T[3];
        }
        for (let i = 0; i < ig.length; i++) ix[f++] = ig[i] + i0;
      }
    }
    if (o.cola) piso.push([f0, f]);
  });
  let m = { p: P, n: Nn, c: Cc, u: Uu, a: Aa, I: ix }; panos(m, dono, J.obras); if (H && piso.length) m = dobra(m, piso, H, desce(chao.rampas || []), chao.rampas || []); if (H) { mede(m, H); if (!longe) m = peitoris(m, dono, H); } ({ p: P, n: Nn, c: Cc, u: Uu, a: Aa, I: ix } = m);
  const { I, q } = fatia(P, ix, null, i => raro(Math.floor(Aa[i * 4] + .5)), 1), [I2, B] = blocos(I, q, 1); return { p: P, n: Nn, c: Cc, ...aperta(Uu, Aa), I: I2, q, b: B, nt: I.length };
}
// Para a placa cada vértice vai com 28 bytes, não 44. Os quatro números do material se repetem muito: vão uma vez só em t, e a guarda o número da linha. A posição na textura já vem do
// arquivo em 1/256 de metro e cabe em 16 bits. Quem não couber (nunca aconteceu) vai do jeito comprido, com t vazio
function aperta(u, a) {
  const n = a.length / 4, K = new Map(), t = [], I = new Uint16Array(n), S = new Int16Array(n * 2); let x = NaN, y, z, w, k = 0;
  for (let i = 0; i < n * 2; i++) { const q = Math.round(u[i] * 256); if (q > 32767 || q < -32767) return { u, a, t: new Float32Array(0) }; S[i] = q; }
  for (let i = 0, j = 0; i < n; i++, j += 4) { if (a[j] !== x || a[j + 1] !== y || a[j + 2] !== z || a[j + 3] !== w) { x = a[j]; y = a[j + 1]; z = a[j + 2]; w = a[j + 3]; const c = x + ' ' + y + ' ' + z + ' ' + w; k = K.get(c); if (k === undefined) { K.set(c, k = K.size); t.push(x, y, z, w); } } I[i] = k; }
  return K.size > 65535 ? { u, a, t: new Float32Array(0) } : { u: S, a: I, t: new Float32Array(t) };
}
// Calçada e entrada de carro são placas compridas, coladas no chão só pelos cantos: onde a rua faz curva para cima, o chão passaria por cima do meio delas.
// Na guia rebaixada a placa desce junto com o meio-fio; sem isso sobrava uma fresta preta entre os dois.
// A aresta que se afasta do chão ganha um ponto no meio. A conta é por aresta, então as duas placas vizinhas dobram juntas, sem fresta.
function dobra({ p, n, c, u, a, I }, partes, H, R, rampas) {
  const N = p.length / 3, X = { p: [], n: [], c: [], u: [], a: [] }, K = { p: 3, n: 4, c: 4, u: 2, a: 4 }, O = { p, n, c, u, a }, le = (k, i, j) => i < N ? O[k][i * K[k] + j] : X[k][(i - N) * K[k] + j]; let nv = N; const meio = new Map(), J = [], baixo = new Set();
  const corta = (i, j) => { if (i > j) [i, j] = [j, i]; const x0 = le('p', i, 0), z0 = le('p', i, 2), x1 = le('p', j, 0), z1 = le('p', j, 2); const l = Math.hypot(x1 - x0, z1 - z0), ram = l > .2 && rampas.some(r => { const t = Math.max(0, Math.min(1, ((r[0] - x0) * (x1 - x0) + (r[1] - z0) * (z1 - z0)) / (l * l))); return Math.hypot(x0 + (x1 - x0) * t - r[0], z0 + (z1 - z0) * t - r[1]) < r[6] + 1.4; }); if (l < 1.2 && !ram) return -1; const k = i * 4194304 + j; let v = meio.get(k); if (v !== undefined) return v; v = -1;
    let pior = 0; for (const t of [.25, .5, .75]) { const q = H(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) - H(x0, z0) * (1 - t) - H(x1, z1) * t; pior = Math.max(pior, q, -q / 4); } if (ram) { const a = R(x0, z0), b = R(x1, z1), m = Math.max(4, Math.ceil(l / .3)); for (let k = 1; k < m; k++) if (Math.abs(R(x0 + (x1 - x0) * k / m, z0 + (z1 - z0) * k / m) - a - (b - a) * k / m) > .004) { pior = 1; break; } } if (pior > .015) { v = nv++; for (const q in K) for (let e = 0; e < K[q]; e++) X[q].push(q === 'a' ? le(q, i, e) : (le(q, i, e) + le(q, j, e)) / 2); const e = (v - N) * 3, x = (x0 + x1) / 2, z = (z0 + z1) / 2; X.p[e + 1] += H(x, z) - (H(x0, z0) + H(x1, z1)) / 2; } meio.set(k, v); return v; };
  const tri = (i, j, k, d) => { const A = d ? corta(i, j) : -1, B = d ? corta(j, k) : -1, C = d ? corta(k, i) : -1, m = (A >= 0) + (B >= 0) + (C >= 0); d--; if (!m) J.push(i, j, k); else if (m === 3) { tri(i, A, C, d); tri(A, j, B, d); tri(C, B, k, d); tri(A, B, C, d); } else if (m === 1) A >= 0 ? (tri(i, A, k, d), tri(A, j, k, d)) : B >= 0 ? (tri(i, j, B, d), tri(i, B, k, d)) : (tri(i, j, C, d), tri(C, j, k, d)); else A < 0 ? (tri(i, j, B, d), tri(i, B, C, d), tri(C, B, k, d)) : B < 0 ? (tri(i, A, C, d), tri(A, j, k, d), tri(A, k, C, d)) : (tri(A, j, B, d), tri(i, A, B, d), tri(i, B, k, d)); };
  const baixa = i => p[i * 3 + 1] - H(p[i * 3], p[i * 3 + 2]) < .3, rente = i => n[i * 4 + 1] > 114 && baixa(i), testa = i => Math.abs(n[i * 4 + 1]) < 13 && baixa(i); // só o piso: a tampa do muro continua reta, como o muro
  const segue = (i, j, k) => rente(i) && rente(j) && rente(k) || rampas.length && testa(i) && testa(j) && testa(k); // a testa da placa, virada para a rua, desce junto: parada, ela era a fresta escura atrás da guia
  let f = 0; const passa = ate => { for (; f < ate; f++) J.push(I[f]); }; for (const [f0, f1] of partes) { passa(f0); for (; f < f1; f += 3) { const [i, j, k] = [I[f], I[f + 1], I[f + 2]]; if (!segue(i, j, k)) { J.push(i, j, k); continue; } const o = J.length; tri(i, j, k, rampas.length ? 7 : 4); if (rampas.length) for (let q = o; q < J.length; q++) baixo.add(J[q]); } } passa(I.length);
  for (const i of baixo) { const d = R(le('p', i, 0), le('p', i, 2)); if (!d) continue; if (i < N) p[i * 3 + 1] -= d * .95; else X.p[(i - N) * 3 + 1] -= d * .95; /* um tico menos que a calçada de baixo, senão ela aparece por cima */ } if (nv === N) return { p, n, c, u, a, I };
  const S = {}; for (const q in K) { S[q] = new O[q].constructor(nv * K[q]); S[q].set(O[q]); S[q].set(X[q], N * K[q]); } return { ...S, I: Uint32Array.from(J) };
}
