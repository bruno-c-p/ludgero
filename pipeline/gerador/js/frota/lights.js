import { THREE } from '../core.js'; import { FROTA, piecesOf } from './index.js';
const FRONT = [2, 8, 10, 12], REAR = [3], SEEN = new WeakMap(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
const middle = (L, k) => { L.sort((p, q) => p[k] - q[k]); let s = L.reduce((t, p) => t + p[3], 0) / 2; for (const p of L) if ((s -= p[3]) <= 0) return p[k]; };
function measure(g, e, motorbike, house) {
  const p = g.attributes.position; if (!p) return null; let v = SEEN.get(p); if (!v) SEEN.set(p, v = {}); if (v[e] !== undefined) return v[e];
  const t = g.attributes.aP, I = g.index, n = I ? I.count : p.count, L = [], types = e > 0 ? FRONT : REAR;
  for (let i = 0; i < n; i += 3) {
    const [j, k, l] = I ? [I.getX(i), I.getX(i + 1), I.getX(i + 2)] : [i, i + 1, i + 2]; if (!types.includes(Math.round(house ? t.getZ(j) : t.getW(j) * 255))) continue;
    a.fromBufferAttribute(p, j); b.fromBufferAttribute(p, k); c.fromBufferAttribute(p, l); const x = Math.abs(a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3; if (z * e < 0 || !motorbike && x < .2) continue;
    const s = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); if (s > 0) L.push([x, y, z, s]);
  }
  return v[e] = L.length ? [motorbike ? 0 : middle(L, 0), middle(L, 1), middle(L, 2)] : null;
}
export function lensOf(m, e) {
  const k = m.g.name, ours = Object.hasOwn(FROTA, k), J = m.moto ? m.wheels[0].parent : null; let p, em = m.body;
  if (ours) { const G = piecesOf(k); p = measure(G.inteiro1, e, m.moto) || measure(G.vidro1, e, m.moto); if (e > 0 && G.garfo0 && measure(G.garfo0, e, 1)) em = J; }
  else if (e > 0) { em = J; p = measure(J.children.find(o => o.isMesh).geometry, e, 1, 1); } else p = measure(m.perto.children[0].geometry, e, 1, 1);
  return [p || [m.moto ? 0 : m.hx * .7, m.moto ? .8 : .7, (m.hz - .08) * e], em];
}
