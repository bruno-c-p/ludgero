// O que a lataria reflete: uma rua de mentira em volta do carro (céu da hora, casas e árvores no horizonte, asfalto com guia, postes acesos de noite).
// É um mapa só, pequeno, igual para todos os veículos, refeito junto com o céu: por quadro não custa nada.
//   const m = comRua(material)      liga o reflexo num material padrão ou físico; daí em diante ele acompanha a hora sozinho
import { THREE, solta } from '../core.js';
const usam = new Set(); let env = null, forca = 1, cena = null, cubo, alvo, pm, chao, anel, luzes;
const poe = m => { m.envMapIntensity = forca * (m.userData.reflexo ?? 1); if (m.envMap !== env) { m.envMap = env; m.needsUpdate = true; } };
// GLSL do gancho `fl`: de dia o ambiente do jogo é mais fraco que o céu de verdade; no brilho a força volta, senão a pintura parece plástico
export const BRILHO = `{ float br_=mix(1.6,1.,uNight); reflectedLight.indirectSpecular*=br_;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=br_;
#endif
}`;
export function comRua(m, k = 1) { m.userData.reflexo = k; usam.add(new WeakRef(m)); if (env) poe(m); return m; }
// casas, muros, árvores e postes recortados contra o céu; vermelho = tijolo ou telha, verde = copa, azul = janela
function silhueta() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, paredes = ['#d8d2c4', '#c9b79c', '#b9b4aa', '#cfa27e', '#a9b3a4', '#e2dfd6', '#9c8f80'];
  for (let x = 0; x < 2048;) { const w = 60 + r() * 130, t = r(); // a rua corre no eixo z: nas pontas o horizonte abre
    const a = x / 2048 * 6.2832, aberto = Math.pow(Math.abs(Math.cos(a)), 6), h = (45 + r() * 75) * (1 - .72 * aberto), y = 256 - h;
    if (t < .68) { g.fillStyle = paredes[r() * 7 | 0]; g.fillRect(x, y, w, h); g.fillStyle = r() < .6 ? '#8e4a30' : '#77736c'; g.beginPath(); g.moveTo(x - 5, y + 2); g.lineTo(x + w * .5, y - 8 - r() * 16 * (1 - aberto)); g.lineTo(x + w + 5, y + 2); g.fill(); g.fillStyle = '#20262b'; for (let i = 12; i < w - 18; i += 30) if (h > 40) g.fillRect(x + i, y + h * .32, 15, h * .26); }
    else { g.fillStyle = '#6d6a62'; g.fillRect(x, 256 - h * .35, w, h * .35); g.fillStyle = '#2f4a22'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x + r() * w, y + h * (.05 + r() * .4), h * (.16 + r() * .14), 0, 7); g.fill(); } }
    if (r() < .35) { g.fillStyle = '#5d5a54'; g.fillRect(x + w * .1, 70, 5, 186); } x += w * (.92 + r() * .3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return solta(t);
}
function monta(R, ceu, tam) {
  cena = new THREE.Scene(); const d = new THREE.Mesh(ceu.geometry, ceu.material); d.frustumCulled = false; d.renderOrder = -2; cena.add(d);
  const V = 'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', u = { uS: { value: new THREE.Vector3() }, uL: { value: new THREE.Color() }, uA: { value: new THREE.Color() }, uN: { value: 0 }, t: { value: silhueta() } }, mat = (f, o) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec3 vW;varying vec2 vU;uniform vec3 uS,uL,uA;uniform float uN;uniform sampler2D t;' + f, side: THREE.DoubleSide, ...o });
  anel = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 6, 64, 1, true).translate(0, 1.9, 0), mat(`void main(){vec4 c=texture2D(t,vU);if(c.a<.5)discard;vec2 n=-normalize(vW.xz);float jan=step(c.r,.03)*step(.4,fract(sin(floor(vU.x*70.)*91.7)*437.5));
    vec3 e=(uA+uL*max(dot(n,uS.xz),0.)*.318)*.5;gl_FragColor=vec4(c.rgb*e+jan*uN*vec3(.55,.34,.13)+c.rgb*uN*vec3(.05,.035,.018)*smoothstep(8.,0.,vW.y),1.);}`)); anel.renderOrder = 1;
  chao = new THREE.Mesh(new THREE.CircleGeometry(17, 48).rotateX(-Math.PI / 2).translate(0, -.75, 0), mat(`void main(){float x=abs(vW.x),r=length(vW.xz);vec3 c=mix(vec3(.115,.112,.108),vec3(.36,.35,.32),smoothstep(3.9,4.1,x));c=mix(c,vec3(.17,.18,.12),smoothstep(6.3,6.7,x));c*=.85+.3*step(.5,fract(vW.z*.23))*step(3.9,x);
    c=mix(c,vec3(.62),step(abs(x-1.9),.07)*step(.45,fract(vW.z*.16)));float s=smoothstep(.6,2.3,r);gl_FragColor=vec4(c*(uL*max(uS.y,0.)*.318+uA)*mix(.08,.62,s)+c*uN*vec3(.12,.085,.045),1.);}`)); chao.renderOrder = 2;
  luzes = new THREE.Group(); for (const [x, y, z, k] of [[-5, 5.2, 4, 1], [5, 5.4, -5, 1], [-5, 5.4, -13, .8], [5, 5.2, 14, .8], [-9, 1.6, 1, .5], [9, 1.7, 5, .5]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(k > .6 ? .2 : .8, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .80, .52).multiplyScalar(k > .6 ? 5 * k : .10) })); m.position.set(x, y, z); m.renderOrder = 3; luzes.add(m); } cena.add(anel, chao, luzes);
  alvo = new THREE.WebGLCubeRenderTarget(tam, { type: THREE.HalfFloatType }); cubo = new THREE.CubeCamera(.1, 200, alvo); pm = new THREE.PMREMGenerator(R);
}
// ceu: a abóbada que o mapa de ambiente já usa; sol (direção), luz (cor vezes força), alto (cor do céu), noite de 0 a 1, brilho = environmentIntensity da cena
export function refazRua(R, ceu, sol, luz, alto, noite, brilho, tam = 256) {
  if (!cena) { const v = R.getRenderTarget(); monta(R, ceu, tam); cubo.update(R, cena); R.setRenderTarget(v); } /* a primeira volta sai com as luzes da noite: elas estreavam com o jogo andando, ao anoitecer */ const u = anel.material.uniforms; u.uS.value.copy(sol); u.uL.value.copy(luz); u.uA.value.copy(alto).multiplyScalar(.55); u.uN.value = noite; luzes.visible = noite > .3;
  const v = R.getRenderTarget(), x = R.xr.enabled; cubo.update(R, cena); const rt = pm.fromCubemap(alvo.texture, env ? pm.meu : null); pm.meu = rt; env = rt.texture; R.setRenderTarget(v); R.xr.enabled = x; brilhoRua(brilho);
}
export function brilhoRua(b) { forca = b; for (const w of usam) { const m = w.deref(); m ? poe(m) : usam.delete(w); } }
