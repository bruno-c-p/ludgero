// Luz nas folhas: frente, verso translúcido, sombra própria da copa e brilho de folha lisa. Usada por perto, impostor e capim.
import { std } from './core.js';
const PARS = `
vec3 gLf; float gCA=1., gTr=1., gFol=1., gMed=0., gEsp=1.;
void RE_Direct_Folha(const in IncidentLight dl,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){
  if(gFol<.5){ RE_Direct_Physical(dl,gp,gn,gv,gc,m,r); return; }
  float d=dot(gLf,dl.direction), c=dot(gn,dl.direction), fr=max(d,0.), tr=max(-d,0.);
  if(gMed>.5){ float q=dot(gv,dl.direction); fr=mix(.30*(1.+q),max(c,0.),.25); tr=.30*(1.-q); fr*=.6; tr*=.6; } // impostor: média de folhas viradas ao acaso
  vec3 E=dl.color*clamp(c*.5+.62,.08,1.)*mix(gCA,1.,.45)*RECIPROCAL_PI;
  r.directDiffuse+=E*m.diffuseColor*(fr+vec3(1.30,1.22,.52)*tr*gTr);
  if(gEsp>.01) r.directSpecular+=E*3.1416*fr*gEsp*BRDF_GGX(dl.direction,gv,gLf,m);
}
#define FOLHA_
#undef RE_Direct
#define RE_Direct RE_Direct_Folha
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float nitida(float a){ return clamp((a-.5)/max(fwidth(a),.002)+.5,0.,1.); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 tinta(vec3 c,vec2 ip){ float a=h21(ip),b=h21(ip+17.3); return c*mix(vec3(.88,.95,.96),vec3(1.12,1.05,.90),a)*(.84+.30*b); }`;
// A maior parte de um cartão de folhas é transparente, e discard não impede a placa de fazer a conta da luz até o fim. Onde os vizinhos do grupo de 2x2 também
// são transparentes a conta acaba aqui; na beira da folha ela segue, porque o ponto ao lado precisa dela para as derivadas.
const CEDO = '{ float viz_=diffuseColor.a+abs(dFdx(diffuseColor.a))+abs(dFdy(diffuseColor.a)); if(diffuseColor.a<.03) discard; if(viz_<.03) return; }';
export const folha = (p, o) => { const m = std(p, { ...o, fl: `if(gFol>.5){ reflectedLight.indirectDiffuse*=mix(gCA,mix(2.1,1.2,uNight),.55); reflectedLight.indirectSpecular*=gCA*.35*gEsp; } ${o.fl || ''}` }), a = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { a(s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + PARS).replaceAll('if(diffuseColor.a<.03) discard;', CEDO); }; return m; };
// hash no vértice, igual ao do fragmento
export const H21 = 'float h21v(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }';
