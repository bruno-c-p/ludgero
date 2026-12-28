import { THREE } from '../core.js'; import { FROTA, pecas } from './index.js';
const FRENTE = [2, 8, 10, 12], TRAS = [3], VISTO = new WeakMap(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
const meio = (L, k) => { L.sort((p, q) => p[k] - q[k]); let s = L.reduce((t, p) => t + p[3], 0) / 2; for (const p of L) if ((s -= p[3]) <= 0) return p[k]; };
function mede(g, e, moto, casa) {
  const p = g.attributes.position; if (!p) return null; let v = VISTO.get(p); if (!v) VISTO.set(p, v = {}); if (v[e] !== undefined) return v[e];
  const t = g.attributes.aP, I = g.index, n = I ? I.count : p.count, L = [], tipos = e > 0 ? FRENTE : TRAS;
  for (let i = 0; i < n; i += 3) {
    const [j, k, l] = I ? [I.getX(i), I.getX(i + 1), I.getX(i + 2)] : [i, i + 1, i + 2]; if (!tipos.includes(Math.round(casa ? t.getZ(j) : t.getW(j) * 255))) continue;
    a.fromBufferAttribute(p, j); b.fromBufferAttribute(p, k); c.fromBufferAttribute(p, l); const x = Math.abs(a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3; if (z * e < 0 || !moto && x < .2) continue;
    const s = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); if (s > 0) L.push([x, y, z, s]);
  }
  return v[e] = L.length ? [moto ? 0 : meio(L, 0), meio(L, 1), meio(L, 2)] : null;
}
export function lente(m, e) {
  const k = m.g.name, nossa = Object.hasOwn(FROTA, k), J = m.moto ? m.wheels[0].parent : null; let p, em = m.body;
  if (nossa) { const G = pecas(k); p = mede(G.inteiro1, e, m.moto) || mede(G.vidro1, e, m.moto); if (e > 0 && G.garfo0 && mede(G.garfo0, e, 1)) em = J; }
  else if (e > 0) { em = J; p = mede(J.children.find(o => o.isMesh).geometry, e, 1, 1); } else p = mede(m.perto.children[0].geometry, e, 1, 1);
  return [p || [m.moto ? 0 : m.hx * .7, m.moto ? .8 : .7, (m.hz - .08) * e], em];
}
