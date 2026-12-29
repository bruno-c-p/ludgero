import { THREE } from '../core.js'; import { QUADRO, naVista } from '../lote.js'; import { G } from '../veh.js'; import { NIVEL, uniformes, matParado, malha, mudo, pecas, tem } from './index.js';
const ENABLED = !new URLSearchParams(location.search).get('sem')?.split(',').includes('parados'), GROUPS = new Map();
const serve = v => v.sleep && !v.drv && !v.ai && !v.rider && !v.remoto && !v.dmg && v.m.dentro && !v.m.siren && v.m.g.children.length === 1 && v.m.u.uHL.value < .01 && tem(v.m.dentro.nome);
class List {
  constructor(g, m, o) { this.g = g; this.m = m; this.o = o; this.cap = 0; this.ult = []; }
  cabe(n) {
    if (n <= this.cap) return; const v = this.im, c = this.cap = Math.max(16, n * 2); if (v) { v.removeFromParent(); v.dispose(); }
    const im = this.im = new THREE.InstancedMesh(this.g, this.m, c); im.frustumCulled = im.matrixAutoUpdate = false; im.receiveShadow = !this.o.vidro && !this.o.sombra; im.renderOrder = this.o.vidro ? 6 : this.o.sombra ? -1 : 0; im.movel = 1; im.name = 'parados'; this.ult.length = 0;
    if (this.o.sombra) { im.castShadow = true; im.ate = []; im.onBeforeRender = () => { im.count = 0; }; im.onBeforeShadow = (_, __, ___, sc) => { const i = this.S ? this.S._cameras.indexOf(sc) : -1; im.count = i < 0 ? this.ult.length : im.ate[i]; }; im.onAfterShadow = () => { im.count = 0; }; }
    else this.at = [['iA', 4], ['iB', 4], ['iC', 3]].map(([k, n]) => [k, n, new THREE.InstancedBufferAttribute(new Float32Array(c * n), n)]);
    G.sc.add(im);
  }
  poe(l) {
    const n = l.length; if (!n) { if (this.im) { this.im.visible = false; this.im.count = 0; } return; } this.cabe(n); const { im, ult: u, at = [] } = this; im.visible = true; im.count = this.o.sombra ? 0 : n;
    for (const [k, , a] of at) if (this.g.attributes[k] !== a) this.g.setAttribute(k, a);
    let equal = u.length === n; for (let i = 0; i < n && equal; i++) equal = u[i] === l[i].e; if (equal) return; u.length = n; const M = im.instanceMatrix, z = (a, k) => { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; };
    for (let i = 0; i < n; i++) { M.array.set(u[i] = l[i].e, i * 16); for (const [k, m, a] of at) a.array.set(l[i][k], i * m); } z(M, 16); for (const [, m, a] of at) z(a, m);
  }
  fora() { this.im?.removeFromParent(); this.im?.dispose(); }
}
const fresh = name => { const P = pecas(name), u = uniformes({ ...G.cars.find(v => v.m.dentro?.nome === name).m.S }, 0, 0), mp = matParado(u, 'P'), ml = matParado(u, 'L'), mv = matParado(u, 'V'), c = (k, m, o = {}) => new List(P[k], m, o); return { P, n: [[c('inteiro1', mp), c('vidro1', mv, { vidro: 1 })], [c('inteiro2', ml), c('vidro2', mv, { vidro: 1 })]], s: c('inteiro2', mudo(), { sombra: 1 }), l: [[], []], ls: [] }; };
function record(v) { const g = v.m.g, u = v.m.u, M = g.matrixWorld.elements; g.updateMatrixWorld(); const f = v.pq; if (f && f.e[12] === M[12] && f.e[13] === M[13] && f.e[14] === M[14] && f.e[8] === M[8] && f.e[1] === M[1]) return f; const c = u.uC.value, p = u.uPlaca.value, q = u.uC2.value; return v.pq = { e: Float32Array.from(M), iA: [c.r, c.g, c.b, u.uSi.value], iB: [p.x, p.y, u.uIda.value, u.uMet.value], iC: [q.r, q.g, q.b] }; }
const near = (a, b) => a.d - b.d;
export const TETO = { cheio: 1, junto: 5, rente: 4, solto: 2, cola: 4.5, verniz: 5, corta: 16 }; const ORDER = [];
const addDetail = (v, m) => { if (v.ateDet === m) return; v.ateDet = m; v.semDet = !m; for (const l of v.m.lods || []) l.levels[1].distance = m; };
QUADRO.push((cam, P, S) => {
  if (!ENABLED || G.semFila) { if (GROUPS.size) { for (const g of GROUPS.values()) for (const x of [...g.n[0], ...g.n[1], g.s]) x.poe([]); for (const v of G.cars) if (v.fila_) { v.fila_ = 0; v.m.g.visible = true; } } return; } const c = cam.position, n = S.cortes.length; for (const g of GROUPS.values()) g.l[0].length = g.l[1].length = g.ls.length = 0;
  ORDER.length = 0; for (const v of G.cars) { v.lugar = -1; const d = Math.hypot(v.x - c.x, v.y - c.y, v.z - c.z); if (d > NIVEL.longe || !serve(v)) { if (v.ateDet !== undefined && v.ateDet !== NIVEL.detalhe) addDetail(v, NIVEL.detalhe); continue; } v.nota = d - (v.fila_ === 1 || v.semDet ? 0 : .8) + (naVista(P, v.x, v.y + .8, v.z, v.hz + .6) ? 0 : 6); ORDER.push(v); }
  ORDER.sort((a, b) => a.nota - b.nota); const dense = ORDER.filter(v => v.nota < NIVEL.parado).length > TETO.junto; ORDER.forEach((v, i) => { v.lugar = i; addDetail(v, i < TETO.cheio ? dense ? TETO.rente : NIVEL.detalhe : 0); });
  for (const v of G.cars) {
    const d = Math.hypot(v.x - c.x, v.y - c.y, v.z - c.z), was = v.fila_ | 0, i = v.lugar, k = d > (i >= TETO.verniz ? TETO.corta : NIVEL.longe) * (was === 2 ? .94 : 1) ? 2 : d > (i >= TETO.solto ? TETO.cola : NIVEL.parado) * (was ? .94 : 1) ? 1 : 0, sim = !!k && serve(v); if (sim !== !!was) v.m.g.visible = !sim; v.fila_ = sim ? k : 0; if (!sim) continue;
    const name = v.m.dentro.nome; let g = GROUPS.get(name); if (g && g.P !== pecas(name)) { for (const x of [...g.n[0], ...g.n[1], g.s]) x.fora(); g = null; } if (!g) GROUPS.set(name, g = fresh(name));
    const f = record(v), r = v.hz + .6, y = v.y + .8; f.d = d; if (naVista(P, v.x, y, v.z, r) || G.dentro && d < 90) g.l[k - 1].push(f);
    f.m = 0; for (let i = 0; i < n; i++) if (S.toca(i, v.x, y, v.z, r)) f.m |= 1 << i; if (f.m) g.ls.push(f);
  }
  for (const g of GROUPS.values()) { for (const i of [0, 1]) { g.l[i].sort(near); for (const x of g.n[i]) x.poe(g.l[i]); } g.ls.sort(near); g.s.S = S; g.s.poe(g.ls); const im = g.s.im; if (im) for (let i = 0; i < n; i++) { let u = g.ls.length; while (u && !(g.ls[u - 1].m >> i & 1)) u--; im.ate[i] = u; } }
});
