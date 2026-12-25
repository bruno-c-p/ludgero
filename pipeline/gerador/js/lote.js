// Lotes: tudo o que é parado e usa o mesmo material vira uma malha só. Ela é cortada em quadras pequenas e, a cada passe, só as quadras que aparecem
// saem num desenho múltiplo, da mais perto para a mais longe. Miudeza vai por último em cada quadra e fica de fora quando não chegaria a um pixel.
import { THREE } from './core.js'; import { fatia, blocos, NF } from './fatia.js'; import { encurta } from './paleta.js'; import { tapada, tapando, atras } from './tapado.js';
const C = new THREE.Vector3(), PM = new THREE.Matrix4(), FR = new THREE.Frustum();
// quem quer escolher suas cópias a cada quadro entra aqui: f(câmera, planos da vista, sombra do sol)
export const QUADRO = [];
export const naVista = (p, x, y, z, r) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * x + n.y * y + n.z * z + p[i].constant < -r) return false; } return true; };
// põe na malha repetida só as cópias da lista (cada uma com .e = 16 números da matriz); não toca na placa se a lista é a mesma do quadro anterior
export function poe(m, l) { const n = l.length, u = m.ult ||= []; m.count = n; m.visible = n > 0; let igual = u.length === n; for (let i = 0; i < n && igual; i++) igual = u[i] === l[i]; if (igual) return; const A = m.instanceMatrix.array; u.length = n; for (let i = 0; i < n; i++) A.set((u[i] = l[i]).e, i * 16); m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; }
// planos da vista e das cascatas deste quadro, para quem escolhe cópias antes do desenho
export function escolhe(scene, cam, sol) { sol.updateMatrixWorld(); sol.shadow.updateMatrices(sol, cam); sol.shadow.fresca = true; const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; for (const f of QUADRO) f(cam, p, sol.shadow); }
const dentro = (p, c) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * (n.x > 0 ? c.x1 : c.x0) + n.y * (n.y > 0 ? c.y1 : c.y0) + n.z * (n.z > 0 ? c.z1 : c.z0) + p[i].constant < 0) return false; } return true; };
// Malha de muitas cópias guardadas em grupos seguidos: a cada passe só saem os grupos que aparecem, sem mandar nada de novo para a placa. nomes: os atributos por cópia, todos em float.
// grupos: [{ i, n, x0, x1, y0, y1, z0, z1 }], com o primeiro sempre o mais perto, que é desenhado de qualquer jeito
export function porGrupos(o, nomes) {
  const g = o.geometry, F = []; o.grupos = [];
  o.onBeforeRender = (r, s, cam) => { const G = o.grupos; if (!G.length) return; const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; F.length = 0; let u = null;
    G.forEach((c, k) => { if (k && (!dentro(p, c) || tapada(cam, c.x0, c.y0, c.z0, c.x1, c.y1, c.z1))) return; if (u && u[0] + u[1] === c.i) u[1] += c.n; else F.push(u = [c.i, c.n]); }); g.instanceCount = F[0][1]; };
  o.onAfterRender = (r, s, cam, _, m) => { if (F.length < 2) return; const gl = r.getContext(), A = r.properties.get(m).currentProgram.getAttributes(), L = nomes.filter(n => A[n]).map(n => { const a = g.attributes[n], l = A[n].location; return [l, a.itemSize, a.placa ||= gl.getVertexAttrib(l, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)]; }), n = g.index.count, T = g.index.array.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    const aponta = i => { for (const [l, k, b] of L) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, i * k * 4); } }; for (let q = 1; q < F.length; q++) { aponta(F[q][0]); gl.drawElementsInstanced(gl.TRIANGLES, n, T, 0, F[q][1]); r.info.update(n, gl.TRIANGLES, F[q][1]); } aponta(0); }; // o three conta com o começo em zero
}
let MD; const GUARDA = new URLSearchParams(location.search).has('test'); function solta() { if (!GUARDA) this.array = null; } // no teste o robô precisa ler as paredes
const LONGE = 420, INTEIRO = 150; // LONGE: de onde as quadras com porte só mostram as faixas 0 e 1, e o bloco sai inteiro; INTEIRO: o mesmo para o chão, que não tem faixas
const ligada = m => m.visible;
// A escolha do que aparece passa por dezenas de milhares de caixas por quadro, e no celular ler objeto por objeto custava mais que a conta. Por isso cada lote tem os números das suas quadras
// e dos seus blocos em fila: caixas (cp, cb), esferas (ep, eb), trechos de índices (pi, pf, bi, bf, bj, bn), onde começa cada bloco (de) e a malha que liga e desliga o bloco, se for uma só (um)
function fila(o) {
  const b = o.b, q = b ? b.flatMap(x => x.l) : o.q, B = b || q, n = q.length, m = B.length, cx = l => { const A = new Float32Array(l.length * 6); l.forEach((c, i) => A.set([c.x0 - .01, c.y0 - .01, c.z0 - .01, c.x1 + .01, c.y1 + .01, c.z1 + .01], i * 6)); return A; }, es = l => { const A = new Float32Array(l.length * 5); l.forEach((c, i) => A.set([c.x, c.y, c.z, c.r, c.y1], i * 5)); return A; }, num = (l, f) => Uint32Array.from(l, f);
  const de = new Uint32Array(m + 1), pf = new Uint32Array(n * NF); let k = 0; B.forEach((x, i) => { de[i] = k; k += b ? x.l.length : 1; }); de[m] = k; q.forEach((c, i) => pf.set(c.fim, i * NF)); if (ORD.length < n + m) { ORD = new Float64Array((n + m) * 2); DI = new Float32Array(ORD.length); QU = new Int32Array(ORD.length); KA = new Uint8Array(ORD.length); }
  return { q, b, de, pf, vp: new Float64Array(n), vb: new Float64Array(m), cp: cx(q), cb: cx(B), ep: es(q), eb: es(B), pi: num(q, c => c.i), bi: num(B, x => x.i), bf: num(B, x => x.fim[0]), bj: num(B, x => x.j || 0), bn: num(B, x => b && x.nj || 0), um: B.map(x => b ? x.ms.length === 1 ? x.ms[0] : null : x.m) };
}
// os escolhidos do lote da vez: ORD diz a ordem (do mais perto para o mais longe; ao fundo, a dos índices, para pedaços seguidos virarem um só) e carrega no resto da divisão por PASSO a posição em QU, KA e DI
const PASSO = 2 ** 20; let ORD = new Float64Array(4096), DI = new Float32Array(4096), QU = new Int32Array(4096), KA = new Uint8Array(4096), VQ = -1, VC = null; const VP = new Float64Array(24), SP = new Float64Array(24);
const junta = (n, u, k, d, i, porte) => { QU[n] = u; KA[n] = k; DI[n] = d; ORD[n] = (d > (porte ? 900 : LONGE) ? 2 ** 27 + i : Math.floor(d * 256)) * PASSO + n; return n + 1; };
const abre = (P, p) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; P[i * 4] = n.x; P[i * 4 + 1] = n.y; P[i * 4 + 2] = n.z; P[i * 4 + 3] = p[i].constant; } };
const fora = (P, A, o) => { for (let k = 0; k < 24; k += 4) { const x = P[k], y = P[k + 1], z = P[k + 2]; if (x * A[x > 0 ? o + 3 : o] + y * A[y > 0 ? o + 4 : o + 1] + z * A[z > 0 ? o + 5 : o + 2] + P[k + 3] < 0) return true; } return false; };
const ate = (A, o, X, Y, Z) => { const x = Math.max(0, A[o] - X, X - A[o + 3]), y = Math.max(0, A[o + 1] - Y, Y - A[o + 4]), z = Math.max(0, A[o + 2] - Z, Z - A[o + 5]); return Math.sqrt(x * x + y * y + z * z); };
export class Lote extends THREE.Mesh {
  constructor(L, mat) { // L = malhas soltas, com os mesmos atributos
    const G = new THREE.BufferGeometry(), a0 = L[0].geometry.attributes, nv = L.reduce((t, m) => t + m.geometry.attributes.position.count, 0), ni = L.reduce((t, m) => t + m.geometry.index.count, 0);
    for (const k in a0) { if (mat.userData.sem?.includes(k)) continue; const s = a0[k], A = new s.array.constructor(nv * s.itemSize); let o = 0; for (const m of L) { A.set(m.geometry.attributes[k].array, o); o += m.geometry.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(A, s.itemSize, s.normalized)); }
    const P = G.attributes.position.array, ix = new Uint32Array(ni), de = new Uint16Array(ni / 3), porte = !!L[0].porte, raro = mat.userData.liso?.raro, tp = raro && G.attributes.aP; let b = 0, o = 0;
    L.forEach((m, im) => { const g = m.geometry, I = g.index.array, n = g.attributes.position.count, e = m.matrixWorld.elements; if (e[12] || e[13] || e[14]) for (let i = b * 3; i < (b + n) * 3; i += 3) { P[i] += e[12]; P[i + 1] += e[13]; P[i + 2] += e[14]; } for (let i = 0; i < I.length; i++) ix[o + i] = I[i] + b; de.fill(im, o / 3, (o + I.length) / 3); o += I.length; b += n; });
    const { I, q } = fatia(P, ix, t => de[t], tp && (v => raro(Math.floor(tp.getX(v) + .5))), porte); for (const c of q) c.m = L[c.im]; const [J, B] = mat.transparent ? [I, null] : blocos(I, q, porte, !porte || L.some(m => !m.visible)); G.setIndex(new THREE.BufferAttribute(J, 1)); super(G, mat); if (tp) { const a = encurta(tp.array); if (a) G.setAttribute('aP', new THREE.BufferAttribute(a, 1)); } this.arma(q, L[0], porte); this.b = B; // transparente fica na ordem em que veio
    for (const x of [...Object.values(G.attributes), G.index]) x.onUpload(solta); // lote pronto não muda mais: depois que a placa recebe, a cópia do processador sai da memória
    for (const m of L) { const g = m.geometry; for (const k in g.attributes) g.deleteAttribute(k); g.index = null; } // as malhas soltas ficam só como interruptor: quem liga e desliga .visible continua mandando
  }
  arma(q, m0, porte) {
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); this.isLote = true; this.frustumCulled = false; this.matrixAutoUpdate = false; this.castShadow = m0.castShadow; this.receiveShadow = m0.receiveShadow; this.renderOrder = m0.renderOrder; this.porte = porte; this.q = q; this.b = this.T = null; this.perto = 0; this.ini = new Int32Array(q.length * 2); this.num = new Int32Array(q.length * 2); this.nf = 0; // cada pedaço dá no máximo dois desenhos
  }
  // lote que recebe quadras prontas de fatia() e pode trocá-las com o jogo aberto (quadras.js). Devolve o lote do material completo e o do curto
  static vazio(G, mat) { const m = { castShadow: true, receiveShadow: true, renderOrder: 0 }, l = Object.setPrototypeOf(new THREE.Mesh(G, mat), Lote.prototype); l.arma([], m, true); return [l, new Irmao(l, mat.userData.liso.mat)]; }
  celulas(q, b) { this.q = q; this.b = b; this.T = null; if (q.length * 2 > this.ini.length) { this.ini = new Int32Array(q.length * 3); this.num = new Int32Array(q.length * 3); } }
  // os triângulos de tipo comum passam para o programa curto do material; as duas malhas usam os mesmos vértices e índices
  divide() {
    const L = this.material.userData.liso, a = L ? this.q.filter(c => !c.ra) : []; if (!a.length) return null; const l = new Irmao(this, L.mat); l.q = a; this.q = this.q.filter(c => c.ra); if (this.b) { l.b = this.b.filter(b => !b.ra); this.b = this.b.filter(b => b.ra); } return l;
  }
  onBeforeRender(r, s, cam) { // a mesma câmera pode vir de vários desenhos: a conta é barata e fica sempre certa
    if (r.info.render.frame !== VQ || cam !== VC) { VQ = r.info.render.frame; VC = cam; abre(VP, FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes); }
    const T = this.T ||= fila(this), { cb, cp, de, um, pf } = T, porte = this.porte, V = tapando(cam), e = cam.position, X = e.x, Y = e.y, Z = e.z, some = this.material.userData.some || 1e9, solto = this.material.transparent; let n = 0; // some: a quantos metros a coisa fica mais fina que um ponto da tela
    for (let b = 0, nb = de.length - 1; b < nb; b++) {
      if (fora(VP, cb, b * 6)) continue; const d = ate(cb, b * 6, X, Y, Z); if (d > some) continue; const m = um[b], B = m ? null : T.b[b].ms; if ((m ? !m.visible : !B.some(ligada)) || V && atras(cam, cb, b, T.vb)) continue;
      if (T.b && d > (porte ? LONGE : INTEIRO) && (m || B.every(ligada))) { // bloco ao longe sai de uma vez, a não ser que mais de um terço dele esteja tapado ou fora da vista: aí vale mandar só as quadras que aparecem
        const k = porte ? d > 900 ? 0 : 1 : 4, n0 = n; if (V && de[b + 1] - de[b] > 1) { let t = 0, a = 0; for (let c = de[b]; c < de[b + 1]; c++) { const q = pf[c * NF + k]; t += q; if (!q || fora(VP, cp, c * 6) || atras(cam, cp, c, T.vp)) continue; a += q; n = junta(n, c, k, ate(cp, c * 6, X, Y, Z), T.pi[c], porte); } if (a < t * .66) continue; n = n0; }
        n = junta(n, ~b, k, d, T.bi[b], porte); continue;
      }
      const so = de[b + 1] - de[b] === 1; for (let c = de[b]; c < de[b + 1]; c++) { let l = d; if (!so) { if (fora(VP, cp, c * 6)) continue; l = ate(cp, c * 6, X, Y, Z); if (l > some || V && atras(cam, cp, c, T.vp)) continue; } if (!m && !T.q[c].m.visible) continue; n = junta(n, c, porte ? l > 900 ? 0 : l > LONGE ? 1 : l > 210 ? 2 : l > 95 ? 3 : 4 : 4, l, T.pi[c], porte); }
    }
    if (!solto && n > 1) ORD.subarray(0, n).sort(); this.monta(n); this.perto = n ? DI[ORD[0] % PASSO] : 1e9; // vale para a ordem dos lotes no próximo quadro
  }
  onBeforeShadow(r, o, cam, sc) {
    const S = this.sombra, i = S._cameras.indexOf(sc), min = S._frustums[i].min, L = sc.right - sc.left, k = this.porte ? L > 500 ? 0 : L > 120 ? 1 : 2 : 4, T = this.T ||= fila(this), { cb, cp, de, um, ep, eb } = T; let n = 0; abre(SP, S._frustums[i].planes);
    for (let b = 0, nb = de.length - 1; b < nb; b++) {
      if (fora(SP, cb, b * 6)) continue; const m = um[b], g = b * 5, so = de[b + 1] - de[b] === 1; if (so && eb[g + 3] < min || (m ? !m.visible : !T.b[b].ms.some(ligada)) || !S.alcanca(i, eb[g], eb[g + 1], eb[g + 2], eb[g + 3], eb[g + 4])) continue;
      for (let c = de[b]; c < de[b + 1]; c++) { const h = c * 5; if (!so && (ep[h + 3] < min || fora(SP, cp, c * 6)) || !m && !T.q[c].m.visible || !so && !S.alcanca(i, ep[h], ep[h + 1], ep[h + 2], ep[h + 3], ep[h + 4])) continue; ORD[n] = n; QU[n] = c; KA[n++] = k; }
    }
    this.monta(n);
  }
  // os n escolhidos, na ordem de ORD, viram trechos de índices; vizinhos seguidos saem num só
  monta(m) {
    const { ini, num, T } = this, { pi, pf, bi, bf, bj, bn } = T; let n = 0, f = -1;
    for (let x = 0; x < m; x++) { const e = ORD[x] % PASSO, u = QU[e], k = KA[e], b = ~u, i = u < 0 ? bi[b] : pi[u], q = u < 0 ? bf[b] : pf[u * NF + k]; if (q) { if (i === f) num[n - 1] += q; else { ini[n] = i; num[n++] = q; } f = i + q; } if (u < 0 && k && bn[b]) { const j = bj[b], t = bn[b]; if (j === f) num[n - 1] += t; else { ini[n] = j; num[n++] = t; } f = j + t; } }
    this.nf = n; const g = this.geometry; g.drawRange.start = n ? ini[0] : 0; g.drawRange.count = n ? num[0] : 0; for (let i = 0; i < n; i++) ini[i] *= 4;
  }
  resto(r) { // o three acabou de desenhar a primeira quadra; o programa e os buffers continuam ligados
    const n = this.nf - 1; if (n < 1) return; const gl = r.getContext(); if (MD === undefined) MD = r.extensions.has('WEBGL_multi_draw') ? r.extensions.get('WEBGL_multi_draw') : null; const x = this.umaUma ? null : MD; let t = 0; for (let i = 1; i <= n; i++) t += this.num[i];
    if (x) { x.multiDrawElementsWEBGL(gl.TRIANGLES, this.num, 1, gl.UNSIGNED_INT, this.ini, 1, n); r.info.update(t, gl.TRIANGLES, 1); } else for (let i = 1; i <= n; i++) { gl.drawElements(gl.TRIANGLES, this.num[i], gl.UNSIGNED_INT, this.ini[i]); r.info.update(this.num[i], gl.TRIANGLES, 1); }
  }
  onAfterRender(r) { this.resto(r); }
  onAfterShadow(r) { this.resto(r); }
}
class Irmao extends THREE.Mesh {
  constructor(o, mat) {
    const G = new THREE.BufferGeometry(), g = o.geometry; for (const k in g.attributes) G.setAttribute(k, g.attributes[k]); G.setIndex(g.index); G.boundingSphere = g.boundingSphere; G.userData = g.userData; super(G, mat);
    for (const k of ['isLote', 'frustumCulled', 'matrixAutoUpdate', 'castShadow', 'receiveShadow', 'renderOrder', 'porte']) this[k] = o[k]; this.T = null; this.ini = new Int32Array(o.ini.length); this.num = new Int32Array(o.num.length); this.nf = this.perto = 0;
  }
}
for (const k of ['celulas', 'onBeforeRender', 'onBeforeShadow', 'monta', 'resto', 'onAfterRender', 'onAfterShadow']) Irmao.prototype[k] = Lote.prototype[k];
// Ordem do que não é transparente. Primeiro o que a placa sabe descartar sozinha quando está tapado (sem discard no programa), depois o que tem recorte: fachada
// detalhada, gente, mobiliário e, no fim, folha e capim. Entre os lotes de um material, o mais perto vai antes e tapa os outros.
const VEZ = [[/^kbldL/, 1], [/^k(p_|aterro|fachada|pqpeca|pqesc|lombada)/, 2], [/^kbld/, 3], [/^k(arv|imp|capim|folha|caidas|tapete|pcfol|pqtufo)/, 6]], vez = m => m.vez ??= (VEZ.find(([r]) => r.test(m.customProgramCacheKey())) || [0, /^kfusca/.test(m.customProgramCacheKey()) ? 0 : 5])[1];
export const ordem = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || vez(a.material) - vez(b.material) || a.material.id - b.material.id || (a.object.isLote && b.object.isLote ? a.object.perto - b.object.perto : a.z - b.z) || a.id - b.id;
// pelo alvo COPY_WRITE nada do que o three deixou ligado muda
export const aloja = (gl, n, tipo, k, bytes, norma, indice) => { const b = gl.createBuffer(); if (indice) { const antes = gl.getParameter(gl.VERTEX_ARRAY_BINDING), v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bindVertexArray(antes); gl.deleteVertexArray(v); } /* o primeiro alvo diz que ele é de índices */ gl.bindBuffer(gl.COPY_WRITE_BUFFER, b); gl.bufferData(gl.COPY_WRITE_BUFFER, n * k * bytes, gl.STATIC_DRAW); return new THREE.GLBufferAttribute(b, tipo, k, bytes, n, norma); };
// Lote pronto vai já para a placa, um por vez, e a cópia do processador sai antes de o próximo ser montado: esperando o primeiro desenho, todos ficavam na memória juntos, no pico da abertura
const GLT = { Float32Array: 5126, Uint32Array: 5125, Uint16Array: 5123, Int16Array: 5122, Uint8Array: 5121, Int8Array: 5120 };
function manda(G, gl) {
  if (GUARDA) return; for (const [k, a] of [...Object.entries(G.attributes), [null, G.index]]) {
    const n = a.array.BYTES_PER_ELEMENT, t = GLT[a.array.constructor.name]; if (!t || n < 4 && (!a.normalized || a.itemSize * n % 4)) continue; // este o WebGPU converte a partir da cópia do processador, então segue o caminho do three
    const b = aloja(gl, a.count, t, a.itemSize, n, a.normalized, !k); gl.bindBuffer(gl.COPY_WRITE_BUFFER, b.buffer); gl.bufferSubData(gl.COPY_WRITE_BUFFER, 0, a.array); k ? G.setAttribute(k, b) : G.setIndex(b);
  }
}
// troca as malhas paradas da cena por lotes; roda uma vez, antes do primeiro quadro
export function lotear(scene, R, sombra) {
  const por = new Map(); scene.updateMatrixWorld(); R.setOpaqueSort(ordem); sombra.arma(R);
  for (const o of scene.children) { const g = o.geometry; if (!o.isMesh || o.isLote || o.isInstancedMesh || o.isSkinnedMesh || o.matrixAutoUpdate && !o.porte || o.children.length || Array.isArray(o.material) || !g.index || g.isInstancedBufferGeometry || Object.hasOwn(o, 'onBeforeRender')) continue;
    const e = o.matrixWorld.elements; if (Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[6]) > 1e-6) continue;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, !!o.porte, ...Object.entries(g.attributes).map(([n, a]) => n + a.itemSize + a.array.constructor.name + a.normalized)].join(); (por.get(k) || por.set(k, []).get(k)).push(o); }
  const out = []; for (const L of por.values()) { const n = L.reduce((t, m) => t + m.geometry.index.count, 0); if (L.length < 2 && n < 9000) continue; const l = new Lote(L, L[0].material); manda(l.geometry, R.getContext()); l.sombra = sombra; for (const m of L) scene.remove(m); scene.add(l); out.push(l); const b = l.divide(); if (b) { b.sombra = sombra; scene.add(b); out.push(b); } }
  // malha repetida sem nenhuma cópia, ou lote sem quadra à vista, não chega à placa
  const d = R.renderBufferDirect; R.renderBufferDirect = (c, s, g, m, o, gr) => { if (o.isInstancedMesh ? !o.count : o.isLote ? !o.nf : g.isInstancedBufferGeometry && !g.instanceCount) return; d(c, s, g, m, o, gr); };
  return out;
}
