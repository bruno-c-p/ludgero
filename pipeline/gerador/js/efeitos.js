// Efeitos do quadro que dependem da junção (post.js): sombra de contato, reflexo do que está na tela, luz no ar, borrão de movimento e a vista que se acostuma à claridade.
// Cada um tem um interruptor em FX. ?sem=contato,reflexo,ar,borrao,olho desliga na abertura; ?medir mede quanto cada um custa. Em tela de toque começam desligados.
import * as THREE from 'three'; import { U } from './core.js';
const qs = new URLSearchParams(location.search), sem = (qs.get('sem') || '').split(',');
export const toque = qs.has('toque') || matchMedia('(pointer:coarse)').matches; // ?toque faz o computador abrir como o celular
export const FX = Object.fromEntries(['contato', 'reflexo', 'ar', 'borrao', 'olho'].map(k => [k, !toque && !sem.includes(k)]));
export const JUNTA = qs.has('junta') ? qs.get('junta') !== '0' : !toque; // junção de quadros: ligada no computador, ?junta=0 volta ao MSAA
const RUIDO = 'float ig_(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';

// ---------- sombra de contato (trecho do passe mcj) ----------
// Um raio curto até o sol, pela profundidade da tela: pega o que o mapa de sombra não resolve (sapato no chão, pneu, soleira, folha, grade).
// O alfa da cena guarda quanto da luz do ponto não vem do sol: só a parte do sol escurece, e o que já está na sombra não escurece duas vezes.
export const CONTATO_PARS = RUIDO + `uniform vec3 uSv,uSc;uniform mat4 uP;uniform float uCt,uFr;float vz(vec2 w){float d=texture2D(tD,w).r;d=uRev>.5?max(d,1e-7):d*2.-1.;return -(uIP[2][2]*d+uIP[3][2])/(uIP[2][3]*d+uIP[3][3]);}`;
// fz_ é a folga de um ponto: com a resolução baixa, o chão rasante fazia sombra nele mesmo, em trama
export const CONTATO = `if(uCt>.5&&z<70.){float fs=1.-clamp(c4.a,0.,1.);if(fs>.03){float j=ig_(gl_FragCoord.xy+uFr*5.588238),R=.28+min(z*.035,1.3),sh=0.;
  for(int i=0;i<NS;i++){float k=(float(i)+j)/float(NS),s=.012+z*.0016+R*k*k;vec3 q=p+uSv*s;vec4 h=uP*vec4(q,1.);vec2 w=h.xy/h.w*.5+.5;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)break;float e=-q.z-vz(w);if(e>.006+s*.05+z*.0008+fz_&&e<.10+s*.55+fz_){sh=1.-smoothstep(.55,1.,k);break;}}
  sh*=(1.-smoothstep(45.,70.,z))*smoothstep(.7,1.6,z);vec3 sc=uSc/max(dot(uSc,vec3(.3,.6,.1)),1e-4);col=max(col*(1.-fs*sh*mix(vec3(1.),sc,.35)),col*.04);}}`;

// ---------- reflexo do que está na tela, dentro do material ----------
// Quem é liso (vidro, lataria, poça, água, metal) segue o raio refletido pela profundidade do quadro anterior e troca o céu do mapa de ambiente pelo que a tela mostra ali.
// Fica no material, e não num passe por cima, porque assim vale a normal de verdade, a rugosidade e o Fresnel de cada um.
export const ESP_PARS = `uniform highp sampler2D uEc; uniform mat4 uEm; uniform vec4 uEs; // cor e distância do quadro anterior, em meia resolução, numa imagem só: o material já usa quase as 16 permitidas
 uniform float uEl; float eD_=1e3; // até onde o raio foi
vec4 espelha(vec3 p,vec3 r,float ru,float d,float nv){ // nv: quanto a superfície encara a câmera. Rasante, um ponto da imagem guardada cobre metros de chão, e sem essa folga a água acerta a si mesma em pontinhos
  vec3 h=fract(vec3(52.9829189,31.17,71.31)*fract(dot(floor(gl_FragCoord.xy*.5)+uSor*5.588238,vec2(.06711056,.00583715)))+vec3(.25,.5,.75)*dot(mod(floor(gl_FragCoord.xy)+vec2(uSor,floor(uSor*.5)),2.),vec2(1.,2.))); /* os quatro pontos que vizinhos() junta sorteiam cada um a sua quarta parte */ r=normalize(r+(h-.5)*ru*ru*1.1);
  float fo=d*1.3/(uEs.w*max(nv,.02)),s=.06+d*.006+fo*.6,a=0.; s*=.75+.5*h.x;
  for(int i=0;i<ESP_N;i++){ vec4 k=uEm*vec4(p+r*s,1.); if(k.w<.1) break; vec2 w=k.xy/k.w*.5+.5; if(w.x<0.||w.y<0.||w.x>1.||w.y>1.) break;
    float e=k.w-texelFetch(uEc,ivec2(w*uEs.zw),0).a;
    if(e>.015+s*.01+fo&&e<.25+s*.45+fo*2.){ float l=a,m=s; for(int j=0;j<4;j++){ float q=(l+m)*.5; k=uEm*vec4(p+r*q,1.); vec2 x=k.xy/k.w*.5+.5; if(k.w-texelFetch(uEc,ivec2(x*uEs.zw),0).a>0.){ m=q; w=x; } else l=q; }
      eD_=m; vec2 b=min(w,1.-w); return vec4(min(textureLod(uEc,w*uEs.xy,0.).rgb,vec3(12.)),smoothstep(0.,.08,b.x)*smoothstep(0.,.10,b.y)*(1.-smoothstep(60.,140.,s))); }
    a=s; s*=ESP_K; }
  return vec4(0.); }
// média com os três pontos vizinhos, sem ler nada: folha que ora pega o raio, ora não, vira meio-tom em vez de sal e pimenta. Devolve a cor já vezes o alfa
vec4 vizinhos(vec4 v){ v.rgb*=v.a; vec2 l=1.-2.*mod(floor(gl_FragCoord.xy),2.); v+=.5*l.x*dFdx(v); v+=.5*l.y*dFdy(v); return max(v,0.); }`;
export const ESP = `#if defined(STANDARD)&&defined(RE_IndirectSpecular)&&!defined(FOLHA_)&&!defined(LEVE)
vec4 esp_=vec4(0.); if(uEl>.5){ float cd_=distance(vWP,cameraPosition);
#ifdef USE_CLEARCOAT
 vec3 rl_=inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix); float bx_=1.-smoothstep(.12,.34,rl_.y); if(cd_<60.&&bx_>0.&&CC>0.){ esp_=espelha(vWP,rl_,material.clearcoatRoughness,cd_,1.); esp_.a*=smoothstep(.35,.9,eD_)*bx_*.65; } /* raio que sobe acerta copa de árvore furada e vira chuvisco no capô: ali fica o céu do mapa de ambiente */ /* a lataria não reflete a si mesma: de tão perto o raio acerta a própria curva e risca */
 esp_=vizinhos(esp_); clearcoatRadiance=clearcoatRadiance*(1.-esp_.a)+esp_.rgb*.7; if(material.roughness<.3) radiance=radiance*(1.-esp_.a*.8)+esp_.rgb*.56;
#else
 float el_=1.-smoothstep(mix(.24,.45,uWet),mix(.44,.70,uWet),material.roughness); /* piso seco não espelha */ if(el_>.01&&cd_<160.){ esp_=espelha(vWP,inverseTransformDirection(reflect(-geometryViewDir,geometryNormal),viewMatrix),min(material.roughness,.10),cd_,dot(geometryViewDir,normalize(vNormal))); esp_.a*=el_; }
 esp_=vizinhos(esp_); radiance=radiance*(1.-esp_.a)+esp_.rgb;
#endif
 gEs_=esp_.a; totalEmissiveRadiance-=gPo_*gEs_; }
#endif
`;
export const ESPU = { uEc: { value: null }, uEm: { value: new THREE.Matrix4() }, uEs: { value: new THREE.Vector4(1, 1, 1, 1) }, uEl: { value: 0 } };

// ---------- passes de tela ----------
export function passes(M, lin, q) {
  const T = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() }), M4 = () => ({ value: new THREE.Matrix4() }), F = v => ({ value: v });
  return {
    // Luz do sol no ar: de quanto do caminho até o ponto recebe sol, lendo o mapa de sombra. É o que faz o feixe entre as copas e atrás da torre. Sai (quantidade, distância)
    ar: M(lin + RUIDO + `uniform highp sampler2DShadow mS;uniform mat4 uV,uSm[NCAS];uniform vec4 uSd[NCAS];uniform float uFr,uAl,uCh;
      float luz(vec3 w,float z){for(int i=0;i<NCAS;i++){if(z<uSd[i].y||i==NCAS-1){vec4 c=uSm[i]*vec4(w,1.);vec3 k=c.xyz/c.w;if(z>uSd[NCAS-1].y||k.z<0.||k.z>1.)return 1.;return texture(mS,k);}}return 1.;}
      void main(){vec2 c0=(floor(vUv/uPx+.02)+.5)*uPx;bool ce=sky(c0);vec3 p=vp(c0);float z=ce?6e4:-p.z,L=ce?uAl:min(length(p),uAl);vec3 r=normalize(p);float j=ig_(gl_FragCoord.xy+uFr*5.588238),s=0.;
       vec3 o=uV[3].xyz,d=mat3(uV)*r;for(int i=0;i<NV;i++){float a=(float(i)+j)/float(NV);float t=L*a*sqrt(a);vec3 w=o+d*t;s+=luz(w,-r.z*t)*sqrt(a)*exp(-max(w.y-uCh,0.)/26.);}
       gl_FragColor=vec4(s*1.5/float(NV)*L/uAl,min(z,6e4),0.,0.);}`, { tD: T(), mS: T(), uIP: M4(), uV: M4(), uPx: V2(), uRev: F(0), uSm: F([]), uSd: F([]), uFr: F(0), uAl: F(90), uCh: F(0) }, { defines: { NV: [6, 10, 16][q], NCAS: q ? 3 : 2 } }),
    // Borrão de movimento: o maior deslocamento de cada ladrilho, depois o dos vizinhos, e aí a média ao longo dele. Quem está na frente não puxa cor de trás e quem corre borra para fora da própria borda
    lad: M(`uniform sampler2D tV;uniform vec2 uPx,uC;uniform float uOb;void main(){vec2 b=(floor(gl_FragCoord.xy)*16.+.5)*uPx,m=vec2(0.);float g=0.;for(int y=0;y<16;y+=3)for(int x=0;x<16;x+=3){vec2 v=texture2D(tV,min(b+vec2(x,y)*uPx,vec2(1.)-uPx*.5)).xy*uC*uOb;float l=dot(v,v);if(l>g){g=l;m=v;}}gl_FragColor=vec4(m,sqrt(g),1.);}`, { tV: T(), uPx: V2(), uC: V2(), uOb: F(1) }),
    viz: M(`uniform sampler2D tV;uniform vec2 uPx;void main(){vec3 m=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 v=texture2D(tV,clamp(vUv+vec2(x,y)*uPx,uPx*.5,1.-uPx*.5)).xyz;if(v.z>m.z)m=v;}float k=min(m.z,UMAX)/max(m.z,1e-4);gl_FragColor=vec4(m.xy*k,m.z*k,1.);}`.replaceAll('UMAX', '42.'), { tV: T(), uPx: V2() }),
    bor: M(RUIDO + `uniform sampler2D t,tV,tM;uniform vec2 uC;uniform float uOb,uFr;void main(){vec3 c=texture2D(t,vUv).rgb;vec2 m=texture2D(tM,vUv).xy;float L=length(m);if(L<.6){gl_FragColor=vec4(c,1.);return;} int n=clamp(int(ceil(L*.5))+2,3,NB); // rastro curto não precisa de todas as leituras
      vec4 a=texture2D(tV,vUv);float z=a.z,l=max(min(length(a.xy*uC*uOb),42.),.5),j=ig_(gl_FragCoord.xy+uFr*5.588238)-.5,w=1./l;vec3 s=c*w;
      for(int i=0;i<NB;i++){if(i>=n)break;float k=(float(i)+.5+j)/float(n)*2.-1.;vec2 u=vUv+m*k*.5/uC;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;vec4 b=texture2D(tV,u);float d=abs(k)*L*.5,lb=min(length(b.xy*uC*uOb),42.),f=clamp(1.-(b.z-z)/(.05*z+.05),0.,1.),t2=clamp(1.-(z-b.z)/(.05*z+.05),0.,1.);
        float g=f*clamp(1.-d*2./max(lb,.5)+1.,0.,1.)/max(lb,.5)+t2*clamp(1.-d*2./l+1.,0.,1.)/l;s+=texture2D(t,u).rgb*g;w+=g;}
      gl_FragColor=vec4(s/w,1.);}`, { t: T(), tV: T(), tM: T(), uC: V2(), uOb: F(1), uFr: F(0) }, { defines: { NB: [6, 10, 16][q] } }),
    // O que os materiais lisos vão refletir no próximo quadro: cor em meia resolução e, no alfa, a distância
    esp: M(`uniform sampler2D t,tV;uniform vec2 uPx;void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(60.)),texture2D(tV,(floor(vUv/uPx)+.5)*uPx).b);}`, { t: T(), tV: T(), uPx: V2() }),
    // Um ponto só: a claridade média da vista, com mais peso no meio, seguindo devagar a do quadro (mais rápido para se fechar do que para se abrir)
    olho: M(`uniform sampler2D t,tH;uniform float uE,uK;void main(){float s=0.,w=0.;for(int y=0;y<9;y++)for(int x=0;x<14;x++){vec2 u=(vec2(x,y)+.5)/vec2(14.,9.);vec2 d=u-vec2(.5,.45);float k=exp(-dot(d,d)*5.);s+=k*log2(clamp(dot(texture2D(t,u).rgb,vec3(.3,.6,.1))*uE,.004,8.));w+=k;}s/=w;float a=texture2D(tH,vec2(.5)).r;float k=uK>=1.?1.:1.-pow(1.-uK,s>a?1.8:1.);gl_FragColor=vec4(mix(a,s,k),0.,0.,1.);}`, { t: T(), tH: T(), uE: U.uExp, uK: F(1) }),
  };
}
