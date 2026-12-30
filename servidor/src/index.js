import { telemetria } from './telemetria.js'; import { indice } from './indice.js'; import { MAX_JOGADORES } from './sala.js';
export { Sala } from './sala.js';
export { Indice } from './indice.js';
export { Telemetria } from './telemetria.js';

// IPv6 users can change the end of their address at will, so count the network
const rede = ip => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
async function salas(req, env) {
  if (req.method !== 'GET') return new Response(null, { status: 405 });
  const l = await indice(env).lista(rede(req.headers.get('CF-Connecting-IP') || ''), MAX_JOGADORES), headers = { 'Cache-Control': 'no-store' };
  return l ? Response.json({ salas: l }, { headers }) : Response.json({ erro: 'muitos' }, { status: 429, headers: { ...headers, 'Retry-After': '60' } });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/telemetria/')) return telemetria(req, env, url);
    if (url.pathname === '/salas') return salas(req, env);
    if (url.pathname === '/sala/') return Response.json({ gtasl: 1 });
    const m = url.pathname.match(/^\/sala\/([a-z0-9-]{3,24})$/);
    if (!m) return new Response('Sala inválida', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Aqui só entra o jogo', { status: 426 });
    const origin = req.headers.get('Origin');
    if (origin && URL.parse(origin)?.host !== url.host) return new Response('Origem não permitida', { status: 403 });
    return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(req);
  },
};
