// Beira-rio: a água com o reflexo das margens, o mato e o bambuzal do barranco, e o lado da Henrique Hobold que não tem calçada.
// O relevo do leito e do barranco e a linha da margem (world.json: margem) vêm de pipeline/margem.py.
import { toque } from './efeitos.js'; import { THREE, clamp, hash2, std } from './core.js'; import { W, H, surf, riverY } from './world.js';
const fora = [], G = 32, ck = (x, z) => Math.floor(x / G) * 8192 + Math.floor(z / G), PONTES = [];
// ---------- lado do rio sem calçada ----------
// Na Henrique Hobold, da curva da Irmã Teofana até uns 60 m depois da ponte, o lado do rio é guia caiada, grama e barranco (Street View de 06/2025)
export function preparaBeira() {
  for (const r of W.roads) { if (r.b) PONTES.push(r); if (r.n !== 'Rua Henrique Hobold') continue;
    for (let i = 1; i < r.p.length; i++) { const [ax, az] = r.p[i - 1], [bx, bz] = r.p[i], L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L, mx = (ax + bx) / 2, mz = (az + bz) / 2; if (L < .5 || az > 420 && bz > 420) continue;
      let s = 0; for (let d = 10; d < 45 && !s; d += 2) for (const k of [-1, 1]) if (surf(mx - tz * k * d, mz + tx * k * d) === 6) s = k; if (!s) continue; // de que lado está a água
      const q = { ax, az, tx, tz, L: bz > 420 || az > 420 ? L * .7 : L, s, hw: r.w / 2 }; fora.push(q);
      const x0 = Math.min(ax, bx) - 8, x1 = Math.max(ax, bx) + 8, z0 = Math.min(az, bz) - 8, z1 = Math.max(az, bz) + 8; q.bb = [x0, z0, x1, z1]; for (let z = Math.floor(z0); z < z1; z++) for (let x = Math.floor(x0); x < x1; x++) if (surf(x + .5, z + .5) === 4 && semCalcada(x + .5, z + .5)) W.surfA[(z - W.Z0) * 8192 + x - W.X0] = 0; } }
}
export function semCalcada(x, z, m = 0) { for (const q of fora) { if (x < q.bb[0] || x > q.bb[2] || z < q.bb[1] || z > q.bb[3]) continue; const X = x - q.ax, Z = z - q.az, u = X * q.tx + Z * q.tz, o = (-X * q.tz + Z * q.tx) * q.s - q.hw; if (u > -1.2 && u < q.L + 1.2 && o > -.35 - m && o < 3.6) return true; } return false; }
// pátio de cimento de casinhas do mapa que na rua real não existem: esquina da Teofana, onde é só gramado
const GRAMADO = [[-121.7, 135.1], [-110.8, 140.9], [-136.3, 129.8], [-127.5, 119.7]];
export const semPatio = (x, z) => GRAMADO.some(p => Math.hypot(p[0] - x, p[1] - z) < 1);
// ---------- água ----------
// Quadrados de 4 m do relevo que tocam a água, cortados do mesmo jeito que o terreno: a fundura em cada ponto é exata, e a beirada some na lama sem recorte.
export function agua(cena) {
  const N = W.N, w = W.d.river, perto = new Uint8Array(N * N), blocos = new Map();
  for (const [x, z] of w) { const i0 = Math.round((x - W.X0) / 4), j0 = Math.round((z - W.Z0) / 4); for (let j = Math.max(0, j0 - 22); j <= Math.min(N - 2, j0 + 22); j++) perto.fill(1, j * N + Math.max(0, i0 - 22), j * N + Math.min(N - 2, i0 + 22) + 1); }
  const agua6 = (x, z) => surf(x, z) === 6;
  for (let j = 1; j < N - 2; j++) for (let i = 1; i < N - 2; i++) { const k = j * N + i; if (!perto[k]) continue; const x = W.X0 + i * 4, z = W.Z0 + j * 4; if (![[0, 0], [4, 0], [0, 4], [4, 4], [2, 2], [-2, 2], [6, 2], [2, -2], [2, 6]].some(([a, b]) => agua6(x + a, z + b))) continue;
    const h = W.H, y = riverY(x + 2, z + 2); if (Math.min(h[k], h[k + 1], h[k + N], h[k + N + 1]) > y + .02) continue;
    const bk = (i >> 6) * 64 + (j >> 6), B = blocos.get(bk) || blocos.set(bk, { p: [], f: [], r: [], i: [], m: new Map() }).get(bk), v = (a, b) => { const q = (j + b) * N + i + a; let n = B.m.get(q); if (n === undefined) { n = B.p.length / 3; B.m.set(q, n); const X = x + a * 4, Z = z + b * 4, Y = riverY(X, Z), [tx, tz] = rumo(X, Z); B.p.push(X, Y, Z); B.f.push(Y - h[q]); const vai = s => { let d = 0; while (d < 90 && agua6(X - tz * s * d, Z + tx * s * d)) d += 3; return d; }; B.r.push(tx, tz, vai(1), vai(-1)); } return n; };
    const a = v(0, 0), b = v(1, 0), c = v(0, 1), d = v(1, 1); B.i.push(a, c, b, b, c, d); }
  const mt = std({ color: 0xffffff, roughness: .05, metalness: 0, transparent: true }, { key: 'rio', vp: 'attribute float aF; attribute vec4 aR; varying float vF; varying vec4 vR;', vb: 'vF=aF; vR=aR;', fp: 'varying float vF; varying vec4 vR; float ma=0.;', fceu: '/* onda miúda que a normal não desenha: espalha o céu refletido, senão a nuvem sai recortada com contorno. Só o céu: sol, poste e farol continuam em cacos */ material.roughness=mix(.19,.09,smoothstep(8.,130.,distance(vWP,cameraPosition)));',
    fc: `float fk=texture2D(uNoise,vWP.xz*.011-vR.xy*uTime*.006).r,fu=max(vF,0.); vec3 raso=vec3(.105,.088,.046),fundo=mix(vec3(.040,.043,.018),vec3(.062,.058,.026),fk); diffuseColor=vec4(mix(raso,fundo,smoothstep(.1,1.3,fu)),smoothstep(-.02,.10,vF)*mix(.62,.985,smoothstep(.0,.9,fu)));`,
    fn: `float wd=distance(vWP,cameraPosition); vec2 co=vR.xy*uTime,a1=texture2D(uNoise,vWP.xz*.09-co*.035).ra-.5,a2=texture2D(uNoise,vWP.zx*.27-co.yx*.06).ar-.5,a3=texture2D(uNoise,vWP.xz*.021-co*.010).ra-.5; vec2 aa=(a1*.11+a2*.08)*exp(-wd*.012)+a3*.045${toque ? '' : '+(texture2D(uNoise,vWP.xz*.83-co*.11).ra-.5)*.085*exp(-wd*.045)'}+(a1+a2)*uWet*.22;
      vec3 wn=normalize(vec3(aa.x,1.,aa.y)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
      // o que o espelho vê: até a altura do mato da margem é folha escura, dali para cima é céu
      vec3 rr=reflect(normalize(vWP-cameraPosition),wn); float rl=max(length(rr.xz),1e-3); vec2 rd=rr.xz/rl; float la=dot(rd,vec2(-vR.y,vR.x)),dm=la>0.?vR.z/max(la,.01):vR.w/max(-la,.01); vec2 pm=vWP.xz+rd*min(dm,400.);
      float hm=3.4+5.*texture2D(uNoise,pm*.021).r+4.*texture2D(uNoise,pm*.09).g,al=rr.y/rl*min(dm,400.); float mm=1.2+dm*.045; /* copa não tem borda reta: quanto mais longe a margem, mais o contorno dela se desfaz na onda */ ma=(1.-smoothstep(hm-1.-mm,hm+mm,al))*step(0.,rr.y)*(1.-smoothstep(120.,400.,dm)); /* olhando ao longo do rio o raio não acha margem nenhuma: some aos poucos, senão a troca de uma margem para a outra dá um degrau reto */`,
    fl: '\n#ifdef ESP_N\nma*=1.-gEs_;\n#endif\nreflectedLight.indirectSpecular*=mix(vec3(1.),vec3(.135,.15,.09),ma); reflectedLight.directSpecular*=1.-.9*ma;' });
  for (const B of blocos.values()) { const g = new THREE.BufferGeometry(), n = B.p.length / 3, nn = new Int8Array(n * 4); for (let i = 0; i < n; i++) nn[i * 4 + 1] = 127; g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); g.setAttribute('aF', new THREE.Float32BufferAttribute(B.f, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(B.r, 4)); g.setIndex(B.i); const o = new THREE.Mesh(g, mt); o.receiveShadow = true; o.matrixAutoUpdate = false; o.renderOrder = 2; cena.add(o); }
}
// para onde a água corre, pelo trecho do eixo mais perto
function rumo(x, z) { const w = W.d.river, k = maisPerto(x, z); const a = w[Math.max(0, k - 1)], b = w[Math.min(w.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
function maisPerto(x, z) { let b = 1e9, q = 0; const i = Math.floor(x / 200), j = Math.floor(z / 200); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const k of W.rg.get((i + a) + ',' + (j + c)) || []) { const p = W.d.river[k], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; q = k; } } return q; }
// ---------- mato da margem ----------
// Trechos de 45 m sorteados: bambuzal, mato fechado ou mais aberto. Em frente à Hobold, a outra margem é bambuzal quase inteira; do lado da rua, árvore baixa e arbusto com janelas para o rio.
// As maiores entram primeiro, porque ocupam o lugar.
export function mataCiliar(veg) {
  const livre = (x, z, r) => { for (let a = 0; a < 8; a++) if (surf(x + Math.cos(a * .785) * r, z + Math.sin(a * .785) * r)) return false; return !surf(x, z); };
  const ponte = (x, z) => PONTES.some(r => { const a = r.p[0], b = r.p[r.p.length - 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < r.w / 2 + 6; });
  const postos = new Map(), cabe = (x, z, r) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b, c] of postos.get(ck(x + i * G, z + j * G)) || []) if (Math.hypot(a - x, b - z) < (r + c) * .5) return false; const k = ck(x, z); (postos.get(k) || postos.set(k, []).get(k)).push([x, z, r]); return true; };
  if (veg.fixed) for (const l of veg.fixed.values()) for (const [x, , z, t] of l) if (veg.tr[t].arv) cabe(x, z, 3);
  for (const l of W.d.margem) for (let i = 2; i < l.length - 2; i += 2) { const x = l[i], z = l[i + 1]; let nx = l[i + 3] - l[i - 1], nz = l[i - 2] - l[i + 2]; const n = Math.hypot(nx, nz); if (n < .1) continue; nx /= n; nz /= n; if (surf(x + nx * 3, z + nz * 3) === 6) { nx = -nx; nz = -nz; }
    if (Math.abs(x) > 4050 || z < W.Z0 + 60 || z > W.Z0 + 8130 || ponte(x, z)) continue;
    const zo = hash2(Math.floor(i / 18) * 7 + 3, Math.round(l[0]) + 11), frente = x > -130 && x < 130 && z > 0 && z < 260 && nx > 0, rua = fora.some(q => Math.hypot(clamp((x - q.ax) * q.tx + (z - q.az) * q.tz, 0, q.L) * q.tx + q.ax - x, clamp((x - q.ax) * q.tx + (z - q.az) * q.tz, 0, q.L) * q.tz + q.az - z) < 30), tipo = rua ? (zo < .7 ? 1 : 2) : frente ? (zo < .82 ? 0 : 1) : zo < .30 ? 0 : zo < .78 ? 1 : 2;
    for (let k = 6; k >= 0; k--) { const a = hash2(x * 3.1 + k * 17, z * 2.3 + k), b = hash2(x * 1.7 + k * 5, z * 4.1 - k * 3), c = hash2(x * 5.3 - k, z * 1.9 + k * 13), v = (b - .5) * 5;
      let t, s, d; if (k < 3) { d = .5 + a * 2.6; if (c > [.75, .92, .6][tipo]) continue; t = b < .10 ? 'touceira' : b < .74 ? 'arb' : b < .86 ? 'samambaia' : 'tufo'; s = t === 'arb' ? .7 + a * .75 : t === 'tufo' ? 2 : 1 + a * .7; }
      else if (k < 5) { d = 2.2 + a * 5; if (c > [.55, .72, .22][tipo]) continue; t = b < .42 ? 'ligustro' : b < .74 ? 'mata2' : b < .82 ? 'bana' : 'arb'; s = t === 'mata2' ? .5 + a * .28 : t === 'ligustro' ? .75 + a * .45 : t === 'arb' ? 1.5 : 1; }
      else { d = 3 + a * 4.5; if (tipo ? c > .22 || k === 6 : c > .8) continue; t = tipo ? 'mata2' : 'bambu'; s = tipo ? .7 + a * .3 : 1 + a * .45; }
      const X = x + nx * d - nz * v, Z = z + nz * d + nx * v, T = veg.tr[veg.indice(t)], r = t === 'bambu' ? 4.2 : T.arv ? 3.6 : 1.3; if (!livre(X, Z, T.arv ? 2.4 : .9) || !cabe(X, Z, r)) continue;
      const y = H(X, Z); if (y < riverY(X, Z) + .12) continue; veg.pe(X, Z, t, s, T.arv); }
    for (let k = 0; k < (toque ? 0 : 7); k++) { const a = hash2(x * 2.9 + k * 7, z * 3.7 - k), b = hash2(x * 4.3 - k * 3, z * 1.3 + k * 11), c = hash2(x + k * 19, z - k * 23), d = .5 + a * 7.5, v = (b - .5) * 6, X = x + nx * d - nz * v, Z = z + nz * d + nx * v; if (c > .85 || !livre(X, Z, .8) || H(X, Z) < riverY(X, Z) + .1) continue; { const s = c < .16 ? .7 + a * .5 : 1.7 + b * 1.7, r = s * .3, y = H(X, Z), lo = Math.min(H(X + r, Z), H(X - r, Z), H(X, Z + r), H(X, Z - r)); if (y - lo > r * 1.6) continue; veg.pe(X, Z, c < .16 ? 'touceira' : 'tufo', s, false, undefined, lo - .06); } } } // a base entra no barranco pelo lado mais baixo; // capim alto no barranco: sem ele a terra nua mostra os degraus do relevo
}
