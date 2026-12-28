import { telemetria } from './telemetria.js';
export { Sala } from './sala.js';
export { Telemetria } from './telemetria.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/telemetria/')) return telemetria(req, env, url);
    if (url.pathname === '/sala/') return Response.json({ gtasl: 1 });
    const m = url.pathname.match(/^\/sala\/([a-z0-9-]{3,24})$/);
    if (!m) return new Response('Sala inválida', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Aqui só entra o jogo', { status: 426 });
    const origem = req.headers.get('Origin');
    if (origem && URL.parse(origem)?.host !== url.host) return new Response('Origem não permitida', { status: 403 });
    return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(req);
  },
};
