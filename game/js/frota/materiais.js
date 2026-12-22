// Frota: os materiais, iguais para todo carro. Cor só na pintura; o resto é compartilhado.
import * as THREE from 'three';
const P = (n, o) => Object.assign(new THREE.MeshPhysicalMaterial(o), { name: n }), S = (n, o) => Object.assign(new THREE.MeshStandardMaterial(o), { name: n });
// Sujeira: poeira nas partes baixas e atrás das rodas, marcas de chuva escorrida; em espaço do carro, então não nada na chapa.
export const SUJO = { fp: `varying vec3 vCar; uniform float uSujo,uRoda;
float ch_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float cn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch_(i),ch_(i+vec3(1,0,0)),f.x),mix(ch_(i+vec3(0,1,0)),ch_(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch_(i+vec3(0,0,1)),ch_(i+vec3(1,0,1)),f.x),mix(ch_(i+vec3(0,1,1)),ch_(i+vec3(1,1,1)),f.x),f.y),f.z);}
float suj_=0.;`, fc: `{float n=cn_(vCar*7.)*.5+cn_(vCar*23.)*.3+cn_(vCar*90.)*.2,e=cn_(vec3(vCar.x*60.,vCar.y*4.,vCar.z*60.));suj_=uRoda>.5?.03+n*n*.13:smoothstep(.60,.24,vCar.y+n*.2-.06)*.6+smoothstep(.55,.9,e)*.04+n*.04;suj_*=uSujo;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.23,.165,.115),vec3(.16,.145,.13),uRoda)*(.75+n*.4),suj_);}`, fr: 'roughnessFactor=mix(roughnessFactor,.95,suj_);' };
export const U_SUJO = { uSujo: { value: .55 } };
// ganchos simples, para quando o material não passa pelo hook() do jogo
export function suja(m, roda = 0) {
  m.userData.roda = roda;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U_SUJO, { uRoda: { value: roda } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCar=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + SUJO.fp).replace('#include <color_fragment>', '#include <color_fragment>\n' + SUJO.fc).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + SUJO.fr).replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-suj_*.95;\n#endif'); }; m.customProgramCacheKey = () => 'frota-sujo'; return m;
}
// Dentro do jogo os materiais passam pelo hook() de core.js: ganham névoa, postes e luz rebatida, com a mesma sujeira.
let H = null; const VP = { vp: 'varying vec3 vCar;', vb: 'vCar=position;' };
const veste = m => { const r = m.userData.roda; if (r === undefined) return H(m, { key: 'frota-' + (m.isMeshPhysicalMaterial ? 'p' : 's') }); return H(m, { key: 'frota-suja', ...VP, ...SUJO, u: { ...U_SUJO, uRoda: { value: r } } }); };
export function noJogo(hook) { H = hook; for (const k in MAT) if (!(MAT[k].userData.ok)) { veste(MAT[k]); MAT[k].userData.ok = 1; } }
export const pintura = (cor = 0x2f6f8f, o = {}) => (H ? (m => (m.userData.roda = 0, veste(m))) : suja)(P('pintura', { color: cor, roughness: .42, metalness: 0, clearcoat: 1, clearcoatRoughness: .035, ...o }));
export const MAT = {
  cromo: S('cromo', { color: 0xc6cacf, metalness: 1, roughness: .07 }), borracha: P('borracha', { color: 0x0a0b0d, roughness: .6, specularIntensity: .55 }), preto: S('preto', { color: 0x101012, roughness: .55 }),
  pneu: suja(P('pneu', { color: 0x17191c, roughness: .9, specularIntensity: .5 }), 1), roda: suja(P('roda', { color: 0xb9bdc0, metalness: .35, roughness: .38, clearcoat: .5, clearcoatRoughness: .2 }), 1), fundo: S('fundo', { color: 0x070707, roughness: 1, side: THREE.DoubleSide }),
  vidro: P('vidro', { color: 0x0f1a17, transparent: true, opacity: .26, roughness: .02, metalness: 0, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false }),
  lente: P('lente', { color: 0xffffff, transparent: true, opacity: .3, roughness: .06, envMapIntensity: 1.4, depthWrite: false }), refletor: S('refletor', { color: 0xcfd3d6, metalness: 1, roughness: .12 }), lampada: S('lampada', { color: 0xfff2d8, roughness: .3, emissive: 0xffe2b0, emissiveIntensity: .0 }),
  ambar: P('ambar', { color: 0xe06a08, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, emissive: 0xff6a00, emissiveIntensity: .10 }), vermelho: P('vermelho', { color: 0xa30b0b, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, emissive: 0xff1005, emissiveIntensity: .07 }),
  esmalte: P('esmalte', { color: 0x0c5a33, roughness: .25, clearcoat: 1 }), banco: S('banco', { color: 0x2c2018, roughness: .5 }), forro: S('forro', { color: 0x9b9382, roughness: .95, side: THREE.DoubleSide }), painel: S('painel', { color: 0x15130f, roughness: .7, side: THREE.DoubleSide }), espelho: S('espelho', { color: 0xffffff, metalness: 1, roughness: .02 }), metal: S('metal', { color: 0x6d6a66, metalness: .8, roughness: .5 }),
};
let PL; export function placa(txt = 'GSL1C73') {
  const c = document.createElement('canvas'); c.width = 800; c.height = 260; const g = c.getContext('2d'); g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, 800, 260); g.fillStyle = '#14389a'; g.fillRect(0, 0, 800, 58); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 42px sans-serif'; g.fillText('BRASIL', 400, 31);
  g.fillStyle = '#1d8a3a'; g.fillRect(712, 12, 56, 36); g.fillStyle = '#f4cf1c'; g.beginPath(); g.moveTo(740, 15); g.lineTo(764, 30); g.lineTo(740, 45); g.lineTo(716, 30); g.fill(); g.fillStyle = '#14389a'; g.beginPath(); g.arc(740, 30, 8, 0, 7); g.fill();
  g.fillStyle = '#111'; g.font = '700 178px "Liberation Sans Narrow","Arial Narrow",sans-serif'; const L = txt.length; for (let i = 0; i < L; i++) g.fillText(txt[i], 72 + i * 109, 166); g.strokeStyle = '#111'; g.lineWidth = 7; g.strokeRect(5, 5, 790, 250); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = S('placa', { map: t, roughness: .4 }); return H ? H(m, { key: 'frota-placa' }) : m;
}
