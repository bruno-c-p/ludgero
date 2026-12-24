// Física arcade dos veículos: suspensão no relevo real, derrapagem, colisão e dano.
import { THREE, U, clamp, lerp, damp, wrapA, pick } from './core.js';
import { W, H, surf, ground, collide, waterY } from './world.js';
import { mkCar, mkMoto, mkBici, aquecer } from './cars.js';
import { Human, randomLook } from './chars.js'; import { FROTA } from './frota/catalogo.js'; import * as Frota from './frota/index.js';
import { fx } from './fx.js'; import { enxuga } from './cena.js'; import { leve, motor, giro, fumaca } from './pedalada.js'; import { grau, solta, giraFrente, empina, faisca, ligaGrau } from './grau.js'; import { guia, noAr, encosta, assentou, molas } from './equilibrio.js';
import { rodar, pilotar, arrastar, solo, noChao, toque, caixas, rebate, trombada, empurra, vizinhos, maxVolante, jeito, contaGiro, TREME } from './fisica.js';
export const G = { cars: [], peds: [], bicis: [], time: 0, sc: null, veg: null, P: null }; ligaGrau(G);
export class Veh {
  constructor(kind, x, z, yaw = 0, col) {
    aquecer(); this.kind = kind; const m = this.m = kind === 'bici' ? mkBici(col ?? pick(Math.random, [0x2f6f8f, 0xa02820, 0x1c1d20, 0x3f7a4a, 0xc9c6bc])) : kind === 'moto' ? mkMoto(col ?? pick(Math.random, [0xa81418, 0x15161a, 0x15161a, 0xd8d8d8, 0x1c3f86])) : mkCar(kind === 'pm' || Object.hasOwn(FROTA, kind) ? kind : 'fusca', col);
    this.S = m.S; this.J = jeito(m.S); this.h = m.h; this.bici = !!m.bici; this.bpv = this.brv = this.bh = this.bhv = 0; this.hx = m.hx; this.hz = m.hz; this.x = x; this.z = z; this.yaw = yaw; this.vx = this.vz = this.vy = this.yr = 0; this.pitch = this.roll = this.steer = 0; this.th = 0; this.hb = 0; this.dmg = 0; this.vf = this.vl = 0; this.lat = 0; this.bp = this.br = 0; this.spin = 0; this.skid = 0; this.air = 0; this.sleep = 0; this.rpm = 0;
    this.y = ground(x, z, H(x, z) + 6, true); m.g.rotation.order = 'YXZ'; this.emp = this.empv = this.raspa = this.grau = 0; if (m.moto) m.body.rotation.order = 'ZXY'; this.mass = this.S.m || 900; this.big = !!m.big; this.moto = !!m.moto; this.tomb = 0; this.inc = 0; this.pav = 0; this.spinT = 0; this.q = null; if (m.wheels) for (const w of m.wheels) w.y0 = w.position.y; enxuga(m.g, () => this.sleep && !this.drv); G.sc.add(m.g); G.cars.push(this); this.place(); this.settle();
  }
  get speed() { return Math.hypot(this.vx, this.vz); }
  perto() { const p = G.P; return !!(p && G.roda) && Math.abs(this.x - p.x) < 45 && Math.abs(this.z - p.z) < 45; } // só aqui a roda sente o piso desenhado das casas (corpo.js); longe basta o terreno
  settle() { this.q = null; const [h, p, r] = this.apoio(0); this.y = h; this.pitch = p; this.roll = r; this.gv = 0; this.place(); }
  // chão embaixo de cada roda. O pneu engole a quina do meio-fio: a altura sobe no ritmo em que a roda anda
  apoio(dt) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), wb = this.S.wb || 2.4, f = this.S.zf ?? wb / 2, b = f - wb, w = this.moto ? 0 : this.hx * .85, Y = this.y + .7, q = this.q, k = q ? 1 - Math.exp(-dt * clamp(Math.abs(this.vf) / .16, 14, 75)) : 1, L = this.moto ? [[0, f], [0, b]] : [[w, f], [-w, f], [w, b], [-w, b]], n = L.length, ao = this.perto();
    this.q = L.map(([o, l], i) => { const X = this.x + c * o + s * l, Z = this.z - s * o + c * l; let g = ground(X, Z, Y, true); if (ao) { const sf = surf(X, Z); if (!sf || sf === 4) g = G.roda(X, Z, g, q ? Math.max(g, q[i]) + .25 : g + .45); } return q ? q[i] + clamp(g - q[i], -1.2, 1.2) * k : g; }); const Q = this.q; if (n === 2) return [(Q[0] + Q[1]) / 2, Math.atan2(Q[0] - Q[1], wb), 0]; this.torto = (Q[0] - Q[1] - Q[2] + Q[3]) / 4; return [(Q[0] + Q[1] + Q[2] + Q[3]) / 4, Math.atan2((Q[0] + Q[1] - Q[2] - Q[3]) / 2, wb), Math.atan2((Q[0] + Q[2] - Q[1] - Q[3]) / 2, 2 * w)];
  }
  // volante do jogador: mx de -1 (esquerda) a 1. Vira mais devagar com velocidade e volta rápido ao centro
  vira(mx, dt) { if (this.moto) return guia(this, mx, dt); const v = Math.abs(this.vf), t = -mx * maxVolante(this, v), r = dt * (mx ? lerp(3.4, 1.9, clamp(v / 30)) : 4.5) * this.J.volante * (this.steer * t < 0 ? 1.7 : 1); this.steer += clamp(t - this.steer, -r, r); }
  step(dt) {
    if (!this.drv && !this.ai && this.speed < .05) { if (!this.perto()) this.noPiso = 0; else if (!this.noPiso && G.pronto(this.x, this.z)) { this.noPiso = 1; const sf = surf(this.x, this.z); if (!sf || sf === 4) this.settle(); } } // parado no pátio de alguém: assenta quando o piso de lá está pronto
    if (this.sleep && !this.drv && !this.ai) { if (this.speed < .05 && Math.abs(this.yr) < .05 && !this.levanta()) return; this.sleep = 0; }
    this.motorista(dt); const n = clamp(Math.ceil(dt / (this.near || this.drv ? .0095 : .02)), 1, 6), h = dt / n; this.tonto = Math.max(0, (this.tonto || 0) - dt); if (this.levanta()) this.tomb = 0;
    const perto = vizinhos(this, this.speed * dt + .5).slice(); if (G.veg && surf(this.x, this.z) === 0) for (const t of G.veg.treesNear(this.x, this.z, this.hz + 1.5)) perto.push({ x: t[0], z: t[2], r: .2 * t[4] });
    for (let i = 0; i < n; i++) this.passo(h, perto);
    if (this.S.pedala) motor(this, dt);
    this.rpm = this.S.pedala ? this.pegou ? damp(Math.max(this.rpm, .09), giro(this), 9, dt) : 0 : damp(this.rpm, this.S.eletrica ? .12 + .88 * clamp(Math.abs(this.vf) / this.S.v) : Math.min(1, contaGiro(this) + (this.emp ? .14 + (this.th > 0 ? .12 : 0) : 0)), 9, dt); this.place(dt); this.rastro(dt);
    if (this.speed < .05 && Math.abs(this.yr) < .05 && this.air === 0 && !this.drv && !this.ai && (this.tomb || !this.moto || Math.abs(this.roll) < .1 && assentou(this)) && Math.abs(this.bhv) + Math.abs(this.bpv) + Math.abs(this.brv) < .01) { this.sleep = 1; this.vx = this.vz = this.vy = this.yr = 0; }
  }
  levanta() { const P = G.P; return this.tomb && (this.drv || P?.enter?.v === this && Math.hypot(P.x - this.x, P.z - this.z) < 1.5); } // quem vai montar põe a moto de pé
  passo(dt, perto) {
    const S = this.S, sf = surf(this.x, this.z), wet = U.uWet.value, s = Math.sin(this.yaw), c = Math.cos(this.yaw), chao = noChao(this, sf), off = chao === 0 || chao === 6, morto = this.dmg >= 1, no = this.air < .1; this.af = this.al = 0; this.skid = 0;
    if (no) {
      const wb = S.wb || 2.4, zf = S.zf ?? wb / 2, m0 = S.grip || 1, J = this.J, rg = (sf, u) => u * (TREME[sf] ? J.piso : 1), F = this.big ? .8 : 1.12, sa = noChao(this, surf(this.x + s * zf, this.z + c * zf)), st = noChao(this, surf(this.x + s * (zf - wb), this.z + c * (zf - wb))), ma = rg(sa, solo(sa, wet)) * m0 * F, mt = rg(st, solo(st, wet)) * m0 * F, o = { mu: ma, muT: mt * 1.03, off, morto, dh: Math.sin(this.pitch), dl: this.tomb ? 0 : Math.sin(this.roll) };
      if (this.tomb) arrastar(this, dt, ma); else if (this.moto) { pilotar(this, dt, o); grau(this, dt, o); } else rodar(this, dt, o);
    } else { this.yr *= 1 - dt * .25; this.vf = this.vx * s + this.vz * c; this.vl = this.vx * c - this.vz * s; }
    if (this.moto && (!no || this.tomb)) { solta(this, dt); if (!this.tomb) noAr(this, dt); } this.yaw += this.yr * dt; this.x += this.vx * dt; this.z += this.vz * dt; const L = W.X0 + 40, R = W.X0 + 8150, T = W.Z0 + 40, B = W.Z0 + 8150; if (this.x < L || this.x > R) { this.x = clamp(this.x, L, R); this.vx *= -.3; } if (this.z < T || this.z > B) { this.z = clamp(this.z, T, B); this.vz *= -.3; }
    for (const o of perto) { if (o.off) continue; const t = toque(this, o); if (!t) continue; if (o.obj && G.derruba?.(o, this)) continue; const v = rebate(this, t); if (v > 2.5) this.pancada(v, t[0], t[1], t[3], t[4]); }
    this.altura(dt, chao, sf); this.mola(dt, chao, no); giraFrente(this, dt); if (!this.hb) this.spinT += this.vf * dt;
  }
  // sobe e desce com o chão, voa em lombada e cai com peso
  altura(dt, chao, sf) {
    const y0 = this.y; this.vy -= 13 * dt; this.y += this.vy * dt; const [h, p, r] = this.apoio(dt), cola = this.air < .04 && this.vy > -2.5 ? .045 : 0;
    if (this.y <= h + cola) {
      const nv = clamp((h - y0) / dt, -14, 9), g0 = this.gv ?? nv; if (this.air > .12) { const q = Math.max(0, nv - this.vy, -this.vy); this.bhv -= Math.min(1.5, q * .22); this.bpv -= clamp(this.pitch - p, -.4, .4) * 2; if (this.vy < -7.5 && this.air > .3) { this.hurt((-this.vy - 7) * .035); fx.dust(this.x, h, this.z, 10); this.onCrash && this.onCrash(-this.vy); if (this.moto && this.vy < -11) this.cai(); } this.gv = clamp(nv, -4, 4); } else { this.gv = damp(g0, nv, 15, dt); { const q = clamp((this.gv - g0) / dt - 12, 0, 40) * Math.max(0, .185 - this.J.vao) * 3 * dt; if (q && !this.moto) { this.vx *= 1 - q; this.vz *= 1 - q; if (q > .012 && this.near && this.speed > 9 && Math.random() < .3) fx.sparks(this.x, this.y + .06, this.z, 2); } } this.bhv -= clamp((this.gv - g0) * .85, -.5, .5); }
      this.y = h; this.vy = this.gv; this.air = 0; const k = 1 - Math.exp(-dt * 24), dp = (p - this.pitch) * k; this.pitch += dp; this.pav = damp(this.pav, dp / dt, 12, dt); this.bp -= clamp(dp, -.03, .03) * .75; if (this.tomb) this.roll = damp(this.roll, this.tomb * 1.36, 7, dt); else { const dr = (r - this.roll) * (this.moto ? 1 - Math.exp(-dt * 6) : k); this.roll += dr; if (!this.moto) { this.br -= clamp(dr, -.03, .03) * .75; if (this.drv) this.yr += clamp(dr, -.01, .01) * 2.2 * clamp(this.speed / 12); } }
    } else { this.air += dt; this.pav = damp(clamp(this.pav, -1.4, 1.4), -.12, .5, dt); this.pitch = clamp(this.pitch + this.pav * dt, -.7, .7); if (this.tomb) this.roll = damp(this.roll, this.tomb * 1.36, 5, dt); }
    const wy = sf === 6 ? waterY(this.x, this.z) : -99; if (wy > this.y + .6 && !(chao === 1 && sf === 6)) { this.vx *= 1 - 2.2 * dt; this.vz *= 1 - 2.2 * dt; if (wy > this.y + 1.1) { if (!this.sunk) { this.sunk = 1; fx.splash(this.x, wy, this.z, 30); } this.dmg = 1; } }
  }
  // carroceria sobre molas: mergulha na freada, senta na arrancada, deita na curva, sacode em chão ruim
  mola(dt, chao, no) {
    const J = this.J, k = J.mola, a = J.amort, L = J.curso, q = L / .085, tp = no ? clamp(this.af * .0062 * J.mergulho, -.075 * q, .06 * q) : 0, tr = no && !this.moto ? clamp(this.al * .0098 * J.rola, -.105 * q, .105 * q) : 0, ru = no ? J.treme * TREME[chao] * Math.min(1, Math.abs(this.vf) / 11) : 0;
    if (ru) { const j = Math.sqrt(dt) * ru; this.bhv += (Math.random() - .5) * j * 1.5; this.brv += (Math.random() - .5) * j * 1.1; this.bpv += (Math.random() - .5) * j * .7; }
    this.bpv += ((tp - this.bp) * k - this.bpv * a) * dt; this.bp += this.bpv * dt; this.brv += ((tr - this.br) * k * .9 - this.brv * a) * dt; this.br += this.brv * dt; this.bhv += (-this.bh * k * 1.25 - this.bhv * a) * dt; this.bh += this.bhv * dt; this.bp = clamp(this.bp, -.1 * q, .09 * q); this.br = clamp(this.br, -.13 * q, .13 * q); if (this.bh < -L || this.bh > L) { this.bh = clamp(this.bh, -L, L); this.bhv *= -.2; }
  }
  rastro(dt) {
    faisca(this, dt);
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), S = this.S, sf = surf(this.x, this.z), gr = this.air < .1, vf = this.vf;
    if (this.skid > .2 && gr && this.near && !this.tomb) { const rw = (S.zf ?? S.wb / 2) - (S.wb || 2.4); for (const q of this.moto ? [0] : [-1, 1]) { const X = this.x + c * q * this.hx * .85 + s * rw, Z = this.z - s * q * this.hx * .85 + c * rw; if (sf === 1 || sf === 2) fx.skid(this, q, X, this.y + .03, Z, this.skid); if (Math.random() < dt * 70 * this.skid) sf === 1 || sf === 2 ? fx.pneu(X, this.y, Z, this.vx, this.vz, this.skid) : fx.dust(X, this.y + .1, Z, 1); } } else this.sk = null;
    if (this.tomb && this.speed > 3 && this.near && Math.random() < dt * 30) sf === 1 || sf === 2 || sf === 4 ? fx.fagulha(this.x, this.y + .05, this.z, this.vx, this.vz, 3) : fx.dust(this.x, this.y + .1, this.z, 1);
    if (gr && this.near && (sf === 3 || sf === 0) && Math.abs(vf) > 7 && Math.random() < dt * Math.abs(vf) * 1.1 * (1 - U.uWet.value)) fx.dust(this.x - s * this.hz, this.y + .1, this.z - c * this.hz, 1);
    if (this.dmg > .62 && Math.random() < dt * 14 * this.dmg) fx.smoke(this.x + s * this.hz * .7, this.y + 1, this.z + c * this.hz * .7, .8, this.dmg > .85 ? .04 : .35);
    if (S.pedala) fumaca(this, dt);
  }
  // moto e bicicleta vão ao chão e quem estava em cima sai voando
  cai(vx = this.vx, vz = this.vz) { if (!this.moto || this.tomb || this.god) return; const quem = this.drv || this.rider; this.tomb = Math.sign(this.inc || this.vl || (Math.random() - .5)) || 1; this.tomb *= -1; this.yr += (Math.random() - .5) * 3; if (quem) G.cai?.(this, vx, vz); this.th = this.hb = this.steer = this.grau = 0; }
  // a batida em si: v = velocidade no ponto; (nx,nz) aponta para fora do obstáculo
  pancada(v, nx, nz, X = this.x - nx * this.hx, Z = this.z - nz * this.hx) { this.crash(v, nx, nz, X, Z); this.tonto = Math.max(this.tonto || 0, clamp(v * .045, 0, .5) * (this.drv ? .4 : 1)); if (this.moto && v > (leve(this) ? 4.2 : 5.5)) this.cai(this.vx - nx * v * 1.1, this.vz - nz * v * 1.1); }
  // quem dirige aparece atrás do vidro, só de perto
  motorista(dt) {
    if (this.moto) return; const P = this.drv; if (P?.h) { const g = P.h.g; g.visible = !G.I?.fp || G.dentro; if (g.visible) { P.h.update(dt, 'sit', 0, this.aoVolante()); this.poe(g); } }
    const c = G.I?.cam?.position, D = c ? Math.hypot(c.x - this.x, c.z - this.z) : 1e9; if (this.ai && (this.mot ? D < 31 : this.dmg < 1 && D < 27)) { if (!this.mot) { this.look ||= randomLook(Math.random, this.cop ? { hat: 'quepe', shirt: 0x8a7a55, sleeve: 1 } : { hat: 0 }); this.mot = new Human(this.look, 1); G.sc.add(this.mot.g); } this.mot.update(dt, 'sit', 0, this.aoVolante()); this.poe(this.mot.g); } else this.tiraMot(); // entra a 27 m e sai a 31: enquanto existe, anda com o carro
  }
  aoVolante() { const V = this.m.dentro && Frota.vivo(this.m.dentro.nome); return { steer: this.steer, lugar: this.m.lugares?.[0], giro: V ? Frota.VOLTA : undefined, vn: V?.volante.n }; }
  poe(g) { this.seat(g.position); const b = this.m.body.rotation; g.rotation.order = 'YXZ'; g.rotation.set(-this.pitch + b.x, this.yaw, this.roll + b.z); }
  tiraMot() { if (!this.mot) return; G.sc.remove(this.mot.g); this.mot.mesh.skeleton.dispose(); this.mot = null; }
  hurt(d) { if (this.god) return; this.dmg = clamp(this.dmg + d / this.J.resiste); }
  crash(v, nx = 0, nz = 0, X = this.x - nx * this.hx, Z = this.z - nz * this.hx) { this.hurt(Math.max(0, v - 3) * .011); fx.sparks(X, this.y + .5, Z, clamp(v, 3, 16)); if (!(this.somT > G.time)) { this.somT = G.time + .12; this.onCrash && this.onCrash(v); G.som?.(v, this); } }
  place(dt) {
    const g = this.m.g, b = this.m.body; g.mexeu = 1; g.position.set(this.x, this.y, this.z); g.rotation.set(-this.pitch, this.yaw, this.roll); b.rotation.x = -this.bp; if (!this.moto) b.position.y = this.bh; if (this.moto) { b.rotation.z = Math.abs(this.roll) > .7 ? 0 : -this.inc - encosta(this, dt); g.position.y += Math.abs(Math.sin(this.roll)) > .6 ? (this.S.caida ?? .2) * Math.abs(Math.sin(this.roll)) : 0; empina(this, b); molas(this, b, this.m.wheels); } else b.rotation.z = this.br; const w = this.m.wheels, tr = this.remoto ? this.spin : this.spinT, tt = this.torto || 0; for (let i = 0; i < w.length; i++) { const f = this.moto ? i === 0 : i < 2; if (f) (this.m.dir || w[i]).rotation.y = this.m.dir ? clamp(this.steer, -.45, .45) : this.steer; w[i].children[0].rotation.x = (f ? this.spin : tr) / (w[i].r || this.S.r); if (tt && !this.moto) w[i].position.y = w[i].y0 + clamp(tt * (w[i].position.x > 0 ? 1 : -1) * (f ? 1 : -1), -.07, .07); }
    if (this.m.dentro && (this.near || this.drv)) { const ch = U.uWet.value > .05 && (this.drv || this.ai); let f = this.limpa || 0; if (dt && (ch || f)) { f += dt * (U.uWet.value > .6 ? 5.6 : 3.4); if (f >= 6.2832) f = ch ? f - 6.2832 : 0; } this.limpa = f; Frota.mexe(this.m, this.steer, f); }
    const u = this.m.u; if (u) { const on = this.drv || this.ai; u.uBr.value = on && (this.th < 0 && this.vf > .3 || this.hb) ? 1 : 0; u.uRe.value = on && this.th < 0 && this.vf < -.1 ? 1 : 0; u.uHL.value = damp(u.uHL.value, (this.drv || this.ai) && this.dmg < 1 && (U.uNight.value > .25 || this.drv && G.lights) ? 1 : 0, 6, dt || .1); u.uDmg.value = this.dmg; } if (u?.uLcd) u.uLcd.value.set(this.speed * 3.6, this.rpm, this.drv || this.ai ? 1 : 0); if (this.m.pezinho) this.m.pezinho.visible = !(this.drv || this.rider || this.tomb); if (this.m.siren) { const on = this.siren && this.dmg < 1; this.m.siren.forEach((m, i) => { const f = on ? (Math.sin(G.time * 13 + i * Math.PI) > 0 ? 7 : .25) : .25; m.material.color.setRGB(i ? .1 * f : 1 * f, .06 * f, i ? 1 * f : .06 * f); }); }
  }
  // assento do motorista em coordenadas do mundo
  seat(o) { const q = this.m.seat; o.set(q[0], q[1], q[2]); return this.m.body.localToWorld(o); }
  door(side = 1) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), l = (this.hx + .6) * side; return [this.x + c * l, this.z - s * l]; }
  remove() { G.sc.remove(this.m.g); const i = G.cars.indexOf(this); if (i >= 0) G.cars.splice(i, 1); this.gone = 1; if (this.rider) { G.sc.remove(this.rider.g); } this.tiraMot(); }
}
function leva(v, jx, jz, X, Z) { if (!v.remoto) return empurra(v, jx, jz, X, Z); const { vx, vz, yr } = v; empurra(v, jx, jz, X, Z); v.fila.toma?.(v.vx - vx, v.vz - vz, v.yr - yr); }
export function carCar(onHit) {
  const C = G.cars; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
    const a = C[i], b = C[j]; if (a.sleep && b.sleep || a.remoto && b.remoto) continue; const dx = a.x - b.x, dz = a.z - b.z, R = a.hz + b.hz + .5; if (dx * dx + dz * dz > R * R || Math.abs(a.y - b.y) > 1.5) continue;
    const t = caixas(a.x, a.z, Math.sin(a.yaw), Math.cos(a.yaw), a.hx, a.hz, b.x, b.z, Math.sin(b.yaw), Math.cos(b.yaw), b.hx, b.hz); if (!t) continue;
    // o de outro jogador não sai do lugar aqui: quem mexe nele é o dono
    const [nx, nz, p] = t, ka = a.remoto ? 0 : b.remoto ? 1 : b.mass / (a.mass + b.mass), kb = b.remoto ? 0 : 1 - ka, q = Math.max(0, p - .01); a.x += nx * q * ka; a.z += nz * q * ka; b.x -= nx * q * kb; b.z -= nz * q * kb;
    if (a.remoto || b.remoto) { const eu = a.remoto ? b : a, ele = a.remoto ? a : b, id = ele.nid || ele.vid; if (eu.bt?.id === id && eu.bt.ate > performance.now()) continue; } // o dono do outro já me contou esta batida
    const J = trombada(a, b, t); if (J) { const [v, jx, jz, X, Z] = J; if (v > .15) { a.sleep = b.sleep = 0; leva(a, jx, jz, X, Z); leva(b, -jx, -jz, X, Z); } if (v > 2.5) { const d = 1.3 * v / (a.mass + b.mass); a.remoto || a.pancada(d * b.mass, nx, nz, X, Z); b.remoto || b.pancada(d * a.mass, -nx, -nz, X, Z); if (a.remoto) G.bateRemoto?.(b, a, jx, jz, X, Z, d * b.mass); if (b.remoto) G.bateRemoto?.(a, b, -jx, -jz, X, Z, d * a.mass); onHit && onHit(a, b, v, J); } } a.place(); b.place();
  }
}
