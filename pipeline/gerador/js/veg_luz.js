// Luz nas folhas: frente, verso translúcido, sombra própria da copa e brilho de folha lisa. Usada por perto, impostor e capim.
import { THREE, std, SORTEIO } from './core.js'; import { toque } from './efeitos.js';
const PARS = `
vec3 gLf; float gCA=1., gTr=1., gFol=1., gMed=0., gEsp=1., gCopa=0., gBri=1.; vec3 gPl; // gBri: o brilho some com a distância, onde a folha é menor que um ponto, e a conta dele também
void RE_Direct_Folha(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){
  if(gFol<.5){ RE_Direct_Physical(dl,gp,gn,gv,gc,m,r); return; }
  float d=dot(gLf,dl.direction), c=dot(gn,dl.direction), fr=max(d,0.), tr=max(-d,0.);
  if(gCopa>.5){ // copa: o lado dela que olha para o sol e o quanto a folha está enterrada mandam mais que o plano do cartão; a luz que atravessa é verde, e forte só contra o sol
    float q=dot(gv,dl.direction), sl=smoothstep(-.80,.60,c+(gCA-.55)*.9);
    if(gMed>.5){ sl=smoothstep(-.45,.75,c+(gCA-.5)*1.5); fr=mix(.30*(1.+q),max(c,0.),.45)*.45; tr=.10*(1.-q); } /* de longe as folhas de cima já descontam a sombra que fazem nas outras */ else fr=(fr+.10)/1.10;
    vec3 E=dl.color*mix(.14,1.,sl)*RECIPROCAL_PI; float cs=max(-q,0.);
    r.directDiffuse+=E*m.diffuseColor*(fr+vec3(1.12,1.38,.40)*tr*gTr*(.62+1.2*cs*cs*cs));
    if(gEsp*gBri>.01&&d>0.) r.directSpecular+=E*3.1416*d*gEsp*gBri*min(BRDF_GGX(dl.direction,gv,gLf,m),vec3(.045));
    return;
  }
  if(gMed>.5){ float q=dot(gv,dl.direction); fr=mix(.30*(1.+q),max(c,0.),.25); tr=.30*(1.-q); fr*=.6; tr*=.6; } // impostor: média de folhas viradas ao acaso
  vec3 E=dl.color*clamp(c*.5+.62,.08,1.)*mix(gCA,1.,.45)*RECIPROCAL_PI;
  r.directDiffuse+=E*m.diffuseColor*(fr+vec3(2.15,1.85,.62)*tr*gTr);
  if(gEsp*gBri>.01&&fr>0.) r.directSpecular+=E*3.1416*fr*gEsp*gBri*min(BRDF_GGX(dl.direction,gv,gLf,m),vec3(.045)); /* contra o sol rasante a folha virava um papel branco */
}
#define FOLHA_
#undef RE_Direct
#define RE_Direct RE_Direct_Folha
float ign(vec2 p){ p+=uSor*5.588238; return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float nitida(float a){ return clamp((a-.5)/max(fwidth(a),.002)+.5,0.,1.); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
// cartão visto de lado vira um risco: perde as folhas aos poucos até sumir. Devolve o fator: um inout float com q.a o WebGPU do Chrome recusa
float placa(){ gPl=normalize(cross(dFdx(vWP),dFdy(vWP))); vec3 v=normalize(cameraPosition-vWP); float d=dot(gPl,v); if(d<0.) gPl=-gPl; return mix(.42,1.,smoothstep(.04,.34,abs(d))); }
// folha verde e flor clara têm um teto de claridade, senão a pintada estoura no sol
vec3 teto(vec3 c){ float e=max(c.r,c.b); return c*min(1.,mix(.62,.20,smoothstep(1.,1.25,c.g/max(e,.001)))/max(max(e,c.g),.001)); }
// normal da folha: a foto do ramo inclina cada folhinha, e o conjunto é puxado para a normal da copa
vec3 viraFolha(vec3 t,vec2 uv,vec3 n){ vec3 a=dFdx(vWP),b=dFdy(vWP); vec2 du=dFdx(uv),dv=dFdy(uv); vec3 T=a*dv.y-b*du.y,B=b*du.x-a*dv.x; float dt=du.x*dv.y-dv.x*du.y; T=normalize(T*sign(dt)+1e-9); B=normalize(B*sign(dt)+1e-9); t=t*2.-1.; return normalize((viewMatrix*vec4(normalize((T*t.x-B*t.y)*1.6+gPl*t.z),0.)).xyz*.9+n*.7); }
// variação de cor por trecho da copa, sem recorte entre um cartão e outro
vec3 manchas(float f){ float k=sin(vWP.x*1.7+sin(vWP.y*1.3)*1.4)*sin(vWP.z*1.9+vWP.y*1.1)*.5+.5; return mix(vec3(.86,.95,1.04),vec3(1.12,1.04,.86),k*.65+f*.35)*(.90+.20*fract(f*7.3)); }
vec3 tinta(vec3 c,vec2 ip){ float a=h21(ip),b=h21(ip+17.3); return c*mix(vec3(.86,.95,.86),vec3(1.20,1.06,.80),a)*(.78+.40*b); }`;
export const folha = (p, o) => { const m = std(p, { ...o, fc: (o.fc || '') + ' if(gFol>.5) diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.60)*mix(vec3(1.16,1.04,1.),vec3(.94,.98,1.04),uNight);', fl: `if(gCopa>.5){ reflectedLight.indirectDiffuse*=mix(mix(vec3(.95,1.20,.62),vec3(3.0,3.1,2.3),gCA*(.6+.4*gCA)),vec3(.35+.85*gCA),uNight); reflectedLight.indirectSpecular*=gCA*.35*gEsp; } /* no miolo da copa a luz chega pouca e filtrada pelas folhas */
    else if(gFol>.5){ reflectedLight.indirectDiffuse*=mix(gCA,mix(3.5,1.2,uNight),.55); reflectedLight.indirectSpecular*=gCA*.35*gEsp; } ${o.fl || ''}` }), a = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { a(s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + PARS); }; return m; };
// hash no vértice, igual ao do fragmento
export const H21 = 'float h21v(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }';
// Folha recortada em duas passadas. A primeira só grava a profundidade, com um programa curto que faz o recorte; a segunda pinta com teste de igualdade e sem recorte, então a placa descarta
// sozinha o que está tapado e a conta da luz roda uma vez por ponto, não uma por camada de folha. Os pontos cobertos são os mesmos, e a imagem também.
// A primeira passada vem antes de tudo: assim a parede, a rua e o morro atrás da copa também não são pintados à toa.
// folha2() é folha() com .previa, o material da primeira passada; previa(malha) põe na cena a malha dela, com as mesmas cópias.
// No celular fica desligada até ser medida lá; ?previa=1 liga e ?previa=0 desliga. O ?teste monta as duas formas para comparar e começa com ela desligada.
const QS = new URLSearchParams(location.search), DUAS = (QS.get('previa') ?? (toque && !QS.has('teste') ? '0' : '1')) !== '0', INV = s => { s.vertexShader = 'invariant gl_Position;\n' + s.vertexShader; }, junto = (m, f, vez) => { const a = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { a(s, r); f(s); }; m.vez = vez; return m; }; // vez: a ordem de lote.js
// O programa da primeira passada acaba no recorte: o resto é cortado do texto. Sair com return no meio deixava código morto, que o WebGPU não aceita
const FIM = '/*fim da previa*/';
export function folha2(p, o) {
  if (!DUAS) return folha(p, o); const { alphaToCoverage, ...q } = p, m = junto(folha({ ...q, depthFunc: THREE.EqualDepth, depthWrite: false }, { ...o, key: o.key + '_2' }), s => { INV(s); s.fragmentShader = '#define FOLHA2\n' + s.fragmentShader.replaceAll('discard;', ';'); }, 7);
  let solo; m.solo = () => solo ||= folha(p, o); m.previa = junto(folha({ ...p, colorWrite: false }, { ...o, key: o.key + '_1', fc: o.fc + '\nif(uSor>.5){ if(diffuseColor.a<' + SORTEIO + ') discard; diffuseColor.a=1.; } gl_FragColor=vec4(0.,0.,0.,diffuseColor.a);' + FIM }), s => { INV(s); const i = s.fragmentShader.indexOf(FIM); if (i < 0) throw Error('folha2: não achou onde cortar'); s.fragmentShader = s.fragmentShader.slice(0, i) + '\n}'; }, -1); return m;
}
// troca(false) volta à passada única com o jogo aberto, para medir. Fora disso é sempre a mesma coisa
const PARES = []; export const PREVIA = { liga: true, vez(v) { for (const [o] of PARES) for (const m of [o.material].flat()) if (m.previa) m.previa.vez = v; }, troca(v) { if (this.liga === v) return; this.liga = v; for (const [o, m, s] of PARES) o.material = v ? m : s(); } };
const NADA = new THREE.MeshBasicMaterial({ visible: false });
export function previa(o) {
  const L = Array.isArray(o.material) ? o.material : null, mat = L ? L.map(m => m.previa || NADA) : o.material.previa; if (!mat || L && !L.some(m => m.previa)) return null;
  const p = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, mat, 0) : new THREE.Mesh(o.geometry, mat); if (o.isInstancedMesh) { p.instanceMatrix = o.instanceMatrix; Object.defineProperty(p, 'count', { get: () => o.count, set() { } }); }
  Object.defineProperty(p, 'visible', { get: () => o.visible && PREVIA.liga, set() { } }); const M = o.material, um = m => m.solo ? m.solo() : m; let S; PARES.push([o, M, () => S ||= L ? M.map(um) : um(M)]); p.fonte = o; if (o.grupos) { p.onBeforeRender = o.onBeforeRender; p.onAfterRender = o.onAfterRender; } p.frustumCulled = o.frustumCulled; p.matrixAutoUpdate = false; p.renderOrder = o.renderOrder; return p;
}
