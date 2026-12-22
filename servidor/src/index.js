// Entrada do servidor: /sala/<codigo> vira a conexão da sala, o resto são os arquivos do jogo.
export { Sala } from './sala.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/sala/') return Response.json({ gtasl: 1 }); // o menu pergunta se aqui tem multiplayer
    const m = url.pathname.match(/^\/sala\/([a-z0-9-]{3,24})$/);
    if (!m) return new Response('Sala inválida', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Aqui só entra o jogo', { status: 426 });
    const origem = req.headers.get('Origin');
    if (origem && URL.parse(origem)?.host !== url.host) return new Response('Origem não permitida', { status: 403 });
    return env.SALAS.get(env.SALAS.idFromName(m[1])).fetch(req);
  },
};
