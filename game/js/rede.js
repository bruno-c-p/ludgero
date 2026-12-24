// Multiplayer: conversa com a sala (servidor/src/sala.js), desenha os amigos e combina de quem é cada veículo.
// Cada navegador simula o próprio jogador e os veículos que usou por último; o resto chega pronto e é só suavizado.
// A cidade viva (trânsito, carros parados, pedestres, vacas, polícia) fica em vivos.js.
import { THREE, clamp, wrapA } from './core.js'; import { H, ground, collide, surf } from './world.js'; import { G, Veh } from './veh.js'; import { Human } from './chars.js'; import { monta } from './montaria.js'; import { mkArma } from './player.js'; import { fx } from './fx.js'; import { sfx } from './audio.js'; import { ui } from './ui.js'; import { nasce } from './praca.js'; import { Passos, deOutro, chegaCarro, sente, adiante, giroDe, reto, GAP, PREV, ESTADO, RUMO, corDe, agora, r2, r3, linha } from './remoto.js'; import { marcaGrau } from './grau.js'; import { empurra } from './fisica.js'; import { vivos } from './vivos.js'; import { drone, DroneAmigo } from './drone.js'; import { fora } from './corpo.js'; import { remota } from './queda.js'; import { quadro, noMundo, prende, larga } from './cacamba.js';
export const PROTO = 4;
const LONGE = 900, V = new THREE.Vector3(), $ = i => document.getElementById(i);
const CORES = ['#ff5c8f', '#4fd18b', '#5cb8ff', '#ffc53d', '#c792ff', '#ff8a4c', '#5ee0d8', '#e6e36a', '#ff7ad9', '#9ad14f', '#8fa8ff', '#ffb0a0']; const cor = i => CORES[(i - 1) % CORES.length];

// ---------- lugares: 0 é o volante, os outros são carona ----------
const lugares = v => { const [x, y, z] = v.m.seat; return v.m.lugares ? v.m.lugares.map(l => l.em) : v.moto && !v.bici ? [[x, y, z], [x, y + .06, z - .34]] : [[x, y, z]]; };
export function senta(v, n, g) { const q = lugares(v)[n] || v.m.seat, b = v.m.body.rotation; v.m.g.updateMatrixWorld(); g.position.copy(v.m.body.localToWorld(V.set(...q))); g.rotation.order = 'YXZ'; g.rotation.set(-v.pitch + b.x, v.yaw, v.roll + b.z); }
const aberto = v => v.moto, EM = { x: 0, y: 0, z: 0 };

// ---------- outro jogador ----------
class Amigo { // entra em G.peds, então soco, tiro, trânsito e buzina já enxergam
  constructor(g) {
    Object.assign(this, { i: g.i, nome: g.n, av: g.a, quest: 1, fx: 1, down: 0, hp: 100, D: 1e9, x: 0, y: -99, z: 0, yaw: 0, car: null, lugar: 0, st: 'idle', fila: new Passos() }); this.h = new Human(deAmigo(g.a), 1); this.arma = mkArma(this.h); this.h.g.visible = false; G.sc.add(this.h.g); G.peds.push(this);
    this.el = document.createElement('div'); this.el.className = 'amigo'; this.el.style.setProperty('--c', cor(g.i)); this.el.append(Object.assign(document.createElement('b'), { textContent: g.n })); $('amigos').append(this.el);
  }
  chega(ms, p, u) { // p[10] em diante: em pé em cima de um veículo, com o lugar no sistema dele
    const sobre = p[10] || 0; if (sobre !== (this.pose?.[10] || 0)) this.fila.q.length = 0; this.pose = p; this.fila.poe(ms, [p[0], p[1], p[2], p[3], p[5], p[6], ...(sobre ? p.slice(11, 15) : [0, 0, 0, 0])], u, sobre ? 6 : 0);
  }
  voo(d) { if (d && !this.dr) this.dr = new DroneAmigo(); this.dr?.chega(d); } // o drone dele
  say() { } // o "E" é só para pedestre
  hurt(d, x = 0, z = 0) { rede.conta({ t: 'h', a: this.i, d: r2(d), x: r2(x), z: r2(z) }); }
  desce() { this.de = this.car; this.deT = G.time; this.h.costas = +(this.car?.emp > .5); if (this.car?.drv === this) this.car.drv = null; this.car = null; }
  update(dt) {
    const P = G.P, p = this.pose, e = p && this.fila.le(); if (!e) return; const ik = this.dr?.passo(dt, this.h, !this.car && this.st !== 'down' && this.st !== 'swim'), g = this.h.g, a = e[0], id = p[8], v = id ? rede.frota.get(id) : null;
    if (this.car && (this.car !== v || this.lugar !== p[9])) this.desce(); if (v && !this.car && !(p[9] === 0 && v.drv && v.drv !== this)) { this.car = v; this.lugar = p[9]; this.sobe = v.speed > 1.5 ? 1 : 0; if (!this.lugar) v.drv = this; }
    this.st = p[4]; this.down = this.st === 'down' ? 1 : 0; const f = p[7]; this.arma.visible = !!(f & 1) && !this.car; if (f & 2 && !this.soco) { this.h.punch = 1; this.h.pL = !this.h.pL; if (!this.car) this.bate(); } this.soco = f & 2;
    if (this.car) {
      const v = this.car; this.x = v.x; this.y = v.y; this.z = v.z; this.yaw = v.yaw; this.D = Math.hypot(this.x - P.pos[0], this.z - P.pos[2]); g.visible = this.D < 260 && (aberto(v) || this.D < 45);
      if (g.visible && (this.lugar || aberto(v))) { if (v.moto) monta(this.h, v, this.lugar, dt, this.lugar ? 1 : this.sobe = Math.min(1, (this.sobe || 0) + dt / .95)); else { senta(v, this.lugar, g); this.h.update(dt, 'sit', 0, { steer: this.lugar ? 0 : v.steer, lugar: v.m.lugares?.[this.lugar] }); } } // o motorista de carro fechado é posto por Veh.motorista
    } else {
      const s = p[10] ? rede.frota.get(p[10]) || vivos.m.get(p[10])?.o : null, anda = s && !s.gone; if (anda) { [EM.x, EM.y, EM.z] = [a[6], a[7], a[8]]; noMundo(quadro(s), EM, this); this.yaw = wrapA(s.yaw + a[9]); prende(this, s); } else { if (this.em) larga(this); [this.x, this.y, this.z, this.yaw] = a; } this.D = Math.hypot(this.x - P.pos[0], this.z - P.pos[2]); if (remota(this, this.down, dt, G.time - this.deT < .5 && this.de)) return; const parado = e[1] > .35, st = parado && (this.st === 'walk' || this.st === 'run') ? 'idle' : this.st; g.visible = this.D < 320; if (!anda && this.D < 45 && this.st !== 'swim' && this.st !== 'glide' && this.st !== 'down') { const q = fora(this.x, this.z, this.y); if (q) [this.x, this.z] = q; } g.rotation.set(0, this.yaw, 0); g.position.set(this.x, this.y, this.z); if (this.D < 200) { this.h.update(dt, st, a[4], { pitch: a[5], ik }); this.dr?.agarra(this.h); }
    }
  }
  // o ar cortado e, se acertou alguém que não sou eu, o baque: a mesma conta de Player.hit
  bate() {
    if (this.D > 80) return; sfx.soco_ar?.(this.x, this.y + 1.3, this.z);
    setTimeout(() => { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); for (const p of G.peds) { if (p === this) continue; const X = p.x - this.x, Z = p.z - this.z, D = Math.hypot(X, Z); if (D < 1.8 && (X * s + Z * c) / (D || 1) > .4 && Math.abs(p.y - this.y) < 1.5) { sfx.punch(p.x, p.y + 1.2, p.z); return; } } }, 60);
  }
  // apelido em cima da cabeça
  placa(cam) {
    const s = this.el.style, y = this.y + (this.car ? this.car.m.h + .45 : this.st === 'down' ? .8 : 2.08); V.set(this.x, y, this.z); if (!this.pose || this.D > 900 || V.applyMatrix4(cam.matrixWorldInverse).z > -.5) { s.display = 'none'; return; } V.applyMatrix4(cam.projectionMatrix); const junto = this.lugar * 27; // no mesmo carro, um apelido em cima do outro
    s.display = 'flex'; s.opacity = this.D < 60 ? 1 : .75; s.transform = `translate(-50%,-100%) translate(${(V.x * .5 + .5) * innerWidth}px,${(-V.y * .5 + .5) * innerHeight - junto}px) scale(${clamp(1.1 - this.D / 220, .68, 1)})`; const b = this.el.firstChild, t = this.D > 40 ? `${this.nome} · ${Math.round(this.D)} m` : this.nome; if (b.textContent !== t) b.textContent = t;
  }
  remove() { this.dr?.tira(); this.desce(); if (this.em) larga(this); G.sc.remove(this.h.g); this.h.mesh.skeleton.dispose(); this.el.remove(); const i = G.peds.indexOf(this); if (i >= 0) G.peds.splice(i, 1); this.gone = 1; }
}
export const roupa = av => av === 6 ? { type: 'm' } : { av, s: 1, shirt: null, pants: null, hat: 0, oculos: 0, k: av }; // 6 é o corpo de sempre do jogador
const deAmigo = av => ({ ...roupa(av), av, s: 1, shirt: null, pants: null, hat: 0, oculos: 0, escuros: av === 6 ? 1 : 0, k: av === 6 ? 1 : av }); // sem av, Human sortearia uma pessoa

export const rede = {
  vivos, ev: [], on: 0, eu: 0, sala: '', amigos: new Map(), frota: new Map(), ws: null, t: 0, n: 0, dica: 0,
  // ---------- ligação com o jogo ----------
  init(sky) {
    this.sky = sky; this.sess = Math.random().toString(36).slice(2, 7).padEnd(5, 'x');
    const boom = G.boom; G.boom = v => { if (v.nid && !v.remoto) this.conta({ t: 'b', id: v.nid }); boom(v); }; this.boom = boom; G.manda = m => this.conta(m); G.garupa = v => [...this.amigos.values()].some(a => a.car === v && a.lugar); vivos.init(this); document.addEventListener('visibilitychange', () => document.hidden && this.manda({ t: 'fora' })); // aba escondida não simula: a sala passa os meus para alguém
    const was = G.wasted; G.wasted = () => { if (!G.P.dead && this.on) { const por = agora() - (this.bateuEm || -1e9) < 6000 ? this.bateu : 0; this.conta({ t: 'k', por }); if (por) this.aviso(`${this.nomeDe(por)} te derrubou`); } was(); };
    G.tiro = (...p) => { if (this.on) this.conta({ t: 's', p: p.map(r2) }); };
    setInterval(() => this.on && this.pinga(), 25e3);
    // bati num veículo que outro jogador simula: ele recebe o empurrão, e ignora se já sentiu a mesma batida
    G.bateRemoto = (meu, ele, jx, jz, X, Z, v) => { const id = ele.nid || ele.vid, t = agora(); if (!this.on || !id || ele.btT > t) return; ele.btT = t + 350; meu.senti = { id, t }; this.conta({ t: 'bt', id, de: meu.nid || meu.vid || '', j: [jx / 10, jz / 10, X, Z, v].map(r2) }); };
  },
  pinga() { try { this.foiPing = agora(); this.ws.send('.'); } catch { /* onclose cuida */ } }, // a volta do ponto mede a demora da linha
  empurrao(m) { const v = this.frota.get(m.id) || vivos.obj(m.id); if (!v || v.remoto || v.senti?.id === m.de && agora() - v.senti.t < 700) return; const jx = m.j[0] * 10, jz = m.j[1] * 10, [, , X, Z, d] = m.j, L = Math.hypot(jx, jz) || 1; if (Math.hypot(X - v.x, Z - v.z) > 9) return; v.sleep = 0; empurra(v, jx, jz, X, Z); v.pancada(d, jx / L, jz / L); v.bt = { id: m.de, ate: agora() + 350 }; },
  manda(m) { if (this.on && this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); },
  // tiro, soco, batida: vão junto do próximo estado, no fim deste mesmo passo do jogo. Uma mensagem só, e o fato chega antes da posição que ele causou
  conta(m) { if (this.on && this.ev.length < 40) this.ev.push(m); },
  nomeDe(i) { return i === this.eu ? this.nome : this.amigos.get(i)?.nome || 'Alguém'; },

  // ---------- entrar e sair ----------
  entra(sala, nome, av) { this.sai(); Object.assign(this, { sala, nome, av, tenta: 0, fim: 0, novo: 1 }); return this.liga(); },
  liga() {
    return new Promise((ok, erro) => {
      const ws = this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/sala/${this.sala}`); const lim = setTimeout(() => ws.close(), 12e3); let motivo = '';
      ws.onopen = () => ws.send(JSON.stringify({ t: 'oi', p: this.novo ? undefined : [G.P.pos[0], G.P.pos[2]].map(r2), v: PROTO, n: this.nome, a: this.av, h: this.sky.hour, c: this.sky.rainT }));
      ws.onmessage = e => { if (ws !== this.ws) return; if (e.data === '.') { const d = clamp(agora() - (this.foiPing || 0), 0, 260); linha.lat = this.medi ? Math.min(d, linha.lat * 1.15 + 3) : d; this.medi = 1; return; } const m = JSON.parse(e.data); if (m.t === 'nao') { motivo = m.por; return; } if (m.t === 'ola') { clearTimeout(lim); this.on = 1; this.tenta = 0; this.medi = 0; this.ola(m); for (const s of [0, 1500, 4000]) setTimeout(() => ws === this.ws && this.on && this.pinga(), s); ok(); return; } if (this.on) this.chegou(m); };
      ws.onclose = () => { clearTimeout(lim); if (ws !== this.ws) return; const caiu = this.on; this.on = 0; this.limpa(); erro(new Error(motivo || 'fora')); if (motivo) { this.ws = null; ui.toast(motivo === 'versao' ? 'Saiu versão nova do jogo. Recarrega a página pra voltar pra sala.' : 'A sala encheu: cabem 6 pessoas. Tu ficou de fora, mas pode seguir jogando sozinho.', 8); } else if (!this.fim && (caiu || this.tenta)) this.volta(caiu); this.mudou?.(); };
    });
  },
  volta(agoraMesmo) { if (agoraMesmo) ui.toast('Caiu a conexão com a sala. Tentando voltar…', 5); if (++this.tenta > 8) { this.ws = null; this.tenta = 0; ui.toast('Não deu pra voltar pra sala. Tu segue jogando sozinho.', 6); return; } setTimeout(() => { if (!this.fim && !this.on) this.liga().then(() => ui.toast('Voltou pra sala.'), () => { }); }, Math.min(15e3, 800 * 2 ** (this.tenta - 1))); },
  sai() { this.fim = 1; const w = this.ws; this.ws = null; this.on = 0; w?.close(1000); this.limpa(); this.sala = ''; this.mudou?.(); },
  limpa() { G.P.carona && G.P.exit(1); for (const a of this.amigos.values()) a.remove(); this.ev = []; this.amigos.clear(); for (const v of this.frota.values()) { deOutro(v, 0); v.nid = 0; if (!v.fix) v.keep = 0; } this.frota.clear(); vivos.limpa(); G.amigos = []; this.lista(); },

  ola(m) {
    this.eu = m.i; for (const g of m.g) { const a = new Amigo(g); this.amigos.set(g.i, a); if (g.p) a.chega(0, g.p); } for (const c of m.c) this.carro(c.slice(0, 21), c[21], 0); this.ceu(m.h, m.ch, m.ha); vivos.ola(m.vs);
    if (this.novo) { this.novo = 0; this.nasce(); } this.ult = ''; this.foi = 0; this.lista(); this.mudou?.();
  },
  nasce() { // perto de quem já está na sala; sozinho, na praça
    const P = G.P; if (P.car || P.carona || P.dead) return; const a = [...this.amigos.values()].find(a => a.pose), [x, z] = a ? [a.pose[0], a.pose[2]] : nasce(), y = a ? a.pose[1] : H(x, z) + .3;
    for (let k = 0; k < 24; k++) { const r = 2.4 + (k >> 3) * 1.6, t = this.eu * 1.9 + k * .785, X = x + Math.cos(t) * r, Z = z + Math.sin(t) * r, g = ground(X, Z, y + 1.5); if (surf(X, Z) === 6 || Math.abs(g - y) > 1.5 || collide(X, Z, .5, g + .3, g + 1.7)) continue; P.x = X; P.z = Z; P.y = g; P.vx = P.vy = P.vz = 0; if (a) { P.yaw = G.I.yaw = Math.atan2(x - X, z - Z); this.olhou = 1; } return; }
  },
  ceu(h, c, ha = 0) { const s = this.sky; s.hour = (h + ha / 200 * .7) % 24; s.rainT = c; this.h0 = s.hour; this.c0 = c; },

  // ---------- mensagens ----------
  chegou(m) {
    const P = G.P, a = this.amigos.get(m.i);
    switch (m.t) {
      case 'e': if (!a) return; for (const c of m.c) this.carro(c, m.i, m.ms); if (m.v) vivos.chega(m.i, m.ms, m.v); if (m.r) vivos.some(m.r); if (m.p) { a.chega(m.ms, m.p, m.u); a.voo(m.d); } return; case 'vs': for (const [d, v] of m.vs) vivos.recebe(d, 0, v); return;
      case 'dono': vivos.dono(m.i, m.ids); return; case 'some': vivos.some(m.ids); return; case 'pf': vivos.apanha(m); return; case 'acordou': vivos.acordou(); return;
      case 'chega': { const n = new Amigo(m); this.amigos.set(m.i, n); this.aviso(`${m.n} entrou`); this.ult = ''; this.foi = 0; this.lista(); this.mudou?.(); return; }
      case 'tchau': if (!a) return; if (P.carona && P.carona.v.drv === a) P.exit(1); a.remove(); this.amigos.delete(m.i); for (const v of this.frota.values()) if (v.dono === m.i) { v.dono = 0; if (v.fila?.q.length) { const u = v.fila.q.at(-1).a.slice(); u[6] = u[7] = u[8] = u[12] = u[13] = u[14] = 0; v.fila.q = [{ ms: 0, a: u }]; } } this.aviso(`${a.nome} saiu`); this.lista(); this.mudou?.(); return;
      case 'h': if (!a || P.dead || G.pausado?.()) return; this.bateu = m.i; this.bateuEm = agora(); if (!P.car && !P.carona) { P.vx += m.x; P.vz += m.z; } P.hurt(m.d); sfx.punch(); return;
      case 'd': { const v = this.frota.get(m.id) || vivos.obj(m.id); if (v && !v.remoto) v.hurt(m.d); return; }
      case 'bt': this.empurrao(m); return;
      case 's': { const [x, y, z, X, Y, Z] = m.p, d = Math.hypot(x - P.pos[0], z - P.pos[2]); sfx.shot(x, y, z); if (d < 260) { fx.flash(x, y, z); fx.hit(X, Y, Z); sfx.hit?.(X, Y, Z); G.scare(x, z, 45); } return; }
      case 'k': if (a) this.aviso(m.por && m.por !== m.i ? `${this.nomeDe(m.por)} derrubou ${a.nome}` : `${a.nome} se lascou`); return;
      case 'b': { const v = this.frota.get(m.id); if (v) { if (P.carona?.v === v) { P.exit(1); P.hurt(70); } else if (Math.hypot(v.x - P.pos[0], v.z - P.pos[2]) > 150) return; this.boom(v); } return; }
      case 'x': { const v = this.frota.get(m.id); if (!v) return; this.solta(v); if (P.carona?.v === v) P.exit(1); if (v.fix) return; if (v === P.car || P.enter?.v === v) { v.keep = 0; return; } v.remove(); return; }
      case 'n': { const v = this.frota.get(m.id); if (v && P.car === v) { P.exit(1); ui.toast('Pegaram esse antes de ti.'); } this.carro(m.c.slice(0, 21), m.c[21], 0, 1); return; }
      case 'm': this.ceu(m.h, m.c); return;
    }
  },
  solta(v) { deOutro(v, 0); this.frota.delete(v.nid); v.nid = 0; v.dono = 0; if (!v.fix) v.keep = 0; },
  // estado de veículo vindo da sala
  carro(c, dono, ms, forca) {
    const [id, tipo, cor, dirige] = c; let v = this.frota.get(id); if (v && !forca && v === G.P.car) return; // quem decide disputa é o servidor
    if (!v) { v = vivos.solta(id) || (id.startsWith('f-') ? G.cars.find(q => q.fix === id.slice(2) && !q.gone) : null); if (!v) { v = new Veh(tipo, c[5], c[7], c[8], cor ?? undefined); if (tipo === 'pm') v.siren = 0; } if (v === G.P.car) { G.P.exit(1); } v.nid = id; v.keep = 1; v.pk = 0; this.frota.set(id, v); }
    if (id.startsWith('k-')) window.LIFE.vazia.set(+id.slice(2), G.time + 600); deOutro(v, 1); if (v.dono !== dono) { v.dono = dono; v.fila.q.length = 0; v.fila.off = null; } v.marcas = c[17]; if (!dirige && v.drv instanceof Amigo) v.drv.desce(); chegaCarro(v, ms, [...c.slice(5, 17), c[18], c[19], c[20]]);
  },
  // passa a ser meu: entrei nele ou estou encostando nele com o meu
  assume(v, id) { deOutro(v, 0); v.ai = null; if (id && v.nid !== id) { const velho = this.frota.get(id); if (velho && velho !== v) this.solta(velho); v.nid = id; this.frota.set(id, v); } v.dono = this.eu; v.keep = 1; v.pk = 0; v.toma = 1; v.ultc = ''; },

  // ---------- a cada passo do jogo, depois de life.update ----------
  update(dt) {
    if (!this.on) return; const P = G.P, sky = this.sky;
    vivos.update(dt); if (P.carona) { const { v, n } = P.carona; if (v.gone || !(v.drv instanceof Amigo) || v.dmg >= 1) P.exit(1); else { P.h.g.visible = !G.I.fp || !!G.dentro; if (v.moto) monta(P.h, v, n, dt); else { senta(v, n, P.h.g); P.h.update(dt, 'sit', 0, { lugar: v.m.lugares?.[n] }); } } }
    // de quem é cada veículo
    for (const v of G.cars) if (v.fix && !v.nid && this.frota.has('f-' + v.fix)) this.assume(v, 'f-' + v.fix); // mundo.js repôs um destruído
    const c = P.car; if (c && (!c.nid || c.remoto)) this.assume(c, c.nid || vivos.solta(c) || (c.fix ? 'f-' + c.fix : `${this.sess}-${++this.n}`));
    if (c) for (const v of G.cars) if (v !== c && (v.nid ? v.remoto && !v.drv : v.fix) && Math.abs(v.y - c.y) < 3 && Math.hypot(v.x - c.x, v.z - c.z) < v.hz + c.hz + .8 + c.speed * .12) this.assume(v, v.nid || 'f-' + v.fix);
    // relógio e chuva: vale a mudança de quem digitou o código; o tempo que passa sozinho é de quem tem o menor número
    const chefe = ![...this.amigos.keys()].some(i => i < this.eu); if (!chefe) G.wt = Math.max(G.wt ?? 0, 60); const pulo = this.h0 !== undefined && Math.abs(wrapA((sky.hour - this.h0) * Math.PI / 12)) > .02; this.th = (this.th || 0) + dt; if (pulo || sky.rainT !== this.c0 || chefe && this.th > 60) { this.conta({ t: 'm', h: r3(sky.hour), c: r2(sky.rainT) }); this.th = 0; } this.h0 = sky.hour; this.c0 = sky.rainT;
    this.buz ||= G.buzina; for (const v of G.cars) if (!v.remoto && !v.gone) sente(v, dt); this.anda(dt);
    const t = agora(), D = this.dMin(), piso = !this.amigos.size ? 2000 : D < 150 ? 250 : D < LONGE ? 333 : 1000, foi = this.foi === 0 ? 0 : Math.max(this.foi || 0, this.viu || 0); if (t - foi < GAP - 7 && !this.ev.length) return;
    if (t - foi >= piso - 8 || this.amigos.size && (this.ev.length || this.mudei(t))) { this.viu = t; this.envia(t - (this.cid || 0) >= piso * .75); this.buz = 0; } // toque curto de buzina não se perde entre dois envios
  },
  // ---------- quando vale a pena mandar ----------
  // Cada mensagem gasta da cota da sala. Quem recebe calcula o caminho entre duas; quem manda faz a mesma conta e só avisa
  // quando ela erra mais do que dá para ver da distância do amigo mais perto. Fora isso, vai uma de tempo em tempo, com a cidade junto (piso, em ms).
  dMin() { // o drone também conta, dos dois lados: ele é visto e por ele se vê
    const [x, , z] = G.P.pos; let d = 1e9; for (const a of this.amigos.values()) if (a.pose) { d = Math.min(d, Math.hypot(a.x - x, a.z - z)); if (drone.est) d = Math.min(d, Math.hypot(a.x - drone.x, a.z - drone.z)); if (a.dr?.est) d = Math.min(d, Math.hypot(a.dr.x - x, a.dr.z - z)); }
    return d === 1e9 ? 0 : d;
  },
  // o drone saiu do rumo que o último aviso dava
  desviou(t, tol) { const u = this.foiP, a = u.d; if (!a !== !drone.est || a && a[0] !== drone.est) return true; if (!a || drone.est === 1 || drone.est === 4) return false; const T = (t - u.ms) / 1000; return Math.hypot(a[1] + a[5] * T - drone.x, a[2] + a[6] * T - drone.y, a[3] + a[7] * T - drone.z) > tol * 2 + .05 || Math.abs(wrapA(a[4] - drone.yaw)) > .25; },
  // posição a pé no sistema em que ela viaja (mundo ou caçamba) e a velocidade dela, medida do que andou
  anda(dt) {
    const P = G.P, em = !P.car && !P.carona && P.em, id = em ? em.v.nid || em.v.vid || 0 : 0, o = id ? em : P, a = [o.x, o.y, o.z], h = this.pe; if (!h || h.id !== id || P.car || P.carona) { this.pe = { id, L: [{ t: 0, a }], t: 0, a, v: [0, 0, 0] }; return; }
    h.t += dt; h.a = a; h.L.push({ t: h.t, a }); while (h.L.length > 2 && h.t - h.L[1].t >= .05) h.L.shift(); const q = h.L[0], T = h.t - q.t; h.v = T > 0 ? a.map((v, i) => r2((v - q.a[i]) / T)) : [0, 0, 0]; if (Math.hypot(...h.v) > 80) h.v = [0, 0, 0]; // teleporte
  },
  mudei(t) {
    const P = G.P, u = this.foiP, D = this.dMin(), c = P.car, tol = .05 + D * .0015; if (!u || vivos.pede || u.st !== this.pose() || u.v !== (c?.nid || P.carona?.v.nid || 0) || u.n !== (P.carona?.n || 0)) return true; if (D > LONGE) return false; if (this.desviou(t, tol)) return true;
    for (const v of this.frota.values()) if (!v.remoto && (v.toma || v !== c && v.speed > .3 && this.fugiu(v, t, tol))) return true;
    if (c) return !u.c || (this.marcas(c) & 9) !== (u.m & 9) || Math.abs((this.marcas(c) >> 5) - (u.m >> 5)) > 6 || this.fugiu(c, t, tol); if (P.carona) return false;
    const h = this.pe; if (u.id !== h.id || u.f !== this.mao()) return true; const e = reto(u.a, u.w, (t - u.ms) / 1000); return Math.hypot(e[0] - h.a[0], e[2] - h.a[2]) > tol + .03 || Math.abs(e[1] - h.a[1]) > .11 + tol || Math.abs(wrapA(u.yaw - (h.id ? P.em.yaw : P.yaw))) > .25 + D * .0015 || u.st === 'aim' && Math.abs(u.mira - G.I.pitch) > .08;
  },
  fugiu(v, t, tol) {
    const u = v.foi; if (!u) return true; const a = u.a, V = Math.hypot(a[6], a[8]), T = V < .35 ? 0 : Math.min((t - u.ms) / 1000, PREV), w = giroDe(a, V), e = adiante(a, giroDe(a, V, 14), a[13], T);
    return Math.hypot(e[0] - v.x, e[1] - v.z) > tol || Math.abs(wrapA(a[3] + w * T - v.yaw)) > .02 + tol * .05 || Math.hypot(e[2] - v.vx, e[3] - v.vz) > .2 + tol * 2 || Math.abs(a[9] - v.steer) > .6 || Math.abs(a[4] - v.pitch) > .08 || Math.abs(wrapA(a[5] - v.roll)) > .12 || v.air && Math.abs(a[1] - v.y) > tol * 3;
  },
  pose() { const P = G.P, st = P.dead ? 'down' : P.enter ? 'walk' : P.car || P.carona ? 'sit' : P.st; return st in POSE ? st : 'idle'; },
  mao: () => (G.P.gun.visible ? 1 : 0) | (G.P.h.punch > .45 ? 2 : 0),
  marcas(c) { return (c.hb ? 1 : 0) | (c.th < 0 ? 2 : c.th > 0 ? 4 : 0) | (G.buzina || this.buz ? 8 : 0) | (c.moto ? marcaGrau(c) : 0); },
  envia(cidade) {
    const P = G.P, [x, y, z] = P.pos, v = P.car || P.carona?.v, st = this.pose(), m = this.mao(), t = agora(), ms = Math.round(t), carros = [], h = this.pe;
    const p = [r2(x), r2(y), r2(z), r3(wrapA(P.yaw)), st, v ? 0 : r2(P.enter ? 3 : Math.hypot(P.vx, P.vz)), r2(st === 'aim' ? G.I.pitch : 0), m, v?.nid || 0, P.carona ? P.carona.n : 0], em = !v && P.em, sobre = em && (em.v.nid || em.v.vid); if (sobre) p.push(sobre, r2(em.x), r2(em.y), r2(em.z), r3(em.yaw));
    for (const c of [...this.frota.values()]) {
      if (c.remoto) continue; if (c.gone) { this.conta({ t: 'x', id: c.nid }); this.solta(c); continue; } const dir = c === P.car ? 1 : 0; if (!dir && c.dmg >= 1 && !c.fix && c !== P.enter?.v) { if (t - (c.podre ||= t) > 45e3) { this.conta({ t: 'x', id: c.nid }); this.solta(c); c.remove(); continue; } }
      const e = ESTADO(c), R = RUMO(c), mc = dir ? this.marcas(c) : 0, k = dir ? e.join() + mc : [e[0], e[2]].map(q => q.toFixed(1)) + ',' + e[3].toFixed(1) + e[11] + (c.speed > .3); if (k === c.ultc && !c.toma) continue; c.ultc = k; if (carros.length < 6) { carros.push([c.nid, c.kind, corDe(c), dir, c.toma ? 1 : 0, ...e, mc, ...R]); c.toma = 0; c.foi = { ms, a: [...e, ...R] }; if (dir) this.mc = mc; } else c.ultc = '';
    }
    if (v) p[0] = p[1] = p[2] = p[3] = 0; const d = drone.fio(), k = p.join() + (d ? d[0] : 0), w = v || st === 'down' && P.dead ? [0, 0, 0] : h.v, va = this.foiP?.w, cid = vivos.envia(cidade); if (cidade) this.cid = t; if (k === this.ult && !this.ev.length && !carros.length && !cid && !d && !(va && Math.hypot(...va) > .02) && t - (this.foi || 0) < 1000) return; this.ult = k; this.foi = t; if (v) { p[0] = r2(x); p[1] = r2(y); p[2] = r2(z); p[3] = r3(wrapA(v.yaw)); }
    this.foiP = { ms, st, a: h.a, w, id: h.id, yaw: h.id ? P.em.yaw : P.yaw, f: m, mira: G.I.pitch, v: v?.nid || 0, n: P.carona?.n || 0, c: !!P.car, m: P.car ? this.mc | 0 : 0, d }; this.manda({ t: 'e', ms, p, ...(Math.hypot(...w) > .02 ? { u: w } : {}), c: carros, ...(d ? { d } : {}), ...(this.ev.length ? { ev: this.ev } : {}), ...cid }); this.ev = [];
  },
  // carona: primeiro lugar livre no carro que um amigo dirige
  vaga(v) { if (!(v.drv instanceof Amigo)) return 0; const n = lugares(v).length; for (let i = 1; i < n; i++) if (![...this.amigos.values()].some(a => a.car === v && a.lugar === i)) return i; return 0; },

  // ---------- na tela ----------
  tela(cam) {
    if (!this.on) return; const L = []; for (const a of this.amigos.values()) { a.placa(cam); if (a.pose) L.push({ x: a.x, z: a.z, c: cor(a.i), l: [...a.nome][0].toUpperCase(), n: a.nome, s: 8, edge: 1 }); } G.amigos = L;
  },
  lista() { const e = $('gente'); e.replaceChildren(); if (!this.on) return; const li = (n, c) => { const s = document.createElement('span'); s.style.setProperty('--c', c); s.textContent = [...n][0].toUpperCase(); s.title = n; e.append(s); }; li(this.nome, '#fff'); for (const a of this.amigos.values()) li(a.nome, cor(a.i)); },
  aviso(t) { const e = $('avisos'), d = document.createElement('div'); d.textContent = t; e.append(d); while (e.children.length > 6) e.firstChild.remove(); setTimeout(() => d.classList.add('vai'), 9000); setTimeout(() => d.remove(), 10000); },
};
const POSE = { idle: 1, walk: 1, run: 1, air: 1, fall: 1, swim: 1, aim: 1, down: 1, sit: 1 };
