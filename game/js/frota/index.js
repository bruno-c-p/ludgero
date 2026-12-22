// Carros do jogo, modelados por código em pipeline/frota (npm run assa grava data/frota/<nome>.bin). A lista está em catalogo.js.
//   await Frota.carrega();                       no carregamento: só o Fusca, que está em toda rua. Os outros são baixados quando o primeiro aparece
//   Frota.pede('gol', 1)                         baixa já, na frente da fila (o jogador vai ver de perto); a promessa cumpre quando o modelo está na cena
//   const m = Frota.mkCarro('gol', cor, semente);  mesmo formato que mkCar devolve: { g, body, wheels, u, S, mats, perto, seat, hx, hz, h }
//   Frota.reflexo(R, cena, pos, [grupos]);       uma face da rua por chamada; a cada seis, troca o reflexo da lataria
import { THREE, U, hook } from '../core.js'; import { FROTA } from './catalogo.js'; import { vulto, vazia } from './vulto.js';
export { FROTA, daRua, eMoto } from './catalogo.js';
export const NIVEL = { detalhe: 7, rua: 27, longe: 70 }; // metros em que cada malha cede a vez à mais leve
const VP = 'attribute vec4 aP; varying vec4 vP; varying vec3 vCar; varying vec4 vCor;', VB = 'vP=aP; vCar=position; vCor=aCor;';
const FP = `varying vec4 vP; varying vec3 vCar; varying vec4 vCor; uniform vec3 uC; uniform float uBr,uHL,uRe,uDmg,uSi,uIda,uMet; uniform vec2 uPi; uniform vec3 uLcd; uniform vec4 uPlaca; uniform sampler2D uPlacas;
float R=.5,Me=0.,CC=0.; vec3 Em=vec3(0.);
float ch_(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float cn_(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch_(i),ch_(i+vec3(1,0,0)),f.x),mix(ch_(i+vec3(0,1,0)),ch_(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch_(i+vec3(0,0,1)),ch_(i+vec3(1,0,1)),f.x),mix(ch_(i+vec3(0,1,1)),ch_(i+vec3(1,1,1)),f.x),f.y),f.z);}
// painel digital da moto: velocidade, barra de giro e o N do ponto morto. uLcd = km/h, giro 0..1, ligado
float sg_(vec2 p,vec2 a,vec2 b){ vec2 d=abs(p-(a+b)*.5)-abs(b-a)*.5-.075; return step(max(d.x,d.y),0.); }
float dg_(vec2 p,int n){ int m[10]=int[10](119,36,93,109,46,107,123,37,127,111); int b=m[n]; float s=0.; if((b&1)>0)s+=sg_(p,vec2(.2,.92),vec2(.8,.92)); if((b&2)>0)s+=sg_(p,vec2(.1,.58),vec2(.1,.84)); if((b&4)>0)s+=sg_(p,vec2(.9,.58),vec2(.9,.84)); if((b&8)>0)s+=sg_(p,vec2(.2,.5),vec2(.8,.5)); if((b&16)>0)s+=sg_(p,vec2(.1,.16),vec2(.1,.42)); if((b&32)>0)s+=sg_(p,vec2(.9,.16),vec2(.9,.42)); if((b&64)>0)s+=sg_(p,vec2(.2,.08),vec2(.8,.08)); return min(s,1.); }
vec3 lcd_(vec2 p){ float s=0.; int v=int(clamp(uLcd.x,0.,199.)+.5); for(int i=0;i<3;i++){ int d=v; for(int j=0;j<i;j++)d/=10; if(i>0&&d==0)break; vec2 q=(p-vec2(.80-float(i)*.17,.18))/vec2(.13,.50); if(q.x>-.05&&q.x<1.05&&q.y>0.&&q.y<1.) s=dg_(q,d%10); } float g=(p.x-.06)/.86*20.; if(p.y>.80&&p.y<.85+.08*p.x&&fract(g)<.7&&g>0.&&g<20.) s=g<uLcd.y*20.?1.:.12; vec3 c=vec3(.55,.62,.60)*s; if(uLcd.x<.8){ vec2 q=(p-vec2(.10,.25))/vec2(.08,.32); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) c+=vec3(.05,.8,.15)*max(max(step(q.x,.24),step(.76,q.x)),step(abs(q.x+q.y-1.),.2)); } return c*uLcd.z; }
`;
// tipos: 0 comum, 1 pintura, 2 farol, 3 lanterna, 4 pisca, 5 mostrador, 6 roda, 7 placa, 8 lente, 9 ré, 10 refletor atrás de lente frisada, 11 painel digital, 12 mostrador claro desenhado pela posição na peça
const FC = `int kd=int(vP.w*255.+.5); vec3 c=pow(vCor.rgb,vec3(2.2)); R=vP.x; Me=vP.y; CC=vP.z; float n_=cn_(vCar*7.+uSi)*.55+cn_(vCar*23.+uSi)*.30+cn_(vCar*90.)*.15;
if(kd==1){ c=uC*(1.+uMet*(.35+(ch_(floor(vCar*900.))-.5)*.5)); Me=uMet; R=mix(R,.30,uMet); float e=cn_(vec3(vCar.x*60.,vCar.y*4.,vCar.z*60.)); float s=(smoothstep(.60,.24,vCar.y+n_*.2-.06)*.6+smoothstep(.55,.9,e)*.04+n_*.04)*uIda; c=mix(c,vec3(.23,.165,.115)*(.75+n_*.4),s); R=mix(R,.95,s); CC*=1.-s*.95;
  if(uDmg>.02){ float k=cn_(vCar*vec3(5.,34.,5.)+uSi*3.)*.62+cn_(vCar*vec3(26.,90.,26.))*.38, z=cn_(vCar*2.1+uSi*5.), a=smoothstep(.0,.05,k-(.80-uDmg*.22*z*1.6)); c=mix(c,vec3(.16,.155,.15),a*.8); R=mix(R,.7,a); CC*=1.-a; c*=1.-uDmg*.25*n_; } }
else if(kd==6){ float s=(.03+n_*n_*.13)*uIda*1.8; c=mix(c,vec3(.16,.145,.13)*(.75+n_*.4),s); R=mix(R,.95,s); }
else if(kd==7){ vec3 t=texture2D(uPlacas,uPlaca.xy+vCor.xy*uPlaca.zw).rgb; c=t; Em+=t*uHL*.10*step(vCar.z,0.); }
else if(kd==2) Em+=vec3(1.,.90,.72)*uHL*2.2;
else if(kd==10){ float s=abs(fract(vCar.x*118.)*2.-1.), t=abs(fract((vCar.y-.7)*24.)*2.-1.); c*=.68+.32*smoothstep(.1,.9,s)*(.75+.25*t); R=.16+.3*s; Em+=vec3(1.,.90,.72)*uHL*(1.2+1.6*s); }
else if(kd==8) Em+=vec3(1.,.92,.78)*uHL*5.;
else if(kd==3) Em+=vec3(1.,.012,.006)*(.03+uHL*.5+uBr*2.2);
else if(kd==11){ vec3 t=lcd_(vCor.xy); c=vec3(.018,.022,.022)+t*.35; Em+=t*(.22+uHL*.25); }
else if(kd==9) Em+=vec3(1.,.96,.9)*uRe*2.;
else if(kd==5){ vec2 d=vec2(.07*sign(vCar.x-.335)-vCar.x+.335,(vCar.y-.932)*1.05); float q=length(d),a=atan(d.x,-d.y),k=abs(a), t=step(.62,k)*step(.0215,q)*step(q,.0285)*step(.6,abs(fract(a*3.183)*2.-1.)), pt=step(abs(d.x*.6-d.y*.8),.0012)*step(d.x*.8+d.y*.6,.004)*step(q,.024); c=mix(vec3(.012),vec3(.8),t); c=mix(c,vec3(.8,.12,.02),pt); Em+=c*uHL*.6; }
else if(kd==12){ vec2 d=vCor.xy*2.-1.; float q=length(d),a=atan(d.x,-d.y),k=abs(a),m=step(.62,k), g1=step(.70,q)*step(q,.90)*step(.72,abs(fract(a*4.775+.5)*2.-1.)), g2=step(.80,q)*step(q,.90)*step(.6,abs(fract(a*19.1+.5)*2.-1.)), pt=step(abs(d.x*.6-d.y*.8),.035)*step(d.x*.8+d.y*.6,.12)*step(q,.80); c=mix(vec3(.62,.62,.59),vec3(.03),m*max(g1,g2)); c=mix(c,vec3(.75,.04,.02),max(pt,step(q,.11))); c=mix(c,vec3(.05),step(.94,q)); Em+=mix(vec3(1.,.20,.04),c,.35)*step(q,.94)*uHL*.35*c.r; }
else if(kd==4) Em+=vec3(1.,.30,.02)*(.03+(vCar.x>0.?uPi.x:uPi.y)*6.);
if(uWet>.01&&kd<7) R=mix(R,min(R,.22),uWet*.7);
diffuseColor.rgb=c;`;
const refs = new Set(); let env = null, envI = 1.15;
export function mat(u, tipo) {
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
// As geometrias de cada veículo são objetos fixos, criados com o vulto; quando o .bin chega, só o conteúdo muda. Todo carro que já está na cena troca junto.
const MOD = {}, VEM = {}, PRONTO = new Set(), fila = []; let baixando = 0; const dorme = ms => new Promise(r => setTimeout(r, ms));
export const pecas = nome => MOD[nome] ||= vulto(FROTA[nome].ficha, FROTA[nome].moto);
export const peca = (nome, parte) => pecas(nome)[parte] ||= vazia();
export const tem = nome => PRONTO.has(nome);
export const carrega = todos => Promise.all((todos ? Object.keys(FROTA) : ['fusca']).map(k => pede(k, 1, 1)));
export const quieto = () => Promise.all(Object.values(VEM).map(v => v.p)); // nada mais por chegar
// um de cada vez, para não disputar a rede com o resto; quem tem pressa não espera a fila. severo = falha vira erro em vez de nova tentativa
export function pede(nome, pressa = 0, severo = 0) {
  let v = VEM[nome]; if (!v) { v = VEM[nome] = { nome }; v.p = new Promise((ok, erro) => { v.ok = ok; v.erro = erro; }); fila.push(v); }
  if (pressa && fila.includes(v)) { fila.splice(fila.indexOf(v), 1); traz(v, severo); } else anda(); return v.p;
}
async function anda() { if (baixando || !fila.length) return; baixando = 1; await traz(fila.shift()); baixando = 0; anda(); }
async function traz(v, severo) {
  for (let n = 0; ; n++) try { await baixa(v.nome); PRONTO.add(v.nome); v.ok(); return; } catch (e) { if (severo) { delete VEM[v.nome]; v.erro(e); return; } console.warn('frota: ' + e.message); if (n > 5) { delete VEM[v.nome]; v.ok(); return; } await dorme(3000 * 2 ** n); }
}
async function baixa(nome) {
  const url = new URL(`../../data/frota/${nome}.bin`, import.meta.url), r = await fetch(url); if (!r.ok) throw Error(nome + '.bin: ' + r.status); const z = await r.arrayBuffer(), gz = new Uint8Array(z, 0, 2), b = gz[0] === 31 && gz[1] === 139 ? await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : z, n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, A = [];
  const at = (a, t) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(a, 4), t, 0, true);
  for (const q of J.pecas) {
    const g = new THREE.BufferGeometry(), P = new Int16Array(b, o + q.p, q.n * 4);
    // a posição vira metro na própria malha: colisor, sombra e recorte de câmera leem a geometria sem saber da escala
    const F = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) F[i * 3 + k] = P[i * 4 + k] / 32767 * J.L; g.setAttribute('position', new THREE.BufferAttribute(F, 3)); g.setAttribute('normal', at(new Int16Array(b, o + q.q, q.n * 4), 3)); g.setAttribute('aCor', at(new Uint8Array(b, o + q.c, q.n * 4), 4)); g.setAttribute('aP', at(new Uint8Array(b, o + q.a, q.n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(q.n < 65536 ? new Uint16Array(b, o + q.i, q.ni) : new Uint32Array(b, o + q.i, q.ni), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); A.push([q.nome, g]); await dorme(0); // uma peça por vez, para o jogo não engasgar
  }
  for (const [parte, n] of A) { const g = peca(nome, parte); g.dispose(); for (const k in n.attributes) g.setAttribute(k, n.attributes[k]); g.setIndex(n.index); g.boundingSphere = n.boundingSphere; g.boundingBox = n.boundingBox; } // tudo de uma vez: meio vulto, meio carro ficaria pior
}
export const malha = (g, m, vidro) => { const x = new THREE.Mesh(g, m); x.receiveShadow = !vidro; if (vidro) x.renderOrder = 6; return x; };
// de perto e na rua quem faz sombra é a malha de longe, que não aparece: mesma silhueta por uma fração do custo
let mudo = null; export const sombra = G => { const x = new THREE.Mesh(G.inteiro2 ||= vazia(), mudo ||= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.BackSide })); x.castShadow = true; x.renderOrder = -1; return x; };
// cor, semente, luzes e placa de um veículo; é o u que mat() recebe
export function uniformes(S, cor, sd = 0, placa) {
  const i = placa ?? Math.floor(sd * 997) % PLACAS.length, C = new THREE.Color(cor ?? S.cols[Math.floor(sd * 131) % S.cols.length]);
  return { uC: { value: C }, uBr: { value: 0 }, uHL: { value: 0 }, uRe: { value: 0 }, uMet: { value: S.metal?.includes(cor ?? C.getHex()) ? .62 : 0 }, uPi: { value: new THREE.Vector2() }, uDmg: { value: 0 }, uSi: { value: sd }, uIda: { value: (.25 + (sd * 7.3 % 1) * .5) * S.idade * 2 }, uPlaca: { value: new THREE.Vector4(i % PX / PX, 1 - ((i / PX | 0) + 1) / PY, 1 / PX, 1 / PY) }, uPlacas: { value: placas() } };
}
// quem monta veículo de duas rodas (moto: 1 no catálogo) se registra aqui: MONTA.duas = (nome, cor, semente) => mesmo formato de duasRodas em cars.js, com moto: 1
export const MONTA = {};
export function mkCarro(nome, cor, sd = Math.random() * 9, { placa } = {}) {
  if (!PRONTO.has(nome)) pede(nome); const G = pecas(nome), { ficha: S, lugares } = FROTA[nome], [xd, xt] = S.eixo, zt = S.zf - S.wb;
  const u = uniformes(S, cor, sd, placa);
  const mp = mat(u, 'P'), mv = mat(u, 'V'), ml = mat(u, 'L'), g = new THREE.Group(), perto = new THREE.Group(), body = new THREE.Group(); g.name = nome;
  const dois = (a, b) => { const l = new THREE.LOD(); l.addLevel(a, 0); l.addLevel(b, NIVEL.detalhe, .08); return l; }, gr = n => { const x = new THREE.Group(); x.add(malha(G['corpo' + n], mp), malha(G['vidro' + n], mv, 1)); return x; }; body.add(dois(gr(0), gr(1)), sombra(G)); perto.add(body);
  // ordem das rodas igual à do jogo: dianteiras primeiro. children[0] gira em X, o grupo esterça em Y
  const wheels = [[1, xd, S.zf], [-1, xd, S.zf], [1, xt, zt], [-1, xt, zt]].map(([s, x, z]) => { const w = new THREE.Group(), l = dois(malha(G.roda0, mp), malha(G.roda1, mp)); if (s < 0) l.rotation.y = Math.PI; w.add(l); w.position.set(s * x, S.r, z); w.r = S.r; perto.add(w); return w; });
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
