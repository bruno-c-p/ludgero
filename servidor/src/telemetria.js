import { DurableObject } from 'cloudflare:workers';

const HORA = 3600e3, DIAS = 14, GUARDADOS = 5000, POR_MINUTO = 120, POR_LOTE = 10, BYTES = 8192, GRUPOS = 50, SESSOES_POR_DIA = 2000;
const SITUACAO = { js: d => d.parou ? 'confirmada' : 'erro', wasm: d => d.parou ? 'confirmada' : 'erro', placa: () => 'confirmada', placa_fundo: () => 'fundo', encerrou: () => 'possivel' };
const FALHA = { confirmada: 2, possivel: 1 }, AMBIENTE = ['navegador', 'sistema', 'gpu'];
const ambienteValido = d => AMBIENTE.every(c => d[c] === undefined);

const um = (...l) => v => l.includes(v), inteiro = (a, b) => v => Number.isInteger(v) && v >= a && v <= b, forma = r => v => typeof v === 'string' && r.test(v), ou = f => v => v === null || f(v);
const MEGAS = ou(inteiro(0, 65536)), QUADROS = ou(inteiro(0, 1000)), I32 = ou(inteiro(-(2 ** 31), 2 ** 31 - 1));
const CAMPOS = {
  id: forma(/^[0-9a-f]{32}$/), tipo: um(...Object.keys(SITUACAO)), parou: um(0, 1), versao: forma(/^([0-9a-f]{12})?$/), atraso: inteiro(0, DIAS * 24),
  etapa: um('baixando', 'montando', 'menu', 'jogando', 'pausa'), fase: ou(inteiro(-1, 99)), seg: inteiro(0, 604800), aparelho: um('android', 'toque', 'computador', null), q: um(0, 1, 2, null),
  erro: ou(forma(/^(outro|[A-Z][A-Za-z]{0,30}Error|Error)$/)), motivo: um('memoria', 'limites', 'pilha', 'divisao', 'inalcancavel', 'indireta', 'rede', 'webgl', 'outro', null), onde: ou(forma(/^([a-z0-9_-]{1,32}\.js:\d{1,7}|jogo\.wasm:\d{1,7}(<\d{1,7}){0,3})$/)),
  trap: I32, expr: I32, fps: QUADROS, baixo: QUADROS, wasm: MEGAS, heap: MEGAS, placa: MEGAS, pico: MEGAS,
};
const exato = campos => { const nomes = Object.keys(campos); return d => !!d && typeof d === 'object' && Object.keys(d).length === nomes.length && nomes.every(k => Object.hasOwn(d, k) && campos[k](d[k])); };
const comAmbiente = f => d => { if (!d || typeof d !== 'object' || !ambienteValido(d)) return false; const { navegador, sistema, gpu, ...resto } = d; return f(resto); };
const ORIGEM = { id: CAMPOS.id, atraso: CAMPOS.atraso }, serveSessao = comAmbiente(exato({ ...ORIGEM, versao: CAMPOS.versao }));
const SERVE = { 1: exato(CAMPOS), 2: comAmbiente(exato({ ...CAMPOS, sessao: ou(exato(ORIGEM)) })) };

const meio = l => { const v = l.filter(x => x !== null).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : null; };
const IGUAL = ['situacao', 'tipo', 'versao', 'etapa', 'fase', 'aparelho', 'erro', 'motivo', 'onde', 'trap', 'expr', ...AMBIENTE], MEDIDAS = ['seg', 'fps', 'baixo', 'wasm', 'heap', 'placa', 'pico'];
function resume(linhas, serie, dias) {
  const situacoes = { confirmada: 0, possivel: 0, erro: 0, fundo: 0 }, grupos = new Map();
  for (const { hora, dado } of linhas) {
    const d = { navegador: 'outro', sistema: 'outro', gpu: 'outro', ...JSON.parse(dado) }; d.situacao = SITUACAO[d.tipo](d); situacoes[d.situacao]++;
    const k = JSON.stringify(IGUAL.map(c => d[c])), g = grupos.get(k); if (g) { g.l.push(d); g.ultima = Math.max(g.ultima, hora); } else grupos.set(k, { l: [d], ultima: hora });
  }
  const todos = [...grupos.values()].sort((a, b) => b.l.length - a.l.length || b.ultima - a.ultima);
  return { dias, total: linhas.length, situacoes, outros: Math.max(0, todos.length - GRUPOS), grupos: todos.slice(0, GRUPOS).map(({ l, ultima }) => ({ vezes: l.length, ultima: new Date(ultima * HORA).toISOString(), ...Object.fromEntries(IGUAL.map(c => [c, l[0][c]])), mediana: Object.fromEntries(MEDIDAS.map(c => [c, meio(l.map(d => d[c]))])) })), serie };
}

export class Telemetria extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.minuto = 0; this.vieram = 0; this.porDia = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS eventos (n INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE, hora INTEGER, dado TEXT); CREATE INDEX IF NOT EXISTS por_hora ON eventos (hora)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS sessoes (id TEXT PRIMARY KEY, dia INTEGER, versao TEXT, navegador TEXT, sistema TEXT, gpu TEXT, falha INTEGER) WITHOUT ROWID; CREATE INDEX IF NOT EXISTS por_dia ON sessoes (dia)');
  }

  async guarda(eventos, sessoes = []) {
    const agora = Date.now(), minuto = Math.floor(agora / 60e3); if (minuto !== this.minuto) { this.minuto = minuto; this.vieram = 0; }
    const vieram = eventos.length + sessoes.length; if (this.vieram + vieram > POR_MINUTO) return null; this.vieram += vieram;
    for (const s of sessoes) this.registra(s, 0, agora);
    let aceitos = 0;
    for (const { id, atraso, sessao, ...d } of eventos) {
      if (sessao) this.registra({ ...d, ...sessao }, FALHA[SITUACAO[d.tipo](d)] || 0, agora);
      aceitos += this.sql.exec('INSERT INTO eventos (id, hora, dado) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING RETURNING n', id, Math.floor(agora / HORA) - atraso, JSON.stringify(d)).toArray().length;
    }
    this.limpa(); if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(agora + 24 * HORA);
    return aceitos;
  }

  registra({ id, atraso, versao, navegador = 'outro', sistema = 'outro', gpu = 'outro' }, falha, agora) {
    const [era] = this.sql.exec('SELECT falha FROM sessoes WHERE id = ?', id).toArray();
    if (era) { if (falha > era.falha) this.sql.exec('UPDATE sessoes SET falha = ? WHERE id = ?', falha, id); return; }
    const dia = Math.floor((Math.floor(agora / HORA) - atraso) / 24);
    if (!this.porDia.has(dia)) this.porDia.set(dia, this.sql.exec('SELECT COUNT(*) n FROM sessoes WHERE dia = ?', dia).toArray()[0].n);
    const n = this.porDia.get(dia); if (n >= SESSOES_POR_DIA) return;
    this.sql.exec('INSERT INTO sessoes (id, dia, versao, navegador, sistema, gpu, falha) VALUES (?, ?, ?, ?, ?, ?, ?)', id, dia, versao, navegador, sistema, gpu, falha); this.porDia.set(dia, n + 1);
  }

  limpa() {
    this.sql.exec('DELETE FROM eventos WHERE hora < ?', Math.floor(Date.now() / HORA) - DIAS * 24);
    this.sql.exec('DELETE FROM eventos WHERE n <= (SELECT MAX(n) FROM eventos) - ?', GUARDADOS);
    this.sql.exec('DELETE FROM sessoes WHERE dia <= ?', Math.floor(Date.now() / HORA / 24) - DIAS);
  }

  async alarm() { this.limpa(); if (this.sql.exec('SELECT 1 FROM eventos UNION ALL SELECT 1 FROM sessoes LIMIT 1').toArray().length) await this.ctx.storage.setAlarm(Date.now() + 24 * HORA); }

  resumo(dias) {
    const hora = Math.floor(Date.now() / HORA);
    const serie = this.sql.exec('SELECT dia, versao, navegador, sistema, gpu, COUNT(*) sessoes, SUM(falha = 2) confirmadas, SUM(falha = 1) possiveis FROM sessoes WHERE dia > ? GROUP BY dia, versao, navegador, sistema, gpu ORDER BY dia, sessoes DESC', Math.floor(hora / 24) - dias).toArray();
    return resume(this.sql.exec('SELECT hora, dado FROM eventos WHERE hora >= ?', hora - dias * 24).toArray(), serie.map(l => ({ ...l, dia: new Date(l.dia * 24 * HORA).toISOString().slice(0, 10) })), dias);
  }
}

const diz = (status, dado, mais) => Response.json(dado, { status, headers: { 'Cache-Control': 'no-store', ...mais } });
const soma = async t => crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
const caixa = env => env.TELEMETRIA.get(env.TELEMETRIA.idFromName('unica'));

async function recebe(req, env, url) {
  if (req.method !== 'POST') return diz(405, { erro: 'metodo' });
  if (URL.parse(req.headers.get('Origin') || '')?.host !== url.host) return diz(403, { erro: 'origem' });
  if (!/^application\/json\b/.test(req.headers.get('Content-Type') || '')) return diz(415, { erro: 'formato' });
  const n = req.headers.get('Content-Length'); if (n === null) return diz(411, { erro: 'tamanho' }); if (!(+n <= BYTES)) return diz(413, { erro: 'tamanho' });
  let m; try { m = await req.json(); } catch { return diz(400, { erro: 'json' }); }
  const sessoes = m?.v === 1 ? [] : m?.sessoes, vieram = m?.eventos?.length + sessoes?.length;
  if (![1, 2].includes(m?.v) || !Array.isArray(m.eventos) || !Array.isArray(sessoes) || !vieram || vieram > POR_LOTE) return diz(400, { erro: 'lote' });
  const bons = m.eventos.filter(SERVE[m.v]), abertas = sessoes.filter(serveSessao), aceitos = bons.length || abertas.length ? await caixa(env).guarda(bons, abertas) : 0;
  if (aceitos === null) return diz(429, { erro: 'muitos' }, { 'Retry-After': '60' });
  return diz(200, { aceitos, repetidos: bons.length - aceitos, recusados: vieram - bons.length - abertas.length });
}

async function consulta(req, env, url) {
  if (req.method !== 'GET') return diz(405, { erro: 'metodo' });
  if (!crypto.subtle.timingSafeEqual(await soma(req.headers.get('Authorization') || ''), await soma('Bearer ' + env.TELEMETRIA_CHAVE))) return diz(401, { erro: 'chave' });
  const dias = Number(url.searchParams.get('dias') ?? 7); if (!inteiro(1, DIAS)(dias)) return diz(400, { erro: 'dias' });
  return diz(200, await caixa(env).resumo(dias));
}

export async function telemetria(req, env, url) {
  const rota = env.TELEMETRIA_CHAVE && { '/telemetria/eventos': recebe, '/telemetria/resumo': consulta }[url.pathname];
  return rota ? rota(req, env, url) : diz(404, { erro: 'desligada' });
}
