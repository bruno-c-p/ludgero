import { THREE } from './core.js';
export function warmer(R, sc, cam, rt) {
  const seenOnes = new Set();
  return {
    passa() { const target = R.getRenderTarget(); R.setRenderTarget(rt); for (const o of [...sc.children]) if (!seenOnes.has(o)) { seenOnes.add(o); R.compile(o, cam, sc); const l = o.material?.userData?.liso; if (l && !seenOnes.has(l)) { seenOnes.add(l); R.compile(new THREE.Mesh(o.geometry, l.mat), cam, sc); } } R.setRenderTarget(target); },
    texturas() { const send = v => { if (v?.isTexture && !v.isRenderTargetTexture && v.image && !R.properties.get(v).__webglInit) R.initTexture(v); }; sc.traverse(o => { for (const m of [o.material].flat()) if (m) { for (const k in m) send(m[k]); const u = R.properties.get(m).uniforms; for (const k in u) send(u[k]?.value); } }); },
    // Compiling is not enough: the GPU only builds the real program on the first draw with that material and mesh format, and that stops the game for about 50 ms at
    // the spot on the road where the thing appears. Here, behind the loading screen, one triangle is drawn for each combination in the scene, in the view and in the shadow.
    rehearse() {
      const shape = m => { let k = m.type + m.customProgramCacheKey(); for (const n in m) { const v = m[n]; if (typeof v === 'boolean' || n === 'side' || n === 'shadowSide' || n === 'blending' || n === 'alphaTest') k += '|' + v; else if (v?.isTexture) k += '|' + n + v.colorSpace; } return k + (m.isShaderMaterial ? m.uuid : '') + !!m.clearcoat; };
      const um = new Map(), undo = [], put = (o, k, v) => { const has = Object.hasOwn(o, k), a = o[k]; undo.push(() => { if (has) o[k] = a; else delete o[k]; }); o[k] = v; };
      sc.traverse(o => { const g = o.geometry; if (!(o.isMesh || o.isPoints || o.isLine) || !g?.attributes.position?.count) return; let k = [o.material].flat().map(shape) + [o.type, o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, o.castShadow, o.receiveShadow, !!g.index]; for (const n in g.attributes) { const a = g.attributes[n]; k += n + a.itemSize + a.normalized + (a.array?.constructor.name || a.type) + !!a.isInterleavedBufferAttribute + (a.meshPerAttribute || 0); } if (!um.has(k)) um.set(k, o); });
      for (const o of um.values()) {
        for (let q = o; q; q = q.parent) { if (!q.visible) put(q, 'visible', true); if (q.isLOD) put(q, 'autoUpdate', false); } const g = o.geometry, d = g.drawRange, a = d.start, n = d.count; put(o, 'frustumCulled', false); if (o.isInstancedMesh) put(o, 'count', o.count || 1); if (o.fonte) { put(o.fonte, 'visible', true); if (o.isInstancedMesh) put(o.fonte, 'count', o.fonte.count || 1); } if (g.isInstancedBufferGeometry && !g.instanceCount) put(g, 'instanceCount', 1);
        undo.push(() => g.setDrawRange(a, n)); g.setDrawRange(0, 3); for (const n of ['onBeforeRender', 'onBeforeShadow']) { const f = o[n]; put(o, n, o.isLote ? () => { o.nf = 1; g.setDrawRange(0, 3); } : function (...x) { f.apply(this, x); if (o.isInstancedMesh && !o.count) o.count = 1; }); }
      }
      const target = R.getRenderTarget(); R.setRenderTarget(rt); R.render(sc, cam); R.setRenderTarget(target); for (const f of undo.reverse()) f(); return um.size;
    },
    async pronto() { while (R.info.programs.some(p => !p.isReady())) await new Promise(r => setTimeout(r, 8)); await R.getContext().readySet?.(); },
  };
}
