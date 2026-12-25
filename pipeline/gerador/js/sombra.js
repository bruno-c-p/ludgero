// Sombra do sol em cascatas ajustadas à câmera: a primeira é curta e nítida, as outras largas e mais macias.
// A primeira é refeita a cada quadro. Nas outras, casa, muro e árvore ficam guardados numa imagem à parte, que cobre FOLGA a mais em volta e só é refeita quando a
// câmera sai dessa folga, quando o sol anda ou quando fica velha; por quadro só entram por cima os carros e as pessoas.
import { THREE } from './core.js';
import { SunLightShadow } from '../vendor/SunLightShadow.js';
import { H } from './world.js';
const O = new THREE.Matrix4(), V = new THREE.Matrix4(), D = new THREE.Vector3(), UP = new THREE.Vector3(), Z0 = new THREE.Vector3(), c = new THREE.Vector3(), V4 = new THREE.Vector4();
const VF = new THREE.Frustum(), VM = new THREE.Matrix4(), VD = new THREE.Vector3(), B = new THREE.Sphere();
// frustum que ainda descarta o que é pequeno demais para aparecer no mapa daquela cascata e aquilo cuja sombra cai fora da vista
const FOLGA = 1.12, IDADE = [0, 70, 130], GIRO = Math.cos(.15 * Math.PI / 180); // idade em quadros: é ela que mostra a quadra que acabou de chegar
class Recorte extends THREE.Frustum {
  constructor(min, S, i) { super(); this.min = min; this.S = S; this.i = i; }
  intersectsObject(o) { if (this.min) { const g = o.geometry; if (!o.isInstancedMesh && !o.isSkinnedMesh && g) { if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < this.min) return false; } else if (o.isSkinnedMesh && this.min > 1) return false; } if (!super.intersectsObject(o)) return false; const b = o.boundingSphere || o.geometry.boundingSphere; if (!b) return true; B.copy(b).applyMatrix4(o.matrixWorld); const c = B.center; return this.S.alcanca(this.i, c.x, c.y, c.z, B.radius, c.y + B.radius); }
}
// cópia de uma imagem guardada para o pedaço dela no mapa: um triângulo que escreve a profundidade lida. Entra no mesmo passe dos desenhos da faixa
function copia(i, sz) {
  const mapa = new THREE.WebGLRenderTarget(sz, sz, { format: THREE.RedFormat }), z = mapa.depthTexture = new THREE.DepthTexture(sz, sz, THREE.UnsignedIntType); z.minFilter = z.magFilter = THREE.NearestFilter;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: z }, x: { value: i * sz } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,.5,1.); }', fragmentShader: 'uniform highp sampler2D t; uniform float x; void main(){ gl_FragColor=vec4(0.); gl_FragDepth=texelFetch(t,ivec2(gl_FragCoord.xy-vec2(x,0.)),0).r; }', depthFunc: THREE.AlwaysDepth });
  const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); o.customDepthMaterial = m; o.castShadow = true; o.frustumCulled = false; return { mapa, o };
}
export class Sombra extends SunLightShadow {
  // só a profundidade é lida: a imagem de cor que o three cria junto fica com um byte por ponto em vez de quatro
  get map() { return this.mapa_; } set map(v) { if (v && v !== this.mapa_) v.texture.format = THREE.RedFormat; this.mapa_ = v; }
  constructor(cortes) {
    super(); this.cortes = cortes; const n = cortes.length; this._viewportCount = n; this._frameExtents.set(n, 1); this._cameras = []; this._matrices = []; this._frustums = []; this._cascadeData = []; this._viewports.length = 0;
    for (let i = 0; i < n; i++) { this._cameras.push(new THREE.OrthographicCamera()); this._matrices.push(new THREE.Matrix4()); this._frustums.push(new Recorte((n > 2 ? [0, .3, 1.3] : [0, 1.3])[i], this, i)); this._cascadeData.push(new THREE.Vector4()); this._viewports.push(new THREE.Vector4()); }
    this.camera.far = cortes[n - 1]; this.pl = cortes.map(() => new Float64Array(24)); this.raio = new THREE.Vector3(0, -1, 0); this.piso = 0; this.px = 1e9; this.pz = 0; this.guarda = true; this.passe = false; this.fresca = this.dentro = this.fixo = false; this.faz = cortes.map(() => true); this.G = cortes.map(() => ({ c: new THREE.Vector3(), d: new THREE.Vector3(), r: 0, idade: 1e9, map: null })); this.faces = null;
  }
  // a sombra é o objeto arrastado na direção do sol até o chão mais baixo dos arredores: só interessa se esse rastro toca o pedaço da vista coberto pela cascata i
  alcanca(i, x, y, z, r, topo) {
    if (this.fixo) return true; // o que é guardado serve a qualquer lado para onde a câmera vire
    const p = this.pl[i], d = this.raio, L = Math.min(1200, Math.max(0, topo - this.piso) / Math.max(.02, -d.y)); r += 1;
    for (let k = 0; k < 24; k += 4) { const a = p[k] * x + p[k + 1] * y + p[k + 2] * z + p[k + 3], b = (p[k] * d.x + p[k + 1] * d.y + p[k + 2] * d.z) * L; if (a + (b > 0 ? b : 0) < -r) return false; } return true;
  }
  // para quem escolhe cópias paradas antes do desenho: nas cascatas guardadas só há o que escolher no quadro em que são refeitas
  cabe(i, x, y, z, r) { const f = this._frustums[i], g = i && this.guarda; if (r < f.min || g && !this.faz[i]) return false; for (const p of f.planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; return g || this.alcanca(i, x, y, z, r, y + r); }
  // o mesmo para o que é desenhado todo quadro por cima do que está guardado, como carro estacionado
  toca(i, x, y, z, r) { for (const p of this._frustums[i].planes) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r) return false; return this.alcanca(i, x, y, z, r, y + r); }
  vista(cam) { // guarda os planos da vista cortada em fatias, uma por cascata
    const e = cam.position; if (Math.hypot(e.x - this.px, e.z - this.pz) > 24) { this.px = e.x; this.pz = e.z; let m = 1e9; const R = this.camera.far + 40; for (let i = -R; i <= R; i += 24) for (let j = -R; j <= R; j += 24) m = Math.min(m, H(e.x + i, e.z + j)); this.piso = m - 4; }
    const P = VF.setFromProjectionMatrix(VM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes; cam.getWorldDirection(VD); const o = VD.dot(e);
    this.pl.forEach((p, i) => { const c = this._cascadeData[i]; for (let k = 0; k < 4; k++) { const q = P[k]; p.set([q.normal.x, q.normal.y, q.normal.z, q.constant], k * 4); } p.set([VD.x, VD.y, VD.z, -o - Math.max(0, c.x)], 16); p.set([-VD.x, -VD.y, -VD.z, o + c.y], 20); });
  }
  updateMatrices(light, cam) {
    if (!cam || this.dentro) return; const g0 = this.guarda; let feito = false; const n = this.cortes.length, sz = this.mapSize.x, m = 4 / sz, res = sz - 8, tx = 1 / cam.projectionMatrix.elements[0], ty = 1 / cam.projectionMatrix.elements[5], k2 = tx * tx + ty * ty;
    D.setFromMatrixPosition(light.matrixWorld).negate().normalize(); this.raio.copy(D); UP.set(0, 1, 0); if (Math.abs(D.y) > .99) UP.set(0, 0, 1); O.lookAt(Z0, D, UP); V.copy(O).transpose().multiply(cam.matrixWorld); let ini = cam.near;
    for (let i = 0; i < n; i++) {
      const fim = this.cortes[i], a = i ? this._cascadeData[i - 1].z : ini, fade = fim - .14 * (fim - ini), z = Math.min(fim, (a + fim) * .5 * (1 + k2));
      let r = Math.sqrt((fim - z) ** 2 + fim * fim * k2); r = Math.ceil(r * 4) / 4; const g = g0 && i ? this.G[i] : null; this.faz[i] = true;
      if (g) { // ainda serve a que está guardada?
        c.set(0, 0, -z).applyMatrix4(cam.matrixWorld).sub(g.c); const l = c.dot(g.d), fora = Math.sqrt(Math.max(0, c.lengthSq() - l * l)) + r - g.r; g.idade++; const velha = !feito && (g.idade > IDADE[i] || i > 1 && fora > -.03 * g.r); // a maior sai um pouco antes de precisar, num quadro em que a outra não sai
        if (!velha && fora <= 0 && r > g.r * .7 && Math.abs(l) < 14 && g.d.dot(D) > GIRO && g.map && g.map.width === sz) { this.faz[i] = false; const e = this._cascadeData[i]; e.set(a, fim, fade, e.w); ini = fim; continue; }
        feito = true; r = Math.ceil(r * FOLGA * 4) / 4; g.r = r; g.idade = 0; g.d.copy(D); g.c.set(0, 0, -z).applyMatrix4(cam.matrixWorld); }
      const t = 2 * r / res; // menor esfera que cobre a fatia: não muda ao girar a câmera, e o mapa anda de texel em texel
      this._viewports[i].set(i + m, m, 1 - 2 * m, 1 - 2 * m); this._cascadeData[i].set(i ? a : -1e10, fim, fade, t);
      c.set(0, 0, -z).applyMatrix4(V); c.x = Math.round(c.x / t) * t; c.y = Math.round(c.y / t) * t; const alto = r + 260; c.z = Math.round(c.z / 8) * 8 + alto; c.applyMatrix4(O);
      const q = this._cameras[i]; q.position.copy(c); q.quaternion.setFromRotationMatrix(O); q.left = q.bottom = -r; q.right = q.top = r; q.near = 1; q.far = alto + r + 16; q.coordinateSystem = this.camera.coordinateSystem; q._reversedDepth = this.camera.reversedDepth; q.updateProjectionMatrix(); q.updateMatrixWorld();
      this._updateMatrix(q, this._matrices[i], this._frustums[i], this._viewports[i]); ini = fim;
    }
    this.vista(cam);
  }
  getCamera(f = 0) { return this._cameras[this.faces ? this.faces[f] : f]; }
  getFrustum(f = 0) { return this._frustums[this.faces ? this.faces[f] : f]; }
  getViewport(f) { return this.so ? V4.set(this._viewports[0].x, this._viewports[0].y, this._viewports[0].z, this._viewports[0].w) : this._viewports[this.faces ? this.faces[f] : f]; }
  // entra no lugar do desenho de sombras do three e o chama por partes
  arma(R) {
    const M = R.shadowMap, tudo = M.render, S = this, gl = R.getContext(), limpa = R.clear, dono = { visible: true, layers: new THREE.Layers(), children: [] }, moveis = [];
    const passa = (l, cena, cam, faces, aoLimpar) => { S.faces = faces; S._viewportCount = faces.length; R.clear = aoLimpar || limpa; tudo.call(M, l, cena, cam); R.clear = limpa; S.faces = null; S._viewportCount = S.cortes.length; };
    const canto = (i, f) => { const s = S.mapSize.x; V4.set(i * s, 0, s, s); R.state.scissor(V4); R.state.setScissorTest(true); f(); R.state.setScissorTest(false); };
    M.render = function (l, cena, cam) {
      if (!M.enabled || !M.autoUpdate && !M.needsUpdate || !l.length) return;
      if (!S.guarda || !S.fresca || l.length !== 1) { S.faz.fill(true); for (const g of S.G) g.idade = 1e9; const a = S.guarda; S.guarda = false; tudo.call(M, l, cena, cam); S.guarda = a; return; }
      S.fresca = false; S.dentro = true; const n = S.cortes.length, sz = S.mapSize.x, mapa = S.map; if (!mapa || mapa.width !== sz * n) { S.dentro = false; for (const g of S.G) g.idade = 1e9; S.faz.fill(true); tudo.call(M, l, cena, cam); return; }
      moveis.length = 0; let paradas = null; if (S.faz.indexOf(true, 1) > 0) paradas = []; for (const o of cena.children) { if (o.visible === false) continue; if (o.isLote || !o.movel && (o.isInstancedMesh || o.isMesh && !o.matrixAutoUpdate)) paradas && o.castShadow && paradas.push(o); else if (o.isMesh ? o.castShadow : o.children.length) moveis.push(o); }
      for (let i = 1; i < n; i++) if (S.faz[i]) {
        const g = S.G[i]; if (g.map?.width !== sz) { g.map?.dispose(); if (g.copia) { g.copia.geometry.dispose(); g.copia.customDepthMaterial.dispose(); } const c = copia(i, sz); g.map = c.mapa; g.copia = c.o; }
        S.fixo = S.so = true; S.map = g.map; S._frameExtents.set(1, 1); dono.children = paradas; passa(l, dono, cam, [i]); S.map = mapa; S._frameExtents.set(n, 1); S.fixo = S.so = false;
      }
      // passe: tudo o que muda no mapa sai num passe só, da limpeza inteira ao último carro. Placa que pinta por blocos (Apple, celular) grava e relê o mapa a cada passe novo.
      // Desligado, cada faixa é copiada com blit, que abre outro passe
      const alvo = R.getRenderTarget(), face = R.getActiveCubeFace(), nivel = R.getActiveMipmapLevel(), P = S.passe; if (P) R.setRenderTarget(mapa); // já ligado, o three não troca de alvo entre as faixas
      passa(l, cena, cam, [0], P ? null : () => canto(0, () => limpa.call(R)));
      for (let i = 1; i < n; i++) {
        const g = S.G[i]; dono.children = moveis.filter(o => { const e = o.matrixWorld.elements, r = o.isMesh && o.geometry.boundingSphere?.radius || 9; const f = S._frustums[i]; for (const p of f.planes) if (p.normal.x * e[12] + p.normal.y * e[13] + p.normal.z * e[14] + p.constant < -r) return false; return S.alcanca(i, e[12], e[13], e[14], r, e[13] + r); });
        // a cópia sai todo quadro, mesmo sem nada andando ali: assim o mapa pode ser limpo inteiro, sem reler o do quadro anterior
        if (P) { dono.children.unshift(g.copia); passa(l, dono, cam, [i], () => { }); }
        else passa(l, dono, cam, [i], () => { const p = R.properties, D = p.get(mapa).__webglFramebuffer; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, p.get(g.map).__webglFramebuffer); gl.blitFramebuffer(0, 0, sz, sz, i * sz, 0, (i + 1) * sz, sz, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, D); });
      }
      if (P) { gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR_ATTACHMENT0]); R.setRenderTarget(alvo, face, nivel); } // só a profundidade é lida
      S.dentro = false;
    };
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
  // parede de costas para o sol (ou para a lua) já não recebe luz dele: nem consulta o mapa de sombra. Folha fica de fora, porque a luz passa por ela
  const L = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow('; if (!S.lights_fragment_begin.includes(L)) console.error('sombra: trecho não achado: ' + L);
  S.lights_fragment_begin = '#ifdef FOLHA_\n#define DE_FRENTE true\n#else\n#define DE_FRENTE dot( geometryNormal, directLight.direction ) > 0.0\n#endif\n' + S.lights_fragment_begin.replace(L, 'directLight.color *= ( directLight.visible && receiveShadow && DE_FRENTE ) ? getSunShadow(');
}
