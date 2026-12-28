// A abertura numa rede ruim: rede.js com um servidor de mentira e o relógio nas mãos do teste, o aviso escrito na página e a foto pedida pelo jogo.
import { test, mock } from 'node:test'; import assert from 'node:assert/strict'; import path from 'node:path';
import { registerHooks } from 'node:module'; import { pathToFileURL } from 'node:url'; import { createHash } from 'node:crypto'; import { RAIZ, le, paraTodo } from './base.mjs';

// ---- a página e a rede de mentira
const sha = b => createHash('sha256').update(b).digest('hex');
// a soma na hora: a conta de verdade roda noutra linha, e o relógio de mentira passaria na frente dela
Object.defineProperty(globalThis, 'crypto', { value: { subtle: { digest: async (_, b) => new Uint8Array(createHash('sha256').update(new Uint8Array(b)).digest()).buffer } }, configurable: true });
Object.defineProperty(globalThis, 'localStorage', { value: {}, configurable: true });
Object.assign(globalThis, { window: {}, location: new URL('http://localhost/blood/'), matchMedia: () => ({ matches: false }) });
console.warn = () => { }; // "de novo ..." a cada tentativa

let somas; // o somas.js do caso
registerHooks({
  resolve: (s, c, segue) => /somas\.js/.test(s) && c.parentURL?.includes('caso=') ? { url: c.parentURL.replace('rede.js', 'somas.js'), shortCircuit: true } : segue(s, c),
  load: (u, c, segue) => /somas\.js.*caso=/.test(u) ? { format: 'module', source: `export const { SOMAS, CEDO, CEDO_CELULAR, CEDO_COMPUTADOR, WASM } = ${JSON.stringify(somas)};`, shortCircuit: true } : segue(u, c),
});

const PROGRAMA = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]); // o menor jogo.wasm que compila
let casos = 0;
/** Uma página nova: rede.js importado de novo, com `arquivos` publicados. `serve(nome, pedido)` diz como cada pedido é atendido. */
async function pagina(arquivos, serve, { aparelho = new Map() } = {}) {
  mock.timers.reset(); mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'], now: 1e12 });
  const pedidos = [];
  globalThis.fetch = (url, o = {}) => new Promise((ok, nao) => {
    const u = new URL(url), nome = u.pathname.split('/game/blood/')[1] /* os endereços saem de onde rede.js está: aqui, do disco */, endereco = u.pathname + u.search, p = { nome, endereco, n: pedidos.filter(x => x.nome === nome).length, sinal: o.signal };
    const tipo = nome.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream', resposta = (corpo, status = 200) => new Response(corpo, { status, headers: { 'content-type': tipo } });
    // o jogo.wasm é pedido assim que a página nasce: só conta no caso que é sobre ele
    if (nome === 'jogo.wasm' && Object.keys(arquivos).length) return ok(resposta(PROGRAMA));
    pedidos.push(p);
    // o que o aparelho guardou não passa pela rede
    if (o.cache !== 'reload' && aparelho.has(endereco)) return ok(resposta(aparelho.get(endereco)));
    let fio, parado = false; o.signal?.addEventListener('abort', () => { parado = true; nao(o.signal.reason); try { fio?.error(o.signal.reason); } catch { } });
    const certo = nome === 'jogo.wasm' ? PROGRAMA : arquivos[nome], corpo = () => new ReadableStream({ start: c => { fio = c; } });
    const manda = b => { if (parado) return; const s = corpo(); ok(resposta(s)); fio.enqueue(new Uint8Array(b)); fio.close(); aparelho.set(endereco, b); };
    serve(nome, { ...p, certo, manda, sem: s => ok(resposta(null, s)), abre: () => { const s = corpo(); ok(resposta(s)); return fio; }, parado: () => parado });
  });
  const somaDe = (n, c) => `${n} ${sha(arquivos[n]).slice(0, c)}`;
  somas = { SOMAS: { '': Object.keys(arquivos).map(n => somaDe(n, 8)).join('|') }, CEDO: [], CEDO_CELULAR: [], CEDO_COMPUTADOR: [], WASM: sha(PROGRAMA).slice(0, 12) };
  const rede = await import(`${pathToFileURL(path.join(RAIZ, 'game/blood/rede.js'))}?caso=${++casos}`);
  return { rede, pedidos, aparelho };
}
/** Passa o relógio, um segundo por vez, até a promessa terminar. Nulo se não terminou em `seg`. */
async function corre(p, seg = 600) {
  let fim = null; p.then(v => { fim = { v }; }, e => { fim = { e }; });
  for (let t = 0; t < seg && !fim; t++) { for (let i = 0; i < 6 && !fim; i++) await new Promise(setImmediate); mock.timers.tick(1000); }
  return fim;
}
const chegou = async (p, seg) => { const f = await corre(p, seg); assert.ok(f, `o arquivo não chegou nem em ${seg} s: a abertura fica parada para sempre`); assert.ok(!f.e, `desistiu: ${f.e?.message}`); return f.v; };
const bytes = s => Buffer.from(Array.from({ length: s.inteiro(20, 200) }, () => s.inteiro(0, 255)));
/** Atende mal, de um dos jeitos que a rede falha. */
const RUINS = {
  'sem resposta': () => { }, 'parado no meio': r => r.abre().enqueue(new Uint8Array(r.certo.subarray(0, r.certo.length >> 1))),
  'de outra versão': r => r.manda(Buffer.concat([r.certo, Buffer.from('xx')])), 'vazio': r => r.manda(Buffer.alloc(0)), 'que não existe': r => r.sem(404),
};
const iguais = async (blob, b, m) => assert.deepEqual(Buffer.from(await blob.arrayBuffer()), Buffer.from(b), m);

test('432049ab: arquivo que trava, não responde, vem errado, vazio ou não vem é pedido de novo até chegar o certo', () => paraTodo(40, s => ({ falhas: s.lista(1, 4, s => s.um(Object.keys(RUINS))), dados: [...bytes(s)] }), async ({ falhas, dados }) => {
  const certo = Buffer.from(dados), g = await pagina({ 'guias.bin': certo }, (n, r) => r.n < falhas.length ? RUINS[falhas[r.n]](r) : r.manda(r.certo));
  await iguais(await chegou(g.rede.busca('guias.bin'), 400), certo, 'o que chegou não é o arquivo publicado');
  assert.ok(g.pedidos.length > falhas.length, 'o caso não prova nada: a falha não foi servida');
}));

test('432049ab: dado de outra versão nunca entra no jogo, nem na última tentativa; foto ainda entra', () => paraTodo(12, s => ({ nome: s.um(['mundo.json', 'guias.bin', 'mato.webp', 'chao.jpg']), dados: [...bytes(s)] }), async ({ nome, dados }) => {
  const g = await pagina({ [nome]: Buffer.from(dados) }, (n, r) => RUINS['de outra versão'](r)), f = await corre(g.rede.busca(nome), 400);
  assert.ok(f, 'não desistiu nem chegou: a abertura fica parada'); assert.ok(g.pedidos.length > 3, 'o caso não prova nada: não insistiu');
  if (/webp|jpg/.test(nome)) assert.ok(f.v, `a foto ${nome} tinha que entrar assim mesmo`); else assert.ok(f.e, `${nome} de outra versão entrou no jogo`);
}));

test('432049ab: depois de receber um errado, o aparelho fica com o certo guardado no endereço de sempre', () => paraTodo(12, s => ({ erradas: s.inteiro(4, 6), dados: [...bytes(s)] }), async ({ erradas, dados }) => {
  const certo = Buffer.from(dados), arq = { 'guias.bin': certo }, ruim = r => RUINS['de outra versão'](r);
  const g = await pagina(arq, (n, r) => r.n < erradas ? ruim(r) : r.manda(r.certo));
  await chegou(g.rede.busca('guias.bin'), 400); await corre(new Promise(ok => setTimeout(ok, 5000)), 10);
  const depois = await pagina(arq, (n, r) => r.sem(503), { aparelho: g.aparelho }); // a página aberta de novo, sem rede
  const f = await corre(depois.rede.busca('guias.bin'), 400); assert.ok(depois.pedidos.length, 'o caso não prova nada');
  assert.ok(f?.v, 'aberta de novo sem rede, o aparelho não tem o arquivo certo guardado'); await iguais(f.v, certo, 'o errado ficou guardado no aparelho com o endereço certo');
}));

test('432049ab: jogo.wasm que trava ou vem errado é pedido de novo até compilar', () => paraTodo(10, s => ({ falhas: s.lista(1, 3, s => s.um(['sem resposta', 'parado no meio', 'que não existe'])) }), async ({ falhas }) => {
  const g = await pagina({}, (n, r) => r.n < falhas.length ? RUINS[falhas[r.n]](r) : r.manda(r.certo)), f = await corre(g.rede.programa(() => { }), 400);
  assert.ok(g.pedidos.length > falhas.length || !f, 'o caso não prova nada');
  assert.ok(f, 'o programa do jogo não chegou: a tela fica na abertura para sempre'); assert.ok(f.v instanceof WebAssembly.Module, `desistiu: ${f.e?.message}`);
}));

// ---- internet lenta não é arquivo parado
/** `gotas` pedaços, um a cada `passo` segundos, e então termina. */
const goteja = (r, gotas, passo, fim = () => { }) => { const fio = r.abre(), t = Math.ceil(r.certo.length / gotas); let i = 0; const vai = () => { if (r.parado()) return fim(); fio.enqueue(new Uint8Array(r.certo.subarray(i * t, (i + 1) * t))); if (++i < gotas) return setTimeout(vai, passo * 1000); fio.close(); fim(); }; setTimeout(vai, passo * 1000); };

test('2e95d922: numa rede que manda um arquivo de cada vez, quem espera a vez não é cortado nem pedido de novo', () => paraTodo(8, s => ({ quantos: s.inteiro(8, 14), passo: s.inteiro(2, 9), tam: s.inteiro(40, 90) }), async ({ quantos, passo, tam }) => {
  const arq = Object.fromEntries(Array.from({ length: quantos }, (_, i) => [`${i}.bin`, Buffer.alloc(tam, i + 1)])), fila = []; let ocupado = false, seg = 0;
  const proximo = () => { ocupado = false; let r; while ((r = fila.shift())) if (!r.parado()) { ocupado = true; return goteja(r, 5, passo, proximo); } };
  const g = await pagina(arq, (n, r) => { fila.push(r); if (!ocupado) proximo(); }), t0 = Date.now();
  const l = await chegou(Promise.all(Object.keys(arq).map(n => g.rede.busca(n).then(b => { seg = (Date.now() - t0) / 1000; return b; }))), 1500);
  assert.ok(seg > 70, 'o caso não prova nada: ninguém esperou mais que um minuto'); assert.equal(l.length, quantos);
  assert.equal(g.pedidos.length, quantos, `pediu de novo ${g.pedidos.length - quantos} vez(es) um arquivo que só esperava a vez`);
}));

test('2e95d922: com os outros arquivos andando, um arquivo cortado várias vezes não esgota as tentativas', () => paraTodo(4, s => ({ cortes: s.inteiro(9, 12), dados: [...bytes(s)] }), async ({ cortes, dados }) => {
  const certo = Buffer.from(dados), g = await pagina({ 'guias.bin': certo, 'fundo.bin': Buffer.alloc(4000, 7) }, (n, r) => n === 'fundo.bin' ? goteja(r, 2000, 5) : r.n < cortes ? RUINS['parado no meio'](r) : r.manda(r.certo));
  g.rede.busca('fundo.bin').catch(() => { });
  await iguais(await chegou(g.rede.busca('guias.bin'), 1500), certo); assert.ok(g.pedidos.filter(p => p.nome === 'guias.bin').length > cortes, 'o caso não prova nada');
}));

// ---- o aviso escrito na própria página, para quando um dos programas dela não chega
test('432049ab: programa da página que não chega recarrega no máximo três vezes e depois avisa; foto que falha não mexe em nada', () => paraTodo(100, s => ({ cargas: s.lista(1, 7, s => s.um(['falha', 'falha', 'falha', 'foto', 'abre'])), ligado: s.sim(.8) }), ({ cargas, ligado }) => {
  const codigo = /<script>(\/\* se um dos programas[\s\S]*?)<\/script>/.exec(le('game/blood/index.html'))?.[1];
  assert.ok(codigo, 'a página não tem quem recarregue nem avise quando um programa dela não chega: a tela fica na abertura para sempre');
  const guardado = {}; let recargas = 0, seguidas = 0, aviso = '';
  for (const c of [...cargas, ...Array(5).fill('falha')]) {
    const window = {}, adiados = []; let erro, recarregou = false;
    new Function('window', 'sessionStorage', 'location', 'navigator', 'document', 'addEventListener', 'setTimeout', codigo)(window, guardado, { reload: () => { recarregou = true; } }, { onLine: ligado }, { getElementById: () => ({ set textContent(t) { aviso = t; } }) }, (t, f) => { erro = f; }, f => adiados.push(f));
    if (c === 'abre') { window.VIVA = 1; delete guardado.ludgero_volta; seguidas = 0; continue; } // o que ponte.js faz quando todos chegaram
    erro({ target: { tagName: c === 'foto' ? 'IMG' : 'SCRIPT' } }); adiados.forEach(f => f());
    if (c === 'foto') { assert.ok(!recarregou && !aviso, 'uma foto que falhou recarregou a página'); continue; }
    if (recarregou) { recargas++; assert.ok(++seguidas <= 3, 'recarregou mais de três vezes seguidas'); assert.ok(ligado, 'recarregou sem internet'); } else { assert.match(aviso, /Não consegui abrir/, 'o programa não veio e a tela não disse nada'); return; }
  }
  assert.fail(`o caso não prova nada: ${recargas} recargas e nunca chegou ao aviso`);
}));

// ---- a foto pedida pelo jogo (o trecho de ponte.js que a traz roda aqui como está escrito)
test('7a82d4cb: cada foto pedida é aberta uma vez só: inteira, ou em quatro quadrados diferentes', async () => {
  const linha = /\n\s*pagina_pede_foto: (.*),\n/.exec(le('game/blood/ponte.js'))?.[1]; assert.ok(linha, 'o caso não prova nada: ponte.js mudou');
  const { SOMAS } = await import(pathToFileURL(path.join(RAIZ, 'game/blood/somas.js'))), todas = new Set(Object.entries(SOMAS).flatMap(([pasta, l]) => l.split('|').map(x => pasta + x.split(' ')[0])));
  const fotos = [...todas].filter(u => /\.(webp|jpg)$/.test(u) && !/\.\d\.webp$/.test(u)), quadrados = fotos.filter(u => u.endsWith('.webp') && todas.has(u.replace('.webp', '.0.webp')));
  assert.ok(quadrados.length && todas.has('../data/ground.jpg'), 'o caso não prova nada: não há foto em quadrados nem o chão em jpg');
  await paraTodo(200, s => s.um([fotos, quadrados, ['../data/ground.jpg']].flatMap(l => [s.um(l)])), async u => {
    const abertas = [], abre = us => { abertas.push(...us); return Promise.resolve(); };
    new Function('faltam', 'str', 'existe', 'quartos', 'foto', 'qualFoto', 'sobe', 'falha', `return (${linha});`)(0, () => u, x => todas.has(x), us => abre(us), x => { abre([x]); return new Promise(() => { }); }, x => x, () => () => { }, () => () => { })(1, 0, 0, 0, 0);
    assert.equal(new Set(abertas).size, abertas.length, `${u} foi aberta ${abertas.length} vezes: ${abertas}`);
    assert.ok(abertas.length === 1 && abertas[0] === u || abertas.length === 4, `${u} virou ${abertas}`);
  });
});
