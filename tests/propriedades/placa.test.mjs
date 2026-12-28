// A página com uma placa de vídeo e um navegador de mentira: o filtro de chamadas, a prova do formato de cor, o diário das quedas, o Benchmark e as somas nos endereços.
// O que só existe dentro de ponte.js, que não dá para importar, roda aqui com o trecho tirado do próprio arquivo, como está escrito.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url'; import { RAIZ, le, importa, paraTodo } from './base.mjs';

const ponte = () => le('game/blood/ponte.js').toString();
const trecho = re => { const t = re.exec(ponte())?.[0]; assert.ok(t, `o caso não prova nada: ponte.js mudou, não achei ${re}`); return t; };
let casos = 0; const novoModulo = f => import(`${pathToFileURL(path.join(RAIZ, f))}?caso=${++casos}`);

// ---- poupa.js: o que a placa vê na hora de desenhar, com e sem o filtro
const ALVOS = ['TEXTURE_2D', 'TEXTURE_2D_ARRAY'], NOMES = ['TEXTURE0', 'ARRAY_BUFFER', 'ELEMENT_ARRAY_BUFFER', 'BLEND', 'DEPTH_TEST', 'CULL_FACE', ...ALVOS];
/** Uma placa que guarda o estado como o WebGL manda, e o que chegou nela. */
function placa() {
  const malha = () => ({ atributos: {}, indices: null }), padrao = malha(), e = { unidade: 0, fotos: {}, malha: null, buffer: null, programa: null, chaves: {}, uniformes: {} }, esquecido = new Set(), desenhos = [], chamadas = [], redundantes = [];
  const gl = Object.fromEntries(NOMES.map((n, i) => [n, n === 'TEXTURE0' ? 100 : 1000 + i])), atual = () => e.malha?.m ?? padrao, a = i => atual().atributos[i] ||= { liga: false, p: null, copia: 0 };
  const poe = (k, f) => { gl[k] = (...x) => { chamadas.push(k); f(...x); }; }, foto = alvo => e.fotos[e.unidade + ':' + alvo] ?? null;
  // repetido é o que já tinha sido pedido: o primeiro pedido e o que vem depois de apagar podem sair, mesmo sem mudar nada
  const muda = (k, antes, depois, sabido = antes !== undefined) => { if (sabido && !esquecido.delete(k) && antes === depois) redundantes.push(k); return depois; };
  poe('activeTexture', u => { e.unidade = u - 100; });
  poe('bindTexture', (alvo, o) => { const k = e.unidade + ':' + alvo; e.fotos[k] = muda('bindTexture', foto(alvo), o, k in e.fotos); });
  for (const k of ['texParameteri', 'texParameterf', 'texStorage2D', 'texStorage3D', 'texImage2D', 'texImage3D', 'texSubImage2D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexImage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D', 'copyTexImage2D', 'copyTexSubImage2D', 'copyTexSubImage3D', 'generateMipmap', 'getTexParameter', 'getParameter']) poe(k, (alvo, v) => { foto(alvo)?.feito.push(`${k} ${v}`); });
  poe('bindVertexArray', o => { e.malha = muda('bindVertexArray', e.malha, o ?? null); });
  poe('bindBuffer', (alvo, o) => { if (alvo === gl.ARRAY_BUFFER) e.buffer = muda('bindBuffer', e.buffer, o); else atual().indices = o; });
  poe('useProgram', p => { e.programa = muda('useProgram', e.programa, p); });
  poe('enable', x => { e.chaves[x] = muda('enable', e.chaves[x], true); }); poe('disable', x => { e.chaves[x] = muda('disable', e.chaves[x], false); });
  poe('enableVertexAttribArray', i => { a(i).liga = true; }); poe('disableVertexAttribArray', i => { a(i).liga = false; });
  poe('vertexAttribPointer', (i, ...p) => { a(i).p = [e.buffer?.n ?? null, ...p]; }); poe('vertexAttribDivisor', (i, c) => { a(i).copia = c; });
  poe('uniform4f', (l, ...v) => { e.uniformes[l.n] = muda('uniform4f', e.uniformes[l.n], v.join()); });
  poe('deleteTexture', o => { for (const k in e.fotos) if (e.fotos[k] === o) delete e.fotos[k]; });
  poe('deleteVertexArray', o => { if (e.malha === o) e.malha = null; });
  poe('deleteBuffer', o => { if (e.buffer === o) { e.buffer = null; esquecido.add('bindBuffer'); } if (atual().indices === o) atual().indices = null; });
  poe('deleteProgram', p => { if (e.programa === p) esquecido.add('useProgram'); }); // o programa em uso segue em uso até outro entrar
  /** O que um desenho leria agora. */
  const ve = () => ({ fotos: Object.entries(e.fotos).filter(([, o]) => o).map(([k, o]) => `${k}=${o.n}:${o.feito}`).sort(), malha: e.malha?.n ?? null, atributos: JSON.stringify(atual().atributos), indices: atual().indices?.n ?? null, buffer: e.buffer?.n ?? null, programa: e.programa?.n ?? null, chaves: Object.entries(e.chaves).sort().join(';'), uniformes: JSON.stringify(Object.entries(e.uniformes).sort()) });
  gl.drawArrays = () => desenhos.push(ve());
  return { gl, ve, desenhos, chamadas, redundantes, malha };
}
const FEITOS = ['liga foto', 'escreve foto', 'malha', 'buffer', 'programa', 'chave', 'número', 'atributo', 'apaga', 'desenha'];
/** Faz um passo na placa; os objetos são os do mesmo caso nas duas. */
function passo(gl, atributo, o, [k, x, y, z, w]) {
  const foto = o.fotos[x % 3], alvo = gl[ALVOS[y % 2]];
  if (k === 'liga foto') { gl.activeTexture(gl.TEXTURE0 + z % 3); gl.bindTexture(alvo, w % 4 ? foto : null); }
  else if (k === 'escreve foto') { gl.activeTexture(gl.TEXTURE0 + z % 3); gl.texParameteri(alvo, w % 5); }
  else if (k === 'malha') gl.bindVertexArray(w % 4 ? o.malhas[x % 2] : null);
  else if (k === 'buffer') gl.bindBuffer(y % 3 ? gl.ARRAY_BUFFER : gl.ELEMENT_ARRAY_BUFFER, w % 5 ? o.buffers[x % 3] : null);
  else if (k === 'programa') gl.useProgram(o.programas[x % 2]);
  else if (k === 'chave') gl[z % 2 ? 'enable' : 'disable']([gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE][x % 3]);
  else if (k === 'número') gl.uniform4f(o.numeros[x % 3], y % 2, z % 2, 0, 1);
  else if (k === 'atributo') atributo(x % 3, 2 + y % 2, 5126, false, 16, 4 * (z % 2), w % 2);
  else if (k === 'desenha') gl.drawArrays();
  else { const l = [['deleteTexture', o.fotos], ['deleteVertexArray', o.malhas], ['deleteBuffer', o.buffers], ['deleteProgram', o.programas]][y % 4], i = x % l[1].length, v = l[1][i]; gl[l[0]](v); l[1][i] = { n: v.n + '+', feito: [], m: v.m && { atributos: {}, indices: null } }; } // no lugar do apagado nasce outro
}
const objetos = p => { const o = (n, i) => ({ n: n + i, feito: [] }), l = (n, q) => Array.from({ length: q }, (_, i) => o(n, i)); return { fotos: l('foto', 3), buffers: l('buffer', 3), programas: l('programa', 2), numeros: l('número', 3), malhas: l('malha', 2).map(m => ({ ...m, m: p.malha() })) }; };

test('f4a33ff9: com o filtro, a placa desenha vendo o mesmo que sem ele, e pedido repetido não sai', async () => {
  const { poupa } = await importa('game/blood/poupa.js'); let poupadas = 0;
  await paraTodo(600, s => s.lista(10, 80, s => [s.um([...FEITOS, 'desenha', 'liga foto']), s.inteiro(0, 5), s.inteiro(0, 5), s.inteiro(0, 5), s.inteiro(0, 9)]), passos => {
    const [com, sem] = [true, false].map(ligada => { const p = placa(), atributo = poupa(p.gl, ligada), o = objetos(p); for (const q of [...passos, ['desenha']]) passo(p.gl, atributo, o, q); return p; });
    com.desenhos.forEach((d, i) => assert.deepEqual(d, sem.desenhos[i], `o desenho ${i} viu outra coisa`));
    assert.deepEqual(com.redundantes, [], 'saiu para a placa um pedido repetido'); poupadas += sem.chamadas.length - com.chamadas.length;
  });
  assert.ok(poupadas > 1000, 'o caso não prova nada: o filtro não segurou quase nada');
});

test('f4a33ff9: parar de contar a memória devolve os métodos que havia, e o filtro segue valendo', async () => {
  const { poupa } = await importa('game/blood/poupa.js'), { conta } = await novoModulo('game/blood/diario.js');
  const p = placa(); for (const k of ['bufferData', 'renderbufferStorage', 'renderbufferStorageMultisample', 'bindRenderbuffer', 'deleteRenderbuffer']) p.gl[k] = () => { };
  poupa(p.gl, true); const antes = { ...p.gl }, c = conta(p.gl); assert.ok(Object.keys(antes).some(k => p.gl[k] !== antes[k]), 'o caso não prova nada');
  c.para(); for (const k in antes) assert.equal(p.gl[k], antes[k], `${k} não voltou a ser o que era`);
});

test('f4a33ff9: o lugar de cada número do programa é perguntado à placa uma vez só', () => paraTodo(100, s => ({ pedidos: s.lista(2, 40, s => [s.inteiro(1, 3), s.um(['uA', 'uB', 'uC', 'uSome'])]) }), ({ pedidos }) => {
  const linha = trecho(/gl_uniforme: \(p, a, n\) => \{[^\n]*?return l\[nome\]; \}|gl_uniforme: [^\n]*?-1; \}(?=,\n)/), perguntas = [], O = [null, {}, {}, {}];
  const uniforme = new Function('lugares', 'O', 'str', 'gl', 'poe', `return ({ ${linha} }).gl_uniforme;`)(new WeakMap(), O, a => a, { getUniformLocation: (p, nome) => { perguntas.push(O.indexOf(p) + nome); return nome === 'uSome' ? null : { p, nome }; } }, o => O.push(o) - 1);
  for (const [p, nome] of pedidos) { const n = uniforme(p, nome); if (nome === 'uSome') assert.equal(n, -1); else assert.ok(O[n].p === O[p] && O[n].nome === nome, `${nome} do programa ${p} voltou com o lugar de outro`); }
  assert.equal(new Set(perguntas).size, perguntas.length, `perguntou de novo: ${perguntas}`);
}));

// ---- aparelho.js: em que formato pintar, numa placa que aceita só alguns
const R11F = 0x8C3A, RGBA16F = 0x881A, COMBOS = [R11F, RGBA16F].flatMap(f => [0, 2, 4].map(n => `${f}:${n}`));
/** `como[formato:amostras]`: 'certa', 'sem leitura' (aceita, mas o que se lê não confirma) ou nada (não aceita). */
function placaDeCor(como) {
  let fmt = 0, n = 0, lendo = false; const obj = () => ({}), gl = new Proxy({
    getError: () => 0, isContextLost: () => false, texStorage2D: (a, l, f) => { fmt = f; lendo = true; }, renderbufferStorageMultisample: (a, m, f) => { if (f === R11F || f === RGBA16F) { n = m; fmt = f; lendo = false; } },
    checkFramebufferStatus: () => lendo ? 'ok' : como[`${fmt}:${n}`] ? 'ok' : 'não', FRAMEBUFFER_COMPLETE: 'ok', readPixels: (x, y, w, h, f, t, v) => v.set(como[`${fmt}:${n}`] === 'certa' ? [.5, 2, 4, 1] : [0, 0, 0, 0]),
  }, { get: (o, k) => k in o ? o[k] : k.startsWith('create') ? obj : /^[A-Z_0-9]+$/.test(k) ? k : () => { } });
  return gl;
}
const sorteiaPlaca = s => Object.fromEntries(COMBOS.map(c => [c, s.um(['', '', 'certa', 'sem leitura'])]));
const serve = (como, r) => r && como[`${r.cor}:${r.amostras}`];

test('be7332ee: a cena é pintada num formato que a placa pinta de fato; sem nenhum, a página fica sabendo', async () => {
  const { formatoDaCena } = await importa('game/blood/aparelho.js'); let trocas = 0;
  await paraTodo(400, sorteiaPlaca, como => {
    const r = formatoDaCena(placaDeCor(como)), aceita = COMBOS.filter(c => como[c]);
    if (!aceita.length) return assert.equal(r, null, 'disse que dá para pintar numa placa que não aceita nada');
    assert.ok(serve(como, r), `escolheu ${JSON.stringify(r)}, que a placa não aceita`);
    if (aceita.some(c => como[c] === 'certa')) assert.equal(serve(como, r), 'certa', `escolheu ${JSON.stringify(r)}, que não pinta certo, tendo outro que pinta`);
    if (como[`${R11F}:2`] === 'certa') assert.deepEqual(r, { cor: R11F, amostras: 2 }); else trocas++;
  });
  assert.ok(trocas > 50, 'o caso não prova nada: nenhuma placa precisou de troca');
});

test('d367f416: se a leitura não confirmar, o jogo ainda abre num formato que a placa aceita', async () => {
  const { formatoDaCena } = await importa('game/blood/aparelho.js');
  await paraTodo(300, s => Object.fromEntries(COMBOS.map((c, i) => [c, i === 0 || s.sim(.3) ? 'sem leitura' : ''])), como => { const r = formatoDaCena(placaDeCor(como)); assert.ok(r, 'a placa aceita pintar, mas a página disse que não pinta as cores do jogo'); assert.ok(serve(como, r)); });
});

test('d367f416: a prova do formato de cor só roda no Android', () => paraTodo(40, s => ({ ANDROID: s.sim(), DEDO: s.sim() }), ({ ANDROID, DEDO }) => {
  let provas = 0; const linha = trecho(/const CENA = [^\n]*?(?=, corDe)/);
  new Function('ANDROID', 'DEDO', 'gl', 'formatoDaCena', linha)(ANDROID, DEDO, { R11F_G11F_B10F: R11F }, () => { provas++; return { cor: R11F, amostras: 2 }; });
  assert.equal(provas, ANDROID ? 1 : 0, `${ANDROID ? 'Android' : 'aparelho que não é Android'}, ${DEDO ? 'de dedo' : 'sem dedo'}: ${provas} provas`);
}));

// ---- diario.js: a placa que o sistema desliga
test('be7332ee: placa desligada com a página na frente conta como queda; com ela atrás, não; e nada depois apaga isso', () => paraTodo(100, s => ({ atras: s.sim(.4), depois: s.lista(0, 8, s => s.um(['pagehide', 'some', 'volta', 'pageshow', 'relógio'])), q: s.inteiro(1, 2) }), async ({ atras, depois, q }) => {
  const ouve = {}, guardado = { gtasl_opt: JSON.stringify({ q }) }, relogios = []; let agora = 0;
  Object.defineProperty(globalThis, 'localStorage', { value: guardado, configurable: true }); Object.assign(globalThis, { location: new URL('http://localhost/blood/'), document: { hidden: false }, innerWidth: 800, innerHeight: 400 });
  const antes = [globalThis.addEventListener, globalThis.setInterval]; globalThis.addEventListener = (t, f) => (ouve[t] ||= []).push(f); globalThis.setInterval = f => relogios.push(f);
  try {
    const d = await novoModulo('game/blood/diario.js'); d.anota('v', () => ({ etapa: 'jogando' })); assert.equal(typeof d.perdeu, 'function', 'a página não anota quando o aparelho desliga a placa'); d.perdeu(atras);
    for (const x of depois) { if (x === 'relógio') { agora += 500; relogios.forEach(f => f()); } else { document.hidden = x === 'some' || x === 'pagehide'; for (const f of ouve[x === 'some' || x === 'volta' ? 'visibilitychange' : x] || []) f({ persisted: true }); } }
    const outra = await novoModulo('game/blood/diario.js'); await outra.confere('v');
    assert.equal(!!outra.queda, !atras, atras ? 'com a página atrás de outra coisa, contou como queda' : 'a placa parou na frente de quem joga e a página seguinte não sabe');
    assert.equal(JSON.parse(guardado.gtasl_opt).q, atras ? q : 0, 'o gráfico da próxima abertura está errado');
  } finally { [globalThis.addEventListener, globalThis.setInterval] = antes; }
}));

// ---- o Android lento
test('c6feb716: Android lento passa uma vez para o gráfico Leve, e a resolução nunca muda sozinha', () => paraTodo(300, s => ({ Q: s.inteiro(0, 2), nitidez: s.um([60, 100]), trechos: Array.from({ length: s.inteiro(1, 6) }, () => [s.um([8, 15, 21, 30, 60]), s.inteiro(1, 40)]) }), ({ Q, nitidez, trechos }) => {
  const codigo = trecho(/let lentos = 0, [^\n]*\nfunction alivia\(fps\) \{[\s\S]*?\n\}/), telas = { value: nitidez, textContent: '' }, avisos = [];
  const mundo = { ANDROID: true, DEDO: true, travada: 0, qs: new URLSearchParams(), MEDE: false, TESTE: false, window: { READY: true }, comando: { estado: () => 'play' }, guarda: { get: () => ({}) }, MINIMO: 30, $: () => telas, fila: [], poeQ: () => { }, document: { querySelectorAll: () => [] }, painel: { toast: t => avisos.push(t) }, soma: .6, Q, nitidez };
  const { alivia, ve } = new Function(...Object.keys(mundo), `${codigo}\nreturn { alivia, ve: () => [Q, nitidez] };`)(...Object.values(mundo));
  let seguidos = 0, lento = false;
  for (const [fps, vezes] of trechos) for (let i = 0; i < vezes; i++) {
    alivia(fps); seguidos = fps < 22 ? seguidos + 1 : 0; lento ||= seguidos >= 8; const [q, n] = ve();
    assert.equal(n, nitidez, `a resolução mudou sozinha, de ${nitidez} para ${n}`); assert.equal(telas.value, nitidez); assert.ok(q === Q || q === 0, `o gráfico foi de ${Q} para ${q}`);
    if (lento) assert.equal(q, 0, 'quase 5 s abaixo de 22 quadros e o gráfico não passou para o Leve');
  }
  assert.ok(avisos.length <= 1, `avisou ${avisos.length} vezes`);
}));

// ---- partes.js: parar o Benchmark enquanto a página nova não chega
test('a851241f: depois de Parar, o que a medida ainda grava não faz parecer que a página fechou sozinha', () => paraTodo(100, s => ({ antes: s.inteiro(1, 4), depois: s.lista(1, 6, s => s.um(['passo', 'salva', 'fim'])) }), async ({ antes, depois }) => {
  const guardado = {}, botoes = [], el = () => { const o = { style: {}, dataset: {}, append() { }, insertRow: () => el(), insertCell: () => el() }; botoes.push(o); return o; }; let foi = '';
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: k => guardado[k] ?? null, setItem: (k, v) => { guardado[k] = String(v); } }, configurable: true }); Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
  Object.assign(globalThis, { window: globalThis, document: { createElement: el, getElementById: el, body: { append() { }, dataset: {}, classList: { contains: () => false } } }, location: { href: 'http://localhost/blood/?custo=benchmark', replace: u => { foi = u; } } });
  const t = (await novoModulo('game/blood/partes.js')).telaDoCusto('v', () => ''), lido = () => JSON.parse(guardado.gtasl_blood_partes);
  t.passo('medindo'); for (let i = 0; i < antes; i++) t.salva([['linha', i]], 'linha ' + i); assert.equal(lido().fim, 0, 'o caso não prova nada');
  botoes.find(b => b.textContent === 'Parar').onclick(); assert.ok(foi && !/custo/.test(foi), 'o caso não prova nada: não voltou pro jogo');
  for (const [i, k] of depois.entries()) { if (k === 'passo') t.passo('x'); else if (k === 'salva') t.salva([['depois', i]], 'depois'); else t.fim([['depois', i]], 'x'); assert.equal(lido().fim, 1, `parou o Benchmark e o "${k}" que ainda veio fez parecer que a página fechou`); }
}));

// ---- os endereços com soma
const soma = (f, n) => createHash('sha256').update(le(f)).digest('hex').slice(0, n);
const arquivos = d => fs.readdirSync(path.join(RAIZ, d), { recursive: true, withFileTypes: true }).filter(x => x.isFile()).map(x => path.relative(RAIZ, path.join(x.parentPath, x.name)));
test('296f2af7: toda soma escrita num endereço da página é a do arquivo, e nenhum programa dela é chamado sem soma', async () => {
  const textos = [...arquivos('game/blood'), ...arquivos('game/js')].filter(f => /\.(js|css|html)$/.test(f) && le(f)); let somas = 0;
  for (const f of textos) {
    const t = le(f).toString();
    for (const [, u, v] of t.matchAll(/([\w./-]+\.(?:js|css|bin|wasm))\?v=([0-9a-f]{6,})/g)) { const g = path.posix.join(path.posix.dirname(f), u); assert.ok(le(g), `${f} chama ${u}, que não existe`); assert.equal(v, soma(g, v.length), `${f}: a soma de ${u} é de outra versão`); somas++; }
    // provas.js só é baixado com ?prova, por quem está medindo
    if (f.startsWith('game/blood/')) for (const [, u] of t.matchAll(/(?:\bfrom |\bimport\(|new URL\()'(\.\/[\w.-]+\.js)'/g)) if (u !== './provas.js') assert.fail(`${f} chama ${u} sem a soma: o aparelho pode abrir o antigo`);
  }
  const { SOMAS, WASM } = await importa('game/blood/somas.js'); assert.equal(WASM, soma('game/blood/jogo.wasm', WASM.length), 'somas.js: o jogo.wasm é outro');
  for (const [pasta, l] of Object.entries(SOMAS)) for (const x of l.split('|')) { const [n, v] = x.split(' '), g = path.posix.join('game/blood', pasta + n); assert.ok(le(g), `somas.js tem ${pasta + n}, que não existe`); assert.equal(v, soma(g, v.length), `somas.js: a soma de ${pasta + n} é de outra versão`); somas++; }
  assert.ok(somas > 500, 'o caso não prova nada');
});
