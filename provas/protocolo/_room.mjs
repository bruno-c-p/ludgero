import { register } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const [mFile, mFrom, mTo] = (process.env.MUTATION || '').split('\x1f');
export const read = rel => {
  const s = readFileSync(ROOT + rel, 'utf8');
  if (rel !== mFile) return s;
  if (!s.includes(mFrom)) throw new Error(`mutation did not find the snippet in ${rel}`);
  return s.replace(mFrom, mTo);
};

const hooks = `
export async function resolve(s, c, prox) {
  if (s === 'cloudflare:workers') return { url: 'data:text/javascript,export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }', shortCircuit: true };
  return prox(s, c);
}`;
register('data:text/javascript,' + encodeURIComponent(hooks));
globalThis.WebSocketRequestResponsePair ??= class { constructor(a, b) { this.a = a; this.b = b; } };

async function load() {
  if (mFile !== 'servidor/src/sala.js') return import(ROOT + 'servidor/src/sala.js');
  const { writeFileSync, mkdtempSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const f = mkdtempSync(tmpdir() + '/room-mutant-') + '/sala.js';
  writeFileSync(f, read('servidor/src/sala.js').replace(/(\bfrom ')(\.{1,2}\/[^']+)/g, (_, from, path) => from + new URL(path, new URL('../../servidor/src/', import.meta.url))));
  return import(f);
}
export const mod = await load();

function database() {
  const cars = new Map(); let world = { hora: 19, chuva: 0, em: Date.now() };
  const empty = Object.assign([], { one: () => world });
  return {
    cars,
    exec(q, ...a) {
      if (q.startsWith('INSERT OR REPLACE INTO carros')) cars.set(a[0], a[1]);
      else if (q.startsWith('DELETE FROM carros WHERE')) cars.delete(a[0]);
      else if (q.startsWith('DELETE FROM carros')) cars.clear();
      else if (q.startsWith('INSERT OR REPLACE INTO mundo')) world = { hora: a[0], chuva: a[1], em: a[2] };
      else if (q.startsWith('SELECT id, estado FROM carros')) return [...cars].map(([id, state]) => ({ id, estado: state }));
      return empty;
    },
  };
}

export function connection() {
  let attachment = null;
  const w = {
    readyState: 1, msgs: [], closed: null,
    send(s) { w.msgs.push(s === '.' ? '.' : JSON.parse(s)); },
    close(c) { w.closed = c; w.readyState = 3; },
    serializeAttachment(a) { attachment = structuredClone(a); },
    deserializeAttachment() { return attachment && structuredClone(attachment); },
    take() { const m = w.msgs; w.msgs = []; return m; },
  };
  return w;
}

export function newRoom() {
  const ws = [], sql = database();
  const ctx = {
    storage: { sql },
    getWebSockets: () => ws.filter(w => w.readyState === 1),
    acceptWebSocket: w => ws.push(w),
    setWebSocketAutoResponse() {},
    getWebSocketAutoResponseTimestamp: () => null,
  };
  const room = new mod.Sala(ctx, {});
  const enter = (extra = {}) => {
    const w = connection(); ctx.acceptWebSocket(w); w.serializeAttachment({ i: 0 });
    room.webSocketMessage(w, JSON.stringify({ t: 'oi', v: mod.PROTO, n: 'x', a: 6, h: 19, c: 0, ...extra }));
    return w;
  };
  const say = (w, m) => room.webSocketMessage(w, typeof m === 'string' ? m : JSON.stringify(m));
  return { room, ctx, ws, sql, enter, say };
}

export function finish(lines) {
  let ok = true;
  for (const { id, verdict, expected, claim } of lines) {
    const matches = verdict === expected;
    if (!matches) ok = false;
    console.log(`${verdict} ${id} ${claim}${matches ? '' : ` (expected ${expected})`}`);
  }
  process.exit(ok ? 0 : 1);
}
