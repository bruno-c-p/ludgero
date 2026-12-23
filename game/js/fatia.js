// Corta uma malha grande em quadras pequenas e ordena os triângulos de cada uma do maior para o menor. Só contas, sem three.js: roda na linha principal (lote.js) e no quadra_w.js.
const AREA = [.6, .16, .05, .02, 0]; export const NF = AREA.length; // m² de cada faixa de tamanho
export const raro = T => T === 2 || T === 14 || T === 20 || T > 32; // tipos que precisam do material completo dos prédios (buildings.js)
const lado = (x, z) => Math.abs(x) < 320 && Math.abs(z) < 320 ? 32 : 64; // quadra menor no centro, que é onde há mais coisa
// P: posições; ix: índices; dono(t): número da malha de origem do triângulo t; raroV(v): o vértice v é de tipo raro; porte: separa por tamanho
// Devolve os índices na ordem nova e as quadras { im, ra, i, fim[faixa], caixa, centro, raio }
export function fatia(P, ix, dono, raroV, porte) {
  const nt = ix.length / 3, I = new Uint32Array(ix.length), kt = new Uint32Array(nt), q = [], mapa = new Map(); let uk = -1, ud = null;
  for (let t = 0, i = 0; t < nt; t++, i += 3) {
    const A = ix[i] * 3, B = ix[i + 1] * 3, D = ix[i + 2] * 3, x = (P[A] + P[B] + P[D]) / 3, z = (P[A + 2] + P[B + 2] + P[D + 2]) / 3, S = lado(x, z), im = dono ? dono(t) : 0, ra = raroV && raroV(ix[i]) ? 1 : 0, k = (((im * 1024 + Math.floor(x / S) + 512) * 1024 + Math.floor(z / S) + 512) * 2 + (S === 32 ? 1 : 0)) * 2 + ra; let c = k === uk ? ud : mapa.get(k);
    if (!c) { mapa.set(k, c = { im, ra, j: q.length, n: new Uint32Array(NF), x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 }); q.push(c); } uk = k; ud = c; let f = 0;
    if (porte) { const ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[D] - P[A], vy = P[D + 1] - P[A + 1], vz = P[D + 2] - P[A + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, s2 = (X * X + Y * Y + Z * Z) / 4; while (s2 < AREA[f] * AREA[f]) f++; }
    c.n[f]++; kt[t] = c.j * NF + f; for (const v of [A, B, D]) { const X = P[v], Y = P[v + 1], Z = P[v + 2]; if (X < c.x0) c.x0 = X; if (X > c.x1) c.x1 = X; if (Y < c.y0) c.y0 = Y; if (Y > c.y1) c.y1 = Y; if (Z < c.z0) c.z0 = Z; if (Z > c.z1) c.z1 = Z; }
  }
  const at = new Uint32Array(q.length * NF); let o = 0; for (const c of q) { c.i = o * 3; c.fim = new Uint32Array(NF); for (let f = 0; f < NF; f++) { at[c.j * NF + f] = o; o += c.n[f]; c.fim[f] = o * 3 - c.i; } c.x = (c.x0 + c.x1) / 2; c.y = (c.y0 + c.y1) / 2; c.z = (c.z0 + c.z1) / 2; c.r = Math.hypot(c.x1 - c.x0, c.y1 - c.y0, c.z1 - c.z0) / 2; }
  for (let t = 0, i = 0; t < nt; t++, i += 3) { const d = at[kt[t]]++ * 3; I[d] = ix[i]; I[d + 1] = ix[i + 1]; I[d + 2] = ix[i + 2]; }
  return { I, q };
}
