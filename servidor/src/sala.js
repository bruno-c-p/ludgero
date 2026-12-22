// Uma sala: repassa o que cada jogador faz para os outros e decide de quem é cada carro.
// Usa a API de hibernação: sala parada não gasta nada e ninguém cai. Por isso o que precisa
// sobreviver fica no anexo de cada conexão (jogador) ou no banco (carros, hora e clima).
import { DurableObject } from 'cloudflare:workers';

export const PROTO = 1, MAX_JOGADORES = 12, MAX_CARROS = 40;
const MUDO = 150e3; // sem sinal de vida por este tempo, a conexão morreu
const TIPOS = new Set(['fusca', 'pm', 'moto', 'bici', 'heli', 'barco', 'trator']);
const POSES = new Set(['idle', 'walk', 'run', 'air', 'fall', 'swim', 'glide', 'aim', 'down', 'sit']);

const num = (v, lim = 1e4) => typeof v === 'number' && Number.isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : null;
const nums = (a, i, n) => { const o = []; for (let k = i; k < i + n; k++) { const v = num(a[k]); if (v === null) return null; o.push(v); } return o; };
const texto = (s, n) => typeof s === 'string' ? s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const idCarro = s => typeof s === 'string' && /^[a-z0-9-]{1,24}$/.test(s) ? s : null;

// [x, y, z, giro, pose, velocidade, inclinação, marcas, carro, lugar]
export function lePessoa(p) {
  if (!Array.isArray(p) || p.length !== 10 || !POSES.has(p[4])) return null;
  const a = nums(p, 0, 4), b = nums(p, 5, 3); if (!a || !b) return null;
  const c = p[8] === 0 ? 0 : idCarro(p[8]); if (c === null) return null;
  return [...a, p[4], ...b, c, c ? Math.min(3, Math.max(0, p[9] | 0)) : 0];
}
// [id, tipo, cor, dirigindo, tomando, x, y, z, giro, arfagem, rolagem, vx, vy, vz, direção, rotação, dano, marcas]
export function leCarro(c) {
  if (!Array.isArray(c) || c.length !== 18 || !idCarro(c[0]) || !TIPOS.has(c[1])) return null;
  const n = nums(c, 5, 13); if (!n) return null;
  return [c[0], c[1], c[2] === null ? null : (c[2] >>> 0) & 0xffffff, c[3] ? 1 : 0, c[4] ? 1 : 0, ...n];
}

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.vista = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS carros (id TEXT PRIMARY KEY, estado TEXT); CREATE TABLE IF NOT EXISTS mundo (k INTEGER PRIMARY KEY, hora REAL, chuva REAL, em INTEGER)');
    this.carros = new Map(); // id -> { c: estado, dono, mot }
    for (const r of this.sql.exec('SELECT id, estado FROM carros')) this.carros.set(r.id, { c: JSON.parse(r.estado), dono: 0, mot: 0 });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.', '.'));
  }

  get todos() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.i); }
  manda(m, menos) { const s = JSON.stringify(m); for (const w of this.todos) if (w !== menos) try { w.send(s); } catch { /* já caiu; webSocketClose cuida */ } }

  async fetch() {
    const { 0: cliente, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ i: 0 }); return new Response(null, { status: 101, webSocket: cliente });
  }

  webSocketMessage(ws, bruto) {
    if (typeof bruto !== 'string' || bruto.length > 6000) return ws.close(1009, 'mensagem grande demais');
    let m; try { m = JSON.parse(bruto); } catch { return; } if (!m || typeof m !== 'object') return;
    const eu = ws.deserializeAttachment(); if (!eu.i) return m.t === 'oi' ? this.entra(ws, m) : undefined;
    this.limpaMudos(ws);
    switch (m.t) {
      case 'e': return this.estado(ws, eu, m);
      case 'x': { const k = this.carros.get(m.id); if (k && k.dono === eu.i && !k.mot) this.tiraCarro(m.id); return; }
      case 'f': { const s = texto(m.s, 120), a = Date.now(); if (!s || a - (eu.fala || 0) < 400) return; eu.fala = a; ws.serializeAttachment(eu); return this.manda({ t: 'f', i: eu.i, s }, ws); }
      case 'h': { const alvo = this.todos.find(w => w.deserializeAttachment().i === m.a), v = nums([m.d, m.x, m.z], 0, 3); if (alvo && alvo !== ws && v) alvo.send(JSON.stringify({ t: 'h', i: eu.i, d: Math.max(0, Math.min(60, v[0])), x: Math.max(-6, Math.min(6, v[1])), z: Math.max(-6, Math.min(6, v[2])) })); return; }
      case 'd': { const k = this.carros.get(m.id), d = num(m.d, .2), w = k && this.todos.find(w => w.deserializeAttachment().i === k.dono); if (w && w !== ws && d > 0) w.send(JSON.stringify({ t: 'd', id: m.id, d })); return; }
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
    const eu = { i, n: texto(m.n, 16) || 'Visitante', a: Math.max(0, Math.min(14, m.a | 0)), p: null, fala: 0 }; ws.serializeAttachment(eu);
    if (!gente.length) this.guardaMundo(num(m.h, 24) ?? 19, Math.max(0, num(m.c, 1) ?? 0));
    const w = this.sql.exec('SELECT hora, chuva, em FROM mundo WHERE k = 1').one();
    ws.send(JSON.stringify({ t: 'ola', i, g: gente.map(g => ({ i: g.i, n: g.n, a: g.a, p: g.p })), c: [...this.carros.values()].map(k => [...k.c, k.dono]), h: w.hora, ch: w.chuva, ha: (Date.now() - w.em) / 1000 }));
    this.manda({ t: 'chega', i, n: eu.n, a: eu.a }, ws);
  }

  estado(ws, eu, m) {
    const ms = num(m.ms, 1e12); if (ms === null) return; const p = lePessoa(m.p), sai = []; if (!p) return;
    for (const bruto of (Array.isArray(m.c) ? m.c.slice(0, 6) : [])) {
      const c = leCarro(bruto); if (!c) continue; const [id, , , dirige, toma] = c; let k = this.carros.get(id); const gente = this.presentes;
      const preso = k && k.mot && k.mot !== eu.i && gente.has(k.mot); // tem outra pessoa no volante
      if (preso || (k && k.dono !== eu.i && gente.has(k.dono) && !toma && !dirige)) { if (dirige || toma) ws.send(JSON.stringify({ t: 'n', id, c: [...k.c, k.dono] })); continue; }
      if (!k) { if (this.carros.size >= MAX_CARROS) { const velho = [...this.carros].find(([i, q]) => !q.mot && !i.startsWith('f-')); if (!velho) continue; this.tiraCarro(velho[0]); } this.carros.set(id, k = { mot: 0 }); }
      const largou = k.mot && !dirige; k.dono = eu.i; k.mot = dirige ? eu.i : 0; c[4] = 0; k.c = c; sai.push(c);
      // grava só carro parado, para a sala voltar igual depois de dormir
      if (!dirige && (largou || Math.hypot(c[11], c[13]) < .1)) this.sql.exec('INSERT OR REPLACE INTO carros VALUES (?, ?)', id, JSON.stringify(c));
    }
    // quem não está mais no volante solta o carro
    for (const [id, k] of this.carros) if (k.mot === eu.i && !(p[8] === id && p[9] === 0)) { k.mot = 0; k.c[3] = 0; }
    eu.p = p; ws.serializeAttachment(eu); this.manda({ t: 'e', i: eu.i, ms, p, c: sai }, ws);
  }

  get presentes() { return new Set(this.todos.map(w => w.deserializeAttachment().i)); }
  guardaMundo(h, c) { this.sql.exec('INSERT OR REPLACE INTO mundo VALUES (1, ?, ?, ?)', h, c, Date.now()); }
  tiraCarro(id) { this.carros.delete(id); this.sql.exec('DELETE FROM carros WHERE id = ?', id); this.manda({ t: 'x', id }); }
  zera() { this.carros.clear(); this.sql.exec('DELETE FROM carros'); }

  // conexão que morreu sem avisar (tampa do notebook fechada, internet caiu)
  limpaMudos(menos, ja) {
    const a = Date.now(); if (!ja && a - this.vista < 30e3) return; this.vista = a;
    for (const w of this.todos) { if (w === menos) continue; const e = w.deserializeAttachment(), u = Math.max(this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() || 0, e.em || 0); if (!e.em) { e.em = a; w.serializeAttachment(e); } else if (a - u > MUDO) { this.sai(w); try { w.close(4003, 'sem sinal'); } catch { /* já fechada */ } } }
  }

  sai(ws) {
    const eu = ws.deserializeAttachment(); if (!eu?.i) return; ws.serializeAttachment({ i: 0 });
    for (const k of this.carros.values()) { if (k.mot === eu.i) { k.mot = 0; k.c[3] = 0; k.c[11] = k.c[12] = k.c[13] = 0; } if (k.dono === eu.i) k.dono = 0; }
    this.manda({ t: 'tchau', i: eu.i }); if (!this.todos.length) this.zera();
  }
  webSocketClose(ws, codigo) { this.sai(ws); try { ws.close(codigo === 1005 || codigo === 1006 ? 1000 : codigo); } catch { /* já fechada */ } }
  webSocketError(ws) { this.sai(ws); }
}
