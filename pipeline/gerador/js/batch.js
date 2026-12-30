import { THREE } from './core.js'; import { slice, toBlocks, NF } from './slice.js'; import { shorten } from './palette.js'; import { isOccluded, isOccluding, isBehind } from './occlusion.js';
const C = new THREE.Vector3(), PM = new THREE.Matrix4(), FR = new THREE.Frustum();
export const FRUSTUM = [];
export const inFrustum = (p, x, y, z, r) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * x + n.y * y + n.z * z + p[i].constant < -r) return false; } return true; };
export function putInstances(m, l) { const n = l.length, u = m.ult ||= []; m.count = n; m.visible = n > 0; let equal = u.length === n; for (let i = 0; i < n && equal; i++) equal = u[i] === l[i]; if (equal) return; const A = m.instanceMatrix.array; u.length = n; for (let i = 0; i < n; i++) A.set((u[i] = l[i]).e, i * 16); m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; }
export function chooseVisible(scene, cam, sun) { sun.updateMatrixWorld(); sun.shadow.updateMatrices(sun, cam); sun.shadow.isFresh = true; const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; for (const f of FRUSTUM) f(cam, p, sun.shadow); }
const inside = (p, c) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * (n.x > 0 ? c.x1 : c.x0) + n.y * (n.y > 0 ? c.y1 : c.y0) + n.z * (n.z > 0 ? c.z1 : c.z0) + p[i].constant < 0) return false; } return true; };
export function byGroups(o, names) {
  const g = o.geometry, F = []; o.groupList = [];
  o.onBeforeRender = (r, s, cam) => { const G = o.groupList; if (!G.length) return; const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; F.length = 0; let u = null;
    G.forEach((c, k) => { if (k && (!inside(p, c) || isOccluded(cam, c.x0, c.y0, c.z0, c.x1, c.y1, c.z1))) return; if (u && u[0] + u[1] === c.i) u[1] += c.n; else F.push(u = [c.i, c.n]); }); g.instanceCount = F[0][1]; };
  o.onAfterRender = (r, s, cam, _, m) => { if (F.length < 2) return; const gl = r.getContext(), A = r.properties.get(m).currentProgram.getAttributes(), L = names.filter(n => A[n]).map(n => { const a = g.attributes[n], l = A[n].location; return [l, a.itemSize, a.placa ||= gl.getVertexAttrib(l, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)]; }), n = g.index.count, T = g.index.array.BYTES_PER_ELEMENT === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
    const aim = i => { for (const [l, k, b] of L) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 0, i * k * 4); } }; for (let q = 1; q < F.length; q++) { aim(F[q][0]); gl.drawElementsInstanced(gl.TRIANGLES, n, T, 0, F[q][1]); r.info.update(n, gl.TRIANGLES, F[q][1]); } aim(0); }; // three.js expects the start to be zero
}
let MD; const GUARDA = new URLSearchParams(location.search).has('test'); function release() { if (!GUARDA) this.array = null; }
const FAR = 420, WHOLE = 150;
const enabled = m => m.visible;
function queue(o) {
  const b = o.b, q = b ? b.flatMap(x => x.l) : o.q, B = b || q, n = q.length, m = B.length, cx = l => { const A = new Float32Array(l.length * 6); l.forEach((c, i) => A.set([c.x0 - .01, c.y0 - .01, c.z0 - .01, c.x1 + .01, c.y1 + .01, c.z1 + .01], i * 6)); return A; }, es = l => { const A = new Float32Array(l.length * 5); l.forEach((c, i) => A.set([c.x, c.y, c.z, c.r, c.y1], i * 5)); return A; }, num = (l, f) => Uint32Array.from(l, f);
  const de = new Uint32Array(m + 1), pf = new Uint32Array(n * NF); let k = 0; B.forEach((x, i) => { de[i] = k; k += b ? x.l.length : 1; }); de[m] = k; q.forEach((c, i) => pf.set(c.fim, i * NF)); if (ORDER.length < n + m) { ORDER = new Float64Array((n + m) * 2); DI = new Float32Array(ORDER.length); QU = new Int32Array(ORDER.length); KA = new Uint8Array(ORDER.length); }
  return { q, b, de, pf, vp: new Float64Array(n), vb: new Float64Array(m), cp: cx(q), cb: cx(B), ep: es(q), eb: es(B), pi: num(q, c => c.i), bi: num(B, x => x.i), bf: num(B, x => x.fim[0]), bj: num(B, x => x.j || 0), bn: num(B, x => b && x.nj || 0), um: B.map(x => b ? x.ms.length === 1 ? x.ms[0] : null : x.m) };
}
const STEP = 2 ** 20; let ORDER = new Float64Array(4096), DI = new Float32Array(4096), QU = new Int32Array(4096), KA = new Uint8Array(4096), VQ = -1, VC = null; const VP = new Float64Array(24), SP = new Float64Array(24);
const join = (n, u, k, d, i, sizeClass) => { QU[n] = u; KA[n] = k; DI[n] = d; ORDER[n] = (d > (sizeClass ? 900 : FAR) ? 2 ** 27 + i : Math.floor(d * 256)) * STEP + n; return n + 1; };
const open = (P, p) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; P[i * 4] = n.x; P[i * 4 + 1] = n.y; P[i * 4 + 2] = n.z; P[i * 4 + 3] = p[i].constant; } };
const outside = (P, A, o) => { for (let k = 0; k < 24; k += 4) { const x = P[k], y = P[k + 1], z = P[k + 2]; if (x * A[x > 0 ? o + 3 : o] + y * A[y > 0 ? o + 4 : o + 1] + z * A[z > 0 ? o + 5 : o + 2] + P[k + 3] < 0) return true; } return false; };
const until = (A, o, X, Y, Z) => { const x = Math.max(0, A[o] - X, X - A[o + 3]), y = Math.max(0, A[o + 1] - Y, Y - A[o + 4]), z = Math.max(0, A[o + 2] - Z, Z - A[o + 5]); return Math.sqrt(x * x + y * y + z * z); };
export class Batch extends THREE.Mesh {
  constructor(L, mat) {
    const G = new THREE.BufferGeometry(), a0 = L[0].geometry.attributes, nv = L.reduce((t, m) => t + m.geometry.attributes.position.count, 0), ni = L.reduce((t, m) => t + m.geometry.index.count, 0);
    for (const k in a0) { if (mat.userData.sem?.includes(k)) continue; const s = a0[k], A = new s.array.constructor(nv * s.itemSize); let o = 0; for (const m of L) { A.set(m.geometry.attributes[k].array, o); o += m.geometry.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(A, s.itemSize, s.normalized)); }
    const P = G.attributes.position.array, ix = new Uint32Array(ni), de = new Uint16Array(ni / 3), sizeClass = !!L[0].porte, raro = mat.userData.liso?.rareTest, tp = raro && G.attributes.aP; let b = 0, o = 0;
    L.forEach((m, im) => { const g = m.geometry, I = g.index.array, n = g.attributes.position.count, e = m.matrixWorld.elements; if (e[12] || e[13] || e[14]) for (let i = b * 3; i < (b + n) * 3; i += 3) { P[i] += e[12]; P[i + 1] += e[13]; P[i + 2] += e[14]; } for (let i = 0; i < I.length; i++) ix[o + i] = I[i] + b; de.fill(im, o / 3, (o + I.length) / 3); o += I.length; b += n; });
    const { I, q } = slice(P, ix, t => de[t], tp && (v => raro(Math.floor(tp.getX(v) + .5))), sizeClass); for (const c of q) c.m = L[c.im]; const [J, B] = mat.transparent ? [I, null] : toBlocks(I, q, sizeClass, !sizeClass || L.some(m => !m.visible)); G.setIndex(new THREE.BufferAttribute(J, 1)); super(G, mat); if (tp) { const a = shorten(tp.array); if (a) G.setAttribute('aP', new THREE.BufferAttribute(a, 1)); } this.arma(q, L[0], sizeClass); this.b = B;
    for (const x of [...Object.values(G.attributes), G.index]) x.onUpload(release);
    for (const m of L) { const g = m.geometry; for (const k in g.attributes) g.deleteAttribute(k); g.index = null; }
  }
  arma(q, m0, sizeClass) {
    this.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); this.isLote = true; this.frustumCulled = false; this.matrixAutoUpdate = false; this.castShadow = m0.castShadow; this.receiveShadow = m0.receiveShadow; this.renderOrder = m0.renderOrder; this.porte = sizeClass; this.q = q; this.b = this.T = null; this.perto = 0; this.ini = new Int32Array(q.length * 2); this.num = new Int32Array(q.length * 2); this.nf = 0;
  }
  static vazio(G, mat) { const m = { castShadow: true, receiveShadow: true, renderOrder: 0 }, l = Object.setPrototypeOf(new THREE.Mesh(G, mat), Batch.prototype); l.arma([], m, true); return [l, new Brother(l, mat.userData.liso.mat)]; }
  celulas(q, b) { this.q = q; this.b = b; this.T = null; if (q.length * 2 > this.ini.length) { this.ini = new Int32Array(q.length * 3); this.num = new Int32Array(q.length * 3); } }
  divide() {
    const L = this.material.userData.liso, a = L ? this.q.filter(c => !c.ra) : []; if (!a.length) return null; const l = new Brother(this, L.mat); l.q = a; this.q = this.q.filter(c => c.ra); if (this.b) { l.b = this.b.filter(b => !b.ra); this.b = this.b.filter(b => b.ra); } return l;
  }
  onBeforeRender(r, s, cam) {
    if (r.info.render.frame !== VQ || cam !== VC) { VQ = r.info.render.frame; VC = cam; open(VP, FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes); }
    const T = this.T ||= queue(this), { cb, cp, de, um, pf } = T, sizeClass = this.porte, V = isOccluding(cam), e = cam.position, X = e.x, Y = e.y, Z = e.z, some = this.material.userData.some || 1e9, loose = this.material.transparent; let n = 0;
    for (let b = 0, nb = de.length - 1; b < nb; b++) {
      if (outside(VP, cb, b * 6)) continue; const d = until(cb, b * 6, X, Y, Z); if (d > some) continue; const m = um[b], B = m ? null : T.b[b].ms; if ((m ? !m.visible : !B.some(enabled)) || V && isBehind(cam, cb, b, T.vb)) continue;
      if (T.b && d > (sizeClass ? FAR : WHOLE) && (m || B.every(enabled))) {
        const k = sizeClass ? d > 900 ? 0 : 1 : 4, n0 = n; if (V && de[b + 1] - de[b] > 1) { let t = 0, a = 0; for (let c = de[b]; c < de[b + 1]; c++) { const q = pf[c * NF + k]; t += q; if (!q || outside(VP, cp, c * 6) || isBehind(cam, cp, c, T.vp)) continue; a += q; n = join(n, c, k, until(cp, c * 6, X, Y, Z), T.pi[c], sizeClass); } if (a < t * .66) continue; n = n0; }
        n = join(n, ~b, k, d, T.bi[b], sizeClass); continue;
      }
      const so = de[b + 1] - de[b] === 1; for (let c = de[b]; c < de[b + 1]; c++) { let l = d; if (!so) { if (outside(VP, cp, c * 6)) continue; l = until(cp, c * 6, X, Y, Z); if (l > some || V && isBehind(cam, cp, c, T.vp)) continue; } if (!m && !T.q[c].m.visible) continue; n = join(n, c, sizeClass ? l > 900 ? 0 : l > FAR ? 1 : l > 210 ? 2 : l > 95 ? 3 : 4 : 4, l, T.pi[c], sizeClass); }
    }
    if (!loose && n > 1) ORDER.subarray(0, n).sort(); this.monta(n); this.perto = n ? DI[ORDER[0] % STEP] : 1e9;
  }
  onBeforeShadow(r, o, cam, sc) {
    const S = this.sombra, i = S._cameras.indexOf(sc), min = S._frustums[i].min, L = sc.right - sc.left, k = this.porte ? L > 500 ? 0 : L > 120 ? 1 : 2 : 4, T = this.T ||= queue(this), { cb, cp, de, um, ep, eb } = T; let n = 0; open(SP, S._frustums[i].planes);
    for (let b = 0, nb = de.length - 1; b < nb; b++) {
      if (outside(SP, cb, b * 6)) continue; const m = um[b], g = b * 5, so = de[b + 1] - de[b] === 1; if (so && eb[g + 3] < min || (m ? !m.visible : !T.b[b].ms.some(enabled)) || !S.canReach(i, eb[g], eb[g + 1], eb[g + 2], eb[g + 3], eb[g + 4])) continue;
      for (let c = de[b]; c < de[b + 1]; c++) { const h = c * 5; if (!so && (ep[h + 3] < min || outside(SP, cp, c * 6)) || !m && !T.q[c].m.visible || !so && !S.canReach(i, ep[h], ep[h + 1], ep[h + 2], ep[h + 3], ep[h + 4])) continue; ORDER[n] = n; QU[n] = c; KA[n++] = k; }
    }
    this.monta(n);
  }
  monta(m) {
    const { ini, num, T } = this, { pi, pf, bi, bf, bj, bn } = T; let n = 0, f = -1;
    for (let x = 0; x < m; x++) { const e = ORDER[x] % STEP, u = QU[e], k = KA[e], b = ~u, i = u < 0 ? bi[b] : pi[u], q = u < 0 ? bf[b] : pf[u * NF + k]; if (q) { if (i === f) num[n - 1] += q; else { ini[n] = i; num[n++] = q; } f = i + q; } if (u < 0 && k && bn[b]) { const j = bj[b], t = bn[b]; if (j === f) num[n - 1] += t; else { ini[n] = j; num[n++] = t; } f = j + t; } }
    this.nf = n; const g = this.geometry; g.drawRange.start = n ? ini[0] : 0; g.drawRange.count = n ? num[0] : 0; for (let i = 0; i < n; i++) ini[i] *= 4;
  }
  resto(r) { // three.js has just drawn the first block; the program and the buffers are still bound
    const n = this.nf - 1; if (n < 1) return; const gl = r.getContext(); if (MD === undefined) MD = r.extensions.has('WEBGL_multi_draw') ? r.extensions.get('WEBGL_multi_draw') : null; const x = this.oneByOne ? null : MD; let t = 0; for (let i = 1; i <= n; i++) t += this.num[i];
    if (x) { x.multiDrawElementsWEBGL(gl.TRIANGLES, this.num, 1, gl.UNSIGNED_INT, this.ini, 1, n); r.info.update(t, gl.TRIANGLES, 1); } else for (let i = 1; i <= n; i++) { gl.drawElements(gl.TRIANGLES, this.num[i], gl.UNSIGNED_INT, this.ini[i]); r.info.update(this.num[i], gl.TRIANGLES, 1); }
  }
  onAfterRender(r) { this.resto(r); }
  onAfterShadow(r) { this.resto(r); }
}
class Brother extends THREE.Mesh {
  constructor(o, mat) {
    const G = new THREE.BufferGeometry(), g = o.geometry; for (const k in g.attributes) G.setAttribute(k, g.attributes[k]); G.setIndex(g.index); G.boundingSphere = g.boundingSphere; G.userData = g.userData; super(G, mat);
    for (const k of ['isLote', 'frustumCulled', 'matrixAutoUpdate', 'castShadow', 'receiveShadow', 'renderOrder', 'porte']) this[k] = o[k]; this.T = null; this.ini = new Int32Array(o.ini.length); this.num = new Int32Array(o.num.length); this.nf = this.perto = 0;
  }
}
for (const k of ['celulas', 'onBeforeRender', 'onBeforeShadow', 'monta', 'resto', 'onAfterRender', 'onAfterShadow']) Brother.prototype[k] = Batch.prototype[k];
const PRIORITY = [[/^kbldL/, 1], [/^k(p_|aterro|fachada|pqpeca|pqesc|lombada)/, 2], [/^kbld/, 3], [/^k(arv|imp|capim|folha|caidas|tapete|pcfol|pqtufo)/, 6]], turn = m => m.vez ??= (PRIORITY.find(([r]) => r.test(m.customProgramCacheKey())) || [0, /^kfusca/.test(m.customProgramCacheKey()) ? 0 : 5])[1];
export const drawOrder = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || turn(a.material) - turn(b.material) || a.material.id - b.material.id || (a.object.isLote && b.object.isLote ? a.object.perto - b.object.perto : a.z - b.z) || a.id - b.id;
// through the COPY_WRITE target nothing three.js left bound changes
export const allocate = (gl, n, type, k, bytes, norm, isIndex) => { const b = gl.createBuffer(); if (isIndex) { const before = gl.getParameter(gl.VERTEX_ARRAY_BINDING), v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bindVertexArray(before); gl.deleteVertexArray(v); } /* the first target marks it as an index buffer */ gl.bindBuffer(gl.COPY_WRITE_BUFFER, b); gl.bufferData(gl.COPY_WRITE_BUFFER, n * k * bytes, gl.STATIC_DRAW); return new THREE.GLBufferAttribute(b, type, k, bytes, n, norm); };
const GLT = { Float32Array: 5126, Uint32Array: 5125, Uint16Array: 5123, Int16Array: 5122, Uint8Array: 5121, Int8Array: 5120 };
function send(G, gl) {
  if (GUARDA) return; for (const [k, a] of [...Object.entries(G.attributes), [null, G.index]]) {
    const n = a.array.BYTES_PER_ELEMENT, t = GLT[a.array.constructor.name]; if (!t || n < 4 && (!a.normalized || a.itemSize * n % 4)) continue; // WebGPU converts this one from the CPU copy, so it follows the three.js path
    const b = allocate(gl, a.count, t, a.itemSize, n, a.normalized, !k); gl.bindBuffer(gl.COPY_WRITE_BUFFER, b.buffer); gl.bufferSubData(gl.COPY_WRITE_BUFFER, 0, a.array); k ? G.setAttribute(k, b) : G.setIndex(b);
  }
}
export function batchScene(scene, R, shadow) {
  const put = new Map(); scene.updateMatrixWorld(); R.setOpaqueSort(drawOrder); shadow.arma(R);
  for (const o of scene.children) { const g = o.geometry; if (!o.isMesh || o.isLote || o.isInstancedMesh || o.isSkinnedMesh || o.matrixAutoUpdate && !o.porte || o.children.length || Array.isArray(o.material) || !g.index || g.isInstancedBufferGeometry || Object.hasOwn(o, 'onBeforeRender')) continue;
    const e = o.matrixWorld.elements; if (Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[6]) > 1e-6) continue;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, !!o.porte, ...Object.entries(g.attributes).map(([n, a]) => n + a.itemSize + a.array.constructor.name + a.normalized)].join(); (put.get(k) || put.set(k, []).get(k)).push(o); }
  const out = []; for (const L of put.values()) { const n = L.reduce((t, m) => t + m.geometry.index.count, 0); if (L.length < 2 && n < 9000) continue; const l = new Batch(L, L[0].material); send(l.geometry, R.getContext()); l.sombra = shadow; for (const m of L) scene.remove(m); scene.add(l); out.push(l); const b = l.divide(); if (b) { b.sombra = shadow; scene.add(b); out.push(b); } }
  const d = R.renderBufferDirect; R.renderBufferDirect = (c, s, g, m, o, gr) => { if (o.isInstancedMesh ? !o.count : o.isLote ? !o.nf : g.isInstancedBufferGeometry && !g.instanceCount) return; d(c, s, g, m, o, gr); };
  return out;
}
