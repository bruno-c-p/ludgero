// O que chega pronto pela rede: fila de estados suavizada e veículo conduzido por outro navegador.
import { clamp, wrapA, damp } from './core.js'; import { surf, ground } from './world.js'; import { G } from './veh.js'; import { fx } from './fx.js'; import { deLonge, fumaca } from './pedalada.js'; import { grauDeLonge, giraFrente, faisca } from './grau.js'; import { deLonge as deitaDeLonge } from './equilibrio.js'; import { noChao, vizinhos, toque } from './fisica.js';
export const agora = () => performance.now(), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;

// ---------- fila de estados de um dono, no relógio dele ----------
export class Fila {
  constructor(ang, atraso = 140) { this.atraso = atraso; this.ang = ang; this.q = []; this.off = null; }
  acerta(ms) { const o = agora() - ms; this.off = this.off === null || Math.abs(o - this.off) > 2000 ? o : Math.min(this.off + (agora() - (this.em || 0)) * .0022, o); this.em = agora(); }
  poe(ms, a) { this.acerta(ms); const u = this.q[this.q.length - 1]; if (u && ms <= u.ms) this.q.length = 0; else if (u && ms - u.ms > 600) this.q.push({ ms: ms - 200, a: u.a }); /* estava parado até agora há pouco */ this.q.push({ ms, a }); if (this.q.length > 30) this.q.shift(); }
  // devolve [estado misturado, segundos além do último estado]
  le() {
    const q = this.q; if (!q.length) return null; const t = agora() - this.off - this.atraso; while (q.length > 2 && q[1].ms <= t) q.shift(); const [A, B] = q; if (!B || t <= A.ms) return [A.a, B ? 0 : Math.max(0, (t - A.ms) / 1000)]; if (t >= B.ms) return [B.a, (t - B.ms) / 1000];
    const k = (t - A.ms) / (B.ms - A.ms), a = A.a, b = B.a; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 25) return [b, 0]; return [b.map((v, i) => typeof v !== 'number' || typeof a[i] !== 'number' ? v : this.ang.includes(i) ? a[i] + wrapA(v - a[i]) * k : a[i] + (v - a[i]) * k), 0];
  }
}

// ---------- amigo a pé: quem manda só avisa quando muda de rumo, então entre dois avisos ele segue reto ----------
// a: [x, y, z, giro, ..., x, y, z, giro no veículo em que está em pé]; v: velocidade de x, y e z em um dos dois sistemas
export const GAP = 66, reto = (a, v, T, i = 0) => { T = Math.min(T, .5); return [a[i] + v[0] * T, a[i + 1] + v[1] * T, a[i + 2] + v[2] * T]; };
export class Passos extends Fila {
  constructor() { super([3, 9]); }
  poe(ms, a, v = [0, 0, 0], i = 0) { this.acerta(ms); const u = this.q.at(-1); if (u && ms <= u.ms) this.q.length = 0; this.q.push({ ms, a, v, i }); if (this.q.length > 30) this.q.shift(); }
  leva(u, ms) { const a = u.a.slice(); a.splice(u.i, 3, ...reto(u.a, u.v, Math.max(0, ms - u.ms) / 1000, u.i)); return a; }
  le() {
    const q = this.q; if (!q.length) return null; const t = agora() - this.off - this.atraso; while (q.length > 2 && q[1].ms <= t) q.shift(); const [A, B] = q; if (!B) return [this.leva(A, t), Math.max(0, (t - A.ms) / 1000)]; if (t >= B.ms) return [this.leva(B, t), (t - B.ms) / 1000];
    const g = Math.min(GAP, B.ms - A.ms), k = (t - B.ms + g) / g; if (k <= 0) return [this.leva(A, t), 0]; const a = this.leva(A, B.ms - g), b = B.a; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 25) return [b, 0]; return [b.map((v, i) => this.ang.includes(i) ? a[i] + wrapA(v - a[i]) * k : a[i] + (v - a[i]) * k), 0];
  }
}

// ---------- veículo: em vez de mostrar o passado, calcula onde ele já está agora ----------
// lat: quanto a mensagem demora para chegar (ms), medido por rede.js. O erro de cada previsão some aos poucos, sem pulo
export const linha = { lat: 40 };
// onde um veículo no estado a estará daqui a T segundos, com o caminho curvando a w e acelerando a ac. Escorregando, o caminho curva diferente do bico, por isso as duas curvas vão na mensagem. Quem manda usa a mesma conta para saber se ainda precisa avisar
export function adiante(a, w, ac, T) {
  let x = a[0], z = a[2], vx = a[6], vz = a[8]; const N = 4, h = T / N, cw = Math.cos(w * h), sw = Math.sin(w * h);
  for (let i = 0; i < N && h; i++) { const q = Math.hypot(vx, vz) || 1, k = Math.max(0, q + ac * h) / q, X = (vx * cw + vz * sw) * k, Z = (vz * cw - vx * sw) * k; x += (vx + X) / 2 * h; z += (vz + Z) / 2 * h; vx = X; vz = Z; } return [x, z, vx, vz];
}
export const PREV = .45, giroDe = (a, V, i = 12) => V > 1 ? clamp(a[i], -2.2, 2.2) : 0; // 12 é o giro do bico, 14 a curva do caminho
export class Previsao extends Fila {
  constructor(max) { super([3, 4, 5], 0); this.max = max; this.e = [0, 0, 0, 0]; this.n = 0; this.v = 0; this.ex = null; }
  poe(ms, a) { const u = this.q.at(-1); super.poe(ms, a); const n = this.q.at(-1); this.ant = u && n.ms - u.ms < 700 && n.ms > u.ms ? u : null; this.ult = n; this.q = [n]; this.n++; if (this.ex && ms > this.ex.ms) this.ex = null; }
  // batida que eu senti e o dono ainda não me contou
  toma(dx, dz, dw) { const x = this.ex ||= { ms: agora() - (this.off || 0) + 2 * linha.lat + 40, t: agora(), x: 0, z: 0, w: 0, px: 0, pz: 0, pw: 0 }; x.x += dx; x.z += dz; x.w += dw; }
  le(dt = 0) {
    const u = this.q.at(-1); if (!u) return null; const a = u.a, p = this.ant && this.ult === u ? this.ant : null, idade = Math.max(0, (agora() - (this.off ?? agora()) + linha.lat - u.ms) / 1000), V = Math.hypot(a[6], a[8]), T = V < .35 ? 0 : Math.min(idade, this.max), vivo = idade > this.max + .5 ? 0 : 1, d = p ? (u.ms - p.ms) / 1000 : 1;
    const dito = a.length > 12, w = dito ? giroDe(a, V) : p && V > 1 ? clamp(wrapA(a[3] - p.a[3]) / d, -2.2, 2.2) : 0, ac = dito ? a[13] : p ? clamp((V - Math.hypot(p.a[6], p.a[8])) / d, -9, 5) * .6 : 0; // veículo conta o giro e a aceleração; ciclista, só dá para tirar de dois estados
    let [x, z, vx, vz] = adiante(a, dito ? giroDe(a, V, 14) : w, ac, T);
    let yaw = a[3] + w * T, y = a[1]; if (T) { const g = ground(a[0], a[2], a[1] + .7, true); if (Math.abs(a[1] - g) < .3) y += clamp(ground(x, z, a[1] + 1.2, true) - g, -2, 2); } if (!vivo) vx = vz = 0;
    const E = this.ex; if (E) { const m = Math.max(0, 1 - 1.1 * dt); E.px += E.x * dt; E.pz += E.z * dt; E.pw += E.w * dt; E.x *= m; E.z *= m; E.w *= m; x += E.px; z += E.pz; yaw += E.pw; vx += E.x; vz += E.z; if (agora() - E.t > 900) this.ex = null; }
    const e = this.e, S = this.s; if (S && this.v !== this.n) { e[0] = S[0] + S[4] * dt - x; e[1] = S[1] - y; e[2] = S[2] + S[5] * dt - z; e[3] = wrapA(S[3] + S[6] * dt - yaw); if (Math.hypot(e[0], e[2]) > 12) e.fill(0); } this.v = this.n; const k = Math.exp(-dt * (Math.hypot(e[0], e[2]) > 2 ? 4 : 7)); for (let i = 0; i < 4; i++) e[i] *= k;
    this.s = [x + e[0], y + e[1], z + e[2], yaw + e[3], vx, vz, w]; return [[x + e[0], y + e[1], z + e[2], yaw + e[3], a[4], a[5], vx, a[7] * vivo, vz, ...a.slice(9, 12)], w];
  }
}

// pedestre de bicicleta anda rápido demais para ser mostrado no passado: usa a mesma previsão dos veículos.
// O estado dele tem ângulo e velocidade [x, y, z, ângulo, pose, vel]; aqui vira posição e vetor
export class PrevisaoPed extends Previsao {
  poe(ms, a) { super.poe(ms, [a[0], a[1], a[2], a[3], 0, 0, Math.sin(a[3]) * a[5], 0, Math.cos(a[3]) * a[5], a[4]]); }
  le(dt) { const r = super.le(dt); if (!r) return null; const a = r[0]; return [[a[0], a[1], a[2], a[3], a[9], Math.hypot(a[6], a[8])], 0]; }
}

// ---------- veículos ----------
// giro, aceleração e curva do caminho, medidos do que o veículo andou
export function sente(v, dt) { const V = v.speed; if (v.yawA !== undefined && dt > 0) { const k = 1 - Math.exp(-dt * 40); const g = wrapA(v.yaw - v.yawA) / dt, r = Math.atan2(v.vx, v.vz); v.giroM += (g - v.giroM) * k; v.curso += ((V > 3 && v.velA > 3 ? wrapA(r - v.rumoA) / dt : g) - v.curso) * k; v.acel += (clamp((V - v.velA) / dt, -9, 5) - v.acel) * k; } else v.giroM = v.acel = v.curso = 0; v.yawA = v.yaw; v.velA = V; v.rumoA = Math.atan2(v.vx, v.vz); }
export const RUMO = v => [r2(clamp(v.giroM || 0, -9, 9)), r2(v.acel || 0), r2(clamp(v.curso || 0, -9, 9))];
export const corDe = v => v.m.u?.uC?.value.getHex?.() ?? null;
export const ESTADO = v => [r2(v.x), r2(v.y), r2(v.z), r3(wrapA(v.yaw)), r3(v.pitch), r3(v.roll), r2(v.vx), r2(v.vy), r2(v.vz), r3(v.steer), r2(v.rpm), r2(v.dmg)];
function passo(dt) { // no lugar de Veh.step quando o veículo é de outro
  const r = this.fila.le(dt); if (!r) return; const [a, w] = r; this.sleep = this.drv || this.ai || this.rider || Math.hypot(a[6], a[8]) > .3 ? 0 : 1; [this.x, this.y, this.z, this.yaw] = a; const q = 1 - Math.exp(-dt * 12); this.pitch += (a[4] - this.pitch) * q; this.roll += (a[5] - this.roll) * q; this.vx = a[6]; this.vy = a[7]; this.vz = a[8]; this.steer += (a[9] - this.steer) * q; this.rpm += (a[10] - this.rpm) * q; this.dmg = a[11]; if (this.dmg < 1) this.sunk = this.burn = 0; this.tomb = this.moto && Math.abs(this.roll) > .8 ? Math.sign(this.roll) : 0;
  const s = Math.sin(this.yaw), c = Math.cos(this.yaw), m = this.marcas | 0; this.vf = this.vx * s + this.vz * c; this.vl = this.vx * c - this.vz * s; this.yr = damp(this.yr, w + (this.fila.ex?.w || 0), 9, dt); this.hb = m & 1; this.th = m & 2 ? -1 : m & 4 ? 1 : 0; this.skid = Math.abs(this.vl) > 2.4 || this.hb && Math.abs(this.vf) > 4 ? .6 : 0; this.air = 0;
  if (this.moto) { grauDeLonge(this, m, dt); deitaDeLonge(this, dt); } { giraFrente(this, dt); const f = this.vf; this.af = clamp((f - (this.vfa ?? f)) / Math.max(dt, .004), -10, 8); this.vfa = this.vfa === undefined ? f : this.vfa + (f - this.vfa) * Math.min(1, dt * 8); this.af *= .35; this.al = clamp(this.yr * f, -10, 10); this.mola(dt, noChao(this, surf(this.x, this.z)), true); }
  if (this.near && Math.abs(this.vf) > .6) for (const o of vizinhos(this).slice()) if (o.obj && toque(this, o)) G.derruba?.(o, this); // cone e lixeira voam em todas as telas
  if (this.S.pedala) { deLonge(this, dt); fumaca(this, dt); }
  this.motorista(dt); this.place(dt); faisca(this, dt); if (this.near && this.skid && Math.random() < dt * 25) fx.pneu(this.x - s * this.hz * .7, this.y, this.z - c * this.hz * .7, this.vx, this.vz, .5); if (this.near && this.dmg > .62 && Math.random() < dt * 14 * this.dmg) fx.smoke(this.x + s * this.hz * .7, this.y + 1, this.z + c * this.hz * .7, .8, this.dmg > .85 ? .04 : .35); this.buz = m & 8 && this.drv && agora() - this.drv.fila.em < 2500 ? 1 : 0; if (this.m.siren) this.siren = m & 16 ? 1 : 0;
}
// batida no carro de outro: ninguém manda mensagem por ela. Quando o dano sobe junto com um tranco na velocidade, foi batida;
// toca na hora em que ela aparece na tela. Se quem bateu nele fui eu, o meu carro já fez o barulho.
export function chegaCarro(v, ms, a) {
  const u = v.fila.q.at(-1); v.fila.poe(ms, a); if (!u || ms <= u.ms || ms - u.ms > 1500 || !(a[11] > u.a[11])) return; const vel = Math.hypot(a[6] - u.a[6], a[7] - u.a[7], a[8] - u.a[8]); if (vel < 3) return;
  setTimeout(() => { if (!v.gone && !G.cars.some(c => c !== v && !c.remoto && agora() - (c.bateu || -1e9) < 900 && Math.hypot(c.x - v.x, c.z - v.z) < 9)) v.onCrash?.(vel); }, v.fila.atraso);
}
export function deOutro(v, on, atraso) { if (on) { if (v.remoto) return; v.remoto = 1; v.yawA = undefined; v.fila = new Previsao(atraso ? .85 : PREV); v.step = passo; v.crash = () => { }; v.hurt = d => G.manda({ t: 'd', id: v.nid || v.vid, d: r2(Math.min(.2, d)) }); } else if (v.remoto) { v.remoto = 0; v.buz = 0; delete v.step; delete v.crash; delete v.hurt; v.gv = undefined; v.sleep = 0; v.air = 0; v.q = null; v.inc = v.incv = 0; v.spinT = v.spin; } }
