import { THREE } from './core.js';
import { SunLightShadow } from '../vendor/SunLightShadow.js';
import { H } from './world.js';
const O = new THREE.Matrix4(), V = new THREE.Matrix4(), D = new THREE.Vector3(), UP = new THREE.Vector3(), Z0 = new THREE.Vector3(), c = new THREE.Vector3(), V4 = new THREE.Vector4();
const VF = new THREE.Frustum(), VM = new THREE.Matrix4(), VD = new THREE.Vector3(), B = new THREE.Sphere();
const SLACK = 1.12, AGE = [0, 70, 130], TURN = Math.cos(.15 * Math.PI / 180);
class Cutout extends THREE.Frustum {
  constructor(min, S, i) { super(); this.min = min; this.S = S; this.i = i; }
  intersectsObject(o) { if (this.min) { const g = o.geometry; if (!o.isInstancedMesh && !o.isSkinnedMesh && g) { if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < this.min) return false; } else if (o.isSkinnedMesh && this.min > 1) return false; } if (!super.intersectsObject(o)) return false; const b = o.boundingSphere || o.geometry.boundingSphere; if (!b) return true; B.copy(b).applyMatrix4(o.matrixWorld); const c = B.center; return this.S.canReach(this.i, c.x, c.y, c.z, B.radius, c.y + B.radius); }
}
function copy(i, sz) {
  const map = new THREE.WebGLRenderTarget(sz, sz, { format: THREE.RedFormat }), z = map.depthTexture = new THREE.DepthTexture(sz, sz, THREE.UnsignedIntType); z.minFilter = z.magFilter = THREE.NearestFilter;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: z }, x: { value: i * sz } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,.5,1.); }', fragmentShader: 'uniform highp sampler2D t; uniform float x; void main(){ gl_FragColor=vec4(0.); gl_FragDepth=texelFetch(t,ivec2(gl_FragCoord.xy-vec2(x,0.)),0).r; }', depthFunc: THREE.AlwaysDepth });
  const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); o.customDepthMaterial = m; o.castShadow = true; o.frustumCulled = false; return { mapa: map, o };
}
export class CityShadow extends SunLightShadow {
  // only the depth is read: the color image three.js creates with it takes one byte per pixel instead of four
  get map() { return this.mapa_; } set map(v) { if (v && v !== this.mapa_) v.texture.format = THREE.RedFormat; this.mapa_ = v; }
  constructor(cuts) {
    super(); this.cutList = cuts; const n = cuts.length; this._viewportCount = n; this._frameExtents.set(n, 1); this._cameras = []; this._matrices = []; this._frustums = []; this._cascadeData = []; this._viewports.length = 0;
    for (let i = 0; i < n; i++) { this._cameras.push(new THREE.OrthographicCamera()); this._matrices.push(new THREE.Matrix4()); this._frustums.push(new Cutout((n > 2 ? [0, .3, 1.3] : [0, 1.3])[i], this, i)); this._cascadeData.push(new THREE.Vector4()); this._viewports.push(new THREE.Vector4()); }
    this.camera.far = cuts[n - 1]; this.pl = cuts.map(() => new Float64Array(24)); this.raio = new THREE.Vector3(0, -1, 0); this.piso = 0; this.px = 1e9; this.pz = 0; this.guarda = true; this.passe = false; this.isFresh = this.dentro = this.isFixed = false; this.drawsCut = cuts.map(() => true); this.G = cuts.map(() => ({ c: new THREE.Vector3(), d: new THREE.Vector3(), r: 0, idade: 1e9, map: null })); this.faces = null;
  }
  canReach(i, x, y, z, r, topSide) {
    if (this.isFixed) return true;
    const p = this.pl[i], d = this.raio, L = Math.min(1200, Math.max(0, topSide - this.piso) / Math.max(.02, -d.y)); r += 1;
    for (let k = 0; k < 24; k += 4) { const a = p[k] * x + p[k + 1] * y + p[k + 2] * z + p[k + 3], b = (p[k] * d.x + p[k + 1] * d.y + p[k + 2] * d.z) * L; if (a + (b > 0 ? b : 0) < -r) return false; } return true;
  }
  cabe(i, x, y, z, r) { const f = this._frustums[i], g = i && this.guarda; if (r < f.min || g && !this.drawsCut[i]) return false; for (const p of f.planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; return g || this.canReach(i, x, y, z, r, y + r); }
  touchState(i, x, y, z, r) { for (const p of this._frustums[i].planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; return this.canReach(i, x, y, z, r, y + r); }
  sightTo(cam) {
    const e = cam.position; if (Math.hypot(e.x - this.px, e.z - this.pz) > 24) { this.px = e.x; this.pz = e.z; let m = 1e9; const R = this.camera.far + 40; for (let i = -R; i <= R; i += 24) for (let j = -R; j <= R; j += 24) m = Math.min(m, H(e.x + i, e.z + j)); this.piso = m - 4; }
    const P = VF.setFromProjectionMatrix(VM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; cam.getWorldDirection(VD); const o = VD.dot(e);
    this.pl.forEach((p, i) => { const c = this._cascadeData[i]; for (let k = 0; k < 4; k++) { const q = P[k]; p.set([q.normal.x, q.normal.y, q.normal.z, q.constant], k * 4); } p.set([VD.x, VD.y, VD.z, -o - Math.max(0, c.x)], 16); p.set([-VD.x, -VD.y, -VD.z, o + c.y], 20); });
  }
  updateMatrices(light, cam) {
    if (!cam || this.dentro) return; const g0 = this.guarda; let made = false; const n = this.cutList.length, sz = this.mapSize.x, m = 4 / sz, res = sz - 8, tx = 1 / cam.projectionMatrix.elements[0], ty = 1 / cam.projectionMatrix.elements[5], k2 = tx * tx + ty * ty;
    D.setFromMatrixPosition(light.matrixWorld).negate().normalize(); this.raio.copy(D); UP.set(0, 1, 0); if (Math.abs(D.y) > .99) UP.set(0, 0, 1); O.lookAt(Z0, D, UP); V.copy(O).transpose().multiply(cam.matrixWorld); let ini = cam.near;
    for (let i = 0; i < n; i++) {
      const end = this.cutList[i], a = i ? this._cascadeData[i - 1].z : ini, fade = end - .14 * (end - ini), z = Math.min(end, (a + end) * .5 * (1 + k2));
      let r = Math.sqrt((end - z) ** 2 + end * end * k2); r = Math.ceil(r * 4) / 4; const g = g0 && i ? this.G[i] : null; this.drawsCut[i] = true;
      if (g) {
        c.set(0, 0, -z).applyMatrix4(cam.matrixWorld).sub(g.c); const l = c.dot(g.d), outside = Math.sqrt(Math.max(0, c.lengthSq() - l * l)) + r - g.r; g.idade++; const old = !made && (g.idade > AGE[i] || i > 1 && outside > -.03 * g.r);
        if (!old && outside <= 0 && r > g.r * .7 && Math.abs(l) < 14 && g.d.dot(D) > TURN && g.map && g.map.width === sz) { this.drawsCut[i] = false; const e = this._cascadeData[i]; e.set(a, end, fade, e.w); ini = end; continue; }
        made = true; r = Math.ceil(r * SLACK * 4) / 4; g.r = r; g.idade = 0; g.d.copy(D); g.c.set(0, 0, -z).applyMatrix4(cam.matrixWorld); }
      const t = 2 * r / res;
      this._viewports[i].set(i + m, m, 1 - 2 * m, 1 - 2 * m); this._cascadeData[i].set(i ? a : -1e10, end, fade, t);
      c.set(0, 0, -z).applyMatrix4(V); c.x = Math.round(c.x / t) * t; c.y = Math.round(c.y / t) * t; const high = r + 260; c.z = Math.round(c.z / 8) * 8 + high; c.applyMatrix4(O);
      const q = this._cameras[i]; q.position.copy(c); q.quaternion.setFromRotationMatrix(O); q.left = q.bottom = -r; q.right = q.top = r; q.near = 1; q.far = high + r + 16; q.coordinateSystem = this.camera.coordinateSystem; q._reversedDepth = this.camera.reversedDepth; q.updateProjectionMatrix(); q.updateMatrixWorld();
      this._updateMatrix(q, this._matrices[i], this._frustums[i], this._viewports[i]); ini = end;
    }
    this.sightTo(cam);
  }
  getCamera(f = 0) { return this._cameras[this.faces ? this.faces[f] : f]; }
  getFrustum(f = 0) { return this._frustums[this.faces ? this.faces[f] : f]; }
  getViewport(f) { return this.so ? V4.set(this._viewports[0].x, this._viewports[0].y, this._viewports[0].z, this._viewports[0].w) : this._viewports[this.faces ? this.faces[f] : f]; }
  arma(R) {
    const M = R.shadowMap, everything = M.render, S = this, gl = R.getContext(), clean = R.clear, owner = { visible: true, layers: new THREE.Layers(), children: [] }, furniture = [];
    const passes = (l, scene, cam, faces, onClear) => { S.faces = faces; S._viewportCount = faces.length; R.clear = onClear || clean; everything.call(M, l, scene, cam); R.clear = clean; S.faces = null; S._viewportCount = S.cutList.length; };
    const corner = (i, f) => { const s = S.mapSize.x; V4.set(i * s, 0, s, s); R.state.scissor(V4); R.state.setScissorTest(true); f(); R.state.setScissorTest(false); };
    M.render = function (l, scene, cam) {
      if (!M.enabled || !M.autoUpdate && !M.needsUpdate || !l.length) return;
      if (!S.guarda || !S.isFresh || l.length !== 1) { S.drawsCut.fill(true); for (const g of S.G) g.idade = 1e9; const a = S.guarda; S.guarda = false; everything.call(M, l, scene, cam); S.guarda = a; return; }
      S.isFresh = false; S.dentro = true; const n = S.cutList.length, sz = S.mapSize.x, map = S.map; if (!map || map.width !== sz * n) { S.dentro = false; for (const g of S.G) g.idade = 1e9; S.drawsCut.fill(true); everything.call(M, l, scene, cam); return; }
      furniture.length = 0; let stoppedOnes = null; if (S.drawsCut.indexOf(true, 1) > 0) stoppedOnes = []; for (const o of scene.children) { if (o.visible === false) continue; if (o.isLote || !o.isMovable && (o.isInstancedMesh || o.isMesh && !o.matrixAutoUpdate)) stoppedOnes && o.castShadow && stoppedOnes.push(o); else if (o.isMesh ? o.castShadow : o.children.length) furniture.push(o); }
      for (let i = 1; i < n; i++) if (S.drawsCut[i]) {
        const g = S.G[i]; if (g.map?.width !== sz) { g.map?.dispose(); if (g.copia) { g.copia.geometry.dispose(); g.copia.customDepthMaterial.dispose(); } const c = copy(i, sz); g.map = c.mapa; g.copia = c.o; }
        S.isFixed = S.so = true; S.map = g.map; S._frameExtents.set(1, 1); owner.children = stoppedOnes; passes(l, owner, cam, [i]); S.map = map; S._frameExtents.set(n, 1); S.isFixed = S.so = false;
      }
      // pass: everything that changes in the map goes in a single pass, from the full clear to the last car. A tile-based GPU (Apple, phones) stores and reloads the map at each new pass.
      const target = R.getRenderTarget(), face = R.getActiveCubeFace(), level = R.getActiveMipmapLevel(), P = S.passe; if (P) R.setRenderTarget(map); // already bound, so three.js does not switch targets between the bands
      passes(l, scene, cam, [0], P ? null : () => corner(0, () => clean.call(R)));
      for (let i = 1; i < n; i++) {
        const g = S.G[i]; owner.children = furniture.filter(o => { const e = o.matrixWorld.elements, r = o.isMesh && o.geometry.boundingSphere?.radius || 9; const f = S._frustums[i]; for (const p of f.planes) if (p.normal.x * e[12] + p.normal.y * e[13] + p.normal.z * e[14] + p.constant < -r) return false; return S.canReach(i, e[12], e[13], e[14], r, e[13] + r); });
        if (P) { owner.children.unshift(g.copia); passes(l, owner, cam, [i], () => { }); }
        else passes(l, owner, cam, [i], () => { const p = R.properties, D = p.get(map).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, p.get(g.map).__webglFramebuffer); gl.blitFramebuffer(0, 0, sz, sz, i * sz, 0, (i + 1) * sz, sz, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, D); });
      }
      if (P) { gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]); R.setRenderTarget(target, face, level); }
      S.dentro = false;
    };
  }
}
export function patchCascades(n) {
  const S = THREE.ShaderChunk; let s = S.shadowmap_pars_fragment; const t = (a, b) => { if (!s.includes(a)) console.error('shadow: code not found: ' + a); s = s.replace(a, b); };
  t('#define SUN_LIGHT_CASCADES 2', '#define SUN_LIGHT_CASCADES ' + n);
  t('vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );', '');
  t('float cascadeShadow = getShadow(', 'vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + normalize( vSunShadowWorldNormal ) * cascade.w * sunLightShadow.shadowNormalBias * 1.25, 1.0 );\nfloat cascadeShadow = getShadow(');
  t('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', 'const float phi = .6;');
  const i = s.indexOf('float cascadeShadow'), j = s.indexOf('sunLightShadow.shadowRadius', i); s = s.slice(0, j) + 'max( 1.35, .036 / cascade.w )' + s.slice(j + 27);
  S.shadowmap_pars_fragment = s;
  const L = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow('; if (!S.lights_fragment_begin.includes(L)) console.error('shadow: code not found: ' + L);
  S.lights_fragment_begin = '#ifdef FOLHA_\n#define DE_FRENTE true\n#else\n#define DE_FRENTE dot( geometryNormal, directLight.direction ) > 0.0\n#endif\n' + S.lights_fragment_begin.replace(L, 'directLight.color *= ( directLight.visible && receiveShadow && DE_FRENTE ) ? getSunShadow(');
}
