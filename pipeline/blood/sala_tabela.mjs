// Prende o modelo de blood/prova à sala de verdade. Anda por todo estado a que dois jogadores e um carro chegam na classe Sala de servidor/src/sala.js, com
// toda mensagem possível em cada um, e grava em blood/prova/sala_tabela.blood o que ela fez. A prova de lá exige que o modelo faça igual, linha por linha.
// Uso: node pipeline/blood/sala_tabela.mjs, ou com --confere, que não grava e sai com erro se a tabela não for desta sala.
import fs from 'fs'; import { registerHooks } from 'module';
registerHooks({
  resolve: (u, c, n) => u === 'cloudflare:workers' ? { url: 'faz:cloudflare', shortCircuit: true } : n(u, c),
  load: (u, c, n) => u === 'faz:cloudflare' ? { format: 'module', source: 'export class DurableObject { constructor(ctx) { this.ctx = ctx; } }', shortCircuit: true } : n(u, c),
});
globalThis.WebSocketRequestResponsePair = class { };
const { Sala } = await import('../../servidor/src/sala.js'), { PROTO } = await import('../../game/js/proto.js');
const SAIDA = new URL('../../blood/prova/sala_tabela.blood', import.meta.url), CARRO = 'a-1', ENTRANDO = 17, B = [0, 1], T = { nada: 0, estado: 1, tchau: 2, nega: 3, ola: 4, teu: 5 };

/** A sala, com o que a Cloudflare dá por baixo: as conexões e o banco. */
function abre() {
  const ws = [], sql = { exec: q => Object.assign([], { one: () => ({ hora: 0, chuva: 0, em: Date.now() }) }) };
  const s = new Sala({ storage: { sql }, setWebSocketAutoResponse() { }, getWebSockets: () => ws.filter(w => w.readyState === 1), getWebSocketAutoResponseTimestamp: () => new Date() }, {});
  const liga = () => { let a = JSON.stringify({ i: 0 }); const w = { readyState: 1, veio: [], send: t => w.veio.push(JSON.parse(t)), close() { w.readyState = 3; }, serializeAttachment: v => { a = JSON.stringify(v); }, deserializeAttachment: () => JSON.parse(a) }; ws.push(w); return w; };
  const j = [null, null], entra = p => { j[p] = liga(); s.webSocketMessage(j[p], JSON.stringify({ t: 'oi', v: PROTO, n: 'j' })); if (j[p].deserializeAttachment().i !== p + 1) throw Error('a sala deu outro número a quem entrou'); };
  entra(0); entra(1); return { s, j, entra };
}
const carro = e => { const c = [CARRO, 'fusca', 0, e.dirige, e.toma, ...Array(16).fill(0)]; c[ENTRANDO] = e.ent; return c; };
function faz(q, a) {
  for (const w of q.j) if (w) w.veio.length = 0;
  if (a.faz === 0) q.s.webSocketMessage(q.j[a.p], JSON.stringify({ t: 'e', ms: 1, p: [0, 0, 0, 0, a.pessoa ? 'sit' : 'idle', 0, 0, 0, a.pessoa ? CARRO : 0, 0], c: a.tem ? [carro(a)] : [] }));
  else if (a.faz === 1) { const w = q.j[a.p]; q.j[a.p] = null; w.readyState = 3; q.s.webSocketClose(w, 1000); } else q.entra(a.p);
}
const noVolante = p => +!!(p && p[8] === CARRO && p[9] === 0);
function estado(q) {
  const k = q.s.carros.get(CARRO); if (k && !!k.c[3] !== !!k.mot) throw Error('a sala diz que tem motorista e não diz quem');
  return [+!!k, k?.dono ?? 0, k?.mot ?? 0, k?.c[ENTRANDO] ?? 0, ...q.j.map(w => +!!w), ...q.j.map(w => w ? noVolante(w.deserializeAttachment().p) : 0)];
}
/** O recado que interessa ao modelo, nos campos de Msg: tipo, tem, dirige, entrando, pessoa, dono. */
function recado(w) {
  const l = (w?.veio ?? []).filter(m => ['e', 'n', 'teu', 'tchau', 'ola'].includes(m.t)); if (l.length > 1) throw Error('dois recados de uma vez: ' + JSON.stringify(l)); const m = l[0]; if (!m) return [0, 0, 0, 0, 0, 0];
  const c = m.t === 'n' ? m.c : m.c?.[0], de = m.t === 'e' ? m.i : c?.[21] ?? 0;
  return { e: () => [T.estado, +!!c, c?.[3] ?? 0, c?.[ENTRANDO] ?? 0, noVolante(m.p), de], n: () => [T.nega, 1, c[3], c[ENTRANDO], 0, de], teu: () => [T.teu, 0, 0, 0, 0, 0], tchau: () => [T.tchau, 0, 0, 0, 0, 0], ola: () => [T.ola, +!!c, c?.[3] ?? 0, c?.[ENTRANDO] ?? 0, noVolante(m.g[0]?.p), de] }[m.t]();
}

const MENSAGENS = B.flatMap(p => [...B.map(pessoa => ({ faz: 0, p, tem: 0, toma: 0, dirige: 0, ent: 0, pessoa })), ...B.flatMap(toma => B.flatMap(dirige => B.map(ent => ({ faz: 0, p, tem: 1, toma, dirige, ent, pessoa: dirige })))), { faz: 1, p }, { faz: 2, p }]);
const linhas = [], vistos = new Set(), fila = [[]];
while (fila.length) {
  const caminho = fila.shift(), refaz = () => { const q = abre(); for (const a of caminho) faz(q, a); return q; }, antes = estado(refaz()); if (vistos.has(antes.join())) continue; vistos.add(antes.join());
  for (const a of MENSAGENS) {
    const aqui = antes[4 + a.p], outro = antes[5 - a.p]; if (a.faz === 2 ? aqui || a.p === 1 && !outro : !aqui) continue; // o segundo que entra numa sala vazia vira o primeiro
    const q = refaz(); faz(q, a); linhas.push([...antes, a.faz, a.p, a.tem ?? 0, a.toma ?? 0, a.dirige ?? 0, a.ent ?? 0, a.pessoa ?? 0, ...estado(q), ...recado(q.j[a.p]), ...recado(q.j[1 - a.p])]); fila.push([...caminho, a]);
  }
}
const texto = `/// Gravado por pipeline/blood/sala_tabela.mjs a partir de servidor/src/sala.js. Em cada linha, com p quem age e q o outro:
/// antes (existe, dono, mot, entrando, p1 na sala, p2 na sala, p1 disse que está no volante, p2 disse), ação (0 estado, 1 sai, 2 volta; p, tem, toma, dirige, entrando, pessoa), depois (como antes),
/// recado para p e recado para q (tipo na ordem de Tipo, tem, dirige, entrando, pessoa, dono).
namespace prova

pub const SALA: [[u8; 35]; ${linhas.length}] = [
${linhas.map(l => `    [${l.join(', ')}],`).join('\n')}
]
`;
if (process.argv.includes('--confere')) { if (!fs.existsSync(SAIDA) || fs.readFileSync(SAIDA, 'utf8') !== texto) { console.log('servidor/src/sala.js decide diferente do que o modelo conhece. Roda node pipeline/blood/sala_tabela.mjs e blood test prova: o modelo tem que acompanhar.'); process.exit(1); } } else fs.writeFileSync(SAIDA, texto);
console.log(`${vistos.size} estados, ${linhas.length} passos da sala de verdade`);
