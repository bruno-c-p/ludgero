// Fachadas em volta da praça modeladas no Blender (pipeline/fachadas -> game/arv/fachadas.bin). Cada prédio tem casca própria e peças repetidas (janela, porta, ar-condicionado),
// que aqui viram uma malha só por nível. O mapa de cada prédio guarda sombra de canto (R), escorrido (G) e encardido (B). O vidro continua no material antigo, com a luz da noite.
import { THREE, std, U } from './core.js'; import { glb } from './veg_glb.js'; import { porte } from './porte.js'; import { maciça } from './corpo.js';
let ARQ, MAT, LM; const VIVAS = [];
// o arquivo vem comprimido (gzip): abre aqui e entrega ao leitor comum por um endereço temporário
export const carregaFachadas = async () => { const r = await fetch(new URL('../arv/fachadas.bin', import.meta.url)); if (!r.ok) throw Error('fachadas.bin ' + r.status); const u = URL.createObjectURL(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).blob()); ARQ = await glb(u); URL.revokeObjectURL(u); };
export const fachada = n => ARQ?.extras[n];
function material() {
  const N = Object.keys(ARQ.extras), T = ARQ.img[N[0]].width, d = new Uint8Array(T * T * 4 * N.length), c = new OffscreenCanvas(T, T).getContext('2d', { willReadFrequently: true });
  N.forEach((n, i) => { c.drawImage(ARQ.img[n], 0, 0); d.set(c.getImageData(0, 0, T, T).data, i * T * T * 4); ARQ.extras[n].camada = i; ARQ.img[n].close(); });
  LM = new THREE.DataArrayTexture(d, T, T, N.length); LM.generateMipmaps = true; LM.minFilter = THREE.LinearMipmapLinearFilter; LM.magFilter = THREE.LinearFilter; LM.anisotropy = 4; LM.needsUpdate = true;
  return std({ roughness: .9, side: THREE.DoubleSide, shadowSide: THREE.BackSide }, { key: 'fachada', u: { tLm: { value: LM } }, vp: 'attribute vec4 aC,aL; varying vec4 vC; varying vec2 vF,vU; flat varying vec2 vK;', vb: 'vC=aC; vF=uv; vU=aL.xy; vK=aL.zw;',
    fp: '#define PAREDE_\nvarying vec4 vC; varying vec2 vF,vU; flat varying vec2 vK; uniform mediump sampler2DArray tLm; vec2 mU=vec2(0.),mV=vec2(0.); float gR=.8,gM=0.; vec3 gE=vec3(0.);',
    fc: `int K=int(vK.y+.5); vec3 c=vC.rgb*vC.rgb,lm=texture(tLm,vec3(vU,max(vK.x,0.))).rgb; if(vK.x<-.5) lm=vec3(1.,0.,0.); float ao=vC.a*lm.r,mo=1.; mU=vec2(vF.x,-vF.y);
vec4 nz=texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y)*.07),nz2=texture2D(uNoise,vec2(vWP.x-vWP.z,vWP.y)*.41);
if(K==0){ escR(27,mU); c*=mix(vec3(1.),rel(27),.75)*(.95+.09*nz.r); mV=(mB.xy*2.-1.)*1.1; mo=mix(1.,mB.b,.8); gR=mix(.8,1.,mA.a); }
else if(K==1){ escR(15,mU); c*=rel(15)*(.86+.24*nz.r); mV=(mB.xy*2.-1.)*1.2; mo=mix(1.,mB.b,.8); gR=mix(.75,1.,mA.a); }
else if(K==2){ mU*=.5435; esc(16,mU); vec3 k=mA.rgb; float l=dot(k,vec3(.35,.5,.15)); k=mix(vec3(l)*vec3(1.55,.80,.52),k,.55)*1.75; c*=k*(.8+.36*nz.r); mV=(mB.xy*2.-1.)*1.2; mo=mix(1.,mB.b,.7); gR=mix(.8,1.,mA.a); }
else if(K==3){ c*=.93+.12*nz2.r; gM=.3; gR=.36+.12*nz.r; }
else if(K==4){ esc(18,mU); c*=mix(vec3(1.),rel(18),.7); gR=.3; }
else if(K==5){ c*=.94+.1*nz2.r; gR=.42; }
else if(K==6){ mU=vF.yx; esc(21,mU); c*=mix(vec3(1.),rel(21),.7); mV=(mB.xy*2.-1.)*.8; mo=mix(1.,mB.b,.7); gR=mix(.4,.75,mA.a); }
else if(K==7){ esc(19,mU); c*=rel(19); mV=(mB.xy*2.-1.); mo=mix(1.,mB.b,.8); gR=.3; }
else if(K==8){ esc(13,mU); vec3 k=rel(13); c*=mix(vec3(dot(k,vec3(.33))),k,.35); mV=(mB.xy*2.-1.)*1.5; mo=mix(1.,mB.b,.9); gR=.9; }
else if(K==9){ escR(12,mU); c*=mix(vec3(1.),rel(12),.8)*(.8+.35*nz.r); mV=(mB.xy*2.-1.)*.8; gR=.95; }
else if(K==10){ esc(22,mU); c*=mix(vec3(1.),rel(22),.5); gM=.55; gR=.42+.15*nz2.r; }
else if(K==11){ gE=c*uNight*7.; }
else if(K==12){ gM=.35; gR=.07; }
else if(K==16){ esc(14,mU); c*=mix(vec3(dot(rel(14),vec3(.33))),rel(14),.6)*(.9+.2*nz.r); mV=(mB.xy*2.-1.)*1.3; mo=mix(1.,mB.b,.85); gR=.88; }
else if(K==15){ escR(27,mU); c*=mix(vec3(1.),rel(27),.75)*(.95+.09*nz.r); mV=(mB.xy*2.-1.)*1.1; mo=mix(1.,mB.b,.8); gR=mix(.8,1.,mA.a);
  float n=texture2D(uNoise,vF*vec2(.31,.43)).r*.55+texture2D(uNoise,vF*1.7+.3).g*.3+texture2D(uNoise,vF*6.1).b*.15,q=n+lm.b*.26-.735,e=smoothstep(0.,.018,q); /* tinta que solta e mostra o cimento */
  c=mix(c*(1.+.10*smoothstep(-.03,0.,q)*(1.-e)),vec3(.36,.345,.32)*(.75+.5*nz2.r),e*.9); mV+=vec2(dFdx(e),-dFdy(e))*-.8; gR=mix(gR,1.,e); }
else gR=.85;
{ float es=1.-texture(uPm,vec3(vec2(mU.x*.83,mU.y*.17)/(K==2?.5435:1.)*.6,29.)).g,s=clamp(lm.g*(.42+2.6*es+.35*nz2.g),0.,1.); c*=mix(vec3(1.),vec3(.40,.385,.35),s*.6);
  float d=smoothstep(.10,.95,lm.b*.85+(nz2.r-.5)*.4*step(.02,lm.b)); c=mix(c,c*(K==2?vec3(.42,.46,.36):vec3(.27,.26,.215)),d*(K==2?.7:.85)); gR=mix(gR,.95,max(s,d)*(K==4?.6:.9)); }
diffuseColor.rgb=c*mo*mix(.30,1.,ao); if(!gl_FrontFacing) diffuseColor.rgb*=.35;`,
    fr: 'roughnessFactor=mix(gR,gR*.55,uWet*.7);', fm: 'metalnessFactor=gM;', fn: 'if(dot(mV,mV)>0.) normal=nmap(normal,mU,mV);', fe: 'totalEmissiveRadiance+=gE;', fl: 'reflectedLight.indirectDiffuse*=mix(.42,1.,ao); reflectedLight.indirectSpecular*=mix(.25,1.,ao);' });
}
const V = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4();
// junta casca e peças de um nível, já no lugar do mundo
function monta(e, nv, m, lo) {
  const pedaços = []; for (const [k, cx] of Object.entries(nv.caixas)) { const p = ARQ.nos[nv.nome + '_' + k], a = p.attributes, g = { P: ARQ.ler(a.POSITION).array, N: ARQ.ler(a.NORMAL).array, U: ARQ.ler(a.TEXCOORD_0).array, L: ARQ.ler(a.TEXCOORD_1).array, C: ARQ.ler(a.COLOR_0).array, I: ARQ.ler(p.indices).array, cx }; for (const u of k === 'casca' ? [null] : nv.usos[k]) pedaços.push([g, u]); }
  let nv_ = 0, ni = 0; for (const [g] of pedaços) { nv_ += g.P.length / 4; ni += g.I.length; }
  const P = new Float32Array(nv_ * 3), N = new Int8Array(nv_ * 4), T = new Float32Array(nv_ * 2), C = new Uint8Array(nv_ * 4), L = new Float32Array(nv_ * 4), I = new Uint32Array(ni); let o = 0, q = 0;
  for (const [g, u] of pedaços) {
    if (u) M4.set(u[0], u[3], u[6], u[9], u[1], u[4], u[7], u[10], u[2], u[5], u[8], u[11], 0, 0, 0, 1), M5.multiplyMatrices(m, M4); else M5.copy(m); const n = g.P.length / 4, c = g.cx, E = M5.elements;
    for (let i = 0; i < n; i++) { const j = o + i; V.set(c[0] + g.P[i * 4] / 65535 * c[3], c[1] + g.P[i * 4 + 1] / 65535 * c[4], c[2] + g.P[i * 4 + 2] / 65535 * c[5]).applyMatrix4(M5); P[j * 3] = V.x; P[j * 3 + 1] = V.y; P[j * 3 + 2] = V.z; const x = g.N[i * 4], y = g.N[i * 4 + 1], z = g.N[i * 4 + 2]; N[j * 4] = E[0] * x + E[4] * y + E[8] * z; N[j * 4 + 1] = E[1] * x + E[5] * y + E[9] * z; N[j * 4 + 2] = E[2] * x + E[6] * y + E[10] * z; T[j * 2] = g.U[i * 2] / 512; T[j * 2 + 1] = g.U[i * 2 + 1] / 512; const a = g.L[i * 2], b = g.L[i * 2 + 1]; L[j * 4] = a / 65535; L[j * 4 + 1] = b / 65535; L[j * 4 + 2] = a || b ? e.camada : -1; L[j * 4 + 3] = g.N[i * 4 + 3]; }
    C.set(g.C, o * 4); for (let i = 0; i < g.I.length; i++) I[q + i] = g.I[i] + o; o += n; q += g.I.length;
  }
  const g = new THREE.BufferGeometry(); for (const [k, a, n, z] of [['position', P, 3], ['normal', N, 4, 1], ['uv', T, 2], ['aC', C, 4, 1], ['aL', L, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, n, !!z)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
export function poeFachada(scene, nome, m) {
  MAT ||= material(); const e = ARQ.extras[nome], v = { cx: null, ms: [] };
  for (const q of [1, 0]) { const g = monta(e, { ...e.nivel[q], nome: nome + q }, m), o = porte(new THREE.Mesh(g, MAT)); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.visible = !q; scene.add(o); v.ms.push(o); v.cx = g.boundingBox; }
  maciça(v.ms[1]); /* corpo e câmera batem na versão média */ VIVAS.push(v); return e;
}
export function veFachadas(p, q) { for (const v of VIVAS) { const d = v.cx.distanceToPoint(p), a = d < [16, 34, 55][q] + (v.ms[0].visible ? 3 : 0); v.ms[0].visible = a; v.ms[1].visible = !a; } }
