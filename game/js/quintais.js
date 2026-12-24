// Quintal: muro de divisa nos lados e nos fundos de cada casa, varal, horta e pé de fruta. A frente, virada para a rua, fica aberta ou com o muro que a casa já tem.
// Nada nasce onde já existe parede, piso, rua ou mata, então as quadras prontas ficam como foram modeladas.
import { hex, hash2 } from './core.js'; import { W, H, surf, mask, addSolid, collide } from './world.js'; import { semPatio } from './beira.js'; import { toque } from './efeitos.js'; import { patios } from './patios.js';
const CORES = [0xc9c3b6, 0xb7b0a3, 0xd9d3c5, 0xa39d92, 0x9c948a, 0xcfc2a8].map(hex), CAPA = hex(0x8f897f), PANO = [0xe9e6df, 0x9fb6c9, 0xc9726a, 0xe6d39a, 0x6f8f86, 0xd9d9dc].map(hex), PASSO = 2.8;
export function montaQuintais(veg, q) {
  const pede = new URLSearchParams(location.search).get('quintais'), LONGE = pede !== null ? +pede : toque ? 0 : [600, 1100, 1500][q]; let lances = 0; if (!LONGE) return 0; // no celular a memória não dá para eles; ?quintais=300 muda o alcance em metros
  const vagas = patios(); for (const [t, , , [x, z], ang, hx, hz, rect] of W.d.bld) {
    if (t !== 0 || !rect || hx * hz < 10 || hx * hz > 110 || Math.hypot(x, z) > LONGE || semPatio(x, z)) continue;
    const s0 = hash2(x * 3.1, z * 2.7), s1 = hash2(z * 5.3, x * 1.9); if (s0 < .12) continue;
    const c = Math.cos(ang), s = Math.sin(ang), P = (u, v) => [x + c * u - s * v, z + s * u + c * v], G = W.geo(x, z), VG = vagas.filter(v => Math.hypot(v.x - x, v.z - z) < 45); // o muro não fecha vaga nem saída de pátio
    // a face mais perto da rua é a frente
    let f = -1, fd = 26; for (let k = 0; k < 4; k++) { const ux = [1, 0, -1, 0][k], uz = [0, 1, 0, -1][k]; for (let d = 1; d < fd; d++) { const p = P(ux * (hx + d), uz * (hz + d)), g = surf(p[0], p[1]); if (g > 0 && g < 5) { fd = d; f = k; break; } } } if (f < 0) continue;
    // eixos do lote: v foge da rua
    const vx = [-1, 0, 1, 0][f], vz = [0, -1, 0, 1][f], a = vx ? hz : hx, b = vx ? hx : hz, L = (u, v) => P(vx ? vx * v : u, vx ? u : vz * v), lado = a + 1.5 + s0 * 1.4, fundo = b + 5 + s1 * 5, al = 1.55 + s0 * .5, sd = s1 * 90, cor = CORES[(s0 * 97 | 0) % CORES.length];
    const livre = (p, r = .3) => !surf(p[0], p[1]) && mask(p[0], p[1]) < .3 && !collide(p[0], p[1], r, H(p[0], p[1]) + .2, H(p[0], p[1]) + 1.5) && !VG.some(v => Math.hypot(v.x - p[0], v.z - p[1]) < 10);
    const lances_ = []; const muro = (u0, v0, u1, v1) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / PASSO)); let ant = null; for (let i = 0; i < n; i++) { const A = ant || L(u0, v0), B = L(u0 + (u1 - u0) * (i + 1) / n, v0 + (v1 - v0) * (i + 1) / n), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; if ([A, M, B].every(p => livre(p, .75))) lances_.push([A, B, M]); ant = B; } };
    muro(-lado, -b * .4, -lado, fundo); muro(-lado, fundo, lado, fundo); muro(lado, fundo, lado, -b * .4);
    G.m = null; for (const [i, [A, B, M]] of lances_.entries()) {
      const l = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / l, dz = (B[1] - A[1]) / l, ya = H(...A), yb = H(...B), y0 = Math.min(ya, yb) - .3, y1 = Math.max(ya, yb) + al, e = .07, k = .11, V = (p, m, y) => [p[0] - dz * m, y, p[1] + dx * m], ta = ya + al, tb = yb + al; // o topo acompanha o chão, então um lance emenda no outro
      G.par = [4, sd, l, al]; G.col = cor; G.quad(V(A, e, y0), V(B, e, y0), V(B, e, tb), V(A, e, ta)); G.quad(V(B, -e, y0), V(A, -e, y0), V(A, -e, ta), V(B, -e, tb));
      if (lances_[i + 1]?.[0] !== B) G.quad(V(B, e, y0), V(B, -e, y0), V(B, -e, tb), V(B, e, tb)); if (lances_[i - 1]?.[1] !== A) G.quad(V(A, -e, y0), V(A, e, y0), V(A, e, ta), V(A, -e, ta));
      G.par = [4, sd + 7, l, .1]; G.col = CAPA; G.quad(V(A, k, ta), V(B, k, tb), V(B, k, tb + .06), V(A, k, ta + .06)); G.quad(V(B, -k, tb), V(A, -k, ta), V(A, -k, ta + .06), V(B, -k, tb + .06)); G.quad(V(A, k, ta + .06), V(B, k, tb + .06), V(B, -k, tb + .06), V(A, -k, ta + .06));
      addSolid({ x: M[0], z: M[1], c: dx, s: dz, hx: l / 2, hz: .1, base: y0, top: y1 + .06, soft: 1 }); lances++; }
    if (lances_.length < 2) continue;
    const quina = (u, v) => { const p = L(u, v); return livre(p, .5) && p; };
    if (s1 < .45) { // varal com roupa
      const v = b + 2.4, A = quina(-1.9, v), B = quina(1.9, v); if (A && B && !(W.varais ||= []).some(q => Math.hypot(q[0] - A[0], q[1] - A[1]) < 9)) { W.varais.push([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, ...L(0, 1).map((w, i) => w - L(0, 0)[i])]); const ya = H(...A), yb = H(...B), dx = (B[0] - A[0]) / 3.8, dz = (B[1] - A[1]) / 3.8, r = -Math.atan2(dz, dx); G.par = [13, 1, 1, 1]; G.col = hex(0x6b5a48); G.box(A[0], ya + .85, A[1], .08, 2, .08, r); G.box(B[0], yb + .85, B[1], .08, 2, .08, r);
        G.par = [22, 0, 1, 1]; G.col = hex(0xc8ccd0); G.box((A[0] + B[0]) / 2, (ya + yb) / 2 + 1.76, (A[1] + B[1]) / 2, 3.8, .012, .012, r); G.par = [19, sd, 1, 1];
        for (let i = 0; i < 4; i++) { const h = hash2(x + i * 7, z), u = .5 + i * .85, y = ya + (yb - ya) * u / 3.8 + 1.76, w = .4 + h * .3, g = .5 + h * .5; G.col = PANO[(h * 60 | 0) % 6]; G.box(A[0] + dx * u, y - g / 2, A[1] + dz * u, w, g, .015, r, true); } } }
    else if (s1 < .7) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const p = quina(-lado + 1.2 + i * .8, fundo - 1.2 - j * .7); if (p) veg.add(p[0], p[1], veg.indice(i === 1 ? 'samambaia' : 'azaleia'), .28 + hash2(p[0], p[1]) * .12, false); } // horta
    { const p = quina(lado - 1.9, fundo - 1.9); if (p && s0 > .3) veg.add(p[0], p[1], veg.indice(s0 > .75 ? 'bana' : 'ligustro'), .5 + s1 * .3); }
    { const p = quina(-lado + 1, b * .5); if (p) veg.add(p[0], p[1], 7, .5 + s0 * .4, false); }
  }
  return lances;
}
