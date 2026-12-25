// Lombadas e travessias elevadas com relevo de verdade: a roda sobe, o pé sobe e o trânsito reduz.
// O lugar vem do Google: onde só a placa aparece, a lombada fica perto dela (placa: 1 = lugar deduzido pela placa).
import { THREE, std, canvasTex, clamp } from './core.js'; import { W, H, along } from './world.js'; import { pista } from './pista.js';
const LISTA = [ // [x, z, tipo, rua, opções]; l = lombada, t = travessia branca, a = travessia amarela; duas = as duas pistas da avenida
  [-45.7, 201.4, 'l', 'Hobold', { semPlaca: 1 }], [-266.5, 981.5, 'l', 'Duque de Caxias'], [-267.7, 1042.2, 'l', 'Duque de Caxias'], [-187, -272, 'l', 'Trombock'],
  [167.8, -152.8, 'a', 'Nicolau', { duas: 1 }], [208, -196.5, 'a', 'Nicolau', { duas: 1 }], [-255.8, 64.9, 't', 'Ponte Adolfo'], [-386.3, 192.6, 't', 'Wessler'],
  [48.4, 632.8, 'l', 'Alexandre de Pieri', { placa: 1 }], [-180.5, 1305.5, 'l', 'Augusto Werncke', { placa: 1 }], [1749.4, 692.1, 'l', 'Dona Gertrudes', { placa: 1 }], [-438.5, 761.8, 'l', 'Henrique Warmeling', { placa: 1 }], [-299.8, 159.6, 't', 'Joinville', { placa: 1 }], [189.1, 763.1, 'l', 'Joinville', { placa: 1 }]];
const MEIO = { l: 1.3, t: 3.5, a: 3.5 }, ALT = { l: .09, t: .13, a: .13 }, BORDA = .3; // meia extensão ao longo da rua e altura, em metros
export const lombadas = []; let mapa = null; const C = 16, ch = (x, z) => Math.floor(x / C) * 65536 + Math.floor(z / C);
function perfil(t, u) { u = Math.abs(u); const M = MEIO[t]; if (u >= M) return 0; if (t === 'l') return ALT.l * Math.cos(u / M * Math.PI / 2) ** 2; const k = clamp((M - u) / 1.5); return ALT[t] * k * k * (3 - 2 * k); }
function noEixo(r, x, z) { let b = 0, bd = 1e9; for (let d = 0; d <= r.len; d += .25) { const q = along(r, d), e = Math.hypot(q[0] - x, q[1] - z); if (e < bd) { bd = e; b = d; } } return [b, bd]; }
export function preparaLombadas() { // depois do grafo das ruas
  mapa = new Map(); lombadas.length = 0; for (const [x, z, t, n, o = {}] of LISTA) {
    const re = new RegExp(n), v = W.roads.filter(r => r.car && r.len > 8 && re.test(r.n) && r.p.some((p, i) => i && Math.min(p[0], r.p[i - 1][0]) - 12 < x && Math.max(p[0], r.p[i - 1][0]) + 12 > x && Math.min(p[1], r.p[i - 1][1]) - 12 < z && Math.max(p[1], r.p[i - 1][1]) + 12 > z)).map(r => [r, ...noEixo(r, x, z)]).filter(q => q[2] < (o.duas ? 9 : 7)).sort((a, b) => a[2] - b[2]);
    const usa = o.duas ? v.filter((q, i) => { const [, , tx, tz] = along(q[0], q[1]), [, , ux, uz] = along(v[0][0], v[0][1]); return !i || Math.abs(tx * ux + tz * uz) > .9 && v.slice(0, i).every(p => { const a = along(p[0], p[1]), b = along(q[0], q[1]); return Math.hypot(a[0] - b[0], a[1] - b[1]) > 4; }); }) : v.slice(0, 1);
    for (const [r, d] of usa) { const [X, Z, tx, tz] = along(r, d), l = { x: X, z: Z, tx, tz, hw: r.w / 2, t, r, d, M: MEIO[t], semPlaca: o.semPlaca }, R = Math.hypot(l.hw, l.M); lombadas.push(l); for (let i = Math.floor((X - R) / C); i <= Math.floor((X + R) / C); i++) for (let j = Math.floor((Z - R) / C); j <= Math.floor((Z + R) / C); j++) { const k = i * 65536 + j; (mapa.get(k) || mapa.set(k, []).get(k)).push(l); } }
  }
}
export function relevo(x, z) { // quanto o chão da rua sobe neste ponto
  if (!mapa) return 0; const l = mapa.get(ch(x, z)); if (!l) return 0; let h = 0; for (const q of l) { const X = x - q.x, Z = z - q.z, u = X * q.tx + Z * q.tz, v = Math.abs(Z * q.tx - X * q.tz); if (v < q.hw && Math.abs(u) < q.M) h = Math.max(h, perfil(q.t, u) * clamp((q.hw - v) / BORDA)); } return h;
}
// distância até a próxima lombada à frente de quem dirige, ou 1e9
export function aFrente(x, z, s, c, ate = 26) { let m = 1e9; for (const q of lombadas) { const X = q.x - x, Z = q.z - z, f = X * s + Z * c; if (f > -q.M - 2 && f < ate + q.M && Math.abs(X * c - Z * s) < q.hw + 1.5 && Math.abs(q.tx * s + q.tz * c) > .7) m = Math.min(m, Math.max(0, f - q.M)); } return m; }
const gasto = (g, w, h) => { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < w * h / 26; i++) { g.fillStyle = `rgba(52,51,49,${.12 + r() * .4})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 4); } };
const PINTA = {
  l(g, w, h) { g.fillStyle = '#4b4a47'; g.fillRect(0, 0, w, h); g.fillStyle = '#c99a2c'; g.fillRect(0, h * .04, w / 2, h * .92); gasto(g, w, h); },
  t(g, w, h, cor = '#bdbbb4') { g.fillStyle = '#4b4a47'; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.fillRect(w * .25, h * .24, w / 2, h * .52); for (const [a, b] of [[.02, .19], [.98, .81]]) { g.beginPath(); g.moveTo(w * .1, h * a); g.lineTo(w * .9, h * a); g.lineTo(w / 2, h * b); g.fill(); } gasto(g, w, h); }, a(g, w, h) { PINTA.t(g, w, h, '#c99a2c'); }
};
export function montaLombadas(scene) {
  for (const t of ['l', 't', 'a']) {
    const L = lombadas.filter(l => l.t === t); if (!L.length) continue; const p = [], n = [], uv = [], ix = []; for (const l of L) {
      const nu = t === 'l' ? 12 : 20, nv = Math.max(4, Math.ceil(l.hw * 2 / .7)), o = p.length / 3, passo = t === 'l' ? 1 : .9, rep = Math.max(1, Math.round(l.hw * 2 / passo)), y = (x, z) => H(x, z) + .062 + relevo(x, z) + pista(x, z), M = l.M;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv + 2; j++) { const u = -M + 2 * M * i / nu, v = j === 0 ? -l.hw : j === nv + 2 ? l.hw : (-l.hw + BORDA) + (l.hw - BORDA) * 2 * (j - 1) / nv, x = l.x + l.tx * u - l.tz * v, z = l.z + l.tz * u + l.tx * v; p.push(x, y(x, z), z); const e = .08, a = y(x - e, z) - y(x + e, z), b = y(x, z - e) - y(x, z + e), k = Math.hypot(a, 2 * e, b); n.push(a / k, 2 * e / k, b / k); uv.push((v / l.hw + 1) / 2 * rep, i / nu); }
      const w = nv + 3; for (let i = 0; i < nu; i++) for (let j = 0; j < w - 1; j++) { const a = o + i * w + j, b = a + 1, c = a + w, d = c + 1; ix.push(a, b, c, b, d, c); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); { const [a, b, c] = ix.slice(0, 3).map(i => new THREE.Vector3().fromArray(p, i * 3)); if (b.sub(a).cross(c.sub(a)).y < 0) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); }
    const m = new THREE.Mesh(g, std({ map: canvasTex(128, 256, PINTA[t], { repeat: 1 }), roughness: .88, metalness: 0 }, { key: 'lombada' })); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m);
  }
}
