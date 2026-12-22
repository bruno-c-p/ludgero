// Gente da praça da Matriz: quem senta nos bancos, conversa, come no deque, malha, fotografa o letreiro e atravessa a esplanada. Também as vagas com Fuscas.
import { THREE, U, clamp, lerp, wrapA, rng, pick, hash2, Geo, hex, std } from './core.js'; import { W, H, ground, collide, along } from './world.js';
import { PQ, praçaMundo, nasce } from './praca.js'; import { classe, borda, av, altura } from './praca_chao.js'; import { randomLook } from './chars.js'; import { G } from './veh.js'; import fusca from './frota/fusca.js';
export const GIN = { v: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }; // aparelhos em uso: x, z, giro da alavanca
const ATRAS = .27; // o corpo fica atrás da coluna do aparelho
const R = Math.random, S = Math.sin, C = Math.cos;

// ---------- por onde se anda na praça: grade de meio metro, inundada a partir de onde o jogador nasce ----------
const X0 = -92, Z0 = -112, PA = .5, NX = 384, NZ = 344, N = { y: null, f: null }, cel = (x, z) => { const i = Math.round((x - X0) / PA), j = Math.round((z - Z0) / PA); return i < 1 || j < 1 || i >= NX - 1 || j >= NZ - 1 ? -1 : j * NX + i; }, px = k => X0 + (k % NX) * PA, pz = k => Z0 + (k / NX | 0) * PA;
const local = (x, z) => { const o0 = praçaMundo(0, 0), s = praçaMundo(0, 1), a = s[0] - o0[0], b = s[1] - o0[1], X = x - o0[0], Z = z - o0[1]; return [X * b - Z * a, X * a + Z * b]; }; // u para a torre, v para a avenida
const VIZ = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
function grade(fechados) {
  const y = N.y = new Float32Array(NX * NZ).fill(-1e4), pode = (x, z) => { const c = classe(x, z); { const [u, v] = local(x, z), a = Math.abs(u); if (a > 7.8 && a < 14.8 && v > -.3 && v < 13) return 0; } /* canteiros da escadaria */ if (c === 1 || c === 2 || c === 3 || c === 6) return 1; if (c) return 0; const [u, v] = local(x, z); return Math.abs(u) < 11.5 && v > -.5 && v < 14.5; };
  const s = nasce(), k0 = cel(...s), fila = [k0]; y[k0] = ground(px(k0), pz(k0), H(...s) + 1.5); const visto = new Uint8Array(NX * NZ); visto[k0] = 1;
  for (let a = 0; a < fila.length; a++) { const k = fila[a]; for (let q = 0; q < 4; q++) { const m = k + VIZ[q][0] + VIZ[q][1] * NX, i = m % NX, j = m / NX | 0; if (visto[m] === 1 || i < 1 || j < 1 || i >= NX - 1 || j >= NZ - 1) continue; const x = px(m), z = pz(m); if (!pode(x, z)) { visto[m] = 1; continue; } const h = ground(x, z, y[k] + .75); if (Math.abs(h - y[k]) > .45) continue; visto[m] = 1; if (collide(x, z, .34, h + .3, h + 1.6)) continue; if (fechados.some(f => f.r ? Math.hypot(x - f.x, z - f.z) < f.r : Math.abs((x - f.x) * f.c - (z - f.z) * f.s) < f.hx && Math.abs((x - f.x) * f.s + (z - f.z) * f.c) < f.hz)) continue; y[m] = h; fila.push(m); } }
  N.f = new Uint8Array(NX * NZ); for (const k of fila) { let f = 3; for (let d = 1; d < 3 && f === 3; d++) for (const [i, j] of VIZ) if (y[k + i * d + j * d * NX] < -999) { f = d; break; } N.f[k] = f; } N.l = fila;
}
export const livreEm = (x, z) => { const k = cel(x, z); return k >= 0 && N.f[k] > 0; };
function perto(x, z) { let b = -1, bd = 1e9; for (const k of N.l) { const d = (px(k) - x) ** 2 + (pz(k) - z) ** 2 - N.f[k] * .3; if (d < bd) { bd = d; b = k; } } return b; }
export const folga = (x, z) => { const k = cel(x, z); return k < 0 ? 0 : N.f[k]; };
const DEGRAU = .17; // bicicleta não sobe escada nem passa em aperto
const vista = (a, b, c, d, bici) => { const L = Math.hypot(c - a, d - b), n = Math.ceil(L / .25); let y; for (let i = 0; i <= n; i++) { const k = cel(lerp(a, c, i / n), lerp(b, d, i / n)); if (k < 0 || N.f[k] < 2 || N.vaga[k] || bici && (N.f[k] < 3 || Math.abs(N.y[k] - (y ?? N.y[k])) > DEGRAU)) return false; y = N.y[k]; } return true; };
let gC, gP, gM, geracao = 0; export function caminho(ax, az, bx, bz, bici) { // A* com folga dos obstáculos, depois linha esticada
  gC ||= new Float32Array(NX * NZ); gP ||= new Int32Array(NX * NZ); gM ||= new Int32Array(NX * NZ); geracao += 2; const a = perto(ax, az), b = perto(bx, bz), hp = [], h = k => Math.hypot(px(k) - px(b), pz(k) - pz(b)) / PA; const sobe = (f, k) => { let i = hp.length; hp.push([f, k]); while (i) { const p = i - 1 >> 1; if (hp[p][0] <= f) break; hp[i] = hp[p]; i = p; } hp[i] = [f, k]; }, tira = () => { const t = hp[0], l = hp.pop(); if (hp.length) { let i = 0; for (;;) { let m = 2 * i + 1; if (m >= hp.length) break; if (m + 1 < hp.length && hp[m + 1][0] < hp[m][0]) m++; if (hp[m][0] >= l[0]) break; hp[i] = hp[m]; i = m; } hp[i] = l; } return t[1]; };
  gC[a] = 0; gP[a] = -1; gM[a] = geracao; sobe(h(a), a); let ok = 0; while (hp.length) { const k = tira(); if (k === b) { ok = 1; break; } if (gM[k] === geracao + 1) continue; gM[k] = geracao + 1; for (const [i, j, w] of VIZ) { const m = k + i + j * NX; if (!N.f[m] || gM[m] === geracao + 1 || bici && Math.abs(N.y[m] - N.y[k]) > DEGRAU) continue; const c = gC[k] + w * (bici ? [0, 14, 4, 1][N.f[m]] : N.f[m] < 2 ? 2.6 : N.f[m] < 3 ? 1.3 : 1) * (N.vaga[m] ? 3 : 1); if (gM[m] !== geracao || c < gC[m]) { gC[m] = c; gP[m] = k; gM[m] = geracao; sobe(c + h(m), m); } } }
  if (!ok) return null; const L = []; for (let k = b; k >= 0; k = gP[k]) L.unshift([px(k), pz(k)]); const o = []; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 40); while (j > i + 1 && !vista(...L[i], ...L[j], bici)) j--; o.push(L[j]); i = j; } return o.length ? o : null;
}

// ---------- vagas ----------
// a fileira de lajota da praça é em ângulo; do outro lado da avenida e nas ruas de canteiro as vagas são pintadas, uma a cada 5,5 m
export const nVaga = [.35, .58, .72], ehVaga = k => typeof k === 'string'; // k de vaga é texto; o de rua é número
export function vagas() {
  const L = [], T = [.7531, .6579], Nn = [-.6579, .7531], g = 50 * Math.PI / 180, dx = T[0] * C(g) + Nn[0] * S(g), dz = T[1] * C(g) + Nn[1] * S(g); let ult = -1, i = 0;
  const cor = k => { let c = Math.floor(hash2(k, 5) * fusca.ficha.cols.length); if (c === ult) c = (c + 3) % fusca.ficha.cols.length; ult = c; return fusca.ficha.cols[c]; };
  for (let s = 75.5; s > 21; s -= 2.95, i++) if (hash2(i, 77) < nVaga[2]) { const [x, z] = av(s, 6.62); L.push({ x, z, yaw: Math.atan2(dx, dz), cor: cor(i), k: 'vp' + i, n: hash2(i, 77) }); }
  for (const r of W.roads) if (r.car && r.cant && r.u && r.s === 1 && r.i !== 50 && r.i !== 236) { const m = along(r, r.len / 2); if (Math.hypot(m[0] - 20, m[1] + 45) > 125) continue; const dg = e => (W.nodes.get(W.nk(e ? r.p[r.p.length - 1] : r.p[0])) || []).length, f0 = dg(0) > 2 ? 13 : 5.7, f1 = r.len - (dg(1) > 2 ? 13 : 5.7), o = r.cant * (r.w / 2 - 1.12); for (let d = f0, n = 0; d + 5.5 <= f1; d += 5.5, n++) if (hash2(r.i, n + 3) < nVaga[2] * .62) { const [x, z, tx, tz] = along(r, d + 2.75), X = x + tz * o, Z = z - tx * o; if (collide(X, Z, 1.1, H(X, Z) + .3, H(X, Z) + 1.4)) continue; L.push({ x: X, z: Z, yaw: Math.atan2(tx, tz), cor: cor(r.i * 7 + n), k: 'vr' + r.i + '_' + n, n: hash2(r.i, n + 3) / .62 }); } }
  return L;
}

// ---------- papéis fixos ----------
export const nPapel = [13, 23, 36];
export function pontos() {
  const F = [], Lc = praçaMundo, para = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]), ch = (x, z) => ground(x, z, H(x, z) + 1.35); let gr = 0;
  // [x, z, pose, ângulo, pessoa, espera, opções]
  const add = (pr, x, z, pose, a, o = {}) => F.push({ pr, v: [x, z, pose, a, null, 0, { gr, ...o }] });
  const roda = (pr, x, z, n) => { gr++; const r = [0, 0, .50, .64, .80][n], a0 = hash2(x * 9, z * 9) * 6.3; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + (hash2(i, gr) - .5) * .35, X = x + S(a) * r, Z = z + C(a) * r; add(pr + i * .1, X, Z, 'chat', a + Math.PI + (hash2(gr, i) - .5) * .3, { vez: i / n, sy: ch(X, Z) }); } };
  const banco = (pr, x, z, L) => { let b = null, bd = 9; for (const c of PQ.bancos) { const d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; b = c; } } if (!b || b.oc) return; b.oc = 1; gr++; const c = C(b.a), s = S(b.a), y = H(b.x, b.z); L.forEach((t, i) => { const lx = L.length > 1 ? (i ? .44 : -.42) : .4 * (hash2(gr, 1) < .5 ? -1 : 1), o = { sy: y, assento: .432, fala: 0 }; if (t === 'fala') o.vez = i * .5; if (t === 'fone') o.ik = { mR: [-.055, .80, .30], mL: [.075, .775, .285], fecha: .85, cab: .34, incl: .14, fone: [.012, .87, .345], fora: .5 }; add(pr + i * .15, b.x + c * lx + s * .035, b.z - s * lx + c * .035, 'banco', b.a + (t === 'fala' ? (i ? -.10 : .10) : 0), o); }); };
  const D = 'fala';
  // na vista inicial
  roda(1, ...Lc(-6.4, 28.5), 3); banco(1.2, 35.6, -1.6, [D, D]); roda(1.5, ...Lc(4.4, 24.5), 2); banco(2.2, 21.6, -33, [D, D]); banco(2.6, 10.2, -23, ['fone']);
  // letreiro: um fotografa, outro posa
  { gr++; const a = Lc(.6, 50.3), b = Lc(1.5, 47.5), c = Lc(2.15, 47.35), y = ch(...a); add(2.4, ...a, 'idle', para(a, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]), { sy: y, foto: 1, ik: { mL: [.085, 1.475, .37], mR: [-.085, 1.475, .37], fecha: .75, fora: .75, cab: -.02 } }); add(2.5, ...b, 'idle', para(b, a), { sy: ch(...b), posa: 1 }); add(5.6, ...c, 'idle', para(c, a), { sy: ch(...c), posa: 1 }); }
  // quiosque: quem atende e quem espera no balcão
  { gr++; const x = -9.7, z = -78.6, y = H(x, z) + altura(x, z), at = (r, a) => [x + C(a) * r, z + S(a) * r]; const a = at(1.72, .1), b = at(2.86, -.12), c = at(2.98, .46); add(2.1, ...a, 'chat', Math.PI / 2 - .1, { sy: y + .10, vez: 0, noite: 1, ik: { mL: [.27, .985, .36], mR: [-.25, .985, .34], fecha: .1, incl: .10, fora: .9 } }); const yb = ch(...b), yc = ch(...c), h = y + 1.075; add(2.3, ...b, 'chat', -Math.PI / 2 - .12, { sy: yb, vez: .5, noite: 1, ik: { mR: [-.16, h - yb, .40], incl: .09, fora: .8, fecha: .15 } }); add(5.2, ...c, 'chat', -Math.PI / 2 - .5, { sy: yc, vez: .25, noite: 1 }); }
  // mesas do deque: a cadeira da mesa escaneada tem o assento a 0,45 m
  { const s0 = 71.5, s1 = 80.8, d0 = 12.35, d1 = 16.2, m = av((s0 + s1) / 2, (d0 + d1) / 2), a = Math.atan2(.6579, -.7531) + Math.PI, y = Math.max(...[[s0, d0], [s1, d0], [s0, d1], [s1, d1]].map(p => H(...av(...p)))) + .18, fr = [S(a), C(a)], sg = fr[0] * -.6579 + fr[1] * .7531 > 0 ? -1 : 1; PQ.mesas = [];
    for (let i = 0; i < 3; i++) { gr++; const lx = -2.9 + i * 2.8, lz = sg * (.35 + (i % 2) * .5), x = m[0] + C(a) * lx + S(a) * lz, z = m[1] - S(a) * lx + C(a) * lz, b = i * 1.3 + .4, L = (u, v) => [x + C(b) * u + S(b) * v, z - S(b) * u + C(b) * v]; PQ.mesas.push([x, y, z, b, i]);
      [[-.07, -.475, .05], [.015, .535, Math.PI + .20]].forEach(([u, v, g], k) => { if (i === 0 && k) return; add([[4.4], [1.8, 1.9], [3.6, 3.7]][i][k], ...L(u, v), 'banco', b + g, { sy: y, assento: .455, noite: 1, ...(i ? { vez: k * .5 } : { ik: { mR: [-.055, .86, .29], mL: [.075, .83, .275], fecha: .85, incl: .10, cab: .30, fone: [.012, .93, .335], fora: .6 } }) }); }); } }
  // academia
  { gr++; const x = -39, z = -47.5, a = -2.319, pp = u => [x + C(a) * u, z - S(a) * u]; [[-4, 0, 3.1], [0, 1, 3.3], [-2, 2, 3.2]].forEach(([u, k, pr]) => { const [X, Z] = pp(u), y = H(X, Z) + .1; if (k < 2) add(pr, X - S(a) * ATRAS, Z - C(a) * ATRAS, 'idle', a, { sy: y, gin: k, mx: X, mz: Z, ik: { pL: [.29, .3, 0], pR: [-.29, .3, 0], mL: [.267, 1.5, .1], mR: [-.267, 1.5, .1], y: .24, fecha: 1.2, fora: .9 } }); else { const c = .565; add(pr, X + S(a) * c, Z + C(a) * c, 'banco', a + Math.PI, { sy: y, assento: .53, gin: 2, mx: X, mz: Z, ik: { mL: [.42, 1.05, .3], mR: [-.42, 1.05, .3], pL: [.17, .30, .37], pR: [-.17, .30, .37], fecha: 1.2, fora: 1 } }); } }); }
  // mais bancos e rodas, por ordem de quem se vê primeiro
  banco(3, 41, -6.4, ['fone']); roda(2.7, ...Lc(-10, 17), 2); roda(3.4, ...Lc(12.5, 29), 3); banco(3.9, 15.5, -39, [D, D]); banco(4.1, 8, -39, ['so']); roda(4.2, -2.2, -73.4, 2); banco(4.3, 50.2, -17.6, [D, D]); banco(4.7, -14, -24, ['so']); banco(4.8, 16, -62.5, [D, D]); banco(5, 54.8, -23.5, ['fone']); roda(5.1, -4.3, -30, 3); banco(5.4, -18, -34, [D, D]); banco(5.5, 18, -45.8, ['fone']); roda(5.7, 26, 2.5, 2); banco(5.8, 7, -17, ['so']); banco(5.9, -30, -20.6, [D, D]); roda(6, -44, -62.5, 3);
  return F.sort((a, b) => a.pr - b.pr).slice(0, nPapel[2]).map((f, i) => { const o = f.v[6]; o.n = i; if (hash2(o.gr, 61) < .15) o.fg = 'ne'; return f.v; });
}
export const nAndar = [4, 8, 12];

// ---------- aparência sem repetir quem está por perto ----------
export function visual(x, z, o = {}) { const v = G.peds.filter(p => Math.hypot(p.x - x, p.z - z) < 16), av = v.map(p => p.h.look.av), cam = v.filter(p => Math.hypot(p.x - x, p.z - z) < 7); let l; for (let i = 0; i < 24; i++) { l = randomLook(R, { ...o }); if (i < 16 && av.includes(l.av)) continue; if (cam.some(p => p.h.look.shirt === l.shirt && l.shirt != null)) continue; if (i < 10 && cam.length && cam[cam.length - 1].h.look.pele === l.pele) continue; break; } return l; }

// ---------- quem anda ----------
const LUG = []; let saidas = [];
export function prepara(F, V) {
  const f = []; const gs = new Map(); for (const p of F) { const g = p[6].gr, l = gs.get(g) || gs.set(g, []).get(g); l.push(p); } for (const l of gs.values()) { const cx = l.reduce((s, p) => s + p[0], 0) / l.length, cz = l.reduce((s, p) => s + p[1], 0) / l.length; if (l[0][2] === 'chat' && l.length > 1 && !l[0][6].ik) f.push({ x: cx, z: cz, r: .75 + Math.max(...l.map(p => Math.hypot(p[0] - cx, p[1] - cz))) }); else for (const p of l) f.push({ x: p[0], z: p[1], r: p[2] === 'banco' ? .5 : .6 }); if (l.some(p => p[6].foto)) { const [a, b] = l; f.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, r: 1.25 }); } }
  for (const v of V) if (v.k[1] === 'p') f.push({ x: v.x, z: v.z, c: C(v.yaw), s: S(v.yaw), hx: 1.15, hz: 2.35 });
  grade(f); N.vaga = new Uint8Array(NX * NZ); for (const k of N.l) if (classe(px(k), pz(k)) === 3) N.vaga[k] = 1;
  const [ix, iz] = praçaMundo(0, 3.2), L = (n, x, z, w, o = {}) => { const k = perto(x, z); LUG.push({ n, x: px(k), z: pz(k), w, ...o }); };
  L('igreja', ix, iz, 3.2, { igreja: 1 }); L('faixa', 57.6, -39.2, 1.6, { sai: 1 }); L('norte', -4, -88, 1.2, { sai: 1 }); L('leste', 81, -13, 1.4, { sai: 1 }); L('sul', 20, 31, .9, { sai: 1 }); L('oeste', -76, -18, .8, { sai: 1 }); L('coberta', -52, -43, .7, { sai: 1 }); L('quiosque', -4.8, -76.4, 1); L('letreiro', ...praçaMundo(-3.5, 49), .9); L('figueira', 13.5, -53.4, .5); L('meio', ...praçaMundo(5, 30), .9); L('degraus', ...praçaMundo(7.5, 16), .6); saidas = LUG.filter(l => l.sai);
}
const escolhe = (p, sai) => { const L = (sai ? saidas : LUG).filter(l => l !== p.alvo && Math.hypot(l.x - p.x, l.z - p.z) > 9); let t = L.reduce((s, l) => s + l.w, 0) * R(); for (const l of L) if ((t -= l.w) <= 0) return l; return L[0]; };
export function vaiPara(p, l) { if (l) { p.alvo = l; p.rota = caminho(p.x, p.z, l.x, l.z); p.ri = 0; } p.trava = 0; p.tx0 = p.x; p.tz0 = p.z; p.tt = 1.6; }
// bicicleta entra por uma saída e quase sempre vai até outra; às vezes para no meio para conversar
export const saida = p => { const L = R() < .22 ? LUG.filter(l => l.n === 'meio' || l.n === 'letreiro' || l.n === 'quiosque') : saidas; const q = L.filter(l => l !== p.alvo && Math.hypot(l.x - p.x, l.z - p.z) > 15); return pick(R, q.length ? q : saidas); };
let primB = 0; export function nasceBici(cheio, vePt) {
  const P = G.P, [jx, , jz] = P.pos, l = pick(R, saidas); if (!cheio) { const D = Math.hypot(l.x - jx, l.z - jz); return D < 20 || D < 95 && vePt(l.x, H(l.x, l.z) + 1, l.z) ? null : { x: l.x, z: l.z, y: N.y[cel(l.x, l.z)], yaw: Math.atan2(jx - l.x, jz - l.z), alvo: l }; }
  const cena = primB < 60, b = saida({ x: l.x, z: l.z, alvo: l }), r = caminho(l.x, l.z, b.x, b.z, 1); if (!r) return null; const i = R() * r.length | 0, A = i ? r[i - 1] : [l.x, l.z], t = .1 + R() * .7, x = lerp(A[0], r[i][0], t), z = lerp(A[1], r[i][1], t), D = Math.hypot(x - jx, z - jz); if (D < 9 || cena && (D > 34 || !vePt(x, H(x, z) + 1, z))) { primB++; return null; } primB = 60;
  const k = cel(x, z); return { x, z, y: k < 0 || N.y[k] < -999 ? H(x, z) : N.y[k], alvo: b, rota: r, ri: i, yaw: Math.atan2(r[i][0] - x, r[i][1] - z) };
}
const EIXO = [3.2, 1, -2, -6, -13]; // da soleira até o meio da nave
// devolve [estado, velocidade, ângulo] a cada quadro
export function andar(p, dt, D, vePt) {
  if (p.lider) { const l = p.lider; if (l.gone || l.down > 0 || l.flee > 0 || !l.guia) { p.lider = null; vaiPara(p, escolhe(p)); return ['idle', 0, p.yaw]; } const sx = C(l.yaw), sz = -S(l.yaw), est = l.eixo !== undefined && l.eixo >= 0; const tx = est ? l.x - S(l.yaw) * .95 : l.x + sx * .68 * p.lado + S(l.yaw) * .15, tz = est ? l.z - C(l.yaw) * .95 : l.z + sz * .68 * p.lado + C(l.yaw) * .15, X = tx - p.x, Z = tz - p.z, d = Math.hypot(X, Z); p.pv = l.pv; if (l.fora) { p.fora = 1; return ['idle', 0, p.yaw]; } if (l.st === 'walk') { if (d < .16) return ['walk', l.pv, l.yaw]; return ['walk', clamp(l.pv + (d - .1) * (X * S(l.yaw) + Z * C(l.yaw) > 0 ? 1.1 : -.8), .5, 2.1), d < .7 ? l.yaw + clamp(wrapA(Math.atan2(X, Z) - l.yaw), -.5, .5) : Math.atan2(X, Z)]; } return d > .5 && (p.trava = (p.trava || 0) + dt) < 4 ? ['walk', clamp(d, .5, 1.3), Math.atan2(X, Z)] : ['chat', 0, Math.atan2(l.x - p.x, l.z - p.z)]; }
  if (p.eixo !== undefined && p.eixo >= 0) { // dentro do eixo da porta
    const i = p.eixo, [x, z] = praçaMundo(p.ex || 0, EIXO[i]), X = x - p.x, Z = z - p.z; if (Math.hypot(X, Z) < .4) { p.eixo += p.entra ? 1 : -1; if (p.eixo >= EIXO.length) { p.eixo = EIXO.length - 1; p.dentro = 1; } if (p.eixo < 0) { p.eixo = undefined; p.entra = 0; vaiPara(p, escolhe(p)); } return ['walk', p.pv, p.yaw]; }
    if (p.dentro) { if (D > 14 || !vePt(p.x, p.y + 1, p.z)) p.fora = 1; return ['idle', 0, Math.atan2(X, Z)]; } trava(p, dt, () => { p.eixo = p.entra ? Math.min(EIXO.length - 1, p.eixo + 1) : Math.max(0, p.eixo - 1); }); return ['walk', p.pv, desvia(p, Math.atan2(X, Z))]; }
  if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) vaiPara(p, escolhe(p, p.embora)); return [p.wst || 'idle', 0, p.wy ?? p.yaw]; }
  if (!p.rota) { vaiPara(p, escolhe(p, p.embora)); if (!p.rota) { p.wait = 1.5; return ['idle', 0, p.yaw]; } }
  let q = p.rota[p.ri], X = q[0] - p.x, Z = q[1] - p.z, d = Math.hypot(X, Z), fim = p.ri === p.rota.length - 1; if (d < (fim ? .45 : .7)) { if (!fim) { p.ri++; return ['walk', p.pv, p.yaw]; } const l = p.alvo; p.rota = null; if (l.igreja) { p.eixo = 0; p.entra = 1; p.dentro = 0; p.ex = (R() - .5) * .3; } else if (l.sai && (D > 95 || !vePt(p.x, p.y + 1, p.z) && D > 12)) p.fora = 1; else { p.wait = 2.5 + R() * 6; p.wst = p.par ? 'chat' : 'idle'; p.wy = p.yaw + (R() - .5) * 1.6; } return ['idle', 0, p.yaw]; }
  trava(p, dt, () => { p.trava > 2 ? (vaiPara(p, escolhe(p, p.embora))) : vaiPara(p, p.alvo); }); if (p.des > 0) { p.des -= dt; return ['walk', p.pv, Math.atan2(X, Z) + p.dea]; } return ['walk', p.pv, desvia(p, Math.atan2(X, Z))];
}
// parou de avançar: refaz o caminho; insistiu, muda de destino
function trava(p, dt, f) { if ((p.tt = (p.tt ?? 1.6) - dt) > 0) return; const m = Math.hypot(p.x - p.tx0, p.z - p.tz0); p.tt = 1.6; p.tx0 = p.x; p.tz0 = p.z; if (m < .4) { const n = (p.trava || 0) + 1; p.trava = n; f(); p.trava = n; p.des = 1.1; p.dea = (n % 2 ? 1 : -1) * Math.min(1.9, .7 + n * .4); } else p.trava = 0; }
// abre para o lado de quem vem de frente ou está parado no caminho
function desvia(p, a) { let g = 0; const v = (o, r) => { const X = o.x - p.x, Z = o.z - p.z, d = Math.hypot(X, Z); if (d > r || d < .01) return; const e = wrapA(Math.atan2(X, Z) - a); if (Math.abs(e) > 1.25) return; const k = (1 - d / r) * (1.25 - Math.abs(e)); g += e > .04 ? -k : k; }; for (const o of G.peds) if (o !== p && o.lider !== p && o !== p.lider && Math.abs(o.x - p.x) < 2.4 && Math.abs(o.z - p.z) < 2.4) v(o, 2.2); if (!G.P.car) v(G.P, 2.4); return a + clamp(g * 1.5, -1.1, 1.1); }
// lugar para nascer: no caminho entre dois destinos (cheio), numa saída fora da vista ou saindo da igreja
let prim = 0; export function nasceAndar(cheio, vePt) {
  const P = G.P, [jx, , jz] = P.pos; if (cheio) { const cena = prim < 4, a = cena ? LUG[0] : LUG[R() * LUG.length | 0], b = cena ? LUG[[1, 3, 8, 10][prim]] : escolhe(a); if (!b) return null; const r = R() < .5 && cena ? caminho(b.x, b.z, a.x, a.z) : caminho(a.x, a.z, b.x, b.z); if (!r) return null; const volta = cena && Math.hypot(r[r.length - 1][0] - a.x, r[r.length - 1][1] - a.z) < 1; const i = R() * r.length | 0, A = i ? r[i - 1] : volta ? [b.x, b.z] : [a.x, a.z], t = .15 + R() * .8, x = lerp(A[0], r[i][0], t), z = lerp(A[1], r[i][1], t); if (Math.hypot(x - jx, z - jz) < 5) return null; if (cena) { const [u, v] = local(x, z); if (v < 17 || v > 35 || Math.abs(u) > 12) return null; prim++; } const k = cel(x, z); return { x, z, y: k < 0 ? H(x, z) : N.y[k], alvo: volta ? a : b, rota: r, ri: i, yaw: Math.atan2(r[i][0] - x, r[i][1] - z) }; }
  if (R() < .4) { const [x, z] = praçaMundo(0, -13), y = ground(x, z, H(x, z) + 1.6); if (Math.hypot(x - jx, z - jz) > 14) return { x, z, y, eixo: 3, entra: 0, yaw: Math.atan2(...((a, b) => [b[0] - a[0], b[1] - a[1]])(praçaMundo(0, 0), praçaMundo(0, 1))) }; }
  const l = saidas[R() * saidas.length | 0], D = Math.hypot(l.x - jx, l.z - jz); if (D < 20 || D < 95 && vePt(l.x, H(l.x, l.z) + 1, l.z)) return null; return { x: l.x, z: l.z, y: N.y[cel(l.x, l.z)], yaw: R() * 6, alvo: l };
}
export const naPraca = (x, z) => x > X0 + 2 && z > Z0 + 2 && x < X0 + NX * PA - 2 && z < Z0 + NZ * PA - 2;

// ---------- quem tem papel com movimento ----------
export function anima(p, t) {
  const k = p.ik, e = p.foto; if (e) { const c = S(t * .9 + p.h.k) * .012, b = S(t * .23 + p.h.k) > .55 ? -.10 : 0; k.mL[1] = 1.475 + c + b; k.mR[1] = 1.475 + c * .8 + b; k.mL[2] = k.mR[2] = .37 + b * .4; if (p.tel) { p.tel.position.set(0, 1.505 + c + b, .405 + b * .4); } }
  if (p.gin === 0 || p.gin === 1) { // caminhada no ar: cada perna leva o seu pêndulo
    const f = t * 2.5 + p.gin * 1.7, a = S(f) * .25; GIN.v[p.gin].set(p.mx, p.mz, a, 1); for (const [s, pe, m] of [[1, k.pL, k.mL], [-1, k.pR, k.mR]]) { const g = s * a; pe[1] = 1.18 - .875 * C(g); pe[2] = .875 * S(g) - .035 + ATRAS; m[1] = 1.18 + .335 * C(g + s * .12); m[2] = -.335 * S(g + s * .12) + ATRAS; } k.y = .10 + .035 * C(2 * f); k.incl = .06; }
  if (p.gin === 2) { const a = .5 - .5 * C(t * 1.9), g = -.02 + a * .42; GIN.v[2].set(p.mx, p.mz, g, 2); const y0 = 1.06 - 1.42, z0 = .37 - .03; k.mL[1] = k.mR[1] = 1.42 + y0 * C(g) - z0 * S(g); k.mL[2] = k.mR[2] = .565 - (.03 + z0 * C(g) + y0 * S(g)); k.incl = .02 + a * .04; }
}
// aparelho sem ninguém para onde estava
export const soltaGin = k => { GIN.v[k].z = 0; GIN.v[k].w = 0; };

// ---------- miudeza de mesa: xícara, pires, garrafa e copo ----------
export function louca(cena) {
  const g = new Geo(), v = (x, y, z, pf, c, n = 14) => { g.col = hex(c); for (let i = 1; i < pf.length; i++) { const [r0, h0] = pf[i - 1], [r1, h1] = pf[i], L = Math.hypot(r1 - r0, h1 - h0) || 1, ny = -(r1 - r0) / L, nr = (h1 - h0) / L, k = g.p.length / 3; for (let j = 0; j <= n; j++) { const a = j / n * 6.2832; for (const [r, h] of [[r0, h0], [r1, h1]]) g.v(x + C(a) * r, y + h, z + S(a) * r, C(a) * nr, ny, S(a) * nr, 0, 0); } for (let j = 0; j < n; j++) g.i.push(k + j * 2, k + j * 2 + 1, k + j * 2 + 2, k + j * 2 + 1, k + j * 2 + 3, k + j * 2 + 2); } };
  const xic = (x, y, z) => { v(x, y, z, [[0, .004], [.045, .006], [.066, .013], [.064, .016], [.03, .010], [0, .010]], 0xf1efe9); v(x, y + .010, z, [[.020, 0], [.032, .018], [.038, .052], [.035, .052], [.029, .018], [0, .014]], 0xf1efe9); v(x, y + .010, z, [[.0345, .040], [0, .040]], 0x2a1509); }, gar = (x, y, z, c) => v(x, y, z, [[0, 0], [.029, .002], [.031, .02], [.031, .115], [.026, .145], [.013, .180], [.0125, .215], [.015, .217], [.015, .232], [0, .233]], c), copo = (x, y, z, c) => { v(x, y, z, [[0, .001], [.026, 0], [.033, .10], [.031, .10], [.025, .008], [0, .008]], 0xd9dedf); v(x, y, z, [[.029, .068], [0, .068]], c); };
  for (const [x, y0, z, b, i] of PQ.mesas || []) { const y = y0 + .715, L = (u, w) => [x + C(b) * u + S(b) * w, z - S(b) * u + C(b) * w]; const p = (f, u, w, ...r) => { const [a, c] = L(u, w); f(a, y, c, ...r); }; if (i === 1) { p(xic, -.10, -.10); p(xic, .02, .24); } else if (i === 2) { p(gar, -.14, .06, 0x5b2c0c); p(copo, -.06, -.10, 0xc98a1c); p(copo, .04, .22, 0xc98a1c); } else p(copo, -.20, -.02, 0x3a1206); }
  { const y = H(-9.7, -78.6) + altura(-9.7, -78.6) + 1.066, a = [[2.28, -.42], [2.34, -.02], [2.26, .62]]; a.forEach(([r, t], i) => { const x = -9.7 + C(t) * r, z = -78.6 + S(t) * r; i === 1 ? xic(x, y, z) : i ? gar(x, y, z, 0x1d4a22) : copo(x, y, z, 0xc98a1c); }); }
  const m = new THREE.Mesh(g.build(), std({ vertexColors: true, roughness: .18, side: THREE.DoubleSide }, { key: 'louca' })); m.matrixAutoUpdate = false; m.castShadow = true; const o = m.geometry; o.computeBoundingSphere(); cena.add(m); return m;
}
