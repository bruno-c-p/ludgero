// Uma sala: repassa o que cada jogador faz para os outros e decide de quem é cada carro.
// Também guarda a cidade viva (trânsito, carros parados, pedestres, vacas, polícia): cada um é simulado
// por um jogador só, e a sala passa para outro quando o dono sai, some ou se afasta.
// Usa a API de hibernação: sala parada não gasta nada e ninguém cai. Por isso o que precisa
// sobreviver fica no anexo de cada conexão (jogador) ou no banco (carros, hora e clima).
import { DurableObject } from 'cloudflare:workers';

import { FROTA } from '../../game/js/frota/catalogo.js';
export const PROTO = 3, MAX_JOGADORES = 6, MAX_CARROS = 40, MAX_VIVOS = 1200;
const VISTA = 350, LONGE = 180, ATIVO = 3000; // metros e ms: alcance da cidade viva, distância em que o dono pode ceder, silêncio de quem parou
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
// [id, tipo, cor, dirigindo, tomando, x, y, z, giro, arfagem, rolagem, vx, vy, vz, direção, rotação, dano, marcas]
export function leCarro(c) {
  if (!Array.isArray(c) || c.length !== 18 || !idCarro(c[0]) || !TIPOS.has(c[1])) return null;
  const n = nums(c, 5, 13); if (!n) return null;
  return [c[0], c[1], c[2] === null ? null : (c[2] >>> 0) & 0xffffff, c[3] ? 1 : 0, c[4] ? 1 : 0, ...n];
}

// carro: [id, tipo, 13 números, extra?]; gente: [id, 'p', 6 números, extra?]; vaca: [id, 'v', 6 números, extra?]. Começam por x, y, z, giro.
export function leVivo(v) {
  if (!Array.isArray(v) || !idCarro(v[0])) return null; const q = TIPOS.has(v[1]) ? 13 : v[1] === 'p' || v[1] === 'v' ? 6 : 0; if (!q || v.length < q + 2 || v.length > q + 3) return null;
  const n = nums(v, 2, q), x = v[q + 2]; if (!n) return null; if (x === undefined) return [v[0], v[1], ...n]; if (!x || typeof x !== 'object' || Array.isArray(x) || JSON.stringify(x).length > 700) return null; return [v[0], v[1], ...n, x];
}
const temExtra = v => typeof v[v.length - 1] === 'object';

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.vista = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS carros (id TEXT PRIMARY KEY, estado TEXT); CREATE TABLE IF NOT EXISTS mundo (k INTEGER PRIMARY KEY, hora REAL, chuva REAL, em INTEGER)');
    this.carros = new Map(); // id -> { c: estado, dono, mot }
    for (const r of this.sql.exec('SELECT id, estado FROM carros')) this.carros.set(r.id, { c: JSON.parse(r.estado), dono: 0, mot: 0 });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.', '.'));
    this.vivos = new Map(); // id -> { v: estado, dono, em }; só na memória, porque quem está jogando tem tudo
    this.visto = new Map(); this.rev = 0; // jogador -> hora do último estado
    if (this.todos.length) this.manda({ t: 'acordou' }); // voltou de um sono: cada um reanuncia o que é seu
  }

  get todos() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.i); }
  manda(m, menos) { const s = JSON.stringify(m); for (const w of this.todos) if (w !== menos) try { w.send(s); } catch { /* já caiu; webSocketClose cuida */ } }

  async fetch() {
    const { 0: cliente, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ i: 0 }); return new Response(null, { status: 101, webSocket: cliente });
  }

  webSocketMessage(ws, bruto) {
    if (typeof bruto !== 'string' || bruto.length > 200e3) return ws.close(1009, 'mensagem grande demais');
    let m; try { m = JSON.parse(bruto); } catch { return; } if (!m || typeof m !== 'object') return;
    const eu = ws.deserializeAttachment(); if (!eu.i) return m.t === 'oi' ? this.entra(ws, m) : undefined;
    this.limpaMudos(ws);
    switch (m.t) {
      case 'e': return this.estado(ws, eu, m);
      case 'x': { const k = this.carros.get(m.id); if (k && k.dono === eu.i && !k.mot) this.tiraCarro(m.id); return; }
      case 'h': { const alvo = this.todos.find(w => w.deserializeAttachment().i === m.a), v = nums([m.d, m.x, m.z], 0, 3); if (alvo && alvo !== ws && v) alvo.send(JSON.stringify({ t: 'h', i: eu.i, d: Math.max(0, Math.min(60, v[0])), x: Math.max(-6, Math.min(6, v[1])), z: Math.max(-6, Math.min(6, v[2])) })); return; }
      case 'd': { const k = this.carros.get(m.id) || this.vivos.get(m.id), d = num(m.d, .2), w = k && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws && d > 0) w.send(JSON.stringify({ t: 'd', id: m.id, d })); return; }
      case 'bt': { const k = this.carros.get(m.id) || this.vivos.get(m.id), j = nums(m.j || [], 0, 5), w = k && j && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws) w.send(JSON.stringify({ t: 'bt', id: m.id, de: idCarro(m.de) || '', j: [...j.slice(0, 4), Math.max(0, Math.min(60, j[4]))] })); return; } // empurrão de batida entre dois donos: só quem simula o outro carro recebe
      case 'pf': { const k = this.vivos.get(m.id), v = nums([m.d, m.x, m.z], 0, 3), w = k && v && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws) w.send(JSON.stringify({ t: 'pf', id: m.id, d: Math.max(0, Math.min(100, v[0])), x: Math.max(-30, Math.min(30, v[1])), z: Math.max(-30, Math.min(30, v[2])) })); return; }
      case 'fora': this.visto.set(eu.i, 0); return this.revisa();
      case 's': { const p = nums(m.p || [], 0, 6); if (p) this.manda({ t: 's', i: eu.i, p }, ws); return; }
      case 'k': return this.manda({ t: 'k', i: eu.i, por: m.por | 0 }, ws);
      case 'b': { const k = this.carros.get(m.id); if (k && k.dono === eu.i) this.manda({ t: 'b', id: m.id }, ws); return; }
      case 'm': { const h = num(m.h, 24), c = num(m.c, 1); if (h === null || c === null || h < 0 || c < 0) return; this.guardaMundo(h, c); return this.manda({ t: 'm', h, c, i: eu.i }, ws); }
    }
  }

  entra(ws, m) {
    if (m.v !== PROTO) { ws.send(JSON.stringify({ t: 'nao', por: 'versao' })); return ws.close(4001, 'versao'); }
    this.limpaMudos(ws, true); const gente = this.todos.map(w => w.deserializeAttachment());
    if (gente.length >= MAX_JOGADORES) { ws.send(JSON.stringify({ t: 'nao', por: 'cheia' })); return ws.close(4002, 'cheia'); }
    if (!gente.length && this.carros.size) this.zera(); // sobrou de uma sala que caiu sem avisar
    let i = 1; while (gente.some(g => g.i === i)) i++;
    const eu = { i, n: texto(m.n, 16) || 'Visitante', a: Math.max(0, Math.min(14, m.a | 0)), p: null }; ws.serializeAttachment(eu);
    if (!gente.length) this.guardaMundo(num(m.h, 24) ?? 19, Math.max(0, num(m.c, 1) ?? 0));
    const w = this.sql.exec('SELECT hora, chuva, em FROM mundo WHERE k = 1').one();
    ws.send(JSON.stringify({ t: 'ola', i, g: gente.map(g => ({ i: g.i, n: g.n, a: g.a, p: g.p })), c: [...this.carros.values()].map(k => [...k.c, k.dono]), vs: [...this.vivos.values()].map(k => [k.dono, k.v]), h: w.hora, ch: w.chuva, ha: (Date.now() - w.em) / 1000 }));
    this.manda({ t: 'chega', i, n: eu.n, a: eu.a }, ws);
  }

  estado(ws, eu, m) {
    const ms = num(m.ms, 1e12); if (ms === null) return; const p = lePessoa(m.p), sai = []; if (!p) return;
    for (const bruto of (Array.isArray(m.c) ? m.c.slice(0, 6) : [])) {
      const c = leCarro(bruto); if (!c) continue; const [id, , , dirige, toma] = c; let k = this.carros.get(id); const gente = this.presentes;
      const preso = k && k.mot && k.mot !== eu.i && gente.has(k.mot); // tem outra pessoa no volante
      if (preso || (k && k.dono !== eu.i && gente.has(k.dono) && !toma && !dirige)) { if (dirige || toma) ws.send(JSON.stringify({ t: 'n', id, c: [...k.c, k.dono] })); continue; }
      if (!k) { if (this.carros.size >= MAX_CARROS) { const velho = [...this.carros].find(([i, q]) => !q.mot && !i.startsWith('f-')); if (!velho) continue; this.tiraCarro(velho[0]); } this.carros.set(id, k = { mot: 0 }); }
      this.vivos.delete(id); // carro da rua que alguém pegou vira carro de jogador
      const largou = k.mot && !dirige; k.dono = eu.i; k.mot = dirige ? eu.i : 0; c[4] = 0; k.c = c; sai.push(c);
      // grava só carro parado, para a sala voltar igual depois de dormir
      if (!dirige && (largou || Math.hypot(c[11], c[13]) < .1)) this.sql.exec('INSERT OR REPLACE INTO carros VALUES (?, ?)', id, JSON.stringify(c));
    }
    // quem não está mais no volante solta o carro
    for (const [id, k] of this.carros) if (k.mot === eu.i && !(p[8] === id && p[9] === 0)) { k.mot = 0; k.c[3] = 0; }
    eu.p = p; ws.serializeAttachment(eu); const a = Date.now(); this.visto.set(eu.i, a); const s = { t: 'e', i: eu.i, ms, p, c: sai }, d = leDrone(m.d); if (d) s.d = d;
    if (Array.isArray(m.v) && m.v.length) { const v = this.cidade(ws, eu, m.v.slice(0, 400)); if (v.length) s.v = v; }
    if (Array.isArray(m.r) && m.r.length) { const r = m.r.filter(id => this.vivos.get(id)?.dono === eu.i && this.vivos.delete(id)); if (r.length) s.r = r; }
    this.manda(s, ws);
    if (Array.isArray(m.q)) { const q = m.q.slice(0, 20).filter(id => { const k = this.vivos.get(id); if (!k || k.dono === eu.i || k.x?.f || a - k.em < 1200) return false; k.dono = eu.i; k.em = a; return true; }); if (q.length) this.manda({ t: 'dono', i: eu.i, ids: q }); }
    if (a - this.rev > 1000) this.revisa();
  }

  cidade(ws, eu, lista) {
    const sai = [], meu = [];
    for (const bruto of lista) {
      const v = leVivo(bruto); if (!v || this.carros.has(v[0])) { if (v) meu.push(v[0]); continue; } const id = v[0]; let k = this.vivos.get(id), x = temExtra(v) ? v.at(-1) : null;
      if (k && k.dono !== eu.i) { if (x && !x.t) ws.send(JSON.stringify({ t: 'e', i: k.dono, ms: 0, c: [], v: [k.v] })); continue; } // dois criaram o mesmo: vale o primeiro
      if (!k) { if (!x || x.t || this.vivos.size >= MAX_VIVOS) continue; this.vivos.set(id, k = { dono: eu.i, em: 0 }); }
      const fala = x?.t; if (x && !fala) k.x = x; k.v = [...(x ? v.slice(0, -1) : v), k.x]; sai.push(v);
    }
    if (meu.length) ws.send(JSON.stringify({ t: 'some', ids: meu })); return sai;
  }

  // quem deve simular cada um: o dono, enquanto estiver jogando e por perto
  revisa(saiu) {
    const a = this.rev = Date.now(), J = this.todos.map(w => w.deserializeAttachment()).filter(e => e.p && a - (this.visto.get(e.i) || 0) < ATIVO), nomes = this.presentes, da = new Map(), some = [];
    for (const [id, k] of this.vivos) {
      const o = J.find(e => e.i === k.dono); if (o && k.x?.f) continue; const d = e => Math.hypot(e.p[0] - k.v[2], e.p[2] - k.v[4]), D = o ? d(o) : Infinity; if (D < LONGE) continue;
      let b = null, bd = Math.min(VISTA, D * .6); if (!k.x?.f) for (const e of J) if (e !== o && d(e) < bd) { bd = d(e); b = e; }
      if (b) { k.dono = b.i; k.em = a; da.has(b.i) || da.set(b.i, []); da.get(b.i).push(id); } else if (!nomes.has(k.dono) || k.dono === saiu || !o && k.x?.f) { this.vivos.delete(id); some.push(id); }
    }
    for (const [i, ids] of da) this.manda({ t: 'dono', i, ids }); if (some.length) this.manda({ t: 'some', ids: some });
  }

  get presentes() { return new Set(this.todos.map(w => w.deserializeAttachment().i)); }
  guardaMundo(h, c) { this.sql.exec('INSERT OR REPLACE INTO mundo VALUES (1, ?, ?, ?)', h, c, Date.now()); }
  tiraCarro(id) { this.carros.delete(id); this.sql.exec('DELETE FROM carros WHERE id = ?', id); this.manda({ t: 'x', id }); }
  zera() { this.carros.clear(); this.vivos.clear(); this.sql.exec('DELETE FROM carros'); }

  // conexão que morreu sem avisar (tampa do notebook fechada, internet caiu)
  limpaMudos(menos, ja) {
    const a = Date.now(); if (!ja && a - this.vista < 30e3) return; this.vista = a;
    for (const w of this.todos) { if (w === menos) continue; const e = w.deserializeAttachment(), u = Math.max(this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() || 0, e.em || 0); if (!e.em) { e.em = a; w.serializeAttachment(e); } else if (a - u > MUDO) { this.sai(w); try { w.close(4003, 'sem sinal'); } catch { /* já fechada */ } } }
  }

  sai(ws) {
    const eu = ws.deserializeAttachment(); if (!eu?.i) return; ws.serializeAttachment({ i: 0 });
    for (const k of this.carros.values()) { if (k.mot === eu.i) { k.mot = 0; k.c[3] = 0; k.c[11] = k.c[12] = k.c[13] = 0; } if (k.dono === eu.i) k.dono = 0; }
    this.visto.delete(eu.i); this.manda({ t: 'tchau', i: eu.i }); if (!this.todos.length) this.zera(); else this.revisa(eu.i);
  }
  webSocketClose(ws, codigo) { this.sai(ws); try { ws.close(codigo === 1005 || codigo === 1006 ? 1000 : codigo); } catch { /* já fechada */ } }
  webSocketError(ws) { this.sai(ws); }
}
