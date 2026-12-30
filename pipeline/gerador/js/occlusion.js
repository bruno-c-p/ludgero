import { THREE } from './core.js';
const COL = 160, LN = Math.log(4e4 / .05), STEP = LN / 65535, Z = new Float32Array(65536).map((_, i) => .05 * Math.exp(i * STEP)); Z[65535] = 1e9;
const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), OLD = 12;
class Reading {
  constructor(R) {
    this.R = R; this.gl = R.getContext(); this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.fila = []; this.livre = [];
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { t: { value: null }, uS: { value: 1 }, uM: { value: new THREE.Vector2() }, uP: { value: new THREE.Vector3() } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `precision highp float;uniform highp sampler2D t;uniform int uS;uniform vec2 uM;uniform vec3 uP;
      vec2 poe(float v){v=clamp(v,0.,65535.);float a=floor(v/256.);return vec2(a,v-a*256.)/255.;}
      void main(){ivec2 o=ivec2(gl_FragCoord.xy)*uS,m=ivec2(uM)-1;float a=1e9,b=-1e9;for(int y=0;y<uS;y++)for(int x=0;x<uS;x++){float d=texelFetch(t,min(o+ivec2(x,y),m),0).r;a=min(a,d);b=max(b,d);}
        if(uP.z<.5){float c=a;a=1.-b;b=1.-c;}
        vec2 z=uP.z>.5?uP.y/max(vec2(a,b)+uP.x,1e-9):uP.y/max(vec2(a,b)*2.-1.+uP.x,vec2(1e-9));z=log(max(z,vec2(.05))/.05)/${STEP.toExponential(8)};gl_FragColor=vec4(poe(a<=0.?65535.:ceil(z.x)+1.),poe(floor(z.y)));}` });
    const o = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); o.frustumCulled = false; this.sc.add(o);
  }
  pede(prof, w, h, S, cam, info) {
    if (this.fila.length > 2) return; const { R, gl, rt } = this, nx = Math.ceil(w / S), ny = Math.ceil(h / S), u = this.m.uniforms, p = cam.projectionMatrix.elements; if (rt.width !== nx || rt.height !== ny) rt.setSize(nx, ny);
    u.t.value = prof; u.uS.value = S; u.uM.value.set(w, h); u.uP.value.set(p[10], p[14], R.capabilities.reversedDepthBuffer ? 1 : 0); const before = R.getRenderTarget(); R.setRenderTarget(rt); R.render(this.sc, this.cam);
    const n = nx * ny * 4, b = this.livre.pop() || { buf: gl.createBuffer(), n: 0 }; gl.bindBuffer(gl.PIXEL_PACK_BUFFER, b.buf); if (b.n !== n) { gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_READ); b.n = n; } gl.readPixels(0, 0, nx, ny, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    b.f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); b.info = info; info.nx = nx; info.ny = ny; this.fila.push(b); R.setRenderTarget(before);
  }
  onArrived() { const { gl, fila: queue } = this; let good = null; while (queue.length) { const b = queue[0]; const e = gl.clientWaitSync(b.f, 0, 0); if (e !== gl.ALREADY_SIGNALED && e !== gl.CONDITION_SATISFIED) break; queue.shift(); gl.deleteSync(b.f); b.f = null; if (good) this.livre.push(good); good = b; }
    if (!good) return null; const { info, n, buf } = good; info.d = this.d?.length === n ? this.d : (this.d = new Uint8Array(n)); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, info.d); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); this.livre.push(good); return info; }
}
let L = null, q = 0, asked = -9, I = null, valid = false, made = null, until = 0, before = new THREE.Vector3(1e9), eye = null, NX = 0, NY = 0, distant, near, E, F, radius, list, levels = [], cx0, cx1, cy0, cy1; const PV = new Float64Array(16);
export const OCCLUSION = { liga: (new URLSearchParams(location.search).get('tapa') ?? '0') !== '0', testCount: 0, hiddenCount: 0, idade: 0, carros: () => [] };
export function storeDepth(R, prof, w, h, cam) { if (!OCCLUSION.liga || q - asked < 2) return; asked = q; L ||= new Reading(R); L.pede(prof, w, h, Math.max(2, Math.ceil(w / COL)), cam, { q, w, h, S: Math.max(2, Math.ceil(w / COL)), e: cam.position.clone(), vp: M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).clone(), f: cam.projectionMatrix.elements[5] * h / 2, carros: OCCLUSION.carros().map(v => [v, v.x, v.z]) }); }
export function prepareOcclusion(cam) {
  q++; valid = false; eye = null; OCCLUSION.testCount = OCCLUSION.hiddenCount = 0; if (!OCCLUSION.liga || !L) return; const n = L.onArrived(); if (n) { I = n; made = null; open(); } if (!I || q - I.q > OLD) return; OCCLUSION.idade = q - I.q;
  const e = cam.position, dx = e.x - I.e.x, dz = e.z - I.e.z, dl = Math.hypot(dx, e.y - I.e.y, dz); if (dl > 2.5) return; PV.set(I.vp.elements);
  M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); cx0 = cy0 = 1e9; cx1 = cy1 = -1e9; for (let i = 0; i < 4; i++) { V3.set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, .5).applyMatrix4(M4).sub(e); const { x, y, z } = V3, w = PV[3] * x + PV[7] * y + PV[11] * z; if (w <= 1e-6) return; const X = (PV[0] * x + PV[4] * y + PV[8] * z) / w, Y = (PV[1] * x + PV[5] * y + PV[9] * z) / w; cx0 = Math.min(cx0, X); cx1 = Math.max(cx1, X); cy0 = Math.min(cy0, Y); cy1 = Math.max(cy1, Y); }
  const step = Math.min(.6, e.distanceTo(before) * 1.3); before.copy(e); if (made !== I || dl > until || I.carros.some(c => Math.hypot(c[0].x - c[1], c[0].z - c[2]) > c[3])) { until = dl + step; stepBack(dl, dx, dz, step); rise(); made = I; } valid = true; eye = cam;
}
export const endOcclusion = () => { eye = null; };
function open() {
  const n = I.nx * I.ny; if (NX !== I.nx || NY !== I.ny) { NX = I.nx; NY = I.ny; distant = new Float32Array(n); near = new Float32Array(n); E = new Float32Array(n); F = new Float32Array(n); radius = new Uint8Array(n); list = new Int32Array(n); levels = []; for (let a = NX, b = NY; a > 1 || b > 1;) { a = a + 1 >> 1; b = b + 1 >> 1; levels.push([a, b, new Float32Array(a * b)]); } levels.unshift([NX, NY, E]); }
  const d = I.d; for (let i = 0, k = 0; i < n; i++, k += 4) { distant[i] = Z[d[k] * 256 + d[k + 1]]; near[i] = Z[d[k + 2] * 256 + d[k + 3]]; }
}
function stepBack(dl, dx, dz, step) {
  const n = NX * NY, k = I.f / I.S, MAX = 48; let m = 0; E.set(distant); const kd = (dl + step + .01) * k; for (let i = 0; i < n; i++) { const r = Math.min(MAX, kd / near[i] + .7 | 0); radius[i] = r; if (r > m) m = r; }
  if (m) setback(n); looseOnes(dl, dx, dz, k, MAX, step);
}
function setback(n) {
  for (let y = 0, i = 0; y < NY; y++) for (let x = 0; x < NX; x++, i++) { let r = radius[i]; if (x && radius[i - 1] > r + 1) r = radius[i - 1] - 1; if (y) { if (radius[i - NX] > r + 1) r = radius[i - NX] - 1; if (x && radius[i - NX - 1] > r + 1) r = radius[i - NX - 1] - 1; if (x < NX - 1 && radius[i - NX + 1] > r + 1) r = radius[i - NX + 1] - 1; } radius[i] = r; }
  for (let y = NY - 1, i = n - 1; y >= 0; y--) for (let x = NX - 1; x >= 0; x--, i--) { let r = radius[i]; if (x < NX - 1 && radius[i + 1] > r + 1) r = radius[i + 1] - 1; if (y < NY - 1) { if (radius[i + NX] > r + 1) r = radius[i + NX] - 1; if (x && radius[i + NX - 1] > r + 1) r = radius[i + NX - 1] - 1; if (x < NX - 1 && radius[i + NX + 1] > r + 1) r = radius[i + NX + 1] - 1; } radius[i] = r; }
  let q = 0; for (let i = 0; i < n; i++) if (radius[i]) list[q++] = i; for (let p = 1; q; p++) { for (let t = 0; t < q; t++) { const i = list[t], x = i % NX, a = x ? -1 : 0, b = x < NX - 1 ? 1 : 0, c = i >= NX ? -NX : 0, d = i < n - NX ? NX : 0; let v = E[i], w; if ((w = E[i + a]) > v) v = w; if ((w = E[i + b]) > v) v = w; if ((w = E[i + c]) > v) v = w; if ((w = E[i + d]) > v) v = w; if ((w = E[i + c + a]) > v) v = w; if ((w = E[i + c + b]) > v) v = w; if ((w = E[i + d + a]) > v) v = w; if ((w = E[i + d + b]) > v) v = w; F[t] = v; } let o = 0; for (let t = 0; t < q; t++) { const i = list[t]; E[i] = F[t]; if (radius[i] > p) list[o++] = i; } q = o; }
}
function looseOnes(dl, dx, dz, k, MAX, step) {
  for (const c of I.carros) { const [v, x, z] = c, mx = v.x - x, mz = v.z - z, m = Math.hypot(mx, mz), more = m / OCCLUSION.idade * 1.3; c[3] = .02; if (m < .02) continue; c[3] = m + more; const R = v.hz + .6, t = rectangle(x - R, v.y - .3, z - R, x + R, v.y + (v.m?.h || 2) + .4, z + R); if (!t) continue; const [a, b, y2, d, zm] = t, r = Math.min(MAX, (Math.hypot(mx - dx, mz - dz) + dl * .5 + step * 1.5 + more) * k / Math.max(.5, zm + R - v.hz) + 1.7 | 0); if (zm > 90) continue;
    const x0 = Math.max(0, a), x1 = Math.min(NX - 1, b), y0 = Math.max(0, y2), y1 = Math.min(NY - 1, d), z1 = zm + 2 * R + 1; for (let y = y0; y <= y1; y++) { let u = -1e9; for (let x = x0; x <= x1 + 1; x++) { const i = y * NX + x, theirs = x <= x1 && near[i] < z1 && distant[i] < z1; if (theirs) { if (x - u <= r) E[i] = 1e9; } else { for (let q = Math.max(x0, x - r); q < x; q++) if (near[y * NX + q] < z1) E[y * NX + q] = 1e9; u = x; } } }
  }
}
function rise() { for (let l = 1; l < levels.length; l++) { const [A, B, D] = levels[l], [a, b, d] = levels[l - 1]; for (let y = 0, i = 0; y < B; y++) { const o = y * 2 * a, u = y * 2 + 1 < b ? a : 0; for (let x = 0; x < A; x++, i++) { const j = o + x * 2, v = x * 2 + 1 < a ? 1 : 0; D[i] = Math.max(d[j], d[j + v], d[j + u], d[j + u + v]); } } } }
const RET = [0, 0, 0, 0, 0]; let rx0, rx1, ry0, ry1, rz;
const X4 = new Float64Array(4), Y4 = new Float64Array(4), W4 = new Float64Array(4);
function project(x0, y0, z0, x1, y1, z1) {
  const p = PV, a = x1 - x0, h = y1 - y0, b = z1 - z0, X = p[0] * x0 + p[4] * y0 + p[8] * z0 + p[12], Y = p[1] * x0 + p[5] * y0 + p[9] * z0 + p[13], W = p[3] * x0 + p[7] * y0 + p[11] * z0 + p[15], aX = p[0] * a, aY = p[1] * a, aW = p[3] * a, bX = p[8] * b, bY = p[9] * b, bW = p[11] * b, hX = p[4] * h, hY = p[5] * h, hW = p[7] * h;
  rz = W + (aW < 0 ? aW : 0) + (bW < 0 ? bW : 0) + (hW < 0 ? hW : 0); if (rz < .3) return false; X4[0] = X; Y4[0] = Y; W4[0] = W; X4[1] = X + aX; Y4[1] = Y + aY; W4[1] = W + aW; X4[2] = X + bX; Y4[2] = Y + bY; W4[2] = W + bW; X4[3] = X + aX + bX; Y4[3] = Y + aY + bY; W4[3] = W + aW + bW;
  rx0 = ry0 = 1e9; rx1 = ry1 = -1e9; for (let i = 0; i < 4; i++) { const u = X4[i], v = Y4[i], w = W4[i], k = 1 / w, l = 1 / (w + hW), A = u * k, B = v * k, C = (u + hX) * l, D = (v + hY) * l; if (A < rx0) rx0 = A; if (A > rx1) rx1 = A; if (C < rx0) rx0 = C; if (C > rx1) rx1 = C; if (B < ry0) ry0 = B; if (B > ry1) ry1 = B; if (D < ry0) ry0 = D; if (D > ry1) ry1 = D; } return true;
}
const lx = X => Math.floor((X * .5 + .5) * I.w / I.S), ly = Y => Math.floor((Y * .5 + .5) * I.h / I.S);
function rectangle(...c) { if (!project(...c)) return null; RET[0] = lx(rx0); RET[1] = lx(rx1); RET[2] = ly(ry0); RET[3] = ly(ry1); RET[4] = rz; return RET; }
export const isOccluding = cam => cam === eye;
export function isOccluded(cam, x0, y0, z0, x1, y1, z1) {
  if (cam !== eye) return false; OCCLUSION.testCount++; if (!project(x0, y0, z0, x1, y1, z1)) return false; const f = .02;
  const X0 = Math.max(rx0, cx0 - f), X1 = Math.min(rx1, cx1 + f), Y0 = Math.max(ry0, cy0 - f), Y1 = Math.min(ry1, cy1 + f); if (X0 > X1 || Y0 > Y1) return false;
  if (X0 < -1 && cx0 < -1.0005 || X1 > 1 && cx1 > 1.0005 || Y0 < -1 && cy0 < -1.0005 || Y1 > 1 && cy1 > 1.0005) return false;
  const z = rz * .997 - .06; let a = Math.max(0, lx(X0)), b = Math.min(NX - 1, lx(X1)), c = Math.max(0, ly(Y0)), d = Math.min(NY - 1, ly(Y1)), l = 0; while (b - a > 7 || d - c > 7) { a >>= 1; b >>= 1; c >>= 1; d >>= 1; l++; }
  const N = levels[l], A = N[0], D = N[2]; if (D[(c + d >> 1) * A + (a + b >> 1)] >= z) return false; for (let y = c; y <= d; y++) for (let i = y * A + a, e = y * A + b; i <= e; i++) if (D[i] >= z) return false; OCCLUSION.hiddenCount++; return true;
}
export function isBehind(cam, A, i, S) { if (S[i] > q) return false; const o = i * 6; if (isOccluded(cam, A[o], A[o + 1], A[o + 2], A[o + 3], A[o + 4], A[o + 5])) return true; S[i] = q + 4 + (i & 3); return false; }
