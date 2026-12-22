// Terreno, ruas, rio, pontes, postes, consultas de altura e colisão. Dados reais (OSM/Overture, Sentinel-2, SRTM).
import { THREE, U, clamp, lerp, sstep, hash2, rng, std, hook, dataTex, pbrTex, fbm, vor, gunzip, Geo, hex } from './core.js';
export const W = { solids: [], grid: new Map(), decks: [], lamps: [], solidsById: 0 };
const S = 8192;
export async function loadData(onp) {
  const im = u => new Promise((r, j) => { const i = new Image(); i.onload = () => { onp(); r(i); }; i.onerror = j; i.src = u; });
  const [w, h, rd, sf, gi, mi] = await Promise.all([fetch('data/world.json').then(r => r.json()).then(j => (onp(), j)), gunzip('data/height.json', onp), gunzip('data/roads.json', onp), gunzip('data/surf.json', onp), im('data/ground.jpg'), im('data/mask.png')]);
  const N = w.N, H = W.H = new Float32Array(N * N); for (let y = 0; y < N; y++) { let q = 0; for (let x = 0; x < N; x++) { const i = y * N + x; q = (q + h[i] + (h[N * N + i] << 8)) & 65535; H[i] = q / 50; } }
  W.d = w; W.X0 = w.X0; W.Z0 = w.Z0; W.N = N; W.surfA = sf; W.rd = rd; W.gi = gi;
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(mi, 0, 0); const md = g.getImageData(0, 0, 1024, 1024).data; W.mask = md;
  // rio em grade p/ busca rápida
  const ug = new Uint8Array(128 * 128); for (const b of w.bld) { const i = ((b[3][0] - W.X0) / 64) | 0, j = ((b[3][1] - W.Z0) / 64) | 0; ug[j * 128 + i]++; } W.urb = (x, z) => ug[clamp(((z - W.Z0) / 64) | 0, 0, 127) * 128 + clamp(((x - W.X0) / 64) | 0, 0, 127)] >= 3;
  W.rg = new Map(); w.river.forEach((p, i) => { const k = Math.floor(p[0] / 200) + ',' + Math.floor(p[1] / 200); (W.rg.get(k) || W.rg.set(k, []).get(k)).push(i); });
}
export function H(x, z) { // interpolação triangular, igual à malha
  let u = (x - W.X0) / 4, v = (z - W.Z0) / 4; const N = W.N; u = clamp(u, 0, N - 1.001); v = clamp(v, 0, N - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i, h = W.H; const h00 = h[k], h10 = h[k + 1], h01 = h[k + N], h11 = h[k + N + 1];
  return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
export const surf = (x, z) => { const i = Math.floor(x - W.X0), j = Math.floor(z - W.Z0); return i < 0 || j < 0 || i >= S || j >= S ? 0 : W.surfA[j * S + i]; };
export const mask = (x, z, c = 0) => { const i = clamp(((x - W.X0) / 8) | 0, 0, 1023), j = clamp(((z - W.Z0) / 8) | 0, 0, 1023); return W.mask[(j * 1024 + i) * 4 + c] / 255; };
export function waterY(x, z) { const s = surf(x, z); if (s !== 6) return -99; return riverY(x, z); }
export function riverY(x, z) { let b = 1e9, y = -99; const a = Math.floor(x / 200), c = Math.floor(z / 200); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = W.rg.get((a + i) + ',' + (c + j)); if (l) for (const k of l) { const p = W.d.river[k], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; y = p[2]; } } } return b < 160 * 160 ? y : H(x, z) + .9; }
export function deckAt(x, z, y) { for (const d of W.decks) { if (x < d.bb[0] || x > d.bb[2] || z < d.bb[1] || z > d.bb[3]) continue; for (let i = 0; i < d.p.length - 1; i++) { const a = d.p[i], b = d.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, t = ((x - a[0]) * dx + (z - a[1]) * dz) / l2; if (t < -.01 || t > 1.01) continue; const off = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / Math.sqrt(l2); if (off < d.hw) { let yy = lerp(a[2], b[2], t); if (off > d.w / 2 && !d.foot) yy += .16; if (y > yy - 1.3) return yy; } } } return -1e9; }
const SO = [0, .05, .05, .04, .17, 0, 0, 0, .0];
export function ground(x, z, y = 1e9, skipB) {
  let g = H(x, z) + SO[surf(x, z)]; if (y < 1e8) { const d = deckAt(x, z, y); if (d > g) g = d; if (!skipB) for (const s of near(x, z)) if (s.top !== undefined && y > s.top - 1.1 && inside(s, x, z)) { const t = roofY(s, x, z); if (t > g && y > t - 1.2) g = t; } }
  return g;
}
export function normalAt(x, z, e = 1) { const a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, 2 * e / l, b / l]; }
// ---- sólidos ----
const EMPTY = [];
const CELL = 16, ck = (i, j) => (i + 4096) * 8192 + j + 4096;
export function addSolid(s) { // {x,z,r} ou {x,z,c,s,hx,hz} ou {poly}; base,top
  let r = s.r || Math.hypot(s.hx, s.hz); if (s.poly) { r = 0; for (const p of s.poly) r = Math.max(r, Math.hypot(p[0] - s.x, p[1] - s.z)); } s.R = r; W.solids.push(s);
  const a = Math.floor((s.x - r) / CELL), b = Math.floor((s.x + r) / CELL), c = Math.floor((s.z - r) / CELL), d = Math.floor((s.z + r) / CELL); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = ck(i, j), l = W.grid.get(k); l ? l.push(s) : W.grid.set(k, [s]); } return s;
}
export const near = (x, z) => W.grid.get(ck(Math.floor(x / CELL), Math.floor(z / CELL))) || EMPTY;
export function inside(s, x, z, m = 0) { if (s.off) return false; if (s.poly) { let c = false; const P = s.poly; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; } const dx = x - s.x, dz = z - s.z; if (s.r) return dx * dx + dz * dz < (s.r + m) ** 2; const u = dx * s.c + dz * s.s, v = -dx * s.s + dz * s.c; return Math.abs(u) < s.hx + m && Math.abs(v) < s.hz + m; }
function roofY(s, x, z) { if (!s.rh) return s.top; const v = Math.abs(-(x - s.x) * s.s + (z - s.z) * s.c); return s.top + s.rh * clamp(1 - v / s.hz); }
// empurra círculo p/ fora; devolve [nx,nz,pen,solid] mais fundo ou null
export function collide(x, z, r, y0, y1) {
  let best = null, bp = 0; const a = Math.floor((x - r) / CELL), b = Math.floor((x + r) / CELL), c = Math.floor((z - r) / CELL), d = Math.floor((z + r) / CELL);
  for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const l = W.grid.get(ck(i, j)); if (l) for (const s of l) {
    if (s.off || y1 < s.base || y0 > s.top - .35) continue; let nx, nz, p; const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > (s.R + r) ** 2) continue;
    if (s.r) { const D = Math.hypot(dx, dz) || .01; p = s.r + r - D; if (p <= 0) continue; nx = dx / D; nz = dz / D; }
    else if (s.poly) { let bd = 1e9, bx = 0, bz = 0; const P = s.poly; for (let k = 0, q = P.length - 1; k < P.length; q = k++) { const ex = P[k][0] - P[q][0], ez = P[k][1] - P[q][1], t = clamp(((x - P[q][0]) * ex + (z - P[q][1]) * ez) / (ex * ex + ez * ez)), px = P[q][0] + ex * t, pz = P[q][1] + ez * t, D = Math.hypot(x - px, z - pz); if (D < bd) { bd = D; bx = px; bz = pz; } } const ins = inside(s, x, z); if (!ins && bd >= r) continue; bd = bd || .01; const sg = ins ? -1 : 1; nx = (x - bx) / bd * sg; nz = (z - bz) / bd * sg; p = ins ? r + bd : r - bd; }
    else { const u = dx * s.c + dz * s.s, v = -dx * s.s + dz * s.c, cu = clamp(u, -s.hx, s.hx), cv = clamp(v, -s.hz, s.hz); let eu = u - cu, ev = v - cv, D = Math.hypot(eu, ev); if (D > 0) { p = r - D; if (p <= 0) continue; eu /= D; ev /= D; } else { const pu = s.hx - Math.abs(u), pv = s.hz - Math.abs(v); if (pu < pv) { eu = Math.sign(u) || 1; ev = 0; p = pu + r; } else { eu = 0; ev = Math.sign(v) || 1; p = pv + r; } } nx = eu * s.c - ev * s.s; nz = eu * s.s + ev * s.c; }
    if (p > bp) { bp = p; best = [nx, nz, p, s]; }
  } } return best;
}
export function rayBlocked(ax, ay, az, bx, by, bz) { const L = Math.hypot(bx - ax, bz - az, by - ay), n = Math.ceil(L / .5); for (let i = 1; i <= n; i++) { const t = i / n, x = lerp(ax, bx, t), y = lerp(ay, by, t), z = lerp(az, bz, t); if (y < H(x, z) + .1) return t; for (const s of near(x, z)) if (!s.off && y > s.base && y < s.top + (s.rh || 0) * .5 && (s.R > 1 || s.r > .5) && inside(s, x, z, .1)) return t; } return 1; }

// ---- texturas ----
function groundTex() {
  const T = {};
  T.grass = pbrTex(512, (u, v) => { const a = fbm(u, v, 6, 4), b = pnoiseB(u, v, 90), c = pnoiseB(u + .5, v, 160), h = .5 + a * .5 + b * .35 + c * .25; return [.36 + h * .2 + a * .08, .42 + h * .2, .22 + h * .1, h, .95]; }, 2.4);
  T.dirt = pbrTex(512, (u, v) => { const a = fbm(u, v, 5, 5), [d, , id] = vor(u, v, 110), st = id > .86 ? sstep(.42, .2, d) : 0, h = .45 + a * .6 + st * .35; return [.57 + a * .2 + st * .03, .5 + a * .19 + st * .03, .41 + a * .17 + st * .04, h, .95 - st * .1]; }, 1.8);
  T.asf = pbrTex(512, (u, v) => { const a = fbm(u, v, 4, 4), [d, , id] = vor(u, v, 120), b = fbm(u + .2, v + .7, 9, 3), cr = sstep(.012, .0, Math.abs(b)) * sstep(.05, .2, a); const k = .33 + a * .09 + (id - .5) * .13 * (1 - d) - cr * .14; return [k, k, k * 1.015, .5 + (1 - d) * .3 - cr * .6, .86 - a * .1]; }, 1.6);
  T.laj = pbrTex(512, (u, v) => { // lajota sextavada
    const nx = 8; const X = u * nx, Y = v * 5 * Math.sqrt(3); const s3 = Math.sqrt(3); const f = (ox, oy) => { const gx = Math.round(X - ox), gy = Math.round((Y - oy) / s3); return [X - ox - gx, Y - oy - gy * s3, ((gx % nx) + nx) % nx * 3 + ox, gy]; }; const a = f(0, 0), b = f(.5, s3 / 2), p = Math.hypot(a[0], a[1]) < Math.hypot(b[0], b[1]) ? a : b; const e = Math.max(Math.abs(p[0]), Math.abs(p[0]) * .5 + Math.abs(p[1]) * s3 / 2), j = sstep(.44, .485, e), id = hash2(p[2] * 7, p[3] % 5 + 9); const n = fbm(u, v, 12, 4); const k = .53 + (id - .5) * .075 + n * .16 - j * .09; return [k * .985, k * .98, k * .955, .7 - j * .3 + n * .2 + id * .06, .86]; }, 1.5);
  T.side = pbrTex(512, (u, v) => { const n = fbm(u, v, 5, 5), X = u * 4, Y = v * 4, fx = Math.abs(X - Math.round(X)), fy = Math.abs(Y - Math.round(Y)), j = Math.max(sstep(.022, .008, fx), sstep(.022, .008, fy)), id = hash2(Math.floor(X), Math.floor(Y)); const k = .64 + n * .2 + (id - .5) * .06 - j * .1; return [k, k * .98, k * .945, .6 - j * .25 + n * .2, .9]; }, 1.6);
  return T;
}
import { pnoise } from './core.js'; const pnoiseB = (u, v, P) => pnoise(u * P, v * P, P);

import { calçadao } from './praca.js';
// pátios e calçamento em volta dos prédios da cidade: 0 = terra/grama, 255 = piso
function lotes(sa, sm) {
  const n = 4096, k = n / 4600, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.scale(k, k); g.translate(2600, 1700); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#fff';
  for (const [t, , den, [x, z], ang, hx, hz, rect, poly] of W.d.bld) { if (den < 10) continue; const l = t === 0 ? 2.2 + hash2(x * 3, z * 3) * 3.4 : 9; g.lineWidth = l * 2; g.beginPath(); if (rect) { const a = Math.cos(ang), s = Math.sin(ang); [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](x + a * u - s * v, z + s * u + a * v)); } else for (let i = 0; i < poly.length; i += 2) g[i ? 'lineTo' : 'moveTo'](poly[i], poly[i + 1]); g.closePath(); g.fill(); g.stroke(); }
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#000'; const P = W.d.praca; if (P) { g.beginPath(); for (let i = 0; i < P.length; i += 2) g[i ? 'lineTo' : 'moveTo'](P[i], P[i + 1]); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#c8c8c8'; g.beginPath(); calçadao().forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill();
  const d = g.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) o[i] = d[i * 4];
  for (let j = 0; j < sm; j++) for (let i = 0; i < sm; i++) { const u = ((W.X0 + i * 2 + 2600) * k) | 0, v = ((W.Z0 + j * 2 + 1700) * k) | 0; if (u >= 0 && v >= 0 && u < n && v < n && o[v * n + u] > 90) sa[j * sm + i] = 0; }
  return dataTex(o, n, n, { format: THREE.RedFormat, clamp: 1 });
}
export function buildTerrain(scene, q) {
  const N = W.N, T = W.tex = groundTex();
  // carve: abaixa vértices sob ruas
  const Hc = new Float32Array(W.H); const r = c => c >= 1 && c <= 4;
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const x = i * 4, z = j * 4, a = W.surfA; const f = (dx, dz) => r(a[Math.min(S - 1, z + dz) * S + Math.min(S - 1, x + dx)]); if (f(0, 0) || f(-1, -1) || f(1, 1)) Hc[j * N + i] -= .16; }
  const ht = dataTex(Hc, N, N, { format: THREE.RedFormat, type: THREE.FloatType, nearest: 1, clamp: 1 });
  const nd = new Uint8Array(2048 * 2048 * 2); for (let j = 0; j < 2048; j++) for (let i = 0; i < 2048; i++) { const h = W.H, k = j * N + i, a = (h[k] - h[k + 1] + h[k + N] - h[k + N + 1]) / 8, b = (h[k] - h[k + N] + h[k + 1] - h[k + N + 1]) / 8, l = 1 / Math.hypot(a, 1, b); nd[(j * 2048 + i) * 2] = a * l * 127 + 128; nd[(j * 2048 + i) * 2 + 1] = b * l * 127 + 128; }
  const nt = dataTex(nd, 2048, 2048, { format: THREE.RGFormat, clamp: 1 }); const gt = new THREE.Texture(W.gi); gt.colorSpace = THREE.SRGBColorSpace; gt.flipY = false; gt.anisotropy = 4; gt.needsUpdate = true;
  const mt = dataTex(new Uint8Array(W.mask.buffer.slice(0)), 1024, 1024, { clamp: 1 });
  const sm = 4096, sa = new Uint8Array(sm * sm); for (let j = 0; j < sm; j++) for (let i = 0; i < sm; i++) { const o = j * 2 * S + i * 2, a = W.surfA; sa[j * sm + i] = a[o] || a[o + 1] || a[o + S] || a[o + S + 1] ? (a[o] === 8 && a[o + S + 1] === 8 ? 255 : 0) : 200; }
  W.grassT = dataTex(sa, sm, sm, { format: THREE.RedFormat, nomip: 1, clamp: 1 }); W.ht = ht; W.nt = nt; W.gt = gt; W.mt = mt;
  const u = { uHt: { value: ht }, uNt: { value: nt }, uGt: { value: gt }, uMt: { value: mt }, uO: { value: new THREE.Vector3(W.X0, W.Z0, 8192) }, tG: { value: T.grass.map }, tGn: { value: T.grass.nor }, tD: { value: T.dirt.map }, tDn: { value: T.dirt.nor }, uSm: { value: W.grassT }, uLot: { value: lotes(sa, sm) }, tS: { value: T.side.map } }; W.tu = u; W.grassT.needsUpdate = true;
  const mat = std({ roughness: .95, color: 0xffffff }, {
    key: 'terr', u, vp: 'uniform highp sampler2D uHt; uniform sampler2D uMt; uniform vec3 uO;',
    vw: `vec2 gi=(vWP.xz-uO.xy)/4.; float hh=texelFetch(uHt,ivec2(clamp(gi+.5,vec2(0.),vec2(${N - 1}.))),0).r; float cd=distance(vWP.xz,cameraPosition.xz);
      float fo=textureLod(uMt,(vWP.xz-uO.xy)/uO.z,0.).r; vWP.y=hh+position.y*8.+fo*fo*9.*smoothstep(${q > 0 ? '900.,1500.' : '500.,900.'},cd)-smoothstep(500.,3000.,cd)*.5;`,
    fp: `uniform sampler2D uNt,uGt,uMt,tG,tGn,tD,tDn,uSm,uLot,tS; float lot=0.; uniform vec3 uO; vec3 gN;`,
    fc: `vec2 q=(vWP.xz-uO.xy)/uO.z; vec3 mac=texture2D(uGt,q).rgb; vec4 mk=texture2D(uMt,q); float cd=distance(vWP,cameraPosition);
      vec4 n1=texture2D(uNoise,vWP.xz*.013),n2=texture2D(uNoise,vWP.xz*.0021+.4);
      vec2 g1=vWP.xz*.37,g2=vWP.xz*.083+.3; vec4 a=texture2D(tG,g1),b=texture2D(tG,g2); vec3 gr=a.rgb*mix(vec3(1.),b.rgb*4.6,.45); vec4 d1=texture2D(tD,vWP.xz*.23); vec3 di=d1.rgb*mix(vec3(1.),texture2D(tD,g2*.7).rgb*3.1,.4);
      float lum=dot(mac,vec3(.3,.55,.15)); vec3 tn=mac/max(lum,.02);
      vec2 nn=texture2D(uNt,q).rg*2.-1.; gN=normalize(vec3(nn.x,sqrt(max(.05,1.-dot(nn,nn))),nn.y));
      float ur=texture2D(uSm,q).r; float bare=clamp(mk.g*.62+(n1.r-.5)*1.5+(n2.r-.5)*1.2+(1.-gN.y)*.8-.42,0.,1.); bare=smoothstep(.25,.6,bare);
      vec3 gc=gr*3.1*mix(vec3(.21,.29,.085),mac*1.35,.6)*(.8+.4*n2.r); vec3 dc=di*mix(vec3(1.),tn,.5)*(.75+.5*n1.g)*.8; dc=mix(vec3(dot(dc,vec3(.33))),dc,.55)*.92;
      vec3 near=mix(gc,dc,bare); near=mix(near,near*vec3(.42,.46,.36),mk.r*.75);
      float ft=smoothstep(60.,420.,cd); vec3 farC=mac*1.12*(.72+.56*n2.r)*(.85+.3*n1.r); farC*=mix(1.,.62+.75*n1.b,mk.r*.8);
      vec2 lq=(vWP.xz-vec2(-2600.,-1700.))/4600.; if(lq.x>0.&&lq.y>0.&&lq.x<1.&&lq.y<1.){ float lv=texture2D(uLot,lq).r; lot=smoothstep(.38,.6,lv+(n1.a-.5)*.3); vec3 cz=texture2D(tS,vWP.xz*.25).rgb; float ty=n2.b*.7+n1.g*.3; vec3 cc=mix(cz*vec3(.8,.77,.71),dc*1.05,smoothstep(.56,.66,ty)*step(.9,lv)); cc*=.72+.5*n1.r; near=mix(near,cc,lot); farC=mix(farC,vec3(.36,.335,.3)*(.7+.5*n1.r),lot*.75); }
      diffuseColor.rgb=mix(near,farC,ft);`,
    fr: `roughnessFactor=mix(.96,.35,uWet*bare*.8); diffuseColor.rgb*=1.-.3*uWet;`,
    fn: `vec3 tn1=texture2D(tGn,g1).xyz*2.-1.,tn2=texture2D(tDn,vWP.xz*.23).xyz*2.-1.; vec3 dt=mix(tn1,tn2,bare)*(1.-ft)*(1.-lot*.8); vec3 fb=vec3(n1.b-.5,0.,texture2D(uNoise,vWP.xz*.013+.37).b-.5)*mk.r*ft*2.4; vec3 wn=normalize(gN+vec3(dt.x,0.,dt.y)*.8+fb); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`
  });
  mat.vertexColors = false; const geos = [1, 2, 4, 8].map(st => { const n = 64 / st, p = [], ix = []; for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const sk = i < 0 || j < 0 || i > n || j > n; p.push(clamp(i, 0, n) * st * 4, sk ? -st * .6 : 0, clamp(j, 0, n) * st * 4); } const w = n + 3; for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); return g; });
  const ch = []; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { let a = 1e9, b = -1e9; for (let y = 0; y <= 64; y += 4) for (let x = 0; x <= 64; x += 4) { const h = W.H[(j * 64 + y) * N + i * 64 + x]; if (h < a) a = h; if (h > b) b = h; } const m = new THREE.Mesh(geos[0], mat); m.position.set(W.X0 + i * 256, 0, W.Z0 + j * 256); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.frustumCulled = false; m.bb = new THREE.Box3(new THREE.Vector3(m.position.x, a - 12, m.position.z), new THREE.Vector3(m.position.x + 256, b + 14, m.position.z + 256)); scene.add(m); ch.push(m); }
  W.upTerrain = (cam, fr) => { for (const m of ch) { m.visible = fr.intersectsBox(m.bb); if (!m.visible) continue; const dx = Math.max(0, Math.abs(cam.x - m.position.x - 128) - 128), dz = Math.max(0, Math.abs(cam.z - m.position.z - 128) - 128), d = Math.hypot(dx, dz, Math.max(0, cam.y - m.bb.max.y)); m.geometry = geos[d < 180 ? 0 : d < 520 ? 1 : d < 1500 ? 2 : 3]; } };
  // montanhas do entorno (Serra Geral a oeste)
  const G = new Geo(), rings = [-6, 90, 260, 600, 1100, 1800, 2800, 4200, 6200, 9000], per = 200, idx = []; const cx = W.X0 + 4096, cz = W.Z0 + 4096;
  for (let r = 0; r < rings.length; r++) for (let k = 0; k <= per; k++) { const t = (k % per) / per * 4, sd = Math.floor(t), f = (t - sd) * 2 - 1, e = [[f, -1], [1, f], [-f, 1], [-1, -f]][sd]; const bx = cx + e[0] * 4094, bz = cz + e[1] * 4094, l = Math.hypot(e[0], e[1]), D = rings[r]; const ox = bx + (Math.abs(e[0]) === 1 ? e[0] : e[0] * .6) * D, oz = bz + (Math.abs(e[1]) === 1 ? e[1] : e[1] * .6) * D; const n = fbm(ox / 9000 + 9.5, oz / 9000 + 9.5, 4, 5), ns = fbm(ox / 3000 + 9.5, oz / 3000 + 9.5, 4, 5); const west = sstep(.1, 1, -(ox - cx) / 9000) * sstep(3500, 9000, D); const hill = 150 + n * 520 + ns * 260 * sstep(0, 1500, D) + sstep(1500, 9000, D) * 260 + west * 700; const y = lerp(H(bx, bz) - (r ? 0 : 5), Math.max(30, hill), sstep(-6, 1500, D)); const s = .6 + n * .5 + (hash2(k, r) - .5) * .25; G.col = r < 4 ? [.055 * s, .1 * s, .025 * s] : [.028 * s, .062 * s, .02 * s]; G.v(ox, y, oz, 0, 1, 0); if (r && k) { const a = r * (per + 1) + k; G.i.push(a, a - 1, a - per - 2, a, a - per - 2, a - per - 1); } }
  const g = G.build(); g.computeVertexNormals(); const mm = std({ vertexColors: true, roughness: 1 }, { key: 'mont', fc: 'diffuseColor.rgb*=.7+.6*texture2D(uNoise,vWP.xz*.0011).r+.35*(texture2D(uNoise,vWP.xz*.006).b-.5);' }); const m = new THREE.Mesh(g, mm); m.frustumCulled = false; scene.add(m);
}
function gmat(T, sc, key, extra = '', o = {}) {
  return std({ roughness: .9, ...o.m }, { key, u: { tM: { value: T.map }, tN: { value: T.nor } }, fp: 'uniform sampler2D tM,tN;',
    fc: `vec2 gu=vWP.xz*${sc}; vec4 tm=texture2D(tM,gu); vec4 nz=texture2D(uNoise,vWP.xz*.021),nz2=texture2D(uNoise,vWP.xz*.0043); diffuseColor.rgb=tm.rgb*(.72+.55*nz.r)*(.8+.4*nz2.r); float pud=smoothstep(.5,.62,nz2.r*.6+nz.g*.45)*uWet; ${extra}`,
    fr: 'roughnessFactor=mix(tm.a,mix(.42,.04,pud),uWet); diffuseColor.rgb*=1.-.5*uWet;',
    fn: 'vec3 tn=texture2D(tN,gu).xyz*2.-1.; vec3 wn=inverseTransformDirection(normal,viewMatrix); wn=normalize(wn+vec3(tn.x,0.,tn.y)*(.7*(1.-pud))); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);' });
}
export function buildRoads(scene) {
  const T = W.tex, D = W.d, dv = W.rd.buffer, X0 = W.X0, Z0 = W.Z0;
  const mats = { asf: gmat(T.asf, .31, 'asf', 'diffuseColor.rgb*=.62;'), laj: gmat(T.laj, .64, 'laj', 'float ter=smoothstep(.5,.72,nz.g*.6+nz2.b*.5); diffuseColor.rgb=mix(diffuseColor.rgb*.86,vec3(.25,.205,.155)*(.7+.6*nz.a),ter*.28);'), ter: gmat(T.dirt, .22, 'ter', 'diffuseColor.rgb*=vec3(1.05,.98,.9)*.85;'), side: gmat(T.side, .25, 'side', 'diffuseColor.rgb*=.78;'), foot: gmat(T.side, .5, 'foot', 'diffuseColor.rgb*=vec3(.95,.86,.76)*.8;') };
  W.mats = mats; const off = { asf: .05, laj: .05, ter: .04, side: .17, foot: .1 }; const add = (g, m, c = 0) => { const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); return o; };
  const nrm = (p, n) => { const a = new Int8Array(p.length / 3 * 4); for (let i = 0; i < p.length / 3; i++) { const v = normalAt(p[i * 3], p[i * 3 + 2], 3); a[i * 4] = v[0] * 127; a[i * 4 + 1] = v[1] * 127; a[i * 4 + 2] = v[2] * 127; } return new THREE.BufferAttribute(a, 4, true); };
  for (const k in off) for (const [i, j, o, nv, o2, ni, big] of D.mesh[k]) { const q = new Uint16Array(dv, o, nv * 2), p = new Float32Array(nv * 3); for (let a = 0; a < nv; a++) { const x = X0 + i * 256 + (q[a * 2] - 200) / 200, z = Z0 + j * 256 + (q[a * 2 + 1] - 200) / 200; p[a * 3] = x; p[a * 3 + 1] = H(x, z) + off[k]; p[a * 3 + 2] = z; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', nrm(p)); g.setIndex(new THREE.BufferAttribute(big ? new Uint32Array(dv, o2, ni) : new Uint16Array(dv, o2, ni), 1)); add(g, mats[k]); }
  // meio-fio
  const cm = std({ color: 0xb8b4aa, roughness: .9, side: THREE.DoubleSide }, { key: 'curb', fc: 'diffuseColor.rgb*=.7+.5*texture2D(uNoise,vWP.xz*.2).r;' });
  for (const [i, j, o, n] of D.mesh.curb) { const q = new Uint16Array(dv, o, n * 4), p = new Float32Array(n * 12), nn = new Int8Array(n * 16), ix = new Uint32Array(n * 6); for (let a = 0; a < n; a++) { const x0 = X0 + i * 256 + (q[a * 4] - 200) / 200, z0 = Z0 + j * 256 + (q[a * 4 + 1] - 200) / 200, x1 = X0 + i * 256 + (q[a * 4 + 2] - 200) / 200, z1 = Z0 + j * 256 + (q[a * 4 + 3] - 200) / 200, h0 = H(x0, z0), h1 = H(x1, z1); p.set([x0, h0 - .25, z0, x1, h1 - .25, z1, x1, h1 + .172, z1, x0, h0 + .172, z0], a * 12); const l = Math.hypot(x1 - x0, z1 - z0) || 1; let nx = (z1 - z0) / l * 127, nz = -(x1 - x0) / l * 127; for (let k = 0; k < 4; k++) nn.set([nx, 0, nz, 0], a * 16 + k * 4); ix.set([0, 1, 2, 0, 2, 3].map(v => v + a * 4), a * 6); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); add(g, cm); }
  // água
  const wm = std({ color: 0x3a4a34, roughness: .07, metalness: 0, transparent: true, opacity: .93 }, { key: 'agua', fc: 'float fk=texture2D(uNoise,vWP.xz*.03+uTime*vec2(.004,.012)).r; diffuseColor.rgb=mix(vec3(.030,.040,.022),vec3(.062,.066,.034),fk);',
    fn: `float wd=distance(vWP,cameraPosition); vec2 a1=texture2D(uNoise,vWP.xz*.11+uTime*vec2(.03,.05)).ra-.5,a2=texture2D(uNoise,vWP.zx*.31-uTime*vec2(.05,.03)).ar-.5,a3=texture2D(uNoise,vWP.xz*.017+uTime*.01).ra-.5; vec2 aa=(a1*.35+a2*.3)*exp(-wd*.006)+a3*.12+(a1+a2)*uWet*.3; normal=normalize((viewMatrix*vec4(normalize(vec3(aa.x,1.,aa.y)),0.)).xyz);` });
  W.waterMat = wm; for (const [i, j, o, nv, o2, ni, big] of D.mesh.water) { const q = new Uint16Array(dv, o, nv * 2), p = new Float32Array(nv * 3), n = new Int8Array(nv * 4); for (let a = 0; a < nv; a++) { const x = X0 + i * 256 + (q[a * 2] - 200) / 200, z = Z0 + j * 256 + (q[a * 2 + 1] - 200) / 200; p.set([x, riverY(x, z), z], a * 3); n[a * 4 + 1] = 127; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setIndex(new THREE.BufferAttribute(big ? new Uint32Array(dv, o2, ni) : new Uint16Array(dv, o2, ni), 1)); add(g, wm).renderOrder = 2; }
  for (const l of D.lakes) { const sh = new THREE.Shape(); let sx = 0, sz = 0; for (let i = 0; i < l.length; i += 2) { sh[i ? 'lineTo' : 'moveTo'](l[i], -l[i + 1]); sx += l[i]; sz += l[i + 1]; } sx /= l.length / 2; sz /= l.length / 2; const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2); g.deleteAttribute('uv'); let mn = 1e9; for (let i = 0; i < l.length; i += 2) mn = Math.min(mn, H(l[i], l[i + 1])); const m = add(g, wm); m.position.y = Math.max(mn + .1, H(sx, sz) + .5); m.updateMatrix(); m.renderOrder = 2; }
  // grafo de ruas
  W.roads = D.roads.map(r => { const p = []; for (let i = 0; i < r[6].length; i += 2) p.push([r[6][i], r[6][i + 1]]); const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { c: r[0], w: r[1], s: r[2], u: r[3], b: r[4], n: r[5], p, L, len: L[L.length - 1] }; });
  // pontes
  const G = new Geo(), Lm = new Geo();
  for (const r of W.roads) if (r.b) { const foot = r.c === 'footway'; const a = r.p[0], b = r.p[r.p.length - 1], y0 = H(a[0], a[1]) + .06, y1 = H(b[0], b[1]) + .06, hw = foot ? .9 : r.w / 2 + 2.2, P = []; const n = Math.max(2, Math.round(r.len / 3)); for (let i = 0; i <= n; i++) { const [x, z] = along(r, r.len * i / n), t = i / n; P.push([x, z, lerp(y0, y1, t) + (foot ? 1.2 * (Math.min(1, t * 8, (1 - t) * 8)) - Math.sin(Math.PI * t) * 1.5 : Math.sin(Math.PI * t) * .5)]); }
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]); W.decks.push({ p: P, hw, w: r.w, foot, bb: [Math.min(...xs) - 8, Math.min(...zs) - 8, Math.max(...xs) + 8, Math.max(...zs) + 8], r }); r.deck = P;
    for (let i = 0; i < n; i++) { const p = P[i], e = P[i + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]), tx = (e[0] - p[0]) / l, tz = (e[1] - p[1]) / l, sx = -tz, sz = tx; const Q = (o, y, k) => { const v = k ? e : p; return [v[0] + sx * o, v[2] + y, v[1] + sz * o]; };
      const strip = (o0, o1, y, c, ty) => { G.col = c; G.par = [ty, 0, 9, 9]; G.quad(Q(o0, y, 0), Q(o1, y, 0), Q(o1, y, 1), Q(o0, y, 1)); };
      if (foot) { G.col = hex(i % 2 ? 0x8a6a48 : 0x7a5c3e); G.par = [13, i, 2, 2]; strip(-.85, .85, 0, G.col, 13); strip(.85, -.85, -.12, G.col, 13); for (const s of [-.85, .85]) { G.par = [4, 0, 1, 1]; G.col = hex(0x3a3a3a); G.cyl(Q(s, 1.1, 0), Q(s, 1.1, 1), .025, .025, 5, false); G.cyl(Q(s, 0, 0), Q(s, 1.1, 0), .012, .012, 4, false); const t = i / n, cy = t2 => 1.1 + 5.2 * (2 * t2 - 1) ** 2 + 1.5 * Math.sin(Math.PI * t2); G.cyl(Q(s * 1.15, cy(t), 0), Q(s * 1.15, cy((i + 1) / n), 1), .04, .04, 5, false); G.cyl(Q(s, 1.1, 0), Q(s * 1.15, cy(t), 0), .01, .01, 4, false); } }
      else { const w = r.w / 2; strip(-w, w, 0, hex(0x4c4c4e), 16); strip(w, hw, .16, hex(0xa09c92), 4); strip(-hw, -w, .16, hex(0xa09c92), 4); strip(hw, -hw, -.9, hex(0x77736a), 4); G.par = [4, 0, 9, 9]; G.col = hex(0x9a968c); G.quad(Q(hw, -.9, 0), Q(hw, -.9, 1), Q(hw, .3, 1), Q(hw, .3, 0)); G.quad(Q(-hw, -.9, 1), Q(-hw, -.9, 0), Q(-hw, .3, 0), Q(-hw, .3, 1)); G.quad(Q(w, 0, 1), Q(w, 0, 0), Q(w, .16, 0), Q(w, .16, 1)); G.quad(Q(-w, 0, 0), Q(-w, 0, 1), Q(-w, .16, 1), Q(-w, .16, 0));
        for (const s of [-hw + .1, hw - .1]) { G.col = hex(0xd8d4c8); G.box(...Q(s, .75, 0), .16, 1.1, .16, 0); G.col = hex(0x2f6f4a); G.cyl(Q(s, 1.15, 0), Q(s, 1.15, 1), .045, .045, 6, false); G.cyl(Q(s, .72, 0), Q(s, .72, 1), .03, .03, 6, false); }
        if (i % 7 === 4) { const y = riverY(p[0], p[1]) - 4; for (const s of [-w * .6, w * .6]) { G.col = hex(0x8c887e); const q = Q(s, 0, 0); G.cyl([q[0], y, q[2]], [q[0], p[2] - .85, q[2]], .55, .55, 12, false); } }
        if (i % 2 && i) { Lm.quad(Q(-.07, .02, 0), Q(.07, .02, 0), Q(.07, .02, 1), Q(-.07, .02, 1)); } } }
    if (foot) for (const k of [0, n]) { const p = P[k], q = P[k ? n - 1 : 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), sx = -(q[1] - p[1]) / l, sz = (q[0] - p[0]) / l; for (const s of [-1.05, 1.05]) { G.col = hex(0xa8a49a); G.par = [4, 0, 1, 1]; G.box(p[0] + sx * s, p[2] + 2.8, p[1] + sz * s, .4, 7.4, .4); } G.box(p[0], p[2] + 6.2, p[1], Math.abs(sx) * 2.4 + .3, .35, Math.abs(sz) * 2.4 + .3); }
    if (!foot) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const p = P[i], e = P[i + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]), tx = (e[0] - p[0]) / l, tz = (e[1] - p[1]) / l; addSolid({ x: (p[0] + e[0]) / 2 - tz * s * hw, z: (p[1] + e[1]) / 2 + tx * s * hw, c: tx, s: tz, hx: l / 2, hz: .15, base: p[2] - .5, top: p[2] + 1.2 }); } }
  W.bridgeGeo = G;
  // pintura das vias
  const PM = std({ vertexColors: true, roughness: .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, { key: 'pint', fc: 'float wr=texture2D(uNoise,vWP.xz*.31).r+texture2D(uNoise,vWP.xz*1.7).g*.4; if(wr<.52) discard;', fr: 'roughnessFactor=mix(.7,.15,uWet);' });
  const nodes = W.nodes = new Map(), nk = p => Math.round(p[0]) + ',' + Math.round(p[1]); W.nk = nk; const car = r => r.c !== 'footway' && r.c !== 'path' && r.c !== 'steps' && r.c !== 'pedestrian' && r.c !== 'track';
  W.roads.forEach((r, i) => { r.i = i; r.car = car(r); if (!r.car) return; for (const e of [0, 1]) { const k = nk(e ? r.p[r.p.length - 1] : r.p[0]); (nodes.get(k) || nodes.set(k, []).get(k)).push([i, e]); } });
  const strip = (r, d0, d1, o, w, col) => { Lm.col = col; const n = Math.max(1, Math.ceil((d1 - d0) / 3)); let pv = null; for (let i = 0; i <= n; i++) { const [x, z, tx, tz] = along(r, lerp(d0, d1, i / n)), y = (a, b) => H(a, b) + .075; const l = [x + tz * (o - w / 2), 0, z - tx * (o - w / 2)], q = [x + tz * (o + w / 2), 0, z - tx * (o + w / 2)]; l[1] = y(l[0], l[2]); q[1] = y(q[0], q[2]); if (pv) Lm.quad(pv[1], pv[0], l, q); pv = [l, q]; } };
  const YE = [.75, .5, .06], WH = [.72, .72, .7];
  for (const r of W.roads) if (r.car && !r.b && r.s === 1 && r.len > 14) { const main = r.c === 'primary' || r.c === 'secondary' || r.c === 'tertiary'; const deg = e => (nodes.get(nk(e ? r.p[r.p.length - 1] : r.p[0])) || []).length; const a = deg(0) > 2 ? 7 : .2, b = r.len - (deg(1) > 2 ? 7 : .2); if (b - a < 4) continue; if (main) { if (r.u) for (let d = a + 1; d < b - 2; d += 5) strip(r, d, Math.min(b, d + 2.4), 0, .12, YE); else { strip(r, a, b, -.12, .1, YE); strip(r, a, b, .12, .1, YE); strip(r, a, b, -r.w / 2 + .35, .1, WH); strip(r, a, b, r.w / 2 - .35, .1, WH); } } if (r.u && (main || hash2(r.i, 3) < .35)) for (const e of [0, 1]) if (deg(e) > 2) { const d = e ? r.len - 9 : 9; if (d < 4 || d > r.len - 4) continue; for (let o = -r.w / 2 + .5; o < r.w / 2 - .3; o += .85) { strip(r, d - 1.4, d + 1.4, o + .2, .42, WH); } } }
  const lg = Lm.build(); const lines = add(lg, PM); lines.renderOrder = 1;
}
export function along(r, d) { d = clamp(d, 0, r.len); let i = 1; while (i < r.L.length - 1 && r.L[i] < d) i++; const a = r.p[i - 1], b = r.p[i], l = r.L[i] - r.L[i - 1] || 1, t = (d - r.L[i - 1]) / l; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
export function nearestRoad(x, z, ok = r => r.car) { let bd = 1e9, br = null, bt = 0; for (const r of W.roads) { if (!ok(r)) continue; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = (a[0] + dx * t - x) ** 2 + (a[1] + dz * t - z) ** 2; if (d < bd) { bd = d; br = r; bt = r.L[i - 1] + t * (r.L[i] - r.L[i - 1]); } } } return { r: br, t: bt, d: Math.sqrt(bd) }; }
