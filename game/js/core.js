// Base comum: aleatórios, uniforms globais, materiais, texturas procedurais e construtor de geometria.
import { glsl } from './mat.js'; import { ESP, ESP_PARS, ESPU, FX } from './efeitos.js';
import * as THREE from 'three'; import { abre } from './aperto.js'; import { suja, codifica } from './sujeira.js';
export { THREE };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export function rng(s) { s = (s | 0) + 0x6D2B79F5 | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export const pick = (r, a) => a[Math.floor(r() * a.length)];

export const U = {
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uFogSun: { value: new THREE.Color() },
  uFogD: { value: 0.00012 }, uNight: { value: 0 }, uWet: { value: 0 }, uLamp: { value: null }, uLampB: { value: new THREE.Vector4() }, uVit: { value: null }, uNoise: { value: null }, uWind: { value: 1 }, uMist: { value: 0 }, uBounce: { value: new THREE.Color() }, uBounceP: { value: new THREE.Color() }, uExp: { value: 1 }, uXmas: { value: 1 }, uPos: { value: null }, uFaN: { value: 6 }, uFun: { value: 0 }, uFaP: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uFaD: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) }, uPm: { value: null }, uPn: { value: null }, uSor: { value: 0 }, uLs: { value: 1 }, uLb: { value: 0 },
};
const PARS = `
varying vec3 vWP;
uniform float uTime,uFogD,uNight,uWet,uMist,uSor,uLs,uLb;
#define fw_(x) (fwidth(x)*uLs)
 uniform vec3 uSun,uSunCol,uFog,uFogSun,uBounce,uBounceP; uniform sampler2D uLamp,uVit,uNoise; uniform vec4 uLampB; uniform highp usampler2D uPos; uniform int uFaN; uniform vec4 uFaP[10],uFaD[10];
// névoa: camada geral de 240 m e bruma rasa de fundo de vale; o azul some antes do vermelho, e é isso que separa um morro do outro
float camada(float y0,float dy,float L,float h){float a=dy*L/h; return exp(-max(y0,-60.)/h)*L*(abs(a)>1e-3?(1.-exp(-a))/a:1.);}
vec3 atmos(vec3 c,vec3 p){
  vec3 d=p-cameraPosition; float L=length(d); vec3 r=d/max(L,1e-3); float y0=cameraPosition.y-25.;
  float od=uFogD*camada(y0,r.y,L,240.)+uMist*camada(y0,r.y,max(L-60.,0.),38.);
  vec3 ex=exp(-od*vec3(.74,1.,1.42));
  float s=max(dot(r,uSun),0.); s*=s; s*=s;
  return c*ex+mix(uFog,uFogSun,s*.75)*(1.-ex);
}
// postes: o mapa guarda a soma das poças de luz no chão; a inclinação do mapa diz de que lado está o poste
vec3 lamps(vec3 p,vec3 n){
  if(uNight<.01) return vec3(0.);
  vec2 q=(p.xz-uLampB.xy)/uLampB.z; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return vec3(0.);
  vec2 l=texture2D(uLamp,q).rg; float h=p.y-l.g*500.;
  vec3 vt=vec3(1.,.90,.74)*texture2D(uVit,q).r*uNight*1.15*(max(n.y,0.)*.8+.2)*(1.-smoothstep(.6,3.2,h)); // claridade das vitrines na calçada
#if defined(STANDARD)&&!defined(LEVE)
  return vt; // o poste entra como luz de verdade em luzes()
#endif
  if(l.r<.002) return vt;
  float e=3./uLampB.z; vec2 g=vec2(texture2D(uLamp,q+vec2(e,0.)).r,texture2D(uLamp,q+vec2(0.,e)).r)-l.r;
  float gl=length(g); g*=min(1.,gl*9.)/max(gl,1e-4);
  float up=max(n.y,0.)*.8+max(dot(n.xz,g),0.)*.36+.12;
  return vt+vec3(1.,.74,.46)*pow(l.r,1.25)*uNight*2.9*up*(1.-smoothstep(4.5,11.,h)*.95);
}
// chão molhado: segue o reflexo até a altura das luminárias e lê ali o mapa, que só passa de .7 embaixo do poste
vec3 pocas(vec3 p,vec3 n){
  if(uNight<.01||uWet<.05||n.y<.86) return vec3(0.);
  if(p.y-texture2D(uLamp,(p.xz-uLampB.xy)/uLampB.z).g*500.>.9) return vec3(0.); // só o chão, não a folha da palmeira
  vec3 v=normalize(p-cameraPosition), r=reflect(v,normalize(vec3(n.x*.35,n.y,n.z*.35))); if(r.y<.02) return vec3(0.);
  vec2 q=(p.xz+r.xz*(8.4/r.y)-uLampB.xy)/uLampB.z, q2=(p.xz+r.xz*(5./r.y)-uLampB.xy)/uLampB.z; if(min(min(q.x,q.y),min(1.-q.x,1.-q.y))<0.) return vec3(0.);
  float a=smoothstep(.62,1.,texture2D(uLamp,q).r)+.4*smoothstep(.7,1.,texture2D(uLamp,q2).r), f=.03+.97*pow(1.-max(-dot(v,n),0.),5.);
  return vec3(1.,.74,.46)*a*f*smoothstep(.86,.95,n.y)*uWet*uNight*1.5;
}`;
// Luz da noite como luz direta do material: até 4 postes por ponto e os faróis perto da câmera (ver noite.js).
// É a mesma conta do RE_Direct do three, mas o que não muda de uma luz para a outra sai uma vez só: cada luz só soma quatro cores, e o material entra no fim.
// Folha e pintura com verniz têm conta própria e vão pelo caminho inteiro do three.
const LUZES = `
#if defined(FOLHA_)||defined(USE_CLEARCOAT)||defined(USE_SHEEN)||defined(USE_ANISOTROPY)||defined(USE_IRIDESCENCE)||defined(USE_RETROREFLECTION)||defined(USE_DIFFUSE_ROUGHNESS)
#define INTEIRA_
#endif
#ifdef FOLHA_
#define ATRAS
#else
#define ATRAS if(dot(wN_,d)<=0.) continue; // luz por trás da superfície não soma nada
#endif
#ifdef LEVE
#define LUZ_ E_+=c_*max(dot(wN_,L_),0.);
#elif defined(INTEIRA_)
#define LUZ_ nl_.direction=normalize((viewMatrix*vec4(L_,0.)).xyz); nl_.color=c_; RE_Direct(nl_,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
IncidentLight nl_; nl_.visible=true;
#else
// parede fosca: em vez do brilho completo por poste, a média dele, que custa uma fração. O chão fica com a conta inteira, porque nele o brilho rasante aparece
#ifdef PAREDE_
#ifndef FOSCO_
#define FOSCO_ .74 // no interior dos carros é menos: o poste não pode espelhar no banco através do teto
#endif
bool fosco_=material.roughness>FOSCO_&&material.metalness<.05;
#else
const bool fosco_=false;
#endif
vec3 V_=inverseTransformDirection(geometryViewDir,viewMatrix),Ef_=vec3(0.),B0_=vec3(0.),B1_=vec3(0.); float a2_=pow2(pow2(max(material.roughness,.045))),nV_=dot(wN_,V_),nv_=saturate(nV_),gv_=sqrt(a2_+(1.-a2_)*nv_*nv_);
#define LUZ_ float n_=saturate(dot(wN_,L_)); c_*=n_; E_+=c_; if(!fosco_){ float v_=dot(V_,L_),i_=inversesqrt(max(2.+2.*v_,1e-6)),h_=saturate((n_+nV_)*i_),w_=saturate((1.+v_)*i_),f_=exp2((-5.55473*w_-6.98316)*w_),q_=h_*h_*(a2_-1.)+1.; vec3 b_=c_*(a2_*.5*RECIPROCAL_PI/(q_*q_*max(n_*gv_+nv_*sqrt(a2_+(1.-a2_)*n_*n_),EPSILON))); Ef_+=c_*f_; B0_+=b_*(1.-f_); B1_+=b_*f_; }
#endif
vec3 E_=vec3(0.);
#ifndef LEVE
{ vec2 q_=(vWP.xz-uLampB.xy)/uLampB.z; float acende=smoothstep(.25,.95,uNight); if(acende>0.&&q_.x>0.&&q_.y>0.&&q_.x<1.&&q_.y<1.){ ivec2 c4_=ivec2(q_*2048.); int fl_=int(texelFetch(uPos,c4_>>4,0).r)-1; if(fl_>=0){ uvec4 id_=texelFetch(uPos,ivec2((fl_&127)<<4,144+((fl_>>7)<<4))+(c4_&15),0); // folha do pedaço da cidade (noite.js)
 for(int i=0;i<4;i++){ int j=int(id_[i]); if(j==0) break; j--; uvec4 a=texelFetch(uPos,ivec2(j&2047,128+(j>>11)),0); uint k=a.w>>14; // k: 0 rua, 1 avenida, 2 praça
  vec3 d=vec3(float(a.x)/65535.*uLampB.z+uLampB.x,float(a.z)/64.-100.,float(a.y)/65535.*uLampB.z+uLampB.y)-vWP; float h=length(d.xz)*(k==2u?1./15.:1./28.); if(h>=1.) continue; E_+=vec3(1.,.8,.55)*(acende*(1.-h)*(1.-h)*(.55-.45*wN_.y)*clamp(1.+d.y*.10,0.,1.)); ATRAS // o chão claro devolve luz: quem está de costas para o poste não vira silhueta preta
  float D2=dot(d,d)+.4,D=sqrt(D2),c=d.y/D; h*=h;
  float fx=smoothstep(-.05,.42,c)*(1.12*mix(1.,min(1./max(c,.3),2.4),.25))*(1.-h)*(1.-h); // joga um pouco mais para os lados, mas o chão embaixo do poste ainda é o mais claro: a rua tem poças de luz com escuro entre elas
  float E=(k==2u?330.:440.)*fx/D2*acende; if(E<.004) continue; E/=1.+E*.045; /* a luz mais forte cede: poste e calçada colados na luminária não viram papel branco */ // poste que não muda nem um nível da cor nem é somado
  vec3 L_=normalize(d),c_=(k==0u?vec3(1.,.72,.43):k==1u?vec3(1.,.88,.72):vec3(1.,.80,.54))*(float(a.w&16383u)/8000.*E); LUZ_ } } } }
#endif
for(int i=0;i<10;i++){ if(i>=uFaN) break; float on=uFaP[i].w; vec3 d=uFaP[i].xyz-vWP,c_; float D2=dot(d,d); if(D2>3000.) continue; vec3 f=uFaD[i].xyz; float fr=-dot(d,f); if(fr<=0.&&D2>130.) continue; float D=sqrt(D2); // atrás do carro só a lanterna, e ela morre a 6 m: o resto da rua sai antes da raiz
 if(fr>0.){ vec3 u=-d/D; float lat=dot(u.xz,vec2(-f.z,f.x))/max(length(f.xz),.1),el=u.y-f.y; float g=exp(-lat*lat*9.)*smoothstep(.045,-.03,el)*mix(1.,.45,smoothstep(-.06,-.30,el))*smoothstep(-.62,-.22,el)*smoothstep(0.,1.2,fr); if(g*on*(3000.-D2)<6.) continue;
  c_=vec3(1.,.90,.72)*(on*uNight*1700.*g/(D2*.5+250.)*(1.-smoothstep(1200.,3000.,D2))); d.y+=D*.22; } // sobe um pouco a origem: rasante demais o asfalto some
 else { vec3 t=vWP-(uFaP[i].xyz-f*(uFaD[i].w+.1)); D2=dot(t,t); float k=-dot(t,f)/sqrt(D2+.01); if(D2>40.||k<0.) continue; d=-t; c_=vec3(1.,.045,.02)*(on*uNight*3.2*k/(D2+.7)*(1.-D2/40.)); }
 ATRAS vec3 L_=normalize(d); LUZ_ }
#ifdef LEVE
reflectedLight.directDiffuse+=E_*BRDF_Lambert(material.diffuseColor);
#elif !defined(INTEIRA_)
if(fosco_) reflectedLight.directDiffuse+=E_*(material.diffuseContribution*.303+.007);
else {
B0_/=1.+B0_*.55; B1_/=1.+B1_*.55; // farol de frente no asfalto molhado não estoura em branco
#ifdef ESP_N
float ta_=1.-gEs_*.9; B0_*=ta_; B1_*=ta_; // o reflexo do poste some quando o raio refletido bate num carro ou num muro
#endif
 reflectedLight.directSpecular+=(B0_*material.specularColorBlended+B1_*material.specularF90)*material.multiScatteringCompensation;
 reflectedLight.directDiffuse+=BRDF_Lambert(material.diffuseContribution)*(E_-(E_-Ef_)*material.specularColor-Ef_*material.specularF90); }
#endif
`;
// A cena é desenhada com menos pontos que a tela e a junção dos quadros (post.js) devolve o detalhe, desde que a textura seja lida como se a cena fosse do
// tamanho da tela: uLb é o quanto a leitura vai para um nível mais nítido, uLs o mesmo em proporção. Vale para toda leitura comum dos materiais.
const LISAS = /^(uNoise|uLamp|uVit|uPos|uEc)$/;
function nitido(f) {
  f = f.replaceAll('fwidth(', 'fw_(').replace('(fw_(x)*uLs)', '(fwidth(x)*uLs)'); let o = '', i = 0; const re = /\b(texture2D|texture|textureGrad)\(/g;
  for (let m; (m = re.exec(f));) { let j = re.lastIndex, n = 1; const a = [j]; for (; n && j < f.length; j++) { const c = f[j]; if (c === '(' || c === '[') n++; else if (c === ')' || c === ']') n--; else if (c === ',' && n === 1) a.push(j + 1); } if (n) continue; const fim = j - 1, amostra = f.slice(a[0], a[1] - 1).trim(); if (LISAS.test(amostra) || a.length < 2) continue;
    if (m[1] === 'textureGrad') { if (a.length !== 4) continue; o += f.slice(i, a[2]) + '(' + f.slice(a[2], a[3] - 1) + ')*uLs,(' + f.slice(a[3], fim) + ')*uLs'; } else if (a.length === 2) o += f.slice(i, fim) + ',uLb'; else o += f.slice(i, a[2]) + 'uLb+(' + f.slice(a[2], fim) + ')'; i = fim; }
  return o + f.slice(i);
}
export const SORTEIO = 'fract(52.9829189*fract(dot(gl_FragCoord.xy+uSor*5.588238,vec2(.06711056,.00583715))))'; // muda de ponto para ponto e de quadro para quadro; a primeira passada das folhas (veg_luz.js) usa o mesmo
// Só quem tem vidro, lataria polida ou água carrega no programa o reflexo do que está na tela (ESP, em efeitos.js): são 16 passos de raio que pesam no material inteiro, mesmo onde ele é fosco
const POLIDO = /^(bld|rio|agua|igrvitral|vidroLoja|fusca[PVL]i?|carro[PL])$/;
let kid = 0; export const luz = { leve: false, junta: false }; // na qualidade Leve o poste vem do mapa pronto e o farol só clareia, sem brilho (noite.js troca)
export function hook(m, o = {}) {
  const key = 'k' + (o.key || ++kid);
  m.customProgramCacheKey = () => key + (luz.leve ? 'L' : '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.u || {}, luz.junta ? ESPU : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uTime,uWind;\n' + (o.vp || ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vn || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vb || ''))
      .replace('#include <project_vertex>', `vec4 wp_=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp_=instanceMatrix*wp_;
#endif
vWP=(modelMatrix*wp_).xyz;
` + (o.vw ? o.vw + '\nvec4 mvPosition=viewMatrix*vec4(vWP,1.);gl_Position=projectionMatrix*mvPosition;' : '#include <project_vertex>'));
    if (o.vw) s.vertexShader = s.vertexShader.replace('#include <worldpos_vertex>', 'vec4 worldPosition=vec4(vWP,1.);');
    const esp = luz.junta && FX.reflexo && !o.semEsp && (POLIDO.test(o.key) || m.clearcoat > 0);
    s.fragmentShader = (luz.leve ? '#define LEVE\n' : '') + s.fragmentShader.replace('#include <common>', '#include <common>\n' + PARS + glsl() + (luz.junta ? 'float sol_=0.;\n' + (!esp ? '' : '#define ESP_N 16\n#define ESP_K 1.42\n' + ESP_PARS + '\nfloat gEs_=0.; vec3 gPo_=vec3(0.);\n') : '') + (o.fp || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.fc || ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.fr || ''))
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + (o.fm || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.fn || ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
vec3 wN_=inverseTransformDirection(normal,viewMatrix); totalEmissiveRadiance+=diffuseColor.rgb*lamps(vWP,wN_);
#ifdef STANDARD
{ vec3 q_=pocas(vWP,wN_)*(1.-smoothstep(1.1,1.35,diffuseColor.g*2./(diffuseColor.r+diffuseColor.b+1e-3))); totalEmissiveRadiance+=q_;
#ifdef ESP_N
gPo_=q_;
#endif
} // grama molhada não espelha
#endif
` + (o.fe || ''))
      .replace('#include <lights_fragment_begin>', luz.junta ? `#include <lights_fragment_begin>
#ifdef STANDARD
sol_=dot(reflectedLight.directDiffuse+reflectedLight.directSpecular,vec3(.3,.6,.1));
#endif` : '#include <lights_fragment_begin>')
      .replace('#include <lights_fragment_maps>', (o.fceu ? `float aspero_=material.roughness; ${o.fceu}` : '') + '\n#include <lights_fragment_maps>\n' + (esp ? ESP : ''))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
${o.fceu ? "material.roughness=aspero_; // fceu só vale para o céu refletido" : ""}
#ifdef STANDARD
if(uNight>.01${o.semLuz ? `&&!(${o.semLuz})` : ''}){ ${LUZES} } // semLuz: onde poste e farol não chegam
{ // luz rebatida: o chão ao sol clareia por baixo, a parede da frente clareia quem está na sombra
float bk_=max(-dot(wN_.xz,uSun.xz),0.); reflectedLight.indirectDiffuse+=BRDF_Lambert(material.diffuseColor)*(uBounce*(.5-.5*wN_.y)*(1.-uNight*.85*smoothstep(3.,18.,vWP.y-cameraPosition.y))+uBounceP*(.22+bk_*(1.-abs(wN_.y)*.6))); }
#endif
` + (o.fl || ''))
      .replace('#include <opaque_fragment>', (o.fo || '') + `#include <opaque_fragment>
#ifdef ALPHA_TO_COVERAGE
if(uSor>.5){ if(gl_FragColor.a<${SORTEIO}) discard; gl_FragColor.a=1.; } // sem MSAA a beirada da folha é sorteada, e a junção dos quadros faz a média
#endif
`+(luz.junta?`
#if defined(OPAQUE)&&!defined(FOLHA2)
gl_FragColor.a=1.-clamp(sol_/max(dot(gl_FragColor.rgb,vec3(.3,.6,.1)),1e-4),0.,1.); // quanto da luz não é do sol: a sombra de contato (efeitos.js) lê daqui
#endif
`:'')+`gl_FragColor.rgb=atmos(gl_FragColor.rgb,vWP); uvec4 ruim_=floatBitsToUint(gl_FragColor)&0x7f800000u; // NaN e infinito pelos bits: a comparação comum o compilador do Windows joga fora, e um ponto inválido virava risco preto com halo branco
if(any(equal(ruim_.rgb,uvec3(0x7f800000u)))||dot(gl_FragColor.rgb,vec3(1.))>1e4) gl_FragColor.rgb=${/[?&]nan\b/.test(globalThis.location?.search)?'vec3(9.,0.,9.)':'vec3(.02)'}; if(ruim_.a==0x7f800000u) gl_FragColor.a=1.;`);
    if (luz.junta) s.fragmentShader = nitido(s.fragmentShader.replace('#include <map_fragment>', THREE.ShaderChunk.map_fragment));
  };
  return m;
}
export const std = (p, o) => hook(new THREE.MeshStandardMaterial({ envMapIntensity: 1, ...p }), o);

// ---------- ruído periódico ----------
const PERM = new Uint8Array(512); { const r = rng(7), a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) PERM[i] = a[i & 255]; }
const g = (a, b, u, v) => { const h = PERM[PERM[a & 255] + (b & 255)] & 7; return (h & 1 ? u : -u) * (h & 4 ? .7 : 1) + (h & 2 ? v : -v) * (h & 4 ? 1 : .7); };
export function pnoise(x, y, P) { // gradiente, período P
  let X = Math.floor(x), Y = Math.floor(y); const fx = x - X, fy = y - Y; X = ((X % P) + P) % P; Y = ((Y % P) + P) % P; const X1 = (X + 1) % P, Y1 = (Y + 1) % P;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  return lerp(lerp(g(X, Y, fx, fy), g(X1, Y, fx - 1, fy), u), lerp(g(X, Y1, fx, fy - 1), g(X1, Y1, fx - 1, fy - 1), u), v);
}
export function fbm(u, v, P, o = 4) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * pnoise(u * P, v * P, P); P *= 2; a *= .5; } return s; }
const VOR = new Map(); // sorteio de cada célula, feito uma vez por período
export function vor(u, v, P) { let T = VOR.get(P); if (!T) { T = new Float64Array(P * P * 3); for (let b = 0; b < P; b++) for (let a = 0; a < P; a++) { const k = (b * P + a) * 3; T[k] = hash2(a, b * 3 + 1); T[k + 1] = hash2(a * 5 + 2, b); T[k + 2] = hash2(a + 9, b + 4); } VOR.set(P, T); }
  const x = u * P, y = v * P, X = Math.floor(x), Y = Math.floor(y); let d1 = 9, d2 = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = ((((Y + j) % P + P) % P) * P + ((X + i) % P + P) % P) * 3, px = X + i + T[k] - x, py = Y + j + T[k + 1] - y, d = Math.sqrt(px * px + py * py); if (d < d1) { d2 = d1; d1 = d; id = T[k + 2]; } else if (d < d2) d2 = d; } return [d1, d2 - d1, id]; }

let ANISO = 8; export const setAniso = a => ANISO = a;
// a placa recebeu a textura: os pontos dela saem da memória do jogo, que só guarda o tamanho. Quem precisar deles depois tem de guardar a própria cópia (a placa que reinicia recarrega a página, ver main.js).
// Uma imagem usada por mais de uma textura só fecha na última
const USOS = new WeakMap(); export const subiu = { f: null }; // f recebe cada textura que acabou de subir: no celular é quem a comprime (astc.js)
// mapa quadrado de n x n bytes em ladrilhos de 16 x 16 em que os iguais são guardados uma vez só. Devolve [ladrilhos, qual ladrilho está em cada casa]
export function ladrilha(a, n) {
  const m = n >> 4, q = new Uint32Array(m * m), tem = new Map(), l = []; let b = new Uint8Array(256), w = new Uint32Array(b.buffer);
  for (let v = 0; v < m; v++) for (let u = 0; u < m; u++) { for (let j = 0, o = v * 16 * n + u * 16; j < 16; j++, o += n) for (let i = 0; i < 16; i++) b[j * 16 + i] = a[o + i]; let h = 0; for (let i = 0; i < 64; i++) { h = Math.imul(h ^ w[i], 0x9E3779B1); h ^= h >>> 15; }
    let c = tem.get(h); if (!c) tem.set(h, c = []); let k = c.find(k => l[k].every((x, i) => x === w[i])); if (k === undefined) { k = l.length; l.push(w); c.push(k); b = new Uint8Array(256); w = new Uint32Array(b.buffer); } q[v * m + u] = k; }
  const L = new Uint32Array(l.length * 64); l.forEach((x, k) => L.set(x, k * 64)); return [new Uint8Array(L.buffer), q];
}
// Texturas que esperam para ir para a placa. sobe() manda as prontas a cada passo do carregamento, senão a cópia de todas ficaria na memória até o primeiro desenho.
// userData.espera: ainda vai ser pintada por alguém. 1 segue em sobe(1), com a cidade pronta; 2 só no primeiro desenho (noite.js acrescenta os lampiões à luz dos postes)
const PEND = new Set(); let PLACA = null; export const ligaPlaca = r => PLACA = r;
export function sobe(tudo) { if (PLACA) for (const t of [...PEND]) if (t.version > 0 && t.image && (t.userData.espera | 0) <= (tudo ? 1 : 0)) { PLACA.initTexture(t); PEND.delete(t); } }
// imagens abrem uma de cada vez e já seguem para a placa: aberta, uma de 2048 ocupa 16 MB, e são dezenas
let fila = Promise.resolve(); export const emFila = f => fila = fila.then(f), texturas = () => fila, CRUA = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
// textura que nasce vazia e recebe a imagem do arquivo (blob) quando chegar a vez dela
export function doArquivo(t, blob, o = CRUA) { emFila(async () => { t.image = await createImageBitmap(await blob, o); t.needsUpdate = true; solta(t); sobe(); }); return t; }
export const solta = t => { PEND.add(t); const m = t.image; if (m) USOS.set(m, (USOS.get(m) || 0) + 1); t.onUpdate = () => { t.onUpdate = null; PEND.delete(t); subiu.f?.(t); const i = t.image, n = (USOS.get(i) || 1) - 1; USOS.set(i, n); t.source.data = { width: i.width, height: i.height, depth: i.depth }; t.mipmaps = []; if (n) return; if (i.close) i.close(); else if (i.getContext) i.width = i.height = 0; }; return t; };
export function dataTex(d, w, h, o = {}) {
  const t = new THREE.DataTexture(d, w, h, o.format || THREE.RGBAFormat, o.type || THREE.UnsignedByteType);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.magFilter = o.nearest ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = o.nearest ? THREE.NearestFilter : o.nomip ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = !o.nomip && !o.nearest; t.anisotropy = o.nomip ? 1 : ANISO; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return solta(t);
}
// fn(u,v) -> [r,g,b,altura,rugosidade] em 0..1 (cor em sRGB)
export function pbrTex(n, fn, bump = 2) {
  const c = new Uint8Array(n * n * 4), H = new Float32Array(n * n), N = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = fn(x / n, y / n), i = y * n + x; c[i * 4] = clamp(p[0]) * 255; c[i * 4 + 1] = clamp(p[1]) * 255; c[i * 4 + 2] = clamp(p[2]) * 255; c[i * 4 + 3] = clamp(p[4]) * 255; H[i] = p[3]; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = (H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n]) * bump * n / 256, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * bump * n / 256, l = 1 / Math.hypot(dx, dy, 1); N[i * 4] = (-dx * l * .5 + .5) * 255; N[i * 4 + 1] = (-dy * l * .5 + .5) * 255; N[i * 4 + 2] = (l * .5 + .5) * 255; N[i * 4 + 3] = clamp(H[i]) * 255; }
  return { map: dataTex(c, n, n, { srgb: 1 }), nor: dataTex(N, n, n) };
}
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); if (!o.linear) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return solta(t);
}

// ---------- construtor de geometria ----------
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.a = []; this.i = []; this.col = [1, 1, 1]; this.par = [0, 0, 0, 0]; this.m = null; }
  v(x, y, z, nx, ny, nz, u = 0, v = 0) {
    if (this.m) { const e = this.m.elements, X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14], a = e[0] * nx + e[4] * ny + e[8] * nz, b = e[1] * nx + e[5] * ny + e[9] * nz, c = e[2] * nx + e[6] * ny + e[10] * nz, l = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); x = X; y = Y; z = Z; nx = a * l; ny = b * l; nz = c * l; }
    const c = this.col, a = this.par; this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); this.u.push(u, v); this.a.push(a[0], a[1], a[2], a[3]); return this.p.length / 3 - 1;
  }
  // quad a,b,c,d anti-horário visto da frente
  quad(a, b, c, d, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l;
    const w = Math.sqrt(ux * ux + uy * uy + uz * uz), h = Math.sqrt(vx * vx + vy * vy + vz * vz); uv = uv || [0, 0, w, 0, w, h, 0, h];
    const i = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1]); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[3]); this.v(c[0], c[1], c[2], nx, ny, nz, uv[4], uv[5]); this.v(d[0], d[1], d[2], nx, ny, nz, uv[6], uv[7]); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); return i;
  }
  tri(a, b, c, uv = [0, 0, 1, 0, .5, 1]) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l; const i = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1]); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[3]); this.v(c[0], c[1], c[2], nx, ny, nz, uv[4], uv[5]); this.i.push(i, i + 1, i + 2); }
  box(cx, cy, cz, sx, sy, sz, ry = 0, bottom = false) { // centro + tamanhos
    const c = Math.cos(ry), s = Math.sin(ry), X = sx / 2, Y = sy / 2, Z = sz / 2, P = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
    this.quad(P(-X, -Y, Z), P(X, -Y, Z), P(X, Y, Z), P(-X, Y, Z)); this.quad(P(X, -Y, -Z), P(-X, -Y, -Z), P(-X, Y, -Z), P(X, Y, -Z)); this.quad(P(X, -Y, Z), P(X, -Y, -Z), P(X, Y, -Z), P(X, Y, Z)); this.quad(P(-X, -Y, -Z), P(-X, -Y, Z), P(-X, Y, Z), P(-X, Y, -Z)); this.quad(P(-X, Y, Z), P(X, Y, Z), P(X, Y, -Z), P(-X, Y, -Z)); if (bottom) this.quad(P(-X, -Y, -Z), P(X, -Y, -Z), P(X, -Y, Z), P(-X, -Y, Z));
  }
  // cilindro/cone entre dois pontos
  cyl(a, b, r0, r1 = r0, n = 8, cap = true) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1, w = d.map(x => x / L), t = Math.abs(w[1]) < .9 ? [0, 1, 0] : [1, 0, 0], u = cross(t, w), ul = Math.hypot(...u); u.forEach((_, i) => u[i] /= ul); const v = cross(w, u), s = (r0 - r1) / L; const i0 = this.p.length / 3;
    for (let k = 0; k <= n; k++) { const A = k / n * 2 * Math.PI, c = Math.cos(A), e = Math.sin(A), X = u[0] * c + v[0] * e, Y = u[1] * c + v[1] * e, Z = u[2] * c + v[2] * e, nx = X + w[0] * s, ny = Y + w[1] * s, nz = Z + w[2] * s, uu = k / n * 6.28 * Math.max(r0, r1); this.v(a[0] + X * r0, a[1] + Y * r0, a[2] + Z * r0, nx, ny, nz, uu, 0); this.v(b[0] + X * r1, b[1] + Y * r1, b[2] + Z * r1, nx, ny, nz, uu, L); }
    for (let k = 0; k < n; k++) { const i = i0 + k * 2; this.i.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
    if (cap) for (const [q, r, sg] of [[b, r1, 1], [a, r0, -1]]) { if (r < .001) continue; const c = this.v(...q, w[0] * sg, w[1] * sg, w[2] * sg); for (let k = 0; k <= n; k++) { const A = k / n * 2 * Math.PI, x = Math.cos(A) * r, y = Math.sin(A) * r; this.v(q[0] + u[0] * x + v[0] * y, q[1] + u[1] * x + v[1] * y, q[2] + u[2] * x + v[2] * y, w[0] * sg, w[1] * sg, w[2] * sg); } for (let k = 0; k < n; k++) sg > 0 ? this.i.push(c, c + k + 1, c + k + 2) : this.i.push(c, c + k + 2, c + k + 1); }
  }
  sph(cx, cy, cz, rx, ry = rx, rz = rx, n = 10, m = 7) { const i0 = this.p.length / 3; for (let j = 0; j <= m; j++) { const t = j / m * Math.PI, s = Math.sin(t), c = Math.cos(t); for (let k = 0; k <= n; k++) { const f = k / n * 2 * Math.PI, x = s * Math.cos(f), z = s * Math.sin(f); this.v(cx + x * rx, cy + c * ry, cz + z * rz, x / rx, c / ry, z / rz, k / n, j / m); } } for (let j = 0; j < m; j++) for (let k = 0; k < n; k++) { const a = i0 + j * (n + 1) + k, b = a + n + 1; this.i.push(a, a + 1, b, b, a + 1, b + 1); } }
  torus(cx, cy, cz, R, r, axis = 'x', n = 20, m = 10) { const i0 = this.p.length / 3; for (let j = 0; j <= n; j++) { const A = j / n * 6.28319, c = Math.cos(A), s = Math.sin(A); for (let k = 0; k <= m; k++) { const B = k / m * 6.28319, q = Math.cos(B), w = Math.sin(B); const a = [w, c * q, s * q], pz = [w * r, c * (R + q * r), s * (R + q * r)]; const M = axis === 'x' ? v => v : axis === 'z' ? v => [v[1], v[2], v[0]] : v => [v[1], v[0], -v[2]]; const p = M(pz), N = M(a); this.v(cx + p[0], cy + p[1], cz + p[2], ...N, j / n, k / m); } } for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const a = i0 + j * (m + 1) + k, b = a + m + 1; this.i.push(a, b, a + 1, a + 1, b, b + 1); } }
  esvazia() { this.p = []; this.n = []; this.c = []; this.u = []; this.a = []; this.i = []; } // a malha já saiu daqui
  build() {
    const g = new THREE.BufferGeometry(), N = this.p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); const n = new Int8Array(N * 4), c = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) { n[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127); c[i * 4 + k] = Math.round(clamp(this.c[i * 3 + k]) * 255); } c[i * 4 + 3] = 255; }
    g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(this.a), 4)); g.setIndex(N > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); return g;
  }
}
// lista que cresce em memória corrida e já guarda no formato final: serve às malhas grandes da cidade, que passam de milhões de números.
// Aceita push() e length como a lista comum, mas não o acesso por posição.
class Lista { constructor(T, f) { this.d = new T(256); this.length = 0; this.f = f; }
  cabe(n) { if (this.length + n > this.d.length) { const d = new this.d.constructor(Math.max(this.d.length * 2, this.length + n)); d.set(this.d); this.d = d; } }
  push(...v) { this.cabe(v.length); const f = this.f; for (let i = 0; i < v.length; i++) this.d[this.length++] = f ? f(v[i]) : v[i]; return this.length; } }
const R127 = x => Math.round(x * 127), R255 = x => Math.round(clamp(x) * 255);
export class GeoG extends Geo {
  constructor() { super(); this.p = new Lista(Float32Array); this.n = new Lista(Int8Array, R127); this.c = new Lista(Uint8Array, R255); this.u = new Lista(Float32Array); this.a = new Lista(Float32Array); this.i = new Lista(Uint32Array); }
  v(x, y, z, nx, ny, nz, u = 0, v = 0) {
    if (this.m) { const e = this.m.elements, X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14], a = e[0] * nx + e[4] * ny + e[8] * nz, b = e[1] * nx + e[5] * ny + e[9] * nz, c = e[2] * nx + e[6] * ny + e[10] * nz, l = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); x = X; y = Y; z = Z; nx = a * l; ny = b * l; nz = c * l; }
    const { p, n, c, u: q, a, col, par } = this, j = p.length, k = q.length, l = a.length; p.cabe(3); n.cabe(3); c.cabe(3); q.cabe(2); a.cabe(4); let d = p.d; d[j] = x; d[j + 1] = y; d[j + 2] = z; d = n.d; d[j] = Math.round(nx * 127); d[j + 1] = Math.round(ny * 127); d[j + 2] = Math.round(nz * 127); d = c.d; d[j] = Math.round(clamp(col[0]) * 255); d[j + 1] = Math.round(clamp(col[1]) * 255); d[j + 2] = Math.round(clamp(col[2]) * 255);
    d = q.d; d[k] = u; d[k + 1] = v; d = a.d; d[l] = par[0]; d[l + 1] = par[1]; d[l + 2] = par[2]; d[l + 3] = par[3]; p.length = n.length = c.length = j + 3; q.length = k + 2; a.length = l + 4; return j / 3;
  }
  build() {
    const g = new THREE.BufferGeometry(), N = this.p.length / 3, n = new Int8Array(N * 4), c = new Uint8Array(N * 4), a = this.n.d, b = this.c.d, F = (l, k) => new THREE.BufferAttribute(l.d.slice(0, l.length), k); for (let i = 0, j = 0, k = 0; i < N; i++, j += 3, k += 4) { n[k] = a[j]; n[k + 1] = a[j + 1]; n[k + 2] = a[j + 2]; c[k] = b[j]; c[k + 1] = b[j + 1]; c[k + 2] = b[j + 2]; c[k + 3] = 255; } if (this.chao) { const p = this.p.d, t = this.a.d; for (let i = 0; i < N; i++) if (suja(t[i * 4])) c[i * 4 + 3] = codifica(p[i * 3 + 1] - this.chao(p[i * 3], p[i * 3 + 2])); }
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('aP', F(this.a, 4)); g.setIndex(N > 65535 ? F(this.i, 1) : new THREE.BufferAttribute(new Uint16Array(this.i.d.subarray(0, this.i.length)), 1)); return g;
  }
}
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const SL = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
export const hex = h => [SL((h >> 16 & 255) / 255), SL((h >> 8 & 255) / 255), SL((h & 255) / 255)];

// o que pode atrasar um quadro (resolução nova, malha que chega) se anuncia aqui; ?fps junta com os quadros que travaram
export const MARCAS = []; export const marca = n => { MARCAS.push([performance.now(), n]); if (MARCAS.length > 40) MARCAS.shift(); };
// arquivo binário, com ou sem gzip ou aperto por dentro
export async function gunzip(url, onp) { const b = await abre(url); onp && onp(); return b; }
