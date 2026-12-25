// Vegetação: modelos 3D em três distâncias, impostores de oito lados longe, capim e folhas caídas (veg_chao.js).
import { comprimeAlvo } from './astc.js'; import { THREE, U, Geo, hash2 } from './core.js';
import { W, H, surf, mask, addSolid, along, ground, near } from './world.js';
import { tapada } from './tapado.js'; import { porGrupos } from './lote.js';
import { atlas } from './veg_atlas.js';
import { modelos, TYPES, CRESCE } from './veg_modelos.js';
import { folha2, previa } from './veg_luz.js'; import { toque } from './efeitos.js';
import { capim, Folhas } from './veg_chao.js';
import { arvoreGLB, materiaisGLB } from './veg_glb.js';
export { TYPES };
const I = Object.fromEntries(TYPES.map((t, i) => [t, i])), LADOS = 8;
export class Veg {
  alcance(q) { this.q = q; this.near = [48, 92, 150][q]; this.r0 = [9, 24, 38][q]; this.far = [620, 1300, 1800][q]; this.rs = [0, 210, 300][q]; }
  // troca de qualidade com o jogo aberto: distâncias, quantas árvores ao longe e o capim. O que foi reservado no carregamento (texturas, vagas de cada tipo) segue até abrir o jogo de novo
  qualidade(q) {
    if (q === this.q) return; this.alcance(q); this.bmax = Math.min(this.bi.array.length / 4, [9000, 40000, 90000][q]); this.uR.value.set(this.r0, this.near); this.uRI.value.set(this.near, this.far); this.ord = null; this.cells.clear(); this.last.x = 1e9;
    if (q && !this.gr.length) this.gr = capim(this.scene, q, this.at); for (const o of this.gr) o.visible = q > 0;
  }
  constructor(scene, R, q) {
    const pk = W.d.peak; W.clear = (x, z) => { const dx = x - pk[0], dz = z - pk[1], d = Math.hypot(dx, dz); return d < 34 || Math.hypot(x - 10, z + 30) < 62 || d < 130 && (dx * -pk[0] + dz * -pk[1]) / (d * Math.hypot(...pk)) > .72; };
    this.scene = scene; this.q0 = q; this.alcance(q);
    const at = this.at = atlas(q); this.tr = modelos(arvoreGLB); this.mats(at);
    this.tr.forEach((t, i) => { const A = arvoreGLB(t.nome); if (A) this.tr[i] = { ...t, ...A, glb: materiaisGLB(A, this.uR) }; });
    const cap = [500, 1100, 2200][q], novo = (g, m, n, sombra) => { const o = new THREE.InstancedMesh(g, m, n); o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = sombra; o.receiveShadow = !sombra; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(o); const p = !sombra && previa(o); if (p) scene.add(p); return o; };
    // por tipo: [perto, médio, sombra da 1ª cascata, da 2ª]; na 3ª todas as árvores saem numa chamada só, como copa e tronco simples
    this.im = this.tr.map(t => [novo(t.l[0], t.glb?.perto || this.lm, 320), novo(t.l[1], t.glb?.perto || this.lm, cap), novo(t.l[2], t.glb?.sombra || this.sm, cap, true), t.arv ? novo(t.l[3], t.glb?.sombra || this.sm, cap, true) : null]);
    { const G = new Geo(); G.par = [4, 0, 1, 0]; for (const [x, y, z, r, h] of [[0, .66, 0, .36, .3], [.2, .58, .12, .24, .2], [-.18, .6, -.14, .25, .22]]) G.sph(x, y, z, r, h, r, 7, 5); G.cyl([0, -.02, 0], [0, .5, 0], .035, .025, 4, false); this.im.push([null, null, null, null, q ? novo(G.build(), new THREE.MeshBasicMaterial(), cap * 2, true) : null]); }
    this.im.forEach(im => im.slice(2).forEach((o, k) => { if (!o) return; o.n = 0; o.onBeforeRender = () => { o.count = 0; }; o.onBeforeShadow = (_, __, ___, sc) => { const s = this.sol ||= scene.children.find(c => c.isSunLight); o.count = !s || s.shadow._cameras[k] === sc ? o.n : 0; }; }));
    this.bake(R, at.cor); this.impostors(); this.cells = new Map(); this.last = new THREE.Vector3(1e9, 0, 0); this.cand = []; this.M = new THREE.Matrix4(); this.fr = new THREE.Frustum(); this.PM = new THREE.Matrix4();
    this.gr = capim(scene, q, at); this.folhas = new Folhas(scene, q, at, (x, z, r) => this.copas(x, z, r));
    const ant = scene.onBeforeRender; scene.onBeforeRender = (...a) => { ant && ant.apply(scene, a); if (a[2].isPerspectiveCamera) this.monta(a[2]); };
  }
  mats(at) {
    const vb = `vec3 ip=instanceMatrix[3].xyz; float ds=distance(ip.xz,cameraPosition.xz); vIp=vec3(ip.xz,ds); vP=aP; if(aP.x>.5) vP.w=position.y*length(instanceMatrix[1].xyz); float mo=smoothstep(uR.x*.62,uR.x*.96,ds);
      if(aP.x<.5&&aP.z<1.5) transformed=aC+(transformed-aC)*(aP.z>.5?mix(1.,${CRESCE.toFixed(2)},mo):1.-mo);
      if(abs(fract(aP.x)-.25)<.05){ // cerca viva: cada ramo muda com o lugar, e a face toda ondula com ele
        vec3 w=(instanceMatrix*vec4(aC,1.)).xyz; float hs=fract(ip.x*.737+ip.y*3.77+ip.z*.591+aP.w*17.);
        if(aP.x<.5){ transformed=aC+(transformed-aC)*mix(.74,1.32,hs); vP.w=hs;
        float on=.08+.08*sin(w.x*2.3+sin(w.z*1.9)+w.y*1.3)*sin(w.z*2.1+sin(w.x*1.7+w.y*2.4))+.04*sin(w.x*5.3+w.y*4.1)*sin(w.z*5.9-w.y*3.7)+smoothstep(.90,1.,hs)*.10; transformed+=normal*on/length(instanceMatrix[1].xyz); } }
      { float fa=ip.x*.13+ip.z*.17, y=max(position.y,0.), v=uWind*(.55+.45*sin(uTime*.37+ip.x*.021+ip.z*.017)); // rajada
        float tr=y*y*.0011*v; transformed.x+=tr*(.6+sin(uTime*1.1+fa)); transformed.z+=tr*.6*sin(uTime*.83+fa*1.7);
        float b=aP.y*v; transformed+=vec3(sin(uTime*1.9+fa+aP.w*23.),sin(uTime*2.3+aP.w*31.)*.6,cos(uTime*1.7+aP.w*17.))*b*.035+vec3(sin(uTime*6.3+aP.w*61.+uv.x*7.),cos(uTime*7.1+aP.w*47.),sin(uTime*5.7+uv.y*9.))*b*.008; }`;
    this.uR = { value: new THREE.Vector2(this.r0, this.near) };
    this.lm = folha2({ map: at.cor, alphaToCoverage: true, side: THREE.DoubleSide, vertexColors: true, roughness: .58, envMapIntensity: .9 }, {
      key: 'folha', u: { uR: this.uR, tNF: { value: at.nor } }, vp: 'attribute vec4 aP; attribute vec3 aC; uniform vec2 uR; varying vec4 vP; varying vec3 vIp;', vb,
      fp: 'varying vec4 vP; varying vec3 vIp; uniform vec2 uR; uniform sampler2D tNF; vec2 bu; float cal=0.;',
      fc: `float pf=smoothstep(uR.y-12.,uR.y,vIp.z); if(pf>0.&&ign(gl_FragCoord.xy)<pf) discard;
        if(vP.x>.5){ gFol=0.; gCA=1.; diffuseColor=vec4(vColor.rgb,1.); bu=vec2(vMapUv.x,-vMapUv.y);
          if(vP.x<3.5){ vec4 nz=texture2D(uNoise,vWP.xz*.31+vWP.y*.17),n2=texture2D(uNoise,vec2(vMapUv.x*.7,vMapUv.y*.23)); vec3 rc; // casca escaneada
            if(vP.x>2.5){ esc(26,bu); rc=rel(26)*mix(.35,1.,mB.b); } else { esc(25,bu); rc=rel(25)*mix(.3,1.,mB.b); } if(vP.x>1.5&&vP.x<2.5) rc=mix(vec3(.72+.56*n2.r),rc,.42);
            diffuseColor.rgb*=rc*(.74+.52*nz.r); float li=smoothstep(.55,.70,n2.g*.6+nz.a*.45); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.32,.27)*(.6+.5*mB.a),li*.45); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.06,.022),smoothstep(.35,.0,vP.w)*.5*smoothstep(.35,.6,nz.g));
            // cal no pé dos troncos da praça, gasta e respingada
            cal=step(-.0005,vP.y)*step(distance(vIp.xy,vec2(10.,-30.)),95.)*(vP.x>1.5&&vP.x<2.5?0.:1.)*smoothstep(.02,-.02,vP.w-1.12-.05*n2.r); if(cal>0.){ cal*=smoothstep(.16,.36,mB.a*.5+n2.a*.35+min(vP.w,.6)*.3); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.63,.58)*(.72+.38*nz.b)*mix(.7,1.,mB.b)*mix(.6,1.,smoothstep(.0,.35,vP.w)),cal*.94); } }
          else { vec4 nz=texture2D(uNoise,vec2(vWP.x+vWP.z,vWP.y)*.9); diffuseColor.rgb*=.78+.44*nz.r; if(vP.x>4.5){ float s=smoothstep(.52,.75,nz.a*.6+nz.g*.5); diffuseColor.rgb=mix(diffuseColor.rgb*.95,vec3(.5,.45,.38),s*.35); } } }
        else { vec4 q=texture2D(map,vMapUv,-.7); { float k_=placa(); q.a*=vP.x>.2?mix(1.,k_,.35):k_; /* na cerca viva o ramo de lado tapa o miolo */ } diffuseColor=vec4(q.rgb*vColor.rgb,nitida(q.a)); if(diffuseColor.a<.03) discard; gCopa=1.; gCA=max(vColor.r,max(vColor.g,vColor.b)); diffuseColor.rgb*=2.0/max(gCA,.05); diffuseColor.rgb=teto(diffuseColor.rgb); diffuseColor.rgb=tinta(diffuseColor.rgb*manchas(vP.w),vIp.xy); if(vP.x<.05){ gCA=min(gCA,1.); diffuseColor.rgb*=.85*mix(gCA,1.,.55); gCA=mix(gCA,1.,.5); } /* folha avulsa: a claridade dela é escolhida à mão */ }`,
      fr: 'if(vP.x>.5) roughnessFactor=vP.x<3.5?mix(mA.a,.95,.4):.92; roughnessFactor*=1.-.35*uWet;',
      fn: `{ if(vP.x<.5){ normal=normalize(vNormal); gLf=viraFolha(texture2D(tNF,vMapUv).xyz,vMapUv,normal); normal=normalize(normal+gLf*.25); gTr=.9; gEsp=.42; gBri=1.-smoothstep(25.,45.,vIp.z); }
        else if(vP.x<3.5) normal=nmap(normalize(vNormal),bu,(mB.xy*2.-1.)*(vP.x<1.5?1.7:vP.x<2.5?.6:1.5)*(1.-.45*cal));
        else normal=normalize(vNormal); }` });
    this.sm = new THREE.MeshBasicMaterial({ map: at.cor, alphaTest: .5, side: THREE.DoubleSide });
  }
  meshes() { return [...this.im.flat().filter(Boolean), this.bm, ...this.gr, this.folhas.m, this.folhas.t]; }
  bake(R, tx) { // atlas de impostores: 8 lados por árvore, cor + normal
    this.arvs = this.tr.map((t, i) => t.arv ? i : -1).filter(i => i >= 0); const n = [112, 144, 192][this.q], N = this.arvs.length; this.linha = this.tr.map((_, i) => this.arvs.indexOf(i));
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 100), novo = o => new THREE.WebGLRenderTarget(n * LADOS, n * N, o); this.ia = novo({ generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 2, depthBuffer: false }); this.in = this.ia.clone();
    const M = nr => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: tx } }, vertexShader: 'attribute vec4 color,aP;varying vec2 u;varying vec3 n,c;varying float k;void main(){u=uv;n=normal;c=color.rgb;k=aP.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D m;varying vec2 u;varying vec3 n,c;varying float k;void main(){vec4 t=texture2D(m,u);if(k>.5)t=vec4(.66,.68,.66,1.);else if(t.a<.45)discard;float a=max(c.r,max(c.g,c.b));vec3 q=k>.5?t.rgb*c:t.rgb*c*2./max(a,.05); if(k<.5){ float e=max(q.r,q.b); q*=min(1.,mix(.62,.20,smoothstep(1.,1.25,q.g/max(e,.001)))/max(max(e,q.g),.001)); } if(k<.05){ a=min(a,1.); q*=mix(a,1.,.55); a=mix(a,1.,.5); }gl_FragColor=${nr ? 'vec4(normalize(n).xz/sqrt(8.*max(normalize(n).y,-.97)+8.)+.5,k>.5?0.:.3+.7*min(a,1.),1.)' : 'vec4(sqrt(q),1.)'};}` });
    // os programas são pedidos já; as fotos das árvores saem em assa(), no fim do carregamento, quando a placa terminou de compilar
    const F = [[this.ia, 0], [this.in, 1]].map(([rt, nr]) => { rt.texture.colorSpace = THREE.NoColorSpace; const mt = M(nr), sc = new THREE.Scene(); this.arvs.forEach(t => { const q = this.tr[t]; sc.add(new THREE.Mesh(q.l[0], q.glb ? q.glb.forno(nr) : mt)); }); R.setRenderTarget(rt); R.compile(sc, cam); R.setRenderTarget(null); return [rt, [...sc.children], sc]; });
    this.assa = () => {
    const cc = R.getClearColor(new THREE.Color()).clone(), ca = R.getClearAlpha(), ac = R.autoClear; R.autoClear = false;
    // a foto sai com suavização num alvo provisório e passa, ponto por ponto, para o definitivo: as amostras e a profundidade não ficam na placa
    const pv = novo({ samples: 4, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), cp = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: pv.texture } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D t;void main(){gl_FragColor=texelFetch(t,ivec2(gl_FragCoord.xy),0);}' })), cs = new THREE.Scene(); cp.frustumCulled = false; cs.add(cp);
    for (const [fim, ms, sc] of F) { const rt = pv; rt.scissorTest = false; rt.viewport.set(0, 0, n * LADOS, n * N); R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); rt.scissorTest = true; this.arvs.forEach((t, l) => { const q = this.tr[t]; sc.clear(); sc.add(ms[l]); cam.left = -q.w / 2; cam.right = q.w / 2; cam.bottom = 0; cam.top = q.h * 1.02; cam.updateProjectionMatrix(); for (let k = 0; k < LADOS; k++) { const a = k / LADOS * 6.28318; rt.viewport.set(k * n, l * n, n, n); rt.scissor.set(k * n, l * n, n, n); R.setRenderTarget(rt); cam.position.set(Math.sin(a) * 40, 0, Math.cos(a) * 40); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); R.render(sc, cam); } }); R.setRenderTarget(fim); R.render(cs, cam); comprimeAlvo(fim); }
    pv.dispose(); cp.geometry.dispose(); cp.material.dispose();
    R.autoClear = ac; R.setRenderTarget(null); R.setClearColor(cc, ca); };
  }
  impostors() {
    const N = this.bmax = [9000, 40000, 90000][this.q], g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.bi = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage); this.bt = new THREE.InstancedBufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', this.bi); g.setAttribute('iT', this.bt); g.instanceCount = 0; const L = this.arvs.length;
    const m = folha2({ roughness: .8, side: THREE.DoubleSide, envMapIntensity: .9, alphaToCoverage: true }, { key: 'imp', u: { tA: { value: this.ia.texture }, tB: { value: this.in.texture }, uR: this.uRI = { value: new THREE.Vector2(this.near, this.far) }, uWH: { value: this.arvs.map(i => new THREE.Vector2(this.tr[i].w, this.tr[i].h * 1.02)) } }, vp: `attribute vec4 iP; attribute float iT; uniform vec2 uWH[${L}]; uniform vec2 uR; varying vec2 vI; varying vec3 vRt; varying vec4 vJ; varying float vL;`,
      vw: `int ti=int(floor(iT)); float ry=fract(iT)*6.28318531; vec3 dc=cameraPosition-iP.xyz; float ds=length(dc.xz); vec2 wh=uWH[ti]*iP.w; vec2 cx=dc.xz/max(ds,.01); vec3 rt=vec3(cx.y,0.,-cx.x); float incl=clamp((dc.y-wh.y*.5)/length(dc)*1.15-.12,0.,.8); vec3 up=normalize(vec3(-cx.x*incl,1.-incl*.5,-cx.y*incl)); float vis=step(uR.x-12.,ds)*(1.-smoothstep(uR.y*.88,uR.y,ds));
        vWP=iP.xyz+(rt*position.x*wh.x+up*position.y*wh.y)*vis; vWP+=vec3(cx.x,0.,cx.y)*incl*wh.y*.45; vI=vec2(position.x+.5,position.y); vRt=rt; vJ=vec4(iP.xz,ds,ry); vL=float(ti)+.01;`,
      fp: `uniform sampler2D tA,tB; uniform vec2 uR; varying vec2 vI; varying vec3 vRt; varying vec4 vJ; varying float vL; vec2 uvI; `,
      fc: `float dt=ign(gl_FragCoord.xy); float pf=smoothstep(uR.x-12.,uR.x,vJ.z); if(pf<1.&&dt>=pf) discard;
        vec2 cx=vec2(-vRt.z,vRt.x); float az=(atan(cx.x,cx.y)-vJ.w)/6.28318531*8.; float vz=mod(floor(az+.5+(dt-.5)*.5),8.); vec2 bd=vec2(.5)/vec2(textureSize(tA,0))*vec2(8.,${L}.); uvI=(vec2(vz,floor(vL))+clamp(vI,bd,1.-bd))/vec2(8.,${L}.); vec2 cont=vI/vec2(8.,${L}.); vec2 g1=dFdx(cont),g2=dFdy(cont);
        vec4 ta=textureGrad(tA,uvI,g1,g2); vec2 px=vec2(textureSize(tA,0)); float lod=max(0.,.5*log2(max(dot(g1*px,g1*px),dot(g2*px,g2*px)))); vec3 cr=ta.rgb/max(ta.a,.05); diffuseColor.a=smoothstep(.34,.66,ta.a*(1.+lod*.25)); if(diffuseColor.a<.03) discard; vec4 tb=textureGrad(tB,uvI,g1,g2); float cl=tb.z/max(tb.a,.05); gFol=step(.15,cl); gCopa=gFol; gCA=clamp((cl-.3)/.7,0.,1.); cr*=cr; diffuseColor.rgb=gFol>.5?tinta(mix(vec3(dot(cr,vec3(.35,.5,.15))),cr,.72)*.86,vJ.xy):cr; gMed=1.; gEsp=0.; gTr=.9;`,
      fn: `vec3 b3=tb.xyz/max(tb.a,.05); vec2 fe=b3.xy*4.-2.; float ff=dot(fe,fe),fg=sqrt(max(0.,1.-ff*.25)); vec3 bn=vec3(fe.x*fg,1.-ff*.5,fe.y*fg); float cr2=cos(vJ.w),sr2=sin(vJ.w); bn=normalize(vec3(bn.x*cr2+bn.z*sr2,bn.y,-bn.x*sr2+bn.z*cr2)); normal=normalize((viewMatrix*vec4(bn,0.)).xyz); gLf=normal;` });
    this.bm = new THREE.Mesh(g, m); this.bm.frustumCulled = false; porGrupos(this.bm, ['iP', 'iT']); this.scene.add(this.bm); { const p = previa(this.bm); if (p) this.scene.add(p); }
  }
  indice(nome) { return I[nome]; }
  pe(x, z, nome, ...a) { this.add(x, z, I[nome], ...a); } // o mesmo que add, pelo nome
  // x, z em metros; t índice de TYPES; s escala; solid = tronco bate; rot em radianos (sebe segue o eixo x local); y opcional para varanda ou canteiro alto
  add(x, z, t, s = 1, solid = true, rot, y) {
    const k = Math.floor(x / 64) + ',' + Math.floor(z / 64), T = this.tr[t], g = y ?? (T.arv ? H(x, z) - .05 + (surf(x, z) === 4 ? .17 : 0) : ground(x, z)); (this.fixed ||= new Map()); (this.fixed.get(k) || this.fixed.set(k, []).get(k)).push([x, g, z, t, s, rot ?? hash2(x * 10, z * 10) * 6.28]); this.cells && this.cells.delete(k);
    if (solid && T.raio) addSolid({ x, z, r: T.raio * s, base: g - 1, top: g + (T.arv ? 6 : T.h * s), tree: 1 });
  }
  cell(i, j) { // 64 m, determinístico
    const k = i + ',' + j; let c = this.cells.get(k); if (c) return c; c = this.fixed && this.fixed.get(k) ? this.fixed.get(k).slice() : []; const x0 = i * 64, z0 = j * 64;
    if (x0 > W.X0 && z0 > W.Z0 && x0 < W.X0 + 8128 && z0 < W.Z0 + 8128) { const st = this.q ? 6.4 : 8, nf = c.length; for (let a = 0; a < 64 / st; a++) for (let b = 0; b < 64 / st; b++) {
      const gx = i * 64 + a, gz = j * 64 + b, h1 = hash2(gx * 13 + 5, gz * 17 + 3), h2 = hash2(gx * 7 + 1, gz * 11 + 8), h3 = hash2(gx * 3 + 77, gz * 5 + 4); let x = x0 + (a + h1) * st, z = z0 + (b + h2) * st; const zone = hash2(Math.floor(x / 190), Math.floor(z / 190)), reflo = zone < .2; if (reflo && mask(x, z) > .3) { x = x0 + (a + .5 + (h1 - .5) * .12) * st; z = z0 + (b + .5 + (h2 - .5) * .12) * st; } // eucalipto plantado em linha
      if (surf(x, z) || W.clear && W.clear(x, z)) continue; const f = mask(x, z), ba = mask(x, z, 1); let t = -1, s = .75 + h3 * .55;
      if (f > .3 && h3 < f * .95) t = reflo ? 3 : h1 < .07 ? I.jeriva : h1 < .085 ? 4 : h2 < .015 ? 2 : h2 < .4 ? I.mata2 : h2 > .93 ? I.bana : 0; else if (f <= .3) { const u = W.urb(x, z); if (u) { if (h3 < (toque ? .11 : .19)) { t = [I.ligustro, 7, I.jeriva, 6, I.hortensia, I.rua, I.extremosa, 2, I.azaleia, 7, I.palm, I.hortrosa][Math.floor(h1 * 12)] ?? 7; s = this.tr[t].arv ? .55 + h2 * .4 : .7 + h2 * .5; } } else if (h3 < .012 + ba * .01) { t = h1 < .42 ? I.jeriva : h1 < .52 ? 6 : h1 < .57 ? 4 : h1 < .7 ? I.mata2 : h1 < .74 ? 2 : 1; } else if (h3 < .03) { t = h1 < .5 ? 7 : I.touceira; s = .6 + h2 * .7; } }
      if (t < 0) continue; let ok = 1; const m = this.tr[t].arv ? 2 : 1; for (const [dx, dz] of [[m, 0], [-m, 0], [0, m], [0, -m]]) if (surf(x + dx, z + dz)) ok = 0; for (let q = 0; q < nf && ok; q++) if (Math.abs(c[q][0] - x) < 2.2 && Math.abs(c[q][2] - z) < 2.2) ok = 0; if (!ok) continue; c.push([x, H(x, z) - .08, z, t, s, h1 * 6.28]); } }
    this.cells.set(k, c); return c;
  }
  sub(i, j) { // samambaia, muda e arbusto no chão da mata: só perto
    const k = i + ',' + j; let c = (this.subs ||= new Map()).get(k); if (c) return c; c = []; if (this.subs.size > 60) this.subs.clear(); const st = 2.7; for (let a = 0; a < 64 / st; a++) for (let b = 0; b < 64 / st; b++) { const h1 = hash2(i * 97 + a * 3, j * 89 + b * 7), h2 = hash2(i * 53 + a * 11, j * 61 + b * 5), h3 = hash2(i * 31 + a * 17, j * 37 + b * 13), x = i * 64 + (a + h1) * st, z = j * 64 + (b + h2) * st; if (surf(x, z)) continue; const f = mask(x, z); if (f < .3 || h3 > f * .75) continue; const t = h3 < .33 ? I.samambaia : h3 < .47 ? 7 : h3 < .53 ? I.touceira : I.samambaia; c.push([x, H(x, z) - .04, z, t, t === 7 ? .35 + h1 * .6 : .8 + h1 * .9, h2 * 6.28]); } this.subs.set(k, c); return c;
  }
  ruas() { // árvores de calçada nas ruas da cidade, longe de poste, esquina e parede
    this.fez = 1; for (const r of W.roads) { if (!r.car || r.w < 5.5) continue; for (let d = 9, n = 0; d < r.len - 9; d += 13, n++) { const q = along(r, d); if (!W.urb(q[0], q[1]) || Math.hypot(q[0], q[1]) > 2600) continue; for (const s of [-1, 1]) { const h = hash2(q[0] * 7 + s, q[1] * 7); if (h > .2) continue; const o = r.w / 2 + .62, x = q[0] - q[3] * o * s, z = q[1] + q[2] * o * s; let ok = 1; for (let k = 0; k < 8 && ok; k++) { const a = k * .785; if (surf(x + Math.cos(a) * .45, z + Math.sin(a) * .45) !== 4) ok = 0; if (surf(x + Math.cos(a) * 2.6, z + Math.sin(a) * 2.6) === 5) ok = 0; } if (!ok || (this.fixed?.get(Math.floor(x / 64) + ',' + Math.floor(z / 64)) || []).some(t => Math.hypot(t[0] - x, t[2] - z) < 6)) continue; for (const b of near(x, z)) if (b.r && Math.hypot(b.x - x, b.z - z) < b.r + 1.6) ok = 0; if (!ok) continue; const tipo = hash2(Math.round(r.len * 10), 3) < .5 ? I.ligustro : I.extremosa; this.add(x, z, h < .02 ? 2 : tipo, (.62 + hash2(x * 9, z * 9) * .22) * (h < .02 ? .75 : 1)); } } }
  }
  copas(x, z, r) { const o = [], i = Math.floor(x / 64), j = Math.floor(z / 64); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of this.cell(i + a, j + b)) if (this.tr[t[3]].arv && Math.abs(t[0] - x) < r && Math.abs(t[2] - z) < r) o.push([t[0], t[2], TYPES[t[3]], t[4], this.tr[t[3]].w * .42 * t[4]]); return o; }
  treesNear(x, z, r = 3) { const o = [], i = Math.floor(x / 64), j = Math.floor(z / 64); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const c = this.cells.get((i + a) + ',' + (j + b)); if (c) for (const t of c) if (this.tr[t[3]].arv && t[3] !== 6 && Math.abs(t[0] - x) < r && Math.abs(t[2] - z) < r) o.push(t); } return o; }
  update(cam, force) { // refaz a lista de vizinhos e os impostores quando o jogador anda
    if (!this.fez) this.ruas(); if (!force && (cam.x - this.last.x) ** 2 + (cam.z - this.last.z) ** 2 < 100) return; if (force && this.last.distanceToSquared(cam) < 1 && this.cand.length) return; this.last.copy(cam);
    const R = this.far, n0 = Math.max(this.near, this.rs) + 12, ci = Math.floor(cam.x / 64), cj = Math.floor(cam.z / 64), rc = Math.ceil(R / 64), B = this.bi.array, BT = this.bt.array, C = this.cand; C.length = 0; let b = 0; if (this.cells.size > 9000) this.cells.clear();
    const cells = this.ord ||= (() => { const l = []; for (let i = -rc; i <= rc; i++) for (let j = -rc; j <= rc; j++) { const d = Math.hypot(i, j) * 64; if (d < R + 60) l.push([i, j, d]); } return l.sort((a, b) => a[2] - b[2]); })();
    for (const [i, j, d] of cells) { const c = this.cell(ci + i, cj + j), sk = d > 950 ? (d > 1350 ? 3 : 2) : 1; for (let q = 0; q < c.length; q += sk) { const t = c[q], D = Math.hypot(t[0] - cam.x, t[2] - cam.z), l = this.linha[t[3]]; if (D < (l < 0 ? this.near + 12 : n0)) C.push(t); if (l >= 0 && D > this.near - 24 && b < this.bmax) { B[b * 4] = t[0]; B[b * 4 + 1] = t[1]; B[b * 4 + 2] = t[2]; B[b * 4 + 3] = t[4] * (sk > 1 ? 1.25 : 1); BT[b++] = l + (((t[5] / 6.28318) % 1 + 1) % 1) * .999; } } }
    if (this.q) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const t of this.sub(ci + i, cj + j)) if (Math.hypot(t[0] - cam.x, t[2] - cam.z) < 58) { C.push(t); t[6] = 46; }
    this.agrupa(b, cam); this.bm.geometry.instanceCount = b; for (const [a, n] of [[this.bi, 4], [this.bt, 1]]) { a.clearUpdateRanges(); a.addUpdateRange(0, b * n); a.needsUpdate = true; } this.n = b; this.folhas.update(cam.x, cam.z);
  }
  agrupa(n, cam) { // árvores de longe em blocos de 256 m, do mais perto para o mais longe, para mandar só os blocos que aparecem
    const B = this.bi.array, T = this.bt.array, P = (this.bi2 ||= new Float32Array(B.length)), Q = (this.bt2 ||= new Float32Array(T.length)), M = new Map(), de = (this.bg ||= new Uint16Array(T.length)), L = []; let uk = null, u = null;
    for (let i = 0, k = 0; i < n; i++, k += 4) { const x = B[k], y = B[k + 1], z = B[k + 2], t = this.tr[this.arvs[T[i] | 0]], w = t.w * B[k + 3], h = t.h * 1.1 * B[k + 3], r = w * .5 + h * .5, c = Math.floor(x / 256) * 4096 + Math.floor(z / 256); if (c !== uk) { uk = c; u = M.get(c); if (!u) { M.set(c, u = { id: L.length, i: 0, n: 0, x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, z0: 1e9, z1: -1e9 }); L.push(u); } } de[i] = u.id; u.n++;
      if (x - r < u.x0) u.x0 = x - r; if (x + r > u.x1) u.x1 = x + r; if (y - w * .4 < u.y0) u.y0 = y - w * .4; if (y + h > u.y1) u.y1 = y + h; if (z - r < u.z0) u.z0 = z - r; if (z + r > u.z1) u.z1 = z + r; }
    for (const c of L) c.d = Math.hypot(Math.max(0, c.x0 - cam.x, cam.x - c.x1), Math.max(0, c.z0 - cam.z, cam.z - c.z1)); const G = [...L].sort((a, b) => a.d - b.d); let o = 0; for (const c of G) { c.i = c.o = o; o += c.n; }
    P.set(B.subarray(0, n * 4)); Q.set(T.subarray(0, n)); for (let i = 0; i < n; i++) { const o = L[de[i]].o++, a = o * 4, k = i * 4; B[a] = P[k]; B[a + 1] = P[k + 1]; B[a + 2] = P[k + 2]; B[a + 3] = P[k + 3]; T[o] = Q[i]; } this.bm.grupos = G;
  }
  monta(cam) { // a cada quadro: corte pela câmera, escolha da versão e das sombras
    const cp = cam.position; if (this.off) return; if ((cp.x - this.last.x) ** 2 + (cp.z - this.last.z) ** 2 > 144) this.update(cp, true); const P = this.fr.setFromProjectionMatrix(this.PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), cam.coordinateSystem, cam.reversedDepth).planes, IM = this.im, n = this.cn ||= IM.map(() => [0, 0, 0, 0, 0]), M = this.M, e = M.elements; for (const c of n) c.fill(0); const sy = Math.max(.18, Math.abs(U.uSun.value.y)), alc = Math.min(4.5, 1 / sy), noite = U.uNight.value > .97, S = (this.sol ||= this.scene.children.find(c => c.isSunLight))?.shadow, ct = S?.cortes || [24, 90, 400], g = S?.guarda;
    const poe = (t, k, s, D) => { const o = IM[t[3]][k], c = n[t[3]]; if (c[k] >= o.instanceMatrix.count) return; const co = Math.cos(t[5]) * s, si = Math.sin(t[5]) * s; e[0] = co; e[2] = -si; e[5] = s; e[8] = si; e[10] = co; e[12] = t[0]; e[13] = t[1]; e[14] = t[2]; o.setMatrixAt(c[k]++, M); };
    const sopro = (t, T, s) => { const o = IM[IM.length - 1][4], c = n[IM.length - 1]; if (!o || c[4] >= o.instanceMatrix.count) return; const co = Math.cos(t[5]) * T.w * s, si = Math.sin(t[5]) * T.w * s; e[0] = co; e[2] = -si; e[5] = T.h * s; e[8] = si; e[10] = co; e[12] = t[0]; e[13] = t[1]; e[14] = t[2]; o.setMatrixAt(c[4]++, M); };
    for (const t of this.cand) { const T = this.tr[t[3]], D = Math.hypot(t[0] - cp.x, t[2] - cp.z), lim = t[6] || this.near; if (!T.arv && D > lim) continue; const s = T.arv ? t[4] : t[4] * Math.min(1, (lim - D) / (lim * .22)); const hy = t[1] + T.h * s * .5, r = Math.max(T.h, T.w) * s * .62; let m = 1e9; for (let i = 0; i < 4; i++) { const p = P[i]; m = Math.min(m, p.normal.x * t[0] + p.normal.y * hy + p.normal.z * t[2] + p.constant); }
      if (D < lim && m > -r && !tapada(cam, t[0] - r, t[1] - .3, t[2] - r, t[0] + r, t[1] + T.h * s * 1.12, t[2] + r)) { if (T.glb && D > this.r0 - 6) poe(t, 1, s); if (D < this.r0) poe(t, 0, s); else if (!T.glb) poe(t, 1, s); } if (noite && D > 60) continue; const L = r + T.h * s * alc, f = g ? 14 : 0; if (m > -L && D - L < ct[0] && !(t[6] && D > 25) && (T.arv || D < ct[0] + 6)) poe(t, 2, s);
      // da 2ª em diante a sombra fica guardada (sombra.js): só escolhe quando ela vai ser refeita, e aí vale em volta toda
      if (T.arv && (g ? S.faz[1] && S.cabe(1, t[0], hy, t[2], r) : m > -L) && D + r > ct[0] * .7 - f && D - L < Math.min(ct[1], 110) + f) poe(t, 3, s); if (T.arv && ct[2] && (g ? S.faz[2] && S.cabe(2, t[0], hy, t[2], Math.max(r, 1.31)) : m > -L) && D + r > ct[1] * .8 - f * 3 && D < this.rs) sopro(t, T, s); }
    IM.forEach((im, i) => im.forEach((o, k) => { if (!o) return; const c = n[i][k]; o.visible = c > 0; if (k > 1) o.n = c; o.count = c; if (c) { o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, c * 16); o.instanceMatrix.needsUpdate = true; } }));
  }
}
