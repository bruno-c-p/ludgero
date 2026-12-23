// Onde ficam as lentes de farol e lanterna, medidas na própria malha: o clarão da noite (noite.js) sai de dentro delas, sem número anotado à mão na ficha.
import { THREE } from '../core.js'; import { FROTA, pecas } from './index.js';
const FRENTE = [2, 8, 10, 12], TRAS = [3], VISTO = new WeakMap(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
const meio = (L, k) => { L.sort((p, q) => p[k] - q[k]); let s = L.reduce((t, p) => t + p[3], 0) / 2; for (const p of L) if ((s -= p[3]) <= 0) return p[k]; };
// [x, y, z] do meio das lentes de um lado, contando só a área que se vê daquele lado; null = não há lente. e: 1 frente, -1 trás. A mediana não se deixa puxar por refletor de para-choque nem luz de neblina
function mede(g, e, moto, casa) {
  const p = g.attributes.position; if (!p) return null; let v = VISTO.get(p); if (!v) VISTO.set(p, v = {}); if (v[e] !== undefined) return v[e];
  const t = g.attributes.aP, I = g.index, n = I ? I.count : p.count, L = [], tipos = e > 0 ? FRENTE : TRAS;
  for (let i = 0; i < n; i += 3) {
    const [j, k, l] = I ? [I.getX(i), I.getX(i + 1), I.getX(i + 2)] : [i, i + 1, i + 2]; if (!tipos.includes(Math.round(casa ? t.getZ(j) : t.getW(j) * 255))) continue;
    a.fromBufferAttribute(p, j); b.fromBufferAttribute(p, k); c.fromBufferAttribute(p, l); const x = Math.abs(a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3; if (z * e < 0 || !moto && x < .2) continue; // no meio do carro é a terceira luz de freio
    const s = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); if (s > 0) L.push([x, y, z, s]);
  }
  return v[e] = L.length ? [moto ? 0 : meio(L, 0), meio(L, 1), meio(L, 2)] : null;
}
// lente do veículo de modelo m, e a parte da malha que a carrega: na moto o farol preso ao garfo vira com o guidão. Enquanto o modelo não chega, um lugar provável dentro do vulto
export function lente(m, e) {
  const k = m.g.name, nossa = Object.hasOwn(FROTA, k), J = m.moto ? m.wheels[0].parent : null; let p, em = m.body;
  if (nossa) { const G = pecas(k); p = mede(G.inteiro1, e, m.moto) || mede(G.vidro1, e, m.moto); if (e > 0 && G.garfo0 && mede(G.garfo0, e, 1)) em = J; }
  else if (e > 0) { em = J; p = mede(J.children.find(o => o.isMesh).geometry, e, 1, 1); } else p = mede(m.perto.children[0].geometry, e, 1, 1);
  return [p || [m.moto ? 0 : m.hx * .7, m.moto ? .8 : .7, (m.hz - .08) * e], em];
}
