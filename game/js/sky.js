// Céu fotografado (HDRI CC0, ver pipeline/ceus.py), sol, clima e luz ambiente.
import { refazRua, brilhoRua } from './frota/rua.js';
import { THREE, U, clamp, lerp, sstep, dataTex, fbm, vor } from './core.js';
import { SunLight } from '../vendor/SunLight.js';
import { Sombra, cascatas } from './sombra.js';
import { abreLinhas } from './paleta.js';
const C = h => new THREE.Color(h), RAD = Math.PI / 180, NOMES = ['dia', 'tarde', 'poente'];
//        elev°  sol(cor)  int   clarão em volta do sol
const K = [
  [-18, 0x93abea, .62, 0x12161f],
  [-8, 0x93abea, .55, 0x4e3340],
  [-2, 0xff7a3a, .25, 0xff7a4a],
  [3, 0xff8a45, 3.2, 0xffa058],
  [10, 0xffa95e, 7.6, 0xffbe7c],
  [18, 0xffc88c, 9.2, 0xffd09a],
  [32, 0xffe9cc, 9.0, 0xffe9c8],
  [62, 0xfff7ea, 8.8, 0xe6ecee]].map(k => [k[0], C(k[1]), k[2], C(k[3])]);
// Tinta do céu por altura do sol: [elev, céu limpo, nuvem]. A nuvem pega a cor do sol e o azul fica quieto.
const TD = [[-90, [.024, .034, .054], [.058, .064, .080]], [16, [1.06, 1.0, .90], [1.12, 1.0, .86]], [40, [.80, .98, 1.14], [1.16, 1.15, 1.13]]];
const TT = [[2, [1.1, .84, .82], [1.35, .86, .72]], [10, [1.10, .94, .84], [1.26, .88, .60]], [20, [1.02, 1.14, 1.20], [1.20, 1.0, .82]]];
const TP = [[-9, [.055, .052, .115], [.12, .055, .10]], [-3, [.42, .25, .40], [.80, .34, .34]], [2, [1.05, .66, .74], [1.45, .70, .55]], [9, [1.2, .9, .84], [1.35, .92, .74]]];
const tinta = (T, e, k, o) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < e) i++; const a = T[i], b = T[i + 1], t = clamp((e - a[0]) / (b[0] - a[0])); return o.set(lerp(a[k][0], b[k][0], t), lerp(a[k][1], b[k][1], t), lerp(a[k][2], b[k][2], t)); };

const VS = `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p;
#ifdef USE_REVERSED_DEPTH_BUFFER
gl_Position.z=1e-7*p.w;
#else
gl_Position.z=p.w*.9999999;
#endif
}`;
// uGA/uGB: (azimute do sol na foto menos o do sol no jogo, curvatura da altura para o sol da foto cair no sol do jogo)
const CEU = `varying vec3 vD;uniform sampler2D tA,tB,uNoise;uniform vec2 uGA,uGB;uniform vec3 uA0,uA1,uB0,uB1,uSun,uSunCol,uFog,uFogSun,uMoon,uCid;uniform float uTime,uNight,uDisc,uFlash,uMix,uChuva;
#ifdef AMB
vec3 foto(sampler2D t,vec2 u){return textureLod(t,u,0.).rgb;}
#else
// ampliação por spline cúbica: a foto tem 5 pixels por grau e a ampliação comum deixa losangos
vec3 foto(sampler2D t,vec2 u){const vec2 S=vec2(2048.,512.);vec2 q=u*S-.5,f=fract(q);q-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=(q-.5+w1/g0)/S,h1=(q+1.5+w3/g1)/S;
 vec3 a=(textureLod(t,vec2(h0.x,h0.y),0.).rgb*g0.x+textureLod(t,vec2(h1.x,h0.y),0.).rgb*g1.x)*g0.y+(textureLod(t,vec2(h0.x,h1.y),0.).rgb*g0.x+textureLod(t,vec2(h1.x,h1.y),0.).rgb*g1.x)*g1.y;
 return max(a,0.);}
#endif
vec3 um(sampler2D t,vec2 g,vec3 c0,vec3 c1,float az,float el,vec2 d){vec2 u=vec2(az*.15915494+g.x,1.-pow(clamp(el*.63661977,0.,1.),g.y));vec3 c=foto(t,u+d);return c*mix(c0,c1,smoothstep(.58,1.,c.r/max(c.b,1e-3)));}
vec3 ceu(vec3 r,out float limpo){float y=max(r.y,0.),el=asin(min(y,1.)),az=atan(r.z,r.x),sd=max(dot(r,uSun),0.);vec2 d=vec2(0.);
#ifndef AMB
 vec2 p=r.xz/(y+.22);vec4 n=textureLod(uNoise,p*.9+uTime*.0004,0.)*.6+textureLod(uNoise,p*3.1-uTime*.0007,0.)*.4;d=(n.xw-.5)*vec2(.0021,.0052)*smoothstep(0.,.12,y); // fiapo miúdo na beira da nuvem, abaixo do que a foto resolve
#endif
 vec3 c=mix(um(tA,uGA,uA0,uA1,az,el,d),um(tB,uGB,uB0,uB1,az,el,d),uMix);limpo=1.-smoothstep(.014,.040,c.r)*step(.02,uNight);
 if(uChuva>.01){vec2 q=r.xz/(y+.13)*.10;float m=textureLod(uNoise,q+uTime*.0016,0.).r*.6+textureLod(uNoise,q*2.7-uTime*.0011,0.).r*.3+textureLod(uNoise,q*7.+uTime*.002,0.).w*.1;
  vec3 k=uFog*(.62+.75*smoothstep(.25,.8,m))*mix(1.,.80,y)+uCid*(.35+m);c=mix(c,k,uChuva);limpo*=1.-uChuva;}
 float s4=sd*sd;s4*=s4;c+=uFogSun*(s4*sd*.16*pow(1.-y,5.)+pow(sd,24.)*.16+pow(sd,300.)*.55)*uDisc;
 vec3 fg=mix(uFog,uFogSun,s4*.75);c=mix(c,fg,exp(-y*mix(17.,9.,uChuva))*.92)+uCid*(exp(-y*7.)*(1.-uChuva));
 return c+uNight*vec3(.05,.07,.12)*pow(max(dot(r,uMoon),0.),60.)*(1.-uChuva);}
`;
// alcance das cascatas por qualidade. O número de cascatas vem do carregamento (está no shader): com duas ou com três, cada qualidade tem o seu alcance
const CORTES = [[[36, 300], [30, 400], [30, 520]], [[30, 110, 300], [22, 85, 400], [24, 100, 520]]];
export class Sky {
  qualidade(q) { const s = this.sun.shadow, c = CORTES[s.cortes.length > 2 ? 1 : 0][q]; s.cortes = c; s.camera.far = c[c.length - 1]; s.mapSize.setScalar([1024, 2048, 3072][q]); if (s.map) { s.map.dispose(); s.map = null; } s.needsUpdate = true; }
  constructor(scene, R, q) {
    this.scene = scene; this.R = R; this.hour = 19.05; this.rain = 0; this.rainT = 0; this.flash = 0; this.olho = 1; // olho: a vista se acostuma ao escuro longe dos postes (noite.js)
    const n = 256, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4, w = 1 - vor(u, v, 8)[0], w2 = 1 - vor(u, v, 20)[0]; d[i] = clamp(.5 + fbm(u, v, 4, 6)) * 255; d[i + 1] = clamp(w) * 255; d[i + 2] = clamp(w2) * 255; d[i + 3] = clamp(.5 + fbm(u + .3, v, 16, 4)) * 255; }
    U.uNoise.value = dataTex(d, n, n); U.uNoise.value.anisotropy = 1; U.uNoise.value.userData.cru = 1; // mancha suave: lida de lado com mais amostras não muda a imagem, e quase todo material lê três ou mais
    const V = () => ({ value: new THREE.Vector3() });
    this.u = { tA: { value: null }, tB: { value: null }, uGA: { value: new THREE.Vector2(0, 1) }, uGB: { value: new THREE.Vector2(0, 1) }, uA0: V(), uA1: V(), uB0: V(), uB1: V(), uMix: { value: 0 }, uChuva: { value: 0 }, uCid: V(), uMoon: { value: new THREE.Vector3(.3, .6, -.5).normalize() }, uDisc: { value: 1 }, uFlash: { value: 0 } };
    const sg = new THREE.SphereGeometry(1, 48, 32), mat = (f, defines = {}) => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...this.u }, defines, vertexShader: VS, fragmentShader: CEU + f });
    this.dome = new THREE.Mesh(sg, mat(`float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec3 r=normalize(vD);float limpo;vec3 c=ceu(r,limpo);
 if(r.y>0.){if(uNight>.02){vec3 g=floor(r*430.);float q=h13(g);vec3 o=fract(r*430.)-.5;c+=step(.9982,q)*smoothstep(.42,.0,length(o))*uNight*limpo*(.35+.65*fract(q*917.))*(.75+.25*sin(uTime*3.+q*999.))*smoothstep(0.,.2,r.y)*1.3;
   float md=dot(r,uMoon);c+=smoothstep(.99955,.99965,md)*vec3(1.,.96,.88)*(1.1-.5*texture2D(uNoise,r.xz*9.).r)*uNight*(1.-uChuva);}
  c+=smoothstep(.99988,.99994,dot(r,uSun))*uSunCol*10.*uDisc*smoothstep(0.,.03,r.y);}
 c+=uFlash*vec3(.6,.7,1.)*(.4+.6*(1.-max(r.y,0.)));gl_FragColor=vec4(max(c,0.),1.);}`)); this.dome.frustumCulled = false; this.dome.renderOrder = 5; scene.add(this.dome);
    // o mesmo céu, com um chão embaixo, vira o mapa de luz ambiente e de reflexo
    this.es = new THREE.Scene(); this.ed = new THREE.Mesh(sg, mat('void main(){float l;vec3 c=min(ceu(normalize(vD),l),vec3(9.));c=mix(vec3(dot(c,vec3(.25,.6,.15))),c,.72);gl_FragColor=vec4(max(c,0.),1.);}', { AMB: 1 })); this.ed.frustumCulled = false; this.es.add(this.ed);
    const gm = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), this.gm = new THREE.MeshBasicMaterial({ color: 0x445533, side: THREE.DoubleSide })); gm.position.y = -.6; this.es.add(gm);
    this.pm = new THREE.PMREMGenerator(R); cascatas(q ? 3 : 2); this.sun = new SunLight(0xffffff, 3); this.sun.shadow = new Sombra(CORTES[q ? 1 : 0][q]); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.setScalar([1024, 2048, 3072][q]); s.bias = 0; s.normalBias = 1; s.radius = 1.6; scene.add(this.sun);
    this.lastE = 1e9; this.lastC = 1e9; this.elev = 0;
  }
  // baixa os três céus e junta cor e brilho num mapa de meia precisão na própria placa
  async carrega() {
    const im = f => fetch('./ceu/' + f + '.webp').then(r => { if (!r.ok) throw new Error('céu ' + f + ' ' + r.status); return r.blob(); }).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }));
    const [M, ...I] = await Promise.all([fetch('./ceu/ceu.json').then(r => r.json()), ...NOMES.flatMap(n => [im(n), im(n + '_g')])]); this.M = M; const R = this.R, u = { t: { value: null }, g: { value: null }, f: { value: new THREE.Vector2() } };
    const m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 vUv;uniform sampler2D t,g;uniform vec2 f;vec3 q(float x,float y){vec2 u=vUv+vec2(x/2048.,y/512.);return pow(texture2D(t,u).rgb,vec3(2.2))*2.*exp2(mix(f.x,f.y,texture2D(g,u).g));}\n// tira de antemão o borrão que a spline da ampliação põe\nvoid main(){vec3 c=q(0.,0.),m=min(min(q(1.,0.),q(-1.,0.)),min(q(0.,1.),q(0.,-1.))),M=max(max(q(1.,0.),q(-1.,0.)),max(q(0.,1.),q(0.,-1.))),b=(q(1.,0.)+q(-1.,0.)+q(0.,1.)+q(0.,-1.))*.25;float k=smoothstep(.015,.05,abs(dot(c-b,vec3(.333)))/dot(c,vec3(.333)));gl_FragColor=vec4(clamp(mix(mix(c,b,.5),c*2.1-b*1.1,k),m*.8,M*1.2),1.);}' });
    const sc = new THREE.Scene(), pl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); pl.frustumCulled = false; sc.add(pl);
    this.ceus = NOMES.map((n, i) => {
      const T = I.slice(i * 2, i * 2 + 2).map(b => { const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; });
      const rt = new THREE.WebGLRenderTarget(2048, 512, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping });
      u.t.value = T[0]; u.g.value = T[1]; u.f.value.set(M[n].lo, M[n].hi); R.setRenderTarget(rt); R.render(sc, cam); T.forEach(t => { t.dispose(); t.image.close(); }); return rt.texture;
    }); R.setRenderTarget(null); m.dispose(); pl.geometry.dispose();
  }
  // Sol: nasce 5h20 a leste, passa pelo norte ao meio-dia a 62° e se põe 20h10. A tarde é licença de cena: o sol fica no nor-noroeste
  // (no real iria para oés-sudoeste, atrás da igreja) para bater de lado na frente da Matriz, que olha para nordeste.
  dir(h) {
    const N = 5.33, P = 20.17, D = P - N; h = (h % 24 + 24) % 24; const dia = h > N && h < P, e = (dia ? 62 * Math.sin(Math.PI * (h - N) / D) : -40 * Math.sin(Math.PI * ((h - P + 24) % 24) / (24 - D))) * RAD;
    const m = 12.75, a = (h < m && h > N ? lerp(98, 8, (h - N) / (m - N)) : h >= m && h < P ? lerp(8, -4, sstep(m, 17, h)) - (h > 17 ? (h - 17) * 2.2 : 0) : lerp(-11, -262, ((h - P + 24) % 24) / (24 - D))) * RAD; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
  }
  // Lê as vitrines (material 2) da malha pronta e pinta num mapa a luz que cada uma joga na calçada. Roda uma vez, sem luz dinâmica.
  vitrines() {
    const b = U.uLampB.value, S = b.z, n = 2048, k = n / S, m = new Uint8Array(n * n);
    const le = (A, p, N) => {
      for (let i = 0; i * 4 + 15 < A.length; i++) { if (Math.abs(A[i * 4] - 2) > .01 || Math.abs(N[i * 4 + 1]) > 40) continue; const x0 = p[i * 3], z0 = p[i * 3 + 2], ex = p[i * 3 + 3] - x0, ez = p[i * 3 + 5] - z0, L = Math.hypot(ex, ez); i += 3; if (L < 1) continue; const l = Math.hypot(N[i * 4], N[i * 4 + 2]) || 1, nx = N[i * 4] / l, nz = N[i * 4 + 2] / l, tx = ex / L, tz = ez / L, xs = [x0, x0 + ex, x0 + nx * 8, x0 + ex + nx * 8], zs = [z0, z0 + ez, z0 + nz * 8, z0 + ez + nz * 8];
        for (let j = Math.floor((Math.min(...zs) - b.y - 3) * k); j <= (Math.max(...zs) - b.y + 3) * k; j++) for (let q = Math.floor((Math.min(...xs) - b.x - 3) * k); q <= (Math.max(...xs) - b.x + 3) * k; q++) { if (q < 0 || j < 0 || q >= n || j >= n) continue; const X = (q + .5) / k + b.x - x0, Z = (j + .5) / k + b.y - z0, d = X * nx + Z * nz, u = X * tx + Z * tz; if (d < -3 || d > 9) continue; const D = Math.max(d, 0), v = (1 - D / Math.sqrt(D * D + 7)) * sstep(9, 5, D) * sstep(-2.5, 1, Math.min(u, L - u)) * 255, w = j * n + q; if (v > m[w]) m[w] = v; } } };
    this.scene.traverse(o => { const g = o.geometry, a = g && g.attributes.aP; if (!a || a.itemSize !== 4 && !a.array && !g.userData.partes || o.isInstancedMesh) return; if (a.array) return le(a.itemSize === 1 ? abreLinhas(a.array) : a.array, g.attributes.position.array, g.attributes.normal.array); for (const d of g.userData.partes || []) le(d.a(), d.p, d.n); g.userData.partes = null; }); // as malhas das quadras moram só na placa e deixam aqui o que chegou antes de abrir
    U.uVit.value = dataTex(m, n, n, { format: THREE.RedFormat, nomip: 1, clamp: 1 });
  }
  pre() { if (!U.uVit.value) this.vitrines(); }
  update(dt, cam, speed = 1) {
    this.hour = (this.hour + dt / 200 * speed * lerp(1, .4, sstep(-1, 4, this.elev) * sstep(26, 18, this.elev))) % 24; const s = this.dir(this.hour), e = Math.asin(s.y) / RAD; this.elev = e; // a hora dourada passa mais devagar
    this.rain = lerp(this.rain, this.rainT, 1 - Math.exp(-dt * .35)); const rn = this.rain, u = this.u, M = this.M, T = this.ceus;
    let i = 0; while (i < K.length - 2 && K[i + 1][0] < e) i++; const a = K[i], b = K[i + 1], t = clamp((e - a[0]) / (b[0] - a[0])), S = a[1].clone().lerp(b[1], t), FS = a[3].clone().lerp(b[3], t);
    const nt = sstep(1, -7, e), I = lerp(a[2], b[2], t) * (1 - rn * .975);
    U.uNight.value = Math.max(nt, rn * .25 * sstep(20, 8, e)); const moon = u.uMoon.value, L = e > -4 ? s : moon; U.uSun.value.copy(s); this.sun.position.copy(L); this.sun.color.copy(S); this.sun.intensity = I * (e > -4 ? sstep(-4, 2, e) * .97 + .03 : sstep(-4, -9, e)); U.uSunCol.value.copy(S).multiplyScalar(this.sun.intensity);
    this.flash = Math.max(0, this.flash - dt * 4); if (rn > .7 && Math.random() < dt * .05) { this.flash = 1; this.onThunder && this.onThunder(); }
    // dois céus por vez: noite (o de dia, sob a lua) ‹ poente ‹ tarde ‹ dia
    const [A, B, x] = e < -1 ? ['noite', 'poente', sstep(-9, -2, e)] : e < 12 ? ['poente', 'tarde', sstep(1, 9, e)] : ['tarde', 'dia', sstep(19, 34, e)], tab = { noite: TD, dia: TD, tarde: TT, poente: TP };
    const lado = (n, tx, g, c0, c1) => { const f = n === 'noite' ? 'dia' : n, m = M[f], D = n === 'noite' ? moon : s, h = Math.max(Math.asin(D.y) / RAD, 1); tx.value = T[NOMES.indexOf(f)]; g.value.set(m.solU - Math.atan2(D.z, D.x) / 6.2831853, clamp(Math.log(m.solE / 90) / Math.log(h / 90), .8, 1.3)); const q = n === 'noite' ? -90 : e; tinta(tab[n], q, 1, c0.value); tinta(tab[n], q, 2, c1.value); return m; };
    const mA = lado(A, u.tA, u.uGA, u.uA0, u.uA1), mB = lado(B, u.tB, u.uGB, u.uB0, u.uB1); u.uMix.value = x; u.uChuva.value = sstep(0, .7, rn) * .97; u.uDisc.value = (1 - sstep(0, .5, rn)) * sstep(-5, 0, e); u.uFlash.value = this.flash * (Math.random() * .5 + .5);
    // a névoa usa a cor do horizonte da própria foto, longe e perto do sol
    const cor = k => { const o = new THREE.Vector3(), w = new THREE.Vector3(); return o.fromArray(mA[k]).multiply(w.copy(u.uA0.value).lerp(u.uA1.value, .5)).lerp(w.fromArray(mB[k]).multiply(new THREE.Vector3().copy(u.uB0.value).lerp(u.uB1.value, .5)), x); }, F = cor('hor').lerp(cor('alto'), .22), Z = cor('alto');
    const cz = F.x * .3 + F.y * .55 + F.z * .15; F.lerp(new THREE.Vector3(.92, .99, 1.07).multiplyScalar(cz * lerp(1, .62, 1 - nt)), sstep(0, .7, rn)); U.uFog.value.setRGB(F.x, F.y, F.z).multiplyScalar(.92); u.uCid.value.set(.046, .034, .024).multiplyScalar(nt);
    U.uFogSun.value.copy(FS).multiplyScalar(lerp(.95, .8, nt)).lerp(U.uFog.value, sstep(0, .6, rn)); U.uFogD.value = lerp(lerp(.00015, .00024, sstep(40, 8, e)), .0006, rn); U.uMist.value = lerp(lerp(.00003, .00015, sstep(45, 6, e)), .0006, rn);
    const kd = this.sun.intensity * Math.max(L.y, 0), kh = this.sun.intensity * Math.sqrt(Math.max(0, 1 - L.y * L.y)); const Sn = S.clone().lerp(C(0xffffff), .45); U.uBounce.value.copy(Sn).multiply(C(0xa8a79f)).multiplyScalar(kd * .30).add(C(0xffdcb4).multiplyScalar(nt * .25)); /* à noite a cidade acesa devolve um pouco de luz para o que está em pé; o chão não recebe, para as poças de luz continuarem */ U.uBounceP.value.copy(Sn).multiply(C(0xe6d6bd)).multiplyScalar((kh * .105 + kd * .045) * (e > -4 ? 1 : 0));
    U.uExp.value = lerp(lerp(lerp(1.12, 1.04, sstep(30, 60, e)), 1.16, sstep(24, 6, e)), 1.45, nt) * (1 + rn * .85 * (1 - nt)) * lerp(1, this.olho, nt) * (1 + .38 * sstep(9, 1, e) * (1 - nt)); U.uTime.value += dt; U.uWet.value = lerp(U.uWet.value, rn > .3 ? 1 : 0, 1 - Math.exp(-dt * (rn > .3 ? .25 : .05)));
    if (Math.abs(e - this.lastE) > 2 || Math.abs(rn - this.lastC) > .08) { this.lastE = e; this.lastC = rn; const k = Math.max(I * Math.max(s.y, 0), .02); this.gm.color.setRGB(.056, .056, .052).multiplyScalar(k * 1.1).add(C(0).setRGB(Z.x, Z.y, Z.z).multiplyScalar(.09)); const D = u.uDisc.value; u.uDisc.value = D * .25; const rt = this.pm.fromScene(this.es, 0, .1, 20, { size: 128 }); u.uDisc.value = D; if (this.rt) this.rt.dispose(); this.rt = rt; this.scene.environment = rt.texture; this.rua = 1; }
    const ei = this.scene.environmentIntensity = lerp(lerp(lerp(.68, .62, sstep(10, 26, e)), 1.25, sstep(9, 1, e)), 1.05, nt) * (1 + .3 * rn * (1 - nt));
    if (this.rua) { this.rua = 0; const D = u.uDisc.value; u.uDisc.value = D * .25; refazRua(this.R, this.ed, s, new THREE.Color().copy(S).multiplyScalar(e > -4 ? this.sun.intensity : 0), new THREE.Color(Z.x, Z.y, Z.z), nt, ei); u.uDisc.value = D; } else brilhoRua(ei);
  }
}
