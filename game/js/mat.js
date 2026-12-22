// Materiais escaneados (CC0, ver LICENCAS.csv): duas pilhas de texturas que todo o chão, as paredes e os troncos usam.
// uPm: cor + rugosidade. uPn: normal x e y, oclusão e altura. Quem monta é pipeline/materiais.py.
import { THREE, U } from './core.js';
export let MAT = null; let PILHA = [];
const V = 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
// cada imagem traz, de cima para baixo, cor, normal x, normal y, altura e (rugosidade | oclusão)
const F = `varying vec2 u; uniform sampler2D t; uniform float k; const float H=4.5; vec3 li(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec4 pl(float i){ return texture2D(t,vec2(u.x,(i+clamp(u.y,.0005,.9995))/H)); } float me(float x){ return texture2D(t,vec2(x+clamp(u.x,.001,.999)*.5,(4.+clamp(u.y,.002,.998)*.5)/H)).g; }
void main(){ gl_FragColor=k<.5?vec4(li(pl(0.).rgb),me(0.)):vec4(pl(1.).g,pl(2.).g,me(.5),pl(3.).g); }`;
// as imagens seguem em segundo plano: .lista resolve quando os shaders já podem ser montados, a promessa toda quando as texturas estão na placa
export function carregaMateriais(R, Q, aniso, passo) { let ok; const lista = new Promise(r => ok = r), p = carrega(R, Q, aniso, passo, ok); p.lista = Promise.race([lista, p]); return p; }
async function carrega(R, Q, aniso, passo, ok) {
  const M = await (await fetch('./mat/mat.json')).json(), n = Q > 1 ? 1024 : 512, L = M.length, mk = s => { const t = new THREE.WebGLArrayRenderTarget(n, n, L, { depthBuffer: false, format: THREE.RGBAFormat, type: THREE.UnsignedByteType, colorSpace: s ? THREE.SRGBColorSpace : THREE.NoColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: aniso }); t.texture.generateMipmaps = false; return t; };
  const A = mk(1), B = mk(0), u = { t: { value: null }, k: { value: 0 } }, mt = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: u, depthTest: false, depthWrite: false }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mt), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1); q.frustumCulled = false; sc.add(q);
  if (!U.uPm.value) { U.uPm.value = A.texture; U.uPn.value = B.texture; } MAT = M; ok(); // na troca de qualidade a pilha antiga fica até a nova estar completa
  const im = M.map((_, i) => fetch(`./mat/${Q > 1 ? '' : 'm/'}${String(i).padStart(2, '0')}.webp`).then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })));
  for (let i = 0; i < L; i++) {
    const b = await im[i], t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; u.t.value = t;
    [A, B].forEach((T, k) => { u.k.value = k; T.texture.generateMipmaps = i === L - 1; R.setRenderTarget(T, i); R.render(sc, cam); }); R.setRenderTarget(null); t.dispose(); b.close(); passo && passo();
  }
  mt.dispose(); q.geometry.dispose(); PILHA.forEach(t => t.dispose()); PILHA = [A, B]; U.uPm.value = A.texture; U.uPn.value = B.texture; return M;
}
const f = x => x.toFixed(4);
// GLSL: esc(camada, metros) enche mA e mB; rel(camada) devolve a cor dividida pela média, para pintar com a cor do lugar
export const glsl = () => `uniform highp sampler2DArray uPm,uPn; const vec2 MS[${MAT.length}]=vec2[](${MAT.map(m => `vec2(${f(1 / m[1])},${f(1 / m[2])})`)}); const vec3 MC[${MAT.length}]=vec3[](${MAT.map(m => `vec3(${m.slice(3).map(f)})`)});
vec4 mA,mB; void esc(int l,vec2 p){ vec3 q=vec3(p*MS[l],float(l)); mA=texture(uPm,q); mB=texture(uPn,q); }
// a mesma coisa sem repetição visível: duas amostras deslocadas, trocadas por ruído
void escR(int l,vec2 p){ vec2 q=p*MS[l],dx=dFdx(q),dy=dFdy(q); float k=texture2D(uNoise,p*.017).r*9.,i=floor(k),h=k-i; vec2 a=fract(sin(vec2(i*3.1+1.,i*7.7+2.))*437.5),b=fract(sin(vec2(i*3.1+4.1,i*7.7+9.7))*437.5); float L=float(l);
  vec4 a1=textureGrad(uPm,vec3(q+a,L),dx,dy),a2=textureGrad(uPm,vec3(q+b,L),dx,dy),b1=textureGrad(uPn,vec3(q+a,L),dx,dy),b2=textureGrad(uPn,vec3(q+b,L),dx,dy); float w=smoothstep(.25,.75,h+(b2.a-b1.a)*.35); mA=mix(a1,a2,w); mB=mix(b1,b2,w); }
vec3 rel(int l){ return mA.rgb/MC[l]; }
// normal do mapa na direção das coordenadas uv da própria malha
vec3 nmap(vec3 n,vec2 uv,vec2 m){ vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition); vec2 ux=dFdx(uv),uy=dFdy(uv); vec3 a=cross(py,n),b=cross(n,px),T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y; float d=max(dot(T,T),dot(B,B)); return d<=0.?n:normalize(n+(T*m.x+B*m.y)*inversesqrt(d)); }
`;
