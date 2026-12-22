// Lotes: tudo o que é parado e usa o mesmo material vira uma malha só. Ela é cortada em quadras pequenas e, a cada passe, só as quadras que aparecem
// saem num desenho múltiplo, da mais perto para a mais longe. Miudeza vai por último em cada quadra e fica de fora quando não chegaria a um pixel.
import { THREE } from './core.js';
const AREA = [.6, .16, .05, .02, 0], NF = AREA.length; // m² de cada faixa de tamanho
const C = new THREE.Vector3(), PM = new THREE.Matrix4(), FR = new THREE.Frustum();
// quem quer escolher suas cópias a cada quadro entra aqui: f(câmera, planos da vista, sombra do sol)
export const QUADRO = [];
export const naVista = (p, x, y, z, r) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * x + n.y * y + n.z * z + p[i].constant < -r) return false; } return true; };
// põe na malha repetida só as cópias da lista (cada uma com .e = 16 números da matriz); não toca na placa se a lista é a mesma do quadro anterior
export function poe(m, l) { const n = l.length, u = m.ult ||= []; m.count = n; m.visible = n > 0; let igual = u.length === n; for (let i = 0; i < n && igual; i++) igual = u[i] === l[i]; if (igual) return; const A = m.instanceMatrix.array; u.length = n; for (let i = 0; i < n; i++) A.set((u[i] = l[i]).e, i * 16); m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; }
// planos da vista e das cascatas deste quadro, para quem escolhe cópias antes do desenho
export function escolhe(scene, cam, sol) { sol.updateMatrixWorld(); sol.shadow.updateMatrices(sol, cam); const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; for (const f of QUADRO) f(cam, p, sol.shadow); }
const lado = (x, z) => Math.abs(x) < 320 && Math.abs(z) < 320 ? 32 : 64; // quadra menor no centro, que é onde há mais coisa
let MD;
export class Lote extends THREE.Mesh {
  constructor(L, mat) { // L = malhas soltas, com os mesmos atributos
    const G = new THREE.BufferGeometry(), a0 = L[0].geometry.attributes, nv = L.reduce((t, m) => t + m.geometry.attributes.position.count, 0), ni = L.reduce((t, m) => t + m.geometry.index.count, 0);
    for (const k in a0) { const s = a0[k], A = new s.array.constructor(nv * s.itemSize); let o = 0; for (const m of L) { A.set(m.geometry.attributes[k].array, o); o += m.geometry.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(A, s.itemSize, s.normalized)); }
    const P = G.attributes.position.array, nt = ni / 3, I = new Uint32Array(ni), kt = new Uint32Array(nt), q = [], mapa = new Map(), porte = !!L[0].porte, raro = mat.userData.liso?.raro, tp = raro && G.attributes.aP; let b = 0, t = 0;
    L.forEach((m, im) => { const ix = m.geometry.index.array, n = m.geometry.attributes.position.count, e = m.matrixWorld.elements; if (e[12] || e[13] || e[14]) for (let i = b * 3; i < (b + n) * 3; i += 3) { P[i] += e[12]; P[i + 1] += e[13]; P[i + 2] += e[14]; }
      let uk = -1, ud = null; for (let i = 0; i < ix.length; i += 3, t++) { const A = (ix[i] + b) * 3, B = (ix[i + 1] + b) * 3, D = (ix[i + 2] + b) * 3, x = (P[A] + P[B] + P[D]) / 3, z = (P[A + 2] + P[B + 2] + P[D + 2]) / 3, S = lado(x, z), ra = tp && raro(Math.floor(tp.getX(A / 3) + .5)) ? 1 : 0, k = (((im * 1024 + Math.floor(x / S) + 512) * 1024 + Math.floor(z / S) + 512) * 2 + (S === 32 ? 1 : 0)) * 2 + ra; let c = k === uk ? ud : mapa.get(k);
        if (!c) { mapa.set(k, c = { m, ra, j: q.length, n: new Uint32Array(NF), x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 }); q.push(c); } uk = k; ud = c; let f = 0;
        if (porte) { const ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[D] - P[A], vy = P[D + 1] - P[A + 1], vz = P[D + 2] - P[A + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, s2 = (X * X + Y * Y + Z * Z) / 4; while (s2 < AREA[f] * AREA[f]) f++; }
        c.n[f]++; kt[t] = c.j * NF + f; for (const v of [A, B, D]) { const X = P[v], Y = P[v + 1], Z = P[v + 2]; if (X < c.x0) c.x0 = X; if (X > c.x1) c.x1 = X; if (Y < c.y0) c.y0 = Y; if (Y > c.y1) c.y1 = Y; if (Z < c.z0) c.z0 = Z; if (Z > c.z1) c.z1 = Z; } }
      b += n; });
    const at = new Uint32Array(q.length * NF); let o = 0; for (const c of q) { c.i = o * 3; c.fim = new Uint32Array(NF); for (let f = 0; f < NF; f++) { at[c.j * NF + f] = o; o += c.n[f]; c.fim[f] = o * 3 - c.i; } c.x = (c.x0 + c.x1) / 2; c.y = (c.y0 + c.y1) / 2; c.z = (c.z0 + c.z1) / 2; c.r = Math.hypot(c.x1 - c.x0, c.y1 - c.y0, c.z1 - c.z0) / 2; }
    b = 0; t = 0; for (const m of L) { const ix = m.geometry.index.array; for (let i = 0; i < ix.length; i += 3) { const d = at[kt[t++]]++ * 3; I[d] = ix[i] + b; I[d + 1] = ix[i + 1] + b; I[d + 2] = ix[i + 2] + b; } b += m.geometry.attributes.position.count; }
    G.setIndex(new THREE.BufferAttribute(I, 1)); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); super(G, mat); const m0 = L[0]; this.isLote = true; this.frustumCulled = false; this.matrixAutoUpdate = false; this.castShadow = m0.castShadow; this.receiveShadow = m0.receiveShadow; this.renderOrder = m0.renderOrder; this.porte = porte;
    this.q = q; this.v = []; this.ini = new Int32Array(q.length); this.num = new Int32Array(q.length); this.nf = 0; for (const m of L) { const g = m.geometry; for (const k in g.attributes) g.deleteAttribute(k); g.index = null; } // as malhas soltas ficam só como interruptor: quem liga e desliga .visible continua mandando
  }
  // os triângulos de tipo comum passam para o programa curto do material; as duas malhas usam os mesmos vértices e índices
  divide() {
    const L = this.material.userData.liso, a = L ? this.q.filter(c => !c.ra) : []; if (!a.length) return null; const l = new Irmao(this, L.mat); l.q = a; this.q = this.q.filter(c => c.ra); return l;
  }
  onBeforeRender(r, s, cam) { // a mesma câmera pode vir de vários desenhos: a conta é barata e fica sempre certa
    const p = FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes, e = cam.position, v = this.v; v.length = 0;
    for (const c of this.q) { if (!c.m.visible || !dentro(p, c)) continue; c.d = Math.hypot(Math.max(0, c.x0 - e.x, e.x - c.x1), Math.max(0, c.y0 - e.y, e.y - c.y1), Math.max(0, c.z0 - e.z, e.z - c.z1)); c.k = this.porte ? c.d > 900 ? 0 : c.d > 420 ? 1 : c.d > 210 ? 2 : c.d > 95 ? 3 : 4 : 4; v.push(c); }
    if (!this.material.transparent) v.sort((a, b) => a.d - b.d); this.monta();
  }
  onBeforeShadow(r, o, cam, sc) {
    const S = this.sombra, i = S._cameras.indexOf(sc), p = S._frustums[i].planes, min = S._frustums[i].min, L = sc.right - sc.left, k = this.porte ? L > 500 ? 0 : L > 120 ? 1 : 2 : 4, v = this.v; v.length = 0;
    for (const c of this.q) { if (!c.m.visible || c.r < min || !dentro(p, c) || !S.alcanca(i, c.x, c.y, c.z, c.r, c.y1)) continue; c.k = k; v.push(c); } this.monta();
  }
  monta() { let n = 0, f = -1; const { ini, num } = this; for (const c of this.v) { const q = c.fim[c.k]; if (!q) continue; if (c.i === f) num[n - 1] += q; else { ini[n] = c.i; num[n++] = q; } f = c.i + q; } this.nf = n; const g = this.geometry; g.drawRange.start = n ? ini[0] : 0; g.drawRange.count = n ? num[0] : 0; for (let i = 0; i < n; i++) ini[i] *= 4; }
  resto(r) { // o three acabou de desenhar a primeira quadra; o programa e os buffers continuam ligados
    const n = this.nf - 1; if (n < 1) return; const gl = r.getContext(); if (MD === undefined) MD = r.extensions.has('WEBGL_multi_draw') ? r.extensions.get('WEBGL_multi_draw') : null; const x = this.umaUma ? null : MD; let t = 0; for (let i = 1; i <= n; i++) t += this.num[i];
    if (x) { x.multiDrawElementsWEBGL(gl.TRIANGLES, this.num, 1, gl.UNSIGNED_INT, this.ini, 1, n); r.info.update(t, gl.TRIANGLES, 1); } else for (let i = 1; i <= n; i++) { gl.drawElements(gl.TRIANGLES, this.num[i], gl.UNSIGNED_INT, this.ini[i]); r.info.update(this.num[i], gl.TRIANGLES, 1); }
  }
  onAfterRender(r) { this.resto(r); }
  onAfterShadow(r) { this.resto(r); }
}
class Irmao extends THREE.Mesh {
  constructor(o, mat) {
    const G = new THREE.BufferGeometry(), g = o.geometry; for (const k in g.attributes) G.setAttribute(k, g.attributes[k]); G.setIndex(g.index); G.boundingSphere = g.boundingSphere; super(G, mat);
    for (const k of ['isLote', 'frustumCulled', 'matrixAutoUpdate', 'castShadow', 'receiveShadow', 'renderOrder', 'porte']) this[k] = o[k]; this.v = []; this.ini = new Int32Array(o.ini.length); this.num = new Int32Array(o.num.length); this.nf = 0;
  }
}
for (const k of ['onBeforeRender', 'onBeforeShadow', 'monta', 'resto', 'onAfterRender', 'onAfterShadow']) Irmao.prototype[k] = Lote.prototype[k];
const dentro = (p, c) => { for (let i = 0; i < 6; i++) { const n = p[i].normal; if (n.x * (n.x > 0 ? c.x1 : c.x0) + n.y * (n.y > 0 ? c.y1 : c.y0) + n.z * (n.z > 0 ? c.z1 : c.z0) + p[i].constant < 0) return false; } return true; };
// troca as malhas paradas da cena por lotes; roda uma vez, antes do primeiro quadro
export function lotear(scene, R, sombra) {
  const por = new Map(); scene.updateMatrixWorld();
  for (const o of scene.children) { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.matrixAutoUpdate && !o.porte || o.children.length || Array.isArray(o.material) || !g.index || g.isInstancedBufferGeometry || Object.hasOwn(o, 'onBeforeRender')) continue;
    const e = o.matrixWorld.elements; if (Math.abs(e[0] - 1) + Math.abs(e[5] - 1) + Math.abs(e[10] - 1) + Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[6]) > 1e-6) continue;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, !!o.porte, ...Object.entries(g.attributes).map(([n, a]) => n + a.itemSize + a.array.constructor.name + a.normalized)].join(); (por.get(k) || por.set(k, []).get(k)).push(o); }
  const out = []; for (const L of por.values()) { const n = L.reduce((t, m) => t + m.geometry.index.count, 0); if (L.length < 2 && n < 9000) continue; const l = new Lote(L, L[0].material); l.sombra = sombra; for (const m of L) scene.remove(m); scene.add(l); out.push(l); const b = l.divide(); if (b) { b.sombra = sombra; scene.add(b); out.push(b); } }
  // malha repetida sem nenhuma cópia, ou lote sem quadra à vista, não chega à placa
  const d = R.renderBufferDirect; R.renderBufferDirect = (c, s, g, m, o, gr) => { if (o.isInstancedMesh ? !o.count : o.isLote ? !o.nf : g.isInstancedBufferGeometry && !g.instanceCount) return; d(c, s, g, m, o, gr); };
  return out;
}
