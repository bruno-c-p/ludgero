// A cidade viva numa sala: trânsito, carros parados, pedestres, vacas e polícia são os mesmos para todo mundo.
// Cada um tem um dono, que é o navegador que simula; os outros só mostram. A sala (servidor/src/sala.js) troca o dono
// quando ele sai, esconde a aba ou se afasta. Quem está longe daqui fica só como dado, sem modelo na cena.
import { clamp, wrapA, rng } from './core.js'; import { H, normalAt, nearestRoad, along } from './world.js'; import { G, Veh } from './veh.js'; import { Human } from './chars.js'; import { Path } from './nav.js'; import { Ped } from './life.js'; import { anima } from './vida_praca.js'; import { pedala, apeia } from './ciclistas.js'; import { remota, batida } from './queda.js'; import { Fila, PrevisaoPed, deOutro, chegaCarro, ESTADO, RUMO, corDe, agora, r2, r3 } from './remoto.js';
const VEM = 340, VAI = 390, ATRASO = 480, POSE = ['idle', 'walk', 'run', 'chat', 'banco', 'dance', 'down', 'swim', 'aim', 'fone', 'oi', 'pedala'], ruaDeCarro = r => r.car && r.len > 25 && r.c !== 'service' && r.c !== 'unknown', dado = v => v !== undefined && v !== null && v !== 0;
const semente = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; }; export const vacaDe = id => rng(semente(id)); // a mesma pinta em todas as telas
const limpo = o => Object.fromEntries(Object.entries(o).filter(([, v]) => dado(v)));

// ---------- da cena para a rede ----------
const tipo = o => o instanceof Veh ? 'c' : o instanceof Ped ? 'p' : 'v';
function estado(o, t) { if (t === 'c') return [...ESTADO(o), (o.hb ? 1 : 0) | (o.th < 0 ? 2 : o.th > 0 ? 4 : 0) | (o.siren ? 16 : 0), ...RUMO(o)]; if (t === 'p') return [r2(o.x), r2(o.y), r2(o.z), r3(wrapA(o.yaw)), Math.max(0, POSE.indexOf(o.st)), r2(o.vel || 0)]; return [r2(o.x), r2(o.y), r2(o.z), r3(wrapA(o.yaw)), o.run ? 2 : o.go ? 1 : 0, 0]; }
function extra(o, t) { if (t === 'c') return limpo({ u: o.cop ? 'cop' : o.ai === 'tr' ? 'tr' : o.pk ? 'pk' : '', c: corDe(o), l: o.look, v: o.vmax && r2(o.vmax), k: o.pk, f: o.cop ? 1 : 0, m: o.rider ? 1 : 0 }); if (t === 'p') return limpo({ l: o.h.look, fx: o.fx, vez: o.vez, pose: o.pose, py: o.py, sy: o.sy, lu: o.lugar, an: o.guia ? 1 : 0, bk: o.bk, fg: o.fg, f: o.cop ? 1 : 0, morto: o.hp <= 0 ? 1 : 0 }); return { k: o.k }; }
const chave = (a, t, o) => t === 'c' && !o.ai && o.speed < .3 ? [a[0].toFixed(1), a[2].toFixed(1), a[3].toFixed(1), a[11]].join() : (t === 'c' ? a.slice(0, 13) : a).join();

// ---------- da rede para a cena ----------
const look = l => { l = { ...l }; l.av = clamp(l.av | 0, 0, 14); return l; };
function pedPasso(dt) { // no lugar de Ped.update
  const e = this.fila.le(dt), P = G.P; if (e) { const a = e[0]; this.x = a[0]; this.y = a[1]; this.z = a[2]; this.yaw = a[3]; this.vel = e[1] > .6 ? 0 : a[5]; } const dx = this.x - P.pos[0], dz = this.z - P.pos[2], D = this.D = Math.hypot(dx, dz), g = this.h.g; this.txtT -= dt; this.h.setLod(D < 14 ? 0 : 1); if (!this.bike && remota(this, this.down, dt)) return; g.position.set(this.x, this.y, this.z); g.rotation.y = this.yaw; g.visible = D < 260;
  const c = P.car; if (c && !this.down && D < 6 && c.speed > 2.5 && !(this.bat > G.time)) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), f = dx * s + dz * k, l = dx * k - dz * s; if (Math.abs(f) < c.hz + .3 && Math.abs(l) < c.hx + .3) { this.bat = G.time + 3; this.hurt(c.speed * 5, c.vx * .85, c.vz * .85); c.hurt(.008); G.crime(14, this); G.shake = .3; } } // atropelei: o dono derruba, a ficha é minha
  if (this.bike) return pedala(this, this.vel || 0, dt); if (D < 170) { this.da = (this.da || 0) + dt; this.fr = (this.fr | 0) + 1; const n = D < 22 ? 1 : D < 45 ? 2 : D < 80 ? 4 : 8; if (this.fr % n === 0) { const st = (this.st === 'walk' || this.st === 'run') && !(this.vel > .05) ? 'idle' : this.st, a = D < 5 && (st === 'idle' || st === 'chat' || st === 'banco') ? wrapA(Math.atan2(-dx, -dz) - this.yaw) : 0; this.h.vez = this.vez; this.h.morto = this.morto; if (this.ik) anima(this, G.time); this.h.update(this.da, st, this.vel || 0, { pitch: 0, olha: Math.abs(a) < 1.3 && !this.foto && !(this.ik && this.ik.fone) ? a * (D < 3 ? .8 : .4) : 0, ik: this.ik, assento: this.assento, vez: this.vez }); this.da = 0; } }
}
function pedDeOutro(p, e) { p.remoto = 1; p.anda ||= p.guia ? 1 : 0; p.path = p.guia = p.lider = p.par = null; p.fila = p.bk ? new PrevisaoPed(.75) : new Fila([3], ATRASO); p.update = pedPasso; p.hurt = (d, x = 0, z = 0) => G.manda({ t: 'pf', id: e.id, d: r2(d), x: r2(x), z: r2(z) }); p.copR = p.cop; p.cop = 0; p.fala ||= p.say; }
function vacaPasso(dt) { const e = this.fila.le(); if (e) [this.x, , this.z, this.yaw] = e[0]; const n = normalAt(this.x, this.z, 1.2); this.y = H(this.x, this.z); this.m.position.set(this.x, this.y, this.z); this.m.rotation.order = 'YXZ'; this.m.rotation.set(Math.atan2(n[0] * Math.sin(this.yaw) + n[2] * Math.cos(this.yaw), n[1]), this.yaw, 0); if (this.run) this.m.position.y += Math.abs(Math.sin(G.time * 11)) * .14; void dt; }

export const vivos = {
  m: new Map(), t: 0, comeca: 0, quero: new Map(),
  init(rede) { this.rede = rede; G.perto = (x, z, r) => { if (!rede.on) return false; for (const a of rede.amigos.values()) if (a.pose && agora() - a.fila.em < 3000 && Math.hypot(a.x - x, a.z - z) < r) return true; return false; }; G.tem = id => rede.on && (this.m.has(id) || rede.frota.has(id)); },
  obj(id) { const e = this.m.get(id); return e?.dono === this.rede.eu ? e.o : null; },
  todos() { const L = []; for (const v of G.cars) if (!v.nid && !v.fix && !v.drv && !v.keep) L.push(v); for (const p of G.peds) if (p instanceof Ped) L.push(p); for (const c of G.cows) L.push(c); return L; },
  tira(o) { if (o instanceof Veh || o instanceof Ped) { if (o.pk) window.LIFE.parked.delete(o.pk); if (!o.gone) o.remove(); } else { G.sc.remove(o.m); const i = G.cows.indexOf(o); if (i >= 0) G.cows.splice(i, 1); o.gone = 1; } },
  limpa() { for (const e of this.m.values()) if (e.o) { if (e.o.remoto && e.o !== G.P.car) this.tira(e.o); e.o.vid = 0; } this.m.clear(); this.quero.clear(); },
  ola(vs = []) { this.comeca = 1; for (const [d, v] of vs) this.recebe(d, 0, v); },
  acordou() { for (const [id, e] of this.m) if (e.dono !== this.rede.eu) { if (e.o) this.tira(e.o); this.m.delete(id); } else e.novo = 1; },

  recebe(dono, ms, v) {
    const [id, k] = v, x = typeof v.at(-1) === 'object' ? v.at(-1) : null, a = v.slice(2, x ? -1 : undefined), t = k === 'p' || k === 'v' ? k : 'c'; let e = this.m.get(id); if (!e) { if (!x || x.t || this.rede.frota.has(id)) return; this.m.set(id, e = { id, k, t, x, a, dono: 0 }); }
    if (e.dono !== dono) { e.dono = dono; if (e.o && !e.o.remoto) this.cede(e); if (e.o) { e.o.fila.q.length = 0; e.o.fila.off = null; } } if (x?.t) { if (e.o) e.o.fala?.(String(x.t).slice(0, 80)); } else if (x) e.x = x; e.a = a; if (e.o) this.poe(e, ms);
  },
  chega(dono, ms, L) { for (const v of L) this.recebe(dono, ms, v); },
  poe(e, ms) { const o = e.o, a = e.a; if (e.t === 'c') { chegaCarro(o, ms, [...a.slice(0, 12), a[13], a[14], a[15]]); o.marcas = a[12]; return; } o.fila.poe(ms, a); if (e.t === 'p') { o.st = POSE[a[4]] || 'idle'; o.down = o.st === 'down' ? 1 : 0; o.morto = e.x.morto; if (o.pose && !e.x.pose) o.solta(); if (o.bike && !e.x.bk) apeia(o); o.anda = e.x.an; } else o.run = a[4] === 2 ? 1 : 0; },
  some(ids) { for (const id of ids) { const e = this.m.get(id); if (!e) continue; this.m.delete(id); if (e.o && e.o !== G.P.car) { if (G.P.enter?.v === e.o) G.P.enter = null; this.tira(e.o); } } },
  // tira da cidade viva e devolve: virou carro de jogador. Aceita o id ou o próprio veículo
  solta(q) { const porId = typeof q === 'string', id = porId ? q : q.vid, e = id && this.m.get(id); if (!e) return porId ? null : 0; this.m.delete(id); const v = e.o; if (!v) return null; if (v.rider) { G.sc.remove(v.rider.g); v.rider = null; } v.ai = v.look = null; v.tiraMot(); v.cop = v.pk = v.vid = 0; if (porId) { deOutro(v, 0); deOutro(v, 1); } return porId ? v : id; },

  // põe na cena o que é de outro
  mostra(e) {
    const { a, x, k, t, id } = e; let o; if (t === 'c') { o = new Veh(k, a[0], a[2], a[3], x.c ?? undefined); o.look = x.l && look(x.l); if (x.m && o.look) { o.rider = new Human(o.look, 1); G.sc.add(o.rider.g); } } else if (t === 'p') { o = new Ped(a[0], a[2], look(x.l || {}), { ...(x.pose && x.lu ? window.LIFE.papel(x.lu) : {}), anda: x.an, bk: x.bk || 0, fg: x.fg, fx: x.fx, vez: x.vez, pose: x.pose, py: x.py, sy: x.sy, lugar: x.lu, yaw: a[3], y: a[1], cop: x.f }); } else o = window.LIFE.addCow(a[0], a[2], x.k, 0, id);
    o.vid = id; e.o = o; this.cede(e); this.poe(e, 0); return o;
  },
  cede(e) { const o = e.o; if (e.t === 'c') { deOutro(o, 1, ATRASO); if (o.ai) o.ai = 'rem'; else if (e.x.u === 'tr' || e.x.u === 'cop') o.ai = 'rem'; o.pk = e.x.k || 0; o.cop = 0; } else if (e.t === 'p') { pedDeOutro(o, e); if (dado(o.lugar)) { const f = window.LIFE.fixed[o.lugar - 1]; if (f && f[4] === o) f[4] = null; } } else { o.remoto = 1; o.fila = new Fila([3], ATRASO); o.passo = vacaPasso; o.hurtBy0 ||= o.hurtBy; o.hurtBy = () => { G.manda({ t: 'pf', id: e.id, d: 1, x: 0, z: 0 }); G.crime(6); }; } },
  // passa a ser meu: refaz o rumo de onde ele está
  assume(e) {
    const o = e.o || this.mostra(e), L = window.LIFE; if (!o.remoto) return; if (!e.o.fila.q.length) { [o.x, o.y, o.z, o.yaw] = e.a; } const rumo = (ok, usa) => { const n = nearestRoad(o.x, o.z, ok); return n.r && usa(n, along(n.r, n.t)); };
    if (e.t === 'c') { deOutro(o, 0); if (G.P.enter?.v === o) return; if (e.x.u === 'tr') rumo(ruaDeCarro, (n, q) => { o.ai = 'tr'; o.vmax = e.x.v || 11; o.jam = 0; o.path = new Path(n.r, n.t, Math.sin(o.yaw) * q[2] + Math.cos(o.yaw) * q[3] >= 0 || n.r.cant ? 1 : -1); }); else { o.ai = null; if (o.pk) L.parked.set(o.pk, 1); } }
    else if (e.t === 'p') { delete o.update; delete o.hurt; o.remoto = 0; if (e.x.morto) { o.hp = 0; o.down = 99; } else if (o.st === 'down') o.down = 2; if (dado(o.lugar) && L.fixed[o.lugar - 1]) L.fixed[o.lugar - 1][4] = o; if (o.anda) o.retoma(); else if (!o.pose) rumo(r => r.u, (n, q) => { const l = (o.x - q[0]) * -q[3] + (o.z - q[1]) * q[2]; o.side = l >= 0 ? 1 : -1; o.d = n.t; o.path = { r: n.r, dir: Math.sin(o.yaw) * q[2] + Math.cos(o.yaw) * q[3] >= 0 ? 1 : -1 }; }); }
    else { o.remoto = 0; o.passo = null; if (o.hurtBy0) o.hurtBy = o.hurtBy0; }
  },
  dono(i, ids) { for (const id of ids) { const e = this.m.get(id); if (!e || e.dono === i) continue; const meu = e.dono === this.rede.eu; e.dono = i; if (i === this.rede.eu) { this.assume(e); e.ult = ''; } else if (e.o) { if (meu) this.cede(e); e.o.fila.q.length = 0; e.o.fila.off = null; } } },
  apanha(m) { const e = this.m.get(m.id), o = e?.o; if (!o || o.remoto) return; if (e.t === 'p') { const s = Math.hypot(m.x, m.z); o.hurt(m.d, m.x, m.z, 0, s > 4 ? batida(o, { vx: m.x / .85, vz: m.z / .85 }) : undefined); if (s > 8) o.vy = 5; } else if (e.t === 'v') o.run = 6; },

  // a cada passo, com a sala ligada
  update(dt) {
    const eu = this.rede.eu, P = G.P, [px, , pz] = P.pos;
    if (this.comeca) { this.comeca = 0; if ([...this.m.values()].some(e => e.dono !== eu)) { for (const o of this.todos()) if (o !== P.enter?.v && !o.vid) this.tira(o); for (const f of window.LIFE.fixed) f[4] = null; } } // a cidade da sala vale mais que a minha
    const c = P.car; if (c) for (const v of G.cars) if (v.vid && v.remoto && !this.m.get(v.vid)?.x.f && Math.abs(v.y - c.y) < 3 && Math.hypot(v.x - c.x, v.z - c.z) < v.hz + c.hz + 1 + c.speed * .4 && !(this.quero.get(v.vid) > G.time)) { this.quero.set(v.vid, G.time + 1.5); (this.pede ||= []).push(v.vid); } // vou encostar: quero simular a batida aqui
    if ((this.t -= dt) > 0) return; this.t = .3; let feitos = 0; for (const e of this.m.values()) { if (e.dono === eu) continue; const D = Math.hypot(e.a[0] - px, e.a[2] - pz); if (!e.o && D < VEM && feitos < 14) { this.mostra(e); feitos++; } else if (e.o && D > VAI && e.o !== P.enter?.v) { this.tira(e.o); e.o = null; } } if (this.quero.size > 200) this.quero.clear();
  },
  // o que mudou nos meus; vai junto com o estado do jogador, então não gasta mensagem a mais. cidade: já é hora de contar a cidade
  envia(cidade) {
    const m = {}; if (this.pede) { m.q = this.pede; this.pede = null; } if (cidade) {
      const v = [], r = [], eu = this.rede.eu; for (const o of this.todos()) { if (o.vid || o.remoto || o === G.P.enter?.v) continue; const t = tipo(o), id = t === 'c' && o.pk ? 'k-' + o.pk : t === 'p' && dado(o.lugar) ? 'b-' + o.lugar : t === 'v' ? 'v-' + o.vk : `${this.rede.sess}_${(this.c = (this.c | 0) + 1).toString(36)}`; if (this.m.has(id) || this.rede.frota.has(id)) { this.tira(o); continue; } o.vid = id; this.m.set(id, { id, k: t === 'c' ? o.kind : t, t, x: extra(o, t), a: estado(o, t), dono: eu, o, novo: 1 }); }
      for (const e of this.m.values()) { if (e.dono !== eu) continue; const o = e.o; if (!o) continue; if (o.gone || e.t === 'v' && !G.cows.includes(o)) { r.push(e.id); this.m.delete(e.id); continue; } const a = estado(o, e.t), k = chave(a, e.t, o), x = extra(o, e.t), kx = JSON.stringify(x), fala = e.t === 'p' && o.txtT > 0 && o.txt !== e.dito ? o.txt : ''; if (!(o.txtT > 0)) e.dito = ''; if (e.novo || kx !== e.kx) { v.push([e.id, e.k, ...a, x]); e.x = x; e.kx = kx; } else if (fala) { v.push([e.id, e.k, ...a, { t: fala }]); e.dito = fala; } else if (k !== e.ult) v.push([e.id, e.k, ...a]); else continue; e.novo = 0; e.ult = k; e.a = a; }
      if (v.length) m.v = v; if (r.length) m.r = r;
    }
    return m.v || m.r || m.q ? m : null;
  },
};
