// Quadras modeladas no Blender (pipeline/cidade -> game/arv/q): prédios, muros, grades e pisos no lugar dos genéricos, no material comum da cidade.
// A cidade não cabe toda na memória nem na primeira abertura, então cada quadra tem dois arquivos e entra por distância:
//   q/longe/NOME.bin   só os triângulos grandes, os mesmos que a completa desenha a mais de 420 m. Fica na cena para sempre depois que chega
//   q/NOME.bin         completa. Chega quando o jogador está a PERTO metros e sai SOBRA metros depois. A troca acontece onde as duas desenham igual
// q/lista.json (npm: node pipeline/quadras.mjs) traz desde o início o que não pode esperar: prédios genéricos a não criar, paredes, plantas e luzes de todas as quadras.
// Cada obra traz a malha em coordenadas da fachada (x da esquerda para a direita de quem olha, z para a rua). Obra "cola" (muro, calçada) segue o chão ponto a ponto.
import { THREE, U, lerp, marca } from './core.js'; import { W, H, addSolid } from './world.js'; import { Lote } from './lote.js'; import { fundo } from './fundo.js'; import { maciça, semCorpo } from './corpo.js';
// Quadra de bairro (q.bairro, com peças repetidas) são casas baixas, que somem atrás das vizinhas: a completa só vem a 230 m, e a de longe dela guarda triângulos menores para a troca não aparecer.
// Como são milhares, a de longe também sai da memória, a mais de MEIO metros, e no lugar fica a caixa com telhado de fundo.js, que nunca sai.
const PERTO = 460, SOBRA = 60, ABRE = 260, perto = q => q.bairro ? 230 : PERTO, larga = q => perto(q) + SOBRA, abre = q => Math.min(ABRE, perto(q)), MEIO = 800, FIM = 950; // ABRE: o que tem de estar pronto quando o jogo abre
const pasta = new URL('../arv/q/', import.meta.url), TIRA = new Map(), chave = (i, j) => i * 4096 + j; let L = [], cena, sombra, tudo = 0, gl;
// ---------- operários ----------
const OP = [], ESPERA = new Map(); let nid = 0;
const operario = i => OP[i] ||= Object.assign(new Worker(new URL('./quadra_w.js', import.meta.url), { type: 'module' }), { onmessage: ({ data: d }) => { const [ok, ruim] = ESPERA.get(d.id); ESPERA.delete(d.id); d.erro ? ruim(Error(d.erro)) : ok(d); }, onerror: e => { for (const [, ruim] of ESPERA.values()) ruim(Error('quadra_w: ' + e.message)); ESPERA.clear(); } });
const url = (q, longe) => new URL((longe ? 'longe/' : '') + q.nome + '.bin', pasta).href, dono = q => q.i % 2, falta = (q, x, z) => Math.max(0, Math.hypot(q.c[0] - x, q.c[1] - z) - q.r);
// x, z: onde o jogador começa. As quadras de perto já começam a descer enquanto o resto do jogo carrega
export async function carregaQuadras(x, z, todas) {
  const r = await fetch(new URL('lista.json', pasta)); if (!r.ok) throw Error('lista das quadras ' + r.status); L = (await r.json()).filter(q => q); tudo = todas;
  L.forEach((q, i) => { q.i = i; if (todas || falta(q, x, z) < abre(q)) operario(dono(q)).postMessage({ t: 'baixa', nome: q.nome, url: url(q) }); for (const [x, z] of q.tira) { const k = chave(Math.floor(x / 16), Math.floor(z / 16)); (TIRA.get(k) || TIRA.set(k, []).get(k)).push([x, z]); } });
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
export function montaQuadras(sc, veg, x, z, R) { cena = sc; gl = R.getContext(); for (const q of L) { q.alturas = q.obras.map(o => obra(o, veg)); }
  const B = L.filter(q => q.bairro).sort((a, b) => Math.floor(a.c[1] / 256) - Math.floor(b.c[1] / 256) || a.c[0] - b.c[0]); if (B.length) { const d = fundo(B); if (d.I.length) { const t = guarda(d); B.forEach((q, i) => { d.q[i].m = q.fundo = { visible: true }; d.q[i].ms = [q.fundo]; }); refaz(t.P); } } for (const q of L) q.obras = null;
  for (const q of L) if (tudo || falta(q, x, z) < abre(q)) traz(q); }
export const prontas = async () => { while (L.some(q => q.vem)) await Promise.all(L.map(q => q.vem)); };
// ---------- malhas ----------
// pedaço do relevo que cobre a quadra, com folga
function chao(q) { if (!q.cola) return null; const N = W.N, f = q.r + 12, m = (v, o) => Math.min(N - 2, Math.max(0, Math.floor((v - o) / 4))), u = m(q.c[0] - f, W.X0), v = m(q.c[1] - f, W.Z0), w = m(q.c[0] + f, W.X0) - u + 2, h = m(q.c[1] + f, W.Z0) - v + 2, a = new Float32Array(w * h); for (let j = 0; j < h; j++) a.set(W.H.subarray((v + j) * N + u, (v + j) * N + u + w), j * w); return { u, v, w, h, X0: W.X0, Z0: W.Z0, a }; }
function traz(q, longe = 0) { return q.vem ||= new Promise((ok, ruim) => { const id = nid++; ESPERA.set(id, [ok, ruim]); operario(dono(q)).postMessage({ t: 'monta', id, nome: (longe ? 'longe/' : '') + q.nome, url: url(q, longe), alturas: q.alturas, chao: chao(q) }); }).then(d => { q.vem = null; q.erros = 0; poe(q, d, longe); }, e => { q.vem = null; q.erros = (q.erros || 0) + 1; q.depois = performance.now() + 2000 * 2 ** Math.min(q.erros, 6); console.warn('quadra ' + q.nome + ': ' + e.message); }); }
// As quadras dividem poucas malhas grandes, de tamanho fixo: a placa recebe só o pedaço que mudou, e a cidade inteira sai em poucos desenhos por mais quadras que haja.
// Os vértices moram só na placa: a malha nasce lá, vazia, sem mandar 33 MB de zeros de uma vez, o que travava o jogo uns 60 ms, e sem cópia na memória do jogo.
// Cada uma tem uns 11 MB: no celular, pedir 33 MB de uma vez no meio da rua podia fechar a página. A que fica vazia é devolvida.
const VERT = 3e5, IND = 65e4, PAG = [], ROBO = new URLSearchParams(location.search).has('test'); // o robô de colisão lê as posições: no teste fica uma cópia delas
// pelo alvo COPY_WRITE nada do que o three deixou ligado muda
const aloja = (n, tipo, k, bytes, norma, indice) => { const b = gl.createBuffer(); if (indice) { const antes = gl.getParameter(gl.VERTEX_ARRAY_BINDING), v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bindVertexArray(antes); gl.deleteVertexArray(v); } /* o primeiro alvo diz que ele é de índices */ gl.bindBuffer(gl.COPY_WRITE_BUFFER, b); gl.bufferData(gl.COPY_WRITE_BUFFER, n * k * bytes, gl.STATIC_DRAW); return new THREE.GLBufferAttribute(b, tipo, k, bytes, n, norma); };
class Vaga { constructor(n) { this.l = [[0, n]]; } // pedaços livres [início, tamanho], em ordem
  pega(n) { const k = this.l.findIndex(p => p[1] >= n); if (k < 0) return -1; const p = this.l[k], i = p[0]; p[0] += n; p[1] -= n; if (!p[1]) this.l.splice(k, 1); return i; }
  solta(i, n) { let k = this.l.findIndex(p => p[0] > i); if (k < 0) k = this.l.length; this.l.splice(k, 0, [i, n]); const l = this.l; for (const a of [k, k - 1]) if (a >= 0 && l[a + 1] && l[a][0] + l[a][1] === l[a + 1][0]) { l[a][1] += l[a + 1][1]; l.splice(a + 1, 1); } } }
// Tabela dos materiais das quadras (quadra_w.js, aperta): uma linha por combinação de quatro números, dividida por todas. No vértice vai -(linha + 1) no lugar do tipo; buildings.js lê a linha
const PALW = 128, PALH = 256, LINHA = new Map(), PAL = new Float32Array(PALW * PALH * 4); W.paleta = new THREE.DataTexture(PAL, PALW, PALH, THREE.RGBAFormat, THREE.FloatType); W.paleta.needsUpdate = true;
function linhas(t) { // número de cada linha de t na tabela da cidade; null se a tabela encheu
  const o = new Float32Array(t.length / 4); let nova = 0; for (let i = 0, j = 0; j < t.length; i++, j += 4) { const c = t[j] + ' ' + t[j + 1] + ' ' + t[j + 2] + ' ' + t[j + 3]; let k = LINHA.get(c); if (k === undefined) { if ((k = LINHA.size) >= PALW * PALH) return null; LINHA.set(c, k); PAL.set(t.subarray(j, j + 4), k * 4); nova = 1; } o[i] = -1 - k; }
  if (nova) W.paleta.needsUpdate = true; return o;
}
const largo = ({ u, a, t }) => { const U = Float32Array.from(u, x => x / 256), A = new Float32Array(a.length * 4); for (let i = 0; i < a.length; i++) for (let k = 0; k < 4; k++) A[i * 4 + k] = t[a[i] * 4 + k]; return { u: U, a: A }; };
function pagina(nv, ni, curto) {
  marca('malha grande nova'); const G = new THREE.BufferGeometry(), V = curto ? Math.max(VERT, nv) : nv, I = curto ? Math.max(IND, ni) : ni, at = (n, ...x) => G.setAttribute(n, aloja(V, ...x)); at('position', gl.FLOAT, 3, 4); at('normal', gl.BYTE, 4, 1, true); at('color', gl.UNSIGNED_BYTE, 4, 1, true); if (curto) { at('uv', gl.SHORT, 2, 2, true); at('aP', gl.FLOAT, 1, 4); } else { at('uv', gl.FLOAT, 2, 4); at('aP', gl.FLOAT, 4, 4); } G.setIndex(aloja(I, gl.UNSIGNED_INT, 1, 4, false, true));
  if (!U.uVit.value) G.userData.partes = []; // sky.js ainda vai ler as vitrines
  if (ROBO) { const c = G.userData.copia = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3)); c.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); }
  sombra ||= cena.children.find(o => o.isSunLight).shadow; const P = { curto, G, m: Lote.vazio(G, W.bmat), v: new Vaga(V), i: new Vaga(I), t: [] }; for (const m of P.m) { m.sombra = sombra; cena.add(m); } PAG.push(P); return P;
}
function devolve(P) { PAG.splice(PAG.indexOf(P), 1); for (const m of P.m) cena.remove(m); const G = P.G, l = [...Object.values(G.attributes), G.index]; for (const m of P.m) m.geometry.dispose(); for (const a of l) gl.deleteBuffer(a.buffer); }
const refaz = P => P.m.forEach((m, k) => m.celulas(P.t.flatMap(t => t.q).filter(c => !c.ra === !!k), P.t.flatMap(t => t.b).filter(b => !b.ra === !!k)));
const sobe = (a, i, x) => { gl.bindBuffer(gl.COPY_WRITE_BUFFER, a.buffer); gl.bufferSubData(gl.COPY_WRITE_BUFFER, i * a.elementSize, x); };
// acha lugar nas malhas grandes e copia para lá
function guarda(d) {
  let curto = !!d.t?.length, { u, a } = d; if (curto) { const l = linhas(d.t); if (l) a = Float32Array.from(d.a, k => l[k]); else { ({ u, a } = largo(d)); curto = false; } } // fundo.js vem comprido e fica numa malha só dele
  const nv = d.p.length / 3, ni = d.I.length; let P, v, i; for (P of PAG) { if (P.curto !== curto) continue; v = P.v.pega(nv); if (v < 0) continue; i = P.i.pega(ni); if (i >= 0) break; P.v.solta(v, nv); v = -1; } if (!(v >= 0)) { P = pagina(nv, ni, curto); v = P.v.pega(nv); i = P.i.pega(ni); }
  const A = P.G.attributes, m = { visible: true }, t = { P, v, nv, i, ni, q: d.q, b: d.b || d.q.map(c => { c.l = [c]; c.ms = [m]; return c; }), m, corpo: null }, I = new Uint32Array(ni); for (let k = 0; k < ni; k++) I[k] = d.I[k] + v; sobe(A.position, v * 3, d.p); sobe(A.normal, v * 4, d.n); sobe(A.color, v * 4, d.c); sobe(A.uv, v * 2, u); sobe(A.aP, v * A.aP.itemSize, a); sobe(P.G.index, i, I);
  P.G.userData.partes?.push({ p: d.p, n: d.n, a: () => d.t?.length ? largo(d).a : d.a }); if (ROBO) { const c = P.G.userData.copia; c.attributes.position.array.set(d.p, v * 3); c.index.array.set(I, i); }
  for (const c of d.q) { c.i += i; c.m = t.m; } if (d.b) for (const b of d.b) { b.i += i; b.j += i; b.ms = [m]; } P.t.push(t); refaz(P); return t;
}
function poe(q, d, longe) {
  marca('quadra ' + q.nome + (longe ? ' de longe ' : ' ') + Math.round(d.p.length / 3e3) + ' mil vértices'); const t = guarda(d);
  if (longe) q.longe = t; else { q.perto = t; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(d.p, 3)); G.setIndex(new THREE.BufferAttribute(d.I.subarray(0, d.nt), 1)); t.corpo = new THREE.Mesh(G); maciça(t.corpo); } vale(q); // a malha de corpo não vai para a cena: só segura gente e câmera
}
const vale = q => { if (q.longe) q.longe.m.visible = !q.perto; if (q.fundo) q.fundo.visible = !q.perto && !q.longe; };
function tira(q, qual) { const t = q[qual], P = t.P; if (t.corpo) semCorpo(t.corpo); P.t.splice(P.t.indexOf(t), 1); P.v.solta(t.v, t.nv); P.i.solta(t.i, t.ni); if (P.t.length) refaz(P); else devolve(P); q[qual] = null; vale(q); }
// para testes: quantas completas, quantas de longe, malhas na placa e triângulos à mostra
export const conta = () => { const n = t => t.q.reduce((s, c) => s + c.fim[c.fim.length - 1] / 3, 0), p = L.filter(q => q.perto), l = L.filter(q => q.longe); return { perto: p.length, longe: l.length, fundo: L.filter(q => q.fundo?.visible).length, malhas: PAG.length, tri: p.reduce((s, q) => s + n(q.perto), 0) + l.reduce((s, q) => s + (q.longe.m.visible ? n(q.longe) : 0), 0) }; };
// chamado durante o jogo com a posição de quem joga: pede uma de cada vez, a mais perto primeiro
let prazo = 0; export function veQuadras(x, z) {
  const t = performance.now(); if (t < prazo || !cena || tudo) return; prazo = t + 250; let m = null, md = 1e9;
  for (const q of L) { const d = falta(q, x, z); if (q.perto && q.longe && d > larga(q)) tira(q, 'perto'); if (q.fundo && q.longe && d > FIM) tira(q, 'longe'); if (q.vem || q.erros && t < q.depois) continue; const quer = !q.perto && d < perto(q) ? 1 : !q.longe && (!q.perto || d >= larga(q)) && !(q.fundo && d > MEIO) ? 2 : 0; if (quer && d + (quer - 1) * 200 < md) { md = d + (quer - 1) * 200; m = [q, quer]; } }
  if (m && ESPERA.size < 2) { traz(m[0], m[1] === 2 ? 1 : 0); prazo = t + 60; }
}
