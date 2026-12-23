// Frota: núcleo de geometria. Tudo aqui é conta: superfície por estações, recorte por curva implícita, dobra de chapa, perfil varrido e torno.
// Metros, frente em +Z, esquerda em +X, chão em y = 0. Vértice = { p, n, u, v }; malha = { V, T } com T em trios, sentido anti-horário visto de fora.
import * as THREE from 'three';
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// Curva cúbica natural C2 por valores em nós arbitrários (várias colunas de uma vez).
export function spline(ts, rows) {
  const n = ts.length, D = rows[0].length, M = rows.map(() => new Array(D).fill(0));
  for (let d = 0; d < D; d++) {
    const c = new Array(n).fill(0), r = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) { const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i], b = 2 * (h0 + h1) - h0 * c[i - 1]; c[i] = h1 / b; r[i] = (6 * ((rows[i + 1][d] - rows[i][d]) / h1 - (rows[i][d] - rows[i - 1][d]) / h0) - h0 * r[i - 1]) / b; }
    for (let i = n - 2; i > 0; i--) M[i][d] = r[i] - c[i] * M[i + 1][d];
  }
  return t => {
    let i = 0; while (i < n - 2 && ts[i + 1] < t) i++; const h = ts[i + 1] - ts[i], a = (ts[i + 1] - t) / h, b = 1 - a, o = new Array(D);
    for (let d = 0; d < D; d++) o[d] = a * rows[i][d] + b * rows[i + 1][d] + ((a * a * a - a) * M[i][d] + (b * b * b - b) * M[i + 1][d]) * h * h / 6; return o;
  };
}
// Curva passando por pontos, parâmetro 0..1 pelo comprimento da corda.
export function curva(pts, fechada) {
  if (fechada) pts = [pts.at(-3), pts.at(-2), pts.at(-1), ...pts, pts[0], pts[1], pts[2]];
  const t = [0]; for (let i = 1; i < pts.length; i++) t.push(t[i - 1] + Math.max(1e-6, Math.hypot(...pts[i].map((x, k) => x - pts[i - 1][k])))); const s = spline(t, pts);
  const a = fechada ? t[3] : 0, b = fechada ? t[pts.length - 3] : t.at(-1); const f = x => s(a + (b - a) * x); f.comp = b - a; f.nos = t.map(x => (x - a) / (b - a)); return f;
}
// Distância com sinal a um polígono (negativa dentro), cantos arredondados por r.
export function poli(pts, r = 0) {
  const n = pts.length; let A = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; A += a[0] * b[1] - a[1] * b[0]; } if (A < 0) pts = pts.slice().reverse();
  if (r) { // encolhe r para dentro e devolve r na distância
    const L = pts.map((a, i) => { const b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] - dy / l * r, a[1] + dx / l * r, dx / l, dy / l]; });
    pts = L.map((l, i) => { const k = L[(i + n - 1) % n], c = k[2] * l[3] - k[3] * l[2]; if (Math.abs(c) < 1e-4) return [l[0], l[1]]; const s = ((l[0] - k[0]) * l[3] - (l[1] - k[1]) * l[2]) / c; return [k[0] + k[2] * s, k[1] + k[3] * s]; });
  }
  return (x, y) => {
    let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) {
      const a = pts[i], b = pts[j], ex = b[0] - a[0], ey = b[1] - a[1], wx = x - a[0], wy = y - a[1], t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey)), bx = wx - ex * t, by = wy - ey * t; d = Math.min(d, bx * bx + by * by);
      const c1 = y >= a[1], c2 = y < b[1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    } return s * Math.sqrt(d) - r;
  };
}
// Arredonda (corte de quina de Chaikin) as dobras abertas de um contorno e deixa as quinas de verdade no lugar.
export function macia(pts, vezes = 3, ang = 48) {
  const viva = pts.map((p, i) => { const n = pts.length, a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], x = Math.atan2(p[1] - a[1], p[0] - a[0]), y = Math.atan2(b[1] - p[1], b[0] - p[0]); let d = Math.abs(y - x) * 180 / Math.PI; if (d > 180) d = 360 - d; return d > ang; }); let P = pts.map((p, i) => [p[0], p[1], viva[i]]);
  for (let z = 0; z < vezes; z++) { const o = []; P.forEach((p, i) => { if (p[2]) return o.push(p); const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; o.push([mix(p[0], a[0], .25), mix(p[1], a[1], .25), 0], [mix(p[0], b[0], .25), mix(p[1], b[1], .25), 0]); }); P = o; } return P;
}
// Mesma coisa com contorno curvo: pontos viram curva fechada antes.
export const poliCurvo = (pts, n = 72) => { const c = curva(pts, 1); return poli(Array.from({ length: n }, (_, i) => c(i / n))); };

// Normal numérica de uma superfície S(u,v).
export function normalDe(S, u, v, e = 6e-4) { const n = norm(cross(sub(S(u, v + e), S(u, v - e)), sub(S(u + e, v), S(u - e, v)))); return n; }
export const vert = (S, u, v, sg = 1) => ({ p: S(u, v), n: mul(normalDe(S, u, v), sg), u, v });
// Grade nu x nv sobre S; us/vs podem ser listas para concentrar linhas onde a curva aperta.
export function grade(S, us, vs, sg = 1, fecha) {
  const V = [], T = [], a = Array.isArray(us) ? us : lin(us), b = Array.isArray(vs) ? vs : lin(vs), w = b.length; for (const u of a) for (const v of b) V.push(vert(S, u, v, sg));
  for (let i = 0; i < a.length - 1; i++) for (let j = 0; j < w - 1; j++) { const k = i * w + j, q = (V[k + 1].p, sg > 0 ? [k, k + 1, k + w, k + 1, k + w + 1, k + w] : [k, k + w, k + 1, k + 1, k + w, k + w + 1]); T.push(...q); }
  return limpa({ V, T });
}
export const lin = (n, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
export function limpa(m) { const T = []; for (let i = 0; i < m.T.length; i += 3) { const [a, b, c] = [m.T[i], m.T[i + 1], m.T[i + 2]], A = m.V[a].p; if (len(cross(sub(m.V[b].p, A), sub(m.V[c].p, A))) > 1e-9) T.push(a, b, c); } m.T = T; return m; }

// Superfície por parâmetro (u, v) ou implícita (campo f = 0, veja implicita): ponto entre dois vértices e normal, sempre em cima dela.
const entre = (S, A, B, t) => { if (S.campo) return { p: S.cola(mix3(A.p, B.p, t)) }; const u = mix(A.u, B.u, t), v = mix(A.v, B.v, t); return { p: S(u, v), u, v }; }, normalEm = (S, q, sg) => S.campo ? S.normal(q.p) : mul(normalDe(S, q.u, q.v), sg);
export function implicita(campo) {
  const grad = (p, e = 5e-4) => [0, 1, 2].map(k => { const a = p.slice(), b = p.slice(); a[k] += e; b[k] -= e; return (campo(a) - campo(b)) / (2 * e); });
  const cola = (p, n = 5) => { for (let i = 0; i < n; i++) { const f = campo(p); if (Math.abs(f) < 1e-7) break; const g = grad(p), k = dot(g, g) || 1; p = add(p, g, -clamp(f / k, -.03, .03)); } return p; };
  // primeiro ponto da pele no raio que vem de fora (o) na direção d
  const raio = (o, d, max = 4) => { let a = 0; for (let t = 0; t < max; t += .01) { if (campo(add(o, d, t)) < 0) { let b = t; a = t - .01; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (campo(add(o, d, m)) < 0) b = m; else a = m; } const p = add(o, d, b); return { p, n: norm(grad(p)) }; } } return null; };
  return { campo, cola, raio, normal: (p, e) => norm(grad(p, e)) };
}
// Malha de um campo dentro da caixa [a, b], célula h (redes de superfície), com cada vértice levado para cima da pele.
export function pele(S, a, b, h) {
  const N = [0, 1, 2].map(k => Math.ceil((b[k] - a[k]) / h)), H = N.map((n, k) => (b[k] - a[k]) / n), W = [1, N[0] + 1, (N[0] + 1) * (N[1] + 1)], F = new Float64Array(W[2] * (N[2] + 1)), P = (i, j, k) => [a[0] + i * H[0], a[1] + j * H[1], a[2] + k * H[2]];
  for (let k = 0; k <= N[2]; k++) for (let j = 0; j <= N[1]; j++) for (let i = 0; i <= N[0]; i++) F[i + j * W[1] + k * W[2]] = S.campo(P(i, j, k)); const V = [], T = [], id = new Map();
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) {
    const o = i + j * W[1] + k * W[2]; let s = [0, 0, 0], n = 0; for (let e = 0; e < 3; e++) for (let q = 0; q < 4; q++) { const x = (e + 1) % 3, y = (e + 2) % 3, c = [0, 0, 0]; c[x] = q & 1; c[y] = q >> 1; const A = o + c[0] + c[1] * W[1] + c[2] * W[2], f = F[A], g = F[A + W[e]]; if (f < 0 === g < 0) continue; c[e] = f / (f - g); s = add(s, c); n++; }
    if (!n) continue; const p = S.cola(P(i + s[0] / n, j + s[1] / n, k + s[2] / n), 8); id.set(o, V.length); V.push({ p, n: S.normal(p) });
  }
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) { const c = [i, j, k], o = i + j * W[1] + k * W[2]; for (let e = 0; e < 3; e++) { const x = (e + 1) % 3, y = (e + 2) % 3; if (!c[x] || !c[y]) continue; const f = F[o] < 0; if (f === F[o + W[e]] < 0) continue; const q = [o, o - W[x], o - W[x] - W[y], o - W[y]].map(z => id.get(z)); if (!f) q.reverse(); const d = (u, v) => len(sub(V[q[u]].p, V[q[v]].p)); d(0, 2) < d(1, 3) ? T.push(q[0], q[1], q[2], q[0], q[2], q[3]) : T.push(q[0], q[1], q[3], q[1], q[2], q[3]); } }
  return limpa({ V, T });
}

// Corta a malha pela curva f = 0. Devolve [dentro (f < 0), fora]. O vértice novo é achado sobre a superfície S, não na corda.
export function corta(m, S, f, sg = 1) {
  const F = m.V.map(q => { let x = f(q.p, q); return Math.abs(x) < 1e-6 ? 1e-6 : x; }), nv = new Map(), out = [0, 1].map(() => ({ V: [], T: [], M: new Map() }));
  const pt = (a, b) => {
    const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (nv.has(k)) return nv.get(k); const A = m.V[a], B = m.V[b]; let lo = 0, hi = 1; const s0 = Math.sign(F[a]);
    let q; for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2; q = entre(S, A, B, t); if (Math.sign(f(q.p, q)) === s0) lo = t; else hi = t; }
    q.n = normalEm(S, q, sg); q.c = 1; nv.set(k, q); return q;
  };
  const put = (o, q) => { let i = o.M.get(q); if (i === undefined) { i = o.V.length; o.V.push(q); o.M.set(q, i); } return i; }, tri = (o, ...q) => o.T.push(...q.map(x => put(o, x)));
  for (let i = 0; i < m.T.length; i += 3) {
    const t = [m.T[i], m.T[i + 1], m.T[i + 2]], s = t.map(k => F[k] < 0 ? 0 : 1), n = s[0] + s[1] + s[2]; if (n === 0 || n === 3) { tri(out[s[0]], ...t.map(k => m.V[k])); continue; }
    const k = n === 1 ? s.indexOf(1) : s.indexOf(0), a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], ab = pt(a, b), ac = pt(a, c); tri(out[s[k]], m.V[a], ab, ac); const o = out[1 - s[k]]; tri(o, ab, m.V[b], m.V[c]); tri(o, ab, m.V[c], ac);
  }
  return out.map(o => limpa({ V: o.V, T: o.T }));
}
// Divide só os triângulos em que quer(p, vértice, lado, A, B) pede mais detalhe (A e B: as pontas do lado), sem abrir costura entre vizinhos.
export function refina(m, S, quer, vezes = 2, sg = 1) {
  for (let z = 0; z < vezes; z++) {
    const M = new Map(), T = [], V = m.V.slice(), ar = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (M.has(k)) return M.get(k); const A = V[a], B = V[b], l = len(sub(A.p, B.p)), q = entre(S, A, B, .5); let r = -1; if (quer(q.p, q, l, A, B)) { r = V.length; q.n = normalEm(S, q, sg); V.push(q); } M.set(k, r); return r; };
    for (let i = 0; i < m.T.length; i += 3) {
      const [a, b, c] = [m.T[i], m.T[i + 1], m.T[i + 2]], x = ar(a, b), y = ar(b, c), w = ar(c, a), n = (x >= 0) + (y >= 0) + (w >= 0);
      if (!n) T.push(a, b, c); else if (n === 3) T.push(a, x, w, x, b, y, w, y, c, x, y, w);
      else { let q = [a, b, c, x, y, w]; while (!(n === 1 ? q[3] >= 0 : q[5] < 0)) q = [q[1], q[2], q[0], q[4], q[5], q[3]]; const [A, B, C, X, Y] = q; n === 1 ? T.push(A, X, C, X, B, C) : T.push(X, B, Y, A, X, C, X, Y, C); }
    } m = { V, T };
  } return limpa(m);
}
// Contornos abertos da malha, em ordem, com o material à esquerda. filtro(vértice) escolhe quais bordas interessam.
export function bordas(m, filtro = () => 1) {
  const K = new Map(), key = q => q.p.map(x => Math.round(x * 2e5)).join(), id = m.V.map(q => { const k = key(q); if (!K.has(k)) K.set(k, q); return k; }), E = new Map();
  for (let i = 0; i < m.T.length; i += 3) for (let j = 0; j < 3; j++) { const a = id[m.T[i + j]], b = id[m.T[i + (j + 1) % 3]]; if (a === b) continue; if (E.has(b + '|' + a)) E.delete(b + '|' + a); else E.set(a + '|' + b, [a, b]); }
  const nx = new Map(); for (const [a, b] of E.values()) if (filtro(K.get(a)) && filtro(K.get(b))) nx.set(a, b); const R = [], pre = new Set(nx.values());
  const anda = a => { const l = [K.get(a)]; let c = a; while (nx.has(c)) { const b = nx.get(c); nx.delete(c); c = b; if (c === a) { l.fechado = 1; break; } l.push(K.get(c)); } R.push(l); };
  for (const a of [...nx.keys()]) if (nx.has(a) && !pre.has(a)) anda(a); for (const a of [...nx.keys()]) if (nx.has(a)) anda(a); return R.filter(l => l.length > 2);
}
// Reamostra um contorno em passos iguais de ~h e alisa de leve as normais e posições.
export function passo(l, h, vezes = 1) {
  const P = l.slice(); if (l.fechado) P.push(l[0]); const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + len(sub(P[i].p, P[i - 1].p))); const L = s.at(-1), n = Math.max(l.fechado ? 8 : 2, Math.round(L / h)), o = []; let k = 0;
  for (let i = 0; i < n + (l.fechado ? 0 : 1); i++) { const t = L * i / n; while (k < s.length - 2 && s[k + 1] < t) k++; const w = clamp((t - s[k]) / ((s[k + 1] - s[k]) || 1)); o.push({ p: mix3(P[k].p, P[k + 1].p, w), n: norm(mix3(P[k].n, P[k + 1].n, w)) }); }
  for (let z = 0; z < vezes; z++) { const q = o.map(x => ({ ...x })); const m = o.length; for (let i = 0; i < m; i++) { if (!l.fechado && (i === 0 || i === m - 1)) continue; const a = q[(i + m - 1) % m], b = q[(i + 1) % m]; o[i].p = add(mul(q[i].p, .5), add(a.p, b.p), .25); o[i].n = norm(add(mul(q[i].n, .5), add(a.n, b.n), .25)); } }
  o.fechado = l.fechado; return o;
}
const tang = (l, i) => { const n = l.length, a = l.fechado ? l[(i + n - 1) % n] : l[Math.max(0, i - 1)], b = l.fechado ? l[(i + 1) % n] : l[Math.min(n - 1, i + 1)]; return norm(sub(b.p, a.p)); };
// Dobra da chapa para dentro na borda: raio r e depois aba reta até prof. É isso que faz a folga da porta ter sombra e um fio de brilho.
export function dobra(l, prof = .014, r = .0022) {
  const V = [], T = [], n = l.length, C = [[0, 0, 0], [r * .7, r * .6, 60], [r, prof, 90]], w = C.length;
  for (let i = 0; i < n; i++) { const q = l[i], t = tang(l, i), o = norm(cross(t, q.n)); for (const [a, b, g] of C) { const c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180); V.push({ p: add(add(q.p, o, a), q.n, -b), n: norm(add(mul(q.n, c), o, s)), u: q.u, v: q.v, c: 1 }); } }
  const m = l.fechado ? n : n - 1; for (let i = 0; i < m; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = ((i + 1) % n) * w + j; T.push(a, a + 1, b, a + 1, b + 1, b); } return { V, T };
}
// Varre um perfil 2D [x para fora do contorno, y ao longo da normal, ...] pelo contorno. suaveP: normais contínuas no perfil.
export function varre(l, perfil, o = {}) {
  const n = l.length, V = [], T = [], P = perfil, w = P.length, fe = o.aberto ? 0 : 1; const pn = P.map((p, i) => { const a = P[fe ? (i + w - 1) % w : Math.max(0, i - 1)], b = P[fe ? (i + 1) % w : Math.min(w - 1, i + 1)], x = b[1] - a[1], y = -(b[0] - a[0]), k = Math.hypot(x, y) || 1; return [x / k, y / k]; });
  for (let i = 0; i < n; i++) { const q = l[i], t = tang(l, i), b = norm(cross(t, q.n)), nn = norm(cross(b, t)), k = o.escala ? o.escala(i / (n - 1)) : 1; for (let j = 0; j < w; j++) V.push({ p: add(add(q.p, b, P[j][0] * k), nn, P[j][1] * k), n: norm(add(mul(b, pn[j][0]), nn, pn[j][1])), u: i / n, v: j / w }); }
  const m = l.fechado ? n : n - 1, mw = fe ? w : w - 1; for (let i = 0; i < m; i++) for (let j = 0; j < mw; j++) { const a = i * w + j, a1 = i * w + (j + 1) % w, k = (i + 1) % n * w, b = k + j, b1 = k + (j + 1) % w; T.push(a, a1, b, a1, b1, b); }
  if (!l.fechado && o.tampa !== 0) for (const [i, s] of [[0, 1], [n - 1, -1]]) { const t = mul(tang(l, i), -s), k = V.length; for (let j = 0; j < w; j++) V.push({ p: V[i * w + j].p, n: t, u: 0, v: 0 }); for (let j = 1; j < w - 1; j++) s > 0 ? T.push(k, k + j + 1, k + j) : T.push(k, k + j, k + j + 1); }
  return { V, T };
}
export const elipse = (a, b, n = 10, dy = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b + dy]; });
export const retR = (a, b, r, n = 3) => { const o = []; for (const [sx, sy, g] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let i = 0; i <= n; i++) { const t = (g + 90 * i / n) * Math.PI / 180; o.push([sx * (a - r) + Math.cos(t) * r, sy * (b - r) + Math.sin(t) * r]); } return o; };
// Torno em volta do eixo X (para fora = +X). perfil: [raio, x] de fora para dentro ou como vier; quebra: ângulo que vira quina viva.
export function torno(perfil, n = 40, o = {}) {
  if (perfil[0][0] === 0 && perfil.length > 1) perfil = perfil.slice().reverse(); // do centro para fora vira de fora para o centro: a face olha para +X
  const V = [], T = [], P = []; const q = Math.cos((o.quebra ?? 40) * Math.PI / 180), N = perfil.length, seg = []; for (let i = 0; i < N - 1; i++) { const a = perfil[i], b = perfil[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; seg.push([-(b[1] - a[1]) / l * -1, -(b[0] - a[0]) / l]); }
  // normal do trecho em (raio, x)
  for (let i = 0; i < N; i++) { const a = seg[i - 1], b = seg[i]; if (a && b && a[0] * b[0] + a[1] * b[1] < q) { P.push([perfil[i], a, 0], [perfil[i], b, 1]); } else { const m = a && b ? [a[0] + b[0], a[1] + b[1]] : a || b, l = Math.hypot(...m) || 1; P.push([perfil[i], [m[0] / l, m[1] / l], 1]); } }
  const w = P.length, s = o.inverte ? -1 : 1; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), z = Math.sin(t); for (const [p, m] of P) V.push({ p: [p[1], p[0] * c, p[0] * z], n: [m[1] * s, m[0] * c * s, m[0] * z * s], u: i / n, v: p[0] }); }
  for (let i = 0; i < n; i++) for (let j = 0; j < w - 1; j++) { if (P[j + 1][2] === 1 && P[j][2] === 0) continue; const a = i * w + j, b = a + w; s > 0 ? T.push(a, b, a + 1, a + 1, b, b + 1) : T.push(a, a + 1, b, a + 1, b + 1, b); }
  return limpa({ V, T });
}
// Junta, move, espelha
export const junta = (...ms) => { const V = [], T = []; for (const m of ms.flat(9)) { if (!m) continue; const k = V.length; for (const q of m.V) V.push(q); for (const i of m.T) T.push(i + k); } return { V, T }; };
export const espelha = m => { const V = m.V.map(q => ({ ...q, p: [-q.p[0], q.p[1], q.p[2]], n: [-q.n[0], q.n[1], q.n[2]] })), T = []; for (let i = 0; i < m.T.length; i += 3) T.push(m.T[i], m.T[i + 2], m.T[i + 1]); return { V, T }; };
export const par = m => junta(m, espelha(m));
export const vira = m => { const T = []; for (let i = 0; i < m.T.length; i += 3) T.push(m.T[i], m.T[i + 2], m.T[i + 1]); return { V: m.V.map(q => ({ ...q, n: mul(q.n, -1) })), T }; };
export const afunda = (m, d) => ({ V: m.V.map(q => ({ ...q, p: add(q.p, q.n, d) })), T: m.T });
export function poe(m, M) { const N = new THREE.Matrix3().getNormalMatrix(M), a = new THREE.Vector3(); return { V: m.V.map(q => ({ ...q, p: a.fromArray(q.p).applyMatrix4(M).toArray(), n: a.fromArray(q.n).applyMatrix3(N).normalize().toArray() })), T: m.T }; }
export const M4 = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));
// Bloco arredondado por superelipsoide amostrado como cubo inflado (bancos, espelhos, lanternas).
export function bloco(a, b, c, r, n = 6) {
  const V = [], T = []; const F = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], H = [a, b, c];
  for (const [i, j, k] of F) for (const s of [1, -1]) { const o = V.length, L = h => { const e = Math.min(r, h), q = []; for (let t = 0; t <= n; t++) q.push(-h + e - e * Math.cos(t / n * Math.PI / 2)); for (let t = 0; t <= n; t++) q.push(h - e + e * Math.sin(t / n * Math.PI / 2)); return q; };
    const A = L(H[j]), B = L(H[k]); for (const x of A) for (const y of B) { const p = [0, 0, 0]; p[i] = s * H[i]; p[j] = x; p[k] = y; const q = p.map((t, m) => clamp(t, -(H[m] - Math.min(r, H[m])), H[m] - Math.min(r, H[m]))); const d = norm(sub(p, q)); V.push({ p: add(q, d, Math.min(r, ...H)), n: d, u: x, v: y }); }
    const w = B.length; for (let x = 0; x < A.length - 1; x++) for (let y = 0; y < w - 1; y++) { const q = o + x * w + y; s > 0 ? T.push(q, q + w, q + 1, q + 1, q + w, q + w + 1) : T.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } }
  return limpa({ V, T });
}
// Malha -> BufferGeometry com vértices repetidos fundidos.
export function geo(m) {
  const K = new Map(), P = [], N = [], uv = [], I = []; for (const i of m.T) { const q = m.V[i], k = q.p.map(x => Math.round(x * 1e5)).join() + '|' + q.n.map(x => Math.round(x * 200)).join(); let j = K.get(k); if (j === undefined) { j = P.length / 3; K.set(k, j); P.push(...q.p); N.push(...q.n); uv.push(q.u || 0, q.v || 0); } I.push(j); }
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], g = (k, o) => P[k + o], A = [0, 1, 2].map(o => g(b, o) - g(a, o)), B = [0, 1, 2].map(o => g(c, o) - g(a, o)), n = cross(A, B); let d = 0; for (const k of [a, b, c]) d += n[0] * N[k] + n[1] * N[k + 1] + n[2] * N[k + 2]; if (d < 0) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } } // lado da face segue a normal
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); return g;
}
