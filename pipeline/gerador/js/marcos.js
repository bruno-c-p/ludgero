// Lugares marcantes conferidos no Google: pórtico da Rodovia Daniel Bruning, ponte Rosiney da Silva Walter, semáforo da Padre Roher com a Tombrock e Morro da Cruz.
// O pórtico, a capela e a cruz são modelados em pipeline/fachadas/marcos.py; aqui fica o que depende do terreno e das ruas.
import { THREE, clamp, lerp, hex, canvasTex, rng, std, U } from './core.js';
import { W, H, surf, along, addSolid } from './world.js'; import { poeFachada } from './fachadas_glb.js'; import { porte } from './porte.js'; import { pista } from './pista.js';
const M = (x, y, z, ry) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), em = (m, x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m);
const caixa = (m, ry, x, z, hx, hz, y0, y1) => { const p = em(m, x, 0, z); return addSolid({ x: p.x, z: p.z, c: Math.cos(ry), s: -Math.sin(ry), hx, hz, base: y0, top: y1 }); };
const chao = (x, z) => { const i = Math.floor(x - W.X0), j = Math.floor(z - W.Z0); return j * 8192 + i; };

// ---------- onde fica cada um ----------
let PT, CZ; // pórtico e alto do morro
function lugares() {
  if (PT) return; let b = null; for (const r of W.roads) if (/Daniel Bruning/.test(r.n) && r.c === 'primary') for (let d = 0; d < r.len; d += 2) { const q = along(r, d), D = Math.hypot(q[0] - 2204, q[1] + 928); if (!b || D < b[0]) b = [D, r, d, q]; }
  const [, r, d, [x, z, tx, tz]] = b, s = tz > 0 ? -1 : 1; PT = { r, d, x, z, ry: Math.atan2(tx * s, tz * s), w: r.w / 2 }; PT.m = M(x, H(x, z), z, PT.ry); // +z local olha para Braço do Norte
  const [px, pz] = W.d.peak; CZ = { x: px, z: pz, ry: Math.PI / 2 }; CZ.y = H(...ali(0, -5)); CZ.m = M(CZ.x, CZ.y, CZ.z, CZ.ry); // a escadaria desce para leste, como no mapa aberto
}
const ali = (u, v) => [CZ.x + u * Math.cos(CZ.ry) + v * Math.sin(CZ.ry), CZ.z - u * Math.sin(CZ.ry) + v * Math.cos(CZ.ry)]; // u para a direita e v para a frente da capela
// o que fica fora do pátio de pedra acompanha a ladeira; da casca, só o oratório está fora
const solo = (x, z, casca) => casca ? x > 5 ? solo(7.2, 3.4) : 0 : x > -6.5 && x < 3.5 && z > -9.3 && z < .5 ? 0 : H(...ali(x, z)) - CZ.y;
const ESC = 45, LE = 1.6; // comprimento e meia largura da escadaria
export function pintaMarcos() { // acostamento de terra e escadaria: sem capim nem árvore em cima
  lugares(); let A = W.surfA; const poe = (x, z, c) => { const k = chao(x, z); if (!A[k]) A[k] = c; };
  for (let v = -46; v <= 46; v += .5) for (const s of [-1, 1]) for (let u = PT.w; u < largura(v, s) - .4; u += .5) { const p = em(PT.m, s * u, 0, v); poe(p.x, p.z, 3); }
  for (let v = 0; v <= ESC; v += .5) for (let u = -LE; u <= LE; u += .5) poe(...ali(u, v), 4); for (let v = -9; v < 0; v += .5) for (let u = -6.2; u < 3.3; u += .5) poe(...ali(u, v), 3);
  const u0 = W.urb, [mx, mz] = ali(0, 14); W.urb = (a, b) => u0(a, b) || (a - mx) ** 2 + (b - mz) ** 2 < 6400; // roçado como na cidade
  for (let v = -30; v < 60; v += 4) for (let u = -44; u <= 44; u += 4) if ((u / 40) ** 2 + ((v - 14) / 42) ** 2 < 1) { const [a, b] = ali(u, v), i = Math.floor((a - W.X0) / 8), j = Math.floor((b - W.Z0) / 8), k = (j * 1024 + i) * 4; W.mask[k] = W.mask[k + 1] = 0; } // alto do morro é gramado, a mata fica em volta
  A = null; // W.urb continua vivo e seguraria os 64 MB do mapa junto
}
const largura = (v, s) => PT.w + 8.6 * Math.min(1, (46 - Math.abs(v)) / 22) + Math.sin(v * .31 + s * 2) * .5 + Math.sin(v * .83 + s) * .25;
export function acostamento() { // malha de terra batida dos dois lados da rodovia, no material das estradas de chão
  lugares(); const p = [], n = [], I = []; for (const s of [-1, 1]) { const o = p.length / 3, K = 6; for (let j = 0; j <= 46; j++) for (let i = 0; i <= K; i++) { const v = -46 + j * 2, q = em(PT.m, s * lerp(PT.w - .3, largura(v, s), i / K), 0, v); p.push(q.x, H(q.x, q.z) + (i < K ? .035 : -.12), q.z); n.push(0, 1, 0); }
    for (let j = 0; j < 46; j++) for (let i = 0; i < K; i++) { const a = o + j * (K + 1) + i, b = a + 1, c = a + K + 1, d = c + 1; s > 0 ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(I); return g;
}

// ---------- pórtico ----------
function portico(scene, veg, G, P, LM) {
  const { x, z, ry, m, w } = PT, y = H(x, z); LM.portico = { x, z }; poeFachada(scene, 'portico', m);
  const t = new THREE.TextureLoader().load(new URL('../arv/portico_letras.png', import.meta.url).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const mt = std({ map: t, color: 0xe9e4d8, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { key: 'letras' });
  for (const [s, i] of [[1, 0], [-1, 1]]) { const g = new THREE.PlaneGeometry(9.4, .5875 * 2 * .5); const uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setY(k, uv.getY(k) * .5 + (i ? 0 : .5)); const o = new THREE.Mesh(g, mt); o.position.copy(em(m, 0, 7.09, s * 1.475)); o.rotation.y = ry + (s < 0 ? Math.PI : 0); scene.add(porte(o)); }
  const r = rng(77);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const a = i * 1.675, xo = 10.6 - 1.9 * (a + .8) / 6.7, xi = 7.9 - 1.4 * (a + .8) / 6.7; caixa(m, ry, s * (xo + xi) / 2, 0, (xo - xi) / 2 + .1, 1.35, y + a - (i ? 0 : 1), y + a + 1.7); } // perna inclinada: quatro degraus de colisão
    // ilha de brita com meio-fio caiado
    const L = [[6.9, -4.6], [8.6, -6.4], [13.4, -5.2], [14.2, -1], [13.6, 4.8], [9, 6.6], [6.9, 5]].map(([a, b]) => { const q = em(m, s * a, 0, b * (s > 0 ? 1 : -1)); return [q.x, H(q.x, q.z), q.z]; }), c = em(m, s * 10.2, 0, 0), C = [c.x, H(c.x, c.z) + .1, c.z];
    G.m = null; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], u = v => [v[0], v[1] + .09, v[2]]; P(4, 0x9a9489); const f = (b[0] - a[0]) * (C[2] - a[2]) - (b[2] - a[2]) * (C[0] - a[0]) < 0; f ? G.tri(u(a), u(b), C) : G.tri(u(b), u(a), C); P(4, 0xe6e3da); const l = Math.hypot(b[0] - a[0], b[2] - a[2]); G.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .02, (a[2] + b[2]) / 2, l + .12, .3, .14, Math.atan2(-(b[2] - a[2]), b[0] - a[0])); }
    const pl = (t, a, b, k) => { const q = em(m, s * a, 0, b); veg.add(q.x, q.z, I(veg, t), k, false, r() * 6.28, H(q.x, q.z) + .08); };
    for (const b of [1, -1]) { for (let i = 0; i < 6; i++) pl('touceira', 11.2 + i % 3 * .7 + r() * .3, b * (.3 + i * .45), .8 + r() * .35); pl('buxinho', 12, b * 3.6, .9); pl('azaleia', 12.9, b * 2.6, .85); pl('azaleia', 11, b * 4.7, .8); pl('buxinho', 8, b * 3, .7); pl('touceira', 7.6, b * 2, .7); }
  }
  // palmeiras do lado leste e as árvores velhas do lado oeste
  for (let i = 0; i < 9; i++) { const q = em(m, -15.5 - i % 2, 0, -14 - i * 8.5); if (!surf(q.x, q.z)) veg.add(q.x, q.z, I(veg, 'jeriva'), .75 + r() * .25); }
  for (const [a, b, k] of [[14.5, -17, .8], [15.5, -23, .95], [14.8, -30, .85], [16, -37, 1], [14.6, -44, .8]]) { const q = em(m, a, 0, b); if (!surf(q.x, q.z)) veg.add(q.x, q.z, I(veg, 'figueira'), k); }
  // placa de divisa
  const q = em(m, 15.2, 0, 6.5), py = H(q.x, q.z), mp = M(q.x, py, q.z, ry + .12); G.m = mp; P(4, 0xa9adb0); for (const s of [-.85, .85]) G.cyl([s, -.4, 0], [s, 2.9, 0], .045, .045, 8); G.box(0, 2.35, .05, 2.6, 1.5, .03); G.m = null;
  const tx = canvasTex(1024, 590, (g, w_, h) => { g.fillStyle = '#1c3f9e'; g.fillRect(0, 0, w_, h); g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeRect(14, 14, w_ - 28, h - 28); g.beginPath(); g.moveTo(14, 178); g.lineTo(w_ - 14, 178); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 100px Oswald,Arial Narrow,sans-serif'; g.fillText('LIMITE DE MUNICÍPIOS', w_ / 2, 100, 930); g.font = '600 128px Oswald,Arial Narrow,sans-serif'; g.fillText('São Ludgero', w_ / 2, 290); g.fillText('Braço do Norte', w_ / 2, 460, 940); });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.475), std({ map: tx, roughness: .45 }, { key: 'txt' })); o.position.copy(em(mp, 0, 2.35, .07)); o.rotation.y = ry + .12; scene.add(porte(o)); for (const s of [-.85, .85]) { const p = em(mp, s, 0, 0); addSolid({ x: p.x, z: p.z, r: .08, base: py - 1, top: py + 3, pole: 1 }); }
}
const I = (veg, t) => veg.tr.findIndex(q => q.nome === t);

// ---------- Morro da Cruz ----------
function morro(scene, veg, G, P, LM) {
  const { x, y, z, m } = CZ, r = rng(91); { const [a, b] = ali(1, -5.2); LM.cruz = { x: a, y: y + .5, z: b }; }; poeFachada(scene, 'santacruz', m, solo);
  for (const [b, t] of [[0, .17], [-.75, .34], [-1.5, .51]]) caixa(m, 0, -1.5, (b - 9.2) / 2, 4.9, (b + 9.2) / 2, y - 1, y + t); // os três degraus do pátio
  caixa(m, 0, 1, -5.2, .5, .5, y, y + 10); { const f = -3, c = -3.4; for (const s of [-1, 1]) { caixa(m, 0, c + s * 1.6, f - 1.75, .12, 1.8, y, y + 4.2); caixa(m, 0, c + s * 1.3, f - .11, .42, .13, y, y + 4.2); } for (const s of [-1.32, 1.32]) { const q = em(m, c + s, 0, f + .42); addSolid({ x: q.x, z: q.z, r: .3, base: y, top: y + 1.3 }); } caixa(m, 0, c, f - 3.4, 1.7, .12, y, y + 4.2); caixa(m, 0, c, f - 3, .7, .3, y, y + 1.45); }
  { const q = y + solo(7.2, 3.4); caixa(m, -.5, 7.2, 3.4, .66, .52, q - 1, q + 2.3); } for (const [a, b, ry] of [[10.6, 1, -.25], [-8.6, -4.2, 1.35], [6.2, -7.8, 2.4], [-9, 3.2, .4]]) caixa(m, ry, a, b, 1.25, .2, y + solo(a, b) - 1, y + solo(a, b) + .5);
  // escadaria de pedra que acompanha a ladeira
  G.m = null; let d = .1, i = 0; while (d < ESC) { const c = .62 + r() * .22, v = d + c / 2, h = H(...ali(0, v)) + .14; P(4, [0xa9a8a3, 0x9d9c97, 0xb3b2ac][i++ % 3]); let u = -LE; while (u < LE - .05) { let l = .7 + r() * .7; if (LE - u - l < .45) l = LE - u; const [a, b] = ali(u + l / 2, v); G.box(a, h - .2 + r() * .012, b, l - .025, .4, c - .03, CZ.ry); u += l; } d += c; }
  const c0 = W.clear, [mx, mz] = ali(0, 14); W.clear = (a, b) => c0?.(a, b) || ((a - mx) / 42) ** 2 + ((b - mz) / 42) ** 2 < 1;
  // capim nas bordas, arbustos podados e a mata de eucalipto atrás
  const pl = (t, a, b, k, so = false) => { const [X, Z] = ali(a, b); if (!surf(X, Z)) veg.add(X, Z, I(veg, t), k, so, r() * 6.28); };
  for (const s of [-1, 1]) { for (let v = .8; v < ESC; v += .62) pl(r() < .7 ? 'touceira' : 'tufo', s * (LE + .62 + r() * .3), v, .55 + r() * .3); for (let v = 5, k = 0; v < ESC - 2; v += 6.2, k++) { pl('ligustro', s * (6 + k % 2 * 3.2 + r()), v + r() * 2, .42 + r() * .14, true); if (k % 2) pl('buxinho', s * (4.3 + r()), v + 3, 1.2); } }
  pl('buxinho', -.6, -3.4, .9); pl('buxinho', 2.9, -4.4, 1); pl('azaleia', 4.4, -2.6, .9); pl('buxinho', -7.6, -1, 1.1);
  for (let k = 0; k < 190; k++) { const a = Math.PI * (1.0 + r()), R = 42 + r() * 40, [X, Z] = ali(Math.cos(a) * R, -22 + Math.sin(a) * R * .9); if (surf(X, Z) || surf(X + 3, Z) || surf(X - 3, Z) || surf(X, Z + 3)) continue; veg.add(X, Z, I(veg, 'euc'), .62 + r() * .3); }
}

// ---------- ponte ----------
// mureta de concreto (perfil New Jersey) entre dois pontos do tabuleiro; Q(o,y,k) devolve o ponto a o metros do eixo
const JERSEY = [[.24, 0], [.24, .08], [.12, .34], [.075, .86], [-.075, .86], [-.12, .34], [-.24, .08], [-.24, 0]];
// asfalto da ponte inteira, no mesmo material da rua, passando um pouco por cima dela nas duas pontas: sem degrau, fresta nem troca de cor
export function cabeceira(P, hw, w) {
  const p = [], n = [], I = [], O = [-w, -w / 2, 0, w / 2, w], f = (l, lado) => { const o = p.length / 3, N = lado.length; l.forEach(([x, z, tx, tz, y], i) => { for (const u of lado) { const X = x - tz * u, Z = z + tx * u; p.push(X, y(X, Z), Z); n.push(0, 1, 0); } if (i) for (let j = 0; j < N - 1; j++) { const k = o + (i - 1) * N + j; I.push(k, k + 1, k + N, k + 1, k + N + 1, k + N); } }); };
  const rumo = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  f(P.map((q, i) => [q[0], q[1], ...rumo(i), () => q[2] + .004]), O);
  for (const [i, s] of [[0, -1], [P.length - 1, 1]]) { const q = P[i], [a, b] = rumo(i), tx = a * s, tz = b * s; f([0, .4, 1, 1.8, 2.8, 4].map(d => [q[0] + tx * d, q[1] + tz * d, tx, tz, (x, z) => d ? lerp(q[2] + .004, H(x, z) + .05 + pista(x, z) + (d > 3 ? -.03 : .008), Math.min(1, d / 1.8)) : q[2] + .004]), O); }
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; if ((p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]) < 0) [I[i], I[i + 1]] = [I[i + 1], I[i]]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(I); return g;
}
export function tabuleiro(G, Lm, i, n, r, hw, Q, y0, pilar) {
  const w = r.w / 2, ad = /Schlickmann/.test(r.n), P = (c, t = 4) => { G.col = hex(c); G.par = [t, 0, 9, 9]; }, faixa = (a, b, y) => G.quad(Q(a, y, 0), Q(b, y, 0), Q(b, y, 1), Q(a, y, 1)), pe = (o, a, b, s) => s > 0 ? G.quad(Q(o, a, 0), Q(o, a, 1), Q(o, b, 1), Q(o, b, 0)) : G.quad(Q(o, a, 1), Q(o, a, 0), Q(o, b, 0), Q(o, b, 1));
  P(ad ? 0x8f8b84 : 0x9b978d); faixa(w, hw, .16); faixa(-hw, -w, .16); if (ad) { P(0x9c5445); for (const s of [-1, 1]) faixa(s * (w + 1.2) - .2, s * (w + 1.2) + .2, .168); } P(0x77736a); faixa(hw, -hw, -.32); P(0x96928a); for (const s of [-1, 1]) { pe(s * hw, -.32, .2, s); pe(s * w, 0, .16, -s); }
  for (const o of [-hw + 1.1, -1.9, 1.9, hw - 1.1]) { P(0x8a867c); pe(o + .22, -1.35, -.32, 1); pe(o - .22, -1.35, -.32, -1); faixa(o + .22, o - .22, -1.35); } // vigas
  for (const s of [-1, 1]) for (const [o, c, k] of [[s * (hw - .26), 0x86ab8c, 0], [s * (w + .26), ad ? 0xc9a254 : 0xdcc48c, 1]]) { if (ad && !k) { P(0xa8a49a); G.quad(Q(o + .12, .32, 0), Q(o - .12, .32, 0), Q(o - .12, .32, 1), Q(o + .12, .32, 1)); pe(o - s * .12, .16, .32, -s); P(0x2f7a50); G.cyl(Q(o, .3, 0), Q(o, 1.5, 0), .035, .035, 6, false); for (const y of [.42, 1.48]) G.cyl(Q(o, y, 0), Q(o, y, 1), .022, .022, 5, false); TELA[1].push([Q(o, .42, 0), Q(o, .42, 1), Q(o, 1.48, 1), Q(o, 1.48, 0)]); continue; } if (ad) { P(c); const L = [[.15, -.02], [.13, .66], [-.13, .66], [-.15, -.02]]; for (let j = 0; j < 3; j++) G.quad(Q(o + L[j][0], L[j][1], 0), Q(o + L[j][0], L[j][1], 1), Q(o + L[j + 1][0], L[j + 1][1], 1), Q(o + L[j + 1][0], L[j + 1][1], 0)); if (!i || i === n - 1) { const J = L.map(q => Q(o + q[0], q[1], i ? 1 : 0)); i ? G.quad(J[0], J[3], J[2], J[1]) : G.quad(J[3], J[0], J[1], J[2]); } P(0xe3b935); G.cyl(Q(o, .64, 0), Q(o, 1.26, 0), .032, .032, 7, false); for (const y of [.94, 1.25]) G.cyl(Q(o, y, 0), Q(o, y, 1), .028, .028, 7, false); continue; } const f = [.02, .98]; P(c); // cada módulo tem uma fresta no meio do vão
    for (let j = 0; j < 7; j++) { const a = JERSEY[j], b = JERSEY[j + 1], L = (q, t) => { const u = Q(o + q[0], q[1] + .16, 0), v = Q(o + q[0], q[1] + .16, 1); return [lerp(u[0], v[0], t), lerp(u[1], v[1], t), lerp(u[2], v[2], t)]; }; G.quad(L(a, f[0]), L(a, f[1]), L(b, f[1]), L(b, f[0])); }
    if (!i || i === n - 1) { const e = i ? 1 : 0, J = JERSEY.map(q => Q(o + q[0], q[1] + .16, e)); P(0xdcb95e); for (const [a, b, c_, d] of [[0, 1, 6, 7], [1, 2, 5, 6], [2, 3, 4, 5]]) e ? G.quad(J[a], J[d], J[c_], J[b]) : G.quad(J[d], J[a], J[b], J[c_]); }
    if (!k) { P(0x2f6b4c); G.cyl(Q(o, .98, 0), Q(o, 2.1, 0), .03, .03, 6, false); if (i === n - 1) G.cyl(Q(o, .98, 1), Q(o, 2.1, 1), .03, .03, 6, false); G.cyl(Q(o, 2.08, 0), Q(o, 2.08, 1), .018, .018, 5, false); G.cyl(Q(o, 1.08, 0), Q(o, 1.08, 1), .012, .012, 4, false); TELA[0].push([Q(o, 1.06, 0), Q(o, 1.06, 1), Q(o, 2.08, 1), Q(o, 2.08, 0)]); } }
  if (pilar) { const y = pilar; P(0x8c887e); for (const o of [-w * .7, w * .7]) { const q = Q(o, 0, 0); G.cyl([q[0], y, q[2]], [q[0], q[1] - 1.9, q[2]], .6, .6, 14, false); } const a = Q(-hw + .5, -1.63, 0), b = Q(hw - .5, -1.63, 0); G.box((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, Math.hypot(b[0] - a[0], b[2] - a[2]), .56, 1.3, Math.atan2(-(b[2] - a[2]), b[0] - a[0])); }
  Lm.col = [.70, .42, .035]; for (const o of [-.16, .16]) Lm.quad(Q(o - .05, .025, 0), Q(o + .05, .025, 0), Q(o + .05, .025, 1), Q(o - .05, .025, 1)); Lm.col = [.70, .695, .67]; for (const o of [-w + .35, w - .35]) Lm.quad(Q(o - .05, .025, 0), Q(o + .05, .025, 0), Q(o + .05, .025, 1), Q(o - .05, .025, 1));
  if (i % 7 === 3) for (const s of ad ? [1, -1] : [LADO]) { const b = Q(s * (hw - .72), .16, 0), c = Q(s * (hw - .72), 8.2, 0), d = Q(s * (hw - 1.5), 9.05, 0), e = Q(s * (hw - 3.1), 9.3, 0); P(ad ? 0x3d8a5c : 0x7f8a88); G.cyl(b, c, .075, .055, 8, false); if (ad) P(0xe8e8e4); G.cyl(c, d, .05, .045, 7, false); G.cyl(d, e, .045, .04, 7, false); G.box(e[0], e[1], e[2], .5, .1, .26); W.lamps.push([e[0], e[1] - .1, e[2]]); addSolid({ x: b[0], z: b[2], r: .1, base: b[1], top: b[1] + 8, pole: 1 }); }
}
const TELA = [[], []], LADO = 1; // postes só do lado de cima do rio
export function telaPonte(scene) { // alambrado verde: uma malha só, some em transparência de longe
  TELA.forEach((TELA, k) => { if (!TELA.length) return; const p = [], u = [], I = []; for (const q of TELA) { const o = p.length / 3, L = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]); for (const v of q) p.push(...v); u.push(0, 0, L / .8, 0, L / .8, 1.02 / .8, 0, 1.02 / .8); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const t = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#2f6b4c'; g.lineWidth = 3; if (k) g.lineWidth = 5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 128); g.stroke(); } if (!k) g.lineWidth = 2.4; if (!k) for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); scene.add(porte(new THREE.Mesh(g, std({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .6 }, { key: 'txt' })))); });
}

// ---------- semáforo ----------
const SM = { c: [-55, -148], ap: [], luz: [] }, CICLO = 46; // segundos: 19 de verde, 3 de amarelo e 1 de tudo fechado para cada rua
export function corSinal(g, t = Date.now() / 1000) { const q = (t + (g ? CICLO / 2 : 0)) % CICLO; return q < 19 ? 0 : q < 22 ? 1 : 2; } // 0 verde, 1 amarelo, 2 vermelho; o relógio é o mesmo para todos os jogadores
// distância até a faixa de retenção se o carro precisa parar, ou -1
export function sinal(v) {
  const X = v.x - SM.c[0], Z = v.z - SM.c[1]; if (X * X + Z * Z > 4900 || !SM.ap.length) return -1; const s = Math.sin(v.yaw), c = Math.cos(v.yaw);
  for (const a of SM.ap) { if (s * a.dx + c * a.dz < .8) continue; const f = -(X * a.dx + Z * a.dz) - a.para - v.hz, l = Math.abs(X * a.dz - Z * a.dx); if (f < -1.2 || l > 9) continue; const k = corSinal(a.g); if (!k || k === 1 && f < Math.abs(v.vf) * .9) return -1; return Math.max(0, f); } return -1;
}
function semaforo(scene, G, P) {
  const [cx, cz] = SM.c, D = [[-.707, .707, 0], [.707, -.707, 0], [-.75, -.66, 1], [.75, .66, 1]], disco = [[], [], [], [], [], []];
  const cabeça = (m, h) => { // foco de três lentes com anteparo preto e pala
    G.m = m; P(4, 0x24272a); G.box(0, h, 0, .34, 1.02, .24); if (h > 4) G.box(0, h, -.03, .82, 1.4, .025);
    for (let i = 0; i < 3; i++) { const y = h + .32 - i * .32; P(4, [0x3a0f0c, 0x3b2a08, 0x0a2c18][i]); G.cyl([0, y, .12], [0, y, .135], .115, .115, 14); P(4, 0x101214); for (let k = 0; k < 8; k++) { const a = Math.PI * (k / 8), b = Math.PI * ((k + 1) / 8), p = (t, z) => [Math.cos(t) * .13, y + Math.sin(t) * .13, z]; G.quad(p(a, .12), p(a, .3), p(b, .3), p(b, .12)); G.quad(p(b, .12), p(b, .3), p(a, .3), p(a, .12)); } } };
  for (const [dx, dz, g] of D) { const rx = -dz, rz = dx, h = Math.hypot(dx + rx, dz + rz); let t = 5; const cal = q => surf(cx + (dx + rx) / h * q, cz + (dz + rz) / h * q) === 4; while (t < 24 && !(cal(t) && cal(t + 1))) t += .25; const x = cx + (dx + rx) / h * (t + .7), z = cz + (dz + rz) / h * (t + .7), y = H(x, z) + .17, ry = Math.atan2(-dx, -dz), m = M(x, y, z, ry); // z local olha para quem vem; x local aponta para o meio da rua
    G.m = m; P(4, 0x33373a); G.cyl([0, -.3, 0], [0, 4.9, 0], .085, .07, 10); G.cyl([0, -.05, 0], [0, .06, 0], .17, .17, 10); let a = [0, 4.9, 0]; for (let i = 1; i <= 6; i++) { const q = i / 6 * Math.PI / 2, b = [(1 - Math.cos(q)) * 1.1, 4.9 + Math.sin(q) * 1.1, 0]; G.cyl(a, b, .065, .062, 9, false); a = b; } G.cyl(a, [4.1, 6.25, 0], .06, .05, 9, false); const mb = m.clone().multiply(M(4.1, 0, .12, 0)), mp = m.clone().multiply(M(0, 0, .2, 0));
    cabeça(mb, 6.1); cabeça(mp, 3.05); G.m = m; P(4, 0x33373a); G.box(0, 3.05, .08, .1, .1, .2); G.m = null; for (const [q, h_] of [[mb, 6.1], [mp, 3.05]]) for (let i = 0; i < 3; i++) disco[g * 3 + 2 - i].push(new THREE.CircleGeometry(.108, 16).applyMatrix4(q.clone().multiply(new THREE.Matrix4().makeTranslation(0, h_ + .32 - i * .32, .142))));
    addSolid({ x, z, r: .13, base: y - 1, top: y + 6, pole: 1 }); let para = 11; const l = [cx + rx * 2.2, cz + rz * 2.2]; void l; for (const f of W.faixas) { const q = along(f.r, f.d), k = -((q[0] - cx) * dx + (q[1] - cz) * dz), o = Math.abs((q[0] - cx) * dz - (q[1] - cz) * dx); if (k > 5 && k < 24 && o < 8) para = k + 2.6; } SM.ap.push({ dx, dz, g, para }); }
  disco.forEach((l, i) => { const p = [], I = []; for (const g of l) { const o = p.length / 3; p.push(...g.attributes.position.array); for (const k of g.index.array) I.push(k + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); const o = porte(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(...[[.15, 3.2, 1.1], [3.6, 1.7, .12], [4, .22, .12]][i % 3]) }))); o.visible = false; scene.add(o); SM.luz.push(o); });
}
export function veMarcos() { SM.luz.forEach((o, i) => { o.visible = corSinal(i / 3 | 0) === i % 3; }); }
export function buildMarcos(scene, veg, G, P, LM) { lugares(); portico(scene, veg, G, P, LM); morro(scene, veg, G, P, LM); semaforo(scene, G, P); telaPonte(scene); }
