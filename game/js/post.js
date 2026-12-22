// Pós-processamento: SSAO, bloom, raios de sol, tonemap AgX e gradação.
import { THREE, U } from './core.js';
const VS = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(R, q) {
    this.R = R; this.q = q; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q > 0 ? 4 : 2 }); this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType);
    this.ao = new THREE.WebGLRenderTarget(4, 4, o); this.ao2 = this.ao.clone(); this.b = []; for (let i = 0; i < 6; i++) this.b.push(new THREE.WebGLRenderTarget(4, 4, o)); this.ray = new THREE.WebGLRenderTarget(4, 4, o);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.m.frustumCulled = false; this.sc.add(this.m);
    const M = (f, u, b) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vUv;\n' + f, uniforms: u, depthTest: false, depthWrite: false, ...(b || {}) });
    const T = () => ({ value: null }); const lin = `uniform sampler2D tD;uniform mat4 uIP;uniform float uRev;uniform vec2 uPx;vec3 vp(vec2 u){u=(floor(u/uPx)+.5)*uPx;float d=texture2D(tD,u).r;vec4 p=uIP*vec4(u*2.-1.,uRev>.5?d:d*2.-1.,1.);return p.xyz/p.w;}bool sky(vec2 u){float d=texture2D(tD,u).r;return uRev>.5?d<1e-6:d>.999999;}`;
    // Oclusão em meia resolução. Metade das amostras fica nos primeiros palmos (contato de pneu, pé e móvel), o resto abre até uns metros.
    // Sai (oclusão, profundidade, brilho rebatido, calor do brilho): as mesmas amostras trazem a luz de vitrine e parede ao sol para o que está perto.
    this.mao = M(lin + `uniform sampler2D tC;uniform mat4 uP;uniform float uGI,uAb;void main(){if(sky(vUv)){gl_FragColor=vec4(1.,6e4,0.,0.);return;}vec3 p=vp(vUv);vec3 dx=vp(vUv+vec2(uPx.x,0.))-p,dx2=p-vp(vUv-vec2(uPx.x,0.)),dy=vp(vUv+vec2(0.,uPx.y))-p,dy2=p-vp(vUv-vec2(0.,uPx.y));if(abs(dx2.z)<abs(dx.z))dx=dx2;if(abs(dy2.z)<abs(dy.z))dy=dy2;vec3 n=normalize(cross(dx,dy));
      float R=1.5+min(-p.z*.03,2.6);float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;float o=0.;vec3 gi=vec3(0.);vec2 k=vec2(uP[0][0],uP[1][1])*.5/-p.z;float e0=.004-p.z*.0012;
      for(int i=0;i<NA;i++){float r=(float(i)+.5)/float(NA);r=pow(r,1.7);float t=a+float(i)*2.4;vec2 u=vUv+vec2(cos(t),sin(t))*max(r*R*uAb*k,uPx*1.5);vec3 q=vp(u)-p;float l=length(q),c=max(dot(n,q)-e0,0.)/max(l,.01);o+=max(c-.06,0.)*smoothstep(R*1.15,R*.15,l);
       if(uGI>.01&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.&&l<14.)gi+=min(texture2D(tC,u).rgb,vec3(5.))*c/(1.+l*l*.10);}
      gi*=uGI/float(NA);float Y=dot(gi,vec3(.3,.6,.1));gl_FragColor=vec4(clamp(1.-o/float(NA)*2.5,0.,1.),-p.z,Y,(gi.r-gi.b)/max(Y,1e-4));}`, { tD: T(), tC: T(), uIP: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, uRev: { value: 0 }, uGI: { value: 0 }, uAb: { value: 1 } }, { defines: { NA: q > 1 ? 16 : 12 } });
    this.mbl = M(`uniform sampler2D t;uniform vec2 uPx;void main(){float z=texture2D(t,vUv).g;vec3 s=vec3(0.);float w=1e-4,q=.05+z*.03;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec4 c=texture2D(t,vUv+vec2(x,y)*uPx);float k=max(0.,1.-abs(c.g-z)/q);k+=1e-5;s+=c.rba*k;w+=k;}s/=w;gl_FragColor=vec4(s.x,z,s.y,s.z);}`, { t: T(), uPx: { value: new THREE.Vector2() } });
    this.mdn = M(`uniform sampler2D t;uniform vec2 uPx;uniform float uTh;vec3 g(vec2 o){vec3 c=min(texture2D(t,vUv+o*uPx).rgb,vec3(24.));float l=max(c.r,max(c.g,c.b));return uTh>0.?c*smoothstep(uTh,uTh*2.4,l)/(1.+l*.04):c;}void main(){gl_FragColor=vec4((g(vec2(0.))*4.+g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))/8.,1.);}`, { t: T(), uPx: { value: new THREE.Vector2() }, uTh: { value: 0 } });
    this.mup = M(`uniform sampler2D t;uniform vec2 uPx;uniform float uK;vec3 g(float x,float y){return texture2D(t,vUv+vec2(x,y)*uPx).rgb;}void main(){gl_FragColor=vec4((g(-1.,0.)*2.+g(1.,0.)*2.+g(0.,1.)*2.+g(0.,-1.)*2.+g(-1.,-1.)+g(1.,1.)+g(-1.,1.)+g(1.,-1.))/12.*uK,1.);}`, { t: T(), uPx: { value: new THREE.Vector2() }, uK: { value: 1 } }, { blending: THREE.AdditiveBlending });
    this.mray = M(`uniform sampler2D t,tD;uniform vec2 uS;uniform float uRev;void main(){vec2 d=(uS-vUv)/22.;vec2 p=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 s=vec3(0.);float w=1.;for(int i=0;i<22;i++){float z=texture2D(tD,p).r;bool k=uRev>.5?z<1e-6:z>.999999;if(k)s+=min(texture2D(t,p).rgb,vec3(6.))*w;w*=.955;p+=d;}gl_FragColor=vec4(s/22.,1.);}`, { t: T(), tD: T(), uS: { value: new THREE.Vector2() }, uRev: { value: 0 } });
    this.mf = M(`uniform sampler2D t,tA,tB,tR,tD;uniform mat4 uIP;uniform float uRev;uniform float uRay,uE,uTime,uHurt,uSp,uDead,uNight,uWet;uniform vec2 uPA;
      vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);v=A*max(v,vec3(1e-6));v=clamp((log2(v)+12.47393)/(4.026069+12.47393),0.,1.);vec3 x2=v*v,x4=x2*x2;v=15.5*x4*x2-40.14*x4*v+31.96*x4-6.868*x2*v+.4298*x2+.1191*v-.00232;
        const vec3 Y=vec3(.2126,.7152,.0722);v=max(v,0.);v=pow(v,vec3(1.30,1.29,1.27))*1.045;float l=dot(v,Y);v=l+(v-l)*mix(1.30,1.16,l);const mat3 B=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return clamp(B*v,0.,1.);}
      void main(){vec2 u=vUv;vec2 c=u-.5;vec3 col=texture2D(t,u).rgb;
       if(uSp>.02){vec3 s=col;for(int i=1;i<7;i++){s+=texture2D(t,u-c*uSp*float(i)*.011*smoothstep(.1,.6,length(c))).rgb;}col=s/7.;}
#if QF>0
       float d=texture2D(tD,u).r;vec4 pz=uIP*vec4(c*2.,uRev>.5?d:d*2.-1.,1.);float z=min(-pz.z/pz.w,5e4);vec2 g=u/uPA-.5,b=floor(g),f=g-b;vec4 a=vec4(0.);float w=0.; // amplia a oclusão sem vazar pela borda dos objetos
       for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec2 o=vec2(i,j);vec4 q=texture2D(tA,(b+o+.5)*uPA);vec2 h=mix(1.-f,f,o);float k=(h.x*h.y+.002)/(.02+abs(q.g-z)/(.02+z*.012));a+=q*k;w+=k;}a/=w;
#else
       vec4 a=texture2D(tA,u);float z=a.g;
#endif
       float Y=dot(col,vec3(.3,.6,.1)),ao=pow(a.r,1.25);ao=mix(1.,ao,(1.-.50*smoothstep(.25,1.3,Y))*exp(-z*.0035)); // no sol a oclusão pesa menos: ali quem manda é a luz direta
       col*=ao;
       col+=a.b*max(vec3(1.+a.a*.22,1.+a.a*.06,1.-a.a*.34),0.)*(.10+min(col/max(Y,.03),1.6)*.20);
       col+=texture2D(tB,u).rgb*mix(.045,.085,uNight);col+=texture2D(tR,u).rgb*uRay;
       col*=uE*(1.-dot(c,c)*.22);col=agx(col);col=mix(col,vec3(dot(col,vec3(.3,.6,.1))),uNight*.16);float gr=fract(52.9829*fract(dot(gl_FragCoord.xy+fract(uTime)*61.,vec2(.0671106,.0058372))));col+=(gr-.5)*.0055;
       col=mix(col,vec3(col.r*1.2+.1,col.g*.35,col.b*.3),uHurt*smoothstep(.2,.8,length(c)));col=mix(col,vec3(dot(col,vec3(.3,.6,.1)))*vec3(.9,.88,.85),uDead);gl_FragColor=vec4(col,1.);}`,
      { t: T(), tA: T(), tB: T(), tR: T(), tD: T(), uIP: { value: new THREE.Matrix4() }, uRev: { value: 0 }, uPA: { value: new THREE.Vector2() }, uRay: { value: 0 }, uE: U.uExp, uTime: U.uTime, uHurt: { value: 0 }, uSp: { value: 0 }, uDead: { value: 0 }, uNight: U.uNight, uWet: U.uWet }, { defines: { QF: q } });
  }
  size(w, h) { this.w = w; this.h = h; this.rt.setSize(w, h); const a = this.q > 0 ? 2 : 3; this.ao.setSize(w / a | 0, h / a | 0); this.ao2.setSize(w / a | 0, h / a | 0); this.b.forEach((b, i) => b.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); this.ray.setSize(w >> 2, h >> 2); }
  pass(m, rt, clear = true) { this.m.material = m; this.R.setRenderTarget(rt); const ac = this.R.autoClear; this.R.autoClear = clear; this.R.render(this.sc, this.cam); this.R.autoClear = ac; }
  render(scene, cam, sunDir, night) {
    const R = this.R, rev = R.capabilities.reversedDepthBuffer ? 1 : 0; R.setRenderTarget(this.rt); R.render(scene, cam); const D = this.rt.depthTexture, inf = R.info.render; this.stats = [inf.calls, inf.triangles];
    let u = this.mao.uniforms; u.tD.value = D; u.uIP.value.copy(cam.projectionMatrixInverse); u.uP.value.copy(cam.projectionMatrix); u.uPx.value.set(1 / this.w, 1 / this.h); u.uRev.value = rev; u.tC.value = this.rt.texture; u.uGI.value = this.q ? .9 + night * 2 : 0; u.uAb.value = 1 + night; this.pass(this.mao, this.ao); this.mbl.uniforms.t.value = this.ao.texture; this.mbl.uniforms.uPx.value.set(1 / this.ao.width, 1 / this.ao.height); this.pass(this.mbl, this.ao2);
    let src = this.rt; this.b.forEach((b, i) => { const v = this.mdn.uniforms; v.t.value = src.texture; v.uPx.value.set(1 / src.width, 1 / src.height); v.uTh.value = i ? 0 : 1.7 / U.uExp.value; this.pass(this.mdn, b); src = b; }); for (let i = this.b.length - 1; i > 0; i--) { const v = this.mup.uniforms; v.t.value = this.b[i].texture; v.uPx.value.set(1 / this.b[i].width, 1 / this.b[i].height); this.pass(this.mup, this.b[i - 1], false); }
    const s = sunDir.clone().multiplyScalar(1000).add(cam.position).project(cam), f = this.mf.uniforms; const front = sunDir.dot(cam.getWorldDirection(new THREE.Vector3())); const k = Math.max(0, front) * Math.max(0, 1 - night * 2) * (this.q >= 0 ? 1 : 0) * Math.max(0, 1 - Math.max(0, sunDir.y - .35) * 2.5); f.uRay.value = k * .075; if (k > .01) { const v = this.mray.uniforms; v.t.value = this.rt.texture; v.tD.value = D; v.uS.value.set(s.x * .5 + .5, s.y * .5 + .5); v.uRev.value = rev; this.pass(this.mray, this.ray); }
    f.tD.value = D; f.uIP.value.copy(cam.projectionMatrixInverse); f.uRev.value = rev; f.uPA.value.set(1 / this.ao.width, 1 / this.ao.height); f.t.value = this.rt.texture; f.tA.value = this.ao2.texture; f.tB.value = this.b[0].texture; f.tR.value = this.ray.texture; this.pass(this.mf, null);
  }
}
