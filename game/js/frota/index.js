// Frota do jogo: tudo modelado por código. Uso no jogo:
//   import * as Frota from './frota/index.js'; Frota.noJogo(hook);                      // uma vez, com o hook() de core.js
//   const c = Frota.carro('fusca', { cor: 0xd9cfae, chapa: 'RAB2C34' });                 // THREE.LOD com 3 níveis; frente em +Z, chão em y = 0
//   Frota.reflexo(renderer, cena, x, y, z);                                              // rua refletida na lataria; chamar ao trocar de quadra
import * as THREE from 'three'; import { MAT, noJogo, pintura, placa, U_SUJO } from './materiais.js'; import * as fusca from './fusca.js';
export { noJogo, U_SUJO }; const MOD = { fusca }, moldes = {}, tintas = new Map(), REF = ['cromo', 'vidro', 'lente', 'espelho', 'roda', 'refletor'];
const molde = (t, n) => (moldes[t + n] = moldes[t + n] || MOD[t].carro({ nivel: n }));
export const tinta = cor => { if (!tintas.has(cor)) { const m = pintura(cor); if (env) m.envMap = env; m.envMapIntensity = envI; tintas.set(cor, m); } return tintas.get(cor); };
let env = null, envI = 1, rt = null, pm = null, cam = null, alvo = null;
export function carro(tipo, { cor = 0x3b7f9e, chapa, niveis = [0, 14, 45], detalhe = 0 } = {}) {
  const L = new THREE.LOD(), pt = tinta(cor), pl = chapa && placa(chapa); L.name = tipo; for (let n = detalhe; n < 3; n++) { const g = molde(tipo, n).clone(true); g.traverse(o => { if (o.isMesh) { if (o.name === 'pintura' || o.name === 'pinturaDentro') o.material = pt; if (pl && o.name === 'placa') o.material = pl; } }); L.addLevel(g, niveis[n - detalhe], .08); } return L;
}
// Fotografa a rua em volta num cubo de 128 e usa como reflexo de toda a frota.
export function reflexo(R, cena, x, y, z, tam = 128) {
  if (!cam) { alvo = new THREE.WebGLCubeRenderTarget(tam, { type: THREE.HalfFloatType }); cam = new THREE.CubeCamera(.3, 9000, alvo); pm = new THREE.PMREMGenerator(R); }
  cam.position.set(x, y, z); const velho = R.getRenderTarget(); cam.update(R, cena); const n = pm.fromCubemap(alvo.texture); R.setRenderTarget(velho); if (rt) rt.dispose(); rt = n; env = n.texture; envI = cena.environmentIntensity; for (const m of [...tintas.values(), ...REF.map(k => MAT[k])]) { m.envMap = env; m.envMapIntensity = envI; m.needsUpdate = true; } return env;
}
