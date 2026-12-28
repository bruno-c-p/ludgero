// Uma sala: repassa o que cada jogador faz para os outros e decide de quem é cada carro.
// Também guarda a cidade viva (trânsito, carros parados, pedestres, vacas, polícia): cada um é simulado
// por um jogador só, e a sala passa para outro quando o dono sai, some ou se afasta.
// Usa a API de hibernação: sala parada não gasta nada e ninguém cai. Por isso o que precisa
// sobreviver fica no anexo de cada conexão (jogador) ou no banco (carros, hora e clima).
import { DurableObject } from 'cloudflare:workers';

import { FROTA } from '../../game/js/frota/catalogo.js';
export const PROTO = 7, MAX_JOGADORES = 6, MAX_CARROS = 40, MAX_VIVOS = 1200;
const VISTA = 350, LONGE = 180, ATIVO = 3000; // metros e ms: alcance da cidade viva, distância em que o dono pode ceder, silêncio de quem parou
const ENTRA = 430, SAI = 520; // metros: a que distância a cidade viva passa a ir para um jogador e deixa de ir. O jogo desenha até 390
const MUDO = 150e3; // sem sinal de vida por este tempo, a conexão morreu
const TIPOS = new Set([...Object.keys(FROTA), 'pm', 'moto', 'bici']); // os veículos vêm do catálogo do jogo
const POSES = new Set(['idle', 'walk', 'run', 'air', 'fall', 'swim', 'aim', 'down', 'sit']);

const num = (v, lim = 1e4) => typeof v === 'number' && Number.isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : null;
const nums = (a, i, n) => { const o = []; for (let k = i; k < i + n; k++) { const v = num(a[k]); if (v === null) return null; o.push(v); } return o; };
const texto = (s, n) => typeof s === 'string' ? s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const idCarro = s => typeof s === 'string' && /^[a-z0-9_-]{1,24}$/.test(s) ? s : null;

// [x, y, z, giro, pose, velocidade, inclinação, marcas, carro, lugar] e, para quem está em pé em cima de um veículo (caçamba), [veículo, x, y, z, giro no sistema dele]
export function lePessoa(p) {
  if (!Array.isArray(p) || p.length !== 10 && p.length !== 15 || !POSES.has(p[4])) return null;
  const a = nums(p, 0, 4), b = nums(p, 5, 3); if (!a || !b) return null;
  const c = p[8] === 0 ? 0 : idCarro(p[8]); if (c === null) return null;
  const s = p.length > 10 && idCarro(p[10]), l = s && nums(p, 11, 4);
  return [...a, p[4], ...b, c, c ? Math.min(3, Math.max(0, p[9] | 0)) : 0, ...(l ? [s, ...l] : [])];
}
// drone no ar: [estado, x, y, z, giro, vx, vy, vz]
const leDrone = d => { const v = Array.isArray(d) && d.length === 8 && nums(d, 0, 8); return v && v[0] >= 1 && v[0] <= 4 ? [v[0] | 0, ...v.slice(1)] : null; };
// [id, tipo, cor, dirigindo, tomando, x, y, z, giro, arfagem, rolagem, vx, vy, vz, direção, rotação, dano, marcas, velocidade do giro, aceleração, curva do caminho]
// Carro mexido na oficina traz mais três: o lugar do dono, que só a sala preenche, e os dois números das peças. Quem não conhece as peças lê os 21 primeiros.
// Amassado traz ainda o número da lataria (blood/jogo/destroco.blood) depois dos das peças.
export function leCarro(c) {
  if (!Array.isArray(c) || (c.length !== 21 && c.length !== 24 && c.length !== 25) || !idCarro(c[0]) || !TIPOS.has(c[1])) return null;
  const n = nums(c, 5, 16); if (!n) return null;
  return [c[0], c[1], c[2] === null ? null : (c[2] >>> 0) & 0xffffff, c[3] ? 1 : 0, c[4] ? 1 : 0, ...n, ...(c[24] ? [0, c[22] >>> 0, c[23] >>> 0, c[24] >>> 0] : c[22] || c[23] ? [0, c[22] >>> 0, c[23] >>> 0] : [])];
}

const comDono = k => [...k.c.slice(0, 21), k.dono, ...k.c.slice(22)];

// carro: [id, tipo, 16 números, extra?]; gente: [id, 'p', 6 números, extra?]; vaca: [id, 'v', 6 números, extra?]. Começam por x, y, z, giro.
export function leVivo(v) {
  if (!Array.isArray(v) || !idCarro(v[0])) return null; const q = TIPOS.has(v[1]) ? 16 : v[1] === 'p' || v[1] === 'v' ? 6 : 0; if (!q || v.length < q + 2 || v.length > q + 3) return null;
  const n = nums(v, 2, q), x = v[q + 2]; if (!n) return null; if (x === undefined) return [v[0], v[1], ...n]; if (!x || typeof x !== 'object' || Array.isArray(x) || JSON.stringify(x).length > 700) return null; return [v[0], v[1], ...n, x];
}
const temExtra = v => typeof v[v.length - 1] === 'object';

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.vista = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS carros (id TEXT PRIMARY KEY, estado TEXT); CREATE TABLE IF NOT EXISTS mundo (k INTEGER PRIMARY KEY, hora REAL, chuva REAL, em INTEGER)');
    this.carros = new Map(); // id -> { c: estado, dono, mot }
    // quem estava no volante continua nele: o carro diz de quem era, e o anexo da conexão confirma
    const J = this.todos.map(w => w.deserializeAttachment());
    for (const r of this.sql.exec('SELECT id, estado FROM carros')) { const c = JSON.parse(r.estado), mot = c[3] && J.some(e => e.i === c[21] && e.p?.[8] === r.id && e.p[9] === 0) ? c[21] : 0; c[3] = mot ? 1 : 0; this.carros.set(r.id, { c, dono: mot, mot }); }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.', '.'));
    this.vivos = new Map(); // id -> { v: estado, dono, em, sabe: quem já recebeu }; só na memória, porque quem está jogando tem tudo
    this.visto = new Map(); this.olho = new Map(); this.rev = 0; // jogador -> hora do último estado, e quando e onde olhou em volta pela última vez
    if (this.todos.length) this.manda({ t: 'acordou' }); // voltou de um sono: cada um reanuncia o que é seu
  }

  get todos() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.i); }
  manda(m, menos) { const s = JSON.stringify(m); for (const w of this.todos) if (w !== menos) try { w.send(s); } catch { /* já caiu; webSocketClose cuida */ } }

  // cidade viva: só vai para quem está perto. sabe guarda quem tem cada um, para a primeira vez ir completa e o aviso de sumiço ir só para quem precisa
  dista(p, k) { return Math.hypot(p[0] - k.v[2], p[2] - k.v[4]); }
  mostra(ws, i, L, dono) { if (!L.length) return; for (const k of L) k.sabe.add(i); ws.send(JSON.stringify({ t: 'vs', vs: L.map(k => [dono ?? k.dono, k.v]) })); }
  esquece(L) { // L: [id, sabe]
    for (const w of this.todos) { const { i } = w.deserializeAttachment(), ids = L.filter(q => q[1].has(i)).map(q => q[0]); if (ids.length) w.send(JSON.stringify({ t: 'some', ids })); }
  }
  avisaDono(i, ids) {
    const K = ids.map(id => this.vivos.get(id)); for (const w of this.todos) { const e = w.deserializeAttachment(); if (e.i === i) this.mostra(w, i, K.filter(k => !k.sabe.has(i)), 0); const q = ids.filter((_, n) => K[n].sabe.has(e.i)); if (q.length) w.send(JSON.stringify({ t: 'dono', i, ids: q })); }
  }
  olha(ws, eu, p, a) {
    const o = this.olho.get(eu.i); if (o && a - o.a < 400 && Math.hypot(p[0] - o.x, p[2] - o.z) < 60) return; this.olho.set(eu.i, { a, x: p[0], z: p[2] });
    const vem = [], vai = []; for (const [id, k] of this.vivos) { if (k.dono === eu.i) continue; const d = this.dista(p, k), s = k.sabe.has(eu.i); if (!s && d < ENTRA) vem.push(k); else if (s && d > SAI) { k.sabe.delete(eu.i); vai.push(id); } }
    this.mostra(ws, eu.i, vem); if (vai.length) ws.send(JSON.stringify({ t: 'some', ids: vai }));
  }

  async fetch() {
    const { 0: cliente, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ i: 0 }); return new Response(null, { status: 101, webSocket: cliente });
  }

  webSocketMessage(ws, bruto) {
    if (typeof bruto !== 'string' || bruto.length > 200e3) return ws.close(1009, 'mensagem grande demais');
    let m; try { m = JSON.parse(bruto); } catch { return; } if (!m || typeof m !== 'object') return;
    const eu = ws.deserializeAttachment(); if (!eu.i) return m.t === 'oi' ? this.entra(ws, m) : undefined;
    this.limpaMudos(ws); if (m.t !== 'e') return this.fato(ws, eu, m);
    if (Array.isArray(m.ev)) for (const f of m.ev.slice(0, 40)) if (f && typeof f === 'object') this.fato(ws, eu, f); // o que aconteceu desde a última vem junto, para gastar uma mensagem só
    this.estado(ws, eu, m);
  }

  fato(ws, eu, m) {
    switch (m.t) {
      case 'x': { const k = this.carros.get(m.id); if (k && k.dono === eu.i && !k.mot) this.tiraCarro(m.id); return; }
      case 'h': { const alvo = this.todos.find(w => w.deserializeAttachment().i === m.a), v = nums([m.d, m.x, m.z], 0, 3); if (alvo && alvo !== ws && v) alvo.send(JSON.stringify({ t: 'h', i: eu.i, d: Math.max(0, Math.min(60, v[0])), x: Math.max(-6, Math.min(6, v[1])), z: Math.max(-6, Math.min(6, v[2])) })); return; }
      // l: o vidro que o tiro quebrou, nos bits da lataria
      case 'd': { const k = this.carros.get(m.id) || this.vivos.get(m.id), d = num(m.d, .2), w = k && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws && d > 0) w.send(JSON.stringify({ t: 'd', id: m.id, d, ...(m.l ? { l: (m.l & 0xa3000000) >>> 0 } : {}) })); return; }
      case 'bt': { const k = this.carros.get(m.id) || this.vivos.get(m.id), j = nums(m.j || [], 0, 5), w = k && j && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws) w.send(JSON.stringify({ t: 'bt', id: m.id, de: idCarro(m.de) || '', j: [...j.slice(0, 4), Math.max(0, Math.min(60, j[4]))] })); return; } // empurrão de batida entre dois donos: só quem simula o outro carro recebe
      case 'pf': { const k = this.vivos.get(m.id), v = nums([m.d, m.x, m.z], 0, 3), w = k && v && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws) w.send(JSON.stringify({ t: 'pf', id: m.id, d: Math.max(0, Math.min(100, v[0])), x: Math.max(-30, Math.min(30, v[1])), z: Math.max(-30, Math.min(30, v[2])) })); return; }
      case 'fora': this.visto.set(eu.i, 0); for (const [id, k] of this.carros) if (k.dono === eu.i) this.grava(id, k); return this.revisa(); // se todos se calarem, a sala dorme: fica onde cada carro parou
      case 's': { const p = nums(m.p || [], 0, 6); if (p) this.manda({ t: 's', i: eu.i, p }, ws); return; }
      case 'k': return this.manda({ t: 'k', i: eu.i, por: m.por | 0 }, ws);
      case 'b': { const k = this.carros.get(m.id) || this.vivos.get(m.id); if (k && k.dono === eu.i) this.manda({ t: 'b', id: m.id }, ws); return; }
      case 'm': { const h = num(m.h, 24), c = num(m.c, 1); if (h === null || c === null || h < 0 || c < 0) return; this.guardaMundo(h, c); return this.manda({ t: 'm', h, c, i: eu.i }, ws); }
    }
  }

  entra(ws, m) {
    if (m.v !== PROTO) { ws.send(JSON.stringify({ t: 'nao', por: 'versao' })); return ws.close(4001, 'versao'); }
    // quem volta depois de cair pode chegar antes de a sala notar a queda: a conexão antiga dele sai agora, senão seguiria no volante do carro
    const chave = texto(m.k, 24), velha = chave && this.todos.find(w => w !== ws && w.deserializeAttachment().k === chave); if (velha) { this.sai(velha); try { velha.close(4004, 'voltou'); } catch { /* já fechada */ } }
    this.limpaMudos(ws, true); const gente = this.todos.map(w => w.deserializeAttachment());
    if (gente.length >= MAX_JOGADORES) { ws.send(JSON.stringify({ t: 'nao', por: 'cheia' })); return ws.close(4002, 'cheia'); }
    if (!gente.length && this.carros.size) this.zera(); // sobrou de uma sala que caiu sem avisar
    let i = 1; while (gente.some(g => g.i === i)) i++;
    const perto = nums(m.p || [], 0, 2) || gente.find(g => g.p)?.p.filter((_, n) => n === 0 || n === 2), vs = perto ? [...this.vivos.values()].filter(k => this.dista([perto[0], 0, perto[1]], k) < ENTRA) : []; for (const k of vs) k.sabe.add(i); // quem volta diz onde está; quem chega nasce ao lado do primeiro da lista
    const eu = { i, n: texto(m.n, 16) || 'Visitante', a: Math.max(0, Math.min(14, m.a | 0)), p: null, k: chave }; ws.serializeAttachment(eu);
    if (!gente.length) this.guardaMundo(num(m.h, 24) ?? 19, Math.max(0, num(m.c, 1) ?? 0));
    const w = this.sql.exec('SELECT hora, chuva, em FROM mundo WHERE k = 1').one();
    ws.send(JSON.stringify({ t: 'ola', i, g: gente.map(g => ({ i: g.i, n: g.n, a: g.a, p: g.p })), c: [...this.carros.values()].map(comDono), vs: vs.map(k => [k.dono, k.v]), h: w.hora, ch: w.chuva, ha: (Date.now() - w.em) / 1000 }));
    this.manda({ t: 'chega', i, n: eu.n, a: eu.a }, ws);
  }

  estado(ws, eu, m) {
    const ms = num(m.ms, 1e12); if (ms === null) return; const p = lePessoa(m.p), sai = []; if (!p) return;
    for (const bruto of (Array.isArray(m.c) ? m.c.slice(0, 6) : [])) {
      const c = leCarro(bruto); if (!c) continue; const [id, , , dirige, toma] = c; let k = this.carros.get(id); const gente = this.presentes, novo = !k;
      const preso = k && k.mot && k.mot !== eu.i && gente.has(k.mot); // tem outra pessoa no volante
      if (preso || (k && k.dono !== eu.i && gente.has(k.dono) && !toma && !dirige)) { if (dirige || toma) ws.send(JSON.stringify({ t: 'n', id, c: comDono(k) })); continue; }
      if (!k) { if (this.carros.size >= MAX_CARROS) { const velho = [...this.carros].find(([i, q]) => !q.mot && !i.startsWith('f-')); if (!velho) continue; this.tiraCarro(velho[0]); } this.carros.set(id, k = { mot: 0 }); }
      this.vivos.delete(id); // carro da rua que alguém pegou vira carro de jogador
      if (toma) ws.send(JSON.stringify({ t: 'teu', id })); // dois avisos podem se cruzar: quem pegou por último sabe por aqui que ficou com ele
      const trocou = k.mot !== (dirige ? eu.i : 0); k.dono = eu.i; k.mot = dirige ? eu.i : 0; c[4] = 0; k.c = c; sai.push(c);
      // para a sala voltar igual depois de dormir. Andando não grava: basta quando aparece, quando muda de motorista, parado e no 'fora'
      if (novo || trocou || !dirige && Math.hypot(c[11], c[13]) < .1) this.grava(id, k);
    }
    // quem não está mais no volante solta o carro
    for (const [id, k] of this.carros) if (k.mot === eu.i && !(p[8] === id && p[9] === 0)) { k.mot = 0; k.c[3] = 0; this.grava(id, k); }
    eu.p = p; ws.serializeAttachment(eu); const a = Date.now(); this.visto.set(eu.i, a); const s = { t: 'e', i: eu.i, ms, p, c: sai }, u = nums(m.u || [], 0, 3), d = leDrone(m.d); if (u) s.u = u; if (d) s.d = d;
    this.olha(ws, eu, p, a); const V = Array.isArray(m.v) && m.v.length ? this.cidade(ws, eu, m.v.slice(0, 400)) : [], R = [];
    if (Array.isArray(m.r)) for (const id of m.r.slice(0, 400)) { const k = this.vivos.get(id); if (k?.dono === eu.i) { this.vivos.delete(id); R.push([id, k.sabe]); } }
    // o começo é igual para todos; a cidade muda conforme quem recebe
    const base = JSON.stringify(s).slice(0, -1); for (const w of this.todos) {
      if (w === ws) continue; const e = w.deserializeAttachment(), v = [], r = R.filter(q => q[1].has(e.i)).map(q => q[0]);
      for (const q of V) if (q.k.sabe.has(e.i)) v.push(q.s ||= JSON.stringify(q.v)); else if (e.p && this.dista(e.p, q.k) < ENTRA) { q.k.sabe.add(e.i); v.push(JSON.stringify(q.k.v)); }
      try { w.send(base + (v.length ? `,"v":[${v}]` : '') + (r.length ? `,"r":${JSON.stringify(r)}` : '') + '}'); } catch { /* já caiu; webSocketClose cuida */ }
    }
    if (Array.isArray(m.q)) { const q = m.q.slice(0, 20).filter(id => { const k = this.vivos.get(id); if (!k || k.dono === eu.i || k.x?.f || a - k.em < 1200) return false; k.dono = eu.i; k.em = a; return true; }); if (q.length) this.avisaDono(eu.i, q); }
    if (a - this.rev > 1000) this.revisa();
  }

  cidade(ws, eu, lista) {
    const sai = [], meu = [];
    for (const bruto of lista) {
      const v = leVivo(bruto); if (!v || this.carros.has(v[0])) { if (v) meu.push(v[0]); continue; } const id = v[0]; let k = this.vivos.get(id), x = temExtra(v) ? v.at(-1) : null;
      if (k && k.dono !== eu.i) { k.sabe.add(eu.i); if (x && !x.t) ws.send(JSON.stringify({ t: 'e', i: k.dono, ms: 0, c: [], v: [k.v] })); continue; } // dois criaram o mesmo: vale o primeiro
      if (!k) { if (!x || x.t || this.vivos.size >= MAX_VIVOS) continue; this.vivos.set(id, k = { dono: eu.i, em: 0, sabe: new Set([eu.i]) }); }
      const fala = x?.t; if (x && !fala) k.x = x; k.v = [...(x ? v.slice(0, -1) : v), k.x]; sai.push({ v, k });
    }
    if (meu.length) ws.send(JSON.stringify({ t: 'some', ids: meu })); return sai;
  }

  // quem deve simular cada um: o dono, enquanto estiver jogando e por perto
  revisa(saiu) {
    const a = this.rev = Date.now(), J = this.todos.map(w => w.deserializeAttachment()).filter(e => e.p && a - (this.visto.get(e.i) || 0) < ATIVO), nomes = this.presentes, da = new Map(), some = [];
    for (const [id, k] of this.vivos) {
      const o = J.find(e => e.i === k.dono); if (o && k.x?.f) continue; const d = e => this.dista(e.p, k), D = o ? d(o) : Infinity; if (D < LONGE) continue;
      let b = null, bd = Math.min(VISTA, D * .6); if (!k.x?.f) for (const e of J) if (e !== o && d(e) < bd) { bd = d(e); b = e; }
      if (b) { k.dono = b.i; k.em = a; da.has(b.i) || da.set(b.i, []); da.get(b.i).push(id); } else if (!nomes.has(k.dono) || k.dono === saiu || !o && k.x?.f) { this.vivos.delete(id); some.push([id, k.sabe]); }
    }
    for (const [i, ids] of da) this.avisaDono(i, ids); if (some.length) this.esquece(some);
  }

  get presentes() { return new Set(this.todos.map(w => w.deserializeAttachment().i)); }
  guardaMundo(h, c) { this.sql.exec('INSERT OR REPLACE INTO mundo VALUES (1, ?, ?, ?)', h, c, Date.now()); }
  grava(id, k) { this.sql.exec('INSERT OR REPLACE INTO carros VALUES (?, ?)', id, JSON.stringify(comDono(k))); }
  tiraCarro(id) { this.carros.delete(id); this.sql.exec('DELETE FROM carros WHERE id = ?', id); this.manda({ t: 'x', id }); }
  zera() { this.carros.clear(); this.vivos.clear(); this.sql.exec('DELETE FROM carros'); }

  // conexão que morreu sem avisar (tampa do notebook fechada, internet caiu)
  limpaMudos(menos, ja) {
    const a = Date.now(); if (!ja && a - this.vista < 30e3) return; this.vista = a;
    for (const w of this.todos) { if (w === menos) continue; const e = w.deserializeAttachment(), u = Math.max(this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() || 0, e.em || 0); if (!e.em) { e.em = a; w.serializeAttachment(e); } else if (a - u > MUDO) { this.sai(w); try { w.close(4003, 'sem sinal'); } catch { /* já fechada */ } } }
  }

  sai(ws) {
    const eu = ws.deserializeAttachment(); if (!eu?.i) return; ws.serializeAttachment({ i: 0 });
    for (const [id, k] of this.carros) { if (k.dono !== eu.i) continue; if (k.mot) { k.mot = 0; k.c[3] = 0; k.c[11] = k.c[12] = k.c[13] = k.c[18] = k.c[19] = k.c[20] = 0; } k.dono = 0; this.grava(id, k); }
    this.visto.delete(eu.i); this.olho.delete(eu.i); for (const k of this.vivos.values()) k.sabe.delete(eu.i); this.manda({ t: 'tchau', i: eu.i }); if (!this.todos.length) this.zera(); else this.revisa(eu.i);
  }
  webSocketClose(ws, codigo) { this.sai(ws); try { ws.close(codigo === 1005 || codigo === 1006 ? 1000 : codigo); } catch { /* já fechada */ } }
  webSocketError(ws) { this.sai(ws); }
}
