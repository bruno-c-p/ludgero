// Multiplayer: conversa com a sala (servidor/src/sala.js), desenha os amigos e combina de quem é cada veículo.
// Cada navegador simula o próprio jogador e os veículos que usou por último; o resto chega pronto e é só suavizado.
// Pedestres, trânsito, vacas e polícia continuam sendo de cada um.
import { THREE, clamp, wrapA } from './core.js'; import { H, ground, collide, surf } from './world.js'; import { G, Veh } from './veh.js'; import { Human } from './chars.js'; import { mkGlider } from './cars.js'; import { mkArma } from './player.js'; import { fx } from './fx.js'; import { sfx } from './audio.js'; import { ui } from './ui.js'; import { nasce } from './praca.js';
export const PROTO = 1;
const RITMO = 1 / 12, ATRASO = 140, V = new THREE.Vector3(), $ = i => document.getElementById(i), agora = () => performance.now(), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
const CORES = ['#ff5c8f', '#4fd18b', '#5cb8ff', '#ffc53d', '#c792ff', '#ff8a4c', '#5ee0d8', '#e6e36a', '#ff7ad9', '#9ad14f', '#8fa8ff', '#ffb0a0']; const cor = i => CORES[(i - 1) % CORES.length];

// ---------- lugares: 0 é o volante, os outros são carona ----------
const lugares = v => { const [x, y, z] = v.m.seat; return v.kind === 'fusca' || v.kind === 'pm' ? [[x, y, z], [-x, y, z], [.27, y + .05, z - .76], [-.27, y + .05, z - .76]] : v.kind === 'moto' ? [[x, y, z], [x, y + .06, z - .34]] : v.heli ? [[x, y, z], [-x, y, z]] : v.boat ? [[x, y, z], [0, y, .1], [0, y, .95]] : [[x, y, z]]; };
export function senta(v, n, g) { const q = lugares(v)[n] || v.m.seat, b = v.m.body.rotation; v.m.g.updateMatrixWorld(); g.position.copy(v.m.body.localToWorld(V.set(...q))); g.rotation.order = 'YXZ'; g.rotation.set(-v.pitch + b.x, v.yaw, v.roll + b.z); }
const aberto = v => v.moto || v.boat || v.kind === 'trator';

// ---------- fila de estados de um dono, no relógio dele ----------
class Fila {
  constructor(ang) { this.ang = ang; this.q = []; this.off = null; }
  poe(ms, a) { const o = agora() - ms; this.off = this.off === null || Math.abs(o - this.off) > 2000 ? o : Math.min(this.off + .4, o); const u = this.q[this.q.length - 1]; if (u && ms <= u.ms) this.q.length = 0; this.q.push({ ms, a }); if (this.q.length > 30) this.q.shift(); this.em = agora(); }
  // devolve [estado misturado, segundos além do último estado]
  le() {
    const q = this.q; if (!q.length) return null; const t = agora() - this.off - ATRASO; while (q.length > 2 && q[1].ms <= t) q.shift(); const [A, B] = q; if (!B || t <= A.ms) return [A.a, B ? 0 : Math.max(0, (t - A.ms) / 1000)]; if (t >= B.ms) return [B.a, (t - B.ms) / 1000];
    const k = (t - A.ms) / (B.ms - A.ms), a = A.a, b = B.a; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 25) return [b, 0]; return [b.map((v, i) => typeof v !== 'number' || typeof a[i] !== 'number' ? v : this.ang.includes(i) ? a[i] + wrapA(v - a[i]) * k : a[i] + (v - a[i]) * k), 0];
  }
}

// ---------- outro jogador ----------
class Amigo { // entra em G.peds, então soco, tiro, trânsito e buzina já enxergam
  constructor(g) {
    Object.assign(this, { i: g.i, nome: g.n, av: g.a, quest: 1, fx: 1, down: 0, hp: 100, D: 1e9, x: 0, y: -99, z: 0, yaw: 0, car: null, lugar: 0, st: 'idle', fila: new Fila([3]) }); this.h = new Human(roupa(g.a), 1); this.arma = mkArma(this.h); this.h.g.visible = false; G.sc.add(this.h.g); G.peds.push(this);
    this.el = document.createElement('div'); this.el.className = 'amigo'; this.el.style.setProperty('--c', cor(g.i)); this.el.append(Object.assign(document.createElement('p'), {}), Object.assign(document.createElement('b'), { textContent: g.n })); $('amigos').append(this.el);
  }
  chega(ms, p) { this.pose = p; this.fila.poe(ms, [p[0], p[1], p[2], p[3], p[5], p[6]]); }
  say() { } // o "E" fala com pedestre; amigo responde pelo chat
  hurt(d, x = 0, z = 0) { rede.manda({ t: 'h', a: this.i, d: r2(d), x: r2(x), z: r2(z) }); }
  desce() { if (this.car?.drv === this) this.car.drv = null; this.car = null; }
  update(dt) {
    const P = G.P, p = this.pose, e = p && this.fila.le(); if (!e) return; const g = this.h.g, a = e[0], id = p[8], v = id ? rede.frota.get(id) : null;
    if (this.car && (this.car !== v || this.lugar !== p[9])) this.desce(); if (v && !this.car && !(p[9] === 0 && v.drv && v.drv !== this)) { this.car = v; this.lugar = p[9]; if (!this.lugar) v.drv = this; }
    this.st = p[4]; this.down = this.st === 'down' ? 1 : 0; const f = p[7]; this.arma.visible = !!(f & 1) && !this.car; if (f & 2 && !this.soco) { this.h.punch = 1; this.h.pL = !this.h.pL; } this.soco = f & 2;
    if (this.car) {
      const v = this.car; this.x = v.x; this.y = v.y; this.z = v.z; this.yaw = v.yaw; this.vela(0); this.D = Math.hypot(this.x - P.pos[0], this.z - P.pos[2]); g.visible = this.D < 260 && (aberto(v) || this.D < 45);
      if (g.visible && (this.lugar || aberto(v))) { senta(v, this.lugar, g); this.h.update(dt, v.moto ? 'moto' : 'sit', 0, { steer: this.lugar ? 0 : v.steer }); } // o motorista de carro fechado é posto por Veh.motorista
    } else {
      [this.x, this.y, this.z, this.yaw] = a; this.D = Math.hypot(this.x - P.pos[0], this.z - P.pos[2]); const parado = e[1] > .35, st = parado && (this.st === 'walk' || this.st === 'run') ? 'idle' : this.st; g.visible = this.D < 320; g.rotation.set(0, this.yaw, 0); g.position.set(this.x, this.y, this.z); this.vela(this.st === 'glide', a[5]); if (this.D < 200) this.h.update(dt, st, a[4], { pitch: a[5] });
    }
  }
  vela(on, r = 0) { if (on && !this.gl) { this.gl = mkGlider(); this.gl.rotation.order = 'YXZ'; G.sc.add(this.gl); } if (!on && this.gl) { G.sc.remove(this.gl); this.gl.children[0]?.geometry.dispose(); this.gl = null; } if (this.gl) { this.gl.position.set(this.x, this.y - .1, this.z); this.gl.rotation.set(0, this.yaw, -r * .5); } }
  // apelido e fala em cima da cabeça
  placa(cam) {
    const s = this.el.style, y = this.y + (this.car ? this.car.m.h + .45 : this.st === 'down' ? .8 : 2.08); V.set(this.x, y, this.z); if (!this.pose || this.D > 900 || V.applyMatrix4(cam.matrixWorldInverse).z > -.5) { s.display = 'none'; return; } V.applyMatrix4(cam.projectionMatrix); const junto = this.lugar * 27; // no mesmo carro, um apelido em cima do outro
    s.display = 'flex'; s.opacity = this.D < 60 ? 1 : .75; s.transform = `translate(-50%,-100%) translate(${(V.x * .5 + .5) * innerWidth}px,${(-V.y * .5 + .5) * innerHeight - junto}px) scale(${clamp(1.1 - this.D / 220, .68, 1)})`; const [q, b] = this.el.children, t = this.D > 40 ? `${this.nome} · ${Math.round(this.D)} m` : this.nome; if (b.textContent !== t) b.textContent = t; const fala = this.falaAte > agora() ? this.falou : ''; if (q.textContent !== fala) q.textContent = fala; q.style.display = fala ? '' : 'none';
  }
  fala(t) { this.falou = t; this.falaAte = agora() + 3500 + t.length * 60; }
  remove() { this.desce(); this.vela(0); G.sc.remove(this.h.g); this.h.mesh.skeleton.dispose(); this.el.remove(); const i = G.peds.indexOf(this); if (i >= 0) G.peds.splice(i, 1); this.gone = 1; }
}
export const roupa = av => av === 6 ? { type: 'm' } : { av, s: 1, shirt: null, pants: null, hat: 0, oculos: 0, k: av }; // 6 é o corpo de sempre do jogador

// ---------- veículos ----------
const corDe = v => v.m.u?.uC?.value.getHex?.() ?? null;
const ANG = [3, 4, 5]; // giro, arfagem, rolagem na lista abaixo
const ESTADO = v => [r2(v.x), r2(v.y), r2(v.z), r3(wrapA(v.yaw)), r3(v.pitch), r3(v.roll), r2(v.vx), r2(v.vy), r2(v.vz), r3(v.steer), r2(v.rpm), r2(v.dmg)];
function passo(dt) { // no lugar de Veh.step quando o veículo é de outro
  const e = this.fila.le(); if (!e) return; const [a, sobra] = e, k = Math.min(sobra, .25), vivo = sobra < .5 ? 1 : 0, y0 = this.yaw; this.sleep = this.drv ? 0 : 1; this.x = a[0] + a[6] * k * vivo; this.y = a[1]; this.z = a[2] + a[8] * k * vivo; this.yaw = a[3]; this.pitch = a[4]; this.roll = a[5]; this.vx = a[6] * vivo; this.vy = a[7] * vivo; this.vz = a[8] * vivo; this.steer = a[9]; this.rpm = a[10]; this.dmg = a[11]; if (this.dmg < 1) this.sunk = this.burn = 0;
  const s = Math.sin(this.yaw), c = Math.cos(this.yaw), m = this.marcas | 0; this.vf = this.vx * s + this.vz * c; this.vl = this.vx * c - this.vz * s; this.yr = clamp(wrapA(this.yaw - y0) / Math.max(dt, .004), -3, 3); this.hb = m & 1; this.th = m & 2 ? -1 : m & 4 ? 1 : 0; this.skid = Math.abs(this.vl) > 2.4 || this.hb && Math.abs(this.vf) > 4 ? .6 : 0; this.air = 0;
  if (this.heli) { this.spin += this.rpm * 34 * dt; this.m.rotor.rotation.y = this.spin; this.m.tail.rotation.x = this.spin * 2.3; } else if (!this.boat) { this.spin += this.vf * dt; this.mola(dt, 0, this.vf, surf(this.x, this.z), true); }
  if (!this.boat) this.motorista(dt); this.place(dt); if (this.near && this.skid && !this.heli && !this.boat && Math.random() < dt * 25) fx.smoke(this.x - s * this.hz * .7, this.y + .2, this.z - c * this.hz * .7, .5); if (this.near && this.dmg > .62 && Math.random() < dt * 14 * this.dmg) fx.smoke(this.x + s * this.hz * .7, this.y + 1, this.z + c * this.hz * .7, .8, this.dmg > .85 ? .04 : .35); if (m & 8 && this.near) G.honk = .15;
}
function deOutro(v, on) { if (on) { if (v.remoto) return; v.remoto = 1; v.fila = new Fila(ANG); v.step = passo; v.crash = () => { }; v.hurt = d => rede.manda({ t: 'd', id: v.nid, d: r2(Math.min(.2, d)) }); } else if (v.remoto) { v.remoto = 0; delete v.step; delete v.crash; delete v.hurt; v.gv = undefined; v.sleep = 0; v.air = 0; } }

export const rede = {
  on: 0, eu: 0, sala: '', amigos: new Map(), frota: new Map(), ws: null, t: 0, n: 0, dica: 0,
  // ---------- ligação com o jogo ----------
  init(sky) {
    this.sky = sky; this.sess = Math.random().toString(36).slice(2, 7).padEnd(5, 'x');
    const boom = G.boom; G.boom = v => { if (v.nid && !v.remoto) this.manda({ t: 'b', id: v.nid }); boom(v); }; this.boom = boom;
    const was = G.wasted; G.wasted = () => { if (!G.P.dead && this.on) { const por = agora() - (this.bateuEm || -1e9) < 6000 ? this.bateu : 0; this.manda({ t: 'k', por }); if (por) this.aviso(`${this.nomeDe(por)} te derrubou`); } was(); };
    G.tiro = (...p) => { if (this.on) this.manda({ t: 's', p: p.map(r2) }); };
    setInterval(() => { if (this.on) try { this.ws.send('.'); } catch { /* onclose cuida */ } }, 25e3);
  },
  manda(m) { if (this.on && this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); },
  nomeDe(i) { return i === this.eu ? this.nome : this.amigos.get(i)?.nome || 'Alguém'; },

  // ---------- entrar e sair ----------
  entra(sala, nome, av) { this.sai(); Object.assign(this, { sala, nome, av, tenta: 0, fim: 0, novo: 1 }); return this.liga(); },
  liga() {
    return new Promise((ok, erro) => {
      const ws = this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sala/${this.sala}`); const lim = setTimeout(() => ws.close(), 12e3); let motivo = '';
      ws.onopen = () => ws.send(JSON.stringify({ t: 'oi', v: PROTO, n: this.nome, a: this.av, h: this.sky.hour, c: this.sky.rainT }));
      ws.onmessage = e => { if (e.data === '.' || ws !== this.ws) return; const m = JSON.parse(e.data); if (m.t === 'nao') { motivo = m.por; return; } if (m.t === 'ola') { clearTimeout(lim); this.on = 1; this.tenta = 0; this.ola(m); ok(); return; } if (this.on) this.chegou(m); };
      ws.onclose = () => { clearTimeout(lim); if (ws !== this.ws) return; const caiu = this.on; this.on = 0; this.limpa(); erro(new Error(motivo || 'fora')); if (motivo) { this.ws = null; ui.toast(motivo === 'versao' ? 'Saiu versão nova do jogo. Recarrega a página pra voltar pra sala.' : 'A sala encheu.', 8); } else if (!this.fim && (caiu || this.tenta)) this.volta(caiu); this.mudou?.(); };
    });
  },
  volta(agoraMesmo) { if (agoraMesmo) ui.toast('Caiu a conexão com a sala. Tentando voltar…', 5); if (++this.tenta > 8) { this.ws = null; this.tenta = 0; ui.toast('Não deu pra voltar pra sala. Tu segue jogando sozinho.', 6); return; } setTimeout(() => { if (!this.fim && !this.on) this.liga().then(() => ui.toast('Voltou pra sala.'), () => { }); }, Math.min(15e3, 800 * 2 ** (this.tenta - 1))); },
  sai() { this.fim = 1; const w = this.ws; this.ws = null; this.on = 0; w?.close(1000); this.limpa(); this.sala = ''; this.mudou?.(); },
  limpa() { G.P.carona && G.P.exit(1); for (const a of this.amigos.values()) a.remove(); this.amigos.clear(); for (const v of this.frota.values()) { deOutro(v, 0); v.nid = 0; if (!v.fix) v.keep = 0; } this.frota.clear(); G.amigos = []; this.lista(); },

  ola(m) {
    this.eu = m.i; for (const g of m.g) { const a = new Amigo(g); this.amigos.set(g.i, a); if (g.p) a.chega(0, g.p); } for (const c of m.c) this.carro(c.slice(0, 18), c[18], 0); this.ceu(m.h, m.ch, m.ha);
    if (this.novo) { this.novo = 0; this.nasce(); } this.ult = ''; this.lista(); this.mudou?.();
  },
  nasce() { // perto de quem já está na sala; sozinho, na praça
    const P = G.P; if (P.car || P.carona || P.gl || P.dead) return; const a = [...this.amigos.values()].find(a => a.pose && a.pose[4] !== 'glide' && !(a.pose[8] && this.frota.get(a.pose[8])?.heli)), [x, z] = a ? [a.pose[0], a.pose[2]] : nasce(), y = a ? a.pose[1] : H(x, z) + .3;
    for (let k = 0; k < 24; k++) { const r = 2.4 + (k >> 3) * 1.6, t = this.eu * 1.9 + k * .785, X = x + Math.cos(t) * r, Z = z + Math.sin(t) * r, g = ground(X, Z, y + 1.5); if (surf(X, Z) === 6 || Math.abs(g - y) > 1.5 || collide(X, Z, .5, g + .3, g + 1.7)) continue; P.x = X; P.z = Z; P.y = g; P.vx = P.vy = P.vz = 0; if (a) { P.yaw = G.I.yaw = Math.atan2(x - X, z - Z); this.olhou = 1; } return; }
  },
  ceu(h, c, ha = 0) { const s = this.sky; s.hour = (h + ha / 200 * .7) % 24; s.rainT = c; this.h0 = s.hour; this.c0 = c; },

  // ---------- mensagens ----------
  chegou(m) {
    const P = G.P, a = this.amigos.get(m.i);
    switch (m.t) {
      case 'e': if (!a) return; for (const c of m.c) this.carro(c, m.i, m.ms); a.chega(m.ms, m.p); return;
      case 'chega': { const n = new Amigo(m); this.amigos.set(m.i, n); this.aviso(`${m.n} entrou`); this.ult = ''; this.lista(); this.mudou?.(); return; }
      case 'tchau': if (!a) return; if (P.carona && P.carona.v.drv === a) P.exit(1); a.remove(); this.amigos.delete(m.i); for (const v of this.frota.values()) if (v.dono === m.i) { v.dono = 0; if (v.fila?.q.length) { const u = v.fila.q.at(-1).a.slice(); u[6] = u[7] = u[8] = 0; v.fila.q = [{ ms: 0, a: u }]; } } this.aviso(`${a.nome} saiu`); this.lista(); this.mudou?.(); return;
      case 'f': if (a) { a.fala(m.s); this.papo(a.nome, m.s, cor(m.i)); sfx.blip?.(); } return;
      case 'h': if (!a || P.dead || G.pausado?.()) return; this.bateu = m.i; this.bateuEm = agora(); if (!P.car && !P.carona) { P.vx += m.x; P.vz += m.z; } P.hurt(m.d); sfx.punch(); return;
      case 'd': { const v = this.frota.get(m.id); if (v && !v.remoto) v.hurt(m.d); return; }
      case 's': { const [x, y, z, X, Y, Z] = m.p, d = Math.hypot(x - P.pos[0], z - P.pos[2]); if (d < 260) { fx.flash(x, y, z); fx.hit(X, Y, Z); if (d < 130) sfx.shot(); G.scare(x, z, 45); } return; }
      case 'k': if (a) this.aviso(m.por && m.por !== m.i ? `${this.nomeDe(m.por)} derrubou ${a.nome}` : `${a.nome} se lascou`); return;
      case 'b': { const v = this.frota.get(m.id); if (v) { if (P.carona?.v === v) { P.exit(1); P.hurt(70); } else if (Math.hypot(v.x - P.pos[0], v.z - P.pos[2]) > 150) return; this.boom(v); } return; }
      case 'x': { const v = this.frota.get(m.id); if (!v) return; this.solta(v); if (P.carona?.v === v) P.exit(1); if (v.fix) return; if (v === P.car || P.enter?.v === v) { v.keep = 0; return; } v.remove(); return; }
      case 'n': { const v = this.frota.get(m.id); if (v && P.car === v) { P.exit(1); ui.toast('Pegaram esse antes de ti.'); } this.carro(m.c.slice(0, 18), m.c[18], 0, 1); return; }
      case 'm': this.ceu(m.h, m.c); return;
    }
  },
  solta(v) { deOutro(v, 0); this.frota.delete(v.nid); v.nid = 0; v.dono = 0; if (!v.fix) v.keep = 0; },
  // estado de veículo vindo da sala
  carro(c, dono, ms, forca) {
    const [id, tipo, cor, dirige] = c; let v = this.frota.get(id); if (v && !forca && v === G.P.car) return; // quem decide disputa é o servidor
    if (!v) { v = id.startsWith('f-') ? G.cars.find(q => q.fix === id.slice(2) && !q.gone) : null; if (!v) { v = new Veh(tipo, c[5], c[7], c[8], cor ?? undefined); if (tipo === 'pm') v.siren = 0; } if (v === G.P.car) { G.P.exit(1); } v.nid = id; v.keep = 1; v.pk = 0; this.frota.set(id, v); }
    deOutro(v, 1); if (v.dono !== dono) { v.dono = dono; v.fila.q.length = 0; v.fila.off = null; } v.marcas = c[17]; if (!dirige && v.drv instanceof Amigo) v.drv.desce(); v.fila.poe(ms, c.slice(5, 17));
  },
  // passa a ser meu: entrei nele ou estou encostando nele com o meu
  assume(v, id) { deOutro(v, 0); if (id && v.nid !== id) { const velho = this.frota.get(id); if (velho && velho !== v) this.solta(velho); v.nid = id; this.frota.set(id, v); } v.dono = this.eu; v.keep = 1; v.pk = 0; v.toma = 1; v.ultc = ''; },

  // ---------- a cada passo do jogo, depois de life.update ----------
  update(dt) {
    if (!this.on) return; const P = G.P, sky = this.sky;
    if (P.carona) { const { v, n } = P.carona; if (v.gone || !(v.drv instanceof Amigo) || v.dmg >= 1) P.exit(1); else { P.h.g.visible = !G.I.fp; senta(v, n, P.h.g); P.h.update(dt, v.moto ? 'moto' : 'sit', 0, {}); } }
    // de quem é cada veículo
    for (const v of G.cars) if (v.fix && !v.nid && this.frota.has('f-' + v.fix)) this.assume(v, 'f-' + v.fix); // mundo.js repôs um destruído
    const c = P.car; if (c && (!c.nid || c.remoto)) this.assume(c, c.nid || (c.fix ? 'f-' + c.fix : `${this.sess}-${++this.n}`));
    if (c) for (const v of G.cars) if (v !== c && (v.nid ? v.remoto && !v.drv : v.fix) && Math.abs(v.y - c.y) < 3 && Math.hypot(v.x - c.x, v.z - c.z) < v.hz + c.hz + .8 + c.speed * .12) this.assume(v, v.nid || 'f-' + v.fix);
    // relógio e chuva: vale a mudança de quem digitou o código; o tempo que passa sozinho é de quem tem o menor número
    const chefe = ![...this.amigos.keys()].some(i => i < this.eu); if (!chefe) G.wt = Math.max(G.wt ?? 0, 60); const pulo = this.h0 !== undefined && Math.abs(wrapA((sky.hour - this.h0) * Math.PI / 12)) > .02; this.th = (this.th || 0) + dt; if (pulo || sky.rainT !== this.c0 || chefe && this.th > 60) { this.manda({ t: 'm', h: r3(sky.hour), c: r2(sky.rainT) }); this.th = 0; } this.h0 = sky.hour; this.c0 = sky.rainT;
    if ((this.t += dt) >= RITMO) { this.t %= RITMO; this.envia(); }
  },
  envia() {
    const P = G.P, [x, y, z] = P.pos, v = P.car || P.carona?.v, st = P.dead ? 'down' : P.enter ? 'walk' : v ? 'sit' : P.st, m = (P.gun.visible ? 1 : 0) | (P.h.punch > .45 ? 2 : 0), carros = [];
    const p = [r2(x), r2(y), r2(z), r3(wrapA(P.yaw)), st in POSE ? st : 'idle', v ? 0 : r2(P.enter ? 3 : Math.hypot(P.vx, P.vz)), r2(P.gl ? P.gr || 0 : st === 'aim' ? G.I.pitch : 0), m, v?.nid || 0, P.carona ? P.carona.n : 0];
    for (const c of [...this.frota.values()]) {
      if (c.remoto) continue; if (c.gone) { this.manda({ t: 'x', id: c.nid }); this.solta(c); continue; } const dir = c === P.car ? 1 : 0; if (!dir && c.dmg >= 1 && !c.fix && c !== P.enter?.v) { if ((c.podre = (c.podre || 0) + RITMO) > 45) { this.manda({ t: 'x', id: c.nid }); this.solta(c); c.remove(); continue; } }
      const e = ESTADO(c), mc = dir ? (c.hb ? 1 : 0) | (c.th < 0 ? 2 : c.th > 0 ? 4 : 0) | (G.buzina ? 8 : 0) : 0, k = dir ? e.join() + mc : [e[0], e[2]].map(q => q.toFixed(1)) + ',' + e[3].toFixed(1) + e[11] + (c.speed > .3); if (k === c.ultc && !c.toma) continue; c.ultc = k; if (carros.length < 6) { carros.push([c.nid, c.kind, corDe(c), dir, c.toma ? 1 : 0, ...e, mc]); c.toma = 0; } else c.ultc = '';
    }
    if (v && !P.carona) p[0] = p[1] = p[2] = p[3] = 0; const k = p.join(); if (k === this.ult && !carros.length) return; this.ult = k; if (v && !P.carona) { p[0] = r2(x); p[1] = r2(y); p[2] = r2(z); p[3] = r3(wrapA(v.yaw)); } this.manda({ t: 'e', ms: Math.round(agora()), p, c: carros });
  },
  // carona: primeiro lugar livre no carro que um amigo dirige
  vaga(v) { if (!(v.drv instanceof Amigo)) return 0; const n = lugares(v).length; for (let i = 1; i < n; i++) if (![...this.amigos.values()].some(a => a.car === v && a.lugar === i)) return i; return 0; },

  // ---------- na tela ----------
  tela(cam) {
    if (!this.on) return; const L = []; for (const a of this.amigos.values()) { a.placa(cam); if (a.pose) L.push({ x: a.x, z: a.z, c: cor(a.i), l: [...a.nome][0].toUpperCase(), n: a.nome, s: 8, edge: 1 }); } G.amigos = L;
  },
  lista() { const e = $('gente'); e.replaceChildren(); if (!this.on) return; const li = (n, c) => { const s = document.createElement('span'); s.style.setProperty('--c', c); s.textContent = n; e.append(s); }; li(this.nome + ' (tu)', '#fff'); for (const a of this.amigos.values()) li(a.nome, cor(a.i)); },
  papo(q, t, c) { const d = document.createElement('div'), b = document.createElement('b'); if (q) { b.textContent = q + ' '; b.style.color = c; d.append(b); } d.append(t); $('papo').append(d); while ($('papo').children.length > 6) $('papo').firstChild.remove(); setTimeout(() => d.classList.add('vai'), 9000); setTimeout(() => d.remove(), 10000); },
  aviso(t) { this.papo('', t); },
  diz(t) { t = t.replace(/\s+/g, ' ').trim().slice(0, 120); if (!t || !this.on) return; this.manda({ t: 'f', s: t }); this.papo(this.nome, t, '#fff'); },
};
const POSE = { idle: 1, walk: 1, run: 1, air: 1, fall: 1, swim: 1, glide: 1, aim: 1, down: 1, sit: 1 };
