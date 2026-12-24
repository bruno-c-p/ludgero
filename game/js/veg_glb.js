// Árvores modeladas no Blender (game/arv/*.bin, que são GLB com outro nome): lê o arquivo, monta os três níveis e os materiais que entram no lugar do tipo antigo em veg.js.
import { THREE, U, gunzip, solta, sobe, emFila, doArquivo, CRUA } from './core.js'; import { folha, folha2 } from './veg_luz.js'; import { campo, areas, assenta } from './veg_copa.js';
// tipo de veg.js -> arquivo, escala que deixa o tamanho igual ao do tipo antigo, raio do tronco e ganho de cor da folha
const LISTA = { rua: { arq: 'sibipiruna', k: .8, raio: .24, ganho: 1.25 }, jeriva: { arq: 'jeriva', k: 1, h: 10.4, raio: .17, ganho: 1.25 },
  ligustro: { arq: 'arvores', no: 'ligustro_', k: .8, raio: .17, ganho: 1.25 }, platano: { arq: 'arvores', no: 'platano_', k: .76, raio: .2, ganho: 1.25 }, figueira: { arq: 'arvores', no: 'figueira_', k: 1.15, raio: .8, ganho: 1.3 }, extremosa: { arq: 'arvores', no: 'extremosa_', k: .9, raio: .16, ganho: 1.15 } };
const PRONTAS = {};
const TIPO = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array, 5121: Uint8Array, 5120: Int8Array, 5122: Int16Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
export async function glb(url) {
  let b = (await gunzip(url)).buffer; const d = new DataView(b.slice(0, 20)), n = d.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n;
  const ler = i => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], T = TIPO[a.componentType], c = NC[a.type], ini = o + (v.byteOffset || 0) + (a.byteOffset || 0), tam = a.count * c, passo = v.byteStride; let q; if (passo && passo !== c * T.BYTES_PER_ELEMENT) { q = new T(tam); for (let k = 0; k < a.count; k++) q.set(new T(b.slice(ini + k * passo, ini + k * passo + c * T.BYTES_PER_ELEMENT)), k * c); } else q = new T(b.slice(ini, ini + tam * T.BYTES_PER_ELEMENT)); return new THREE.BufferAttribute(q, c, !!a.normalized); };
  const img = J.images.map(q => { const v = J.bufferViews[q.bufferView]; return new Blob([new Uint8Array(b, o + (v.byteOffset || 0), v.byteLength)], { type: q.mimeType }); }); // fechadas: quem abre é tex() ou mips()
  return { fecha() { b = null; }, extras: J.extras, nos: Object.fromEntries(J.nodes.map(q => [q.name, J.meshes[q.mesh].primitives[0]])), ler, img: Object.fromEntries(J.images.map((q, i) => [q.name, img[i]])) };
}
// mipmaps do recorte: mantêm a área coberta e puxam a cor da folha para fora dela, senão a copa some de longe ou ganha borda clara. A conta roda em mips_w.js, fora da linha principal
const OP = [], FILA = new Map(); let vez = 0;
export function mips(blob, q = 1) {
  const t = new THREE.DataTexture(null, 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.version = 0;
  emFila(async () => { const L = await niveis(await reduz(await createImageBitmap(blob, CRUA), q)); t.image = L[0]; t.mipmaps = L; t.needsUpdate = true; solta(t); sobe(); }); return t;
}
async function niveis(im) {
  const w = OP[vez % 2] ||= Object.assign(new Worker(new URL('./mips_w.js', import.meta.url)), { onmessage: e => { FILA.get(e.data.n)(e.data.L); FILA.delete(e.data.n); if (!FILA.size) { for (const o of OP) o.terminate(); OP.length = vez = 0; } } }), n = vez++;
  return new Promise((ok, ruim) => { FILA.set(n, ok); w.onerror = e => ruim(Error('mips: ' + e.message)); w.postMessage({ n, im }, [im]); });
}
export const tex = (blob, cor) => { const t = new THREE.Texture(); t.flipY = false; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return doArquivo(t, blob); };
const reduz = (im, q) => q ? im : createImageBitmap(im, { resizeWidth: im.width / 2, resizeHeight: im.height / 2, resizeQuality: 'high', premultiplyAlpha: 'none' });
// junta os nós pedidos numa geometria, com um grupo de material para cada um quando há mais de um
export function umaGeo(A, nomes) {
  const L = nomes.map(k => { const p = A.nos[k], a = p.attributes; return { p: A.ler(a.POSITION), n: A.ler(a.NORMAL), u: A.ler(a.TEXCOORD_0), v: A.ler(a.COLOR_0), i: A.ler(p.indices) }; }), nv = L.reduce((t, q) => t + q.p.count, 0), g = new THREE.BufferGeometry();
  for (const [k, nome, n] of [['p', 'position', 3], ['n', 'normal', 3], ['u', 'uv', 2], ['v', 'aV', 4]]) { // o arquivo vem compactado; aqui tudo vira float, menos a cor
    const cor = k === 'v', T = cor ? L[0].v.array.constructor : Float32Array, a = new T(nv * n); let o = 0; for (const q of L) { const b = q[k]; if (cor || !b.normalized) a.set(b.array, o); else { const v = b.array, k = b.itemSize, T = v.constructor, m = T === Int16Array ? 32767 : T === Uint16Array ? 65535 : T === Int8Array ? 127 : 255, sinal = T === Int16Array || T === Int8Array; for (let i = 0; i < b.count; i++) for (let c = 0; c < n; c++) { const x = v[i * k + c] / m; a[o + i * n + c] = sinal && x < -1 ? -1 : x; } } o += b.count * n; } g.setAttribute(nome, new THREE.BufferAttribute(a, n, cor && L[0].v.normalized)); }
  const ix = new Uint32Array(L.reduce((t, q) => t + q.i.count, 0)); let o = 0, b = 0; L.forEach((q, k) => { for (let i = 0; i < q.i.count; i++) ix[o + i] = q.i.array[i] + b; if (L.length > 1) g.addGroup(o, q.i.count, k); o += q.i.count; b += q.p.count; }); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g;
}
export async function carregaArvores(q) {
  const arqs = {}, abre = async arq => { const A = await glb(new URL('../arv/' + arq + '.bin', import.meta.url)); return { A, t: { fc: mips(A.img.folha_cor, q), fn: tex(A.img.folha_nor), fo: tex(A.img.folha_orm), cc: tex(A.img.casca_cor, 1), cn: tex(A.img.casca_nor), co: tex(A.img.casca_orm) } }; };
  await Promise.all(Object.entries(LISTA).map(async ([tipo, c]) => {
    const { A, t } = await (arqs[c.arq] ||= abre(c.arq)), geo = nivel => umaGeo(A, ['casca', 'folha'].map(k => (c.no || '') + nivel + '_' + k));
    const l = ['perto', 'medio', 'longe'].map(geo); l[0].computeBoundingBox(); const k = c.h ? c.h / l[0].boundingBox.max.y : c.k; for (const g of l) { g.scale(k, k, k); g.computeBoundingBox(); g.computeBoundingSphere(); }
    { const ini = l.map(g => { let m = 1e9; const x = g.index.array; for (let i = g.groups[1].start; i < x.length; i++) if (x[i] < m) m = x[i]; return m; }), ve = campo(areas(l[0], ini[0], .8)); l.forEach((g, i) => { assenta(g, ini[i], ve, tipo === 'jeriva' ? 1 : .2); const c = g.attributes.aV.array; for (let k = 3; k < c.length; k += 4) c[k] = i ? 0 : 255; }); } // aV.a diz se é a versão de perto
    const b = l[0].boundingBox;
    PRONTAS[tipo] = { l: [l[0], l[1], l[2], l[2]], w: 2 * Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z), h: b.max.y, raio: c.raio, arv: true, ganho: c.ganho, palma: tipo === 'jeriva', t };
  })); for (const a of Object.values(arqs)) (await a).A.fecha();
}
export const arvoreGLB = tipo => PRONTAS[tipo];
const VB = `vec3 ip=instanceMatrix[3].xyz; vIp=vec3(ip.xz,distance(ip.xz,cameraPosition.xz)); vV=aV; vAl=position.y*length(instanceMatrix[1].xyz);
  { float fa=ip.x*.13+ip.z*.17,y=max(position.y,0.),v=uWind*(.55+.45*sin(uTime*.37+ip.x*.021+ip.z*.017)),tr=y*y*.0011*v; transformed.x+=tr*(.6+sin(uTime*1.1+fa)); transformed.z+=tr*.6*sin(uTime*.83+fa*1.7);
    float b=aV.g*v,f=aV.b; transformed+=vec3(sin(uTime*1.9+fa+f*23.),sin(uTime*2.3+f*31.)*.6,cos(uTime*1.7+f*17.))*b*.06+vec3(sin(uTime*6.3+f*61.+uv.x*7.),cos(uTime*7.1+f*47.),sin(uTime*5.7+uv.y*9.))*b*.012; }`;
const VP = 'attribute vec4 aV; varying vec4 vV; varying vec3 vIp; varying float vAl;', FP = 'varying vec4 vV; varying vec3 vIp; varying float vAl; uniform vec2 uR; uniform sampler2D tN,tO; vec3 orm;', SOME = 'float pf=smoothstep(uR.y-12.,uR.y,vIp.z); if(pf>0.&&ign(gl_FragCoord.xy)<pf) discard; pf=smoothstep(uR.x-6.,uR.x,vIp.z);';
export function materiaisGLB(A, uR) {
  const casca = folha({ map: A.t.cc, roughness: .9 }, { key: 'arvC', u: { uR, tN: { value: A.t.cn }, tO: { value: A.t.co } }, vp: VP, vb: VB, fp: FP + ' float cal=0.;',
    fc: `${SOME} if(vV.a>.5?pf>=.5:pf<.5) discard; gFol=0.; gCA=1.; orm=texture2D(tO,vMapUv).rgb; vec4 nz=texture2D(uNoise,vWP.xz*.31+vWP.y*.17); diffuseColor.rgb*=mix(.4,1.,orm.r)*mix(.55,1.,vV.r)*(.8+.4*nz.r);
      cal=step(distance(vIp.xy,vec2(10.,-30.)),95.)*smoothstep(.02,-.02,vAl-1.12-.05*nz.a); if(cal>0.){ cal*=smoothstep(.10,.30,orm.r*.4+nz.a*.35+min(vAl,.6)*.3); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.63,.58)*(.72+.38*nz.b)*mix(.6,1.,orm.r)*mix(.6,1.,smoothstep(.0,.35,vAl)),cal*.94); }`,
    fr: 'roughnessFactor=orm.g*(1.-.35*uWet);', fn: 'normal=nmap(normalize(vNormal),vec2(vMapUv.x,-vMapUv.y),(texture2D(tN,vMapUv).xy*2.-1.)*vec2(1.,-1.)*1.2*(1.-.5*cal));' });
  const fol = folha2({ map: A.t.fc, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .6, envMapIntensity: .9 }, { key: 'arvF' + (A.palma ? 'P' : ''), u: { uR, tN: { value: A.t.fn }, tO: { value: A.t.fo }, uGan: { value: A.ganho } }, vp: VP, vb: VB, fp: FP + ' uniform float uGan;',
    fc: `${SOME} pf=clamp((pf-vV.b*.8)*5.,0.,1.); if(vV.a<.5) pf=1.-pf; if(pf>.95) discard; /* um cartão some e outro nasce de cada vez, cada um no seu metro */ vec4 q=texture2D(map,vMapUv,-.8); q.a*=(1.-.5*pf)*placa();${A.palma ? ' { float x_=abs(vMapUv.x-.2515); if(vMapUv.x<.48&&vMapUv.y>.5&&vMapUv.y<.87){ float s_=(vMapUv.y+1.35*x_)*84.,f_=fwidth(s_); s_=abs(fract(s_)-.5)*2.; q.a*=1.-(1.-smoothstep(.30,.30+max(f_,.12),s_))*smoothstep(.004,.035,x_)*(1.-smoothstep(.35,.9,f_))*.75; } } /* vão entre os folíolos */' : ''} diffuseColor=vec4(q.rgb*uGan,nitida(q.a)); if(diffuseColor.a<.03) discard; orm=texture2D(tO,vMapUv).rgb; gCopa=1.; gCA=vV.r*mix(1.,orm.r,.6); diffuseColor.rgb=tinta(diffuseColor.rgb*manchas(vV.b),vIp.xy);`,
    fr: 'roughnessFactor=mix(.5,orm.g,.7)*(1.-.35*uWet);', fl: 'reflectedLight.indirectSpecular*=0.;',
    fn: 'normal=normalize(vNormal); gLf=viraFolha(texture2D(tN,vMapUv).xyz,vMapUv,normal); normal=normalize(normal+gLf*.25); gEsp=.5; gTr=orm.b*1.35; gBri=1.-smoothstep(25.,45.,vIp.z);' });
  return { perto: [casca, fol], sombra: [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial({ map: A.t.fc, alphaTest: .5, side: THREE.DoubleSide })],
    forno: nr => [0, 1].map(f => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: f ? A.t.fc : A.t.cc } }, vertexShader: 'attribute vec4 aV;varying vec2 u;varying vec3 n;varying float a;void main(){u=uv;n=normal;a=aV.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D m;varying vec2 u;varying vec3 n;varying float a;void main(){vec4 t=texture2D(m,u);${f ? `if(t.a<.45)discard;t.rgb*=${A.ganho.toFixed(2)};` : 't.rgb*=mix(.5,1.,a);'}gl_FragColor=${nr ? `vec4(normalize(n).xz/sqrt(8.*max(normalize(n).y,-.97)+8.)+.5,${f ? '.3+.7*a' : '0.'},1.)` : 'vec4(sqrt(min(t.rgb,vec3(1.))),1.)'};}` })) };
}
