import { inspect } from '../../servidor/inspect.mjs';
import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync, rmSync } from 'node:fs';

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
  if (!/^blood\/(server|worker)\//.test(mFile)) return import('../../servidor/src/sala.js');
  const { serverWith } = await import('../../tests/server_build.mjs'), dir = await serverWith([[mFile, mFrom, mTo]]); process.on('exit', () => rmSync(dir, { recursive: true, force: true })); return import(pathToFileURL(dir + '/servidor/src/sala.js').href);
}
export const mod = await load();

const heard = (place, more) => { const { enter, say } = newRoom(), a = enter(), b = enter(); say(b, { t: 'e', ms: 1, p: place, c: [] }); b.take(); say(a, { t: 'e', ms: 1, p: place, c: [], ...more }); return b.take().find(m => m.t === 'e'); };
const standing = (x, z) => [x, 0, z, 0, 'idle', 0, 0, 0, 0, 0];
export const relayedPlayer = p => heard(p)?.p, relayedCar = c => heard(standing(c[5], c[7]), { c: [c] })?.c[0], relayedLive = v => heard(standing(v[2], v[4]), { v: [v] })?.v?.[0];

function database() {
  const cars = new Map(), rows = l => ({ toArray: () => l });
  return {
    cars,
    exec(q, ...a) {
      if (q.startsWith('INSERT OR REPLACE INTO carros')) cars.set(a[0], a[1]);
      else if (q.startsWith('DELETE FROM carros WHERE')) cars.delete(a[0]);
      else if (q.startsWith('DELETE FROM carros')) cars.clear();
      else if (q.startsWith('SELECT id, estado FROM carros')) return rows([...cars].map(([id, state]) => ({ id, estado: state })));
      return rows([]);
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
  const room = inspect(new mod.Sala(ctx, {}));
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
