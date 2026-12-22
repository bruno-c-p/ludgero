// Carros do jogo, modelados por código em pipeline/frota (npm run assa grava data/frota/fusca.bin e gol.bin).
//   await Frota.carrega();                       no carregamento, antes do primeiro carro
//   const m = Frota.mkCarro('gol', cor, semente);  mesmo formato que mkCar devolve: { g, body, wheels, u, S, mats, perto, seat, hx, hz, h }
//   Frota.reflexo(R, cena, pos, [grupos]);       uma face da rua por chamada; a cada seis, troca o reflexo da lataria
import { THREE, U, hook } from '../core.js';
export const CORES = { branco: 0xe8e4d6, bege: 0xd6c7a0, azul: 0x3b7f9e, marinho: 0x1f3355, verde: 0x5f7f5a, vermelho: 0x9c2420, amarelo: 0xd9a51c, laranja: 0xc2581d, marrom: 0x5b3a26, cinza: 0x8c9194, preto: 0x15161a };
export const FICHA = { nome: 'Fusquinha', L: 4.0, w: .77, wb: 2.4, zf: 1.267, r: .322, tw: .142, y0: .30, h: 1.5, v: 36, acc: 3.2, grip: .9, m: 820, fusca: 1, gl: [-1.3, .74], sg: [-.95, .6], hx: .77, idade: .5, cols: Object.values(CORES) };
export const NIVEL = { detalhe: 7, rua: 27, longe: 70 }; // metros em que cada malha cede a vez à mais leve
// onde cada um senta, em metros do carro: em = raiz do corpo (x, chão, z do quadril); quadril = altura; costas = quanto deita; curva = quanto a coluna fecha;
// pe = [afastamento, assoalho, z do tornozelo, ponta para cima]; volante = [x, y, z, raio]. 0 dirige, os outros são carona
const frente = x => ({ em: [x, 0, -.13], quadril: .505, costas: .32, curva: .32, pe: [.10, .272, .56, .35] }), tras = x => ({ em: [x, 0, -.73], quadril: .48, costas: .42, curva: .60, pe: [.10, .256, -.32, 0] });
export const LUGARES = [{ ...frente(.29), volante: [.30, .955, .30, .195] }, frente(-.29), tras(.27), tras(-.27)];
// Gol "bolinha" 1.6: motor AP na frente, tração dianteira
export const CORES_GOL = { verde: 0x0a5236, branco: 0xe9e9e4, prata: 0xb4b8ba, vermelho: 0xa3141a, cinza: 0x5a6066, preto: 0x131417, azul: 0x1d3f78, vinho: 0x4e1220 };
export const FICHA_GOL = { nome: 'Gol bolinha', L: 3.81, w: .82, wb: 2.47, zf: 1.04, r: .29, tw: .168, y0: .25, h: 1.41, v: 44, acc: 3.7, grip: .97, m: 935, dianteira: 1, gl: [-1.55, 1.0], sg: [-1.2, .55], hx: .82, idade: .3, cols: Object.values(CORES_GOL), metal: ['verde', 'prata', 'cinza', 'azul', 'vinho'].map(k => CORES_GOL[k]) };
const frenteG = x => ({ em: [x, 0, -.13], quadril: .425, costas: .36, curva: .32, pe: [.10, .30, .56, .35] }), trasG = x => ({ em: [x, 0, -.86], quadril: .415, costas: .42, curva: .60, pe: [.10, .30, -.42, 0] });
export const LUGARES_GOL = [{ ...frenteG(.335), volante: [.335, .905, .335, .185] }, frenteG(-.335), trasG(.30), trasG(-.30)];
const CARROS = { fusca: { ficha: FICHA, lugares: LUGARES }, gol: { ficha: FICHA_GOL, lugares: LUGARES_GOL } };
const VP = 'attribute vec4 aP; varying vec4 vP; varying vec3 vCar; varying vec4 vCor;', VB = 'vP=aP; vCar=position; vCor=aCor;';
const FP = `varying vec4 vP; varying vec3 vCar; varying vec4 vCor; uniform vec3 uC; uniform float uBr,uHL,uRe,uDmg,uSi,uIda,uMet; uniform vec2 uPi; uniform vec4 uPlaca; uniform sampler2D uPlacas;
float R=.5,Me=0.,CC=0.; vec3 Em=vec3(0.);
float ch_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float cn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch_(i),ch_(i+vec3(1,0,0)),f.x),mix(ch_(i+vec3(0,1,0)),ch_(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch_(i+vec3(0,0,1)),ch_(i+vec3(1,0,1)),f.x),mix(ch_(i+vec3(0,1,1)),ch_(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// tipos: 0 comum, 1 pintura, 2 farol, 3 lanterna, 4 pisca, 5 mostrador, 6 roda, 7 placa, 8 lente, 9 ré, 10 refletor atrás de lente frisada
const FC = `int kd=int(vP.w*255.+.5); vec3 c=pow(vCor.rgb,vec3(2.2)); R=vP.x; Me=vP.y; CC=vP.z; float n_=cn_(vCar*7.+uSi)*.55+cn_(vCar*23.+uSi)*.30+cn_(vCar*90.)*.15;
if(kd==1){ c=uC*(1.+uMet*(.35+(ch_(floor(vCar*900.))-.5)*.5)); Me=uMet; R=mix(R,.30,uMet); float e=cn_(vec3(vCar.x*60.,vCar.y*4.,vCar.z*60.)); float s=(smoothstep(.60,.24,vCar.y+n_*.2-.06)*.6+smoothstep(.55,.9,e)*.04+n_*.04)*uIda; c=mix(c,vec3(.23,.165,.115)*(.75+n_*.4),s); R=mix(R,.95,s); CC*=1.-s*.95;
  if(uDmg>.02){ float k=cn_(vCar*vec3(5.,34.,5.)+uSi*3.)*.62+cn_(vCar*vec3(26.,90.,26.))*.38, z=cn_(vCar*2.1+uSi*5.), a=smoothstep(.0,.05,k-(.80-uDmg*.22*z*1.6)); c=mix(c,vec3(.16,.155,.15),a*.8); R=mix(R,.7,a); CC*=1.-a; c*=1.-uDmg*.25*n_; } }
else if(kd==6){ float s=(.03+n_*n_*.13)*uIda*1.8; c=mix(c,vec3(.16,.145,.13)*(.75+n_*.4),s); R=mix(R,.95,s); }
else if(kd==7){ vec3 t=texture2D(uPlacas,uPlaca.xy+vCor.xy*uPlaca.zw).rgb; c=t; Em+=t*uHL*.10*step(vCar.z,0.); }
else if(kd==2) Em+=vec3(1.,.90,.72)*uHL*2.2;
else if(kd==10){ float s=abs(fract(vCar.x*118.)*2.-1.), t=abs(fract((vCar.y-.7)*24.)*2.-1.); c*=.68+.32*smoothstep(.1,.9,s)*(.75+.25*t); R=.16+.3*s; Em+=vec3(1.,.90,.72)*uHL*(1.2+1.6*s); }
else if(kd==8) Em+=vec3(1.,.92,.78)*uHL*5.;
else if(kd==3) Em+=vec3(1.,.012,.006)*(.03+uHL*.5+uBr*2.2);
else if(kd==9) Em+=vec3(1.,.96,.9)*uRe*2.;
else if(kd==5){ vec2 d=vec2(.07*sign(vCar.x-.335)-vCar.x+.335,(vCar.y-.932)*1.05); float q=length(d),a=atan(d.x,-d.y),k=abs(a), t=step(.62,k)*step(.0215,q)*step(q,.0285)*step(.6,abs(fract(a*3.183)*2.-1.)), pt=step(abs(d.x*.6-d.y*.8),.0012)*step(d.x*.8+d.y*.6,.004)*step(q,.024); c=mix(vec3(.012),vec3(.8),t); c=mix(c,vec3(.8,.12,.02),pt); Em+=c*uHL*.6; }
else if(kd==4) Em+=vec3(1.,.30,.02)*(.03+(vCar.x>0.?uPi.x:uPi.y)*6.);
if(uWet>.01&&kd<7) R=mix(R,min(R,.22),uWet*.7);
diffuseColor.rgb=c;`;
const refs = new Set(); let env = null, envI = 1.15;
function mat(u, tipo) {
  const p = { side: THREE.DoubleSide, shadowSide: THREE.BackSide, envMapIntensity: envI }, o = { key: 'fusca' + tipo, u, vp: 'attribute vec4 aCor;' + VP, vb: VB, fp: FP, fc: FC + (tipo === 'V' ? 'diffuseColor.a=min(1.,vCor.a+uHL*.5*step(7.5,vP.w*255.));' : ''), fr: 'roughnessFactor=R;', fm: 'metalnessFactor=Me;', fe: 'totalEmissiveRadiance+=Em-diffuseColor.rgb*lamps(vWP,wN_)*Me*.85;' };
  if (tipo === 'V') Object.assign(p, { transparent: true, depthWrite: false }); const m = hook(tipo === 'L' ? new THREE.MeshStandardMaterial(p) : new THREE.MeshPhysicalMaterial({ ...p, clearcoat: 1, clearcoatRoughness: .035 }), o);
  if (tipo !== 'L') { const h = m.onBeforeCompile; m.onBeforeCompile = s => { h(s); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=CC;'); }; } else o.fr = 'roughnessFactor=mix(R,.16,CC*.7);';
  if (env) m.envMap = env; refs.add(new WeakRef(m)); return m;
}
// ---------- placas: 32 sorteadas numa textura só ----------
const PX = 4, PY = 8, W = 384, H = 124; let tex = null;
const sorteia = i => { let s = (i * 7919 + 104729) >>> 0; const r = n => (s = (Math.imul(s, 1103515245) + 12345) >>> 0, (s >>> 8) % n), l = () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[r(26)]; return ['M', 'Q', 'R'][r(3)] + l() + l() + r(10) + (i % 3 ? l() : r(10)) + r(10) + r(10); };
export const PLACAS = Array.from({ length: PX * PY }, (_, i) => sorteia(i)); PLACAS[0] = 'GSL1C73';
function placas() {
  if (tex) return tex; const c = document.createElement('canvas'); c.width = PX * W; c.height = PY * H; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  PLACAS.forEach((t, i) => { g.save(); g.translate(i % PX * W, (i / PX | 0) * H); g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#14389a'; g.fillRect(0, 0, W, 28); g.fillStyle = '#fff'; g.font = '700 20px sans-serif'; g.fillText('BRASIL', W / 2, 15); g.fillStyle = '#1d8a3a'; g.fillRect(342, 6, 27, 17); g.fillStyle = '#f4cf1c'; g.beginPath(); g.moveTo(355, 7); g.lineTo(367, 14.5); g.lineTo(355, 22); g.lineTo(344, 14.5); g.fill(); g.fillStyle = '#14389a'; g.beginPath(); g.arc(355, 14.5, 4, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '700 84px "Liberation Sans Narrow","Arial Narrow",Arial,sans-serif'; for (let k = 0; k < 7; k++) g.fillText(t[k], 35 + k * 52.3, 79, 47); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(3, 3, W - 6, H - 6); g.restore(); });
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
// ---------- malhas ----------
const MOD = {}; // por carro: { G: geometrias, EIXO }
export const carrega = () => Promise.all(Object.keys(CARROS).map(baixa));
async function baixa(nome) {
  if (MOD[nome]) return; const url = new URL(`../../data/frota/${nome}.bin`, import.meta.url), r = await fetch(url); if (!r.ok) throw Error(nome + '.bin: ' + r.status); const z = await r.arrayBuffer(), gz = new Uint8Array(z, 0, 2), b = gz[0] === 31 && gz[1] === 139 ? await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : z, n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, A = {};
  for (const q of J.pecas) {
    const g = new THREE.BufferGeometry(), P = new Int16Array(b, o + q.p, q.n * 4), at = (a, t) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), t, 0, true);
    // a posição vira metro na própria malha: colisor, sombra e recorte de câmera leem a geometria sem saber da escala
    const F = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) F[i * 3 + k] = P[i * 4 + k] / 32767 * J.L; g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setAttribute('normal', at(new Int16Array(b, o + q.q, q.n * 4), 3)); g.setAttribute('aCor', at(new Uint8Array(b, o + q.c, q.n * 4), 4)); g.setAttribute('aP', at(new Uint8Array(b, o + q.a, q.n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(q.n < 65536 ? new Uint16Array(b, o + q.i, q.ni) : new Uint32Array(b, o + q.i, q.ni), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); A[q.nome] = g;
  } MOD[nome] = { G: A, EIXO: J.eixo }; placas();
}
const malha = (g, m, vidro) => { const x = new THREE.Mesh(g, m); x.receiveShadow = !vidro; if (vidro) x.renderOrder = 6; return x; };
// de perto e na rua quem faz sombra é a malha de longe, que não aparece: mesma silhueta por uma fração do custo
let mudo = null; const sombra = G => { const x = new THREE.Mesh(G.inteiro2, mudo ||= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.BackSide })); x.castShadow = true; x.renderOrder = -1; return x; };
export function mkCarro(nome, cor, sd = Math.random() * 9, { placa } = {}) {
  if (!MOD[nome]) throw Error('Frota.carrega() antes de mkCarro()'); const { G, EIXO } = MOD[nome], { ficha: S, lugares } = CARROS[nome], i = placa ?? Math.floor(sd * 997) % PLACAS.length, C = new THREE.Color(cor ?? S.cols[Math.floor(sd * 131) % S.cols.length]);
  const u = { uC: { value: C }, uBr: { value: 0 }, uHL: { value: 0 }, uRe: { value: 0 }, uMet: { value: S.metal?.includes(cor ?? C.getHex()) ? .62 : 0 }, uPi: { value: new THREE.Vector2() }, uDmg: { value: 0 }, uSi: { value: sd }, uIda: { value: (.25 + (sd * 7.3 % 1) * .5) * S.idade * 2 }, uPlaca: { value: new THREE.Vector4(i % PX / PX, 1 - ((i / PX | 0) + 1) / PY, 1 / PX, 1 / PY) }, uPlacas: { value: placas() } };
  const mp = mat(u, 'P'), mv = mat(u, 'V'), ml = mat(u, 'L'), g = new THREE.Group(), perto = new THREE.Group(), body = new THREE.Group(); g.name = nome;
  const dois = (a, b) => { const l = new THREE.LOD(); l.addLevel(a, 0); l.addLevel(b, NIVEL.detalhe, .08); return l; }, gr = n => { const x = new THREE.Group(); x.add(malha(G['corpo' + n], mp), malha(G['vidro' + n], mv, 1)); return x; }; body.add(dois(gr(0), gr(1)), sombra(G)); perto.add(body);
  // ordem das rodas igual à do jogo: dianteiras primeiro. children[0] gira em X, o grupo esterça em Y
  const wheels = [[1, EIXO.xd, EIXO.zd], [-1, EIXO.xd, EIXO.zd], [1, EIXO.xt, EIXO.zt], [-1, EIXO.xt, EIXO.zt]].map(([s, x, z]) => { const w = new THREE.Group(), l = dois(malha(G.roda0, mp), malha(G.roda1, mp)); if (s < 0) l.rotation.y = Math.PI; w.add(l); w.position.set(s * x, EIXO.r, z); w.r = EIXO.r; perto.add(w); return w; });
  const L = new THREE.LOD(), n1 = new THREE.Group(), n2 = new THREE.Group(); n1.add(malha(G.inteiro1, ml), malha(G.vidro1, mv, 1)); n2.add(malha(G.inteiro2, ml), malha(G.vidro2, mv, 1)); L.addLevel(perto, 0); L.addLevel(n1, NIVEL.rua, .06); L.addLevel(n2, NIVEL.longe, .06); g.add(L); n1.add(sombra(G)); n2.children[0].castShadow = true;
  return { g, body, wheels, u, S, type: nome, mats: [mp, mv, ml], perto, seat: lugares[0].em, lugares, hx: S.hx, hz: S.L / 2, h: S.h };
}
// ---------- reflexo da rua ----------
let cubo = null, alvo = null, pm = null, rt = null, face = 0;
export function reflexo(R, cena, p, esconde = [], tam = 128) {
  if (!cubo) { alvo = new THREE.WebGLCubeRenderTarget(tam, { type: THREE.HalfFloatType }); cubo = new THREE.CubeCamera(.3, 9000, alvo); pm = new THREE.PMREMGenerator(R); }
  if (cubo.coordinateSystem !== R.coordinateSystem) { cubo.coordinateSystem = R.coordinateSystem; cubo.updateCoordinateSystem(); }
  if (face === 0) { cubo.position.set(p.x, p.y + 1, p.z); cubo.updateMatrixWorld(true); } const vis = esconde.map(o => o.visible), velho = R.getRenderTarget(), sombra = R.shadowMap.autoUpdate; esconde.forEach(o => o.visible = false); R.shadowMap.autoUpdate = false;
  R.setRenderTarget(alvo, face); R.clear(); R.render(cena, cubo.children[face]); esconde.forEach((o, i) => o.visible = vis[i]); R.shadowMap.autoUpdate = sombra; face = (face + 1) % 6;
  if (face === 0) { rt = pm.fromCubemap(alvo.texture, rt); envI = 1.1 * cena.environmentIntensity; const nova = !env; env = rt.texture; for (const w of refs) { const m = w.deref(); if (!m) { refs.delete(w); continue; } m.envMapIntensity = envI; if (nova || m.envMap !== env) { m.envMap = env; m.needsUpdate = true; } } } R.setRenderTarget(velho); return face === 0;
}
