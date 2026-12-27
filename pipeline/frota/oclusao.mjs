// Quanto do céu chega a cada ponto do carro: vão de porta, caixa de roda, embaixo do acolchoado, canto do banco. Fica no quarto byte da cor (aCor.a), que só o vidro usava, e o material escurece a luz de ambiente com ele.
//   node pipeline/frota/oclusao.mjs nome ...     refaz nos .bin que já existem, sem mudar a forma. npm run assa chama sozinho
import { pathToFileURL } from 'node:url';
const NIVEIS = 14; // cada raio a mais custa tempo de assar; menos degraus de cinza deixam o arquivo menor
// peça: [quem faz sombra nela, alcance em metros, quanto o raio sai da chapa, raios]
const ALVO = {
  corpo0: [['corpo0', 'roda0'], .45, .0012, 24], interior0: [['corpo0', 'interior0'], .38, .0012, 44], volante0: [['volante0'], .12, .0012, 24], roda0: [['roda0_'], .20, .0012, 24], roda0t: [['roda0t_'], .20, .0012, 24], roda1t: [['roda1t_'], .20, .003, 24],
  corpo1: [['corpo1', 'roda1'], .45, .003, 32], roda1: [['roda1_'], .20, .003, 24], inteiro1: [['inteiro1'], .45, .004, 32], inteiro2: [['inteiro2'], .45, .008, 64] };
// direções fixas com peso de cosseno: as mesmas em todo ponto, para não haver chuvisco entre vizinhos
const leque = RAIOS => Array.from({ length: RAIOS }, (_, i) => { const u = (i + .5) / RAIOS, r = Math.sqrt(u), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
export function arvore(T) { // T: Float32Array com nove números por triângulo
  const n = T.length / 9, o = new Uint32Array(n), C = new Float32Array(n * 3), cx = [], fi = []; for (let i = 0; i < n; i++) { o[i] = i; for (let k = 0; k < 3; k++) C[i * 3 + k] = (T[i * 9 + k] + T[i * 9 + 3 + k] + T[i * 9 + 6 + k]) / 3; }
  const faz = (a, b) => { const id = fi.length / 2; fi.push(0, 0); const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { for (let j = 0; j < 3; j++) { const v = T[o[i] * 9 + j * 3 + k]; if (v < m[k]) m[k] = v; if (v > m[k + 3]) m[k + 3] = v; } const v = C[o[i] * 3 + k]; if (v < c[k]) c[k] = v; if (v > c[k + 3]) c[k + 3] = v; }
    for (const v of m) cx.push(v); const e = [0, 1, 2].map(k => c[k + 3] - c[k]), k = e.indexOf(Math.max(...e)); if (b - a <= 4 || e[k] < 1e-7) { fi[id * 2] = a; fi[id * 2 + 1] = a - b; return id; }
    o.subarray(a, b).sort((p, q) => C[p * 3 + k] - C[q * 3 + k]); const h = a + b >> 1; const l = faz(a, h), r = faz(h, b); fi[id * 2] = l; fi[id * 2 + 1] = r; return id; };
  faz(0, n); return { T, o, cx: Float32Array.from(cx), fi: Int32Array.from(fi) };
}
const pilha = new Int32Array(256); let costas = 0;
export function acha({ T, o, cx, fi }, x, y, z, dx, dy, dz, tm) { // distância do primeiro triângulo; costas = 1 quando ele é visto por trás e de muito perto
  const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let s = 0; pilha[s++] = 0; costas = 0;
  while (s) { const i = pilha[--s], c = i * 6; const a = (cx[c] - x) * ix, b = (cx[c + 3] - x) * ix, d = (cx[c + 1] - y) * iy, e = (cx[c + 4] - y) * iy, f = (cx[c + 2] - z) * iz, g = (cx[c + 5] - z) * iz, t0 = Math.max(Math.min(a, b), Math.min(d, e), Math.min(f, g)), t1 = Math.min(Math.max(a, b), Math.max(d, e), Math.max(f, g)); if (t1 < 0 || t0 > t1 || t0 > tm) continue;
    const l = fi[i * 2], r = fi[i * 2 + 1]; if (r > 0) { const p = l * 6, q = r * 6, w = (cx[q] + cx[q + 3] - cx[p] - cx[p + 3]) * dx + (cx[q + 1] + cx[q + 4] - cx[p + 1] - cx[p + 4]) * dy + (cx[q + 2] + cx[q + 5] - cx[p + 2] - cx[p + 5]) * dz; if (w > 0) { pilha[s++] = r; pilha[s++] = l; } else { pilha[s++] = l; pilha[s++] = r; } continue; } // o de perto primeiro
    for (let q = l; q < l - r; q++) { const k = o[q] * 9, ax = T[k + 3] - T[k], ay = T[k + 4] - T[k + 1], az = T[k + 5] - T[k + 2], bx = T[k + 6] - T[k], by = T[k + 7] - T[k + 1], bz = T[k + 8] - T[k + 2], px = dy * bz - dz * by, py = dz * bx - dx * bz, pz = dx * by - dy * bx, det = ax * px + ay * py + az * pz; if (Math.abs(det) < 1e-14) continue; const inv = 1 / det, sx = x - T[k], sy = y - T[k + 1], sz = z - T[k + 2], u = (sx * px + sy * py + sz * pz) * inv; if (u < 0 || u > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (bx * qx + by * qy + bz * qz) * inv; if (t > 0 && t < tm) { tm = t; costas = det < 0 && t < .06 ? 1 : 0; } } }
  return tm;
}
// M: { nome: { P, N (três por ponto), C (quatro ou oito por ponto, com o byte da opacidade em C[i * passo + 3]), I } }; eixo: onde cada roda fica
export function oclui(M, eixo, passo) {
  const tri = (m, muda) => { const r = new Float32Array(m.I.length * 3); for (let i = 0; i < m.I.length; i++) { const p = [m.P[m.I[i] * 3], m.P[m.I[i] * 3 + 1], m.P[m.I[i] * 3 + 2]]; r.set(muda ? muda(p) : p, i * 3); } return r; };
  const soma = L => { const r = new Float32Array(L.reduce((s, x) => s + x.length, 0)); let o = 0; for (const x of L) { r.set(x, o); o += x.length; } return r; };
  const cena = q => soma(q.flatMap(k => { const m = M[k.replace('_', '')]; if (!m) return []; return /^roda.$/.test(k) ? [[1, eixo.xd, eixo.zd], [-1, eixo.xd, eixo.zd], [1, eixo.xt, eixo.zt], [-1, eixo.xt, eixo.zt], ...(eixo.zu === undefined ? [] : [[1, eixo.xt, eixo.zu], [-1, eixo.xt, eixo.zu]])].map(([s, x, z], i) => tri(i > 1 && M[k + 't'] || m, p => [s * (p[0] + x), p[1] + eixo.r, s * p[2] + z])) : [tri(m)]; }));
  for (const k in ALVO) {
    const m = M[k]; if (!m) continue; const [quem, D, sai, RAIOS] = ALVO[k], DIR = leque(RAIOS), A = arvore(cena(quem)), n = m.P.length / 3, ao = new Float32Array(n), ruim = new Uint8Array(n);
    const ve = (i, lado) => { // [luz que chega, enterrado]
      let nx = m.N[i * 3] * lado, ny = m.N[i * 3 + 1] * lado, nz = m.N[i * 3 + 2] * lado; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const s = nz < 0 ? -1 : 1, a = -1 / (s + nz), b = nx * ny * a, ux = 1 + s * nx * nx * a, uy = s * b, uz = -s * nx, vx = b, vy = s + ny * ny * a, vz = -ny;
      const x = m.P[i * 3] + nx * sai, y = m.P[i * 3 + 1] + ny * sai, z = m.P[i * 3 + 2] + nz * sai; let o = 0, c = 0;
      for (const [p, q, w] of DIR) { const t = acha(A, x, y, z, ux * p + vx * q + nx * w, uy * p + vy * q + ny * w, uz * p + vz * q + nz * w, D); if (t < D) { c += costas; o += 1 - t / D; } }
      return [1 - o / RAIOS, c > RAIOS * .4 ? 1 : 0]; // ponto enterrado em outra peça: quase todo raio bate logo nas costas de alguém
    };
    for (let i = 0; i < n; i++) { [ao[i], ruim[i]] = ve(i, 1); if (ruim[i] || ao[i] < .35) { const [a, r] = ve(i, -1); if (!r && (ruim[i] || a > ao[i])) { ao[i] = a; ruim[i] = 0; } if (ao[i] < .08) ruim[i] = 1; } } // forro e chapa de um lado só: a normal aponta para a rua, e quem se vê é o outro lado
    // o enterrado não conta: nem o fechado dos dois lados, que ninguém vê: herda dos vizinhos, senão mancha de preto o triângulo inteiro
    for (let v = 0; v < 6; v++) { const S = new Float32Array(n), Q = new Uint16Array(n); for (let t = 0; t < m.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = m.I[t + e], b = m.I[t + (e + 1) % 3]; if (ruim[a] && !ruim[b]) { S[a] += ao[b]; Q[a]++; } if (ruim[b] && !ruim[a]) { S[b] += ao[a]; Q[b]++; } } let foi = 0; for (let i = 0; i < n; i++) if (ruim[i] && Q[i]) { ao[i] = S[i] / Q[i]; ruim[i] = 0; foi++; } if (!foi) break; }
    for (let i = 0; i < n; i++) m.C[i * passo + 3] = Math.round(Math.round(ao[i] * NIVEIS) / NIVEIS * 255);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { le, regrava } = await import('./arquivo.mjs');
  for (const nome of process.argv.slice(2)) {
    const F = [nome + '.bin', nome + '.perto.bin'].map(a => [a, le(a)]), M = {}, L = F[0][1].J.L;
    for (const [, { J, corpo }] of F) for (const q of J.pecas) { const v = (T, i, n) => new T(corpo.buffer.slice(corpo.byteOffset + i, corpo.byteOffset + i + n * T.BYTES_PER_ELEMENT)), p = v(Int16Array, q.p, q.n * 4), r = v(Int16Array, q.q, q.n * 4), P = new Float32Array(q.n * 3), N = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 4 + k] / 32767 * L; N[i * 3 + k] = r[i * 4 + k] / 32767; } M[q.nome] = { P, N, C: corpo.subarray(q.c, q.c + q.n * 4), I: v(q.n < 65536 ? Uint16Array : Uint32Array, q.i, q.ni) }; }
    oclui(M, F[0][1].J.eixo, 4); console.log(nome, F.map(([a, x]) => (regrava(a, x) / 1e6).toFixed(3) + ' MB').join(' e '));
  }
}
