// Pós-processamento: SSAO, bloom, raios de sol, tonemap AgX e gradação.
import { THREE, U } from './core.js'; import { lotear, escolhe } from './lote.js';
const VS = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(R, q) {
    this.R = R; this.q = q; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q > 0 ? 4 : 2 }); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, o); this.ao2 = this.ao.clone(); this.b = []; for (let i = 0; i < 6; i++) this.b.push(new THREE.WebGLRenderTarget(4, 4, o)); this.ray = new THREE.WebGLRenderTarget(4, 4, o); this.rf = new THREE.WebGLRenderTarget(4, 4, o);
    this.cor(q > 1);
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
    this.mf = M(`uniform sampler2D t,tA,tB,tR,tD,tM;uniform float uRf;uniform mat4 uIP;uniform float uRev;uniform float uRay,uE,uTime,uHurt,uSp,uDead,uNight,uWet,uDia;uniform vec2 uPA;
      uniform vec2 uPx;float lg(vec2 u){return log(dot(texture2D(t,u).rgb,vec3(.3,.6,.1))+.02);}float ha(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=A*max(v,vec3(1e-6));v=clamp((log2(v)+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
        const vec3 Y=vec3(.2126,.7152,.0722);v=max(v,0.);v=pow(v,vec3(1.40,1.39,1.37))*1.08;v=mix(v,v*v*(3.-2.*v),mix(.30,.50,uDia));float l=dot(v,Y);v=l+(v-l)*mix(mix(1.30,mix(1.40,1.06,smoothstep(.04,.30,v.r-v.b)),uDia),1.16-.10*uDia*smoothstep(.04,.30,v.r-v.b),l);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(B*v,0.,1.);}
      void main(){vec2 u=vUv;vec2 c=u-.5;vec3 col=texture2D(t,u).rgb;
       if(uSp>.02){vec3 s=col;for(int i=1;i<7;i++){s+=texture2D(t,u-c*uSp*float(i)*.011*smoothstep(.1,.6,length(c))).rgb;}col=s/7.;}
#if QF>0
       float d=texture2D(tD,u).r;vec4 pz=uIP*vec4(c*2.,uRev>.5?d:d*2.-1.,1.);float z=min(-pz.z/pz.w,5e4);vec2 g=u/uPA-.5,b=floor(g),f=g-b;vec4 a=vec4(0.);float w=0.; // amplia a oclusão sem vazar pela borda dos objetos
       for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 o=vec2(i,j);vec4 q=texture2D(tA,(b+o+.5)*uPA);vec2 h=mix(1.-f,f,o);float k=(h.x*h.y+.002)/(.02+abs(q.g-z)/(.02+z*.012));a+=q*k;w+=k;}a/=w;
#else
       vec4 a=texture2D(tA,u);float z=a.g;
#endif
       float Y=dot(col,vec3(.3,.6,.1)),ao=pow(a.r,mix(1.8,2.1,uDia));ao=mix(1.,ao,(1.-.55*smoothstep(.35,1.5,Y))*exp(-z*.0035)); // no sol a oclusão pesa menos: ali quem manda é a luz direta
       vec3 al=clamp(col/(max(Y,.02)+.15),0.,.85); // a quina de parede clara devolve luz da própria cor, então escurece menos e não fica encardida
       col*=ao/(1.-al*(1.-ao)*.55);
       col+=a.b*max(vec3(1.+a.a*.22,1.+a.a*.06,1.-a.a*.34),0.)*(.10+min(col/max(Y,.03),1.6)*.20);
#if QF>0
       if(uRf>.01){vec2 h=vec2(1.)/(vec2(textureSize(tM,0))*tM_e.xy);vec4 m=(texture2D(tM,u)*2.+texture2D(tM,u+vec2(h.x,h.y*.6))+texture2D(tM,u+vec2(-h.x,-h.y*.6))+texture2D(tM,u+vec2(-h.x*.4,h.y*1.8))+texture2D(tM,u+vec2(h.x*.4,-h.y*1.8)))/6.;col=col*(1.-m.a)+m.rgb;}
#endif
       col+=texture2D(tB,u).rgb*mix(.045,.085,uNight);col+=texture2D(tR,u).rgb*uRay;
       col*=uE*(1.-dot(c,c)*.22);
       vec4 nb=vec4(lg(u+vec2(uPx.x,0.)),lg(u-vec2(uPx.x,0.)),lg(u+vec2(0.,uPx.y)),lg(u-vec2(0.,uPx.y)));col*=exp(clamp((log(Y+.02)-dot(nb,vec4(.25)))*.42,-.16,.16)); // nitidez limitada, sem halo
       col=agx(col);col=mix(col,vec3(dot(col,vec3(.3,.6,.1))),uNight*.16);vec2 gs=gl_FragCoord.xy+floor(fract(uTime)*24.)*vec2(37.,17.);float gr=ha(gs)+ha(gs+91.7)-1.,gl=dot(col,vec3(.3,.6,.1));col+=gr*(.005+.012*gl*(1.-gl)*2.); // grão de filme, mais no meio-tom; também esconde degrau no céu
       col=mix(col,vec3(col.r*1.2+.1,col.g*.35,col.b*.3),uHurt*smoothstep(.2,.8,length(c)));col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(.9,.88,.85),uDead);gl_FragColor=vec4(col,1.);}`,
      { t: T(), tA: T(), tB: T(), tR: T(), tD: T(), uIP: { value: new THREE.Matrix4() }, uRev: { value: 0 }, uPA: { value: new THREE.Vector2() }, uPx: { value: new THREE.Vector2() }, uRay: { value: 0 }, uE: U.uExp, uTime: U.uTime, uHurt: { value: 0 }, uSp: { value: 0 }, uDead: { value: 0 }, uNight: U.uNight, uWet: U.uWet, uDia: { value: 0 }, tM: T(), uRf: { value: 0 } }, { defines: { QF: q } });
  }
  // Leve e Médio guardam a cor em 32 bits por amostra em vez de 64, o que alivia a memória da placa; o grão do acabamento esconde a diferença. Ninguém lê o alfa destes alvos
  cor(cheia) { for (const t of [this.rt, this.ray, ...this.b]) { t.texture.type = cheia ? THREE.HalfFloatType : THREE.UnsignedInt101111Type; t.texture.format = cheia ? THREE.RGBAFormat : THREE.RGBFormat; t.dispose(); } }
  // troca de qualidade com o jogo aberto: amostras do quadro, direções da oclusão e a luz rebatida
  qualidade(q) { if (q === this.q) return; this.q = q; this.rt.samples = q > 0 ? 4 : 2; this.cor(q > 1); this.mao.defines.NA = [2, 3, 5][q]; this.mao.needsUpdate = true; if (this.w) this.size(this.w, this.h, this.W, this.H); }
  aquece() { this.R.setRenderTarget(this.rt); for (const m of [this.mao, this.mbl, this.mdn, this.mup, this.mray, this.mrf]) { this.m.material = m; this.R.compile(this.sc, this.cam); } this.R.setRenderTarget(null); this.m.material = this.mf; this.R.compile(this.sc, this.cam); } // manda compilar sem esperar
  // chuva e sol baixo pedem dois passes que o primeiro quadro não usa: saem uma vez atrás da tela de carregar, para a placa não montar os programas no meio do jogo
  ensaia() { for (const [m, alvo] of [[this.mray, this.ray], ...(this.q ? [[this.mrf, this.rf]] : [])]) { const v = m.uniforms; v.tD.value = this.rt.depthTexture; (v.tC || v.t).value = this.rt.texture; this.pass(m, alvo); } }
  // w, h = parte usada; W, H = tamanho dos alvos. Só mexer em W e H, na quantidade de amostras ou na qualidade recria imagens na placa
  size(w, h, W = w, H = h) { this.w = w; this.h = h; this.W = W; this.H = H; const a = this.q > 0 ? 2 : 3; this.canto(this.rt, w, h, W, H); for (const t of [this.ao, this.ao2]) this.canto(t, w / a, h / a, W / a, H / a); this.b.forEach((b, i) => this.canto(b, w >> i + 1, h >> i + 1, W >> i + 1, H >> i + 1)); this.canto(this.ray, w / 4, h / 4, W / 4, H / 4); }
  canto(t, w, h, W, H) { const n = v => Math.max(2, v | 0); w = n(w); h = n(h); W = n(W); H = n(H); if (t.width !== W || t.height !== H) t.setSize(W, H); t.viewport.set(0, 0, w, h); t.uso = [w, h]; t.texture.alvo = t; if (t.depthTexture) t.depthTexture.alvo = t; }
  pass(m, rt, clear = true) { const v = m.uniforms; for (const k in v) { const e = v[k + '_e'], t = e && v[k].value?.alvo; if (t) { const [w, h] = t.uso; e.value.set(w / t.width, h / t.height, (w - .5) / t.width, (h - .5) / t.height); } } this.m.material = m; this.R.setRenderTarget(rt); const ac = this.R.autoClear; this.R.autoClear = clear; this.R.render(this.sc, this.cam); this.R.autoClear = ac; }
  render(scene, cam, sunDir, night) {
    const sol = this.sol ||= scene.children.find(o => o.isSunLight); this.lotes ||= lotear(scene, this.R, sol.shadow); escolhe(scene, cam, sol);
    const R = this.R, rev = R.capabilities.reversedDepthBuffer ? 1 : 0; R.setRenderTarget(this.rt); R.render(scene, cam); const D = this.rt.depthTexture, inf = R.info.render; this.stats = [inf.calls, inf.triangles];
    let u = this.mao.uniforms; u.tD.value = D; u.uIP.value.copy(cam.projectionMatrixInverse); u.uP.value.copy(cam.projectionMatrix); u.uPx.value.set(1 / this.w, 1 / this.h); u.uRev.value = rev; u.tC.value = this.rt.texture; u.uGI.value = this.q ? .9 + night * 2 : 0; u.uAb.value = 1 + night * .4; this.pass(this.mao, this.ao); this.mbl.uniforms.t.value = this.ao.texture; this.mbl.uniforms.uPx.value.set(1 / this.ao.uso[0], 1 / this.ao.uso[1]); this.pass(this.mbl, this.ao2);
    let src = this.rt; this.b.forEach((b, i) => { const v = this.mdn.uniforms; v.t.value = src.texture; v.uPx.value.set(1 / src.uso[0], 1 / src.uso[1]); v.uTh.value = i ? 0 : 1.7 / U.uExp.value; this.pass(this.mdn, b); src = b; }); for (let i = this.b.length - 1; i > 0; i--) { const v = this.mup.uniforms; v.t.value = this.b[i].texture; v.uPx.value.set(1 / this.b[i].uso[0], 1 / this.b[i].uso[1]); this.pass(this.mup, this.b[i - 1], false); }
    const s = sunDir.clone().multiplyScalar(1000).add(cam.position).project(cam), f = this.mf.uniforms; const front = sunDir.dot(cam.getWorldDirection(new THREE.Vector3())); const k = Math.max(0, front) * Math.max(0, 1 - night * 2) * (this.q >= 0 ? 1 : 0) * Math.max(0, 1 - Math.max(0, sunDir.y - .35) * 2.5); f.uRay.value = k * .075; f.uDia.value = Math.min(1, Math.max(0, (sunDir.y - .1) / .25)) * (1 - U.uWet.value) * (1 - night); /* contraste de sol alto: some no poente, na noite e na chuva */ if (k > .01) { const v = this.mray.uniforms; v.t.value = this.rt.texture; v.tD.value = D; v.uS.value.set(s.x * .5 + .5, s.y * .5 + .5); v.uRev.value = rev; this.pass(this.mray, this.ray); }
    f.uRf.value = this.q ? U.uWet.value : 0; if (f.uRf.value > .01) { const v = this.mrf.uniforms, k = this.q > 1 ? 2 : 3; this.canto(this.rf, this.w / k, this.h / k, this.W / k, this.H / k); v.tD.value = D; v.tC.value = this.rt.texture; v.uIP.value.copy(cam.projectionMatrixInverse); v.uP.value.copy(cam.projectionMatrix); v.uV.value.copy(cam.matrixWorld); v.uPx.value.set(1 / this.w, 1 / this.h); v.uRev.value = rev; this.pass(this.mrf, this.rf); f.tM.value = this.rf.texture; }
    f.tD.value = D; f.uIP.value.copy(cam.projectionMatrixInverse); f.uRev.value = rev; f.uPx.value.set(1 / this.w, 1 / this.h); f.uPA.value.set(1 / this.ao.uso[0], 1 / this.ao.uso[1]); f.t.value = this.rt.texture; f.tA.value = this.ao2.texture; f.tB.value = this.b[0].texture; f.tR.value = this.ray.texture; this.pass(this.mf, null);
  }
}
