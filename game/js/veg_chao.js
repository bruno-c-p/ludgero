// Chão vivo: capim lâmina a lâmina perto do jogador, touceiras com trevo e florzinha até 30 m, folhas caídas no meio-fio e debaixo das árvores.
import { THREE, U, hash2, rng, clamp } from './core.js';
import { W, H, surf, ground } from './world.js';
import { folha, H21 } from './veg_luz.js';
import { tuv, TL } from './veg_atlas.js';
const SOLO = `attribute vec2 iG; uniform highp sampler2D uHt; uniform sampler2D uSm,uMt,tNz,uUrb; uniform vec3 uO; varying vec4 vG; varying vec2 vQ; ${H21}
float solo(vec2 w){ vec2 gp=(w-uO.xy)/4.; ivec2 gi=ivec2(floor(gp)); vec2 f=fract(gp); float a=texelFetch(uHt,gi,0).r,b=texelFetch(uHt,gi+ivec2(1,0),0).r,c=texelFetch(uHt,gi+ivec2(0,1),0).r,d=texelFetch(uHt,gi+ivec2(1,1),0).r; return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y); }`;
// coloca o tufo: w posição, s tamanho (0 some), alto 0 cidade aparada, 1 mato
const LUGAR = (N, sp, r0, r1) => `float N=${N}.,sp=${sp}; vec2 c0=floor(cameraPosition.xz/sp); vec2 id=c0+mod(iG-c0,vec2(N))-N*.5; vec2 rr=vec2(h21v(id),h21v(id+71.7)); vec2 w=(id+rr)*sp; vec2 q=(w-uO.xy)/uO.z; float sm=textureLod(uSm,q,0.).r; vec4 mk=textureLod(uMt,q,0.); vec4 nz=textureLod(tNz,w*.019,0.); float urb=max(textureLod(uUrb,q,0.).r,step(.9,sm)); float cd=distance(w,cameraPosition.xz);
  float s=step(.6,sm)*(1.-smoothstep(${r0},${r1},cd))*(1.-smoothstep(.35,.8,mk.g+(nz.r-.5)*.9)*.92); float alto=1.-smoothstep(.3,.7,urb+(nz.g-.5)*.3); s*=mix(1.,.55,smoothstep(.3,.7,mk.r)); vec2 cv=normalize(vec2(viewMatrix[0].z,viewMatrix[2].z)); if(dot(w-cameraPosition.xz,-cv)<-1.5&&abs(viewMatrix[1].z)<.75) s=0.;`;
const COR = `vec2 mq=(vWP.xz-uO.xy)/uO.z; vec3 mac=texture2D(uGt,mq).rgb; vec3 tom=clamp(mix(vec3(.21,.29,.085),mac*1.35,.6)/vec3(.21,.29,.085),.45,1.9);`;
export function capim(scene, q, at) {
  if (!q) return [];
  const ug = new Uint8Array(128 * 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) ug[j * 128 + i] = W.urb(W.X0 + i * 64 + 32, W.Z0 + j * 64 + 32) ? 255 : 0; const ut = new THREE.DataTexture(ug, 128, 128, THREE.RedFormat); ut.magFilter = ut.minFilter = THREE.LinearFilter; ut.needsUpdate = true;
  const grade = (g, n) => { const d = new Float32Array(n * n * 2); for (let i = 0; i < n * n; i++) { d[i * 2] = i % n; d[i * 2 + 1] = Math.floor(i / n); } g.setAttribute('iG', new THREE.InstancedBufferAttribute(d, 2)); g.instanceCount = n * n; }, u = { ...W.tu, tNz: U.uNoise, uUrb: { value: ut } }, out = [];
  { // lâminas
    const n = [0, 96, 150][q], sp = [0, .16, .13][q], R = n * sp / 2, g = new THREE.InstancedBufferGeometry(), p = [], ix = [], r = rng(3); for (let b = 0; b < 6; b++) { const a = b * 1.05 + r(), o = .02 + r() * .06, c = Math.cos(a), s = Math.sin(a), i = p.length / 3, w = .0042 + r() * .003, l = .6 + r() * .4, k = .1 + r() * .35; p.push(c * o - s * w, 0, s * o + c * w, c * o + s * w, 0, s * o - c * w, c * (o + k * .18) - s * w * .8, l * .55, s * (o + k * .18) + c * w * .8, c * (o + k * .18) + s * w * .8, l * .55, s * (o + k * .18) - c * w * .8, c * (o + k * .6), l, s * (o + k * .6)); ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); grade(g, n);
    const m = folha({ roughness: .55, side: THREE.DoubleSide, envMapIntensity: .8 }, { key: 'capimL', u, vp: SOLO, vw: LUGAR(n, sp, (R * .62).toFixed(2), (R * .97).toFixed(2)) + `
      float h=mix(.055+.05*rr.x+.04*nz.r,.16+.30*nz.b*rr.x+.1*rr.y,alto)*s; float a=rr.y*6.283; vec3 p=position; float t=p.y; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; p.xz*=mix(1.,1.7,alto)*step(.01,s); p.y*=h; float raj=.5+.5*sin(uTime*1.5+w.x*.35+w.y*.22); vec2 vt=vec2(.8,.45)*(.25+raj*.75+.25*sin(uTime*6.+rr.x*40.))*uWind; p.xz+=vt*t*t*h*.45; p.y-=t*t*h*.12*raj; vWP=vec3(w.x,solo(w)-.006,w.y)+p; vG=vec4(t,rr.x,alto,mk.r); vQ=w;`,
      fp: 'varying vec4 vG; varying vec2 vQ; uniform sampler2D uGt; uniform vec3 uO;', fc: COR + `vec3 cb=mix(vec3(.085,.14,.028),vec3(.17,.2,.055),smoothstep(.55,.95,fract(vG.y*7.3))); cb=mix(cb,vec3(.30,.25,.11),step(.93,fract(vG.y*13.7))); diffuseColor.rgb=cb*tom*mix(.55,1.45,vG.x);`,
      fn: 'vec3 gw=normalize(cross(dFdx(vWP),dFdy(vWP))); if(dot(gw,cameraPosition-vWP)<0.) gw=-gw; normal=normalize((viewMatrix*vec4(normalize(vec3(0.,1.,0.)+gw*.25),0.)).xyz); gLf=normalize((viewMatrix*vec4(normalize(gw+vec3(0.,.9,0.)),0.)).xyz); gCA=mix(.45,1.,vG.x); gTr=.8; gEsp=.5;' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; scene.add(o); out.push(o);
  }
  { // touceiras em cartão
    const n = [0, 132, 190][q], sp = [0, .44, .42][q], R = n * sp / 2, g = new THREE.InstancedBufferGeometry(), p = [], uv = [], ix = []; for (let k = 0; k < 2; k++) { const a = k * 1.57 + .3, c = Math.cos(a), s = Math.sin(a), i = k * 4; p.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); grade(g, n); const T = t => `vec4(${tuv(t, 0, 0).concat(tuv(t, 1, 1)).map(v => v.toFixed(5))})`;
    const m = folha({ map: at.cor, alphaToCoverage: true, roughness: .7, side: THREE.DoubleSide, envMapIntensity: .8 }, { key: 'capimT', u, vp: SOLO, vw: LUGAR(n, sp, (R * .7).toFixed(2), (R * .98).toFixed(2)) + `
      float e=h21v(id+9.1), man=nz.b*.6+textureLod(tNz,w*.07,0.).r*.5; int k=e<.16&&man>.50?1:e>.955-.03*alto?2:0; s*=smoothstep(.36,.52,nz.r+rr.y*.35+alto*.3); if(mk.r>.5&&k>0) s=0.; s*=step(mk.r*.55,fract(rr.x*7.7+rr.y*3.1)); s*=mix(1.-smoothstep(8.,14.,cd),1.,alto);
      vec4 T=k==1?${T('trevo')}:k==2?${T('florz')}:${T('capim')}; float cur=k==0?mix(.4,1.,alto):1.; vec2 tam=k==1?vec2(.11,.09):k==2?vec2(.12,.13+.07*alto):mix(vec2(.2,.085+.05*rr.x),vec2(.34,.3+.42*rr.x*nz.b*1.6),alto);
      vMapUv=mix(T.xy,T.zw,vec2(uv.x,uv.y*cur)); float a=rr.x*6.283; vec3 p=position; float t=p.y; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz*tam.x; p.y*=tam.y; p*=s; float raj=.5+.5*sin(uTime*1.5+w.x*.35+w.y*.22); p.xz+=vec2(.8,.45)*(raj+.2*sin(uTime*5.+rr.y*30.))*uWind*t*t*tam.y*s*.4; vWP=vec3(w.x,solo(w)-.012,w.y)+p; vG=vec4(t,float(k),alto,mk.r); vQ=w;`,
      fp: 'varying vec4 vG; varying vec2 vQ; uniform sampler2D uGt; uniform vec3 uO;', fc: COR + 'diffuseColor.a=nitida(diffuseColor.a); if(diffuseColor.a<.03) discard; vec3 cg=mix(vec3(.21,.29,.085),mac*1.35,.6)*vec3(.95,1.02,.52); if(vG.y<.5) diffuseColor.rgb=mix(diffuseColor.rgb*tom*vec3(1.75,2.2,1.6),cg,max(.62-.44*vG.z,.18+.62*smoothstep(8.,26.,distance(vWP.xz,cameraPosition.xz)))); else diffuseColor.rgb*=1.6; diffuseColor.rgb*=mix(.75,1.08,vG.x);',
      fn: 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); gLf=normalize(normal+faceDirection*normalize(cross(dFdx(vWP),dFdy(vWP)))*.0+(viewMatrix*vec4(.3*sin(vQ.x*9.),.0,.3*cos(vQ.y*9.),0.)).xyz); gCA=mix(.5,1.,vG.x); gTr=.8; gEsp=.25;' });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; scene.add(o); out.push(o);
  }
  return out;
}
// ---- folhas caídas ----
const LADO = 32;
export class Folhas {
  constructor(scene, q, at, arvores) {
    this.arv = arvores; this.max = [1500, 6000, 12000][q]; this.R = [22, 42, 60][q]; this.dens = [.5, 1, 1.3][q]; this.cel = new Map(); this.guias = new Map();
    const g = new THREE.InstancedBufferGeometry(), p = [], n = [], uv = [], ix = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = i - 1, z = (j - 1) * .62; p.push(x, Math.abs(z) * .42 + (x > 0 ? x * .22 : 0) + .02, z); n.push(0, 1, -z * .5); uv.push(i / 2, j / 2); if (i < 2 && j < 2) { const a = j * 3 + i; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); this.a = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 4), 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', this.a); g.setAttribute('iB', this.b); g.instanceCount = 0;
    const [x, y, w] = TL.solta, f = v => v.toFixed(5); // cada quarto do ladrilho tem uma folha deitada
    const m = folha({ map: at.cor, alphaToCoverage: true, roughness: .8, side: THREE.DoubleSide }, { key: 'caidas', vp: 'attribute vec4 iA,iB; varying vec4 vF;',
      vw: `vec3 p=position*iB.x*(1.-smoothstep(${(this.R * .75).toFixed(1)},${this.R}.,distance(iA.xz,cameraPosition.xz))); float t1=(iB.w-.5)*.9; p.y=max(p.y+p.x*t1*.6+abs(p.x*t1)*.4,.002); float c=cos(iA.w),s=sin(iA.w); p.xz=mat2(c,-s,s,c)*p.xz; vWP=iA.xyz+p; vec3 pc=cameraPosition-vWP; float dc=length(pc); vWP+=pc/dc*min(.16,dc*.045); vec2 qd=vec2(mod(iB.y,2.),floor(iB.y*.5)); vMapUv=vec2(${f(x / 4)},${f(y / 4)})+(qd+vec2(.1+uv.x*.82,.12+uv.y*.76))*${f(w / 8)}; vF=vec4(iB.z,iB.w,0.,0.); vec2 nr=mat2(c,-s,s,c)*normal.xz; vNormal=normalize((viewMatrix*vec4(nr.x,normal.y,nr.y,0.)).xyz);`,
      fp: 'varying vec4 vF;', fc: 'diffuseColor.a=nitida(diffuseColor.a); if(diffuseColor.a<.03) discard; diffuseColor.rgb*=.7+.6*vF.y; if(vF.x>.5) diffuseColor.rgb=(vF.x>1.5?vec3(.75,.16,.34):vec3(.85,.56,.03))*(.7+.4*vF.y);', fn: 'gLf=normal; gTr=.35; gEsp=.4;' });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.receiveShadow = true; scene.add(this.m); this.u = [1e9, 0];
  }
  guia(i, j) { // meio-fio decodificado por quadra de 256 m e guardado em células de 32 m
    const k = i + ',' + j; if (this.guias.has(k)) return; this.guias.set(k, 1); for (const [a, b, o, n] of W.d.mesh.curb) if (a === i && b === j) { const q = new Uint16Array(W.rd.buffer, o, n * 4); for (let s = 0; s < n; s++) { const x0 = W.X0 + i * 256 + (q[s * 4] - 200) / 200, z0 = W.Z0 + j * 256 + (q[s * 4 + 1] - 200) / 200, x1 = W.X0 + i * 256 + (q[s * 4 + 2] - 200) / 200, z1 = W.Z0 + j * 256 + (q[s * 4 + 3] - 200) / 200, c = 'g' + Math.floor((x0 + x1) / 2 / LADO) + ',' + Math.floor((z0 + z1) / 2 / LADO); (this.guias.get(c) || this.guias.set(c, []).get(c)).push([x0, z0, x1, z1]); } }
  }
  celula(i, j) {
    const k = i + ',' + j; let c = this.cel.get(k); if (c) return c; c = []; const r = rng(i * 7919 + j * 104729), x0 = i * LADO, z0 = j * LADO, D = this.dens; const poe = (x, z, cor, e = 1) => { const s = surf(x, z); if (s === 5 || s === 6) return; c.push([x, ground(x, z) + (s ? .006 : .02), z, r() * 6.283, (.022 + r() * .022) * e, r() * 4 | 0, cor, r()]); };
    const T = this.arv(x0 + LADO / 2, z0 + LADO / 2, LADO / 2 + 6);
    for (const [x, z, t, s, R] of T) { if (x < x0 || z < z0 || x >= x0 + LADO || z >= z0 + LADO) continue; const cor = t === 'ipe' ? 1 : t === 'extremosa' ? 2 : 0; for (let q = 0, n = (cor ? 95 : t === 'palm' || t === 'jeriva' ? 5 : t[0] === 'm' ? 150 : 48) * s * s * D; q < n; q++) { const a = r() * 6.283, d = R * Math.sqrt(r()) * (.55 + r() * .75); poe(x + Math.cos(a) * d, z + Math.sin(a) * d, cor && r() < .85 ? cor : 0, cor ? .95 : 1.1); } }
    this.guia(Math.floor((x0 + 16 - W.X0) / 256), Math.floor((z0 + 16 - W.Z0) / 256)); const G = this.guias.get('g' + k); if (G) for (const [a, b, x1, z1] of G) { const L = Math.hypot(x1 - a, z1 - b); if (L < .05) continue; const mx = (a + x1) / 2, mz = (b + z1) / 2; let perto = 0; for (const t of T) { const d = Math.hypot(t[0] - mx, t[1] - mz); if (d < 9) perto += (1 - d / 9) * 2; } const nx = (z1 - b) / L, nz = -(x1 - a) / L, sg = [1, 2].includes(surf(mx + nx * .7, mz + nz * .7)) ? 1 : -1, ilha = hash2(Math.floor(mx / 5), Math.floor(mz / 5)); const n = L * (.7 + (ilha > .66 ? 5 : 0) + perto * 3) * D; for (let q = 0; q < Math.floor(n + r()); q++) { const f = r(), o = .04 - Math.log(1 - r() * .98) * .1; poe(a + (x1 - a) * f + nx * sg * o, b + (z1 - b) * f + nz * sg * o, 0); } }
    this.cel.set(k, c); return c;
  }
  update(x, z) {
    if (Math.hypot(x - this.u[0], z - this.u[1]) < 6) return; this.u = [x, z]; if (this.cel.size > 400) this.cel.clear(); const R = this.R + 6, A = this.a.array, B = this.b.array; let n = 0; const ci = Math.floor(x / LADO), cj = Math.floor(z / LADO), rc = Math.ceil(R / LADO), L = []; for (let i = -rc; i <= rc; i++) for (let j = -rc; j <= rc; j++) L.push([ci + i, cj + j, Math.hypot((ci + i + .5) * LADO - x, (cj + j + .5) * LADO - z)]); L.sort((a, b) => a[2] - b[2]);
    for (const [i, j, d] of L) if (d < R + 23) for (const f of this.celula(i, j)) if (n < this.max && Math.abs(f[0] - x) < R && Math.abs(f[2] - z) < R) { A[n * 4] = f[0]; A[n * 4 + 1] = f[1]; A[n * 4 + 2] = f[2]; A[n * 4 + 3] = f[3]; B[n * 4] = f[4]; B[n * 4 + 1] = f[5]; B[n * 4 + 2] = f[6]; B[n * 4 + 3] = f[7]; n++; }
    this.m.geometry.instanceCount = n; for (const a of [this.a, this.b]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
}
