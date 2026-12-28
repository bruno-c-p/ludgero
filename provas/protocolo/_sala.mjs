// Sobe a sala de verdade (servidor/src/sala.js) dentro do node, sem wrangler: 'cloudflare:workers' vira um DurableObject vazio,
// o banco guarda só o que a sala lê de volta, e cada conexão é um objeto que anota o que recebeu.
import { register } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
// MUTA="arquivo\x1ftrecho\x1ftroca" (separados pelo caractere 0x1f): lê uma cópia mutada do arquivo, para ver a prova falhar (muta.mjs). O arquivo do produto não muda.
const [mArq, mDe, mPara] = (process.env.MUTA || '').split('\x1f');
export const le = rel => {
  const s = readFileSync(RAIZ + rel, 'utf8');
  if (rel !== mArq) return s;
  if (!s.includes(mDe)) throw new Error(`mutação não achou o trecho em ${rel}`);
  return s.replace(mDe, mPara);
};

const ganchos = `
export async function resolve(s, c, prox) {
  if (s === 'cloudflare:workers') return { url: 'data:text/javascript,export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }', shortCircuit: true };
  return prox(s, c);
}`;
register('data:text/javascript,' + encodeURIComponent(ganchos));
globalThis.WebSocketRequestResponsePair ??= class { constructor(a, b) { this.a = a; this.b = b; } };

async function carrega() {
  if (mArq !== 'servidor/src/sala.js') return import(RAIZ + 'servidor/src/sala.js');
  const { writeFileSync, mkdtempSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const f = mkdtempSync(tmpdir() + '/sala-muta-') + '/sala.js';
  writeFileSync(f, le('servidor/src/sala.js').replace('../../game/js/frota/catalogo.js', RAIZ + 'game/js/frota/catalogo.js'));
  return import(f);
}
export const mod = await carrega();

/** Banco de mentira: guarda a tabela mundo e os carros como a sala grava. */
function banco() {
  const carros = new Map(); let mundo = { hora: 19, chuva: 0, em: Date.now() };
  const vazio = Object.assign([], { one: () => mundo });
  return {
    carros,
    exec(q, ...a) {
      if (q.startsWith('INSERT OR REPLACE INTO carros')) carros.set(a[0], a[1]);
      else if (q.startsWith('DELETE FROM carros WHERE')) carros.delete(a[0]);
      else if (q.startsWith('DELETE FROM carros')) carros.clear();
      else if (q.startsWith('INSERT OR REPLACE INTO mundo')) mundo = { hora: a[0], chuva: a[1], em: a[2] };
      else if (q.startsWith('SELECT id, estado FROM carros')) return [...carros].map(([id, estado]) => ({ id, estado }));
      return vazio;
    },
  };
}

/** Uma conexão: o que a sala manda fica em `msgs`, já lido do JSON; `fechou` guarda o código de fechamento. */
export function conexao() {
  let anexo = null;
  const w = {
    readyState: 1, msgs: [], fechou: null,
    send(s) { w.msgs.push(s === '.' ? '.' : JSON.parse(s)); },
    close(c) { w.fechou = c; w.readyState = 3; },
    serializeAttachment(a) { anexo = structuredClone(a); },
    deserializeAttachment() { return anexo && structuredClone(anexo); },
    tira() { const m = w.msgs; w.msgs = []; return m; },
  };
  return w;
}

/** Uma sala nova e um jeito de pôr gente nela. */
export function novaSala() {
  const ws = [], sql = banco();
  const ctx = {
    storage: { sql },
    getWebSockets: () => ws.filter(w => w.readyState === 1),
    acceptWebSocket: w => ws.push(w),
    setWebSocketAutoResponse() {},
    getWebSocketAutoResponseTimestamp: () => null,
  };
  const sala = new mod.Sala(ctx, {});
  const entra = (extra = {}) => {
    const w = conexao(); ctx.acceptWebSocket(w); w.serializeAttachment({ i: 0 });
    sala.webSocketMessage(w, JSON.stringify({ t: 'oi', v: mod.PROTO, n: 'x', a: 6, h: 19, c: 0, ...extra }));
    return w;
  };
  const diz = (w, m) => sala.webSocketMessage(w, typeof m === 'string' ? m : JSON.stringify(m));
  return { sala, ctx, ws, sql, entra, diz };
}

/** Imprime as linhas e sai com 0 só quando cada veredito é o esperado. */
export function fecha(linhas) {
  let ok = true;
  for (const { id, veredito, esperado, frase } of linhas) {
    const bate = veredito === esperado;
    if (!bate) ok = false;
    console.log(`${veredito} ${id} ${frase}${bate ? '' : ` (esperado ${esperado})`}`);
  }
  process.exit(ok ? 0 : 1);
}
