import { THREE, std } from './core.js'; import { glb, tex, mergeGeo } from './veg_glb.js'; import { makeSolid } from './bodies.js';
let FILE, V = null; export const loadChurch = async () => { FILE = await glb(new URL('../arv/igreja.bin', import.meta.url)); };
const PARTS = ['pedra', 'massa', 'vitral'], IMG = { pedra: 'pedra', massa: 'igreja', vitral: 'vitral' };
const LIGHT = [[-8.45, 3.9, 0, 1], [8.45, 3.9, 0, 1], [.1, 3.6, -1.3, .55], [.1, 8.6, 1.1, .5], [-11.3, 2.8, -29.65, .8], [11.3, 2.8, -29.65, .8]];
const EARTH = ' if(vNl.y>.6&&abs(vL.x)>8.145&&vL.z>.5){ te=true; vec3 g; escR(23,vWP.xz); g=mA.rgb; vec4 gb=mB; escR(24,vWP.xz); float m=smoothstep(.52,.66,texture2D(uNoise,vWP.xz*.071).r*.65+texture2D(uNoise,vWP.zx*.43).g*.35+(gb.a-.5)*.25); diffuseColor.rgb=mix(mA.rgb*vec3(1.05,.93,.82),g*.9,m)*mix(.5,1.,vV.r); mB=mix(mB,gb,m); diffuseColor.rgb*=mix(1.,mB.b,.7)*(1.-.35*uWet); }';
const FAR = 'float gr=2.6*max(length(dFdx(vMapUv)),length(dFdy(vMapUv))),lg=smoothstep(.008,.045,gr); diffuseColor.rgb=mix(textureLod(map,vMapUv,9.).rgb,diffuseColor.rgb,mix(.75,.3,lg)); diffuseColor.rgb*=clamp(1.+(texture2D(tO,vMapUv,-.5).r-textureLod(tO,vMapUv,9.).r)*lg*1.7,.6,1.12); orm.r=mix(orm.r,1.,lg*.5);';
function material(k) {
  const img = t => FILE.img[IMG[k] + '_' + t], glass = k === 'vitral', earth = k === 'massa';
  return std({ map: tex(img('cor'), 1), roughness: .8 }, { key: 'igr' + k, u: { tN: { value: tex(img('nor')) }, tO: { value: tex(img('orm')) } },
    vp: 'attribute vec4 aV; varying vec4 vV; varying vec3 vL,vNl;', vb: 'vV=aV; vL=position; vNl=normal;', fp: 'varying vec4 vV; varying vec3 vL,vNl; uniform sampler2D tN,tO; vec3 orm;' + (earth ? 'bool te=false;' : ''),
    fc: `orm=texture2D(tO,vMapUv).rgb; ${k === 'pedra' ? FAR : ''}${glass ? '' : 'vec4 nz=texture2D(uNoise,vWP.xz*.19+vWP.y*.23); diffuseColor.rgb*=mix(.45,1.,vV.r*orm.r)*(.93+.14*nz.g)*' + (k === 'pedra' ? '1.25;' : '1.1;')}${earth ? EARTH : ''}`,
    fr: `roughnessFactor=orm.g*(1.-.45*uWet*smoothstep(-.2,.7,vNl.y));${earth ? ' if(te) roughnessFactor=.95-.3*uWet;' : ''}`, fm: 'metalnessFactor=orm.b;', fn: (earth ? 'if(te) normal=nmap(normalize(vNormal),vWP.xz,(mB.xy*2.-1.)*1.3); else ' : '') + 'normal=nmap(normalize(vNormal),vec2(vMapUv.x,-vMapUv.y),(texture2D(tN,vMapUv).xy*2.-1.)*vec2(1.,-1.));',
    fe: glass ? 'vec2 uq=fract(vMapUv); totalEmissiveRadiance+=texture2D(map,vMapUv).rgb*(1.-smoothstep(.2,.45,orm.g))*uNight*(uq.x>.5&&uq.y>.5?vec3(1.5,1.25,.8):vec3(8.,6.9,5.4));'
      : `if(uNight>.01){ vec3 n=normalize(vNl); float l=0.; ${LIGHT.map(([x, y, z, f]) => `{ vec3 d=vec3(${[x, y, z].map(v => v.toFixed(2))})-vL; float r=dot(d,d); if(r<49.) l+=${f.toFixed(2)}*(max(dot(n,d)/sqrt(r+.01),0.)*.9+.1)*(1.-r/49.)/(r*.35+.5); }`).join(' ')} totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.42)*l*uNight*1.5; }` });
}
export function placeChurch(scene, m, q) {
  const M = PARTS.map(material), [near, average] = ['perto', 'medio'].map(n => { const o = new THREE.Mesh(mergeGeo(FILE, PARTS.map(k => `igreja_${n}_${k}`)), M); o.name = 'igreja_' + n; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; o.matrix.copy(m); o.updateMatrixWorld(true); scene.add(o); return o; });
  makeSolid(near); near.visible = false; V = { perto: near, medio: average, i: m.clone().invert(), per: [22, 40, 60][q] }; FILE.fecha(); FILE = null;
}
const P = new THREE.Vector3();
export function updateChurch(c) { if (!V) return; P.copy(c).applyMatrix4(V.i); const d = Math.hypot(Math.max(0, Math.abs(P.x) - 25), Math.max(0, P.z - 13, -56 - P.z), Math.max(0, P.y - 16)); V.perto.visible = d < V.per; V.medio.visible = !V.perto.visible; }
