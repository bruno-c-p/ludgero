// Céu, sol, nuvens, clima e luz ambiente.
import { THREE, U, clamp, lerp, sstep, dataTex, fbm, vor, rng } from './core.js';
import { SunLight } from '../vendor/SunLight.js';
import { Sombra, cascatas } from './sombra.js';
const C = h => new THREE.Color(h);
//        elev°   zênite     horizonte   sol(cor)  int   névoa-sol
const K = [
  [-18, 0x05070c, 0x10141d, 0xa9b8e6, .34, 0x12161f],
  [-8, 0x0c1226, 0x322c42, 0xa9b8e6, .28, 0x4e3340],
  [-2, 0x24386e, 0xb8667a, 0xff7a3a, .25, 0xff8a4a],
  [3, 0x5a6ea6, 0xeaa684, 0xff9a55, 3.0, 0xffb468],
  [10, 0x5480ba, 0xe6c49e, 0xffb26c, 6.0, 0xffcf92],
  [24, 0x477dc0, 0xccd5d8, 0xffd7a6, 6.4, 0xffe3b8],
  [60, 0x2c66b4, 0xb4cee2, 0xffedd2, 6.4, 0xe8ebe6],
  [90, 0x2c66b4, 0xb4cee2, 0xfff0da, 6.5, 0xe8ebe6]].map(k => [k[0], C(k[1]), C(k[2]), C(k[3]), k[4], C(k[5])]);

// ruído 3D periódico: R = massa da nuvem (gradiente com bolhas), G = detalhe miúdo (só bolhas)
function ruido3(n = 64) {
  const wor = P => { const r = rng(P * 31 + 5), f = new Float32Array(P * P * P * 3).map(() => r()), o = new Float32Array(n * n * n); const s = P / n; let i = 0;
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x * s, Y = y * s, Z = z * s, a = X | 0, b = Y | 0, c = Z | 0; let m = 9; for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const q = (((c + k + P) % P) * P * P + ((b + j + P) % P) * P + (a + l + P) % P) * 3, dx = a + l + f[q] - X, dy = b + j + f[q + 1] - Y, dz = c + k + f[q + 2] - Z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } o[i++] = 1 - Math.min(1, Math.sqrt(m)); } return o; };
  const val = P => { const r = rng(P * 17 + 3), f = new Float32Array(P * P * P).map(() => r()), o = new Float32Array(n * n * n), s = P / n, S = t => t * t * (3 - 2 * t); let i = 0; for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x * s, Y = y * s, Z = z * s, a = X | 0, b = Y | 0, c = Z | 0, u = S(X - a), v = S(Y - b), w = S(Z - c), a1 = (a + 1) % P, b1 = (b + 1) % P * P, c1 = (c + 1) % P * P * P, b0 = b * P, c0 = c * P * P; o[i++] = lerp(lerp(lerp(f[c0 + b0 + a], f[c0 + b0 + a1], u), lerp(f[c0 + b1 + a], f[c0 + b1 + a1], u), v), lerp(lerp(f[c1 + b0 + a], f[c1 + b0 + a1], u), lerp(f[c1 + b1 + a], f[c1 + b1 + a1], u), v), w); } return o; };
  const w4 = wor(4), w8 = wor(8), w16 = wor(16), v4 = val(4), v8 = val(8), v16 = val(16), d = new Uint8Array(n * n * n * 2);
  for (let i = 0; i < n * n * n; i++) { const p = v4[i] * .55 + v8[i] * .3 + v16[i] * .15, w = w4[i] * .6 + w8[i] * .28 + w16[i] * .12; d[i * 2] = clamp((p * .85 + w * .55 - .36) * 1.5) * 255; d[i * 2 + 1] = clamp((w8[i] * .55 + w16[i] * .45 - .15) * 1.5) * 255; }
  const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const VS = `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p;
#ifdef USE_REVERSED_DEPTH_BUFFER
gl_Position.z=1e-7*p.w;
#else
gl_Position.z=p.w*.9999999;
#endif
}`;
// marcha nas nuvens: devolve (luz direta, luz do céu, opacidade, distância média), sem cor, para a cor mudar com a hora sem refazer o mapa
const MARCHA = `precision highp sampler3D;uniform sampler3D tV;uniform sampler2D uNoise;uniform vec3 uSD;uniform float uCov,uT;
const float B0=1150.,B1=1500.;
float tempo(vec2 x){vec2 q=x*.00006+uT*.00012;return textureLod(uNoise,q,0.).g*.62+textureLod(uNoise,q*.43+.31,0.).r*.62-.08;}
float dens(vec3 p,float m,float fino){float h=(p.y-B0)/B1;if(h<=0.||h>=1.)return 0.;
 float topo=mix(.30,1.,m);float v=smoothstep(0.,.05,h)*(1.-smoothstep(topo*.25,topo,h));
 vec3 k=p*vec3(.00023,.00027,.00023)+uT*.0003;float f=textureLod(tV,k,0.).r*.72+textureLod(tV,k*2.7+.4,0.).r*.28;float d=(f-1.+m*.62+v*.30)*3.2*smoothstep(0.,.05,h);if(d<=0.)return 0.;d=min(d,1.);
 if(fino>.5){vec3 q=p*.00125+uT*.0007;float e=textureLod(tV,q,0.).g*.6+textureLod(tV,q*2.6,0.).g*.4;d-=(1.-e)*.62*(1.-d*.62)*mix(.75,1.,h);if(fino>1.5&&d>0.)d-=(1.-textureLod(tV,q*7.1,0.).g)*.16*(1.-d);}
 return clamp(d*1.9,0.,1.);}
float forca(vec2 x){return clamp((tempo(x)-(1.-uCov)*.86)*2.7,0.,1.);}
vec4 marcha(vec3 r,float jit){if(r.y<.012)return vec4(0.);float t0=B0/r.y,t1=min((B0+B1)/r.y,t0+9000.),st=(t1-t0)/float(ST),T=1.,t=t0+st*jit,fi=st*FI;vec4 o=vec4(0.);int vaz=9;
 // passo largo no ar limpo; ao bater na nuvem volta um passo e segue miúdo, assim a borda sai lisa sem granulado
 for(int i=0;i<ST*3;i++){if(t>t1)break;vec3 p=r*t;float m=forca(p.xz);bool den=vaz<5;float d=m>0.?dens(p,m,den?DET:0.):0.;
  if(!den){if(d>0.){t-=st-fi;vaz=0;}else t+=st;continue;}
  if(d<=.004){vaz++;t+=fi;continue;}vaz=0;
  float s=0.;s+=dens(p+uSD*40.,m,1.)*60.;s+=dens(p+uSD*120.,m,0.)*100.;
#if LS>2
  s+=dens(p+uSD*270.,m,0.)*190.;vec3 q=p+uSD*560.;s+=dens(q,forca(q.xz),0.)*350.;q=p+uSD*1050.;s+=dens(q,forca(q.xz),0.)*500.;
#else
  s*=2.2;
#endif
  float a=1.-exp(-d*fi*.026),h=(p.y-B0)/B1;
  float e=.60*exp(-s*.017)+.27*exp(-s*.0048)+.13*exp(-s*.0014);e*=.60+.40*(1.-exp(-d*5.));
  o.x+=T*a*e;o.y+=T*a*(.42+.58*smoothstep(-.05,.55,h))*(1.-.2*d);o.w+=T*a*t;T*=1.-a;if(T<.012){T=0.;break;}t+=fi;}
 o.z=1.-T;o.w=o.w/45000.;return o;}`;
const CEU = `uniform vec3 uZ,uH,uSun,uSunCol,uFog,uFogSun,uMoon,uSD,uCS;uniform float uTime,uNight,uDisc,uFlash,uMist;
vec3 ceu(vec3 r,out float sd){float y=max(r.y,0.);float t=pow(1.-y,3.6);sd=max(dot(r,uSun),0.);vec3 c=mix(uZ,uH,t*.92);c*=1.-.10*(1.-sd)*(1.-t);
 c+=uFogSun*(pow(sd,5.)*.24*t+pow(sd,32.)*.20+pow(sd,350.)*.8)*uDisc;
 float s4=sd*sd;s4*=s4;vec3 fg=mix(uFog,uFogSun,s4*.75);c=mix(c,fg,exp(-max(r.y,0.)*(uMist>0.?14.:19.))*.9);
 c+=uNight*vec3(.12,.15,.22)*pow(max(dot(r,uMoon),0.),90.);return c;}
vec3 nuvens(vec3 c,vec4 n,vec3 r,float sd){if(n.z<.002)return c;float s=dot(r,uSD);s=max(s,0.);float s2=s*s,s8=s2*s2;s8*=s8;float fino=1.-n.z;float ph=.86+.55*s8+(.5+2.6*fino)*pow(s,40.);
 vec3 L=(uSunCol*n.x*.30*ph+uCS*n.y)/n.z;float D=n.w/n.z*45000.;L=mix(c,L,exp(-D*.000048));
 return mix(c,L,n.z*smoothstep(.012,.085,r.y));}
`;
export class Sky {
  constructor(scene, R, q) {
    this.scene = scene; this.R = R; this.hour = 7.7; this.rain = 0; this.cloud = .42; this.rainT = 0; this.flash = 0;
    const n = 256, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4, w = 1 - vor(u, v, 8)[0], w2 = 1 - vor(u, v, 20)[0]; d[i] = clamp(.5 + fbm(u, v, 4, 6)) * 255; d[i + 1] = clamp(w) * 255; d[i + 2] = clamp(w2) * 255; d[i + 3] = clamp(.5 + fbm(u + .3, v, 16, 4)) * 255; }
    U.uNoise.value = dataTex(d, n, n);
    this.u = { uZ: { value: C(0) }, uH: { value: C(0) }, uCov: { value: .5 }, uT: { value: 0 }, uMoon: { value: new THREE.Vector3(.3, .6, -.5).normalize() }, uSD: { value: new THREE.Vector3(0, 1, 0) }, uDisc: { value: 1 }, uCS: { value: new THREE.Vector3() }, uFlash: { value: 0 }, tV: { value: ruido3() }, tA: { value: null }, tB: { value: null }, uMix: { value: 1 } };
    // Mapa das nuvens: azimute x altura, refeito uma faixa vertical por quadro e misturado com o anterior. Sem granulado e igual em toda qualidade.
    const W = this.mw = [2048, 3072, 4096][q], Hh = [512, 768, 1024][q]; this.nf = 64; const o = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping };
    this.mapas = [0, 1, 2].map(() => { const t = new THREE.WebGLRenderTarget(W, Hh, o); t.scissorTest = true; return t; }); this.ok = new Uint8Array(this.nf); this.prox = 0; this.snap = { h: -99, r: -99 };
    this.mu = { ...U, tV: this.u.tV, uCov: { value: .5 }, uT: { value: 0 }, uSD: { value: new THREE.Vector3(0, 1, 0) } };
    this.mm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.mu, defines: { ST: [36, 52, 64][q], LS: 5, FI: '.3', DET: '2.' }, vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;' + MARCHA + `
void main(){float a=(vUv.x-.5)*6.2831853,e=pow(vUv.y,1.4286)*1.5707963;vec3 r=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));gl_FragColor=marcha(r,.5);}` });
    this.ms = new THREE.Scene(); const mq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mm); mq.frustumCulled = false; this.ms.add(mq); this.mc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const sg = new THREE.SphereGeometry(1, 32, 24);
    const dm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...this.u }, vertexShader: VS, fragmentShader: `varying vec3 vD;uniform sampler2D tA,tB,uNoise;uniform float uMix;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}` + CEU + `
void main(){vec3 r=normalize(vD);float sd;vec3 c=ceu(r,sd);float T=1.;
 if(r.y>.0){vec2 u=vec2(atan(r.z,r.x)*.15915494+.5,pow(asin(min(r.y,1.))*.63661977,.7));
  vec4 n=mix(textureLod(tA,u,0.),textureLod(tB,u,0.),uMix);T=1.-n.z*smoothstep(.012,.085,r.y);
  if(uNight>.02){vec3 g=floor(r*190.);float q=h13(g);vec3 o=fract(r*190.)-.5;c+=step(.9965,q)*smoothstep(.35,.0,length(o))*uNight*(.35+.65*fract(q*917.))*(.75+.25*sin(uTime*3.+q*999.))*smoothstep(0.,.2,r.y)*1.3;
   float md=dot(r,uMoon);c+=smoothstep(.99955,.99965,md)*vec3(1.,.96,.88)*(1.1-.5*texture2D(uNoise,r.xz*9.).r)*uNight;}
  c+=T*smoothstep(.99988,.99994,dot(r,uSun))*uSunCol*14.*uDisc;
  c=nuvens(c,n,r,sd);}
 c+=uFlash*vec3(.6,.7,1.)*(.4+.6*(1.-max(r.y,0.)));gl_FragColor=vec4(max(c,0.),1.);}` });
    this.dome = new THREE.Mesh(sg, dm); this.dome.frustumCulled = false; this.dome.renderOrder = 5; scene.add(this.dome);
    // céu simplificado só para o mapa de luz ambiente (128 px por face, de vez em quando)
    this.es = new THREE.Scene(); this.ed = new THREE.Mesh(sg, new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...this.u, uT: this.mu.uT, uCov: this.u.uCov }, defines: { ST: 10, LS: 2, FI: '.5', DET: '1.' }, vertexShader: VS, fragmentShader: 'varying vec3 vD;' + MARCHA + CEU.replace('uSD,', '') + 'void main(){vec3 r=normalize(vD);float sd;vec3 c=ceu(r,sd);c=nuvens(c,marcha(r,.5),r,sd);c=mix(c,vec3(dot(c,vec3(.25,.6,.15)))*vec3(1.05,1.,.95),.60);gl_FragColor=vec4(max(c,0.),1.);}' })); this.ed.frustumCulled = false; this.es.add(this.ed);
    const gm = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), this.gm = new THREE.MeshBasicMaterial({ color: 0x445533, side: THREE.DoubleSide })); gm.position.y = -.6; this.es.add(gm);
    this.pm = new THREE.PMREMGenerator(R); cascatas(q ? 3 : 2); this.sun = new SunLight(0xffffff, 3); this.sun.shadow = new Sombra([[36, 300], [22, 85, 400], [24, 100, 520]][q]); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.setScalar([1024, 2048, 3072][q]); s.bias = 0; s.normalBias = 1; s.radius = 1.6; scene.add(this.sun);
    this.lastE = 1e9; this.lastC = 1e9; this.elev = 0;
  }
  dir(h) { // dezembro a 28°S: sol nasce 5h20, se põe 20h10
    const a = (h - 12.75) / 24 * 2 * Math.PI, la = -28.33 * Math.PI / 180, de = -23.2 * Math.PI / 180; const y = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(a), x = -Math.cos(de) * Math.sin(a), z = -(Math.cos(la) * Math.sin(de) - Math.sin(la) * Math.cos(de) * Math.cos(a)); return new THREE.Vector3(x, y, z).normalize();
  }
  faixa(rt, i) { const w = this.mw / this.nf, R = this.R, ac = R.autoClear; rt.scissor.set(i * w, 0, w, rt.height); R.autoClear = false; R.setRenderTarget(rt); R.render(this.ms, this.mc); R.autoClear = ac; }
  retrato() { const u = this.u, m = this.mu; m.uCov.value = u.uCov.value; m.uT.value = U.uTime.value; m.uSD.value.copy(u.uSD.value); this.snap = { h: this.hour, r: this.rain }; }
  // Lê as vitrines (material 2) da malha pronta e pinta num mapa a luz que cada uma joga na calçada. Roda uma vez, sem luz dinâmica.
  vitrines() {
    const b = U.uLampB.value, S = b.z, n = 2048, k = n / S, m = new Uint8Array(n * n);
    this.scene.traverse(o => { const g = o.geometry, a = g && g.attributes.aP; if (!a || a.itemSize !== 4 || o.isInstancedMesh) return; const A = a.array, p = g.attributes.position.array, N = g.attributes.normal.array;
      for (let i = 0; i + 3 < a.count; i++) { if (Math.abs(A[i * 4] - 2) > .01 || Math.abs(N[i * 4 + 1]) > 40) continue; const x0 = p[i * 3], z0 = p[i * 3 + 2], ex = p[i * 3 + 3] - x0, ez = p[i * 3 + 5] - z0, L = Math.hypot(ex, ez); i += 3; if (L < 1) continue; const l = Math.hypot(N[i * 4], N[i * 4 + 2]) || 1, nx = N[i * 4] / l, nz = N[i * 4 + 2] / l, tx = ex / L, tz = ez / L, xs = [x0, x0 + ex, x0 + nx * 8, x0 + ex + nx * 8], zs = [z0, z0 + ez, z0 + nz * 8, z0 + ez + nz * 8];
        for (let j = Math.floor((Math.min(...zs) - b.y - 3) * k); j <= (Math.max(...zs) - b.y + 3) * k; j++) for (let q = Math.floor((Math.min(...xs) - b.x - 3) * k); q <= (Math.max(...xs) - b.x + 3) * k; q++) { if (q < 0 || j < 0 || q >= n || j >= n) continue; const X = (q + .5) / k + b.x - x0, Z = (j + .5) / k + b.y - z0, d = X * nx + Z * nz, u = X * tx + Z * tz; if (d < -3 || d > 9) continue; const D = Math.max(d, 0), v = (1 - D / Math.sqrt(D * D + 7)) * sstep(9, 5, D) * sstep(-2.5, 1, Math.min(u, L - u)) * 255, w = j * n + q; if (v > m[w]) m[w] = v; } } });
    U.uVit.value = dataTex(m, n, n, { format: THREE.RedFormat, nomip: 1, clamp: 1 });
  }
  pre(cam) {
    if (!U.uVit.value) this.vitrines();
    // chamada antes de desenhar: adianta uma faixa do próximo mapa; se a hora pulou, refaz na hora só o que a câmera vê
    const N = this.nf, M = this.mapas, dh = Math.abs(this.hour - this.snap.h); if (Math.min(dh, 24 - dh) > .25 || Math.abs(this.rain - this.snap.r) > .2) { this.retrato(); this.ok.fill(0); this.prox = 0; this.duro = 1; }
    if (this.duro) { const f = cam.getWorldDirection(new THREE.Vector3()), a = Math.atan2(f.z, f.x), vf = cam.fov * .00873, top = Math.abs(Math.asin(clamp(f.y, -1, 1))) + vf, h = top > 1.15 ? 9 : Math.atan(Math.tan(vf) * cam.aspect / Math.cos(top)) + .12; let falta = 0;
      for (let i = 0; i < N; i++) { if (this.ok[i]) continue; let d = Math.abs(((i + .5) / N - .5) * 6.28319 - a); d = Math.min(d, 6.28319 - d); if (d < h) { this.faixa(M[1], i); this.ok[i] = 1; } else falta = i + 1; }
      if (falta) { this.faixa(M[1], falta - 1); this.ok[falta - 1] = 1; } else { this.duro = 0; this.prox = 0; this.retrato(); } this.u.tA.value = this.u.tB.value = M[1].texture; this.u.uMix.value = 1; return; }
    this.faixa(M[2], this.prox++); if (this.prox === N) { M.push(M.shift()); this.prox = 0; this.retrato(); }
    this.u.tA.value = M[0].texture; this.u.tB.value = M[1].texture; this.u.uMix.value = this.prox / N;
  }
  update(dt, cam, speed = 1) {
    this.hour = (this.hour + dt / 200 * speed) % 24; const s = this.dir(this.hour), e = Math.asin(s.y) * 57.3; this.elev = e;
    this.rain = lerp(this.rain, this.rainT, 1 - Math.exp(-dt * .35)); const rn = this.rain;
    let i = 0; while (i < K.length - 2 && K[i + 1][0] < e) i++; const a = K[i], b = K[i + 1], t = clamp((e - a[0]) / (b[0] - a[0])); const mix = k => a[k].clone().lerp(b[k], t);
    const Z = mix(1), H = mix(2), S = mix(3), FS = mix(5); let I = lerp(a[4], b[4], t); const g = (c, k) => { const l = c.r * .3 + c.g * .55 + c.b * .15; c.lerp(C(0).setRGB(l * .82, l * .9, l), k); return c; };
    const nt = sstep(1, -7, e); g(Z, rn * .85).multiplyScalar(1 - rn * .35 * (1 - nt)); g(H, rn * .85).multiplyScalar(1 - rn * .45 * (1 - nt * 1.4)); g(FS, rn * .9).multiplyScalar(1 - rn * .5); I *= 1 - rn * .86;
    U.uNight.value = Math.max(nt, rn * .25 * (e < 20 ? 1 : .5)); const moon = this.u.uMoon.value;
    const L = e > -4 ? s : moon; U.uSun.value.copy(s); this.sun.position.copy(L); this.sun.color.copy(S); this.sun.intensity = I * (e > -4 ? sstep(-4, 2, e) * .97 + .03 : sstep(-4, -9, e)); U.uSunCol.value.copy(S).multiplyScalar(this.sun.intensity);
    this.flash = Math.max(0, this.flash - dt * 4); if (rn > .7 && Math.random() < dt * .05) { this.flash = 1; this.onThunder && this.onThunder(); }
    const u = this.u; u.uZ.value.copy(Z); u.uH.value.copy(H); u.uSD.value.copy(L); u.uDisc.value = (1 - rn) * sstep(-5, 0, e); u.uFlash.value = this.flash * (Math.random() * .5 + .5); u.uCov.value = lerp(this.cloud, .98, rn); const cs = H.clone().lerp(Z, .45).multiplyScalar(.78); const cid = nt * (.006 + rn * .022); u.uCS.value.set(cs.r + cid * 1.25, cs.g + cid, cs.b + cid * .85); // de noite a cidade clareia a barriga das nuvens
    U.uFog.value.copy(H).lerp(Z, .30).multiplyScalar(.80); U.uFogSun.value.copy(FS).multiplyScalar(.95); U.uFogD.value = lerp(lerp(.00011, .00015, sstep(40, 6, e)), .0006, rn); U.uMist.value = lerp(lerp(.00003, .00017, sstep(45, 4, e) * (this.hour < 12 ? 1 : .55)), .0006, rn);
    const kd = this.sun.intensity * Math.max(L.y, 0), kh = this.sun.intensity * Math.sqrt(Math.max(0, 1 - L.y * L.y)); const Sn = S.clone().lerp(C(0xffffff), .55); U.uBounce.value.copy(Sn).multiply(C(0xa9ab8c)).multiplyScalar(kd * .26); U.uBounceP.value.copy(Sn).multiply(C(0xe6d6bd)).multiplyScalar((kh * .085 + kd * .035) * (e > -4 ? 1 : 0));
    U.uExp.value = lerp(lerp(lerp(1.18, .92, sstep(30, 65, e)), 1.24, sstep(24, 4, e)), 1.45, nt) * (1 + rn * .75 * (1 - nt)); U.uTime.value += dt; U.uWet.value = lerp(U.uWet.value, rn > .3 ? 1 : 0, 1 - Math.exp(-dt * (rn > .3 ? .25 : .05)));
    if (Math.abs(e - this.lastE) > 2 || Math.abs(rn - this.lastC) > .08) { this.lastE = e; this.lastC = rn; const k = Math.max(I * Math.max(s.y, 0), .02); this.gm.color.setRGB(.060, .056, .044).multiplyScalar(k * 1.1).add(Z.clone().multiplyScalar(.05)); const D = u.uDisc.value; u.uDisc.value = D * .25; const rt = this.pm.fromScene(this.es, 0, .1, 20, { size: 128 }); u.uDisc.value = D; if (this.rt) this.rt.dispose(); this.rt = rt; this.scene.environment = rt.texture; }
    this.scene.environmentIntensity = lerp(1.16, 2.6, nt);
  }
}
