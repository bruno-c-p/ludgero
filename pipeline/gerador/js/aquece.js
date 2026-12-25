// Manda os shaders para a placa assim que cada parte da cidade entra na cena, em vez de tudo no primeiro quadro. O navegador compila em
// paralelo enquanto o resto é montado. Precisa das luzes e do céu na cena, porque o programa muda com eles, e do alvo do jogo (rt).
import { THREE } from './core.js';
export function aquecedor(R, sc, cam, rt) {
  const vistos = new Set();
  return {
    passa() { const alvo = R.getRenderTarget(); R.setRenderTarget(rt); for (const o of [...sc.children]) if (!vistos.has(o)) { vistos.add(o); R.compile(o, cam, sc); const l = o.material?.userData?.liso; if (l && !vistos.has(l)) { vistos.add(l); R.compile(new THREE.Mesh(o.geometry, l.mat), cam, sc); } } R.setRenderTarget(alvo); },
    // textura do que está longe da praça só iria para a placa quando aparecesse, e uma grande segura o quadro. Precisa dos programas prontos, porque é neles que o three guarda os uniformes nossos
    texturas() { const manda = v => { if (v?.isTexture && !v.isRenderTargetTexture && v.image && !R.properties.get(v).__webglInit) R.initTexture(v); }; sc.traverse(o => { for (const m of [o.material].flat()) if (m) { for (const k in m) manda(m[k]); const u = R.properties.get(m).uniforms; for (const k in u) manda(u[k]?.value); } }); },
    // Compilar não basta: a placa só monta o programa de verdade no primeiro desenho com aquele material e aquele formato de malha, e isso para o jogo uns 50 ms no
    // lugar da estrada onde a coisa aparece. Aqui sai, atrás da tela de carregar, um triângulo de cada combinação da cena, na vista e na sombra.
    ensaia() {
      const forma = m => { let k = m.type + m.customProgramCacheKey(); for (const n in m) { const v = m[n]; if (typeof v === 'boolean' || n === 'side' || n === 'shadowSide' || n === 'blending' || n === 'alphaTest') k += '|' + v; else if (v?.isTexture) k += '|' + n + v.colorSpace; } return k + (m.isShaderMaterial ? m.uuid : '') + !!m.clearcoat; };
      const um = new Map(), volta = [], poe = (o, k, v) => { const tem = Object.hasOwn(o, k), a = o[k]; volta.push(() => { if (tem) o[k] = a; else delete o[k]; }); o[k] = v; };
      sc.traverse(o => { const g = o.geometry; if (!(o.isMesh || o.isPoints || o.isLine) || !g?.attributes.position?.count) return; let k = [o.material].flat().map(forma) + [o.type, o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, o.castShadow, o.receiveShadow, !!g.index]; for (const n in g.attributes) { const a = g.attributes[n]; k += n + a.itemSize + a.normalized + (a.array?.constructor.name || a.type) + !!a.isInterleavedBufferAttribute + (a.meshPerAttribute || 0); } if (!um.has(k)) um.set(k, o); });
      for (const o of um.values()) {
        for (let q = o; q; q = q.parent) { if (!q.visible) poe(q, 'visible', true); if (q.isLOD) poe(q, 'autoUpdate', false); } const g = o.geometry, d = g.drawRange, a = d.start, n = d.count; poe(o, 'frustumCulled', false); if (o.isInstancedMesh) poe(o, 'count', o.count || 1); if (o.fonte) { poe(o.fonte, 'visible', true); if (o.isInstancedMesh) poe(o.fonte, 'count', o.fonte.count || 1); } if (g.isInstancedBufferGeometry && !g.instanceCount) poe(g, 'instanceCount', 1);
        volta.push(() => g.setDrawRange(a, n)); g.setDrawRange(0, 3); for (const n of ['onBeforeRender', 'onBeforeShadow']) { const f = o[n]; poe(o, n, o.isLote ? () => { o.nf = 1; g.setDrawRange(0, 3); } : function (...x) { f.apply(this, x); if (o.isInstancedMesh && !o.count) o.count = 1; }); }
      }
      const alvo = R.getRenderTarget(); R.setRenderTarget(rt); R.render(sc, cam); R.setRenderTarget(alvo); for (const f of volta.reverse()) f(); return um.size;
    },
    async pronto() { while (R.info.programs.some(p => !p.isReady())) await new Promise(r => setTimeout(r, 8)); await R.getContext().prontos?.(); }, // prontos: só no WebGPU
  };
}
