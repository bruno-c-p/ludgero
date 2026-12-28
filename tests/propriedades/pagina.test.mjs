// O que é JavaScript na página: palavras digitadas e o texto dos programas da placa.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';

// ---- palavras digitadas (comando.js), com uma página de mentira que aceita qualquer pergunta
const ouve = {}, relogios = []; const nada = () => coisa, coisa = new Proxy(nada, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : k === 'contains' ? () => false : k === 'matches' ? false : coisa, set: () => true, apply: () => coisa });
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true }); Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() { } }, configurable: true });
Object.assign(globalThis, { window: globalThis, TELA: coisa, location: new URL('http://localhost/blood/'), document: coisa, matchMedia: () => coisa, addEventListener: (t, f) => { (ouve[t] ||= []).push(f); } });
const { FROTA } = await importa('game/js/frota/catalogo.js'), { ligaComando } = await importa('game/blood/comando.js');
const PALAVRAS = [...Object.values(FROTA).flatMap(c => [c.codigo || []].flat()), 'MOTO', 'BICI', 'CHUVA', 'SOL', 'NOITE', 'SANTO', 'ENCRENCA'], FAZEM = ['jogo_surge', 'jogo_tempo', 'jogo_perdoa', 'jogo_encrenca'];
const novo = () => {
  for (const k in ouve) delete ouve[k]; relogios.length = 0; const chamadas = []; let mapa = false; const e = new Proxy({}, { get: (_, k) => (...a) => { chamadas.push([k, ...a]); return 1; } });
  const c = ligaComando({ e, jogo: 1, fraco: false, faz: f => f(), tela: coisa, painel: new Proxy({ balcao: { aberto: () => false } }, { get: (o, k) => o[k] ?? nada }), mapa: () => ({ aberto: () => mapa, abre: (s = !mapa) => { mapa = s; }, marcado: () => null }), som: () => null, qualidade() { }, nitidez: { inicio: 100, maximo: 100, muda() { } }, pronto: () => true, oficina: () => ({ aberta: () => false, fecha() { }, abre() { } }) });
  const antes = globalThis.setTimeout; globalThis.setTimeout = f => { relogios.push(f); return { unref() { } }; };
  try { c.poe('play'); chamadas.length = 0; return { c, chamadas, tecla: l => { const code = (/\d/.test(l) ? 'Digit' : 'Key') + l; for (const f of ouve.keydown) f({ code, key: l.toLowerCase(), repeat: false, target: { tagName: 'BODY' }, preventDefault() { } }); for (const f of ouve.keyup) f({ code }); }, espera: () => { for (const f of relogios.splice(0)) f(); } }; } finally { globalThis.setTimeout = antes; }
};
test('29a8b884: toda palavra faz o que promete e o jogo não fica na pausa, tenha P onde tiver', () => paraTodo(400, s => ({ antes: Array.from({ length: s.inteiro(0, 3) }, () => s.um('WXYK')).join(''), palavra: s.um(PALAVRAS) }), ({ antes, palavra }) => {
  const g = novo(), era = globalThis.setTimeout; globalThis.setTimeout = f => { relogios.push(f); return 1; };
  try { for (const l of antes + palavra) g.tecla(l); g.espera(); } finally { globalThis.setTimeout = era; }
  assert.equal(g.c.estado(), 'play', `${palavra} deixou o jogo em ${g.c.estado()}`); assert.ok(g.chamadas.some(([k]) => FAZEM.includes(k)), `${palavra} não fez nada`);
}));

// ---- tabelas dos programas (tabelas.js): a placa Mali recusa `const vec3 T[3]=vec3[3](...)`
test('4592265b: nenhuma tabela de números fica no texto, e cada leitura dá o mesmo valor', async () => {
  const { tiraTabelas } = await importa('game/blood/tabelas.js'), N = { float: 1, vec2: 2, vec3: 3, vec4: 4 };
  await paraTodo(400, s => ({ tabelas: Array.from({ length: s.inteiro(1, 4) }, (_, k) => { const tipo = s.um(Object.keys(N)); return { nome: 'T' + k, tipo, l: Array.from({ length: s.inteiro(1, 34) }, () => N[tipo] > 1 && s.sim(.2) ? [s.inteiro(-9, 9) / 4] : Array.from({ length: N[tipo] }, () => s.inteiro(-99, 99) / 8)) }; }) }), ({ tabelas }) => {
    const num = v => Number.isInteger(v) ? v + '.' : String(v), f = '#version 300 es\n' + tabelas.map(({ nome, tipo, l }) => `const ${tipo} ${nome}[${l.length}]=${tipo}[${l.length}](${l.map(v => tipo === 'float' ? num(v[0]) : `${tipo}(${v.map(num).join()})`).join()});\n`).join('') + 'void main(){' + tabelas.map(t => `usa(${t.nome}[i]);`).join('') + '}';
    const [g, T] = tiraTabelas(f); assert.doesNotMatch(g, /const\s+(float|vec\d)\s+\w+\s*\[/); assert.ok(g.startsWith('#version 300 es\n')); assert.equal(T.length, tabelas.length);
    for (const { nome, tipo, l } of tabelas) { const t = T.find(t => t.nome === 'tab_' + nome), n = N[tipo]; assert.ok(g.includes(n === 1 ? `usa(tab_${nome}[int(i)>>2][int(i)&3])` : `usa(tab_${nome}[i])`)); l.forEach((v, i) => assert.deepEqual(t.v.slice(i * n, i * n + n), v.length === n ? v : Array(n).fill(v[0]))); }
  });
});
