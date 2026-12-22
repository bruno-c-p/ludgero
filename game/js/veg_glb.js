// Árvores modeladas no Blender (game/arv/*.bin, que são GLB com outro nome): lê o arquivo, monta os três níveis e os materiais que entram no lugar do tipo antigo em veg.js.
import { THREE, U } from './core.js'; import { folha } from './veg_luz.js';
// tipo de veg.js -> arquivo, escala que deixa o tamanho igual ao do tipo antigo, raio do tronco e ganho de cor da folha
const LISTA = { rua: { arq: 'sibipiruna', k: .8, raio: .24, ganho: 1.25 }, jeriva: { arq: 'jeriva', k: 1, h: 10.4, raio: .17, ganho: 1.25 },
  ligustro: { arq: 'arvores', no: 'ligustro_', k: .8, raio: .17, ganho: 1.25 }, platano: { arq: 'arvores', no: 'platano_', k: .76, raio: .2, ganho: 1.25 }, figueira: { arq: 'arvores', no: 'figueira_', k: 1.15, raio: .8, ganho: 1.3 }, extremosa: { arq: 'arvores', no: 'extremosa_', k: .9, raio: .16, ganho: 1.15 } };
const PRONTAS = {};
const TIPO = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array, 5120: Int8Array, 5122: Int16Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
export async function glb(url) {
  const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); const b = await r.arrayBuffer(), d = new DataView(b), n = d.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n;
  const ler = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], T = TIPO[a.componentType], c = NC[a.type], ini = o + (v.byteOffset || 0) + (a.byteOffset || 0), tam = a.count * c, passo = v.byteStride; let q; if (passo && passo !== c * T.BYTES_PER_ELEMENT) { q = new T(tam); for (let k = 0; k < a.count; k++) q.set(new T(b.slice(ini + k * passo, ini + k * passo + c * T.BYTES_PER_ELEMENT)), k * c); } else q = new T(b.slice(ini, ini + tam * T.BYTES_PER_ELEMENT)); return new THREE.BufferAttribute(q, c, !!a.normalized); };
  const img = await Promise.all(J.images.map(async q => { const v = J.bufferViews[q.bufferView]; return createImageBitmap(new Blob([new Uint8Array(b, o + (v.byteOffset || 0), v.byteLength)], { type: q.mimeType }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }));
  return { extras: J.extras, nos: Object.fromEntries(J.nodes.map(q => [q.name, J.meshes[q.mesh].primitives[0]])), ler, img: Object.fromEntries(J.images.map((q, i) => [q.name, img[i]])) };
}
// mipmaps do recorte: mantêm a área coberta e puxam a cor da folha para fora dela, senão a copa some de longe ou ganha borda clara
export function mips(im) {
  let w = im.width, h = im.height; const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); let D = Float32Array.from(g.getImageData(0, 0, w, h).data); const N = [{ D, w, h }]; let alvo = 0; for (let i = 3; i < D.length; i += 4) alvo += D[i] > 127; alvo /= D.length / 4;
  while (w > 1 && h > 1) { const X = w >> 1, Y = h >> 1, E = new Float32Array(X * Y * 4); for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const o = (y * X + x) * 4; let A = 0; for (let j = 0; j < 4; j++) { const q = ((y * 2 + (j >> 1)) * w + x * 2 + (j & 1)) * 4, a = D[q + 3]; A += a; for (let k = 0; k < 3; k++) E[o + k] += D[q + k] * a; } if (A > 0) for (let k = 0; k < 3; k++) E[o + k] /= A; E[o + 3] = A / 4; } D = E; w = X; h = Y; N.push({ D, w, h }); }
  for (let l = N.length - 2; l >= 0; l--) { const f = N[l], p = N[l + 1]; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const o = (y * f.w + x) * 4, a = Math.min(1, f.D[o + 3] / 60); if (a < 1) { const q = ((y >> 1) * p.w + (x >> 1)) * 4; for (let k = 0; k < 3; k++) f.D[o + k] = f.D[o + k] * a + p.D[q + k] * (1 - a); } } }
  const L = N.map(({ D, w, h }) => { let e = 1; if (w >= 16 && w < N[0].w) { let a = .5, b = 4; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; let n = 0; for (let j = 3; j < D.length; j += 4) n += D[j] * m > 127; n / D.length * 4 < alvo ? a = m : b = m; } e = a; } const F = new Uint8Array(D.length); for (let j = 0; j < F.length; j++) F[j] = Math.min(255, (j & 3) === 3 ? D[j] * e : D[j]); return { data: F, width: w, height: h }; });
  const t = new THREE.DataTexture(L[0].data, L[0].width, L[0].height); t.mipmaps = L; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}
export const tex = (im, cor) => { const t = new THREE.Texture(im); t.flipY = false; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; };
const reduz = (im, q) => q ? im : createImageBitmap(im, { resizeWidth: im.width / 2, resizeHeight: im.height / 2, resizeQuality: 'high', premultiplyAlpha: 'none' });
// junta os nós pedidos numa geometria, com um grupo de material para cada um quando há mais de um
export function umaGeo(A, nomes) {
  const L = nomes.map(k => { const p = A.nos[k], a = p.attributes; return { p: A.ler(a.POSITION), n: A.ler(a.NORMAL), u: A.ler(a.TEXCOORD_0), v: A.ler(a.COLOR_0), i: A.ler(p.indices) }; }), nv = L.reduce((t, q) => t + q.p.count, 0), g = new THREE.BufferGeometry();
  for (const [k, nome, n] of [['p', 'position', 3], ['n', 'normal', 3], ['u', 'uv', 2], ['v', 'aV', 4]]) { // o arquivo vem compactado; aqui tudo vira float, menos a cor
    const cor = k === 'v', T = cor ? L[0].v.array.constructor : Float32Array, a = new T(nv * n); let o = 0; for (const q of L) { const b = q[k]; if (cor || !b.normalized) a.set(b.array, o); else for (let i = 0; i < b.count; i++) for (let c = 0; c < n; c++) a[o + i * n + c] = b.getComponent(i, c); o += b.count * n; } g.setAttribute(nome, new THREE.BufferAttribute(a, n, cor && L[0].v.normalized)); }
  const ix = new Uint32Array(L.reduce((t, q) => t + q.i.count, 0)); let o = 0, b = 0; L.forEach((q, k) => { for (let i = 0; i < q.i.count; i++) ix[o + i] = q.i.array[i] + b; if (L.length > 1) g.addGroup(o, q.i.count, k); o += q.i.count; b += q.p.count; }); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
export async function carregaArvores(q) {
  const arqs = {}, abre = async arq => { const A = await glb(new URL('../arv/' + arq + '.bin', import.meta.url)); return { A, t: { fc: mips(await reduz(A.img.folha_cor, q)), fn: tex(A.img.folha_nor), fo: tex(A.img.folha_orm), cc: tex(A.img.casca_cor, 1), cn: tex(A.img.casca_nor), co: tex(A.img.casca_orm) } }; };
  await Promise.all(Object.entries(LISTA).map(async ([tipo, c]) => {
    const { A, t } = await (arqs[c.arq] ||= abre(c.arq)), geo = nivel => umaGeo(A, ['casca', 'folha'].map(k => (c.no || '') + nivel + '_' + k));
    const l = ['perto', 'medio', 'longe'].map(geo); l[0].computeBoundingBox(); const k = c.h ? c.h / l[0].boundingBox.max.y : c.k; for (const g of l) { g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere(); } const b = l[0].boundingBox;
    PRONTAS[tipo] = { l: [l[0], l[1], l[2], l[2]], w: 2 * Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z), h: b.max.y, raio: c.raio, arv: true, ganho: c.ganho, t };
  }));
}
export const arvoreGLB = tipo => PRONTAS[tipo];
const VB = `vec3 ip=instanceMatrix[3].xyz; vIp=vec3(ip.xz,distance(ip.xz,cameraPosition.xz)); vV=aV; vAl=position.y*length(instanceMatrix[1].xyz);
  { float fa=ip.x*.13+ip.z*.17,y=max(position.y,0.),v=uWind*(.55+.45*sin(uTime*.37+ip.x*.021+ip.z*.017)),tr=y*y*.0011*v; transformed.x+=tr*(.6+sin(uTime*1.1+fa)); transformed.z+=tr*.6*sin(uTime*.83+fa*1.7);
    float b=aV.g*v,f=aV.b; transformed+=vec3(sin(uTime*1.9+fa+f*23.),sin(uTime*2.3+f*31.)*.6,cos(uTime*1.7+f*17.))*b*.06+vec3(sin(uTime*6.3+f*61.+uv.x*7.),cos(uTime*7.1+f*47.),sin(uTime*5.7+uv.y*9.))*b*.012; }`;
const VP = 'attribute vec4 aV; varying vec4 vV; varying vec3 vIp; varying float vAl;', FP = 'varying vec4 vV; varying vec3 vIp; varying float vAl; uniform vec2 uR; uniform sampler2D tN,tO; vec3 orm;', SOME = 'float pf=smoothstep(uR.y-12.,uR.y,vIp.z); if(pf>0.&&ign(gl_FragCoord.xy)<pf) discard;';
export function materiaisGLB(A, uR) {
  const casca = folha({ map: A.t.cc, roughness: .9 }, { key: 'arvC', u: { uR, tN: { value: A.t.cn }, tO: { value: A.t.co } }, vp: VP, vb: VB, fp: FP + ' float cal=0.;',
    fc: `${SOME} gFol=0.; gCA=1.; orm=texture2D(tO,vMapUv).rgb; vec4 nz=texture2D(uNoise,vWP.xz*.31+vWP.y*.17); diffuseColor.rgb*=mix(.4,1.,orm.r)*mix(.55,1.,vV.r)*(.8+.4*nz.r);
      cal=step(distance(vIp.xy,vec2(10.,-30.)),95.)*smoothstep(.02,-.02,vAl-1.12-.05*nz.a); if(cal>0.){ cal*=smoothstep(.10,.30,orm.r*.4+nz.a*.35+min(vAl,.6)*.3); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.63,.58)*(.72+.38*nz.b)*mix(.6,1.,orm.r)*mix(.6,1.,smoothstep(.0,.35,vAl)),cal*.94); }`,
    fr: 'roughnessFactor=orm.g*(1.-.35*uWet);', fn: 'normal=nmap(normalize(vNormal),vec2(vMapUv.x,-vMapUv.y),(texture2D(tN,vMapUv).xy*2.-1.)*vec2(1.,-1.)*1.2*(1.-.5*cal));' });
  const fol = folha({ map: A.t.fc, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .6, envMapIntensity: .9 }, { key: 'arvF', u: { uR, tN: { value: A.t.fn }, tO: { value: A.t.fo }, uGan: { value: A.ganho } }, vp: VP, vb: VB, fp: FP + ' uniform float uGan;',
    fc: `${SOME} vec4 q=texture2D(map,vMapUv,-.8); diffuseColor=vec4(q.rgb*uGan,nitida(q.a)); if(diffuseColor.a<.03) discard; orm=texture2D(tO,vMapUv).rgb; gCA=mix(vV.r,1.,.12)*mix(1.,orm.r,.6); diffuseColor.rgb*=mix(vec3(.80,.94,1.),vec3(1.10,1.02,.88),h21(vec2(vV.b*91.,vV.b*37.)))*(.82+.34*h21(vec2(vV.b*53.,7.)));`,
    fr: 'roughnessFactor=mix(.5,orm.g,.7)*(1.-.35*uWet);', fl: 'reflectedLight.indirectSpecular*=0.; reflectedLight.indirectDiffuse*=vec3(1.25,1.32,1.1);',
    fn: `{ vec3 a=dFdx(vWP),b=dFdy(vWP); vec2 du=dFdx(vMapUv),dv=dFdy(vMapUv); vec3 gg=normalize(cross(a,b)); if(dot(gg,cameraPosition-vWP)<0.) gg=-gg; vec3 T=a*dv.y-b*du.y,B=b*du.x-a*dv.x; float dt=du.x*dv.y-dv.x*du.y; T=normalize(T*sign(dt)+1e-9); B=normalize(B*sign(dt)+1e-9); vec3 t=texture2D(tN,vMapUv).xyz*2.-1.,nl=normalize(T*t.x-B*t.y+gg*t.z); normal=normalize(vNormal); gLf=normalize((viewMatrix*vec4(nl,0.)).xyz+normal*.35); normal=normalize(normal+gLf*.35); gEsp=.7; gTr=orm.b*1.7; }` });
  return { perto: [casca, fol], sombra: [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial({ map: A.t.fc, alphaTest: .5, side: THREE.DoubleSide })],
    forno: nr => [0, 1].map(f => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: f ? A.t.fc : A.t.cc } }, vertexShader: 'attribute vec4 aV;varying vec2 u;varying vec3 n;varying float a;void main(){u=uv;n=normal;a=aV.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D m;varying vec2 u;varying vec3 n;varying float a;void main(){vec4 t=texture2D(m,u);${f ? `if(t.a<.45)discard;t.rgb*=${A.ganho.toFixed(2)}*mix(a,1.,.35);` : 't.rgb*=mix(.5,1.,a);'}gl_FragColor=${nr ? `vec4(normalize(n).xz/sqrt(8.*max(normalize(n).y,-.97)+8.)+.5,${f}.,1.)` : 'vec4(sqrt(min(t.rgb,vec3(1.))),1.)'};}` })) };
}
