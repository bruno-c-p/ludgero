// Miudeza por último: ordena os triângulos de uma malha do maior para o menor e desenha só os que aparecem naquela distância ou naquele mapa de sombra.
import { THREE } from './core.js';
const AREA = [.6, .16, .05, .02, 0], C = new THREE.Vector3(); // m² de cada faixa
export function porte(mesh) {
  const g = mesh.geometry, ix = g.index && g.index.array, p = g.attributes.position.array; if (!ix || ix.length < 3000) return mesh;
  const n = ix.length / 3, f = new Uint8Array(n), q = new Uint32Array(AREA.length); for (let i = 0; i < n; i++) { const a = ix[i * 3] * 3, b = ix[i * 3 + 1] * 3, c = ix[i * 3 + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], S = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; let k = 0; while (S < AREA[k]) k++; f[i] = k; q[k]++; }
  const o = new ix.constructor(ix.length), ini = [0]; for (let k = 0; k < q.length; k++) ini.push(ini[k] + q[k]); const fim = ini.slice(1).map(v => v * 3), at = ini.slice(); for (let i = 0; i < n; i++) { const j = at[f[i]]++ * 3; o[j] = ix[i * 3]; o[j + 1] = ix[i * 3 + 1]; o[j + 2] = ix[i * 3 + 2]; }
  g.setIndex(new THREE.BufferAttribute(o, 1)); if (!g.boundingSphere) g.computeBoundingSphere(); const R = g.boundingSphere.radius;
  const tudo = () => { g.drawRange.count = Infinity; };
  mesh.onBeforeShadow = (r, ob, cam, sc) => { const L = sc.right - sc.left; g.drawRange.count = fim[L > 500 ? 0 : L > 120 ? 1 : 2]; }; mesh.onAfterShadow = tudo;
  mesh.onBeforeRender = (r, s, cam) => { const d = C.copy(g.boundingSphere.center).distanceTo(cam.position) - R; g.drawRange.count = d > 700 ? fim[1] : d > 320 ? fim[2] : d > 130 ? fim[3] : Infinity; }; mesh.onAfterRender = tudo; return mesh;
}
