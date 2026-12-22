// O que chega pronto pela rede: fila de estados suavizada e veículo conduzido por outro navegador.
import { clamp, wrapA } from './core.js'; import { surf } from './world.js'; import { G } from './veh.js'; import { fx } from './fx.js';
export const agora = () => performance.now(), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;

// ---------- fila de estados de um dono, no relógio dele ----------
export class Fila {
  constructor(ang, atraso = 140) { this.atraso = atraso; this.ang = ang; this.q = []; this.off = null; }
  poe(ms, a) { const o = agora() - ms; this.off = this.off === null || Math.abs(o - this.off) > 2000 ? o : Math.min(this.off + .4, o); const u = this.q[this.q.length - 1]; if (u && ms <= u.ms) this.q.length = 0; else if (u && ms - u.ms > 600) this.q.push({ ms: ms - 200, a: u.a }); /* estava parado até agora há pouco */ this.q.push({ ms, a }); if (this.q.length > 30) this.q.shift(); this.em = agora(); }
  // devolve [estado misturado, segundos além do último estado]
  le() {
    const q = this.q; if (!q.length) return null; const t = agora() - this.off - this.atraso; while (q.length > 2 && q[1].ms <= t) q.shift(); const [A, B] = q; if (!B || t <= A.ms) return [A.a, B ? 0 : Math.max(0, (t - A.ms) / 1000)]; if (t >= B.ms) return [B.a, (t - B.ms) / 1000];
    const k = (t - A.ms) / (B.ms - A.ms), a = A.a, b = B.a; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 25) return [b, 0]; return [b.map((v, i) => typeof v !== 'number' || typeof a[i] !== 'number' ? v : this.ang.includes(i) ? a[i] + wrapA(v - a[i]) * k : a[i] + (v - a[i]) * k), 0];
  }
}

// ---------- veículos ----------
export const corDe = v => v.m.u?.uC?.value.getHex?.() ?? null;
export const ANG = [3, 4, 5]; // giro, arfagem, rolagem na lista abaixo
export const ESTADO = v => [r2(v.x), r2(v.y), r2(v.z), r3(wrapA(v.yaw)), r3(v.pitch), r3(v.roll), r2(v.vx), r2(v.vy), r2(v.vz), r3(v.steer), r2(v.rpm), r2(v.dmg)];
function passo(dt) { // no lugar de Veh.step quando o veículo é de outro
  const e = this.fila.le(); if (!e) return; const [a, sobra] = e, k = Math.min(sobra, .25), vivo = sobra < .5 ? 1 : 0, y0 = this.yaw; this.sleep = this.drv || this.ai || this.rider ? 0 : 1; this.x = a[0] + a[6] * k * vivo; this.y = a[1]; this.z = a[2] + a[8] * k * vivo; this.yaw = a[3]; this.pitch = a[4]; this.roll = a[5]; this.vx = a[6] * vivo; this.vy = a[7] * vivo; this.vz = a[8] * vivo; this.steer = a[9]; this.rpm = a[10]; this.dmg = a[11]; if (this.dmg < 1) this.sunk = this.burn = 0;
  const s = Math.sin(this.yaw), c = Math.cos(this.yaw), m = this.marcas | 0; this.vf = this.vx * s + this.vz * c; this.vl = this.vx * c - this.vz * s; this.yr = clamp(wrapA(this.yaw - y0) / Math.max(dt, .004), -3, 3); this.hb = m & 1; this.th = m & 2 ? -1 : m & 4 ? 1 : 0; this.skid = Math.abs(this.vl) > 2.4 || this.hb && Math.abs(this.vf) > 4 ? .6 : 0; this.air = 0;
  if (this.heli) { this.spin += this.rpm * 34 * dt; this.m.rotor.rotation.y = this.spin; this.m.tail.rotation.x = this.spin * 2.3; } else if (!this.boat) { this.spin += this.vf * dt; this.mola(dt, 0, this.vf, surf(this.x, this.z), true); }
  if (!this.boat) this.motorista(dt); this.place(dt); if (this.near && this.skid && !this.heli && !this.boat && Math.random() < dt * 25) fx.smoke(this.x - s * this.hz * .7, this.y + .2, this.z - c * this.hz * .7, .5); if (this.near && this.dmg > .62 && Math.random() < dt * 14 * this.dmg) fx.smoke(this.x + s * this.hz * .7, this.y + 1, this.z + c * this.hz * .7, .8, this.dmg > .85 ? .04 : .35); this.buz = m & 8 && this.drv && agora() - this.drv.fila.em < 2500 ? 1 : 0; if (this.m.siren) this.siren = m & 16 ? 1 : 0;
}
// batida no carro de outro: ninguém manda mensagem por ela. Quando o dano sobe junto com um tranco na velocidade, foi batida;
// toca na hora em que ela aparece na tela. Se quem bateu nele fui eu, o meu carro já fez o barulho.
export function chegaCarro(v, ms, a) {
  const u = v.fila.q.at(-1); v.fila.poe(ms, a); if (!u || ms <= u.ms || ms - u.ms > 1500 || !(a[11] > u.a[11])) return; const vel = Math.hypot(a[6] - u.a[6], a[7] - u.a[7], a[8] - u.a[8]); if (vel < 3) return;
  setTimeout(() => { if (!v.gone && !G.cars.some(c => c !== v && !c.remoto && agora() - (c.bateu || -1e9) < 900 && Math.hypot(c.x - v.x, c.z - v.z) < 9)) v.onCrash?.(vel); }, v.fila.atraso);
}
export function deOutro(v, on, atraso) { if (on) { if (v.remoto) return; v.remoto = 1; v.fila = new Fila(ANG, atraso); v.step = passo; v.crash = () => { }; v.hurt = d => G.manda({ t: 'd', id: v.nid || v.vid, d: r2(Math.min(.2, d)) }); } else if (v.remoto) { v.remoto = 0; v.buz = 0; delete v.step; delete v.crash; delete v.hurt; v.gv = undefined; v.sleep = 0; v.air = 0; } }
