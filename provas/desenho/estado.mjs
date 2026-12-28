import { readFileSync } from 'node:fs';
import path from 'node:path';
import { banca, roteiro } from './banca.mjs';
import { programa, ehAmostra, alvoDe, APARELHOS } from './glsl.mjs';
import { RAIZ } from './raiz.mjs';

const qual = process.argv.slice(2).find(x => !x.startsWith('--')) || 'celular';
const muta = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
const MUTA = {
  tira_dobrado: 'E1',
  apaga_dobrado: 'E2',
  ceu_sem_programa: 'E3',
  unidade_zero: 'E4',
  alvo_e_amostra: 'E6',
  usa_perdido: 'E7',
  desalinha: 'E8',
  passo_torto: 'E9',
  atributo_inteiro: 'E10',
};
if (muta && !MUTA[muta]) throw new Error('--muta desconhecida: ' + muta);
const CFG = { computador: { celular: 0, qualidade: 2, aperta: false, aparelho: 'computador' }, celular: { celular: 1, qualidade: 1, peso: 2, aperta: true, aparelho: 'celular' } }[qual];
const ESPERADO = {
  computador: { E1: 'PROVED', E2: 'PROVED', E3: 'PROVED', E4: 'PROVED', E5: 'REFUTED', E6: 'PROVED', E7: 'PROVED', E8: 'PROVED', E9: 'PROVED', E10: 'PROVED' },
  celular: { E1: 'PROVED', E2: 'PROVED', E3: 'PROVED', E4: 'PROVED', E5: 'REFUTED', E6: 'PROVED', E7: 'PROVED', E8: 'PROVED', E9: 'PROVED', E10: 'PROVED' },
}[qual];
if (muta) ESPERADO[MUTA[muta]] = 'REFUTED';

const K = Object.fromEntries([...readFileSync(path.join(RAIZ, 'blood/placa/gl.blood'), 'utf8').matchAll(/pub const (\w+): [ui]32 = (0x[0-9A-Fa-f]+|\d+)/g)].map(m => [m[1], Number(m[2])]));
const FORA = 'página';
const S = { prog: 0, vao: 0, le: 0, escreve: 0, janela: 'jogo', unidades: new Map(), sujo: new Set(), anexos: new Map(), valores: new Map() };
const un = u => { let x = S.unidades.get(u); if (!x) S.unidades.set(u, x = new Map()); return x; };
const falhas = { E1: [], E2: [], E3: [], E4: [], E5: [], E6: [], E7: [], E8: [], E9: [], E10: [] };
const BYTES = { 0x1400: 1, 0x1401: 1, 0x1402: 2, 0x1403: 2, 0x1404: 4, 0x1405: 4, 0x1406: 4, 0x140B: 2 };
const anota = (id, t) => { if (falhas[id].length < 400) falhas[id].push(t); };
const cache = new Map();
let B = null, quadro = 0, chamada = '';

const TIPOS = {
  gl_usa: [['prog', 0]], gl_uniforme: [['prog', 0]], gl_programa_pronto: [['prog', 0]],
  gl_liga_buffer: [['buffer', 1]], gl_apaga_buffer: [['buffer', 0]], gl_liga_vao: [['vao', 0]], gl_apaga_vao: [['vao', 0]],
  gl_liga_tex: [['tex', 2]], gl_apaga_tex: [['tex', 0]], gl_alvo_tex: [['tex', 1]], gl_alvo_camada: [['tex', 1]], gl_aperta_ceu: [['tex', 0]], gl_aperta_camada: [['tex', 0], ['tex', 2]],
  gl_liga_alvo: [['alvo', 1]], gl_apaga_alvo: [['alvo', 0]], gl_apaga_amostras: [['amostras', 0]], gl_copia_dados: [['buffer', 0], ['buffer', 1]],
  gl_u1i: [['uniforme', 0]], gl_u1f: [['uniforme', 0]], gl_u4f: [['uniforme', 0]], gl_um4: [['uniforme', 0]], gl_uv4: [['uniforme', 0]],
};
const APAGA = new Set(['gl_apaga_buffer', 'gl_apaga_vao', 'gl_apaga_tex', 'gl_apaga_alvo', 'gl_apaga_amostras']);

function amostras(n) {
  let c = cache.get(n); if (c) return c;
  const P = programa(B.programas.get(n), APARELHOS[CFG.aparelho]);
  c = [...P.uv, ...P.uf].filter(u => ehAmostra(u.tipo) && u.usado).filter((u, i, l) => l.findIndex(x => x.nome === u.nome) === i);
  c.entradas = [...P.pv.matchAll(/layout\s*\(\s*location\s*=\s*(\d+)\s*\)\s*in\s+(?:(?:highp|mediump|lowp)\s+)?(\w+)\s+(\w+)/g)].map(m => ({ k: +m[1], tipo: m[2], nome: m[3] }));
  cache.set(n, c); return c;
}

function troca(x, v) { if (S[x] !== v) S.sujo.add(x); S[x] = v; }

function comprimiu(dest, camada) {
  troca('prog', FORA); troca('vao', 0); troca('le', 0); troca('escreve', 0); troca('janela', FORA);
  un(0).set(K.T2, camada < 0 ? dest : 0); un(1).set(K.T2, 0); if (camada >= 0) un(1).set(K.T2A, dest);
}

function desenha(nome) {
  const ondeh = `quadro ${quadro} ${nome}`;
  for (const x of nome === 'gl_limpa' ? ['escreve'] : ['prog', 'vao', 'escreve', 'janela']) if (S.sujo.has(x)) anota('E3', `${ondeh}: ${x} foi trocado pela página e o jogo não religou`);
  if (nome === 'gl_limpa') return;
  const p = S.prog; if (p === FORA || !p) { anota('E3', `${ondeh}: sem programa do jogo`); return; }
  const usados = new Map();
  if (muta === 'alvo_e_amostra') { const t = [...(S.anexos.get(S.escreve) || [])][0], x = amostras(p)[0]; if (t && x) un(S.valores.get(p)?.get(x.nome) ?? 0).set(alvoDe(x.tipo), t); }
  for (const a of amostras(p)) {
    const u = S.valores.get(p)?.get(a.nome) ?? 0, alvo = alvoDe(a.tipo);
    const tipos = usados.get(u) || new Set(); tipos.add(a.tipo); usados.set(u, tipos);
    const t = S.unidades.get(u)?.get(alvo) ?? 0;
    if (!t || B.O[t]?.tipo !== 'tex') anota('E5', `${ondeh}: programa ${p} lê ${a.nome} (${a.tipo}) na unidade ${u}, onde não há textura viva desse tipo`);
    if (t && [S.escreve].some(f => S.anexos.get(f)?.has(t))) anota('E6', `${ondeh}: programa ${p} lê ${a.nome} (textura ${t}) e escreve no alvo ${S.escreve}, que tem a mesma textura`);
    if (u >= 32) anota('E4', `${ondeh}: ${a.nome} na unidade ${u}, além das 32 que todo WebGL 2 tem (MAX_COMBINED_TEXTURE_IMAGE_UNITS)`);
  }
  for (const x of amostras(p).entradas) if (/^(u?int|[iu]vec[234])$/.test(muta === 'atributo_inteiro' ? 'uint' : x.tipo)) anota('E10', `${ondeh}: programa ${p} lê ${x.nome} (${x.tipo}) no lugar ${x.k}; a ponte só liga atributo de número quebrado`);
  for (const [u, tipos] of usados) if (tipos.size > 1) anota('E4', `${ondeh}: programa ${p}, unidade ${u} com amostradores de tipos diferentes (${[...tipos].join(', ')}): a placa recusa o desenho`);
}

let pendente = 0, usas = 0;
function olho(nome, a) {
  chamada = nome;
  if (pendente) { const h = pendente; pendente = 0; olho('gl_apaga_buffer', [h]); }
  if (muta === 'apaga_dobrado' && nome === 'gl_apaga_buffer' && !olho.foi) { olho.foi = true; pendente = a[0]; }
  if (muta === 'usa_perdido' && nome === 'gl_usa' && usas++ % 2) return;
  if (muta === 'unidade_zero' && nome === 'gl_u1i') return;
  for (const [tipo, i] of TIPOS[nome] || []) {
    const h = a[i];
    if (tipo === 'uniforme' && h <= 0) continue;
    if (!h) { if (APAGA.has(nome)) anota('E2', `quadro ${quadro} ${nome}(0)`); continue; }
    const o = B.O[h];
    if (!o) anota(APAGA.has(nome) ? 'E2' : 'E1', `quadro ${quadro} ${nome}: o número ${h} já foi solto`);
    else if (o.tipo !== tipo) anota('E1', `quadro ${quadro} ${nome}: o número ${h} é de ${o.tipo}, era para ser ${tipo} (reusado depois de solto)`);
  }
  switch (nome) {
    case 'gl_usa': S.prog = a[0]; S.sujo.delete('prog'); break;
    case 'gl_liga_vao': S.vao = a[0]; S.sujo.delete('vao'); break;
    case 'gl_liga_alvo': if (a[0] === K.ALVO || a[0] === K.ALVO_ESCREVE) { S.escreve = a[1]; S.sujo.delete('escreve'); } if (a[0] === K.ALVO || a[0] === K.ALVO_LE) { S.le = a[1]; S.sujo.delete('le'); } break;
    case 'gl_alvo_tex': case 'gl_alvo_camada': { let m = S.anexos.get(S.escreve); if (!m) S.anexos.set(S.escreve, m = new Set()); m.add(a[1]); break; }
    case 'gl_apaga_alvo': S.anexos.delete(a[0]); break;
    case 'gl_apaga_tex': for (const m of S.anexos.values()) m.delete(a[0]); for (const x of S.unidades.values()) for (const [k, t] of x) if (t === a[0]) x.set(k, 0); break;
    case 'gl_janela': S.janela = 'jogo'; S.sujo.delete('janela'); break;
    case 'gl_liga_tex': un(a[0]).set(a[1], a[2]); break;
    case 'gl_u1i': case 'gl_u1f': case 'gl_u4f': case 'gl_um4': case 'gl_uv4': {
      if (a[0] <= 0) break;
      const o = B.O[a[0]]; if (!o || o.tipo !== 'uniforme') break;
      if (S.prog === FORA) anota('E3', `quadro ${quadro} ${nome}(${o.nome}): o programa ligado é o da página`);
      else if (o.p !== S.prog) anota('E7', `quadro ${quadro} ${nome}(${o.nome}): o lugar é do programa ${o.p}, o ligado é ${S.prog}`);
      if (nome === 'gl_u1i') { let m = S.valores.get(o.p); if (!m) S.valores.set(o.p, m = new Map()); m.set(o.nome, a[1]); }
      break;
    }
    case 'gl_aperta_camada': if (CFG.aperta) comprimiu(a[0], a[1]); break;
    case 'gl_aperta_ceu': un(0).set(K.T2, a[0]); if (S.le !== S.escreve) troca('le', S.escreve); if (muta === 'ceu_sem_programa') troca('prog', FORA); break;
    case 'gl_elementos': case 'gl_elementos_curtos': { const t = nome === 'gl_elementos' ? 4 : 2, off = a[1] + (muta === 'desalinha' ? 1 : 0); if (off % t) anota('E8', `quadro ${quadro} ${nome}: começa no byte ${off}, índice de ${t}`); desenha(nome); break; }
    case 'gl_varios': case 'gl_varios_curtos': {
      const t = nome === 'gl_varios' ? 4 : 2, v = new Int32Array(B.e.memory.buffer, a[0] >>> 0, a[1] >>> 0);
      if (a[1] % 2) anota('E8', `quadro ${quadro} ${nome}: ${a[1]} números, não são pares`);
      for (let i = 0; i + 1 < v.length; i += 2) if ((v[i] + (muta === 'desalinha' ? 1 : 0)) % t || v[i + 1] < 0) { anota('E8', `quadro ${quadro} ${nome}: trecho no byte ${v[i]} com ${v[i + 1]} índices, índice de ${t}`); break; }
      desenha(nome); break;
    }
    case 'gl_atributo': { const [i, n, tipo, , passo0, off] = a, passo = passo0 + (muta === 'passo_torto' ? 1 : 0), b = BYTES[tipo];
      if (!b || off % b || passo % b || passo > 255 || passo < 0 || i > 15 || n < 1 || n > 4) anota('E9', `quadro ${quadro} gl_atributo(lugar ${i}, ${n} de 0x${tipo.toString(16)}, passo ${passo}, começa ${off})`); break; }
    case 'foto_subiu': if (CFG.aperta) comprimiu(a[1], -1); else un(0).set(K.T2, a[1]); break;
    case 'gl_pontos': case 'gl_limpa': desenha(nome); break;
  }
}

const t0 = Date.now();
B = await banca({ ...CFG, olho: (n, a, b) => { B = b; olho(n, a); } });
if (muta === 'tira_dobrado') { const t = B.tira; B.tira = i => { const o = t(i); if (i) B.livre.push(i); return o; }; }
const passo = B.quadro; B.quadro = (...x) => { quadro++; return passo(...x); };
const q = roteiro(B, { dobra: CFG.celular === 1 });
void chamada;

const resultados = [];
const FRASES = {
  E1: 'nenhum número de objeto é usado depois de solto nem como objeto de outro tipo',
  E2: 'nenhum objeto é solto duas vezes',
  E3: 'o que a página troca na placa (programa, VAO, alvo, janela) é religado pelo jogo antes de cada desenho e de cada uniforme',
  E4: 'nenhuma unidade de textura recebe amostradores de tipos diferentes no mesmo desenho, e nenhuma passa de 31',
  E5: 'cada amostrador que o programa lê tem, na unidade dele, uma textura viva do tipo certo',
  E6: 'nenhum desenho lê a textura em que está escrevendo',
  E7: 'cada uniforme é posto com o programa dele ligado',
  E8: 'todo desenho por índices começa num múltiplo do tamanho do índice, e gl_varios recebe pares',
  E9: 'todo atributo tem deslocamento e passo em múltiplo do tamanho do tipo, passo até 255, lugar até 15',
  E10: 'nenhum programa lê entrada de vértice inteira (a ponte só tem vertexAttribPointer)',
};
for (const id of Object.keys(FRASES)) {
  const l = falhas[id], achado = l.length ? 'REFUTED' : 'PROVED';
  const v = achado === 'PROVED' ? 'TESTED' : 'REFUTED';
  resultados.push({ id, esperado: ESPERADO[id], achado });
  console.log(`${v} ${id} ${FRASES[id]} (${qual}${muta ? ', --muta=' + muta : ''}, ${q} quadros)`);
  for (const d of [...new Set(l)].slice(0, 8)) console.log('   ', d);
}
console.log(`    ${B.programas.size} programas, ${B.O.length} números, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(resultados.filter(r => !muta || r.id === MUTA[muta]).every(r => r.esperado === r.achado) ? 0 : 1);
