import { indice } from './indice.js'; import { shared } from './shared.js';

const digest = t => crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
const hasKey = async (req, env) => crypto.subtle.timingSafeEqual(await digest(req.headers.get('Authorization') || ''), await digest('Bearer ' + env.TELEMETRIA_CHAVE));
const store = env => env.TELEMETRIA.get(env.TELEMETRIA.idFromName('unica'));

export async function answer(req, env, url) {
  const header = name => req.headers.get(name), origin = header('Origin');
  const question = { method: req.method, path: url.pathname, host: url.host, origin, site: URL.parse(origin || '')?.host ?? null, ip: header('CF-Connecting-IP') || '', upgrade: header('Upgrade'), type: header('Content-Type'), length: header('Content-Length'), agent: header('User-Agent') || '', keyed: !!env.TELEMETRIA_CHAVE, days: Number(url.searchParams.get('dias') ?? 7) };
  const ask = more => shared.ask('server_answer', { ...question, ...more }); let plan = ask({}), then = plan.then, result;
  if (plan.need === 'key') plan = ask({ authorized: await hasKey(req, env) }); else if (plan.need === 'body') plan = ask({ body: await req.text() });
  if (plan.room) return env.SALAS.get(env.SALAS.idFromName(plan.room)).fetch(req);
  if (plan.list) { then = { call: 'list' }; result = await indice(env).lista(...plan.list); } else if (plan.call) { ({ then } = plan); result = await store(env)[plan.call](...plan.args); }
  if (then) plan = shared.ask('server_answer_after', { ...then, result }); return new Response(plan.body ?? null, { status: plan.status, headers: plan.headers });
}
