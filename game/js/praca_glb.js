// Objetos e canteiros da praça modelados no Blender (game/arv/objetos.bin e canteiro.bin). Cada peça é uma malha repetida, com versão de perto e versão média.
import { THREE, std } from './core.js'; import { folha } from './veg_luz.js'; import { glb, mips, tex, umaGeo } from './veg_glb.js'; import { GIN } from './vida_praca.js';
let ARQ; export const carregaPraca = async () => { const [o, c] = await Promise.all(['objetos', 'canteiro'].map(k => glb(new URL('../arv/' + k + '.bin', import.meta.url)))); ARQ = { o, c }; };
const PLANTAS = ['buxinho', 'azaleia', 'agapanto', 'estrelitzia'], VIVAS = [], PER = { letreiro: 40, torre_tubo: 38, torre_reta: 38, balanco: 30, lagarta: 30 };
const BASE = 'varying vec4 vV; uniform sampler2D tN,tO; vec3 orm;', VP = 'attribute vec4 aV; varying vec4 vV; varying vec3 vL;';
function materiais() {
  const { o, c } = ARQ, u = { tN: { value: tex(o.img.objetos_nor) }, tO: { value: tex(o.img.objetos_orm) } }, map = tex(o.img.objetos_cor, 1), nz = 'vec4 nz=texture2D(uNoise,vWP.xz*.23+vWP.y*.31);';
  // luz = 2: aparelho da academia; quem está nele mexe os pêndulos (w 1) ou a alavanca (w 2)
  const peca = luz => std({ map, roughness: .7 }, { key: 'pcobj' + luz, u: { ...u, uGin: { value: GIN.v } }, vp: VP + (luz > 1 ? 'uniform vec4 uGin[3];' : ''), vb: 'vV=aV; vL=position;' + (luz > 1 ? 'for(int i=0;i<3;i++) if(uGin[i].w>.5&&distance(instanceMatrix[3].xz,uGin[i].xy)<.3){ float g=0.; vec2 e=vec2(1.18,0.); if(uGin[i].w<1.5){ if(abs(position.x)>.205&&position.y>.2) g=-sign(position.x)*(uGin[i].z-sign(position.x)*.378*sign(position.x)); } else { e=vec2(1.42,.03); if(abs(position.x)>.09&&position.y>.95&&position.y<1.47&&position.z<.55) g=uGin[i].z; } float c=cos(g),s=sin(g); vec2 r=transformed.yz-e; transformed.yz=e+vec2(c*r.x-s*r.y,s*r.x+c*r.y); }' : ''), fp: BASE + 'varying vec3 vL; vec3 gE=vec3(0.);', fc: `orm=texture2D(tO,vMapUv).rgb; ${nz} diffuseColor.rgb*=mix(.45,1.,vV.r*orm.r)*(.86+.28*nz.g); ${luz === 1 ? 'if(vL.y>3.26&&vL.y<3.59&&abs(abs(vL.x)-.44)<.15&&orm.b<.3) gE=vec3(1.,.80,.52)*uNight*5.*step(.35,diffuseColor.g);' : ''}`, fr: 'roughnessFactor=orm.g*mix(.88,1.1,nz.r)*(1.-.45*uWet);', fm: 'metalnessFactor=orm.b*.85;', fn: 'normal=nmap(normalize(vNormal)*(gl_FrontFacing?1.:-1.),vec2(vMapUv.x,-vMapUv.y),(texture2D(tN,vMapUv).xy*2.-1.)*vec2(1.,-1.));', fe: 'totalEmissiveRadiance+=gE;' });
  const fc = mips(c.img.folha_cor), planta = folha({ map: fc, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .6, envMapIntensity: .9 }, { key: 'pcfol', u: { tN: { value: tex(c.img.folha_nor) }, tO: { value: tex(c.img.folha_orm) } }, vp: VP, vb: 'vV=aV; vL=position; { vec3 ip=instanceMatrix[3].xyz; float b=aV.g*uWind; transformed+=vec3(sin(uTime*2.1+ip.x+aV.b*19.),0.,cos(uTime*1.8+ip.z+aV.b*23.))*b*.03; }', fp: BASE + 'varying vec3 vL;',
    fc: 'vec4 q=texture2D(map,vMapUv,-.6); { float az=smoothstep(.0,.12,q.b-max(q.g,q.r*.9)); q.rgb=mix(q.rgb,vec3(dot(q.rgb,vec3(.3,.5,.2)))*vec3(1.05,1.,1.5)*1.25,az*.5); } diffuseColor=vec4(q.rgb*1.2,nitida(q.a)); if(diffuseColor.a<.03) discard; orm=texture2D(tO,vMapUv).rgb; gCA=mix(vV.r,1.,.15)*mix(1.,orm.r,.6); diffuseColor.rgb*=.85+.3*texture2D(uNoise,vWP.xz*.21).r;', fr: 'roughnessFactor=mix(.5,orm.g,.7)*(1.-.35*uWet);', fl: 'reflectedLight.indirectSpecular*=0.;',
    fn: 'normal=normalize(vNormal); { vec3 gg=normalize(cross(dFdx(vWP),dFdy(vWP))); if(dot(gg,cameraPosition-vWP)<0.) gg=-gg; gLf=normalize((viewMatrix*vec4(gg,0.)).xyz+normal*.6); normal=normalize(normal+gLf*.3); } gEsp=.5; gTr=orm.b*1.4;' });
  return { peca: peca(0), luz: peca(1), gin: peca(2), planta, sp: new THREE.MeshDepthMaterial({ map: fc, alphaTest: .5, side: THREE.DoubleSide }) };
}
// L = [[peça, matriz]...]
import { maciça } from './corpo.js';
export function poePraca(scene, L, q) {
  const M = materiais(), por = {}; for (const [k, m] of L) (por[k] ||= []).push(m);
  for (const [k, ms] of Object.entries(por)) {
    const pl = PLANTAS.includes(k), A = pl ? ARQ.c : ARQ.o, n = ms.length, mat = pl ? M.planta : k.startsWith('poste') ? M.luz : k.startsWith('gin') ? M.gin : M.peca, [a, b] = ['perto', 'medio'].map(v => { const m = new THREE.InstancedMesh(umaGeo(A, [k + '_' + v]), mat, n); ms.forEach((x, i) => m.setMatrixAt(i, x)); m.computeBoundingSphere(); m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); return m; });
    // a média desenha as longes e faz a sombra de todas
    if (!pl) for (const x of ms) maciça(b.geometry, x);
    const v = { a, b, ms, per: (PER[k] || (pl ? 11 : 16)) * [.6, 1, 1.5][q], ord: null, nl: 0 }; if (!pl || q > 1) { b.castShadow = true; if (pl) b.customDepthMaterial = M.sp; }
    b.onBeforeShadow = () => { b.count = n; }; b.onAfterShadow = () => { b.count = v.nl; }; b.onBeforeRender = () => { b.count = v.nl; }; VIVAS.push(v);
  }
}
let ux = 1e9, uz = 0;
export function vePraca(x, z) {
  if (Math.hypot(x - ux, z - uz) < 1.5) return; ux = x; uz = z;
  for (const v of VIVAS) { const P = [], F = []; for (const m of v.ms) (Math.hypot(m.elements[12] - x, m.elements[14] - z) < v.per ? P : F).push(m); const s = P.length + ':' + P.map(m => m.elements[12] | 0); if (s === v.ord) continue; v.ord = s; v.nl = F.length; v.a.count = P.length; v.a.visible = P.length > 0; P.forEach((m, i) => v.a.setMatrixAt(i, m)); [...F, ...P].forEach((m, i) => v.b.setMatrixAt(i, m)); v.a.instanceMatrix.needsUpdate = v.b.instanceMatrix.needsUpdate = true; v.b.count = v.nl; }
}
