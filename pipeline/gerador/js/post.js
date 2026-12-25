// Pós-processamento: SSAO, junção dos quadros, bloom, raios de sol, tonemap AgX e gradação.
// A cena sai com menos pontos que a tela e com a câmera deslocada uma fração de ponto diferente a cada quadro. O passe `mta` junta os quadros na resolução
// cheia: é ele que alisa as bordas (não há MSAA) e devolve o detalhe. Cada ponto é buscado onde estava no quadro anterior (tempo.js).
import { THREE, U } from './core.js'; import { lotear, escolhe } from './lote.js'; import { Tempo, NC } from './tempo.js';
import { FX, ESPU, passes, CONTATO, CONTATO_PARS } from './efeitos.js'; import { prepara, guarda, acaba } from './tapado.js';
const VS = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(R, q) {
    this.R = R; this.q = q; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q > 0 ? 4 : 2 }); this.tempo = new Tempo(); this.taa = false; this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, o); this.ao2 = this.ao.clone(); this.b = []; for (let i = 0; i < 6; i++) this.b.push(new THREE.WebGLRenderTarget(4, 4, o)); this.ray = new THREE.WebGLRenderTarget(4, 4, o); this.rf = new THREE.WebGLRenderTarget(4, 4, o);
    this.o = o; this.cj = this.hi = null; this.junta = () => { if (!this.taa || this.cj) return; this.cj = new THREE.WebGLRenderTarget(4, 4, { ...o, count: 2 }); this.hi = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, o)); this.cj.textures[1].minFilter = this.cj.textures[1].magFilter = THREE.NearestFilter; this.vol = new THREE.WebGLRenderTarget(4, 4, this.o); this.vo2 = this.vol.clone(); this.lad = new THREE.WebGLRenderTarget(4, 4, { ...this.o, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.viz = this.lad.clone(); this.bo = this.vol.clone(); this.es = this.vol.clone(); this.ol = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { ...this.o, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); for (const a of this.ol) this.canto(a, 1, 1, 1, 1); this.cor(this.q > 1); }; this.cor(q > 1);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.m.frustumCulled = false; this.sc.add(this.m);
    // Os alvos têm sempre o tamanho da tela cheia e a imagem ocupa só um canto deles: assim a resolução muda sem a placa recriar nada.
    // Cada leitura de um alvo passa por lê_, que aponta para o canto usado e não deixa a borda puxar o que sobrou fora dele.
    const M = (f, u, b) => { const l = Object.keys(u).filter(k => /^t[A-Z]?$/.test(k)); for (const k of l) { u[k + '_e'] = { value: new THREE.Vector4(1, 1, 1, 1) }; f = f.replaceAll(`texture2D(${k},`, `le_(${k},${k}_e,`); } return M0('vec4 le_(sampler2D t,vec4 e,vec2 u){return texture2D(t,min(u*e.xy,e.zw));}\n' + l.map(k => `uniform vec4 ${k}_e;`).join('') + f, u, b); };
    const M0 = (f, u, b) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, uniforms: u, depthTest: false, depthWrite: false, ...(b || {}) });
    const T = () => ({ value: null }); const lin = `uniform sampler2D tD;uniform mat4 uIP;uniform float uRev;uniform vec2 uPx;vec3 vp(vec2 u){u=(floor(u/uPx)+.5)*uPx;float d=texture2D(tD,u).r;vec4 p=uIP*vec4(u*2.-1.,uRev>.5?d:d*2.-1.,1.);return p.xyz/p.w;}bool sky(vec2 u){float d=texture2D(tD,u).r;return uRev>.5?d<1e-6:d>.999999;}`;
    // Oclusão em meia resolução pelo horizonte visível (GTAO): em 2 cortes por pixel acha até que altura o céu está tapado de cada lado.
    // Os 16 ângulos se repetem num ladrilho de 4x4, que é o tamanho exato do borrão seguinte: sai liso, sem trama. Os passos se juntam perto do ponto (quina, pé de parede).
    // Sai (oclusão, profundidade, brilho rebatido, calor do brilho): as mesmas amostras trazem a luz de vitrine e parede ao sol para o que está perto.
    this.mao = M(lin + `uniform sampler2D tC;uniform mat4 uP;uniform float uGI,uAb;const float HP=1.5707963;
      float arco(float h,float n,float c){return -cos(2.*h-n)+c+2.*h*sin(n);}
      void main(){vec2 c0=(floor(vUv/uPx+.02)+.5)*uPx; // o centro do pixel de meia resolução cai na divisa de dois da cheia: escolhe sempre o mesmo, senão risca
      if(sky(c0)){gl_FragColor=vec4(1.,6e4,0.,0.);return;}vec3 p=vp(c0);vec3 dx=vp(c0+vec2(uPx.x,0.))-p,dx2=p-vp(c0-vec2(uPx.x,0.)),dy=vp(c0+vec2(0.,uPx.y))-p,dy2=p-vp(c0-vec2(0.,uPx.y));if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;vec3 n=normalize(cross(dx,dy)),v=normalize(-p);
      ivec2 g=ivec2(gl_FragCoord.xy)&3;float a=float((g.y*4+g.x*5)&15),b=float((g.x*4+g.y*9+g.x*g.y*2)&15);a=(a+.5)/16.;b=(b+.5)/16.;
      float R=(1.7+min(-p.z*.05,3.6))*uAb,o=0.;vec3 gi=vec3(0.);vec2 k=vec2(uP[0][0],uP[1][1])*.5*R/-p.z;
      for(int s=0;s<2;s++){float f=(float(s)+a)*HP;vec2 d=vec2(cos(f),sin(f));vec3 D=vec3(d,0.),E=normalize(cross(D,v)),q=n-E*dot(n,E);float ql=max(length(q),1e-4),cn=clamp(dot(q,v)/ql,-1.,1.),nn=sign(dot(D-v*dot(D,v),q))*acos(cn),H[2];
       for(int l=0;l<2;l++){float sd=l==0?1.:-1.,b0=cos(nn+sd*HP),h=b0;for(int i=0;i<NA;i++){float r=(float(i)+b)/float(NA);r=r*r;vec2 u=c0+sd*d*max(r*k,uPx*(1.5+float(i)));if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;vec3 w=vp(u)-p;float L=max(length(w),1e-3),c=dot(w,v)/L;h=max(h,mix(b0,c-.02,1.-smoothstep(R*.35,R,L)));
         if(uGI>.01&&L<14.)gi+=min(texture2D(tC,u).rgb,vec3(1.8))*max(dot(n,w)/L-.05,0.)/(1.+L*L*.10);}H[l]=acos(clamp(h,-1.,1.));}
       float h1=nn+min(H[0]-nn,HP),h0=nn+max(-H[1]-nn,-HP);o+=ql*.25*(arco(h1,nn,cn)+arco(h0,nn,cn));}
      gi*=uGI/float(NA*4);float Y=dot(gi,vec3(.3,.6,.1));gl_FragColor=vec4(clamp(o*.5,0.,1.),-p.z,Y,(gi.r-gi.b)/max(Y,1e-4));}`, { tD: T(), tC: T(), uIP: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uRev: { value: 0 }, uGI: { value: 0 }, uAb: { value: 1 } }, { defines: { NA: [2, 3, 5][q] } });
    this.mbl = M(`uniform sampler2D t;uniform vec2 uPx;void main(){float z=texture2D(t,vUv).g;vec3 s=vec3(0.);float w=1e-4,q=.05+z*.03;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 c=texture2D(t,vUv+vec2(x,y)*uPx);float k=max(0.,1.-abs(c.g-z)/q);k+=1e-5;s+=c.rba*k;w+=k;}s/=w;gl_FragColor=vec4(s.x,z,s.y,s.z);}`, { t: T(), uPx: { value: new THREE.Vector2() } });
    this.mdn = M(`uniform sampler2D t;uniform vec2 uPx;uniform float uTh;vec3 g(vec2 o){vec3 c=min(texture2D(t,vUv+o*uPx).rgb,vec3(24.));float l=max(c.r,max(c.g,c.b));return uTh>0.?c*smoothstep(uTh,uTh*2.4,l)/(1.+l*.04):c;}void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))/8.,1.);}`, { t: T(), uPx: { value: new THREE.Vector2() }, uTh: { value: 0 } });
    this.mup = M(`uniform sampler2D t;uniform vec2 uPx;uniform float uK;vec3 g(float x,float y){return texture2D(t,vUv+vec2(x,y)*uPx).rgb;}void main(){gl_FragColor=vec4((g(-1.,0.)*2.+g(1.,0.)*2.+g(0.,1.)*2.+g(0.,-1.)*2.+g(-1.,-1.)+g(1.,1.)+g(-1.,1.)+g(1.,-1.))/12.*uK,1.);}`, { t: T(), uPx: { value: new THREE.Vector2() }, uK: { value: 1 } }, { blending: THREE.AdditiveBlending });
    this.mray = M(`uniform sampler2D t,tD;uniform vec2 uS;uniform float uRev;void main(){vec2 d=(uS-vUv)/22.;vec2 p=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 s=vec3(0.);float w=1.;for(int i=0;i<22;i++){float z=texture2D(tD,p).r;bool k=uRev>.5?z<1e-6:z>.999999;if(k)s+=min(texture2D(t,p).rgb,vec3(6.))*w;w*=.955;p+=d;}gl_FragColor=vec4(s/22.,1.);}`, { t: T(), tD: T(), uS: { value: new THREE.Vector2() }, uRev: { value: 0 } });
    // Chão molhado: segue o raio refletido pela profundidade e traz o que já está na tela, forte na poça (mesmo ruído do piso) e fraco no resto. Passe pequeno, só com chuva e fora do Leve. Sai cor já pesada + peso
    this.mrf = M(lin + `uniform sampler2D tC,uNoise;uniform mat4 uP,uV;uniform float uK;void main(){gl_FragColor=vec4(0.);if(sky(vUv))return;vec3 p=vp(vUv);if(-p.z>70.)return;
      vec3 dx=vp(vUv+vec2(uPx.x,0.))-p,dx2=p-vp(vUv-vec2(uPx.x,0.)),dy=vp(vUv+vec2(0.,uPx.y))-p,dy2=p-vp(vUv-vec2(0.,uPx.y));if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;
      vec3 up=vec3(uV[0][1],uV[1][1],uV[2][1]);float ch=smoothstep(.95,.985,dot(normalize(cross(dx,dy)),up));vec3 c=texture2D(tC,vUv).rgb;ch*=1.-smoothstep(1.06,1.20,2.*c.g/max(c.r+c.b,1e-4));if(ch<.02)return; // grama não espelha
      vec2 W=(uV*vec4(p,1.)).xz;float po=smoothstep(.50,.62,texture2D(uNoise,W*.0043+.3).r*.55+texture2D(uNoise,W*.021).g*.45);
      vec3 v=normalize(p),r=reflect(v,up);float fr=.03+.97*pow(1.-max(dot(-v,up),0.),4.),s=.3,a0=0.;
      for(int i=0;i<NR;i++){vec3 q=p+r*s;vec4 k=uP*vec4(q,1.);if(k.w<=0.)return;vec2 w=k.xy/k.w*.5+.5;if(w.x<0.||w.x>1.||w.y>1.||w.y<0.)return;float e=vp(w).z-q.z;
       if(e>.02&&e<.6+s*.5){float l=a0,h=s,m=0.;for(int j=0;j<4;j++){m=(l+h)*.5;q=p+r*m;k=uP*vec4(q,1.);vec2 w2=k.xy/k.w*.5+.5;e=vp(w2).z-q.z;if(e>0.){h=m;w=w2;}else l=m;}
        q=p+r*h;if(vp(w).z-q.z>.12+h*.035){a0=s;s*=1.27;continue;} // o raio passou por trás de um fio ou galho: segue
        float b=mix(.004,.0012,po)*(1.+s*.12);vec3 a=vec3(0.);for(int j=-2;j<3;j++)a+=min(texture2D(tC,w+vec2(0.,float(j)*b)).rgb,vec3(5.));
        float f=smoothstep(0.,.22,min(w.x,1.-w.x))*smoothstep(0.,.10,1.-w.y)*(1.-smoothstep(35.,70.,-p.z)),g=clamp(fr*mix(.42,1.5,po)+.05*po,0.,.8)*f*ch*uK;gl_FragColor=vec4(a*.2*g,g);return;}
       a0=s;s*=1.27;}}`, { tD: T(), tC: T(), uNoise: U.uNoise, uIP: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uV: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uRev: { value: 0 }, uK: U.uWet }, { defines: { NR: 22 } });
    // oclusão, luz rebatida e reflexo do molhado por cima da cor: o acabamento faz isso sozinho, ou o passe `mcj` quando os quadros são juntados
    const OCL = `#if QF>0
       vec2 g=u/uPA-.5,b=floor(g),f=g-b;vec4 a=vec4(0.);float w=0.; // amplia a oclusão sem vazar pela borda dos objetos
       for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 o=vec2(i,j);vec4 q=texture2D(tA,(b+o+.5)*uPA);vec2 h=mix(1.-f,f,o);float k=(h.x*h.y+.002)/(.02+abs(q.g-z)/(.02+z*.012));a+=q*k;w+=k;}a/=w;
#else
       vec4 a=texture2D(tA,u);z=a.g;
#endif
       float Y=dot(col,vec3(.3,.6,.1)),ao=pow(a.r,mix(1.8,2.1,uDia));ao=mix(1.,ao,(1.-.55*smoothstep(.35,1.5,Y))*exp(-z*.0035)); // no sol a oclusão pesa menos: ali quem manda é a luz direta
       vec3 al=clamp(col/(max(Y,.02)+.15),0.,.85); // a quina de parede clara devolve luz da própria cor, então escurece menos e não fica encardida
       col*=ao/(1.-al*(1.-ao)*.55);
       col+=a.b*max(vec3(1.+a.a*.22,1.+a.a*.06,1.-a.a*.34),0.)*(.10+min(col/max(Y,.03),1.6)*.20);
#if QF>0
       if(uRf>.01){vec2 h=vec2(1.)/(vec2(textureSize(tM,0))*tM_e.xy);vec4 m=(texture2D(tM,u)*2.+texture2D(tM,u+vec2(h.x,h.y*.6))+texture2D(tM,u+vec2(-h.x,-h.y*.6))+texture2D(tM,u+vec2(-h.x*.4,h.y*1.8))+texture2D(tM,u+vec2(h.x*.4,-h.y*1.8)))/6.;col=col*(1.-m.a)+m.rgb;}
#endif`;
    const RAZ = `uniform sampler2D tD;uniform mat4 uIP;uniform float uRev;`;
    this.fx = FX; this.e = passes(M, lin, q);
    // Na resolução da cena: põe oclusão, luz rebatida, reflexo do molhado e raios por cima da cor, e anota de onde cada ponto veio no quadro anterior.
    // Sai a cor pronta e (deslocamento na tela, distância, 1 se é de um corpo que se move)
    this.mcj = M(`layout(location=1) out highp vec4 oV;uniform sampler2D t,tA,tR,tM,tX;` + RAZ + CONTATO_PARS + `uniform float uAr;uniform vec3 uAc;uniform float uRf,uRay,uDia;uniform vec2 uPA,uJ;uniform mat4 uAnt;uniform int uN;uniform mat4 uCx[${NC}],uCa[${NC}];uniform vec4 uCe[${NC}];
      void main(){vec2 u=vUv,c=u-.5;vec4 c4=texture2D(t,u);vec3 col=c4.rgb;float d=texture2D(tD,u).r;vec4 pz=uIP*vec4(c*2.,uRev>.5?max(d,1e-7):d*2.-1.,1.);vec3 p=pz.xyz/pz.w;float z=min(-p.z,5e4),fz_=min(fwidth(z),z*.03); // fz_: quanto a distância muda de um ponto para o vizinho
       ${CONTATO}
       ${OCL}
       if(uAr>0.){vec2 g2=vec2(textureSize(tX,0))*tX_e.xy,b2=floor(u*g2-.5),f2=u*g2-.5-b2;float s2=0.,w2=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 o=vec2(i,j);vec2 q=texture2D(tX,(b2+o+.5)/g2).rg;vec2 h=mix(1.-f2,f2,o);float k=(h.x*h.y+.002)/(.03+abs(q.g-z)/(.1+z*.03));s2+=q.r*k;w2+=k;}vec3 r=normalize(p);float m=max(dot(r,uSv),0.);col+=uAc*(uAr*s2/w2*(.10+.9*pow(m,6.)));}
       col+=texture2D(tR,u).rgb*uRay;gl_FragColor=vec4(col,1.);
       vec4 k=uAnt*vec4(p,1.);float mv=0.; // parado no mundo: só a câmera andou. Dentro da caixa de um carro ou de uma pessoa vale o movimento dela
       for(int i=0;i<${NC};i++){if(i>=uN)break;vec3 e=p-uCe[i].xyz;if(dot(e,e)>uCe[i].w)continue; /* longe da esfera em volta do corpo: nem faz a conta da caixa */ vec3 l=abs((uCx[i]*vec4(p,1.)).xyz);if(max(l.x,max(l.y,l.z))<1.){k=uCa[i]*vec4(p,1.);mv=1.;break;}}
       oV=vec4(u-uJ-(k.xy/k.w*.5+.5),z,mv);}`, { t: T(), tA: T(), tR: T(), tD: T(), tM: T(), tX: T(), uAr: { value: 0 }, uAc: { value: new THREE.Color() }, uSv: { value: new THREE.Vector3() }, uSc: U.uSunCol, uP: { value: new THREE.Matrix4() }, uCt: { value: 0 }, uFr: { value: 0 }, uIP: { value: new THREE.Matrix4() }, uRev: { value: 0 }, uPA: { value: new THREE.Vector2() }, uJ: { value: new THREE.Vector2() }, uRay: { value: 0 }, uRf: { value: 0 }, uDia: { value: 0 }, uAnt: { value: new THREE.Matrix4() }, uN: { value: 0 }, uCx: { value: this.tempo.cx }, uCa: { value: this.tempo.ca }, uCe: { value: this.tempo.ce } }, { defines: { QF: q, NS: [6, 10, 14][q] } });
    // Na resolução da tela: soma o quadro novo, que traz poucos pontos fora de lugar, ao que já se sabia. O alfa conta quantas amostras o ponto já juntou.
    this.mta = M(`uniform sampler2D t,tV,tH;uniform vec2 uL,uJ,uC;uniform float uE,uZ,uNo;
      vec3 vai(vec3 c){c*=uE;c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),c.r-c.b,dot(c,vec3(-.25,.5,-.25)));} // a conta é feita como o olho vê: lâmpada forte não apaga os vizinhos
      vec3 vem(vec3 y){float s=y.x-y.z;vec3 c=clamp(vec3(s+y.y*.5,y.x+y.z,s-y.y*.5),0.,.992);return c/(1.-max(c.r,max(c.g,c.b)))/uE;}
      vec4 hist(vec2 u){ // Catmull-Rom em 5 leituras: a imagem guardada não amolece ao andar
       vec2 p=u*uC,b=floor(p-.5)+.5,f=p-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=(b+w2/w)/uC,a=(b-1.)/uC,z=(b+2.)/uC;
       vec4 o=texture2D(tH,m),s=texture2D(tH,vec2(m.x,a.y))*(w.x*w0.y)+texture2D(tH,vec2(a.x,m.y))*(w0.x*w.y)+o*(w.x*w.y)+texture2D(tH,vec2(z.x,m.y))*(w3.x*w.y)+texture2D(tH,vec2(m.x,z.y))*(w.x*w3.y);
       return vec4(max(s.rgb/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.),o.a);}
      void main(){vec2 q=vUv*uL+uJ*uL,b=floor(q)+.5;vec3 s=vec3(0.),m=vec3(0.),n=vec3(0.),lo=vec3(9.),hi=vec3(-9.);float w=0.,g=0.;vec4 v=vec4(0.,0.,1e9,0.);
       for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(i,j),e=b+o-q;vec2 x=clamp((b+o)/uL,.5/uL,1.-.5/uL);vec3 c=vai(texture2D(t,x).rgb);float d=dot(e,e),k=exp(-d*uZ);s+=c*k;w+=k;float r=exp(-d*.9);m+=c*r;n+=c*c*r;g+=r;if(d<1.6){lo=min(lo,c);hi=max(hi,c);}
        if(i==0||j==0){vec4 h=texture2D(tV,x);if(h.z<v.z)v=h;}} // o movimento é o do vizinho mais perto da câmera, para a borda andar junto com o objeto
       s/=w;m/=g;n=sqrt(max(n/g-m*m,0.));float pf=clamp(w,0.,1.);vec2 u=vUv-v.xy;float an=length(v.xy*uC);
       vec4 h=hist(u);float N=h.a*64.;if(uNo>.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.)N=0.;
       vec3 H=vai(h.rgb);float par=(1.-smoothstep(.0,.6,an))*(1.-v.w); // vista parada: confia mais no que já juntou, e fio e folha fina não piscam
       vec3 G=n*mix(1.15,2.4,par)+.002,A=max(m-G,mix(lo,m-G,par)),B=min(m+G,mix(hi,m+G,par));vec3 k=H-m,D=max(abs(k)/max(max(B-m,m-A),1e-4),0.);float f=max(D.x,max(D.y,D.z));if(f>1.){H=m+k/f;N*=mix(.55,.9,par);}
       N=min(N,mix(9.,24.,par));H=mix(H,s,N<.01?1.:pf/(N+pf));gl_FragColor=vec4(vem(H),min(N+pf,64.)/64.);}`, { t: T(), tV: T(), tH: T(), uL: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector2() }, uJ: { value: new THREE.Vector2() }, uE: U.uExp, uZ: { value: 8 }, uNo: { value: 1 } });
    this.mf = M(`uniform sampler2D t,tA,tB,tR,tD,tM,tO;uniform float uOl;uniform float uRf;uniform mat4 uIP;uniform float uRev;uniform float uRay,uE,uTime,uHurt,uSp,uDead,uNight,uWet,uDia,uNi,uNl;uniform vec2 uPA;
      uniform vec2 uPx;float lg(vec2 u){return log(dot(texture2D(t,u).rgb,vec3(.3,.6,.1))+.02);}float ha(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=A*max(v,vec3(1e-6));v=clamp((log2(v)+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
        const vec3 Y=vec3(.2126,.7152,.0722);v=max(v,0.);v=pow(v,vec3(1.40,1.39,1.37))*1.08;v=mix(v,v*v*(3.-2.*v),mix(.30,.50,uDia));float l=dot(v,Y);v=l+(v-l)*mix(mix(1.30,mix(1.40,1.06,smoothstep(.04,.30,v.r-v.b)),uDia),1.16-.10*uDia*smoothstep(.04,.30,v.r-v.b),l);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(B*v,0.,1.);}
      void main(){vec2 u=vUv;vec2 c=u-.5;vec3 col=texture2D(t,u).rgb;
       if(uSp>.02){vec3 s=col;for(int i=1;i<7;i++){s+=texture2D(t,u-c*uSp*float(i)*.011*smoothstep(.1,.6,length(c))).rgb;}col=s/7.;}
#ifdef JUNTA
       float Y=dot(col,vec3(.3,.6,.1));
#else
       float z=0.;
#if QF>0
       float d=texture2D(tD,u).r;vec4 pz=uIP*vec4(c*2.,uRev>.5?d:d*2.-1.,1.);z=min(-pz.z/pz.w,5e4);
#endif
       ${OCL}
       col+=texture2D(tR,u).rgb*uRay;
#endif
       col+=texture2D(tB,u).rgb*mix(.045,.085,uNight);
       col*=uE*(1.-dot(c,c)*.22);
#ifdef JUNTA
       if(uOl>.5)col*=clamp(exp2((-2.15-texture2D(tO,vec2(.5)).r)*.32),.78,mix(1.3,1.08,uNight)); // a vista se acostuma: beco escuro abre, parede branca fecha
#endif
       vec4 nb=vec4(lg(u+vec2(uPx.x,0.)),lg(u-vec2(uPx.x,0.)),lg(u+vec2(0.,uPx.y)),lg(u-vec2(0.,uPx.y)));float yl=log(Y+.02),k0=min(min(nb.x,nb.y),min(nb.z,nb.w)),k1=max(max(nb.x,nb.y),max(nb.z,nb.w));col*=exp(clamp(clamp((yl-dot(nb,vec4(.25)))*uNi,-uNl,uNl),min(k0-yl,0.)-.03,max(k1-yl,0.)+.03)); // nitidez limitada, sem halo
       col=agx(col);col=mix(col,vec3(dot(col,vec3(.3,.6,.1))),uNight*.16);vec2 gs=gl_FragCoord.xy+floor(fract(uTime)*24.)*vec2(37.,17.);float gr=ha(gs)+ha(gs+91.7)-1.,gl=dot(col,vec3(.3,.6,.1));col+=gr*(.005+.012*gl*(1.-gl)*2.); // grão de filme, mais no meio-tom; também esconde degrau no céu
       col=mix(col,vec3(col.r*1.2+.1,col.g*.35,col.b*.3),uHurt*smoothstep(.2,.8,length(c)));col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(.9,.88,.85),uDead);gl_FragColor=vec4(col,1.);}`,
      { t: T(), tA: T(), tB: T(), tR: T(), tD: T(), uIP: { value: new THREE.Matrix4() }, uRev: { value: 0 }, uPA: { value: new THREE.Vector2() }, uPx: { value: new THREE.Vector2() }, uRay: { value: 0 }, uE: U.uExp, uTime: U.uTime, uHurt: { value: 0 }, uSp: { value: 0 }, uDead: { value: 0 }, uNight: U.uNight, uWet: U.uWet, uDia: { value: 0 }, tM: T(), tO: T(), uOl: { value: 0 }, uRf: { value: 0 }, uNi: { value: .42 }, uNl: { value: .16 } }, { defines: { QF: q } });
  }
  // Leve e Médio guardam a cor em 32 bits por amostra em vez de 64, o que alivia a memória da placa; o grão do acabamento esconde a diferença. Ninguém lê o alfa destes alvos
  cor(cheia) { for (const t of [this.rt, this.ray, ...this.b, ...this.cj ? [this.cj] : []]) { const c0 = cheia; cheia ||= this.taa && t === this.rt; /* a junção usa o alfa da cena (efeitos.js) */ t.texture.type = cheia ? THREE.HalfFloatType : THREE.UnsignedInt101111Type; t.texture.format = cheia ? THREE.RGBAFormat : THREE.RGBFormat; t.dispose(); cheia = c0; } }
  // troca de qualidade com o jogo aberto: amostras do quadro, direções da oclusão e a luz rebatida
  qualidade(q) { if (q === this.q) return; this.q = q; this.cor(q > 1); this.mao.defines.NA = [2, 3, 5][q]; if (!this.taa) this.rt.samples = q > 0 ? 4 : 2; this.mcj.defines.QF = q; this.mcj.defines.NS = [6, 10, 14][q]; this.e.ar.defines.NV = [6, 10, 16][q]; this.e.bor.defines.NB = [6, 10, 16][q]; this.e.ar.needsUpdate = this.e.bor.needsUpdate = true; this.mao.needsUpdate = this.mcj.needsUpdate = true; if (this.w) this.size(this.w, this.h, this.W, this.H); }
  aquece() { this.R.setRenderTarget(this.rt); for (const m of [this.mao, this.mbl, this.mdn, this.mup, this.mray, this.mrf, ...this.taa ? [this.mcj, this.mta, ...Object.values(this.e)] : []]) { this.m.material = m; this.R.compile(this.sc, this.cam); } this.R.setRenderTarget(null); this.m.material = this.mf; this.R.compile(this.sc, this.cam); } // manda compilar sem esperar
  // chuva e sol baixo pedem dois passes que o primeiro quadro não usa: saem uma vez atrás da tela de carregar, para a placa não montar os programas no meio do jogo
  ensaia() { for (const [m, alvo] of [[this.mray, this.ray], ...(this.q ? [[this.mrf, this.rf]] : [])]) { const v = m.uniforms; v.tD.value = this.rt.depthTexture; (v.tC || v.t).value = this.rt.texture; this.pass(m, alvo); } }
  // com `taa` a cena sai pequena e os quadros se juntam; sem ele, só para medir e comparar, sai inteira e com MSAA
  liga(v) { if (this.taa === v) return; this.taa = v; this.rt.samples = v ? 0 : this.q > 0 ? 4 : 2; if (v) this.mf.defines.JUNTA = 1; else delete this.mf.defines.JUNTA; this.mf.needsUpdate = true; this.junta(); this.rt.dispose(); this.tempo.corta(); }
  // w, h = pontos da cena; W, H = pontos da tela; A, B = tamanho dos alvos da cena, o maior que ela pode ter. Só mexer em W, H, A, B ou na qualidade recria imagens na placa
  size(w, h, W = w, H = h, A = w, B = h) {
    if (W !== this.W || H !== this.H) this.tempo.corta(); Object.assign(this, { w, h, W, H }); const a = this.q > 0 ? 2 : 3; for (const t of this.taa ? [this.rt, this.cj] : [this.rt]) this.canto(t, w, h, A, B); for (const t of [this.ao, this.ao2]) this.canto(t, w / a, h / a, A / a, B / a);
    if (this.taa) { for (const t of [...this.hi, this.bo]) this.canto(t, W, H, W, H); this.canto(this.es, W / 2, H / 2, W / 2, H / 2); for (const t of [this.vol, this.vo2]) this.canto(t, w / 3, h / 3, A / 3, B / 3); for (const t of [this.lad, this.viz]) this.canto(t, Math.ceil(w / 16), Math.ceil(h / 16), Math.ceil(A / 16), Math.ceil(B / 16)); } const [C, D] = this.taa ? [W, H] : [A, B]; this.b.forEach((b, i) => this.canto(b, W >> i + 1, H >> i + 1, C >> i + 1, D >> i + 1)); this.canto(this.ray, w / 4, h / 4, A / 4, B / 4); this.AB = [A, B];
  }
  canto(t, w, h, W, H) { const n = v => Math.max(2, v | 0); w = n(w); h = n(h); W = n(W); H = n(H); if (t.width !== W || t.height !== H) t.setSize(W, H); t.viewport.set(0, 0, w, h); t.uso = [w, h]; for (const x of t.textures) x.alvo = t; if (t.depthTexture) t.depthTexture.alvo = t; }
  pass(m, rt, clear = true) { const v = m.uniforms; for (const k in v) { const e = v[k + '_e'], t = e && v[k].value?.alvo; if (t) { const [w, h] = t.uso; e.value.set(w / t.width, h / t.height, (w - .5) / t.width, (h - .5) / t.height); } } this.m.material = m; this.R.setRenderTarget(rt); const ac = this.R.autoClear; this.R.autoClear = clear; this.R.render(this.sc, this.cam); this.R.autoClear = ac; }
  render(scene, cam, sunDir, night) {
    const sol = this.sol ||= scene.children.find(o => o.isSunLight); this.lotes ||= lotear(scene, this.R, sol.shadow); prepara(cam); escolhe(scene, cam, sol);
    const R = this.R, T = this.tempo, rev = R.capabilities.reversedDepthBuffer ? 1 : 0, px = [1 / this.w, 1 / this.h]; const X = this.taa ? this.fx : {}; if (this.taa) { T.antes(cam, this.w, this.h, this.W); const e = ESPU; e.uEl.value = X.reflexo && this.q && !T.novo && this.pronto ? 1 : 0; if (e.uEl.value) { const c = this.es, u = c.uso; e.uEc.value = c.texture; e.uEm.value.copy(T.pv); e.uEs.value.set(u[0] / c.width, u[1] / c.height, u[0], u[1]); } }
    R.setRenderTarget(this.rt); R.render(scene, cam); const inf = R.info.render; this.stats = [inf.calls, inf.triangles]; /* antes dos passes seguintes, que zeram a conta */ acaba(); guarda(R, this.rt.depthTexture, this.w, this.h, cam); if (this.taa) { T.acena(); ESPU.uEl.value = 0; } const D = this.rt.depthTexture;
    let u = this.mao.uniforms; u.tD.value = D; u.uIP.value.copy(cam.projectionMatrixInverse); u.uP.value.copy(cam.projectionMatrix); u.uPx.value.set(...px); u.uRev.value = rev; u.tC.value = this.rt.texture; u.uGI.value = this.q ? .9 + night * 2 : 0; u.uAb.value = 1 + night * .4; this.pass(this.mao, this.ao); this.mbl.uniforms.t.value = this.ao.texture; this.mbl.uniforms.uPx.value.set(1 / this.ao.uso[0], 1 / this.ao.uso[1]); this.pass(this.mbl, this.ao2);
    const s = sunDir.clone().multiplyScalar(1000).add(cam.position).project(cam), f = this.mf.uniforms, c = this.taa ? this.mcj.uniforms : f; const front = sunDir.dot(cam.getWorldDirection(new THREE.Vector3())); const k = Math.max(0, front) * Math.max(0, 1 - night * 2) * Math.max(0, 1 - Math.max(0, sunDir.y - .35) * 2.5); c.uRay.value = k * (X.ar ? .03 : .075); c.uDia.value = f.uDia.value = Math.min(1, Math.max(0, (sunDir.y - .1) / .25)) * (1 - U.uWet.value) * (1 - night); /* contraste de sol alto: some no poente, na noite e na chuva */ if (k > .01) { const v = this.mray.uniforms; v.t.value = this.rt.texture; v.tD.value = D; v.uS.value.set(s.x * .5 + .5, s.y * .5 + .5); v.uRev.value = rev; this.pass(this.mray, this.ray); }
    c.uRf.value = this.q ? U.uWet.value : 0; // o chão molhado reflete aqui, em imagem menor; vidro, lataria e água, no material (efeitos.js)
    if (c.uRf.value > .01) { const v = this.mrf.uniforms, k = this.q > 1 ? 2 : 3; this.canto(this.rf, this.w / k, this.h / k, this.AB[0] / k, this.AB[1] / k); v.tD.value = D; v.tC.value = this.rt.texture; v.uIP.value.copy(cam.projectionMatrixInverse); v.uP.value.copy(cam.projectionMatrix); v.uV.value.copy(cam.matrixWorld); v.uPx.value.set(...px); v.uRev.value = rev; this.pass(this.mrf, this.rf); c.tM.value = this.rf.texture; }
    c.tD.value = D; c.uIP.value.copy(cam.projectionMatrixInverse); c.uRev.value = rev; c.uPA.value.set(1 / this.ao.uso[0], 1 / this.ao.uso[1]); c.t.value = this.rt.texture; c.tA.value = this.ao2.texture; c.tR.value = this.ray.texture; let src = this.rt;
    if (this.taa) {
      const S = sol.shadow, dia = Math.max(0, 1 - night * 2), baixo = Math.max(0, 1 - Math.max(0, sunDir.y - .12) * 1.5); c.uSv.value.setFromMatrixPosition(sol.matrixWorld).normalize().transformDirection(cam.matrixWorldInverse); c.uP.value.copy(cam.projectionMatrix); c.uCt.value = X.contato ? 1 : 0; c.uFr.value = T.i;
      c.uAr.value = X.ar && S.map && dia > 0 ? (.012 + .05 * baixo) * dia * (1 - U.uWet.value * .8) : 0; if (c.uAr.value > 0) { c.uAc.value.copy(U.uSunCol.value); const v = this.e.ar.uniforms; v.tD.value = D; v.mS.value = S.map.depthTexture; v.uIP.value.copy(cam.projectionMatrixInverse); v.uV.value.copy(cam.matrixWorld); v.uPx.value.set(...px); v.uRev.value = rev; v.uSm.value = S._matrices; v.uSd.value = S._cascadeData; v.uFr.value = T.i; v.uCh.value = cam.position.y - 4; this.pass(this.e.ar, this.vol); this.mbl.uniforms.t.value = this.vol.texture; this.mbl.uniforms.uPx.value.set(1 / this.vol.uso[0], 1 / this.vol.uso[1]); this.pass(this.mbl, this.vo2); c.tX.value = this.vo2.texture; }
      c.uJ.value.copy(T.j); c.uAnt.value.copy(T.ant); c.uN.value = T.n; this.pass(this.mcj, this.cj); const v = this.mta.uniforms, [de, para] = this.hi; v.uNo.value = T.novo ? 1 : 0; v.t.value = this.cj.textures[0]; v.tV.value = this.cj.textures[1]; v.tH.value = de.texture; v.uL.value.set(this.w, this.h); v.uC.value.set(this.W, this.H); v.uJ.value.copy(T.j); this.pass(this.mta, para); this.hi.reverse(); src = para; T.depois(cam); this.pronto = true; if (X.reflexo) { const v = this.e.esp.uniforms; v.t.value = para.texture; v.tV.value = this.cj.textures[1]; v.uPx.value.set(...px); this.pass(this.e.esp, this.es); } const agora = performance.now(), dt = Math.min(.1, (agora - (this.ag || 0)) / 1000); this.ag = agora;
      if (X.olho) { const v = this.e.olho.uniforms, [a, b] = this.ol; v.t.value = para.texture; v.tH.value = a.texture; v.uK.value = T.novo || !this.ja ? 1 : 1 - Math.exp(-dt * 1.6); this.ja = 1; this.pass(this.e.olho, b); this.ol.reverse(); f.tO.value = b.texture; } f.uOl.value = X.olho ? 1 : 0;
      if (X.borrao) f.uSp.value = 0; // o borrão de verdade toma o lugar do que só puxava as bordas
      const ob = this.ob ?? Math.min(.45, (this.dirige ? 1 / 220 : 1 / 550) / Math.max(dt, .004));
      if (X.borrao && !T.novo && (T.n || T.andou) && Math.max(T.vista, T.corpo) * this.H * ob > (this.dirige ? .7 : 4)) { const e = this.e, V = this.cj.textures[1]; /* rastro curto não se vê: a pé, andando sem girar rápido, o quadro dispensa os três passes */ let v = e.lad.uniforms; v.tV.value = V; v.uPx.value.set(...px); v.uC.value.set(this.W, this.H); v.uOb.value = ob; this.pass(e.lad, this.lad); v = e.viz.uniforms; v.tV.value = this.lad.texture; v.uPx.value.set(1 / this.lad.uso[0], 1 / this.lad.uso[1]); this.pass(e.viz, this.viz); v = e.bor.uniforms; v.t.value = para.texture; v.tV.value = V; v.tM.value = this.viz.texture; v.uC.value.set(this.W, this.H); v.uOb.value = ob; v.uFr.value = T.i; this.pass(e.bor, this.bo); src = this.bo; }
    }
    f.t.value = src.texture; f.uNi.value = this.taa ? .8 : .42; f.uNl.value = this.taa ? .16 : .16; f.uPx.value.set(1 / src.uso[0], 1 / src.uso[1]);
    this.b.forEach((b, i) => { const v = this.mdn.uniforms; v.t.value = src.texture; v.uPx.value.set(1 / src.uso[0], 1 / src.uso[1]); v.uTh.value = i ? 0 : 1.7 / U.uExp.value; this.pass(this.mdn, b); src = b; }); for (let i = this.b.length - 1; i > 0; i--) { const v = this.mup.uniforms; v.t.value = this.b[i].texture; v.uPx.value.set(1 / this.b[i].uso[0], 1 / this.b[i].uso[1]); this.pass(this.mup, this.b[i - 1], false); }
    f.tB.value = this.b[0].texture; this.pass(this.mf, null);
  }
}
