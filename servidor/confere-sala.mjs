// Confere no ar que dois jogadores se encontram numa sala e que a versão errada é recusada. Uso: node confere-sala.mjs https://endereco pasta/servidor/src/sala.js
import fs from 'node:fs'; import path from 'node:path';
// commit de antes de game/js/proto.js traz o número dentro do próprio sala.js
const [, , endereco, fonte] = process.argv, novo = path.resolve(path.dirname(fonte), '../../game/js/proto.js'), V = +/PROTO = (\d+)/.exec(fs.readFileSync(fs.existsSync(novo) ? novo : fonte, 'utf8'))[1], SALA = 'conferir-' + (1000 + Math.random() * 9000 | 0);
setTimeout(() => { console.error('A sala não respondeu a tempo'); process.exit(1); }, 30e3).unref();
const entra = (n, v = V) => new Promise((ok, no) => {
  const ws = new WebSocket(endereco.replace(/^http/, 'ws') + '/sala/' + SALA), veio = [], quer = [];
  ws.onopen = () => ws.send(JSON.stringify({ t: 'oi', v, n, a: 3, h: 19, c: 0 })); ws.onerror = () => no(Error('sem conexão com a sala'));
  ws.onmessage = e => { if (e.data === '.') return; const m = JSON.parse(e.data); veio.push(m); for (const q of quer) q(); if (m.t === 'ola' || m.t === 'nao') ok(j); };
  const j = { ws, primeira: () => veio.find(m => m.t === 'ola' || m.t === 'nao'), espera: f => new Promise(r => { const q = () => { const m = veio.find(f); if (m) r(m); }; quer.push(q); q(); }) };
});
const certo = (c, t) => { if (!c) throw Error(t); console.log('ok:', t); };
const a = await entra('Ana'), b = await entra('Beto');
certo(b.primeira().g?.[0]?.n === 'Ana', 'quem entra vê quem já estava');
await a.espera(m => m.t === 'chega' && m.n === 'Beto'); certo(true, 'quem estava vê o outro chegar');
a.ws.send(JSON.stringify({ t: 'e', ms: 1, p: [7, 1, 2, 0, 'walk', 3, 0, 0, 0, 0], c: [] }));
const m = await b.espera(m => m.t === 'e' && m.p); certo(m.p[0] === 7, 'a posição de um chega no outro');
const velho = await entra('Velho', V - 1); certo(velho.primeira().por === 'versao', 'a versão anterior é recusada');
for (const j of [a, b, velho]) j.ws.close(); console.log(`Sala certa em ${endereco}, versão ${V}`); process.exit(0);
