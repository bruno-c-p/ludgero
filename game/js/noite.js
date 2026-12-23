// Noite: cada poste e cada farol ilumina de verdade (direção, distância, brilho no molhado), sem luz dinâmica do three.
// Postes: um mapa de índices diz quais são os 4 postes mais próximos de cada ponto do chão. Faróis: os carros mais perto da câmera entram numa lista curta.
import { ponto } from './grau.js'; import { THREE, U, luz, hash2, clamp } from './core.js';
import { W, H } from './world.js';
import { G } from './veh.js';
const N = 2048, TAB = 4, MAX = 4096, NF = 10; // TAB linhas no fim guardam a tabela dos postes
const nf = [2, 6, NF];
U.uPos.value = null;
let pt, dyn, q = 1, prontas = 0;
const tipos = { rua: { R: 34, y: 7.62, cor: [1, .72, .43], f: 1 }, avenida: { R: 34, y: 7.62, cor: [1, .88, .72], f: 1.1 }, praca: { R: 15, y: 3.25, cor: [1, .80, .54], f: .22 } };
function postes() {
  const L = []; for (const [x, y, z] of W.lamps) { const v = L.find(p => Math.abs(p.x - x) < 5 && Math.abs(p.z - z) < 5); if (v) { v.x = (v.x + x) / 2; v.z = (v.z + z) / 2; v.t = tipos.avenida; v.f = 1.7; v.c.push([x, z]); } else L.push({ x, y: y + tipos.rua.y, z, t: tipos.rua, f: .85 + .3 * hash2(x | 0, z | 0), c: [[x, z]] }); }
  for (const [x, z, a] of W.lampioes || []) { if (a !== undefined) { const c = Math.cos(a) * 2.13, s = -Math.sin(a) * 2.13; L.push({ x, y: H(x, z) + 9, z, t: tipos.avenida, f: 1, c: [[x + c, z + s], [x - c, z - s]] }); continue; } const y = H(x, z) + tipos.praca.y; L.push({ x, y, z, t: tipos.praca, f: 1, c: [[x, z]] }); }
  return L.slice(0, MAX);
}
function monta(sc) {
  const L = lampadas = postes(), B = U.uLampB.value, S = B.z, k = N / S, d = new Uint16Array(N * (N + TAB) * 4), dist = new Float32Array(N * N * 4).fill(1e9), u16 = v => clamp(Math.round(v), 0, 65535);
  L.forEach((p, i) => {
    const o = (N * N + i * 2) * 4, { R, cor, f } = p.t, F = p.f * f; d.set([u16((p.x - B.x) / S * 65535), u16((p.z - B.y) / S * 65535), u16((p.y + 100) * 64), u16(R * 256)], o); d.set(cor.map(c => u16(c * F * 16384)), o + 4);
    const cx = (p.x - B.x) * k, cz = (p.z - B.y) * k, r = R * k + 1; for (let j = Math.max(0, Math.floor(cz - r)); j <= Math.min(N - 1, cz + r); j++) for (let a = Math.max(0, Math.floor(cx - r)); a <= Math.min(N - 1, cx + r); a++) {
      const D = Math.hypot(a + .5 - cx, j + .5 - cz) / r; if (D > 1) continue; const e = (j * N + a) * 4; let s = 3; if (D >= dist[e + 3]) continue; while (s > 0 && dist[e + s - 1] > D) { dist[e + s] = dist[e + s - 1]; d[e + s] = d[e + s - 1]; s--; } dist[e + s] = D; d[e + s] = i + 1; }
  });
  const t = new THREE.DataTexture(d, N, N + TAB, THREE.RGBAIntegerFormat, THREE.UnsignedShortType); t.internalFormat = 'RGBA16UI'; t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; U.uPos.value = t;
  // os postes duplos da avenida também entram no mapa de clarões, que a qualidade Leve usa
  { const m = U.uLamp.value, h = m.image.data, n = m.image.width, e = n / S, r = 21 * e, F = THREE.DataUtils; for (const [x, z, a] of W.lampioes || []) { if (a === undefined) continue; const cx = (x - B.x) * e, cz = (z - B.y) * e; for (let j = Math.max(0, Math.floor(cz - r)); j <= Math.min(n - 1, cz + r); j++) for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(n - 1, cx + r); i++) { const D = Math.hypot(i - cx, j - cz) / r, k = (j * n + i) * 2; if (D < 1) h[k] = F.toHalfFloat(Math.min(1, F.fromHalfFloat(h[k]) + (1 - D) ** 2 * (1 - D * .3))); } } m.needsUpdate = true; }
  // clarão em volta de cada luz: some de perto, vira ponto aceso de longe
  const n = L.reduce((s, p) => s + p.c.length, 0), T = n + NF * 6, P = new Float32Array(T * 3), C = new Float32Array(T * 4), V = new Float32Array(T * 3); let i = 0;
  for (const p of L) for (const [x, z] of p.c) { P.set([x, p.y - .1, z], i * 3); const e = p.t === tipos.praca ? .5 : 1; C.set([...p.t.cor.map(c => c * e), p.t === tipos.praca ? 1.5 : 2.6], i * 4); i++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4)); g.setAttribute('aV', new THREE.BufferAttribute(V, 3)); dyn = n;
  pt = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uPxH: { value: 800 } },
    vertexShader: `attribute vec4 aC; attribute vec3 aV; varying vec3 c; uniform float uPxH,uNight,uFogD,uMist,uWet;
void main(){ vec3 d=cameraPosition-position; float L=length(d); vec3 p=position+d/L*min(.45,L*.3); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v;
 float s=aC.w*(1.+uWet*.5)*projectionMatrix[1][1]*uPxH*.5/max(.5,-v.z), m=max(s,2.6), k=dot(aV,aV)>.1?smoothstep(.0,.9,dot(aV,d/L))*uNight:smoothstep(.35,.9,uNight)*(aC.w==1.5?smoothstep(12.,45.,L):1.);
 gl_PointSize=min(m,300.); c=aC.rgb*k*min(1.,.25+s*s/(m*m))*exp(-L*(uFogD+uMist)*1.2)*smoothstep(1.,4.,L); if(k<.01) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: 'varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=1.-r; gl_FragColor=vec4(c*(a*a*a*.30+smoothstep(.17,.0,r)*2.2),1.); }' }));
  pt.frustumCulled = false; pt.renderOrder = 7; sc.add(pt); prontas = 1;
}
const V = [], rank = [];
function farois(cam) {
  const n = nf[q], A = U.uFaP.value, D = U.uFaD.value, g = pt.geometry, P = g.attributes.position, C = g.attributes.aC, S = g.attributes.aV; rank.length = 0; let i = dyn;
  if (U.uNight.value > .02) for (const v of G.cars) { if (v.bici || v.gone || v.dmg >= 1) continue; const on = v.m.u?.uHL ? v.m.u.uHL.value : v.drv || v.ai || v.rider ? 1 : 0; if (on < .05) continue; const d = Math.hypot(v.x - cam.x, v.z - cam.z); if (d > 260) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw); rank.push([d - (v === G.P?.car ? 1e3 : 0) - 12 * clamp((s * (cam.x - v.x) + c * (cam.z - v.z)) / (d + 1)), v, s, c, on]); }
  rank.sort((a, b) => a[0] - b[0]);
  for (let k = 0; k < NF; k++) {
    const r = rank[k]; if (!r) { if (k < n) A[k].w = 0; continue; } const [, v, s, c, on] = r, fu = v.S.wb && !v.moto, y = v.y + (v.moto ? .8 : .66), t = Math.sin(v.pitch), h = Math.cos(v.pitch);
    if (k < n) { A[k].set(v.x + s * (v.hz - .1), y + t * v.hz, v.z + c * (v.hz - .1), on * (v.moto ? .6 : 1)); D[k].set(s * h, t, c * h, 2 * v.hz); }
    const l = v.moto ? 0 : fu ? .555 : v.hx * .6; for (const lado of v.moto ? [0] : [-1, 1]) for (const e of [1, -1]) { const L = e > 0 ? v.S.farol : v.S.lanterna, f = lado * (L?.[2] ?? l), z = L ? L[1] : e > 0 && fu ? 1.80 : (v.hz - .05) * e; const q = v.emp ? ponto(v, L ? L[0] : y + (e < 0 ? .1 : 0) - v.y, z) : null, u = q ? q[1] : z; P.setXYZ(i, v.x + s * u + c * f, (q ? v.y + q[0] : L ? v.y + L[0] : y + (e < 0 ? .1 : 0)) + t * u, v.z + c * u - s * f); e > 0 ? C.setXYZW(i, on * 1.5, on * 1.35, on * 1.05, 1.5) : C.setXYZW(i, on * .55, on * .03, on * .015, .8); S.setXYZ(i, s * e, 0, c * e); i++; }
  }
  for (const a of [P, C, S]) { a.clearUpdateRanges(); a.addUpdateRange(dyn * a.itemSize, (NF * 6) * a.itemSize); a.needsUpdate = true; } g.setDrawRange(0, i);
}
// longe dos postes a pupila abre: em uns 2 s o mato e a estrada aparecem à luz da lua
let lampadas = [], t0 = 0; function acostuma(c, sky) {
  if (!sky || !(U.uNight.value > .02)) return; let m = 1e9; for (const p of lampadas) { const d = (p.x - c.x) ** 2 + (p.z - c.z) ** 2 + (p.y - c.y) ** 2; if (d < m) m = d; } const alvo = 1 + .8 * clamp((Math.sqrt(m) - 24) / 60), t = performance.now(), dt = Math.min(1, (t - t0) / 1000); t0 = t; sky.olho += (alvo - sky.olho) * (1 - Math.exp(-dt * 1.4));
}
export const noite = {
  qualidade(v) { q = v; U.uFaN.value = nf[v]; U.uFun.value = v > 1 ? 1 : 0; if (luz.leve !== !v) { luz.leve = !v; if (prontas) G.sc.traverse(o => { for (const m of [o.material].flat()) if (m?.isMeshStandardMaterial) m.needsUpdate = true; }); } },
  // antes de desenhar cada quadro
  pre(sc, cam, h, sky) { if (!prontas) { if (!U.uLamp.value) return; monta(sc); } pt.visible = U.uNight.value > .02; pt.material.uniforms.uPxH.value = h; farois(cam.position); acostuma(cam.position, sky); },
};
