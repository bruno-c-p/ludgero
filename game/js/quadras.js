// Quadras modeladas no Blender (pipeline/cidade -> game/arv/q): prédios, muros, grades e pisos no lugar dos genéricos, no material comum da cidade.
// A cidade não cabe toda na memória nem na primeira abertura, então cada quadra tem dois arquivos e entra por distância:
//   q/longe/NOME.bin   só os triângulos grandes, os mesmos que a completa desenha a mais de 420 m. Fica na cena para sempre depois que chega
//   q/NOME.bin         completa. Chega quando o jogador está a PERTO metros e sai a LARGA metros. A troca acontece onde as duas desenham igual
// q/lista.json (npm: node pipeline/quadras.mjs) traz desde o início o que não pode esperar: prédios genéricos a não criar, paredes, plantas e luzes de todas as quadras.
// Cada obra traz a malha em coordenadas da fachada (x da esquerda para a direita de quem olha, z para a rua). Obra "cola" (muro, calçada) segue o chão ponto a ponto.
import { THREE, lerp } from './core.js'; import { W, H, addSolid } from './world.js'; import { Lote } from './lote.js'; import { maciça, semCorpo } from './corpo.js';
const PERTO = 460, LARGA = 640, ABRE = 260; // ABRE: o que tem de estar pronto quando o jogo abre
const pasta = new URL('../arv/q/', import.meta.url), TIRA = new Map(), chave = (i, j) => i * 4096 + j; let L = [], cena, sombra, tudo = 0;
// ---------- operários ----------
const OP = [], ESPERA = new Map(); let nid = 0;
const operario = i => OP[i] ||= Object.assign(new Worker(new URL('./quadra_w.js', import.meta.url), { type: 'module' }), { onmessage: ({ data: d }) => { const [ok, ruim] = ESPERA.get(d.id); ESPERA.delete(d.id); d.erro ? ruim(Error(d.erro)) : ok(d); }, onerror: e => { for (const [, ruim] of ESPERA.values()) ruim(Error('quadra_w: ' + e.message)); ESPERA.clear(); } });
const url = (q, longe) => new URL((longe ? 'longe/' : '') + q.nome + '.bin', pasta).href, dono = q => q.i % 2, falta = (q, x, z) => Math.max(0, Math.hypot(q.c[0] - x, q.c[1] - z) - q.r);
// x, z: onde o jogador começa. As quadras de perto já começam a descer enquanto o resto do jogo carrega
export async function carregaQuadras(x, z, todas) {
  const r = await fetch(new URL('lista.json', pasta)); if (!r.ok) throw Error('lista das quadras ' + r.status); L = (await r.json()).filter(q => q); tudo = todas;
  L.forEach((q, i) => { q.i = i; if (todas || falta(q, x, z) < ABRE) operario(dono(q)).postMessage({ t: 'baixa', nome: q.nome, url: url(q) }); for (const [x, z] of q.tira) { const k = chave(Math.floor(x / 16), Math.floor(z / 16)); (TIRA.get(k) || TIRA.set(k, []).get(k)).push([x, z]); } });
}
// prédio genérico que uma quadra pronta substituiu
export const quadraTem = (x, z) => { const i = Math.floor(x / 16), j = Math.floor(z / 16); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = TIRA.get(chave(i + a, j + b)); if (l && l.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.5)) return true; } return false; };
// ---------- o que vale desde o início ----------
function obra(o, veg) {
  const [xl, zl] = o.a, L = Math.hypot(o.b[0] - xl, o.b[1] - zl), a = (o.b[0] - xl) / L, b = (o.b[1] - zl) / L, PX = (u, v) => xl + a * u - b * v, PZ = (u, v) => zl + b * u + a * v; let y0 = 0;
  if (!o.cola) { let lo = 1e9, hi = -1e9; for (const [u, v] of [[0, 0], [L, 0], [0, -o.D], [L, -o.D], [L / 2, 0]]) { const h = H(PX(u, v), PZ(u, v)); lo = Math.min(lo, h); hi = Math.max(hi, h); } y0 = Math.max(H(PX(L / 2, 0), PZ(L / 2, 0)) + .19, lerp(lo, hi, .7) + .12) + o.alt; }
  for (const [t, x, z, s, so] of o.plantas) { const X = PX(x, z), Z = PZ(x, z); veg.pe(X, Z, t, s, !!so); }
  for (const [x0, x1, z0, z1, q0, q1] of o.solidos) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, X = PX(x, z), Z = PZ(x, z), B = o.cola ? H(X, Z) : y0; addSolid({ x: X, z: Z, c: a, s: b, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, base: B + q0, top: B + q1 }); }
  for (const [x, y, z] of o.luzes) W.lamps.push([PX(x, z), y0 + y, PZ(x, z)]); return y0;
}
// põe na cidade as paredes, plantas e luzes de todas e manda montar as de perto; prontas() espera por elas
export function montaQuadras(sc, veg, x, z) { cena = sc; for (const q of L) { q.alturas = q.obras.map(o => obra(o, veg)); q.obras = null; } for (const q of L) if (tudo || falta(q, x, z) < ABRE) traz(q); }
export const prontas = async () => { while (L.some(q => q.vem)) await Promise.all(L.map(q => q.vem)); };
// ---------- malhas ----------
// pedaço do relevo que cobre a quadra, com folga
function chao(q) { if (!q.cola) return null; const N = W.N, f = q.r + 12, m = (v, o) => Math.min(N - 2, Math.max(0, Math.floor((v - o) / 4))), u = m(q.c[0] - f, W.X0), v = m(q.c[1] - f, W.Z0), w = m(q.c[0] + f, W.X0) - u + 2, h = m(q.c[1] + f, W.Z0) - v + 2, a = new Float32Array(w * h); for (let j = 0; j < h; j++) a.set(W.H.subarray((v + j) * N + u, (v + j) * N + u + w), j * w); return { u, v, w, h, X0: W.X0, Z0: W.Z0, a }; }
function traz(q, longe = 0) { return q.vem ||= new Promise((ok, ruim) => { const id = nid++; ESPERA.set(id, [ok, ruim]); operario(dono(q)).postMessage({ t: 'monta', id, nome: (longe ? 'longe/' : '') + q.nome, url: url(q, longe), alturas: q.alturas, chao: chao(q) }); }).then(d => { q.vem = null; q.erros = 0; poe(q, d, longe); }, e => { q.vem = null; q.erros = (q.erros || 0) + 1; q.depois = performance.now() + 2000 * 2 ** Math.min(q.erros, 6); console.warn('quadra ' + q.nome + ': ' + e.message); }); }
function poe(q, d, longe) {
  const G = new THREE.BufferGeometry(), at = (n, a, k, u) => G.setAttribute(n, new THREE.BufferAttribute(a, k, u)); at('position', d.p, 3); at('normal', d.n, 4, true); at('color', d.c, 4, true); at('uv', d.u, 2); at('aP', d.a, 4); G.setIndex(new THREE.BufferAttribute(d.I, 1));
  const l = Lote.pronto(G, d.q, W.bmat), b = l.divide(), M = b ? [l, b] : [l]; sombra ||= cena.children.find(o => o.isSunLight).shadow; for (const m of M) { m.sombra = sombra; cena.add(m); }
  if (longe) q.longe = M; else { q.perto = M; maciça(l); } vale(q);
}
const vale = q => { for (const m of q.longe || []) m.visible = !q.perto; };
function tira(q) { semCorpo(q.perto[0]); for (const m of q.perto) { m.removeFromParent(); m.geometry.dispose(); } q.perto = null; vale(q); }
// chamado durante o jogo com a posição de quem joga: pede uma de cada vez, a mais perto primeiro
let prazo = 0; export function veQuadras(x, z) {
  const t = performance.now(); if (t < prazo || !cena || tudo) return; prazo = t + 250; let m = null, md = 1e9;
  for (const q of L) { const d = falta(q, x, z); if (q.perto && q.longe && d > LARGA) tira(q); if (q.vem || q.erros && t < q.depois) continue; const quer = !q.perto && d < PERTO ? 1 : !q.longe && (!q.perto || d > PERTO + 60) ? 2 : 0; if (quer && d + (quer - 1) * 200 < md) { md = d + (quer - 1) * 200; m = [q, quer]; } }
  if (m && ESPERA.size < 2) { traz(m[0], m[1] === 2 ? 1 : 0); prazo = t + 60; }
}
