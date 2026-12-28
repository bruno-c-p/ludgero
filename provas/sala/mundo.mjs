// Percorre a classe Sala de verdade (servidor/src/sala.js) sobre uma plataforma de mentira: cada estado é guardado, refeito e levado por toda ação possível.
// Nada da regra da sala é copiado aqui. Só o que a Cloudflare oferece (conexões, banco, relógio) e o que cada jogador entendeu do que recebeu.
import { registerHooks } from 'node:module'; import fs from 'node:fs';

const FONTE = new URL('../../servidor/src/sala.js', import.meta.url);
export const fonte = fs.readFileSync(FONTE, 'utf8');
/** Constante escrita em sala.js. */
export const constante = n => { const m = fonte.match(new RegExp(`\\b${n} = ([0-9.e]+)`)); if (!m) throw new Error(`sala.js não tem mais ${n}`); return +m[1]; };

let troca = null;
registerHooks({
  resolve: (s, c, n) => s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : n(s, c),
  load: (u, c, n) => u.startsWith(FONTE.href) ? { format: 'module', source: troca ?? fonte, shortCircuit: true } : n(u, c),
});
/** Carrega a sala; `defeito` = [texto, novo] estraga uma cópia na memória, para ver a prova falhar. */
export async function carrega(defeito) {
  troca = null; if (defeito) { if (fonte.split(defeito[0]).length !== 2) throw new Error('o defeito não casa uma vez só: ' + defeito[0]); troca = fonte.replace(defeito[0], () => defeito[1]); }
  return import(`${FONTE.href}?v=${defeito ? encodeURIComponent(defeito[1]) + defeito[0].length : 'limpa'}`);
}

let agora = 0; Date.now = () => agora;
globalThis.WebSocketRequestResponsePair = class { };

class Soquete {
  constructor(m, n) { this.m = m; this.n = n; }
  get d() { return this.m.soq[this.n]; }
  get readyState() { return this.d.rs; }
  deserializeAttachment() { return JSON.parse(this.d.a); }
  serializeAttachment(a) { this.d.a = JSON.stringify(a); }
  send(s) { if (this.d.rs !== 1) throw new Error('mandou para conexão fechada'); this.m.recebe(this.n, s); }
  close() { if (this.d.rs === 1) this.d.rs = 2; }
}

/** Um estado inteiro: conexões, banco, a sala e o que cada jogador acha. Tudo em dados, para copiar e comparar. */
export class Mundo {
  constructor(Sala, n, semRua = false) {
    this.Sala = Sala; this.semRua = semRua; this.soq = Array.from({ length: n }, () => ({ rs: 1, a: '{"i":0}' })); this.cli = this.soq.map(() => null); this.sql = new Map(); this.hora = null; this.t = 1e6; this.erro = ''; this.saida = [];
    this.liga(); this.sala = new Sala(this.ctx, {});
  }
  liga() {
    const S = this.S = this.soq.map((_, n) => new Soquete(this, n));
    this.ctx = { getWebSockets: () => S, setWebSocketAutoResponse() { }, getWebSocketAutoResponseTimestamp: () => new Date(agora), storage: { sql: { exec: (q, ...v) => this.exec(q, v) } } };
  }
  exec(q, v) {
    if (q.startsWith('CREATE')) return []; if (q === 'SELECT id, estado FROM carros') return [...this.sql].map(([id, estado]) => ({ id, estado }));
    if (q === 'INSERT OR REPLACE INTO carros VALUES (?, ?)') return this.sql.set(...v), []; if (q === 'DELETE FROM carros WHERE id = ?') return this.sql.delete(v[0]), []; if (q === 'DELETE FROM carros') return this.sql.clear(), [];
    if (q === 'INSERT OR REPLACE INTO mundo VALUES (1, ?, ?, ?)') return this.hora = v, []; if (q.startsWith('SELECT hora')) return { one: () => { if (!this.hora) throw new Error('mundo sem linha'); return { hora: this.hora[0], chuva: this.hora[1], em: this.hora[2] }; } };
    throw new Error('a sala usa um comando novo do banco: ' + q);
  }
  copia() {
    const m = Object.create(Mundo.prototype), s = this.sala, z = Object.create(this.Sala.prototype); m.Sala = this.Sala; m.semRua = this.semRua; m.soq = this.soq.map(q => ({ ...q })); m.cli = this.cli.map(c => c && { i: c.i, viv: new Map(c.viv), car: new Map(c.car) }); m.sql = new Map(this.sql); m.hora = this.hora; m.t = this.t; m.erro = ''; m.saida = []; m.liga();
    z.ctx = m.ctx; z.sql = m.ctx.storage.sql; z.rev = s.rev; z.vista = s.vista; z.visto = new Map(s.visto); z.olho = new Map(s.olho);
    z.carros = new Map([...s.carros].map(([i, k]) => [i, { ...k, c: k.c.slice() }])); z.vivos = new Map([...s.vivos].map(([i, k]) => [i, { ...k, sabe: new Set(k.sabe) }])); m.sala = z; return m;
  }
  /** Só o que a sala consegue distinguir. As idades param em 3 s, a maior que ela compara no dia a dia. */
  chave() {
    const s = this.sala, id = t => Math.min(3000, this.t - t), o = m => [...m].sort((a, b) => a[0] < b[0] ? -1 : 1);
    // sem ninguém na rua, lugar e idade não entram em conta nenhuma: só os carros e as conexões decidem o que vem depois
    if (this.semRua) { if (s.vivos.size) throw new Error('esta prova não podia ter rua'); return JSON.stringify([this.soq.map(q => [q.rs, JSON.parse(q.a).i]), o(this.sql), o(s.carros), this.cli.map(c => c && [c.i, o(c.car)])]); }
    return JSON.stringify([this.soq.map(q => { const a = JSON.parse(q.a); delete a.em; return [q.rs, a]; }), o(this.sql), o(s.carros), o(s.vivos).map(([i, k]) => [i, k.dono, k.v, id(k.em), [...k.sabe].sort()]), o(s.visto).map(([i, t]) => [i, id(t)]), o(s.olho).map(([i, q]) => [i, id(q.a), q.x, q.z]), id(s.rev), this.cli.map(c => c && [c.i, o(c.viv), o(c.car)])]);
  }
  /** O que o jogador `n` entende do recado, como `ouve` em blood/jogo/rede.blood. */
  recebe(n, s) {
    const m = JSON.parse(s); this.saida.push([n, s]);
    if (m.t === 'ola') { this.cli[n] = { i: m.i, viv: new Map(m.vs.map(([d, v]) => [v[0], d])), car: new Map(m.c.map(c => [c[0], c[21]])) }; return; }
    const c = this.cli[n]; if (!c) return;
    if (m.t === 'e') { for (const k of m.c) { c.car.set(k[0], m.i); c.viv.delete(k[0]); } for (const v of m.v || []) if (c.viv.has(v[0]) || typeof v.at(-1) === 'object') c.viv.set(v[0], m.i); else this.erro = 'recebeu só o resumo de quem não conhece'; for (const id of m.r || []) c.viv.delete(id); }
    else if (m.t === 'vs') for (const [d, v] of m.vs) c.viv.set(v[0], d); else if (m.t === 'dono') { for (const id of m.ids) if (c.viv.has(id)) c.viv.set(id, m.i); else this.erro = 'ganhou dono de quem não conhece'; }
    else if (m.t === 'some') { for (const id of m.ids) if (c.viv.get(id) !== c.i) c.viv.delete(id); } else if (m.t === 'n') c.car.set(m.c[0], m.c[21]); else if (m.t === 'teu') c.car.set(m.id, c.i); else if (m.t === 'x') c.car.delete(m.id);
    else if (m.t === 'tchau') { if (m.i === c.i) this.erro = 'a sala tirou um jogador que continua nela'; for (const [id, d] of c.car) if (d === m.i) c.car.set(id, 0); }
  }
  manda(n, m) {
    // quem manda já conta como seu o que diz que é seu; se a sala discordar, a resposta dela corrige
    const c = this.cli[n]; if (c && m.t === 'e') { for (const k of m.c) if (k[3] || k[4]) { c.car.set(k[0], c.i); c.viv.delete(k[0]); } for (const v of m.v || []) c.viv.set(v[0], c.i); for (const id of m.r || []) c.viv.delete(id); }
    this.quem = n; agora = this.t; this.sala.vista = agora; this.sala.webSocketMessage(this.S[n], typeof m === 'string' ? m : JSON.stringify(m));
  }
  fecha(n) { this.quem = n; agora = this.t; this.soq[n].rs = 3; this.sala.webSocketClose(this.S[n], 1006); this.soq[n] = { rs: 1, a: '{"i":0}' }; this.cli[n] = null; }
  /** Todos calados por mais de 10 s: a Cloudflare joga fora o objeto e deixa as conexões, o anexo delas e o banco. */
  dorme() { this.quem = -1; this.t += 20e3; agora = this.t; this.saida = []; this.sala = new this.Sala(this.ctx, {}); }
  i(n) { return n < 0 ? 0 : JSON.parse(this.soq[n].a).i; }
}

/** Busca em largura até não sobrar estado novo. `acoes(m)` devolve [nome, faz]; `confere(m)` devolve as frases quebradas. O primeiro caminho até cada quebra é o mais curto. */
export function percorre(inicio, acoes, confere, { segundos = 50, para = false } = {}) {
  const vistos = new Map([[inicio.chave(), null]]), quebras = new Map(), fim = process.cpuUsage().user + segundos * 1e6; let fila = [inicio], passos = 0;
  const caminho = k => { const r = []; while (vistos.get(k)) { const [a, n] = vistos.get(k); r.unshift(n); k = a; } return r; };
  while (fila.length) {
    const prox = []; for (const m of fila) {
      const de = m.chave(); for (const [nome, faz] of acoes(m)) {
        const q = m.copia(); let e = ''; try { faz(q); } catch (x) { e = 'a sala parou no meio: ' + x.message; } passos++;
        const k = q.chave(), novo = !vistos.has(k); if (novo) vistos.set(k, [de, nome]);
        for (const f of [...(e ? [e] : []), ...(q.erro ? [q.erro] : []), ...confere(q, m)]) if (!quebras.has(f)) { quebras.set(f, [...caminho(de), nome]); if (para) return { estados: vistos.size, passos, quebras, completo: false }; }
        if (novo && !e) prox.push(q);
      }
      if (process.cpuUsage().user > fim) return { estados: vistos.size, passos, quebras, completo: false };
    } fila = prox;
  } return { estados: vistos.size, passos, quebras, completo: true };
}

/** O que tem de valer em todo estado. */
export function confere(m, antes) {
  const r = [], s = m.sala, L = m.soq.map((q, n) => ({ n, a: JSON.parse(q.a) })).filter(q => q.a.i && m.soq[q.n].rs === 1), ids = L.map(q => q.a.i), aqui = new Set(ids), ruim = f => r.push(f);
  if (aqui.size !== ids.length) ruim('dois jogadores com o mesmo número'); if (ids.some(i => i < 1 || i > 6) || ids.length > 6) ruim('jogador fora de 1 a 6');
  const guia = new Set(); for (const [id, k] of s.carros) {
    if (s.vivos.has(id)) ruim('o mesmo carro na rua e com um jogador'); if (k.mot && k.mot !== k.dono) ruim('motorista que não é o dono'); if (k.mot && !aqui.has(k.mot)) ruim('motorista que já saiu'); if (!!k.mot !== !!k.c[3]) ruim('o estado do carro discorda de ter motorista');
    if (k.mot && guia.has(k.mot)) ruim('um jogador em dois volantes'); guia.add(k.mot);
  }
  if (antes) for (const [id, k] of antes.sala.carros) if (k.mot && k.mot !== antes.i(m.quem) && s.carros.get(id)?.mot !== k.mot) ruim('tiraram o volante de quem dirige');
  for (const id of m.sql.keys()) if (!s.carros.has(id)) ruim('carro no banco que a sala não tem');
  for (const k of s.vivos.values()) { if (!aqui.has(k.dono)) ruim('coisa da rua com dono que já saiu'); else if (!k.sabe.has(k.dono)) ruim('dono que não conhece o que simula'); for (const i of k.sabe) if (!aqui.has(i)) ruim('a sala acha que quem saiu conhece'); }
  if (!L.length && (s.carros.size || s.vivos.size)) ruim('sala vazia com sobra');
  for (const { n, a } of L) {
    const c = m.cli[n]; if (!c) continue; for (const [id, k] of s.vivos) { if (k.sabe.has(a.i) !== c.viv.has(id)) ruim('a sala e o jogador discordam do que ele conhece'); else if (c.viv.has(id) && c.viv.get(id) !== k.dono) ruim('o jogador erra quem simula a rua'); }
    for (const id of c.viv.keys()) if (!s.vivos.has(id)) ruim('o jogador vê na rua o que a sala não tem mais'); for (const [id, k] of s.carros) if (c.car.get(id) !== k.dono) ruim('o jogador erra de quem é o carro'); for (const id of c.car.keys()) if (!s.carros.has(id)) ruim('o jogador vê carro que a sala não tem mais');
  }
  return r;
}

// `some` não tira o que o próprio jogador simula: é assim em tira_vivo, em rede.blood.
export const pessoa = (x, carro = 0, lugar = 0) => [x, 0, 0, 0, carro ? 'sit' : 'walk', 0, 0, 0, carro, lugar];
export const carro = (id, dirige, toma, x = 5) => [id, 'fusca', 1, dirige, toma, x, ...Array(15).fill(0)];
/** Uma linha por invariante, e saída 1 se algum veredito mudou. */
export function relata(L) { let ok = true; for (const [id, veio, espera, frase] of L) { const b = veio === espera; ok &&= b; console.log(`${veio} ${id} ${frase}${b ? '' : `  << MUDOU: era ${espera}`}`); } process.exitCode = ok ? 0 : 1; }
