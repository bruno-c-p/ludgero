// Céu, sol, nuvens, clima e luz ambiente.
import { THREE, U, clamp, lerp, sstep, dataTex, fbm, vor } from './core.js';
import { SunLight } from '../vendor/SunLight.js';
const C = h => new THREE.Color(h);
//        elev°   zênite     horizonte   sol(cor)  int   névoa-sol
const K = [
  [-18, 0x03050d, 0x0a1020, 0x8fa8ff, .22, 0x0c1222],
  [-8, 0x0b1230, 0x3a2f4d, 0x8fa8ff, .2, 0x5a3344],
  [-2, 0x24386e, 0xb8667a, 0xff7a3a, .25, 0xff8a4a],
  [3, 0x5a6ea6, 0xeaa684, 0xff9a55, 3.0, 0xffb468],
  [10, 0x5a80b4, 0xe6c8a8, 0xffb978, 5.0, 0xffd49c],
  [24, 0x4b7cb8, 0xd6d3c6, 0xffdcb2, 5.6, 0xffe6bf],
  [60, 0x3a70b6, 0xbccfdd, 0xffedd2, 5.8, 0xe8ebe6],
  [90, 0x3a70b6, 0xbccfdd, 0xfff0da, 5.9, 0xe8ebe6]].map(k => [k[0], C(k[1]), C(k[2]), C(k[3]), k[4], C(k[5])]);
export class Sky {
  constructor(scene, R, q) {
    this.scene = scene; this.R = R; this.hour = 7.7; this.rain = 0; this.cloud = .42; this.rainT = 0; this.flash = 0;
    const n = 256, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4, w = 1 - vor(u, v, 8)[0], w2 = 1 - vor(u, v, 20)[0]; d[i] = clamp(.5 + fbm(u, v, 4, 6)) * 255; d[i + 1] = clamp(w) * 255; d[i + 2] = clamp(w2) * 255; d[i + 3] = clamp(.5 + fbm(u + .3, v, 16, 4)) * 255; }
    U.uNoise.value = dataTex(d, n, n);
    this.u = { uZ: { value: C(0) }, uH: { value: C(0) }, uCov: { value: .5 }, uMoon: { value: new THREE.Vector3(.3, .6, -.5).normalize() }, uSD: { value: new THREE.Vector3() }, uDisc: { value: 1 }, uCS: { value: new THREE.Vector3() }, uFlash: { value: 0 } };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: true, uniforms: { ...U, ...this.u }, defines: { ST: q > 1 ? 52 : q > 0 ? 34 : 14 },
      vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p;
#ifdef USE_REVERSED_DEPTH_BUFFER
gl_Position.z=1e-7*p.w;
#else
gl_Position.z=p.w*.9999999;
#endif
}`,
      fragmentShader: `varying vec3 vD;uniform vec3 uZ,uH,uSun,uSunCol,uFog,uFogSun,uMoon,uSD,uCS;uniform float uCov,uTime,uNight,uDisc,uFlash;uniform sampler2D uNoise;
float dens(vec3 p,float lo){vec2 q=p.xz*.00006+uTime*.00012;float h=(p.y-1300.)/900.;float b=textureLod(uNoise,q,lo).r*.75+textureLod(uNoise,q*2.7+.31,lo).g*.32;
 float c=b-(1.-uCov)*.62-.18;c-=pow(max(h,0.),1.6)*.42+smoothstep(.12,0.,h)*.3;vec3 r=p*.0011;c-=(1.-textureLod(uNoise,r.xz+r.y*.4,lo).b)*.11;c-=(1.-textureLod(uNoise,r.xz*3.1-r.y*.7,lo).b)*.05;return clamp(c*5.2,0.,1.);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec3 r=normalize(vD);float y=max(r.y,0.);float t=pow(1.-y,3.2);vec3 c=mix(uZ,uH,t);
 float sd=max(dot(r,uSun),0.);vec3 glow=uFogSun*(pow(sd,5.)*.28*t+pow(sd,40.)*.28+pow(sd,350.)*.8);c+=glow*uDisc;
 c=mix(c,mix(uFog,uFogSun,pow(sd,6.)*.8),smoothstep(.1,-.01,r.y));
 c+=uNight*vec3(.12,.15,.22)*pow(max(dot(r,uMoon),0.),90.);float TT=1.;
 if(r.y>.015){float t0=1300./r.y,t1=2200./r.y;t1=min(t1,t0+4200.);float st=(t1-t0)/float(ST);ivec2 bi=ivec2(gl_FragCoord.xy)&3; int bn=((bi.x^bi.y)&1)*8+(bi.y&1)*4+(((bi.x^bi.y)>>1)&1)*2+((bi.y>>1)&1); float j=(float(bn)+.5)/16.;
  float T=1.;vec3 L=vec3(0.);float ph=.75+.9*pow(sd,8.)+2.2*pow(sd,60.);
  for(int i=0;i<ST;i++){vec3 p=r*(t0+st*(float(i)+j*.8));float d=dens(p,0.);if(d>.01){float s=dens(p+uSD*130.,1.)+dens(p+uSD*320.,2.);float a=1.-exp(-d*st*.012);float hh=(p.y-1300.)/900.;
    vec3 lc=uSunCol*exp(-s*1.5)*ph*.36*(.6+.4*(1.-exp(-d*3.)))+uCS*(.55+hh*.6);L+=T*a*lc;T*=1.-a;if(T<.03)break;}}
  float f=smoothstep(.015,.14,r.y);vec3 far=mix(c,L/(1.-T+1e-4),exp(-t0*.000022));c=mix(c,far*(1.-T)+c*T,f);TT=mix(1.,T,f);}
 c+=uFlash*vec3(.6,.7,1.)*(.4+t);
 gl_FragColor=vec4(max(c,0.),TT);}` });
    const sg = new THREE.SphereGeometry(1, 32, 24);
    this.srt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.ss = new THREE.Scene(); const sm = new THREE.Mesh(sg, m); sm.frustumCulled = false; this.ss.add(sm); m.depthTest = false;
    const dm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...this.u, tS: { value: this.srt.texture }, uRes: this.res = { value: new THREE.Vector2() } }, vertexShader: m.vertexShader, fragmentShader: `varying vec3 vD;uniform sampler2D tS,uNoise;uniform vec2 uRes;uniform vec3 uSun,uSunCol,uMoon;uniform float uNight,uTime,uDisc;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec2 u=gl_FragCoord.xy/uRes,x=1./vec2(textureSize(tS,0));vec4 s=vec4(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++)s+=texture2D(tS,u+(vec2(i,j)*2.-1.)*x);s*=.25;vec3 c=s.rgb,r=normalize(vD);float T=s.a;
 if(uNight>.02&&r.y>0.){vec3 g=floor(r*190.);float q=h13(g);vec3 o=fract(r*190.)-.5;c+=T*step(.9965,q)*smoothstep(.35,.0,length(o))*uNight*(.35+.65*fract(q*917.))*(.75+.25*sin(uTime*3.+q*999.))*smoothstep(0.,.2,r.y)*1.3;
  float md=dot(r,uMoon);c+=T*smoothstep(.99955,.99965,md)*vec3(1.,.96,.88)*(1.1-.5*texture2D(uNoise,r.xz*9.).r)*uNight;}
 c+=T*smoothstep(.99988,.99994,dot(r,uSun))*uSunCol*14.*uDisc;gl_FragColor=vec4(c,1.);}` });
    this.dome = new THREE.Mesh(sg, dm); this.dome.frustumCulled = false; this.dome.renderOrder = 5; scene.add(this.dome);
    this.es = new THREE.Scene(); this.ed = new THREE.Mesh(this.dome.geometry, m); this.ed.frustumCulled = false; this.es.add(this.ed);
    const gm = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), this.gm = new THREE.MeshBasicMaterial({ color: 0x445533, side: THREE.DoubleSide })); gm.position.y = -.6; this.es.add(gm);
    this.pm = new THREE.PMREMGenerator(R); this.sun = new SunLight(0xffffff, 3); this.sun.castShadow = q > -1; const s = this.sun.shadow; s.camera.far = q > 1 ? 560 : 420; s.mapSize.setScalar(q > 1 ? 4096 : q > 0 ? 3072 : 1024); s.bias = -.00025; s.normalBias = .045; s.radius = 1.6; scene.add(this.sun);
    this.lastE = 1e9; this.lastC = 1e9; this.elev = 0;
  }
  dir(h) { // dezembro a 28°S: sol nasce 5h20, se põe 20h10
    const a = (h - 12.75) / 24 * 2 * Math.PI, la = -28.33 * Math.PI / 180, de = -23.2 * Math.PI / 180; const y = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(a), x = -Math.cos(de) * Math.sin(a), z = -(Math.cos(la) * Math.sin(de) - Math.sin(la) * Math.cos(de) * Math.cos(a)); return new THREE.Vector3(x, y, z).normalize();
  }
  pre(cam, w, h) { const a = this.q2 || 2; this.res.value.set(w, h); if (this.srt.width !== (w / a | 0)) this.srt.setSize(w / a | 0, h / a | 0); this.R.setRenderTarget(this.srt); this.R.render(this.ss, cam); }
  update(dt, cam, speed = 1) {
    this.hour = (this.hour + dt / 200 * speed) % 24; const s = this.dir(this.hour), e = Math.asin(s.y) * 57.3; this.elev = e;
    this.rain = lerp(this.rain, this.rainT, 1 - Math.exp(-dt * .35)); const rn = this.rain;
    let i = 0; while (i < K.length - 2 && K[i + 1][0] < e) i++; const a = K[i], b = K[i + 1], t = clamp((e - a[0]) / (b[0] - a[0])); const mix = k => a[k].clone().lerp(b[k], t);
    const Z = mix(1), H = mix(2), S = mix(3), FS = mix(5); let I = lerp(a[4], b[4], t); const g = (c, k) => { const l = c.r * .3 + c.g * .55 + c.b * .15; c.lerp(C(0).setRGB(l * .82, l * .9, l), k); return c; };
    g(Z, rn * .85).multiplyScalar(1 - rn * .35); g(H, rn * .85).multiplyScalar(1 - rn * .45); g(FS, rn * .9).multiplyScalar(1 - rn * .5); I *= 1 - rn * .86;
    const nt = sstep(1, -7, e); U.uNight.value = Math.max(nt, rn * .25 * (e < 20 ? 1 : .5)); const moon = this.u.uMoon.value;
    const L = e > -4 ? s : moon; U.uSun.value.copy(s); this.sun.position.copy(L); this.sun.color.copy(S); this.sun.intensity = I * (e > -4 ? sstep(-4, 2, e) * .97 + .03 : sstep(-4, -9, e)); U.uSunCol.value.copy(S).multiplyScalar(this.sun.intensity);
    this.flash = Math.max(0, this.flash - dt * 4); if (rn > .7 && Math.random() < dt * .05) { this.flash = 1; this.onThunder && this.onThunder(); }
    const u = this.u; u.uZ.value.copy(Z); u.uH.value.copy(H); u.uSD.value.copy(L); u.uDisc.value = (1 - rn) * sstep(-5, 0, e); u.uFlash.value = this.flash * (Math.random() * .5 + .5); u.uCov.value = lerp(this.cloud, .98, rn); const cs = H.clone().lerp(Z, .45).multiplyScalar(.78); u.uCS.value.set(cs.r, cs.g, cs.b);
    U.uFog.value.copy(H).lerp(Z, .22).multiplyScalar(.86); U.uFogSun.value.copy(FS).multiplyScalar(.95); U.uFogD.value = lerp(lerp(.00013, .00026, sstep(34, 6, e)), .0007, rn); U.uTime.value += dt; U.uWet.value = lerp(U.uWet.value, rn > .3 ? 1 : 0, 1 - Math.exp(-dt * (rn > .3 ? .25 : .05)));
    if (Math.abs(e - this.lastE) > 2 || Math.abs(rn - this.lastC) > .08) { this.lastE = e; this.lastC = rn; const k = Math.max(I * Math.max(s.y, 0), .02); this.gm.color.setRGB(.05, .062, .035).multiplyScalar(k * 1.1).add(Z.clone().multiplyScalar(.05)); const D = u.uDisc.value; u.uDisc.value = D * .25; const rt = this.pm.fromScene(this.es, 0, .1, 20, { size: 128 }); u.uDisc.value = D; if (this.rt) this.rt.dispose(); this.rt = rt; this.scene.environment = rt.texture; }
    this.scene.environmentIntensity = lerp(1.12, 2.6, nt);
  }
}
