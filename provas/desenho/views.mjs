import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

const D = path.join(RAIZ, 'game/blood');
const M = muta({
  V1: ['som.js', 'arv = d.slice()', 'arv = d'],
  V2: ['painel.js', "const mini = $('mini')", "e.jogo_abriu(jogo); const mini = $('mini')"],
  V3: ['aparelho.js', 'gl.bindTexture(gl.TEXTURE_2D, null); gl.clearColor', 'gl.clearColor'],
});
const EXPECTED = M.espera({ V1: 'PROVED', V2: 'PROVED', V3: 'PROVED' });
const read = f => M.texto(f, readFileSync(path.join(D, f), 'utf8'));
const BRIDGE = M.texto('ponte.js', readFileSync(process.argv.slice(2).find(x => !x.startsWith('--')) || path.join(D, 'ponte.js'), 'utf8'));
const res = [];
const report = (_, id, found, claim, details = []) => { res.push(EXPECTED[id] === found); console.log(`${found} ${id} ${claim}`); for (const d of details.slice(0, 12)) console.log('   ', d); };

const start = BRIDGE.indexOf('env = {'), body = BRIDGE.slice(start, BRIDGE.indexOf('\n};', start));
const env = new Map();
{ const l = [...body.matchAll(/(?:^|[\s,{])((?:gl|pagina)_\w+):/g)]; l.forEach((m, i) => env.set(m[1], body.slice(m.index, l[i + 1]?.index ?? body.length))); }
const fn = name => { const m = new RegExp(`(?:const|let|function)\\s+${name}\\b[^\\n]*`).exec(BRIDGE); return m ? m[0] : ''; };

const VIEW = /\b(u8|u32|f32|str)\(|vistaF|vistaI|e\.memory\.buffer/;
const SYNCHRONOUS = {
  gl_programa: /programs\.add\(n, str\(a, b\), str\(c, d\), turn\)/,
  gl_pede_programa: /programs\.add\(n, str\(a, b\), str\(c, d\), LATER, true\)/,
  gl_uniforme: /const nome = str\(a, n\)/,
  gl_um4: /gl\.uniformMatrix4fv\(O\[l\], false, vistaF, p >>> 2, n\)/, gl_uv4: /gl\.uniform4fv\(O\[l\], vistaF, p >>> 2, n\)/,
  gl_dados: /gl\.bufferData\(a, conta_\(u32\(p, n\)\), u\)/, gl_dados_f: /gl\.bufferData\(a, conta_\(f32\(p, n\)\), u\)/, gl_dados_em: /poeEm\(a, off, conta_\(u32\(p, n\)\)\)/,
  gl_sobe_tex: /gl\.texSubImage2D\([^)]*u8\(p, n\)\)/, gl_sobe_tex_pares: /u8\(p, n \* 2\)\)/, gl_sobe_tex_u: /new Uint16Array\(e\.memory\.buffer, p >>> 0, n >>> 0\)\)/, gl_sobe_tex_f: /f32\(p, n\)\)/,
  gl_sobe_nivel: /u8\(p, n\)\)/, gl_sobe_camada: /u8\(p, n\)\)/,
  pagina_pede: /str\(p, n\)\.split/, pagina_pede_foto: /const u = str\(p, n\)/, pagina_pede_pontos: /busca\(str\(p, n\)\)/, pagina_texto: /diga\(id, str\(p, n\)\)/, pagina_envia: /sala\?\.envia\(str\(p, n\)\)/,
  pagina_find_caps: /findCaps\(id, f32\(p, n\)\.slice\(\)\)/, pagina_caps_found: /capsFound = f32\(p, n\)\.slice\(\)/,
  pagina_abre: /new Blob\(\[u8\(p, n\)\]\)/,
  pagina_abre_foto: /new Blob\(\[u8\(p, n\)\.slice\(\)\]\)/,
  pagina_relato: /painel\?\.marcas\(marcas_ = Array\.from\(f32\(p, n\)\)\)[^\n]*painel\?\.recebe\(f32\(p, n\)\)[^\n]*mapa\?\.rota\(f32\(p, n\)\)[^\n]*sala\?\.placas\(f32\(p, n\)\)[^\n]*som\?\.recebe\(k, f32\(p, n\)\)/,
  gl_varios: /varios\(p, n, gl\.UNSIGNED_INT\)/, gl_varios_curtos: /varios\(p, n, gl\.UNSIGNED_SHORT\)/,
};
const RECEIVERS = [
  ['som.js recebe', read('som.js'), /function recebe\(k, d\) \{ if \(k === 1\) arv = d\.slice\(\); else q = d\.slice\(\); \}/],
  ['painel.js recebe', read('painel.js'), /function recebe\(d\) \{\n\s+const T = performance\.now\(\) \/ 1000, \[[^\]]*\] = d,/],
  ['mapa.js rota', read('mapa.js'), /rota\(d\) \{ rota = Array\.from\(d\);/],
  ['sala.js placas', (t => t.slice(t.indexOf('placas(d) {'), t.indexOf('} } };', t.indexOf('placas(d) {'))))(read('sala.js')), { test: t => t.startsWith('placas(d) { for (let k = 0; k + 4 < d.length; k += 5) {') && !/setTimeout|\.then\(|await|=\s*d\s*[;,)]|\(d\)/.test(t.slice(10)) }],
  ['ponte.js varios', fn('varios') + BRIDGE.slice(BRIDGE.indexOf('const varios = '), BRIDGE.indexOf('const lugares = ')), /vista\(\); const m = n >> 1, o = p >>> 2;[\s\S]*onde\[i\] = vistaI\[o \+ i \* 2\]; quantos\[i\] = vistaI\[o \+ i \* 2 \+ 1\];/],
  ['ponte.js vista', BRIDGE, /const vista = \(\) => \{ const b = e\.memory\.buffer; if \(vistaF\.buffer !== b\) \{ vistaF = new Float32Array\(b\); vistaI = new Int32Array\(b\); \} \};/],
  ['ponte.js acolhe', BRIDGE, /for \(let k = 0; !k \|\| k < n; k \+= PEDACO\) \{ const m = Math\.min\(PEDACO, n - k\); u8\(p, m\)\.set\(d\.subarray\(k, k \+ m\)\); e\.jogo_chegou\(jogo, id, n, p, m\); \}/],
];
{
  const l = [];
  for (const [n, t] of env) if (VIEW.test(t)) { const r = SYNCHRONOUS[n]; if (!r) l.push(`${n}: opens a view and is not in the checked list`); else if (!r.test(t)) l.push(`${n}: the use of the view changed`); }
  for (const [n, t, r] of RECEIVERS) if (!r.test(t)) l.push(`${n}: the way of reading the view changed`);
  const n = [...env.values()].filter(t => VIEW.test(t)).length;
  report('PROVED', 'V1', l.length ? 'REFUTED' : 'PROVED', `the ${n} env functions that look at wasm memory use or copy the view before returning, and whoever receives the report copies it`, l);
}

{
  const l = [];
  for (const [n, t] of env) if (/\be\.(jogo|blood)_\w+\(/.test(t)) l.push(`${n} calls the wasm`);
  for (const f of ['painel.js', 'mapa.js', 'sala.js']) if (/\be\.(jogo|blood)_\w+\(|\bjogo_\w+\(/.test(read(f))) l.push(`${f} calls the wasm`);
  const sayCode = BRIDGE.slice(BRIDGE.indexOf('const diga = '), BRIDGE.indexOf('const SAIU = '));
  if (/\be\.(jogo|blood)_\w+\(/.test(sayCode)) l.push('diga calls the wasm');
  const markCode = BRIDGE.slice(BRIDGE.indexOf('const marca = '), BRIDGE.indexOf('gl.pixelStorei'));
  if (/\be\.(jogo|blood)_\w+\(/.test(markCode)) l.push('marca calls the wasm');
  if (/\be\.(jogo|blood)_\w+\(/.test(read('diario.js'))) l.push('diario.js calls the wasm');
  if (/\be\.(jogo|blood)_\w+\(/.test(read('aperta.js')) || /\be\.(jogo|blood)_\w+\(/.test(BRIDGE.slice(BRIDGE.indexOf('function apertaCeu'), BRIDGE.indexOf('let Q = ')))) l.push('the compressor or apertaCeu calls the wasm');
  report('PROVED', 'V2', l.length ? 'REFUTED' : 'PROVED', `none of the ${env.size} env functions calls the wasm, neither directly nor through what they call right away`, l);
}

{
  const l = [];
  for (const f of readdirSync(D).filter(f => f.endsWith('.js'))) {
    const t = read(f);
    for (const m of t.matchAll(/\.bind\(gl\)/g)) { const line = t.slice(0, m.index).split('\n').length; if (!(f === 'poupa.js' || f === 'custo.js' || f === 'partes.js')) l.push(`${f}:${line} keeps a raw gl method`); }
    if (f !== 'ponte.js' && /getContext\('webgl2'/.test(t)) l.push(`${f} gets another context`);
  }
  const at = s => BRIDGE.indexOf(s);
  if (!(at('const atributo = poupa(gl') < at('trackGpuMemory(gl)') && at('const atributo = poupa(gl') < at('compressorDe(gl)') && at('const atributo = poupa(gl') < at("await import('./custo.js"))) l.push('ponte.js binds something that touches the GPU before poupa');
  const device = read('aparelho.js');
  if (/activeTexture|bindVertexArray|useProgram|enable\(|bindBuffer\(/.test(device) || !/gl\.bindFramebuffer\(gl\.FRAMEBUFFER, null\); gl\.bindRenderbuffer\(gl\.RENDERBUFFER, null\); gl\.bindTexture\(gl\.TEXTURE_2D, null\);/.test(device)) l.push('aparelho.js leaves state that poupa does not know about');
  const P = read('poupa.js');
  for (const k of ['activeTexture', 'bindTexture', 'bindVertexArray', 'bindBuffer', 'useProgram', 'enable', 'disable', 'deleteTexture', 'deleteVertexArray', 'deleteBuffer', 'uniform4f']) if (!new RegExp(`gl\\.${k} = `).test(P)) l.push(`poupa.js does not wrap ${k}`);
  for (const k of ['texSubImage2D', 'texSubImage3D', 'texStorage2D', 'texStorage3D', 'compressedTexSubImage2D', 'compressedTexSubImage3D', 'generateMipmap', 'texParameteri', 'getParameter']) if (!P.includes(`'${k}'`)) l.push(`poupa.js does not bind the unit before ${k}`);
  const wrapped = new Set([...P.matchAll(/'(\w+)'/g)].map(m => m[1]));
  for (const f of readdirSync(D).filter(f => f.endsWith('.js') && f !== 'poupa.js')) for (const m of read(f).matchAll(/\bgl\.(copyTex\w+|tex\w+|compressedTex\w+|generateMipmap|getTexParameter)\(/g)) if (!wrapped.has(m[1])) l.push(`${f}: gl.${m[1]} depends on the active unit and poupa does not bind it first`);
  report('PROVED', 'V3', l.length ? 'REFUTED' : 'PROVED', 'every change to the state poupa.js keeps goes through its methods, and whatever runs before it returns the GPU to the start', [...new Set(l)]);
}
process.exit(res.every(Boolean) && M.aplicada() ? 0 : 1);
