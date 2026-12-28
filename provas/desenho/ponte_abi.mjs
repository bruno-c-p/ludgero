// A porta entre o jogo.wasm e a página: o que o wasm importa, o que ponte.js oferece em `env` e o que blood/placa/gl.blood declara
// têm de ser os mesmos nomes, com os mesmos números; e cada exportação que os .js chamam tem de existir com o mesmo tanto de argumentos.
// Uso: node provas/desenho/ponte_abi.mjs [caminho do wasm] [caminho do ponte.js] [--muta=ID]
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { leWasm } from './wasm.mjs';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

const args = process.argv.slice(2).filter(x => !x.startsWith('--'));
const WASM = args[0] || path.join(RAIZ, 'game/blood/jogo.wasm');
const PONTE = args[1] || path.join(RAIZ, 'game/blood/ponte.js');
const GL = path.join(RAIZ, 'blood/placa/gl.blood');
const JOGO_JS = path.join(RAIZ, 'game/blood');
const BLOOD = path.join(RAIZ, 'blood/jogo');

// cada --muta quebra uma cópia na memória e a verificação de mesmo nome tem de cair
const M = muta({
  A1: ['ponte.js', 'gl_u1f: (l, x) =>', 'gl_u1f_: (l, x) =>'],
  A2: ['ponte.js', 'gl_u1i: (l, x) =>', 'gl_u1i: (l) =>'],
  A3: ['gl.blood', 'fn u1f(l: i32, x: f32)', 'fn u1f(l: i32, x: i32)'],
  A5: ['painel.js', '// O que aparece', 'e.jogo_que_nao_ha(jogo); // O que aparece'],
  A6: ['painel.js', '// O que aparece', 'e.jogo_abriu(jogo, 1); // O que aparece'],
  A7: ['painel.js', '// O que aparece', 'e.jogo_abriu(0); // O que aparece'],
  A8: ['ponte.js', 'para comparar if ((qs.get', 'para comparar\nif ((qs.get', 'PROVED'], // tirar as chamadas do comentário conserta
  A9: ['painel.js', '// O que aparece', 'e.jogo_numero(jogo, 77); // O que aparece'],
});
const ESPERADO = M.espera({ A1: 'PROVED', A2: 'PROVED', A3: 'PROVED', A5: 'PROVED', A6: 'PROVED', A7: 'PROVED', A8: 'REFUTED', A9: 'PROVED' });
const { importa, exporta } = leWasm(WASM);
const ponte = M.texto('ponte.js', readFileSync(PONTE, 'utf8')).replace('para comparar\\nif', 'para comparar\nif');
const resultados = [];
const diz = (_, id, achado, frase, detalhe = []) => { resultados.push({ esperado: ESPERADO[id], id, achado }); console.log(`${achado} ${id} ${frase}`); for (const d of detalhe.slice(0, 12)) console.log('   ', d); };

// ---- env de ponte.js: nome -> quantos parâmetros a função JS recebe ----
const ini = ponte.indexOf('env = {'), fim = ponte.indexOf('\n};', ini);
const corpo = ponte.slice(ini, fim);
const env = new Map();
for (const m of corpo.matchAll(/(?:^|[\s,{])((?:gl|pagina)_\w+):\s*(?:\(([^)]*)\)\s*=>|(\w+)\s*=>|(\w+)\s*[,\n}])/g)) {
  let n;
  if (m[2] !== undefined) n = m[2].split(',').map(s => s.trim()).filter(Boolean).length;
  else if (m[3]) n = 1;
  else { const f = new RegExp(`function\\s+${m[4]}\\s*\\(([^)]*)\\)`).exec(ponte); n = f ? f[1].split(',').map(s => s.trim()).filter(Boolean).length : -1; }
  env.set(m[1], n);
}

// ---- gl.blood: nome importado -> tipos do wasm que a assinatura dá ----
const TIPO = { u8: 'i32', u16: 'i32', u32: 'i32', i32: 'i32', u64: 'i64', i64: 'i64', f32: 'f32', f64: 'f64' };
const gl = new Map();
for (const m of M.texto('gl.blood', readFileSync(GL, 'utf8')).matchAll(/fn\s+(\w+)\s*\(([^)]*)\)\s*(?:->\s*(\w+))?\s*=\s*"(\w+)"/g)) {
  const p = [];
  for (const a of m[2].split(',').map(s => s.trim()).filter(Boolean)) { const t = a.split(':')[1].trim(); if (t.startsWith('[')) p.push('i32', 'i32'); else p.push(TIPO[t]); }
  gl.set(m[4], { p, r: m[3] ? [TIPO[m[3]]] : [], fn: m[1] });
}

const funcs = importa.filter(x => x.tipo);
const ass = t => `(${t.p.join(',')})->(${t.r.join(',')})`;

// A1: todo import do wasm existe em env. Faltando um, WebAssembly.instantiate recusa o jogo inteiro (LinkError).
{ const falta = funcs.filter(x => x.mod !== 'env' || !env.has(x.campo)).map(x => `${x.mod}.${x.campo}`);
  diz('PROVED', 'A1', falta.length ? 'REFUTED' : 'PROVED', `cada um dos ${funcs.length} imports do jogo.wasm tem função em env de ponte.js`, falta); }

// A2: a função JS recebe o mesmo número de argumentos que o wasm passa (um a menos desloca tudo; um a mais fica undefined)
{ const l = funcs.filter(x => env.has(x.campo) && env.get(x.campo) !== x.tipo.p.length).map(x => `${x.campo}: wasm passa ${x.tipo.p.length}, JS recebe ${env.get(x.campo)}`);
  diz('PROVED', 'A2', l.length ? 'REFUTED' : 'PROVED', 'cada função de env recebe tantos parâmetros quantos o wasm passa', l); }

// A3: gl.blood declara exatamente o que o wasm importa, com os mesmos tipos
{ const l = [];
  for (const x of funcs) { const g = gl.get(x.campo); if (!g) l.push(`${x.campo}: wasm importa, gl.blood não declara`); else if (ass(g) !== ass(x.tipo)) l.push(`${x.campo}: gl.blood ${ass(g)}, wasm ${ass(x.tipo)}`); }
  diz('PROVED', 'A3', l.length ? 'REFUTED' : 'PROVED', 'a assinatura de cada import no wasm é a que gl.blood declara (listas viram ponteiro e tamanho)', l); }

// o que gl.blood declara e o wasm não importa (o compilador tira o que ninguém chama): só uma nota, sem veredito
{ const l = [...gl.keys()].filter(k => !funcs.some(x => x.campo === k)), sem = [...env.keys()].filter(k => !funcs.some(x => x.campo === k));
  console.log(`    nota: gl.blood declara e env tem, sem o wasm importar: ${[...new Set([...l, ...sem])].join(', ') || 'nada'}`); }

// ---- exportações chamadas pelos .js ----
const exp = new Map(exporta.filter(x => x.k === 0).map(x => [x.campo, x.tipo]));
/** A linha `l`, até aqui, já entrou num comentário de // (fora de texto entre aspas e de expressão regular simples)? */
function depoisDeBarras(l) {
  let q = null;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') q = c;
    else if (c === '/' && l[i + 1] === '/') return true;
  }
  return false;
}
const chamadas = [];
for (const f of readdirSync(JOGO_JS).filter(f => f.endsWith('.js'))) {
  const s = M.texto(f, readFileSync(path.join(JOGO_JS, f), 'utf8'));
  for (const m of s.matchAll(/\be\.((?:jogo|blood)_\w+)\(/g)) {
    let q = 1, i = m.index + m[0].length, de = i; const args = [];
    for (; i < s.length && q; i++) { const c = s[i]; if ('([{'.includes(c)) q++; else if (')]}'.includes(c)) { if (!--q) { if (s.slice(de, i).trim()) args.push(s.slice(de, i).trim()); break; } } else if (c === ',' && q === 1) { args.push(s.slice(de, i).trim()); de = i + 1; } }
    const linha = s.slice(0, m.index).split('\n').length;
    // ponte.js 229: o que vem depois de // na linha é comentário e não roda
    const comentario = depoisDeBarras(s.slice(s.lastIndexOf('\n', m.index) + 1, m.index));
    chamadas.push({ f, linha, nome: m[1], args, comentario });
  }
}
// A5: cada exportação chamada existe
{ const l = chamadas.filter(c => !exp.has(c.nome)).map(c => `${c.f}:${c.linha} ${c.nome}`);
  diz('PROVED', 'A5', l.length ? 'REFUTED' : 'PROVED', `as ${new Set(chamadas.map(c => c.nome)).size} exportações que os .js chamam existem no wasm`, l); }
// A6: com o mesmo número de argumentos (os i64 não aceitam undefined: TypeError)
{ const l = chamadas.filter(c => exp.has(c.nome) && !c.args.some(a => a.startsWith('...')) && c.args.length !== exp.get(c.nome).p.length).map(c => `${c.f}:${c.linha} ${c.nome}: ${c.args.length} argumentos, wasm quer ${exp.get(c.nome).p.length}`);
  diz('PROVED', 'A6', l.length ? 'REFUTED' : 'PROVED', 'cada chamada passa tantos argumentos quantos a exportação recebe', l); }
// A7: quem recebe i64 primeiro recebe o número do jogo (o BigInt que jogo_novo deu); número comum ali é TypeError
{ const l = chamadas.filter(c => exp.get(c.nome)?.p[0] === 'i64' && c.args[0] !== 'jogo').map(c => `${c.f}:${c.linha} ${c.nome}(${c.args[0]})`);
  diz('PROVED', 'A7', l.length ? 'REFUTED' : 'PROVED', 'toda exportação com i64 na frente recebe `jogo`, o BigInt de jogo_novo', l); }
// A8: chamada que só existe dentro de comentário: a opção da página não faz nada
{ const l = chamadas.filter(c => c.comentario).map(c => `${c.f}:${c.linha} ${c.nome}`);
  const nunca = [...exp.keys()].filter(n => /^jogo_/.test(n) && chamadas.some(c => c.nome === n) && chamadas.filter(c => c.nome === n).every(c => c.comentario));
  diz('REFUTED', 'A8', nunca.length ? 'REFUTED' : 'PROVED', `nenhuma exportação é chamada só de dentro de um comentário (${nunca.join(', ') || 'nenhuma'})`, l); }

// A9: as chaves de jogo_numero que os .js pedem têm braço em mede() (jogo.blood); sem braço, vem o valor de fora do match
{ const j = readFileSync(path.join(BLOOD, 'jogo.blood'), 'utf8'), m = j.slice(j.indexOf('priv fn mede('));
  const corpo_ = m.slice(0, m.indexOf('\n}\n'));
  const bracos = new Set([...corpo_.matchAll(/^\s{8}(\d+)\s*=>/gm)].map(x => +x[1]));
  for (const x of corpo_.matchAll(/^\s{8}\w+ if \w+ >= (\d+) && \w+ <= (\d+)\s*=>/gm)) for (let k = +x[1]; k <= +x[2]; k++) bracos.add(k);
  const pedidas = new Set();
  for (const c of chamadas.filter(c => c.nome === 'jogo_numero' && /^\d+$/.test(c.args[1] ?? ''))) pedidas.add(+c.args[1]);
  for (const f of ['ponte.js', 'medir.js', 'partes.js']) for (const x of (f === 'ponte.js' ? ponte : readFileSync(path.join(JOGO_JS, f), 'utf8')).matchAll(/\bn\((\d+)\)/g)) pedidas.add(+x[1]);
  const l = [...pedidas].filter(k => !bracos.has(k)).map(k => `jogo_numero ${k} sem braço em mede()`);
  diz('PROVED', 'A9', l.length ? 'REFUTED' : 'PROVED', `as ${pedidas.size} chaves de jogo_numero lidas pelos .js têm braço em mede()`, l); }

process.exit(resultados.every(r => r.esperado === r.achado) && M.aplicada() ? 0 : 1);
