// Grafo de ruas: rotas, GPS e motoristas.
import { clamp, wrapA, U } from './core.js'; import { mira } from './equilibrio.js';
import { W, along, nearestRoad } from './world.js';
// distância do eixo ao meio da faixa; com vaga na rua, o carro anda mais perto do eixo para não raspar nos parados
export const faixa = r => r.cant ? .3 : r.pin?.[5] ? Math.max(.9, (r.w / 2 - 1.55) / 2) : r.w > 4.6 ? r.w * .25 : .4;
export const endP = (r, e) => e ? r.p[r.p.length - 1] : r.p[0];
export const deg = (r, e) => (W.nodes.get(W.nk(endP(r, e))) || []).length;
export function route(ax, az, bx, bz) {
  const ok = r => r.car && r.c !== 'service' && r.c !== 'unknown', A = nearestRoad(ax, az, ok), B = nearestRoad(bx, bz, ok); if (!A.r || !B.r) return [[bx, bz]]; const seg = (r, a, b) => { const o = [], s = Math.sign(b - a) || 1; for (let d = a; (b - d) * s > 0; d += s * 6) { const q = along(r, d); o.push([q[0], q[1]]); } const q = along(r, b); o.push([q[0], q[1]]); return o; }; if (A.r === B.r) return seg(A.r, A.t, B.t);
  const dist = new Map(), prev = new Map(), H = []; const push = (c, k, p) => { if (dist.has(k) && dist.get(k) <= c) return; dist.set(k, c); prev.set(k, p); H.push([c, k]); let i = H.length - 1; while (i) { const j = (i - 1) >> 1; if (H[j][0] <= H[i][0]) break; [H[i], H[j]] = [H[j], H[i]]; i = j; } }; const pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let m = i; const a = 2 * i + 1; if (a < H.length && H[a][0] < H[m][0]) m = a; if (a + 1 < H.length && H[a + 1][0] < H[m][0]) m = a + 1; if (m === i) break; [H[i], H[m]] = [H[m], H[i]]; i = m; } } return t; };
  push(A.t, W.nk(endP(A.r, 0)), [null, A.r, A.t, 0]); push(A.r.len - A.t, W.nk(endP(A.r, 1)), [null, A.r, A.t, A.r.len]); const k0 = W.nk(endP(B.r, 0)), k1 = W.nk(endP(B.r, 1)); let best = 1e9, bk = null; while (H.length) { const [c, k] = pop(); if (c > dist.get(k)) continue; if (c >= best) break; if (k === k0 && c + B.t < best) { best = c + B.t; bk = [k, 0]; } if (k === k1 && c + B.r.len - B.t < best) { best = c + B.r.len - B.t; bk = [k, B.r.len]; } for (const [ri, e] of W.nodes.get(k)) { const r = W.roads[ri]; if (!ok(r)) continue; const w = r.c === 'residential' ? 1.25 : r.s === 3 ? 1.5 : 1; push(c + r.len * w, W.nk(endP(r, 1 - e)), [k, r, e ? r.len : 0, e ? 0 : r.len]); } }
  if (!bk) return [[bx, bz]]; const parts = [seg(B.r, bk[1], B.t)]; let k = bk[0], g = 0; while (k && g++ < 900) { const p = prev.get(k); parts.push(seg(p[1], p[2], p[3])); k = p[0]; } return parts.reverse().flat();
}
// caminhante de rua: mantém um alvo à frente do carro
// quanto movimento a rua tem: avenida e rua de ligação puxam carro e gente, rua de bairro fica calma
// de dia o trânsito se junta na rua de quem joga. À noite ele se espalha pela cidade; juntar também à noite não deu mais carro por perto nem custo diferente (Mac, 2592x1458 travado)
export const ruaCheia = () => U.uNight.value < .5;
export const movimento = r => r.c === 'primary' || r.c === 'secondary' ? 1 : r.c === 'tertiary' ? .7 : .2;
export class Path {
  constructor(r, d, dir) { this.r = r; this.d = d; this.dir = dir; this.turn = 0; this.nx = null; }
  pick() { const e = this.dir > 0 ? 1 : 0, L = W.nodes.get(W.nk(endP(this.r, e))) || []; const q = this.dir > 0 ? along(this.r, this.r.len) : along(this.r, 0), hx = q[2] * this.dir, hz = q[3] * this.dir; let bw = -1, b = null; for (const [ri, en] of L) { const r = W.roads[ri]; if (ri === this.r.i) continue; const p = along(r, en ? r.len : 0), s = en ? -1 : 1, dot = hx * p[2] * s + hz * p[3] * s; if (dot < -.75) continue; let w = Math.random() + (dot > .8 ? .35 : 0) + (ruaCheia() ? movimento(r) * .5 : 0); if (r.c === 'service' || r.c === 'unknown') w *= .12; else if (r.s === 3) w *= .5; if (r.cant && en) w *= .001; if (deg(r, 1 - en) < 2) w *= .02; /* rua sem saída: quase ninguém entra, a volta no fim é apertada */ if (w > bw) { bw = w; b = [r, en, dot, hx * p[3] * s - hz * p[2] * s]; } } return b; }
  target(x, z, look) {
    let g = 0; for (;;) { const [px, pz, tx, tz] = along(this.r, this.d); const o = faixa(this.r), X = px - tz * this.dir * o, Z = pz + tx * this.dir * o; const D = Math.hypot(X - x, Z - z); if (D > look || g++ > 60) { return [X, Z]; } this.d += this.dir * 1.2; const left = this.dir > 0 ? this.r.len - this.d : this.d; if (left < 14 && !this.nx) this.nx = this.pick() || [this.r, this.dir > 0 ? 1 : 0, -1]; if (left <= 0) { const n = this.nx || this.pick() || [this.r, this.dir > 0 ? 1 : 0, -1]; this.r = n[0]; this.dir = n[1] ? -1 : 1; this.d = n[1] ? this.r.len - .5 : .5; this.nx = null; this.saiu = n[2]; this.lado = n[3] || 0; } }
  }
  // quanto a pista vira perto do alvo: 1 é reta, 0 é esquina de 90 graus. Conta a esquina que vem, a que o carro ainda está fazendo e a curva fechada no meio da rua
  get feito() { return this.dir > 0 ? this.d : this.r.len - this.d; }
  get direita() { return (this.nx ? this.nx[3] || 0 : this.feito < 9 ? this.lado || 0 : 0) > .4; } // curva para a direita, junto da guia: o alvo fica mais perto para o carro não cortar por cima da esquina
  get volta() { return this.saiu === -1 && this.feito < 14; } // rua sem saída: está fazendo a volta
  get slow() {
    const r = this.r, feito = this.feito, a = along(r, clamp(this.d - this.dir * 9, 0, r.len)), b = along(r, clamp(this.d + this.dir * 6, 0, r.len));
    return Math.min(this.nx ? this.nx[2] : 1, feito < 9 ? this.saiu ?? 1 : 1, a[2] * b[2] + a[3] * b[3]);
  }
}
export function drive(v, tx, tz, spd, dt, agg = 0) {
  const a = wrapA(Math.atan2(tx - v.x, tz - v.z) - v.yaw), vf = v.vf; if (v.rev > 0) { v.rev -= dt; v.th = -1; v[v.moto ? 'pede' : 'steer'] = clamp(-a, -.55, .55); v.hb = 0; return; }
  const ms = Math.abs(vf) > 18 ? .22 : .6; const st = clamp(a * 1.25, -ms, ms); if (v.moto) mira(v, a, Math.hypot(tx - v.x, tz - v.z), dt); else v.steer += clamp(st - v.steer, -dt * 4, dt * 4); const s = spd * (1 - Math.min(.72, Math.abs(a) * .62)); v.hb = agg && Math.abs(a) > 1.1 && vf > 10 ? 1 : 0; v.th = vf < s - .5 ? (agg ? 1 : .62) : vf > s + 1.5 ? (vf > s + 5 || s < .5 ? -1 : -.45) : s < .3 ? (Math.abs(vf) > .3 ? -.6 : 0) : .1; if (spd > 2 && Math.abs(vf) < .6) { v.stk = (v.stk || 0) + dt; if (v.stk > 1.6) { v.rev = 1.3; v.stk = 0; } } else v.stk = 0;
}
export function follow(v, pts, spd, dt, agg) { // segue polilinha
  v.pi ||= 0; while (v.pi < pts.length - 1 && Math.hypot(pts[v.pi][0] - v.x, pts[v.pi][1] - v.z) < 7 + Math.abs(v.vf) * .45) v.pi++; const p = pts[v.pi], q = pts[Math.min(pts.length - 1, v.pi + 4)], o = pts[Math.max(0, v.pi - 1)]; const c = Math.abs(wrapA(Math.atan2(q[0] - p[0], q[1] - p[1]) - Math.atan2(p[0] - o[0], p[1] - o[1]))) || 0; drive(v, p[0], p[1], spd * (1 - Math.min(.65, c * .55)), dt, agg); return v.pi >= pts.length - 1;
}
