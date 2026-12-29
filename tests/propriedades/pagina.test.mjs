import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';

const ouve = {}, relogios = []; const nada = () => coisa, coisa = new Proxy(nada, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : k === 'contains' ? () => false : k === 'matches' ? false : coisa, set: () => true, apply: () => coisa });
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true }); Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() { } }, configurable: true });
Object.assign(globalThis, { window: globalThis, TELA: coisa, location: new URL('http://localhost/blood/'), document: coisa, matchMedia: () => coisa, addEventListener: (t, f) => { (ouve[t] ||= []).push(f); } });
const { ligaComando } = await importa('game/blood/comando.js');
const PALAVRAS = ['FUSCA', 'GOL', 'FOCUS', 'OPALA', 'PEUGEOT', 'XRE', 'BIZ', 'MB1113', 'MOTO', 'BICI', 'CHUVA', 'SOL', 'NOITE', 'SANTO', 'ENCRENCA'], TRAPACAS = ['jogo_surge', 'jogo_tempo', 'jogo_perdoa', 'jogo_encrenca', 'jogo_grana', 'jogo_vai', 'jogo_conserta'];
const novo = () => {
  for (const k in ouve) delete ouve[k]; relogios.length = 0; const chamadas = []; let mapa = false; const e = new Proxy({}, { get: (_, k) => (...a) => { chamadas.push([k, ...a]); return 1; } });
  const c = ligaComando({ e, jogo: 1, fraco: false, faz: f => f(), tela: coisa, painel: new Proxy({ balcao: { aberto: () => false } }, { get: (o, k) => o[k] ?? nada }), mapa: () => ({ aberto: () => mapa, abre: (s = !mapa) => { mapa = s; }, marcado: () => null }), som: () => null, opt: { q: 1, sens: 1, inv: 0, limite: 0 }, grava() { }, qualidade() { }, nitidez: { inicio: 100, maximo: 100, muda() { } }, pronto: () => true, oficina: () => ({ aberta: () => false, fecha() { }, abre() { } }) });
  const antes = globalThis.setTimeout; globalThis.setTimeout = f => { relogios.push(f); return { unref() { } }; };
  try { c.poe('play'); chamadas.length = 0; return { c, chamadas, tecla: l => { const code = (/\d/.test(l) ? 'Digit' : 'Key') + l; for (const f of ouve.keydown) f({ code, key: l.toLowerCase(), repeat: false, target: { tagName: 'BODY' }, preventDefault() { } }); for (const f of ouve.keyup) f({ code }); }, espera: () => { for (const f of relogios.splice(0)) f(); } }; } finally { globalThis.setTimeout = antes; }
};
test('palavra digitada não faz aparecer veículo, não muda o tempo nem a polícia, e o P só pausa', () => paraTodo(400, s => ({ antes: Array.from({ length: s.inteiro(0, 3) }, () => s.um('WXYK')).join(''), palavra: s.um(PALAVRAS), pausado: s.sim(.3) }), ({ antes, palavra, pausado }) => {
  const g = novo(), era = globalThis.setTimeout; globalThis.setTimeout = f => { relogios.push(f); return 1; }; if (pausado) g.c.poe('pause');
  try { for (const l of antes + palavra) g.tecla(l); g.espera(); } finally { globalThis.setTimeout = era; }
  assert.deepEqual(g.chamadas.filter(([k]) => TRAPACAS.includes(k)), [], `${palavra} ainda faz alguma coisa`);
  const pes = [...palavra].filter(l => l === 'P').length; assert.equal(g.c.estado(), pausado !== (pes % 2 === 1) ? 'pause' : 'play', `${palavra} deixou o jogo em ${g.c.estado()}`);
}));

test('be7332ee: nenhuma tabela de números fica no texto, e cada leitura dá o mesmo valor', async () => {
  const { tiraTabelas } = await importa('game/blood/tabelas.js'), N = { float: 1, vec2: 2, vec3: 3, vec4: 4 };
  await paraTodo(400, s => ({ tabelas: Array.from({ length: s.inteiro(1, 4) }, (_, k) => { const tipo = s.um(Object.keys(N)); return { nome: 'T' + k, tipo, l: Array.from({ length: s.inteiro(1, 34) }, () => N[tipo] > 1 && s.sim(.2) ? [s.inteiro(-9, 9) / 4] : Array.from({ length: N[tipo] }, () => s.inteiro(-99, 99) / 8)) }; }) }), ({ tabelas }) => {
    const num = v => Number.isInteger(v) ? v + '.' : String(v), f = '#version 300 es\n' + tabelas.map(({ nome, tipo, l }) => `const ${tipo} ${nome}[${l.length}]=${tipo}[${l.length}](${l.map(v => tipo === 'float' ? num(v[0]) : `${tipo}(${v.map(num).join()})`).join()});\n`).join('') + 'void main(){' + tabelas.map(t => `usa(${t.nome}[i]);`).join('') + '}';
    const [g, T] = tiraTabelas(f); assert.doesNotMatch(g, /const\s+(float|vec\d)\s+\w+\s*\[/); assert.ok(g.startsWith('#version 300 es\n')); assert.equal(T.length, tabelas.length);
    for (const { nome, tipo, l } of tabelas) { const t = T.find(t => t.nome === 'tab_' + nome), n = N[tipo]; assert.ok(g.includes(n === 1 ? `usa(tab_${nome}[int(i)>>2][int(i)&3])` : `usa(tab_${nome}[i])`)); l.forEach((v, i) => assert.deepEqual(t.v.slice(i * n, i * n + n), v.length === n ? v : Array(n).fill(v[0]))); }
  });
});
