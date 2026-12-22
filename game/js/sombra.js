// Sombra do sol em cascatas ajustadas à câmera: a primeira é curta e nítida, as outras largas e mais macias.
import { THREE } from './core.js';
import { SunLightShadow } from '../vendor/SunLightShadow.js';
const O = new THREE.Matrix4(), V = new THREE.Matrix4(), D = new THREE.Vector3(), UP = new THREE.Vector3(), Z0 = new THREE.Vector3(), c = new THREE.Vector3();
// frustum que ainda descarta o que é pequeno demais para aparecer no mapa daquela cascata
class Recorte extends THREE.Frustum {
  constructor(min) { super(); this.min = min; }
  intersectsObject(o) { if (this.min) { const g = o.geometry; if (!o.isInstancedMesh && !o.isSkinnedMesh && g) { if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < this.min) return false; } else if (o.isSkinnedMesh && this.min > 1) return false; } return super.intersectsObject(o); }
}
export class Sombra extends SunLightShadow {
  constructor(cortes) {
    super(); this.cortes = cortes; const n = cortes.length; this._viewportCount = n; this._frameExtents.set(n, 1); this._cameras = []; this._matrices = []; this._frustums = []; this._cascadeData = []; this._viewports.length = 0;
    for (let i = 0; i < n; i++) { this._cameras.push(new THREE.OrthographicCamera()); this._matrices.push(new THREE.Matrix4()); this._frustums.push(new Recorte((n > 2 ? [0, .3, 1.3] : [0, 1.3])[i])); this._cascadeData.push(new THREE.Vector4()); this._viewports.push(new THREE.Vector4()); }
    this.camera.far = cortes[n - 1];
  }
  updateMatrices(light, cam) {
    if (!cam) return; const n = this.cortes.length, sz = this.mapSize.x, m = 4 / sz, res = sz - 8, tx = 1 / cam.projectionMatrix.elements[0], ty = 1 / cam.projectionMatrix.elements[5], k2 = tx * tx + ty * ty;
    D.setFromMatrixPosition(light.matrixWorld).negate().normalize(); UP.set(0, 1, 0); if (Math.abs(D.y) > .99) UP.set(0, 0, 1); O.lookAt(Z0, D, UP); V.copy(O).transpose().multiply(cam.matrixWorld); let ini = cam.near;
    for (let i = 0; i < n; i++) {
      const fim = this.cortes[i], a = i ? this._cascadeData[i - 1].z : ini, fade = fim - .14 * (fim - ini), z = Math.min(fim, (a + fim) * .5 * (1 + k2));
      let r = Math.sqrt((fim - z) ** 2 + fim * fim * k2); r = Math.ceil(r * 4) / 4; const t = 2 * r / res; // menor esfera que cobre a fatia: não muda ao girar a câmera, e o mapa anda de texel em texel
      this._viewports[i].set(i + m, m, 1 - 2 * m, 1 - 2 * m); this._cascadeData[i].set(i ? a : -1e10, fim, fade, t);
      c.set(0, 0, -z).applyMatrix4(V); c.x = Math.round(c.x / t) * t; c.y = Math.round(c.y / t) * t; const alto = r + 260; c.z = Math.round(c.z / 8) * 8 + alto; c.applyMatrix4(O);
      const q = this._cameras[i]; q.position.copy(c); q.quaternion.setFromRotationMatrix(O); q.left = q.bottom = -r; q.right = q.top = r; q.near = 1; q.far = alto + r + 16; q.coordinateSystem = this.camera.coordinateSystem; q._reversedDepth = this.camera.reversedDepth; q.updateProjectionMatrix(); q.updateMatrixWorld();
      this._updateMatrix(q, this._matrices[i], this._frustums[i], this._viewports[i]); ini = fim;
    }
  }
}
// Ajusta o shader do three: número de cascatas, folga da normal em texels de cada cascata e penumbra em metros (cascade.w = metros por texel).
export function cascatas(n) {
  const S = THREE.ShaderChunk; let s = S.shadowmap_pars_fragment; const t = (a, b) => { if (!s.includes(a)) console.error('sombra: trecho não achado: ' + a); s = s.replace(a, b); };
  t('#define SUN_LIGHT_CASCADES 2', '#define SUN_LIGHT_CASCADES ' + n);
  t('vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );', '');
  t('float cascadeShadow = getShadow(', 'vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + normalize( vSunShadowWorldNormal ) * cascade.w * sunLightShadow.shadowNormalBias * 1.25, 1.0 );\nfloat cascadeShadow = getShadow(');
  t('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', 'const float phi = .6;'); // raio de pouco mais de um texel: disco fixo já sai liso, girar por pixel só punha trama
  const i = s.indexOf('float cascadeShadow'), j = s.indexOf('sunLightShadow.shadowRadius', i); s = s.slice(0, j) + 'max( 1.35, .036 / cascade.w )' + s.slice(j + 27);
  S.shadowmap_pars_fragment = s;
}
