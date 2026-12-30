import { THREE, U, clamp } from '../core.js'; import { FRUSTUM, inFrustum } from '../batch.js'; import { G } from '../veh.js'; import { isTouch } from '../effects.js';
const ENABLED = !isTouch && !new URLSearchParams(location.search).get('sem')?.split(',').includes('chao'), MAX = 96, OUTSIDE = .75, FAR = 90; let im = null, size = null;
function build() {
  const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); size = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); g.setAttribute('aT', size);
  const m = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 1 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, toneMapped: false,
    vertexShader: `attribute vec3 aT; varying vec2 vQ; varying vec3 vT;
#include <common>
#include <logdepthbuf_pars_vertex>
void main(){ vec2 e=aT.xy+${OUTSIDE}; vQ=position.xz*e; vT=aT; gl_Position=projectionMatrix*viewMatrix*(instanceMatrix*vec4(vQ.x,.025,vQ.y,1.)); }`,
    fragmentShader: `varying vec2 vQ; varying vec3 vT; uniform float uK;
void main(){ vec2 d=abs(vQ)-vT.xy+.35; float r=length(max(d,0.))+min(max(d.x,d.y),0.); float f=1.-smoothstep(-.25,${(OUTSIDE + .3).toFixed(2)},r); gl_FragColor=vec4(vec3(1.-uK*vT.z*f*f*.82),1.); }`
  });
  im = new THREE.InstancedMesh(g, m, MAX); im.frustumCulled = im.matrixAutoUpdate = false; im.renderOrder = 1.6; im.name = 'chao dos carros'; G.sc.add(im);
}
FRUSTUM.push((cam, P) => {
  if (!ENABLED || !G.cars.length) return; const s = U.uSunCol.value, k = Math.max(1 - clamp((s.r * .3 + s.g * .6 + s.b * .1) / 2, 0, 1), clamp(G.sky.rain * .975, 0, 1)); if (k < .02) { if (im) im.visible = false; return; }
  if (!im) build(); const c = cam.position, M = im.instanceMatrix; let n = 0;
  for (const v of G.cars) {
    if (v.moto || v.bici || v.air || v.toppled || n === MAX) continue; const d = Math.hypot(v.x - c.x, v.y - c.y, v.z - c.z); if (d > FAR || !inFrustum(P, v.x, v.y, v.z, v.hz + OUTSIDE)) continue;
    v.m.g.updateMatrixWorld(); M.array.set(v.m.g.matrixWorld.elements, n * 16); size.setXYZ(n++, v.hx, v.hz, clamp((FAR - d) / 30, 0, 1));
  }
  im.count = n; im.visible = n > 0; if (!n) return; for (const [a, k] of [[M, 16], [size, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * k); a.needsUpdate = true; }
  im.material.uniforms.uK.value = k;
});
