// O que o tempo faz na parede, medido na malha e não sorteado no programa: altura acima do chão, onde a parede acaba em cima e onde há peitoril. Só contas, sem three.js: roda no quadra_w.js e no core.js.
// Vai em lugares que já existiam e estavam vazios, sem um byte a mais na placa: o alfa da cor e os dois últimos números de aP no reboco (tipo 4). Quem lê é buildings.js:
//   alfa = altura acima do chão, de -2,55 a 22,95 m; 1 = ninguém mediu, não suja
//   reboco: aP = [4, semente da casa, -1, topo do pano em v]. A casa inteira ganha a mesma semente: um acabamento e uma idade só
//   reboco sob peitoril: aP = [4, semente, -2 - comprimento do escorrido, altura do peitoril em v], e o alfa é de 0 a 1 de um lado ao outro da janela
const SUJA = new Uint8Array(64); for (const t of [1, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 17, 29, 30, 31]) SUJA[t] = 1;
export const suja = t => t >= 0 && t < 64 && SUJA[t | 0] === 1, codifica = h => { const v = Math.round((h + 2.55) * 10); return v < 0 ? 0 : v > 254 ? 254 : v; };
const sorte = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// semente e topo de cada pano de reboco. dono[v] = obra do vértice; obras = [{ a }]
export function panos({ p, n, u, a, I }, dono, obras) {
  const N = dono.length, pai = new Int32Array(N).fill(-1), raiz = i => { let r = i; while (pai[r] >= 0) r = pai[r]; while (pai[i] >= 0) { const q = pai[i]; pai[i] = r; i = q; } return r; }, sd = obras.map(o => 1 + Math.floor(sorte(Math.round(o.a[0] * 4), Math.round(o.a[1] * 4)) * 28)), pe = i => a[i * 4] === 4 && Math.abs(n[i * 4 + 1]) < 40;
  for (let f = 0; f < I.length; f += 3) { const i = I[f]; if (!pe(i)) continue; const r = raiz(i); for (const j of [I[f + 1], I[f + 2]]) { const q = raiz(j); if (q !== r && pe(j)) pai[q] = r; } }
  const T = new Map(); for (let i = 0; i < N; i++) if (pe(i)) { const r = raiz(i), v = u[i * 2 + 1], y = p[i * 3 + 1]; let t = T.get(r); if (!t) T.set(r, t = [v, y, v, y]); if (v < t[0]) { t[0] = v; t[1] = y; } if (v > t[2]) { t[2] = v; t[3] = y; } }
  for (let i = 0, j = 0; i < N; i++, j += 4) if (a[j] === 4) { let alto = 99; if (pe(i)) { const t = T.get(raiz(i)), d = t[2] - t[0]; if (d > .35 && Math.abs(t[3] - t[1] - d) < .06 + d * .2) alto = Math.round(t[2] * 10) / 10; } a[j + 1] = sd[dono[i]]; a[j + 2] = -1; a[j + 3] = alto; }
}
// altura de cada vértice que suja. H = chão
export function mede(m, H) { const { p, c, a } = m; for (let i = 0, k = a.length / 4; i < k; i++) if (suja(a[i * 4])) c[i * 4 + 3] = codifica(p[i * 3 + 1] - H(p[i * 3], p[i * 3 + 2])); }
// Janela escorre: o reboco embaixo de cada peitoril ganha uma pele de dois triângulos, 4 mm à frente, com as mesmas cores e a mesma posição na textura, para o programa saber onde pingar. Nas beiras ela é igual à parede.
const FIM = .62; // o escorrido para antes do respingo do chão
export function peitoris({ p, n, c, u, a, I }, dono, H) {
  const N = dono.length, J = new Map(), ret = f => { const i = I[f], j = I[f + 1], k = I[f + 2], l = I[f + 5]; return I[f + 3] === i && I[f + 4] === k && i < N && l < N && Math.abs(n[i * 4 + 1]) < 20 && Math.abs(p[i * 3 + 1] - p[j * 3 + 1]) < .02 && Math.hypot(p[i * 3] - p[l * 3], p[i * 3 + 2] - p[l * 3 + 2]) < .02 && p[l * 3 + 1] > p[i * 3 + 1] ? [i, j, k, l] : null; };
  const plano = i => { const x = n[i * 4], z = n[i * 4 + 2], l = Math.hypot(x, z) || 1; return [x / l, z / l]; }, ao = (q, i) => q[1] * p[i * 3] - q[0] * p[i * 3 + 2], fora = (q, i) => q[0] * p[i * 3] + q[1] * p[i * 3 + 2];
  for (let f = 0; f + 5 < I.length; f += 3) { const i = I[f]; if (a[i * 4] !== 34) continue; const r = ret(f); if (!r) continue; f += 3; const q = plano(i), s = ao(q, r[0]), t = ao(q, r[1]), y0 = p[i * 3 + 1], y1 = p[r[3] * 3 + 1]; if (y0 - H(p[i * 3], p[i * 3 + 2]) < FIM + .3) continue; const L = J.get(dono[i]) || J.set(dono[i], []).get(dono[i]), v = { q, d: fora(q, i), s: Math.min(s, t), t: Math.max(s, t), y0, y1 };
    const viz = L.find(w => w.q[0] * q[0] + w.q[1] * q[1] > .99 && Math.abs(w.d - v.d) < .08 && Math.abs(w.y0 - y0) < .08 && w.s < v.t + .22 && w.t > v.s - .22); if (viz) { viz.s = Math.min(viz.s, v.s); viz.t = Math.max(viz.t, v.t); viz.y1 = Math.max(viz.y1, y1); } else L.push(v); }
  for (const [k, L] of J) J.set(k, L.filter(v => v.t - v.s > .3 && v.t - v.s < 4 && v.y1 - v.y0 > .35 && !L.some(w => w !== v && w.q[0] * v.q[0] + w.q[1] * v.q[1] > .99 && w.s < v.t - .1 && w.t > v.s + .1 && v.y0 > w.y0 && v.y0 - w.y1 < .3)));
  const S = [];
  if (J.size) for (let f = 0; f + 5 < I.length; f += 3) { const i = I[f]; if (a[i * 4] !== 4 || !J.has(dono[i])) continue; const r = ret(f); if (!r) continue; const [A, B, , D] = r, q = plano(A), s0 = ao(q, A), s1 = ao(q, B), y0 = p[A * 3 + 1], y1 = p[D * 3 + 1], lar = Math.abs(s1 - s0), d = fora(q, A); f += 3; if (lar < .3 || y1 - y0 < .3) continue;
    const g = Math.max(H(p[A * 3], p[A * 3 + 2]), H(p[B * 3], p[B * 3 + 2])), F = []; for (const w of J.get(dono[A])) { if (w.q[0] * q[0] + w.q[1] * q[1] < .99 || d - w.d < -.06 || d - w.d > .36) continue; const e0 = Math.max(Math.min(s0, s1), w.s - .09), e1 = Math.min(Math.max(s0, s1), w.t + .09), ys = Math.abs(y1 - w.y0 + .05) < .12 ? y1 : w.y0 - .05; if (e1 - e0 < .25 || ys > y1 + .001 || ys < y0 + .25) continue; const L = Math.min(1.25, Math.floor((ys - Math.max(y0, g + FIM)) * 4) / 4); if (L < .25) continue;
      const x = (e0 - s0) / (s1 - s0), X = (e1 - s0) / (s1 - s0); F.push({ x: Math.min(x, X), X: Math.max(x, X), y: (ys - L - y0) / (y1 - y0), Y: (ys - y0) / (y1 - y0), L }); }
    for (const w of F) S.push([r, w, q]); }
  if (!S.length) return { p, n, c, u, a, I }; const nv = p.length / 3, K = [[p, 3], [n, 4], [c, 4], [u, 2], [a, 4]], O = K.map(([A, k]) => { const o = new A.constructor((nv + S.length * 4) * k); o.set(A); return o; }), Z = new Uint32Array(I.length + S.length * 6); Z.set(I); let v = nv, o = I.length;
  for (const [[A, B, C, D], w, q] of S) { Z.set([v, v + 1, v + 2, v, v + 2, v + 3], o); o += 6; for (const [s, t] of [[w.x, w.y], [w.X, w.y], [w.X, w.Y], [w.x, w.Y]]) { K.forEach(([M, k], e) => { for (let j = 0; j < k; j++) { const z = (M[A * k + j] * (1 - s) + M[B * k + j] * s) * (1 - t) + (M[C * k + j] * s + M[D * k + j] * (1 - s)) * t; O[e][v * k + j] = e === 1 || e === 2 ? Math.round(z) : e === 4 ? M[A * k + j] : z; } });
      O[0][v * 3] += q[0] * .004; O[0][v * 3 + 2] += q[1] * .004; O[2][v * 4 + 3] = Math.round((s - w.x) / (w.X - w.x) * 255); O[4][v * 4 + 2] = -2 - w.L; O[4][v * 4 + 3] = Math.round((u[A * 2 + 1] + (u[D * 2 + 1] - u[A * 2 + 1]) * w.Y) * 20) / 20; v++; } }
  return { p: O[0], n: O[1], c: O[2], u: O[3], a: O[4], I: Z };
}
