// Manda os shaders para a placa assim que cada parte da cidade entra na cena, em vez de tudo no primeiro quadro. O navegador compila em
// paralelo enquanto o resto é montado. Precisa das luzes e do céu na cena, porque o programa muda com eles, e do alvo do jogo (rt).
import { THREE } from './core.js';
export function aquecedor(R, sc, cam, rt) {
  const vistos = new Set();
  return {
    passa() { const alvo = R.getRenderTarget(); R.setRenderTarget(rt); for (const o of [...sc.children]) if (!vistos.has(o)) { vistos.add(o); R.compile(o, cam, sc); const l = o.material?.userData?.liso; if (l && !vistos.has(l)) { vistos.add(l); R.compile(new THREE.Mesh(o.geometry, l.mat), cam, sc); } } R.setRenderTarget(alvo); },
    // textura do que está longe da praça só iria para a placa quando aparecesse, e uma grande segura o quadro. Precisa dos programas prontos, porque é neles que o three guarda os uniformes nossos
    texturas() { const manda = v => { if (v?.isTexture && !v.isRenderTargetTexture && v.image && !R.properties.get(v).__webglInit) R.initTexture(v); }; sc.traverse(o => { for (const m of [o.material].flat()) if (m) { for (const k in m) manda(m[k]); const u = R.properties.get(m).uniforms; for (const k in u) manda(u[k]?.value); } }); },
    async pronto() { while (R.info.programs.some(p => !p.isReady())) await new Promise(r => setTimeout(r, 8)); },
  };
}
