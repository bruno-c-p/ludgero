// Pombos da praça: modelo próprio (pipeline/pombo.py), duas malhas instanciadas (perto e média) e bater de asa no shader.
import { THREE, U, clamp, lerp, wrapA, rng, std } from './core.js'; import { glb, tex, umaGeo } from './veg_glb.js'; import { W, H, ground } from './world.js'; import { classe, borda } from './praca_chao.js'; import { G } from './veh.js';
const ARQ = glb(new URL('../arv/pombo.bin', import.meta.url));
// aI = fase, voo (0 chão, 1 voando), bicada ou amplitude da asa, passo; aC = cor multiplicadora e quanto puxa para o branco
const VP = `attribute vec4 aV,aI,aC; varying vec3 vPc; varying vec4 vC; varying float vVo;
mat2 gira(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
void mexe(inout vec3 p,inout vec3 n){ float pc=floor(aV.b*255./32.+.5),sd=p.x<0.?-1.:1.,g=aV.g,f=aI.x;
  if(aI.y<.5){
    if(pc==3.){ p=vec3(0.,.125,0.); return; }
    if(pc==4.){ mat2 m=gira(sd*sin(f)*.5*aI.w); p.yz=m*(p.yz-vec2(.088,-.006))+vec2(.088,-.006); n.yz=m*n.yz; p.y+=max(0.,-sd*cos(f))*.012*aI.w*step(p.y,.06); return; }
    float w=pc==1.||pc==6.||pc==0.?g:0.; if(pc==6.) w=1.; w=smoothstep(.0,1.,w); p.z+=w*sin(f*2.)*.011*aI.w; p.y-=w*w*.004*aI.w*cos(f*2.);
    mat2 a=gira(aI.z*1.25*w),b=gira(aI.z*.58); p.yz=a*(p.yz-vec2(.160,.046))+vec2(.160,.046); p.yz=b*(p.yz-vec2(.090,-.006))+vec2(.090,-.006); n.yz=b*(a*n.yz);
  } else {
    if(pc==2.){ p=vec3(0.,.125,0.); return; }
    if(pc==4.){ mat2 m=gira(1.35); p.yz=m*(p.yz-vec2(.095,-.006))*.8+vec2(.100,-.006); n.yz=m*n.yz; return; }
    if(pc==5.){ p.x*=1.+2.1*g; return; }
    if(pc==1.||pc==6.){ float w=pc==6.?1.:smoothstep(0.,1.,g); p.y-=w*.012; p.z+=w*.012; return; }
    if(pc==3.){ float A=aI.z,a1=A*sin(f)+.16,a2=A*.85*sin(f-1.05)-.10*A,r=abs(p.x)-.026,k=max(0.,r-.125),q=min(r,.125); vec2 d1=vec2(cos(a1),sin(a1)),d2=vec2(cos(a1+a2),sin(a1+a2)); float alt=p.y-.150; vec2 e=mix(d1,d2,smoothstep(.09,.17,r)); p.x=sd*(.026+d1.x*q+d2.x*k-e.y*alt); p.y=.142+d1.y*q+d2.y*k+e.x*alt; p.z-=k*.35*max(0.,-cos(f))*A; n=vec3(sd*(e.x*abs(n.x)*sign(n.x*sd)-e.y*n.y),e.y*n.x*sd+e.x*n.y,n.z); }
  } }`;
export class Pombos {
  constructor(cena, q, medo) {
    this.q = q; this.L = []; this.pronto = 0; const n = [14, 26, 40][q], R = this.R = rng(77); this.medo = medo; this.per = [4, 7, 11][q];
    // bandos: centro, quantos e raio
    const B = this.B = [[33.5, -26.5, .42, 3.4], [-4.5, -72.5, .26, 2.6], [16, -39.6, .18, 2.2], [57, -34, .14, 2.4]]; for (const b of B) for (let i = 0, m = Math.round(n * b[2]); i < m; i++) { const p = this.lugar(b); if (p) this.L.push(this.novo(...p, b)); }
    ARQ.then(A => this.monta(cena, A)).catch(e => console.error('pombos', e));
  }
  lugar(b) { for (let k = 0; k < 30; k++) { const a = this.R() * 6.283, r = Math.sqrt(this.R()) * b[3] * (1 + k * .05), x = b[0] + Math.cos(a) * r, z = b[1] + Math.sin(a) * r, c = classe(x, z); if ((c === 1 || c === 2) && borda(x, z) > .3 && !this.L.some(p => Math.hypot(p.x - x, p.z - z) < .3)) return [x, z]; } }
  novo(x, z, b) { const R = this.R, u = R(), cor = u < .5 ? [1, 1, 1, 0] : u < .68 ? [.55, .55, .6, 0] : u < .82 ? [.40, .40, .44, 0] : u < .92 ? [1.05, .74, .60, .05] : [1, 1, 1, .72]; return { x, z, y: ground(x, z, H(x, z) + .6), yaw: R() * 6.283, b, cor, e: .94 + R() * .12, st: 'chao', ac: 'bica', t: R() * 3, f: R() * 9, bi: 0, an: 0, pa: 0, ro: 0, vx: 0, vy: 0, vz: 0, sg: R() < .5 ? -1 : 1, rr: R() }; }
  monta(cena, A) {
    const u = { tN: { value: tex(A.img.pombo_nor) }, tO: { value: tex(A.img.pombo_orm) } }, map = tex(A.img.pombo_cor, 1), mat = std({ map, roughness: .7, side: THREE.DoubleSide }, { key: 'pombo', u, vp: VP + ' vec3 pp_;', vn: 'pp_=position; mexe(pp_,objectNormal); vPc=vec3(floor(aV.b*255./32.+.5),aV.g,aV.r); vC=aC; vVo=aI.y;', vb: 'transformed=pp_;',
      fp: 'varying vec3 vPc; varying vec4 vC; varying float vVo; uniform sampler2D tN,tO; vec3 orm;', fc: `orm=texture2D(tO,vMapUv).rgb; int pc=int(vPc.x+.5); if(pc!=4&&pc!=6||vMapUv.y<.42){ diffuseColor.rgb=mix(diffuseColor.rgb*vC.rgb,vec3(.74,.73,.70)*(.65+.5*dot(diffuseColor.rgb,vec3(.6))),vC.a); if(!gl_FrontFacing&&pc==3) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.51,.53),.55); }
        float ir=pc==1?smoothstep(.30,.62,vPc.y)*(1.-smoothstep(.86,.97,vPc.y))*(1.-vC.a*.7):0.; if(ir>0.){ float vz=dot(normalize(vNormal),normalize(vViewPosition)); vec3 fu=mix(vec3(.035,.105,.07),vec3(.12,.05,.115),smoothstep(.35,.85,vz+.25*sin(vPc.y*16.))); diffuseColor.rgb=mix(diffuseColor.rgb,fu*(.7+.6*orm.r),ir*.72); }
        diffuseColor.rgb*=mix(.55,1.,vPc.z)*mix(.8,1.,orm.r);`, fr: 'roughnessFactor=mix(orm.g,.42,pc==1?.6:0.)*(1.-.3*uWet);', fn: 'normal=nmap(normalize(vNormal)*(gl_FrontFacing?1.:-1.),vec2(vMapUv.x,-vMapUv.y),(texture2D(tN,vMapUv).xy*2.-1.)*vec2(1.,-1.)*.9);' });
    const som = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); som.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP).replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 nn_=vec3(0.,1.,0.); mexe(transformed,nn_);'); }; som.customProgramCacheKey = () => 'pombosom';
    this.m = ['perto', 'medio'].map((k, i) => { const g = umaGeo(A, ['pombo_' + k]), n = this.L.length, o = new THREE.InstancedMesh(g, mat, n); g.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = this.q > 0 || !i; o.customDepthMaterial = som; o.movel = true; o.count = 0; o.onBeforeShadow = (r, ob, cam, s) => { o.n = o.count; if (s.right - s.left > 130) o.count = 0; }; o.onAfterShadow = () => { o.count = o.n; }; cena.add(o); return o; }); this.pronto = 1; // sombra só no mapa de perto
  }
  assusta(p, ax, az) { if (p.st === 'voa') return; const d = Math.hypot(p.x - ax, p.z - az) || 1, a = Math.atan2(p.x - ax, p.z - az) + (this.R() - .5) * 1.1, v = 3 + this.R() * 1.6; p.st = 'espera'; p.t = Math.min(.35, d * .03) * this.R(); p.vx = Math.sin(a) * v; p.vz = Math.cos(a) * v; p.vy = 3.4 + this.R() * 1.2; p.ny = a; }
  // perigo: jogador correndo, carro andando ou alguém em cima
  olha() {
    const P = G.P, c = P.car, L = []; if (c) { if (c.speed > 1.5) L.push([c.x, c.z, 5 + c.speed * .55]); } else { const v = Math.hypot(P.vx, P.vz); L.push([P.x, P.z, v > 4.2 ? 6.5 : v > 2 ? 1.9 : .8]); } for (const v of G.cars) if (v !== c && v.speed > 3) L.push([v.x, v.z, 5]); for (const p of G.peds) if (p.D < 120) L.push([p.x, p.z, p.flee > 0 ? 5 : .55]);
    for (const p of this.L) if (p.st === 'chao' || p.st === 'pousa' && p.y < p.ay + 1.5) for (const [x, z, r] of L) { const d = Math.hypot(p.x - x, p.z - z); if (d < r) { this.assusta(p, x, z); if (r > 4) for (const o of this.L) if (o !== p && o.st === 'chao' && Math.hypot(o.x - p.x, o.z - p.z) < 2.6) this.assusta(o, x, z); break; } if (d < r + 1.3 && p.ac !== 'anda') { p.ac = 'anda'; p.t = .6 + this.R(); p.ty = Math.atan2(p.x - x, p.z - z) + (this.R() - .5); p.pressa = 1; } }
    this.per_ = L;
  }
  update(dt, cam) {
    const R = this.R, noite = U.uNight.value > .75; if ((this.to = (this.to || 0) - dt) < 0) { this.to = .12; this.olha(); }
    for (const p of this.L) { p.t -= dt;
      if (p.st === 'espera') { if (p.t < 0) { p.st = 'voa'; p.tv = 7 + R() * 7; p.am = 1; p.pos = null; } }
      else if (p.st === 'chao') { let bi = 0, an = 0;
        if (p.ac === 'bica') { const k = (p.t * 1.7 + p.rr) % 1; bi = k < .45 ? 1 : k < .6 ? .75 : .05; if (p.t < 0) { p.ac = R() < .72 ? 'anda' : 'olha'; p.t = .8 + R() * 2.2; p.ty = Math.hypot(p.x - p.b[0], p.z - p.b[1]) > p.b[3] ? Math.atan2(p.b[0] - p.x, p.b[1] - p.z) + (R() - .5) : p.yaw + (R() - .5) * 2.4; p.pressa = 0; } }
        else if (p.ac === 'anda') { an = 1; p.yaw += wrapA(p.ty - p.yaw) * (1 - Math.exp(-dt * 5)); const v = p.pressa ? .75 : .24, x = p.x + Math.sin(p.yaw) * v * dt, z = p.z + Math.cos(p.yaw) * v * dt, c = classe(x, z); if ((c === 1 || c === 2) && borda(x, z) > .12) { p.x = x; p.z = z; p.y = ground(x, z, p.y + .4); } else p.ty = Math.atan2(p.b[0] - p.x, p.b[1] - p.z) + (R() - .5); p.f += dt * v * 34; if (p.t < 0) { p.ac = R() < .8 ? 'bica' : 'olha'; p.t = 1.2 + R() * 3; } }
        else if (p.t < 0) { p.ac = 'bica'; p.t = 1 + R() * 3; }
        p.bi += (bi - p.bi) * (1 - Math.exp(-dt * 13)); p.an += (an - p.an) * (1 - Math.exp(-dt * 9)); p.pa = p.ro = 0; }
      else { // voando: sobe, dá voltas sobre a esplanada e pousa num ponto livre
        let dx, dy, dz; if (p.st === 'voa') { const cx = 37, cz = -33, X = p.x - cx, Z = p.z - cz, r = Math.hypot(X, Z) || 1, ra = 11 + p.rr * 5, k = clamp((ra - r) * .22, -1, 1); dx = (X / r * k - Z / r * p.sg) * 8.2; dz = (Z / r * k + X / r * p.sg) * 8.2; dy = (H(p.x, p.z) + 7.5 + p.rr * 3.5 + Math.sin(G.time * .8 + p.rr * 9) - p.y) * 1.4; p.tv -= dt; if (p.tv < 0) { const livres = this.B.filter(b => !this.per_?.some(q => q[2] > 1.5 && Math.hypot(q[0] - b[0], q[1] - b[1]) < q[2] + 5)); const b = livres.includes(p.b) ? p.b : livres[R() * livres.length | 0]; const l = b && this.lugar(b); if (l) { p.b = b; p.ax = l[0]; p.az = l[1]; p.ay = ground(l[0], l[1], H(...l) + .6); p.st = 'pousa'; } else p.tv = 2; } }
        else { const X = p.ax - p.x, Z = p.az - p.z, d = Math.hypot(X, Z), v = clamp(d * .9, .5, 8); dx = X / (d || 1) * v; dz = Z / (d || 1) * v; dy = clamp((p.ay + .02 + Math.min(d * .42, 8) - p.y) * 2.4, -4, 3); if (d < .12 && p.y < p.ay + .1) { p.st = 'chao'; p.ac = 'olha'; p.t = .6 + R(); p.y = p.ay; p.bi = p.an = 0; p.vx = p.vy = p.vz = 0; continue; } }
        const kv = 1 - Math.exp(-dt * (p.st === 'pousa' ? 3.6 : 1.7)); p.vx += (dx - p.vx) * kv; p.vz += (dz - p.vz) * kv; p.vy += (clamp(dy, -4, 4.4) - p.vy) * kv; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const v = Math.hypot(p.vx, p.vz), ty = v > .3 ? Math.atan2(p.vx, p.vz) : p.yaw, gi = wrapA(ty - p.yaw); p.yaw += gi * (1 - Math.exp(-dt * 7)); p.ro += (clamp(gi * 1.6, -.7, .7) - p.ro) * (1 - Math.exp(-dt * 5)); const freia = p.st === 'pousa' ? clamp(1 - Math.hypot(p.ax - p.x, p.az - p.z) / 5) : 0; p.pa += (clamp(p.vy * .11, -.35, .55) + freia * .75 - p.pa) * (1 - Math.exp(-dt * 6));
        const plana = p.st === 'voa' && p.vy < .5 && Math.sin(G.time * .9 + p.rr * 20) > .45 || p.st === 'pousa' && !freia; p.am += ((plana ? .10 : p.vy > 1.5 || freia > .2 ? 1.05 : .72) - p.am) * (1 - Math.exp(-dt * 6)); p.f += dt * (plana ? 14 : 46 + p.rr * 8); } }
    if (this.pronto) this.poe(cam, noite);
  }
  poe(cam, noite) {
    const [A, B] = this.m, ns = [0, 0]; if (this.so === noite && noite) return; this.so = noite; const c = cam.position, e = this.q ? 110 : 70;
    if (!noite) for (const p of this.L) { const d = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) * Math.tan(cam.fov * .00873) / .6; if (d > e) continue; const i = d < this.per ? 0 : 1, m = this.m[i], k = ns[i]++, voo = p.st === 'voa' || p.st === 'pousa' ? 1 : 0; E.set(-p.pa, p.yaw, -p.ro); Q.setFromEuler(E); S.setScalar(p.e); V.set(p.x, p.y, p.z); M.compose(V, Q, S); m.setMatrixAt(k, M); m.geometry.attributes.aI.setXYZW(k, p.f, voo, voo ? p.am : p.bi, p.an); m.geometry.attributes.aC.setXYZW(k, ...p.cor); }
    this.m.forEach((m, i) => { m.count = ns[i]; m.visible = ns[i] > 0; if (ns[i]) { m.instanceMatrix.needsUpdate = m.geometry.attributes.aI.needsUpdate = m.geometry.attributes.aC.needsUpdate = true; } });
  }
}
const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), M = new THREE.Matrix4();
