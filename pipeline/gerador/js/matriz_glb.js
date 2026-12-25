// Igreja Matriz por fora, modelada no Blender (game/arv/igreja.bin): materiais, luz da noite e a troca entre a versão de perto e a média.
// Mesma origem de matriz.js: x = direita de quem olha da praça, z = para a avenida, y = 0 no piso da igreja.
import { THREE, std } from './core.js'; import { glb, tex, umaGeo } from './veg_glb.js'; import { maciça } from './corpo.js';
let ARQ, V = null; export const carregaIgreja = async () => { ARQ = await glb(new URL('../arv/igreja.bin', import.meta.url)); };
const PARTES = ['pedra', 'massa', 'vitral'], IMG = { pedra: 'pedra', massa: 'igreja', vitral: 'vitral' };
// luminárias: x, y, z e força. Átrio (duas na viga, uma na porta, uma no santo) e as duas portas laterais
const LUZ = [[-8.45, 3.9, 0, 1], [8.45, 3.9, 0, 1], [.1, 3.6, -1.3, .55], [.1, 8.6, 1.1, .5], [-11.3, 2.8, -29.65, .8], [11.3, 2.8, -29.65, .8]];
// canteiros ao lado da escadaria: terra escaneada com mato rasteiro em manchas, em vez da textura da peça
const TERRA = ' if(vNl.y>.6&&abs(vL.x)>8.145&&vL.z>.5){ te=true; vec3 g; escR(23,vWP.xz); g=mA.rgb; vec4 gb=mB; escR(24,vWP.xz); float m=smoothstep(.52,.66,texture2D(uNoise,vWP.xz*.071).r*.65+texture2D(uNoise,vWP.zx*.43).g*.35+(gb.a-.5)*.25); diffuseColor.rgb=mix(mA.rgb*vec3(1.05,.93,.82),g*.9,m)*mix(.5,1.,vV.r); mB=mix(mB,gb,m); diffuseColor.rgb*=mix(1.,mB.b,.7)*(1.-.35*uWet); }';
// de longe a junta fica menor que um pixel e o que sobra é a diferença de cor entre as pedras, que vira mancha. Na parede de verdade é o contrário:
// as pedras têm quase a mesma cor e o desenho vem da junta funda. gr = metros por pixel
const LONGE = 'float gr=2.6*max(length(dFdx(vMapUv)),length(dFdy(vMapUv))),lg=smoothstep(.008,.045,gr); diffuseColor.rgb=mix(textureLod(map,vMapUv,9.).rgb,diffuseColor.rgb,mix(.75,.3,lg)); diffuseColor.rgb*=clamp(1.+(texture2D(tO,vMapUv,-.5).r-textureLod(tO,vMapUv,9.).r)*lg*1.7,.6,1.12); orm.r=mix(orm.r,1.,lg*.5);';
function material(k) {
  const img = t => ARQ.img[IMG[k] + '_' + t], vidro = k === 'vitral', terra = k === 'massa';
  return std({ map: tex(img('cor'), 1), roughness: .8 }, { key: 'igr' + k, u: { tN: { value: tex(img('nor')) }, tO: { value: tex(img('orm')) } },
    vp: 'attribute vec4 aV; varying vec4 vV; varying vec3 vL,vNl;', vb: 'vV=aV; vL=position; vNl=normal;', fp: 'varying vec4 vV; varying vec3 vL,vNl; uniform sampler2D tN,tO; vec3 orm;' + (terra ? 'bool te=false;' : ''),
    fc: `orm=texture2D(tO,vMapUv).rgb; ${k === 'pedra' ? LONGE : ''}${vidro ? '' : 'vec4 nz=texture2D(uNoise,vWP.xz*.19+vWP.y*.23); diffuseColor.rgb*=mix(.45,1.,vV.r*orm.r)*(.93+.14*nz.g)*' + (k === 'pedra' ? '1.25;' : '1.1;')}${terra ? TERRA : ''}`,
    fr: `roughnessFactor=orm.g*(1.-.45*uWet*smoothstep(-.2,.7,vNl.y));${terra ? ' if(te) roughnessFactor=.95-.3*uWet;' : ''}`, fm: 'metalnessFactor=orm.b;', fn: (terra ? 'if(te) normal=nmap(normalize(vNormal),vWP.xz,(mB.xy*2.-1.)*1.3); else ' : '') + 'normal=nmap(normalize(vNormal),vec2(vMapUv.x,-vMapUv.y),(texture2D(tN,vMapUv).xy*2.-1.)*vec2(1.,-1.));',
    // de noite o vidro acende por dentro (o chumbo é a parte áspera) e as luminárias clareiam a parede em volta
    fe: vidro ? 'vec2 uq=fract(vMapUv); totalEmissiveRadiance+=texture2D(map,vMapUv).rgb*(1.-smoothstep(.2,.45,orm.g))*uNight*(uq.x>.5&&uq.y>.5?vec3(1.5,1.25,.8):vec3(8.,6.9,5.4));'
      : `if(uNight>.01){ vec3 n=normalize(vNl); float l=0.; ${LUZ.map(([x, y, z, f]) => `{ vec3 d=vec3(${[x, y, z].map(v => v.toFixed(2))})-vL; float r=dot(d,d); if(r<49.) l+=${f.toFixed(2)}*(max(dot(n,d)/sqrt(r+.01),0.)*.9+.1)*(1.-r/49.)/(r*.35+.5); }`).join(' ')} totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*l*uNight*1.5; }` });
}
export function poeIgreja(scene, m, q) {
  const M = PARTES.map(material), [perto, medio] = ['perto', 'medio'].map(n => { const o = new THREE.Mesh(umaGeo(ARQ, PARTES.map(k => `igreja_${n}_${k}`)), M); o.name = 'igreja_' + n; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.matrix.copy(m); o.updateMatrixWorld(true); scene.add(o); return o; });
  maciça(perto); perto.visible = false; V = { perto, medio, i: m.clone().invert(), per: [22, 40, 60][q] }; ARQ.fecha(); ARQ = null;
}
const P = new THREE.Vector3();
export function veIgreja(c) { if (!V) return; P.copy(c).applyMatrix4(V.i); const d = Math.hypot(Math.max(0, Math.abs(P.x) - 25), Math.max(0, P.z - 13, -56 - P.z), Math.max(0, P.y - 16)); V.perto.visible = d < V.per; V.medio.visible = !V.perto.visible; }
