// Lotes: tudo o que é parado e usa o mesmo material vira uma malha só. Ela é cortada em quadras pequenas e, a cada passe, só as quadras que aparecem
// saem num desenho múltiplo, da mais perto para a mais longe. Miudeza vai por último em cada quadra e fica de fora quando não chegaria a um pixel.
import { THREE } from './core.js'; import { fatia, blocos } from './fatia.js'; import { tapada, tapando } from './tapado.js';
const C = new THREE.Vector3(), PM = new THREE.Matrix4(), FR = new THREE.Frustum();
// quem quer escolher suas cópias a cada quadro entra aqui: f(câmera, planos da vista, sombra do sol)
export const QUADRO = [];
export const naVista = (p, x, y, z, r) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * x + n.y * y + n.z * z + p[i].constant < -r) return false; } return true; };
// põe na malha repetida só as cópias da lista (cada uma com .e = 16 números da matriz); não toca na placa se a lista é a mesma do quadro anterior
export function poe(m, l) { const n = l.length, u = m.ult ||= []; m.count = n; m.visible = n > 0; let igual = u.length === n; for (let i = 0; i < n && igual; i++) igual = u[i] === l[i]; if (igual) return; const A = m.instanceMatrix.array; u.length = n; for (let i = 0; i < n; i++) A.set((u[i] = l[i]).e, i * 16); m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; }
// planos da vista e das cascatas deste quadro, para quem escolhe cópias antes do desenho
export function escolhe(scene, cam, sol) { sol.updateMatrixWorld(); sol.shadow.updateMatrices(sol, cam); const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; for (const f of QUADRO) f(cam, p, sol.shadow); }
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
// as caixas de uma lista em fila (x0 y0 z0 x1 y1 z1) e os planos da vista soltos: são milhares de contas por quadro, e ler objeto por objeto custava mais que a conta
const CX = new WeakMap(), caixas = l => { let A = CX.get(l); if (!A) { A = new Float32Array(l.length * 6); l.forEach((c, i) => A.set([c.x0 - .01, c.y0 - .01, c.z0 - .01, c.x1 + .01, c.y1 + .01, c.z1 + .01], i * 6)); CX.set(l, A); } return A; }, PL = new Float64Array(24), LADO = new Uint8Array(18);
const planos = p => { for (let i = 0; i < 6; i++) { const n = p[i].normal, k = i * 4; PL[k] = n.x; PL[k + 1] = n.y; PL[k + 2] = n.z; PL[k + 3] = p[i].constant; LADO[i * 3] = n.x > 0 ? 3 : 0; LADO[i * 3 + 1] = n.y > 0 ? 4 : 1; LADO[i * 3 + 2] = n.z > 0 ? 5 : 2; } };
const fora = (A, o) => { for (let i = 0, k = 0, j = 0; i < 6; i++, k += 4, j += 3) if (PL[k] * A[o + LADO[j]] + PL[k + 1] * A[o + LADO[j + 1]] + PL[k + 2] * A[o + LADO[j + 2]] + PL[k + 3] < 0) return true; return false; };
const ate = (A, o, x, y, z) => { const a = Math.max(0, A[o] - x, x - A[o + 3]), b = Math.max(0, A[o + 1] - y, y - A[o + 4]), c = Math.max(0, A[o + 2] - z, z - A[o + 5]); return Math.sqrt(a * a + b * b + c * c); };
const ligada = m => m.visible;
export class Lote extends THREE.Mesh {
  constructor(L, mat) { // L = malhas soltas, com os mesmos atributos
    const G = new THREE.BufferGeometry(), a0 = L[0].geometry.attributes, nv = L.reduce((t, m) => t + m.geometry.attributes.position.count, 0), ni = L.reduce((t, m) => t + m.geometry.index.count, 0);
    for (const k in a0) { const s = a0[k], A = new s.array.constructor(nv * s.itemSize); let o = 0; for (const m of L) { A.set(m.geometry.attributes[k].array, o); o += m.geometry.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(A, s.itemSize, s.normalized)); }
    const P = G.attributes.position.array, ix = new Uint32Array(ni), de = new Uint16Array(ni / 3), porte = !!L[0].porte, raro = mat.userData.liso?.raro, tp = raro && G.attributes.aP; let b = 0, o = 0;
    L.forEach((m, im) => { const g = m.geometry, I = g.index.array, n = g.attributes.position.count, e = m.matrixWorld.elements; if (e[12] || e[13] || e[14]) for (let i = b * 3; i < (b + n) * 3; i += 3) { P[i] += e[12]; P[i + 1] += e[13]; P[i + 2] += e[14]; } for (let i = 0; i < I.length; i++) ix[o + i] = I[i] + b; de.fill(im, o / 3, (o + I.length) / 3); o += I.length; b += n; });
    const { I, q } = fatia(P, ix, t => de[t], tp && (v => raro(Math.floor(tp.getX(v) + .5))), porte); for (const c of q) c.m = L[c.im]; const [J, B] = mat.transparent ? [I, null] : blocos(I, q, porte, !porte || L.some(m => !m.visible)); G.setIndex(new THREE.BufferAttribute(J, 1)); super(G, mat); this.arma(q, L[0], porte); this.b = B; // transparente fica na ordem em que veio
    for (const x of [...Object.values(G.attributes), G.index]) x.onUpload(solta); // lote pronto não muda mais: depois que a placa recebe, a cópia do processador sai da memória
    for (const m of L) { const g = m.geometry; for (const k in g.attributes) g.deleteAttribute(k); g.index = null; } // as malhas soltas ficam só como interruptor: quem liga e desliga .visible continua mandando
  }
  arma(q, m0, porte) {
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); this.isLote = true; this.frustumCulled = false; this.matrixAutoUpdate = false; this.castShadow = m0.castShadow; this.receiveShadow = m0.receiveShadow; this.renderOrder = m0.renderOrder; this.porte = porte; this.q = q; this.b = null; this.v = []; this.perto = 0; this.ini = new Int32Array(q.length * 2); this.num = new Int32Array(q.length * 2); this.nf = 0; // cada pedaço dá no máximo dois desenhos
  }
  // lote que recebe quadras prontas de fatia() e pode trocá-las com o jogo aberto (quadras.js). Devolve o lote do material completo e o do curto
  static vazio(G, mat) { const m = { castShadow: true, receiveShadow: true, renderOrder: 0 }, l = Object.setPrototypeOf(new THREE.Mesh(G, mat), Lote.prototype); l.arma([], m, true); return [l, new Irmao(l, mat.userData.liso.mat)]; }
  celulas(q, b) { this.q = q; this.b = b; if (q.length * 2 > this.ini.length) { this.ini = new Int32Array(q.length * 3); this.num = new Int32Array(q.length * 3); } }
  // os triângulos de tipo comum passam para o programa curto do material; as duas malhas usam os mesmos vértices e índices
  divide() {
    const L = this.material.userData.liso, a = L ? this.q.filter(c => !c.ra) : []; if (!a.length) return null; const l = new Irmao(this, L.mat); l.q = a; this.q = this.q.filter(c => c.ra); if (this.b) { l.b = this.b.filter(b => !b.ra); this.b = this.b.filter(b => b.ra); } return l;
  }
  onBeforeRender(r, s, cam) { // a mesma câmera pode vir de vários desenhos: a conta é barata e fica sempre certa
    const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes, e = cam.position, v = this.v, some = this.material.userData.some || 1e9; v.length = 0; // some: a quantos metros a coisa fica mais fina que um ponto da tela
    const porte = this.porte, T = tapando(cam), ex = e.x, ey = e.y, ez = e.z; planos(p);
    const ve = l => { const A = caixas(l); for (let i = 0, o = 0; i < l.length; i++, o += 6) { if (fora(A, o)) continue; const c = l[i]; if (!c.m.visible) continue; const d = ate(A, o, ex, ey, ez); if (d > some || T && tapada(cam, A[o], A[o + 1], A[o + 2], A[o + 3], A[o + 4], A[o + 5])) continue; c.d = d; c.k = porte ? d > 900 ? 0 : d > LONGE ? 1 : d > 210 ? 2 : d > 95 ? 3 : 4 : 4; v.push(c); } };
    // bloco ao longe sai de uma vez, a não ser que mais de um terço dele esteja tapado ou fora da vista: aí vale mandar só as quadras que aparecem
    const inteiro = (b, k) => { b.k = k; const l = b.l; if (T && l.length > 1) { const n0 = v.length, A = caixas(l); let t = 0, n = 0; for (let i = 0, o = 0; i < l.length; i++, o += 6) { const c = l[i], m = c.fim[k]; t += m; if (!m || fora(A, o) || tapada(cam, A[o], A[o + 1], A[o + 2], A[o + 3], A[o + 4], A[o + 5])) continue; c.d = ate(A, o, ex, ey, ez); c.k = k; v.push(c); n += m; } if (n < t * .66) return; v.length = n0; } v.push(b); };
    if (!this.b) ve(this.q); else { const B = this.b, A = caixas(B); for (let i = 0, o = 0; i < B.length; i++, o += 6) { if (fora(A, o)) continue; const b = B[i]; if (!b.ms.some(ligada)) continue; const d = b.d = ate(A, o, ex, ey, ez); if (d > some || T && tapada(cam, A[o], A[o + 1], A[o + 2], A[o + 3], A[o + 4], A[o + 5])) continue; if (d > (porte ? LONGE : INTEIRO) && b.ms.every(ligada)) inteiro(b, porte ? d > 900 ? 0 : 1 : 4); else ve(b.l); } }
    if (!this.material.transparent) { const F = porte ? 900 : LONGE; v.sort((a, b) => a.d > F ? b.d > F ? a.i - b.i : 1 : b.d > F ? -1 : a.d - b.d); } this.monta(); // ao fundo a ordem é a dos índices: pedaços seguidos viram um só
    this.perto = v.length ? v[0].d : 1e9; // vale para a ordem dos lotes no próximo quadro
  }
  onBeforeShadow(r, o, cam, sc) {
    const S = this.sombra, i = S._cameras.indexOf(sc), p = S._frustums[i].planes, min = S._frustums[i].min, L = sc.right - sc.left, k = this.porte ? L > 500 ? 0 : L > 120 ? 1 : 2 : 4, v = this.v; v.length = 0;
    planos(p); const ve = l => { const A = caixas(l); for (let q = 0, o = 0; q < l.length; q++, o += 6) { if (fora(A, o)) continue; const c = l[q]; if (!c.m.visible || c.r < min || !S.alcanca(i, c.x, c.y, c.z, c.r, c.y1)) continue; c.k = k; v.push(c); } };
    if (!this.b) ve(this.q); else { const B = this.b, A = caixas(B); for (let q = 0, o = 0; q < B.length; q++, o += 6) { if (fora(A, o)) continue; const b = B[q]; if (b.ms.some(ligada) && S.alcanca(i, b.x, b.y, b.z, b.r, b.y1)) ve(b.l); } } this.monta();
  }
  monta() { let n = 0, f = -1; const { ini, num } = this, sai = (i, q) => { if (!q) return; if (i === f) num[n - 1] += q; else { ini[n] = i; num[n++] = q; } f = i + q; }; for (const c of this.v) { sai(c.i, c.fim[c.k]); if (c.nj && c.k) sai(c.j, c.nj); } this.nf = n; const g = this.geometry; g.drawRange.start = n ? ini[0] : 0; g.drawRange.count = n ? num[0] : 0; for (let i = 0; i < n; i++) ini[i] *= 4; }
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
    for (const k of ['isLote', 'frustumCulled', 'matrixAutoUpdate', 'castShadow', 'receiveShadow', 'renderOrder', 'porte']) this[k] = o[k]; this.v = []; this.ini = new Int32Array(o.ini.length); this.num = new Int32Array(o.num.length); this.nf = this.perto = 0;
  }
}
for (const k of ['celulas', 'onBeforeRender', 'onBeforeShadow', 'monta', 'resto', 'onAfterRender', 'onAfterShadow']) Irmao.prototype[k] = Lote.prototype[k];
const dentro = (p, c) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * (n.x > 0 ? c.x1 : c.x0) + n.y * (n.y > 0 ? c.y1 : c.y0) + n.z * (n.z > 0 ? c.z1 : c.z0) + p[i].constant < 0) return false; } return true; };
// Ordem do que não é transparente. Primeiro o que a placa sabe descartar sozinha quando está tapado (sem discard no programa), depois o que tem recorte: fachada
// detalhada, gente, mobiliário e, no fim, folha e capim. Entre os lotes de um material, o mais perto vai antes e tapa os outros.
const VEZ = [[/^kbldL/, 1], [/^k(p_|aterro|fachada|pqpeca|pqesc|lombada)/, 2], [/^kbld/, 3], [/^k(arv|imp|capim|folha|caidas|tapete|pcfol|pqtufo)/, 6]], vez = m => m.vez ??= (VEZ.find(([r]) => r.test(m.customProgramCacheKey())) || [0, /^kfusca/.test(m.customProgramCacheKey()) ? 0 : 5])[1];
export const ordem = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || vez(a.material) - vez(b.material) || a.material.id - b.material.id || (a.object.isLote && b.object.isLote ? a.object.perto - b.object.perto : a.z - b.z) || a.id - b.id;
// troca as malhas paradas da cena por lotes; roda uma vez, antes do primeiro quadro
export function lotear(scene, R, sombra) {
  const por = new Map(); scene.updateMatrixWorld(); R.setOpaqueSort(ordem);
  for (const o of scene.children) { const g = o.geometry; if (!o.isMesh || o.isLote || o.isInstancedMesh || o.isSkinnedMesh || o.matrixAutoUpdate && !o.porte || o.children.length || Array.isArray(o.material) || !g.index || g.isInstancedBufferGeometry || Object.hasOwn(o, 'onBeforeRender')) continue;
    const e = o.matrixWorld.elements; if (Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[6]) > 1e-6) continue;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, !!o.porte, ...Object.entries(g.attributes).map(([n, a]) => n + a.itemSize + a.array.constructor.name + a.normalized)].join(); (por.get(k) || por.set(k, []).get(k)).push(o); }
  const out = []; for (const L of por.values()) { const n = L.reduce((t, m) => t + m.geometry.index.count, 0); if (L.length < 2 && n < 9000) continue; const l = new Lote(L, L[0].material); l.sombra = sombra; for (const m of L) scene.remove(m); scene.add(l); out.push(l); const b = l.divide(); if (b) { b.sombra = sombra; scene.add(b); out.push(b); } }
  // malha repetida sem nenhuma cópia, ou lote sem quadra à vista, não chega à placa
  const d = R.renderBufferDirect; R.renderBufferDirect = (c, s, g, m, o, gr) => { if (o.isInstancedMesh ? !o.count : o.isLote ? !o.nf : g.isInstancedBufferGeometry && !g.instanceCount) return; d(c, s, g, m, o, gr); };
  return out;
}
