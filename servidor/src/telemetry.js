// These names stay in Portuguese because something outside this file depends on them: JSON fields, values and error codes (the page and the query),
// SQL tables and columns (stored data), `guarda` and `resumo` (RPC between Worker and object, which can run different versions during a deploy), routes and env names.
import { DurableObject } from 'cloudflare:workers';
import { isValidEnvironment } from './environment.js';

const HOUR = 3600e3, DAYS = 14, MAX_EVENTS = 5000, MAX_PER_MINUTE = 120, MAX_PER_BATCH = 10, MAX_BYTES = 8192, MAX_GROUPS = 50, MAX_SESSIONS_PER_DAY = 2000;
const STATUS = { js: d => d.parou ? 'confirmada' : 'erro', wasm: d => d.parou ? 'confirmada' : 'erro', placa: () => 'confirmada', placa_fundo: () => 'fundo', encerrou: () => 'possivel' };
const FAILURE = { confirmada: 2, possivel: 1 }, ENVIRONMENT = ['navegador', 'sistema', 'gpu'];

const oneOf = (...l) => v => l.includes(v), integer = (a, b) => v => Number.isInteger(v) && v >= a && v <= b, matches = r => v => typeof v === 'string' && r.test(v), nullable = f => v => v === null || f(v);
const MEGABYTES = nullable(integer(0, 65536)), FRAMES = nullable(integer(0, 1000)), I32 = nullable(integer(-(2 ** 31), 2 ** 31 - 1));
const FIELDS = {
  id: matches(/^[0-9a-f]{32}$/), tipo: oneOf(...Object.keys(STATUS)), parou: oneOf(0, 1), versao: matches(/^([0-9a-f]{12})?$/), atraso: integer(0, DAYS * 24),
  etapa: oneOf('baixando', 'montando', 'menu', 'jogando', 'pausa'), fase: nullable(integer(-1, 99)), seg: integer(0, 604800), aparelho: oneOf('android', 'toque', 'computador', null), q: oneOf(0, 1, 2, null),
  erro: nullable(matches(/^(outro|[A-Z][A-Za-z]{0,30}Error|Error)$/)), motivo: oneOf('memoria', 'limites', 'pilha', 'divisao', 'inalcancavel', 'indireta', 'rede', 'webgl', 'outro', null), onde: nullable(matches(/^([a-z0-9_-]{1,32}\.js:\d{1,7}|jogo\.wasm:\d{1,7}(<\d{1,7}){0,3})$/)),
  trap: I32, expr: I32, fps: FRAMES, baixo: FRAMES, wasm: MEGABYTES, heap: MEGABYTES, placa: MEGABYTES, pico: MEGABYTES,
};
const exactly = fields => { const names = Object.keys(fields); return d => !!d && typeof d === 'object' && Object.keys(d).length === names.length && names.every(k => Object.hasOwn(d, k) && fields[k](d[k])); };
const withEnvironment = f => d => { if (!d || typeof d !== 'object' || !isValidEnvironment(d)) return false; const { navegador, sistema, gpu, ...rest } = d; return f(rest); };
const ORIGIN = { id: FIELDS.id, atraso: FIELDS.atraso }, isValidSession = withEnvironment(exactly({ ...ORIGIN, versao: FIELDS.versao }));
const IS_VALID_EVENT = { 1: exactly(FIELDS), 2: withEnvironment(exactly({ ...FIELDS, sessao: nullable(exactly(ORIGIN)) })) };

const median = l => { const v = l.filter(x => x !== null).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : null; };
const GROUP_BY = ['situacao', 'tipo', 'versao', 'etapa', 'fase', 'aparelho', 'erro', 'motivo', 'onde', 'trap', 'expr', ...ENVIRONMENT], MEASURES = ['seg', 'fps', 'baixo', 'wasm', 'heap', 'placa', 'pico'];
function summarize(rows, series, days) {
  const statuses = { confirmada: 0, possivel: 0, erro: 0, fundo: 0 }, groups = new Map();
  for (const { hora: hour, dado: data } of rows) {
    const d = { navegador: 'outro', sistema: 'outro', gpu: 'outro', ...JSON.parse(data) }; d.situacao = STATUS[d.tipo](d); statuses[d.situacao]++;
    const k = JSON.stringify(GROUP_BY.map(c => d[c])), g = groups.get(k); if (g) { g.l.push(d); g.last = Math.max(g.last, hour); } else groups.set(k, { l: [d], last: hour });
  }
  const all = [...groups.values()].sort((a, b) => b.l.length - a.l.length || b.last - a.last);
  return { dias: days, total: rows.length, situacoes: statuses, outros: Math.max(0, all.length - MAX_GROUPS), grupos: all.slice(0, MAX_GROUPS).map(({ l, last }) => ({ vezes: l.length, ultima: new Date(last * HOUR).toISOString(), ...Object.fromEntries(GROUP_BY.map(c => [c, l[0][c]])), mediana: Object.fromEntries(MEASURES.map(c => [c, median(l.map(d => d[c]))])) })), serie: series };
}

export class TelemetryStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.minute = 0; this.received = 0; this.perDay = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS eventos (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, hora INTEGER, dado TEXT); CREATE INDEX IF NOT EXISTS por_hora ON eventos (hora)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS sessoes (id TEXT PRIMARY KEY, dia INTEGER, versao TEXT, navegador TEXT, sistema TEXT, gpu TEXT, falha INTEGER) WITHOUT ROWID; CREATE INDEX IF NOT EXISTS por_dia ON sessoes (dia)');
  }

  async guarda(events, sessions = []) {
    const now = Date.now(), minute = Math.floor(now / 60e3); if (minute !== this.minute) { this.minute = minute; this.received = 0; }
    const received = events.length + sessions.length; if (this.received + received > MAX_PER_MINUTE) return null; this.received += received;
    for (const s of sessions) this.recordSession(s, 0, now);
    let accepted = 0;
    for (const { id, atraso: delay, sessao: session, ...d } of events) {
      if (session) this.recordSession({ ...d, ...session }, FAILURE[STATUS[d.tipo](d)] || 0, now);
      accepted += this.sql.exec('INSERT INTO eventos (id, hora, dado) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING RETURNING n', id, Math.floor(now / HOUR) - delay, JSON.stringify(d)).toArray().length;
    }
    this.prune(); if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(now + 24 * HOUR);
    return accepted;
  }

  recordSession({ id, atraso: delay, versao: version, navegador: browser = 'outro', sistema: system = 'outro', gpu = 'outro' }, failure, now) {
    const [previous] = this.sql.exec('SELECT falha FROM sessoes WHERE id = ?', id).toArray();
    if (previous) { if (failure > previous.falha) this.sql.exec('UPDATE sessoes SET falha = ? WHERE id = ?', failure, id); return; }
    const day = Math.floor((Math.floor(now / HOUR) - delay) / 24);
    if (!this.perDay.has(day)) this.perDay.set(day, this.sql.exec('SELECT COUNT(*) n FROM sessoes WHERE dia = ?', day).toArray()[0].n);
    const n = this.perDay.get(day); if (n >= MAX_SESSIONS_PER_DAY) return;
    this.sql.exec('INSERT INTO sessoes (id, dia, versao, navegador, sistema, gpu, falha) VALUES (?, ?, ?, ?, ?, ?, ?)', id, day, version, browser, system, gpu, failure); this.perDay.set(day, n + 1);
  }

  prune() {
    this.sql.exec('DELETE FROM eventos WHERE hora < ?', Math.floor(Date.now() / HOUR) - DAYS * 24);
    this.sql.exec('DELETE FROM eventos WHERE n <= (SELECT MAX(n) FROM eventos) - ?', MAX_EVENTS);
    this.sql.exec('DELETE FROM sessoes WHERE dia <= ?', Math.floor(Date.now() / HOUR / 24) - DAYS);
  }

  async alarm() { this.prune(); if (this.sql.exec('SELECT 1 FROM eventos UNION ALL SELECT 1 FROM sessoes LIMIT 1').toArray().length) await this.ctx.storage.setAlarm(Date.now() + 24 * HOUR); }

  resumo(days) {
    const hour = Math.floor(Date.now() / HOUR);
    const series = this.sql.exec('SELECT dia, versao, navegador, sistema, gpu, COUNT(*) sessoes, SUM(falha = 2) confirmadas, SUM(falha = 1) possiveis FROM sessoes WHERE dia > ? GROUP BY dia, versao, navegador, sistema, gpu ORDER BY dia, sessoes DESC', Math.floor(hour / 24) - days).toArray();
    return summarize(this.sql.exec('SELECT hora, dado FROM eventos WHERE hora >= ?', hour - days * 24).toArray(), series.map(l => ({ ...l, dia: new Date(l.dia * 24 * HOUR).toISOString().slice(0, 10) })), days);
  }
}

const reply = (status, data, extra) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...extra } });
const digest = async t => crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
const store = env => env.TELEMETRIA.get(env.TELEMETRIA.idFromName('unica'));

async function receive(req, env, url) {
  if (req.method !== 'POST') return reply(405, { erro: 'metodo' });
  if (URL.parse(req.headers.get('Origin') || '')?.host !== url.host) return reply(403, { erro: 'origem' });
  if (!/^application\/json\b/.test(req.headers.get('Content-Type') || '')) return reply(415, { erro: 'formato' });
  const n = req.headers.get('Content-Length'); if (n === null) return reply(411, { erro: 'tamanho' }); if (!(+n <= MAX_BYTES)) return reply(413, { erro: 'tamanho' });
  let m; try { m = await req.json(); } catch { return reply(400, { erro: 'json' }); }
  const sessions = m?.v === 1 ? [] : m?.sessoes, received = m?.eventos?.length + sessions?.length;
  if (![1, 2].includes(m?.v) || !Array.isArray(m.eventos) || !Array.isArray(sessions) || !received || received > MAX_PER_BATCH) return reply(400, { erro: 'lote' });
  const validEvents = m.eventos.filter(IS_VALID_EVENT[m.v]), validSessions = sessions.filter(isValidSession), accepted = validEvents.length || validSessions.length ? await store(env).guarda(validEvents, validSessions) : 0;
  if (accepted === null) return reply(429, { erro: 'muitos' }, { 'Retry-After': '60' });
  return reply(200, { aceitos: accepted, repetidos: validEvents.length - accepted, recusados: received - validEvents.length - validSessions.length });
}

async function query(req, env, url) {
  if (req.method !== 'GET') return reply(405, { erro: 'metodo' });
  if (!crypto.subtle.timingSafeEqual(await digest(req.headers.get('Authorization') || ''), await digest('Bearer ' + env.TELEMETRIA_CHAVE))) return reply(401, { erro: 'chave' });
  const days = Number(url.searchParams.get('dias') ?? 7); if (!integer(1, DAYS)(days)) return reply(400, { erro: 'dias' });
  return reply(200, await store(env).resumo(days));
}

export async function handleTelemetry(req, env, url) {
  const route = env.TELEMETRIA_CHAVE && { '/telemetria/eventos': receive, '/telemetria/resumo': query }[url.pathname];
  return route ? route(req, env, url) : reply(404, { erro: 'desligada' });
}
