// Quais ruas são pista de avenida com canteiro no meio, que têm um sentido só: ao lado corre outra rua, paralela, a 3 a 12 m.
// É a conta de `canteiro` e `trecho`, em pipeline/gerador/js/piso.js. mundo.mjs grava os números junto das ruas, no mesmo mundo.json, porque eles mudam quando o mapa cresce.
const LADO = 16, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Números, em ordem, das ruas de world.json que são pista de avenida com canteiro. */
export function canteiros(roads) {
  const R = roads.map(r => { const p = []; for (let i = 0; i < r[6].length; i += 2) p.push([r[6][i], r[6][i + 1]]); const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { w: r[1], u: r[3], b: r[4], n: r[5], p, L, len: L.at(-1), car: !/footway|steps|path|pedestrian|track/.test(r[0]) }; });
  // pedaços de rua por quadrado de 16 m, na ordem das ruas: no empate vale o primeiro
  const grade = new Map(); for (const r of R) if (r.car) for (let s = 1; s < r.p.length; s++) {
    const a = r.p[s - 1], b = r.p[s], L = r.L[s] - r.L[s - 1]; if (L < .01) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, hw = r.w / 2, t = { r, a, tx, tz, L, hw }, m = Math.ceil(L / 12), F = hw + 6;
    for (let q = 0; q < m; q++) { const x0 = a[0] + tx * L * q / m, z0 = a[1] + tz * L * q / m, x1 = a[0] + tx * L * (q + 1) / m, z1 = a[1] + tz * L * (q + 1) / m; for (let i = Math.floor((Math.min(x0, x1) - F) / LADO); i <= (Math.max(x0, x1) + F) / LADO; i++) for (let j = Math.floor((Math.min(z0, z1) - F) / LADO); j <= (Math.max(z0, z1) + F) / LADO; j++) { const k = `${i},${j}`, l = grade.get(k); l ? l.includes(t) || l.push(t) : grade.set(k, [t]); } }
  }
  /** O pedaço de rua com a beira mais perto do ponto. */
  const trecho = (x, z) => { let b = null, bd = 1e9; for (const s of grade.get(`${Math.floor(x / LADO)},${Math.floor(z / LADO)}`) || []) { const X = x - s.a[0], Z = z - s.a[1], t = clamp(X * s.tx + Z * s.tz, 0, s.L), d = Math.hypot(X - s.tx * t, Z - s.tz * t) - s.hw; if (d < bd) { bd = d; b = s; } } return b && { ...b, e: bd }; };
  const em = (r, d) => { let i = 1; while (i < r.L.length - 1 && r.L[i] < d) i++; const a = r.p[i - 1], b = r.p[i], l = r.L[i] - r.L[i - 1] || 1, t = (d - r.L[i - 1]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return R.flatMap((r, n) => {
    if (!r.car || !r.u || r.b) return []; let v = 0;
    for (const f of [.2, .5, .8]) { const [x, z, tx, tz] = em(r, r.len * f); for (const s of [-1, 1]) for (let m = 3; m < 12; m += .5) { const t = trecho(x - tz * s * m, z + tx * s * m); if (t && t.r !== r && (m >= 6 || t.r.n && t.r.n === r.n) && Math.abs(t.tx * tx + t.tz * tz) > .93 && Math.abs(t.e + t.hw) < .5) { v += s; break; } } }
    return Math.abs(v) > 1 ? [n] : [];
  });
}
