export const PLASTER = 4, BLOCK = 5, BRICK = 6, BOARD = 7, TILE = 10, FIBRE = 11, CONCRETE = 12, WOOD = 13, SHUTTER = 17, ZINC = 22, PLAIN = 24, ALUMINIUM = 27, STONE = 30, LAWN = 32, GLASS = 34;

const linear = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
export const paint = (hex, shade = 1) => [16, 8, 0].map(s => Math.min(255, Math.round(255 * Math.sqrt(linear((hex >> s & 255) / 255) * shade))));
export const hash = (x, z, k = 0) => { let h = Math.imul(Math.round(x * 10), 374761393) ^ Math.imul(Math.round(z * 10), 668265263) ^ Math.imul(k + 1, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return (h ^ h >>> 16) >>> 0; };
export function dice(x, z, k = 0) { let s = hash(x, z, k) || 1; const roll = () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; roll.pick = l => l[Math.floor(roll() * l.length)]; roll.between = (a, b) => a + (b - a) * roll(); return roll; }

const DEFAULTS = { [PLASTER]: 3 }, UP = [0, 1, 0];
export const row = (kind, seed = DEFAULTS[kind] ?? 0, w = 9, h = 99) => [kind, seed, w, h];

export class Frame {
  constructor(x, z, e, s, y = 0) { Object.assign(this, { x, z, e, s, y }); }
  static of(work, y = 0) { const l = Math.hypot(work.b[0] - work.a[0], work.b[1] - work.a[1]) + 1e-5; return new Frame(work.a[0], work.a[1], (work.b[0] - work.a[0]) / l, (work.b[1] - work.a[1]) / l, y); }
  static facing(x, z, dx, dz) { const l = Math.hypot(dx, dz) || 1; return new Frame(x, z, dz / l, -dx / l); }
  out(u, v) { return [this.x + this.e * u - this.s * v, this.z + this.s * u + this.e * v]; }
  into(x, z) { const p = x - this.x, q = z - this.z; return [p * this.e + q * this.s, q * this.e - p * this.s]; }
  at(u, v, turn = 0) { const [x, z] = this.out(u, v), c = Math.cos(turn), n = Math.sin(turn); return new Frame(x, z, this.e * c + this.s * n, this.s * c - this.e * n, this.y); }
}

export class Mesh {
  constructor(home, pool = null) { this.home = home; this.pool = pool; this.uses = new Map(); this.P = []; this.N = []; this.U = []; this.C = []; this.K = []; this.T = []; this.I = []; this.near = []; this.rows = new Map(); this.frame = home; this.small = false; }
  kind(r) { const k = r.join(); if (!this.rows.has(k)) { this.rows.set(k, this.T.length); this.T.push(r); } return this.rows.get(k); }
  in(frame, draw) { const was = this.frame; this.frame = frame; draw(this); this.frame = was; return this; }
  tiny(draw) { const was = this.small; this.small = true; draw(this); this.small = was; return this; }
  point(p) { const [x, z] = this.frame.out(p[0], p[2]), [u, v] = this.home.into(x, z); return [u, p[1] + this.frame.y, v]; }
  turn(n) { const x = this.frame.e * n[0] - this.frame.s * n[2], z = this.frame.s * n[0] + this.frame.e * n[2]; return [x * this.home.e + z * this.home.s, n[1], z * this.home.e - x * this.home.s]; }
  fan(points, color, r, uv, normal) {
    const [a, b] = points, d = points.at(-1), p = b.map((v, k) => v - a[k]), q = d.map((v, k) => v - a[k]); let n = normal || [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; const l = Math.hypot(...n) || 1; n = this.turn(n.map(v => v / l));
    const first = this.P.length, k = this.kind(r), list = this.small ? this.near : this.I;
    points.forEach((v, i) => { this.P.push(this.point(v)); this.N.push(n); this.U.push(r[0] === PLAIN || !uv ? [0, 0] : uv[i]); this.C.push(Array.isArray(color[0]) ? color[i] : color); this.K.push(k); });
    for (let i = 1; i + 1 < points.length; i++) list.push(first, first + i, first + i + 1);
  }
  quad(a, b, c, d, color, r, uv) { const w = Math.hypot(...b.map((v, k) => v - a[k])), h = Math.hypot(...d.map((v, k) => v - a[k])); this.fan([a, b, c, d], color, r, uv || [[0, 0], [w, 0], [w, h], [0, h]]); }
  both(a, b, c, d, color, r, gap = .012) { const p = b.map((v, k) => v - a[k]), q = d.map((v, k) => v - a[k]), n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], l = Math.hypot(...n) || 1, back = v => v.map((w, k) => w - n[k] / l * gap); this.quad(a, b, c, d, color, r); this.quad(back(b), back(a), back(d), back(c), color, r); }
  wall(x0, x1, y0, y1, z, color, r) { this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], color, r, r[0] === GLASS || r[0] === SHUTTER ? null : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); }
  box(x0, x1, y0, y1, z0, z1, color, r, skip = 'b') {
    const has = f => !skip.includes(f);
    if (has('f')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], color, r);
    if (has('t')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], color, r);
    if (has('d')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], color, r);
    if (has('e')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], color, r);
    if (has('c')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], color, r);
    if (has('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], color, r);
  }
  drum(x, z, rings, color, r, sides = 8) {
    const spot = (k, [y, w]) => { const a = k / sides * 2 * Math.PI; return [x + Math.sin(a) * w, y, z + Math.cos(a) * w]; };
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++) { const q = [spot(k, rings[i]), spot(k + 1, rings[i]), spot(k + 1, rings[i + 1]), spot(k, rings[i + 1])]; if (rings[i][1] < .02) this.fan([q[0], q[2], q[3]], color, r); else if (rings[i + 1][1] < .02) this.fan([q[0], q[1], q[2]], color, r); else this.quad(...q, color, r); }
    const top = rings.at(-1); if (top[1] > .02) this.fan(Array.from({ length: sides }, (_, k) => spot(k, top)), color, r, null, UP);
  }
  wheel(x, y, z, w, thick, color, r = row(PLAIN), sides = 9) {
    const spot = (k, side) => { const a = k / sides * 2 * Math.PI; return [x + side, y + Math.sin(a) * w, z + Math.cos(a) * w]; };
    for (let k = 0; k < sides; k++) this.quad(spot(k, thick / 2), spot(k + 1, thick / 2), spot(k + 1, -thick / 2), spot(k, -thick / 2), color, r);
    this.fan(Array.from({ length: sides }, (_, k) => spot(-k, thick / 2)), color, r); this.fan(Array.from({ length: sides }, (_, k) => spot(k, -thick / 2)), color, r);
  }
  beam(a, b, w, color, r) {
    const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d) || 1, flat = Math.hypot(d[0], d[2]), n = flat > .01 * l ? [-d[2] / flat * w, 0, d[0] / flat * w] : [w, 0, 0], up = flat > .01 * l ? [0, w, 0] : [0, 0, w], at = (p, i, j) => p.map((v, k) => v + n[k] * i + up[k] * j);
    for (const [i, j, p, q] of [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]) { const f = [at(a, i, j), at(b, i, j), at(b, p, q), at(a, p, q)]; const o = n.map((v, k) => v * (i + p) + up[k] * (j + q)), u = f[1].map((v, k) => v - f[0][k]), v = f[3].map((x, k) => x - f[0][k]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (c[0] * o[0] + c[1] * o[1] + c[2] * o[2] > 0) this.quad(...f, color, r); else this.quad(f[1], f[0], f[3], f[2], color, r); }
  }
  piece(key, frame, draw, scale = 1) {
    if (!this.pool) return this.in(frame, draw); const whole = key + (this.small ? '|near' : '');
    if (!this.pool.has(whole)) { const m = new Mesh(new Frame(0, 0, 1, 0)); m.small = this.small; draw(m); this.pool.set(whole, m); }
    const h = this.home, [x, z] = h.into(frame.x, frame.z), c = frame.e * h.e + frame.s * h.s, s = frame.s * h.e - frame.e * h.s, quarter = Math.abs(c) > .99999 ? (c > 0 ? 0 : 2) : Math.abs(s) > .99999 ? (s < 0 ? 1 : 3) : -1, r = (v, n) => +v.toFixed(n), at = [r(x, 2), r(frame.y, 2), r(z, 2)];
    if (!this.uses.has(whole)) this.uses.set(whole, []); this.uses.get(whole).push(quarter >= 0 ? [...at, quarter, ...Math.abs(scale - 1) > .001 ? [r(scale, 3)] : []] : [r(c * scale, 4), 0, r(-s, 4), at[0], 0, 1, 0, at[1], r(s * scale, 4), 0, r(c, 4), at[2]]);
    return this;
  }
  strip(rims, colors, r, uv) {
    const m = rims[0].length, k = this.kind(r), first = this.P.length, list = this.small ? this.near : this.I, n = this.turn([0, 1, 0]);
    rims.forEach(l => l.forEach((p, i) => { this.P.push(this.point(p)); this.N.push(n); this.U.push(uv(p)); this.C.push(colors[i]); this.K.push(k); }));
    for (let i = 0; i + 1 < rims.length; i++) for (let j = 0; j + 1 < m; j++) { const [a, b, c, d] = [first + i * m + j, first + i * m + j + 1, first + (i + 1) * m + j + 1, first + (i + 1) * m + j], [p, q, t] = [rims[i][j], rims[i][j + 1], rims[i + 1][j]], up = (q[2] - p[2]) * (t[0] - p[0]) - (q[0] - p[0]) * (t[2] - p[2]); if (up > 0) list.push(a, b, c, a, c, d); else list.push(a, d, c, a, c, b); }
  }
  count() { let n = (this.I.length + this.near.length) / 3; for (const [key, l] of this.uses) n += this.pool.get(key).count() * l.length; return n; }
  save(append, shared, nearOnly) {
    const n = this.P.length, low = [0, 1, 2].map(k => { let m = 1e9; for (const p of this.P) m = Math.min(m, p[k]); return Math.floor(m); }), e = [0, 1, 2].map(k => { let m = 1e-4; for (const p of this.P) m = Math.max(m, p[k] - low[k]); return +m.toFixed(4); }), plane = (T, width, f) => { const a = new T(n * width); for (let c = 0; c < width; c++) for (let i = 0; i < n; i++) a[i + c * n] = f(i, c); return append(a); };
    if (shared && Math.max(...e) < 65) e.fill(65.535);
    const grid = v => Math.round(v * 200) / 200, wrap = this.U.map(p => p.map(v => Math.abs(v) > 127 ? v % 127 : v));
    const all = [...this.I, ...this.near];
    return { detail: 1, n, t: all.length, l: nearOnly ? 0 : this.I.length, m: low, e, T: this.T, p: plane(Uint16Array, 3, (i, c) => Math.round(Math.max(0, Math.min(1, (grid(this.P[i][c]) - low[c]) / e[c])) * 65535)), N: plane(Int8Array, 3, (i, c) => Math.round(this.N[i][c] * 127)), c: plane(Uint8Array, 3, (i, c) => this.C[i][c]), u: plane(Int16Array, 2, (i, c) => Math.round(wrap[i][c] * 32) * 8), k: plane(Uint16Array, 1, i => this.K[i]), i: append(n < 65536 ? Uint16Array.from(all) : Uint32Array.from(all)) };
  }
}
