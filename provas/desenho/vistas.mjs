// Três coisas que ponte.js supõe sem dizer, conferidas caso a caso no texto (o conjunto é finito: as funções de env e quem elas chamam):
// V1 toda vista sobre a memória do wasm é usada ou copiada antes de a chamada voltar (a memória cresce e a vista antiga fica vazia; o jogo reescreve o lugar);
// V2 nenhuma função de env chama o wasm de volta (ponte.js 55: "o WebAssembly nunca é chamado no meio de uma chamada dele");
// V3 o que poupa.js guarda do estado da placa só fica certo se toda troca passa pelos métodos que ele pôs em `gl`.
// Uso: node provas/desenho/vistas.mjs [ponte.js] [--muta=ID]
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

const D = path.join(RAIZ, 'game/blood');
const M = muta({
  V1: ['som.js', 'arv = d.slice()', 'arv = d'], // guarda a vista: no quadro seguinte ela já é outra coisa
  V2: ['painel.js', '// no mapa pequeno', 'e.jogo_abriu(jogo); // no mapa pequeno'],
  V3: ['aparelho.js', 'gl.bindTexture(gl.TEXTURE_2D, null); gl.clearColor', 'gl.clearColor'],
});
const ESPERADO = M.espera({ V1: 'PROVED', V2: 'PROVED', V3: 'PROVED' });
const le = f => M.texto(f, readFileSync(path.join(D, f), 'utf8'));
const PONTE = M.texto('ponte.js', readFileSync(process.argv.slice(2).find(x => !x.startsWith('--')) || path.join(D, 'ponte.js'), 'utf8'));
const res = [];
const diz = (_, id, achado, frase, detalhe = []) => { res.push(ESPERADO[id] === achado); console.log(`${achado} ${id} ${frase}`); for (const d of detalhe.slice(0, 12)) console.log('   ', d); };

// as funções de env, nome -> texto
const ini = PONTE.indexOf('env = {'), corpo = PONTE.slice(ini, PONTE.indexOf('\n};', ini));
const env = new Map();
{ const l = [...corpo.matchAll(/(?:^|[\s,{])((?:gl|pagina)_\w+):/g)]; l.forEach((m, i) => env.set(m[1], corpo.slice(m.index, l[i + 1]?.index ?? corpo.length))); }
// e as funções de fora que elas usam pelo nome
const fn = nome => { const m = new RegExp(`(?:const|let|function)\\s+${nome}\\b[^\\n]*`).exec(PONTE); return m ? m[0] : ''; };

// V1 -------------------------------------------------------------------
// Cada função de env que abre uma vista, e o jeito certo de usar a vista ali: na mesma linha, por uma chamada que copia na hora
const VISTA = /\b(u8|u32|f32|str)\(|vistaF|vistaI|e\.memory\.buffer/;
const SINCRONO = {
  gl_programa: /pedePrograma\(str\(a, b\), str\(c, d\)\)/, // texto: vira string
  gl_pede_programa: /adiados\.set\(n, \[str\(a, b\), str\(c, d\)\]\)/,
  gl_uniforme: /const nome = str\(a, n\)/,
  gl_um4: /gl\.uniformMatrix4fv\(O\[l\], false, vistaF, p >>> 2, n\)/, gl_uv4: /gl\.uniform4fv\(O\[l\], vistaF, p >>> 2, n\)/,
  gl_dados: /gl\.bufferData\(a, conta_\(u32\(p, n\)\), u\)/, gl_dados_f: /gl\.bufferData\(a, conta_\(f32\(p, n\)\), u\)/, gl_dados_em: /poeEm\(a, off, conta_\(u32\(p, n\)\)\)/,
  gl_sobe_tex: /gl\.texSubImage2D\([^)]*u8\(p, n\)\)/, gl_sobe_tex_pares: /u8\(p, n \* 2\)\)/, gl_sobe_tex_u: /new Uint16Array\(e\.memory\.buffer, p >>> 0, n >>> 0\)\)/, gl_sobe_tex_f: /f32\(p, n\)\)/,
  gl_sobe_nivel: /u8\(p, n\)\)/, gl_sobe_camada: /u8\(p, n\)\)/,
  pagina_pede: /str\(p, n\)\.split/, pagina_pede_foto: /const u = str\(p, n\)/, pagina_pede_pontos: /busca\(str\(p, n\)\)/, pagina_texto: /diga\(id, str\(p, n\)\)/, pagina_envia: /sala\?\.envia\(str\(p, n\)\)/,
  pagina_abre: /new Blob\(\[u8\(p, n\)\]\)/, // o Blob copia os bytes ao nascer
  pagina_abre_foto: /new Blob\(\[u8\(p, n\)\.slice\(\)\]\)/,
  pagina_relato: /painel\?\.marcas\(marcas_ = Array\.from\(f32\(p, n\)\)\)[^\n]*painel\?\.recebe\(f32\(p, n\)\)[^\n]*mapa\?\.rota\(f32\(p, n\)\)[^\n]*sala\?\.placas\(f32\(p, n\)\)[^\n]*som\?\.recebe\(k, f32\(p, n\)\)/,
  gl_varios: /varios\(p, n, gl\.UNSIGNED_INT\)/, gl_varios_curtos: /varios\(p, n, gl\.UNSIGNED_SHORT\)/,
};
// quem recebe a vista do relato: copia ou lê tudo antes de voltar
const RECEBE = [
  ['som.js recebe', le('som.js'), /function recebe\(k, d\) \{ if \(k === 1\) arv = d\.slice\(\); else q = d\.slice\(\); \}/],
  ['painel.js recebe', le('painel.js'), /function recebe\(d\) \{\n\s+const T = performance\.now\(\) \/ 1000, \[[^\]]*\] = d,/],
  ['mapa.js rota', le('mapa.js'), /rota\(d\) \{ rota = Array\.from\(d\);/],
  // lê d no laço e não guarda d, nem o passa a nada que rode depois
  ['sala.js placas', (t => t.slice(t.indexOf('placas(d) {'), t.indexOf('} } };', t.indexOf('placas(d) {'))))(le('sala.js')), { test: t => t.startsWith('placas(d) { for (let k = 0; k + 4 < d.length; k += 5) {') && !/setTimeout|\.then\(|await|=\s*d\s*[;,)]|\(d\)/.test(t.slice(10)) }],
  ['ponte.js varios', fn('varios') + PONTE.slice(PONTE.indexOf('const varios = '), PONTE.indexOf('const lugares = ')), /vista\(\); const m = n >> 1, o = p >>> 2;[\s\S]*onde\[i\] = vistaI\[o \+ i \* 2\]; quantos\[i\] = vistaI\[o \+ i \* 2 \+ 1\];/],
  ['ponte.js vista', PONTE, /const vista = \(\) => \{ const b = e\.memory\.buffer; if \(vistaF\.buffer !== b\) \{ vistaF = new Float32Array\(b\); vistaI = new Int32Array\(b\); \} \};/],
  ['ponte.js acolhe', PONTE, /for \(let k = 0; !k \|\| k < n; k \+= PEDACO\) \{ const m = Math\.min\(PEDACO, n - k\); u8\(p, m\)\.set\(d\.subarray\(k, k \+ m\)\); e\.jogo_chegou\(jogo, id, n, p, m\); \}/],
];
{
  const l = [];
  for (const [n, t] of env) if (VISTA.test(t)) { const r = SINCRONO[n]; if (!r) l.push(`${n}: abre vista e não está na lista conferida`); else if (!r.test(t)) l.push(`${n}: mudou o uso da vista`); }
  for (const [n, t, r] of RECEBE) if (!r.test(t)) l.push(`${n}: mudou o jeito de ler a vista`);
  const n = [...env.values()].filter(t => VISTA.test(t)).length;
  diz('PROVED', 'V1', l.length ? 'REFUTED' : 'PROVED', `as ${n} funções de env que olham a memória do wasm usam ou copiam a vista antes de voltar, e quem recebe o relato copia`, l);
}

// V2 -------------------------------------------------------------------
{
  const l = [];
  for (const [n, t] of env) if (/\be\.(jogo|blood)_\w+\(/.test(t)) l.push(`${n} chama o wasm`);
  // diga, marca (diario.js anota) e o que painel, mapa, sala e som.recebe fazem: nenhum chama o wasm
  for (const f of ['painel.js', 'mapa.js', 'sala.js']) if (/\be\.(jogo|blood)_\w+\(|\bjogo_\w+\(/.test(le(f))) l.push(`${f} chama o wasm`);
  const diga = PONTE.slice(PONTE.indexOf('const diga = '), PONTE.indexOf('const SAIU = '));
  if (/\be\.(jogo|blood)_\w+\(/.test(diga)) l.push('diga chama o wasm');
  const marca = PONTE.slice(PONTE.indexOf('const marca = '), PONTE.indexOf('gl.pixelStorei'));
  if (/\be\.(jogo|blood)_\w+\(/.test(marca)) l.push('marca chama o wasm');
  if (/\be\.(jogo|blood)_\w+\(/.test(le('diario.js'))) l.push('diario.js chama o wasm');
  // o compressor e o céu (gl_aperta_*) só falam com a placa
  if (/\be\.(jogo|blood)_\w+\(/.test(le('aperta.js')) || /\be\.(jogo|blood)_\w+\(/.test(PONTE.slice(PONTE.indexOf('function apertaCeu'), PONTE.indexOf('let Q = ')))) l.push('compressor ou apertaCeu chama o wasm');
  diz('PROVED', 'V2', l.length ? 'REFUTED' : 'PROVED', `nenhuma das ${env.size} funções de env chama o wasm, nem direto nem pelo que elas chamam na hora`, l);
}

// V3 -------------------------------------------------------------------
{
  const l = [];
  // o único jeito de chegar à placa sem passar por poupa é guardar o método cru antes dele, ou pegar outro contexto
  for (const f of readdirSync(D).filter(f => f.endsWith('.js'))) {
    const t = le(f);
    for (const m of t.matchAll(/\.bind\(gl\)/g)) { const linha = t.slice(0, m.index).split('\n').length; if (!(f === 'poupa.js' || f === 'custo.js' || f === 'partes.js')) l.push(`${f}:${linha} guarda um método cru de gl`); }
    if (f !== 'ponte.js' && /getContext\('webgl2'/.test(t)) l.push(`${f} pega outro contexto`);
  }
  // custo.js e partes.js embrulham por cima de poupa (só nas medições); diario.js também, e devolve os de poupa no fim. Todos depois de poupa
  const at = s => PONTE.indexOf(s);
  if (!(at('const atributo = poupa(gl') < at('contaPlaca(gl)') && at('const atributo = poupa(gl') < at('compressorDe(gl)') && at('const atributo = poupa(gl') < at("await import('./custo.js"))) l.push('ponte.js liga algo que mexe na placa antes de poupa');
  // antes de poupa só aparelho.js (formatoDaCena) mexe na placa, e devolve a unidade 0, o alvo e o renderbuffer a nada, sem trocar a unidade ativa
  const ap = le('aparelho.js');
  if (/activeTexture|bindVertexArray|useProgram|enable\(|bindBuffer\(/.test(ap) || !/gl\.bindFramebuffer\(gl\.FRAMEBUFFER, null\); gl\.bindRenderbuffer\(gl\.RENDERBUFFER, null\); gl\.bindTexture\(gl\.TEXTURE_2D, null\);/.test(ap)) l.push('aparelho.js deixa estado que poupa não sabe');
  // os métodos que poupa guarda: nenhum outro arquivo troca o mesmo estado por outro método (texImage com unidade, por exemplo, passa por ativa)
  const P = le('poupa.js');
  for (const k of ['activeTexture', 'bindTexture', 'bindVertexArray', 'bindBuffer', 'useProgram', 'enable', 'disable', 'deleteTexture', 'deleteVertexArray', 'deleteBuffer', 'uniform4f']) if (!new RegExp(`gl\\.${k} = `).test(P)) l.push(`poupa.js não embrulha ${k}`);
  for (const k of ['texSubImage2D', 'texSubImage3D', 'texStorage2D', 'texStorage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D', 'generateMipmap', 'texParameteri', 'getParameter']) if (!P.includes(`'${k}'`)) l.push(`poupa.js não liga a unidade antes de ${k}`);
  // e quem usa um método que depende da unidade ativa e não está na lista de poupa
  const lista = new Set([...P.matchAll(/'(\w+)'/g)].map(m => m[1]));
  for (const f of readdirSync(D).filter(f => f.endsWith('.js') && f !== 'poupa.js')) for (const m of le(f).matchAll(/\bgl\.(copyTex\w+|tex\w+|compressedTex\w+|generateMipmap|getTexParameter)\(/g)) if (!lista.has(m[1])) l.push(`${f}: gl.${m[1]} depende da unidade ativa e poupa não liga antes`);
  diz('PROVED', 'V3', l.length ? 'REFUTED' : 'PROVED', 'toda troca do estado que poupa.js guarda passa pelos métodos dele, e o que roda antes dele devolve a placa ao começo', [...new Set(l)]);
}
process.exit(res.every(Boolean) && M.aplicada() ? 0 : 1);
