import { THREE, solta } from '../core.js';
const used = new Set(); let env = null, force = 1, scene = null, cubo, target, pm, ground, ring, lights;
const put = m => { m.envMapIntensity = force * (m.userData.reflexo ?? 1); if (m.envMap !== env) { m.envMap = env; m.needsUpdate = true; } };
export const SHINE = `{ float br_=mix(1.6,1.,uNight); reflectedLight.indirectSpecular*=br_;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=br_;
#endif
}`;
export function withStreet(m, k = 1) { m.userData.reflexo = k; used.add(new WeakRef(m)); if (env) put(m); return m; }
function silhueta() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, walls = ['#d8d2c4', '#c9b79c', '#b9b4aa', '#cfa27e', '#a9b3a4', '#e2dfd6', '#9c8f80'];
  for (let x = 0; x < 2048;) { const w = 60 + r() * 130, t = r();
    const a = x / 2048 * 6.2832, opened = Math.pow(Math.abs(Math.cos(a)), 6), h = (45 + r() * 75) * (1 - .72 * opened), y = 256 - h;
    if (t < .68) { g.fillStyle = walls[r() * 7 | 0]; g.fillRect(x, y, w, h); g.fillStyle = r() < .6 ? '#8e4a30' : '#77736c'; g.beginPath(); g.moveTo(x - 5, y + 2); g.lineTo(x + w * .5, y - 8 - r() * 16 * (1 - opened)); g.lineTo(x + w + 5, y + 2); g.fill(); g.fillStyle = '#20262b'; for (let i = 12; i < w - 18; i += 30) if (h > 40) g.fillRect(x + i, y + h * .32, 15, h * .26); }
    else { g.fillStyle = '#6d6a62'; g.fillRect(x, 256 - h * .35, w, h * .35); g.fillStyle = '#2f4a22'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x + r() * w, y + h * (.05 + r() * .4), h * (.16 + r() * .14), 0, 7); g.fill(); } }
    if (r() < .35) { g.fillStyle = '#5d5a54'; g.fillRect(x + w * .1, 70, 5, 186); } x += w * (.92 + r() * .3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return solta(t);
}
function build(R, sky, size) {
  scene = new THREE.Scene(); const d = new THREE.Mesh(sky.geometry, sky.material); d.frustumCulled = false; d.renderOrder = -2; scene.add(d);
  const V = 'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', u = { uS: { value: new THREE.Vector3() }, uL: { value: new THREE.Color() }, uA: { value: new THREE.Color() }, uN: { value: 0 }, t: { value: silhueta() } }, mat = (f, o) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'varying vec3 vW;varying vec2 vU;uniform vec3 uS,uL,uA;uniform float uN;uniform sampler2D t;' + f, side: THREE.DoubleSide, ...o });
  ring = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 6, 64, 1, true).translate(0, 1.9, 0), mat(`void main(){vec4 c=texture2D(t,vU);if(c.a<.5)discard;vec2 n=-normalize(vW.xz);float jan=step(c.r,.03)*step(.4,fract(sin(floor(vU.x*70.)*91.7)*437.5));
    vec3 e=(uA+uL*max(dot(n,uS.xz),0.)*.318)*.5;gl_FragColor=vec4(c.rgb*e+jan*uN*vec3(.55,.34,.13)+c.rgb*uN*vec3(.05,.035,.018)*smoothstep(8.,0.,vW.y),1.);}`)); ring.renderOrder = 1;
  ground = new THREE.Mesh(new THREE.CircleGeometry(17, 48).rotateX(-Math.PI / 2).translate(0, -.75, 0), mat(`void main(){float x=abs(vW.x),r=length(vW.xz);vec3 c=mix(vec3(.115,.112,.108),vec3(.36,.35,.32),smoothstep(3.9,4.1,x));c=mix(c,vec3(.17,.18,.12),smoothstep(6.3,6.7,x));c*=.85+.3*step(.5,fract(vW.z*.23))*step(3.9,x);
    c=mix(c,vec3(.62),step(abs(x-1.9),.07)*step(.45,fract(vW.z*.16)));float s=smoothstep(.6,2.3,r);gl_FragColor=vec4(c*(uL*max(uS.y,0.)*.318+uA)*mix(.08,.62,s)+c*uN*vec3(.12,.085,.045),1.);}`)); ground.renderOrder = 2;
  lights = new THREE.Group(); for (const [x, y, z, k] of [[-5, 5.2, 4, 1], [5, 5.4, -5, 1], [-5, 5.4, -13, .8], [5, 5.2, 14, .8], [-9, 1.6, 1, .5], [9, 1.7, 5, .5]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(k > .6 ? .2 : .8, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .80, .52).multiplyScalar(k > .6 ? 5 * k : .10) })); m.position.set(x, y, z); m.renderOrder = 3; lights.add(m); } scene.add(ring, ground, lights);
  target = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType }); cubo = new THREE.CubeCamera(.1, 200, target); pm = new THREE.PMREMGenerator(R);
}
export function rebuildStreet(R, sky, sun, light, high, night, shine, size = 256) {
  if (!scene) { const v = R.getRenderTarget(); build(R, sky, size); cubo.update(R, scene); R.setRenderTarget(v); } const u = ring.material.uniforms; u.uS.value.copy(sun); u.uL.value.copy(light); u.uA.value.copy(high).multiplyScalar(.55); u.uN.value = night; lights.visible = night > .3;
  const v = R.getRenderTarget(), x = R.xr.enabled; cubo.update(R, scene); const rt = pm.fromCubemap(target.texture, env ? pm.ownTarget : null); pm.ownTarget = rt; env = rt.texture; R.setRenderTarget(v); R.xr.enabled = x; setStreetShine(shine);
}
export function setStreetShine(b) { force = b; for (const w of used) { const m = w.deref(); m ? put(m) : used.delete(w); } }
