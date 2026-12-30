import { THREE, U, lerp, mark } from './core.js'; import { W, H, addSolid } from './world.js'; import { Batch, allocate } from './batch.js'; import { addBackdrops } from './backdrop.js'; import { toRows } from './palette.js'; import { makeSolid, removeBody } from './bodies.js';
const NEAR = 460, MARGIN = 60, OPENS = 260, near = q => q.bairro ? 230 : NEAR, letGo = q => near(q) + MARGIN, open = q => Math.min(OPENS, near(q)), MIDDLE = 800, END = 950;
const folder = new URL('../arv/q/', import.meta.url), TIRA = new Map(), key = (i, j) => i * 4096 + j; let L = [], scene, shadow, everything = 0, gl;
const OP = [], WAIT = new Map(); let nid = 0;
const worker = i => OP[i] ||= Object.assign(new Worker(new URL('./block_worker.js', import.meta.url), { type: 'module' }), { onmessage: ({ data: d }) => { const [ok, bad] = WAIT.get(d.id); WAIT.delete(d.id); d.erro ? bad(Error(d.erro)) : ok(d); }, onerror: e => { for (const [, bad] of WAIT.values()) bad(Error('quadra_w: ' + e.message)); WAIT.clear(); } });
const url = (q, distant) => new URL((distant ? 'longe/' : '') + q.nome + '.bin', folder).href, owner = q => q.i % 2, missing = (q, x, z) => Math.max(0, Math.hypot(q.c[0] - x, q.c[1] - z) - q.r);
export async function loadBlocks(x, z, all) {
  const r = await fetch(new URL('lista.json', folder)); if (!r.ok) throw Error('block list ' + r.status); L = (await r.json()).filter(q => q); everything = all;
  L.forEach((q, i) => { q.i = i; if (all || missing(q, x, z) < open(q)) worker(owner(q)).postMessage({ t: 'baixa', nome: q.nome, url: url(q) }); for (const [x, z] of q.tira) { const k = key(Math.floor(x / 16), Math.floor(z / 16)); (TIRA.get(k) || TIRA.set(k, []).get(k)).push([x, z]); } });
}
export const blockHas = (x, z) => { const i = Math.floor(x / 16), j = Math.floor(z / 16); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = TIRA.get(key(i + a, j + b)); if (l && l.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.5)) return true; } return false; };
function work(o, veg) {
  const [xl, zl] = o.a, L = Math.hypot(o.b[0] - xl, o.b[1] - zl), a = (o.b[0] - xl) / L, b = (o.b[1] - zl) / L, PX = (u, v) => xl + a * u - b * v, PZ = (u, v) => zl + b * u + a * v; let y0 = 0;
  if (!o.cola) { let lo = 1e9, hi = -1e9; for (const [u, v] of [[0, 0], [L, 0], [0, -o.D], [L, -o.D], [L / 2, 0]]) { const h = H(PX(u, v), PZ(u, v)); lo = Math.min(lo, h); hi = Math.max(hi, h); } y0 = Math.max(H(PX(L / 2, 0), PZ(L / 2, 0)) + .19, lerp(lo, hi, .7) + .12) + o.alt; }
  for (const [t, x, z, s, so] of o.plantas) { const X = PX(x, z), Z = PZ(x, z); veg.pe(X, Z, t, s, !!so); }
  for (const [x0, x1, z0, z1, q0, q1] of o.solidos) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, X = PX(x, z), Z = PZ(x, z), B = o.cola ? H(X, Z) : y0; addSolid({ x: X, z: Z, c: a, s: b, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, base: B + q0, top: B + q1 }); }
  for (const [x, y, z] of o.luzes) W.lamps.push([PX(x, z), y0 + y, PZ(x, z)]); return y0;
}
export function buildBlocks(sc, veg, x, z, R) { scene = sc; gl = R.getContext(); for (const q of L) { q.heightList = q.obras.map(o => work(o, veg)); }
  const B = L.filter(q => q.bairro).sort((a, b) => Math.floor(a.c[1] / 256) - Math.floor(b.c[1] / 256) || a.c[0] - b.c[0]); if (B.length) { const d = addBackdrops(B); if (d.I.length) { const t = keep(d); B.forEach((q, i) => { d.q[i].m = q.fundo = { visible: true }; d.q[i].ms = [q.fundo]; }); redo(t.P); } } for (const q of L) q.obras = null;
  for (const q of L) if (everything || missing(q, x, z) < open(q)) bring(q); }
export const blocksReady = async () => { while (L.some(q => q.vem)) await Promise.all(L.map(q => q.vem)); };
function ground(q) { const N = W.N, f = q.r + 12, m = (v, o) => Math.min(N - 2, Math.max(0, Math.floor((v - o) / 4))), u = m(q.c[0] - f, W.X0), v = m(q.c[1] - f, W.Z0), w = m(q.c[0] + f, W.X0) - u + 2, h = m(q.c[1] + f, W.Z0) - v + 2, a = new Float32Array(w * h); for (let j = 0; j < h; j++) a.set(W.H.subarray((v + j) * N + u, (v + j) * N + u + w), j * w); return { u, v, w, h, X0: W.X0, Z0: W.Z0, a, rampas: (W.rampas || []).filter(r => Math.hypot(r.x - q.c[0], r.z - q.c[1]) < q.r + 4).map(r => [r.x, r.z, r.tx, r.tz, r.nx, r.nz, r.hw]) }; }
function bring(q, distant = 0) { return q.vem ||= new Promise((ok, bad) => { const id = nid++; WAIT.set(id, [ok, bad]); worker(owner(q)).postMessage({ t: 'monta', id, nome: (distant ? 'longe/' : '') + q.nome, url: url(q, distant), heightList: q.heightList, chao: ground(q) }); }).then(d => { q.vem = null; q.errorCount = 0; put(q, d, distant); }, e => { q.vem = null; q.errorCount = (q.errorCount || 0) + 1; q.afterBytes = performance.now() + 2000 * 2 ** Math.min(q.errorCount, 6); console.warn('block ' + q.nome + ': ' + e.message); }); }
const VERT = 3e5, IND = 65e4, PAG = [], BOT = new URLSearchParams(location.search).has('test');
class ParkingSpot { constructor(n) { this.l = [[0, n]]; }
  pega(n) { const k = this.l.findIndex(p => p[1] >= n); if (k < 0) return -1; const p = this.l[k], i = p[0]; p[0] += n; p[1] -= n; if (!p[1]) this.l.splice(k, 1); return i; }
  solta(i, n) { let k = this.l.findIndex(p => p[0] > i); if (k < 0) k = this.l.length; this.l.splice(k, 0, [i, n]); const l = this.l; for (const a of [k, k - 1]) if (a >= 0 && l[a + 1] && l[a][0] + l[a][1] === l[a + 1][0]) { l[a][1] += l[a + 1][1]; l.splice(a + 1, 1); } } }
const wide = ({ u, a, t }) => { const U = Float32Array.from(u, x => x / 256), A = new Float32Array(a.length * 4); for (let i = 0; i < a.length; i++) for (let k = 0; k < 4; k++) A[i * 4 + k] = t[a[i] * 4 + k]; return { u: U, a: A }; };
function page(nv, ni, short) {
  mark('malha grande nova'); const G = new THREE.BufferGeometry(), V = short ? Math.max(VERT, nv) : nv, I = short ? Math.max(IND, ni) : ni, at = (n, ...x) => G.setAttribute(n, allocate(gl, V, ...x)); at('position', gl.FLOAT, 3, 4); at('normal', gl.BYTE, 4, 1, true); at('color', gl.UNSIGNED_BYTE, 4, 1, true); if (short) { at('uv', gl.SHORT, 2, 2, true); at('aP', gl.FLOAT, 1, 4); } else { at('uv', gl.FLOAT, 2, 4); at('aP', gl.FLOAT, 4, 4); } G.setIndex(allocate(gl, I, gl.UNSIGNED_INT, 1, 4, false, true));
  if (!U.uVit.value) G.userData.partes = [];
  if (BOT) { const c = G.userData.copia = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3)); c.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); }
  shadow ||= scene.children.find(o => o.isSunLight).shadow; const P = { isShort: short, G, m: Batch.vazio(G, W.bmat), v: new ParkingSpot(V), i: new ParkingSpot(I), t: [] }; for (const m of P.m) { m.sombra = shadow; scene.add(m); } PAG.push(P); return P;
}
function giveBack(P) { PAG.splice(PAG.indexOf(P), 1); for (const m of P.m) scene.remove(m); const G = P.G, l = [...Object.values(G.attributes), G.index]; for (const m of P.m) m.geometry.dispose(); for (const a of l) gl.deleteBuffer(a.buffer); }
const redo = P => P.m.forEach((m, k) => m.celulas(P.t.flatMap(t => t.q).filter(c => !c.ra === !!k), P.t.flatMap(t => t.b).filter(b => !b.ra === !!k)));
const rise = (a, i, x) => { gl.bindBuffer(gl.COPY_WRITE_BUFFER, a.buffer); gl.bufferSubData(gl.COPY_WRITE_BUFFER, i * a.elementSize, x); };
function keep(d) {
  let short = !!d.t?.length, { u, a } = d; if (short) { const l = toRows(d.t); if (l) a = Float32Array.from(d.a, k => l[k]); else { ({ u, a } = wide(d)); short = false; } }
  const nv = d.p.length / 3, ni = d.I.length; let P, v, i; for (P of PAG) { if (P.isShort !== short) continue; v = P.v.pega(nv); if (v < 0) continue; i = P.i.pega(ni); if (i >= 0) break; P.v.solta(v, nv); v = -1; } if (!(v >= 0)) { P = page(nv, ni, short); v = P.v.pega(nv); i = P.i.pega(ni); }
  const A = P.G.attributes, m = { visible: true }, t = { P, v, nv, i, ni, q: d.q, b: d.b || d.q.map(c => { c.l = [c]; c.ms = [m]; return c; }), m, corpo: null }, I = new Uint32Array(ni); for (let k = 0; k < ni; k++) I[k] = d.I[k] + v; rise(A.position, v * 3, d.p); rise(A.normal, v * 4, d.n); rise(A.color, v * 4, d.c); rise(A.uv, v * 2, u); rise(A.aP, v * A.aP.itemSize, a); rise(P.G.index, i, I);
  P.G.userData.partes?.push({ p: d.p, n: d.n, a: () => d.t?.length ? wide(d).a : d.a }); if (BOT) { const c = P.G.userData.copia; c.attributes.position.array.set(d.p, v * 3); c.index.array.set(I, i); }
  for (const c of d.q) { c.i += i; c.m = t.m; } if (d.b) for (const b of d.b) { b.i += i; b.j += i; b.ms = [m]; } P.t.push(t); redo(P); return t;
}
function put(q, d, distant) {
  mark('block ' + q.nome + (distant ? ' de longe ' : ' ') + Math.round(d.p.length / 3e3) + ' mil vértices'); const t = keep(d);
  if (distant) q.longe = t; else { q.perto = t; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(d.p, 3)); G.setIndex(new THREE.BufferAttribute(d.I.subarray(0, d.nt), 1)); t.corpo = new THREE.Mesh(G); makeSolid(t.corpo); } applyView(q);
}
const applyView = q => { if (q.longe) q.longe.m.visible = !q.perto; if (q.fundo) q.fundo.visible = !q.perto && !q.longe; };
function remove(q, which) { const t = q[which], P = t.P; if (t.corpo) removeBody(t.corpo); P.t.splice(P.t.indexOf(t), 1); P.v.solta(t.v, t.nv); P.i.solta(t.i, t.ni); if (P.t.length) redo(P); else giveBack(P); q[which] = null; applyView(q); }
export const countTriangles = () => { const n = t => t.q.reduce((s, c) => s + c.fim[c.fim.length - 1] / 3, 0), p = L.filter(q => q.perto), l = L.filter(q => q.longe); return { perto: p.length, longe: l.length, fundo: L.filter(q => q.fundo?.visible).length, malhas: PAG.length, tri: p.reduce((s, q) => s + n(q.perto), 0) + l.reduce((s, q) => s + (q.longe.m.visible ? n(q.longe) : 0), 0) }; };
let deadline = 0; export function updateBlocks(x, z) {
  const t = performance.now(); if (t < deadline || !scene || everything) return; deadline = t + 250; let m = null, md = 1e9;
  for (const q of L) { const d = missing(q, x, z); if (q.perto && q.longe && d > letGo(q)) remove(q, 'perto'); if (q.fundo && q.longe && d > END) remove(q, 'longe'); if (q.vem || q.errorCount && t < q.afterBytes) continue; const wants = !q.perto && d < near(q) ? 1 : !q.longe && (!q.perto || d >= letGo(q)) && !(q.fundo && d > MIDDLE) ? 2 : 0; if (wants && d + (wants - 1) * 200 < md) { md = d + (wants - 1) * 200; m = [q, wants]; } }
  if (m && WAIT.size < 2) { bring(m[0], m[1] === 2 ? 1 : 0); deadline = t + 60; }
}
