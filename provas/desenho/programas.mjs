// Os programas de desenho que o jogo.wasm pede de verdade numa partida (banca.mjs), lidos como a placa leria em cada aparelho (glsl.mjs):
// o que um estágio declara e o outro também, quantos amostradores e quantos vetores cabem, e se os nomes e tamanhos que o jogo usa existem do outro lado.
// Uso: node provas/desenho/programas.mjs computador|celular [--muta=ID]
import { banca, roteiro } from './banca.mjs';
import { programa, ehAmostra, vetores, APARELHOS } from './glsl.mjs';
import { tiraTabelas } from '../../game/blood/tabelas.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { RAIZ } from './raiz.mjs';

const qual = process.argv.slice(2).find(x => !x.startsWith('--')) || 'celular';
const muta = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
const CFG = {
  computador: { banca: { celular: 0, qualidade: 2 }, aparelhos: ['computador', 'computador_sem_recorte'] },
  celular: { banca: { celular: 1, qualidade: 1, peso: 2, aperta: true }, aparelhos: ['celular', 'celular_fraco'] },
}[qual];
const ESPERADO = { P0: 'PROVED', P1: 'PROVED', P2: 'PROVED', P3: 'PROVED', P4: 'PROVED', P6: 'PROVED', P7: 'PROVED' };
if (muta && !(muta in ESPERADO)) throw new Error('--muta desconhecida: ' + muta);
if (muta) ESPERADO[muta] = 'REFUTED';
// Mínimos de todo WebGL 2 (tabela 6.33 do GLES 3.0): o que um aparelho de entrada garante
const MIN = { amostrasEstagio: 16, amostrasJuntas: 32, vetoresV: 256, vetoresF: 224 };

// pintor.blood (Prog) pergunta por todos os nomes de FOTOS em todo programa e põe a unidade de cada um: o que o programa não tem volta -1 e ponte.js ignora
// e o mesmo com os nomes de Prog (pintor.blood, Prog.novo), perguntados em todo programa feito por ele
const PINTOR = readFileSync(path.join(RAIZ, 'blood/jogo/pintor.blood'), 'utf8');
const FOTOS = new Set([...JSON.parse(/const FOTOS: \[str; \d+\] = (\[[^\]]*\])/.exec(PINTOR)[1]), ...[.../\n\s*Prog \{ p, ([^\n]*)\}/.exec(PINTOR)[1].matchAll(/uniforme\(p, "(\w+)"\)/g)].map(m => m[1])]);
const envios = new Map(); // "p nome" -> maior número de floats mandado
let B = null;
const t0 = Date.now();
B = await banca({ ...CFG.banca, olho: (n, a, b) => {
  B = b;
  if (n === 'gl_uv4' || n === 'gl_um4') { const o = b.O[a[0]]; if (a[0] > 0 && o?.tipo === 'uniforme') { const k = `${o.p} ${o.nome}`, x = envios.get(k) || { n: 0, f: n, p: o.p, nome: o.nome, resto: false }; x.n = Math.max(x.n, a[2]); x.resto ||= a[2] % (n === 'gl_um4' ? 16 : 4) !== 0; envios.set(k, x); } }
} });
const quadros = roteiro(B, { dobra: CFG.banca.celular === 1 });
const pedidos = new Map(); // p -> nomes pedidos por gl_uniforme
for (const o of B.O) if (o?.tipo === 'uniforme') { let s = pedidos.get(o.p); if (!s) pedidos.set(o.p, s = new Set()); s.add(o.nome); }
// --muta: uma cópia mudada do que a partida deu (o primeiro programa que tem uC nos dois estágios), e a verificação de mesmo nome tem de cair
if (muta) {
  const [n, src] = [...B.programas].find(([, x]) => x.v.includes('uniform vec4 uC[66];') && x.f.includes('uniform vec4 uC[66];'));
  const depois = (t, x) => t.replace('\n', '\n' + x + '\n'), usa = l => `vec4 z_(){return ${l};}`;
  const zs = Array.from({ length: 17 }, (_, i) => 'z' + i);
  const m = {
    P0: () => ({ ...src, v: '// antes\n' + src.v }),
    P1: () => ({ ...src, f: src.f.replace('uniform vec4 uC[66];', 'uniform mediump vec4 uC[66];') }),
    P2: () => ({ ...src, f: src.f + `\nuniform sampler2D ${zs.join(',')};\n` + usa(zs.map(z => `texture(${z},vec2(0.))`).join('+')) }),
    P3: () => ({ ...src, f: src.f + '\nuniform vec4 zV[300];\n' + usa('zV[1]') }),
    P4: () => { B.O.push({ tipo: 'uniforme', p: n, nome: 'uNaoHa' }); pedidos.set(n, new Set([...(pedidos.get(n) || []), 'uNaoHa'])); return src; },
    P6: () => ({ ...src, f: src.f + '\n' + usa('uC[70]') }),
    P7: () => { for (const x of envios.values()) if (x.p === n && x.nome === 'uC') x.n = 8; return src; },
  }[muta];
  B.programas.set(n, m());
  void depois;
}

const falhas = Object.fromEntries(Object.keys(ESPERADO).map(k => [k, []]));
const anota = (id, t) => { if (!falhas[id].includes(t)) falhas[id].push(t); };
let maxV = 0, maxF = 0, maxFT = 0, maxA = 0;

for (const [n, src] of B.programas) {
  // P0: a primeira linha é o #version, porque ponte.js põe as definições logo depois dela
  for (const [e, s] of [['v', src.v], ['f', src.f]]) if (!s.startsWith('#version 300 es\n')) anota('P0', `programa ${n} ${e}: primeira linha ${JSON.stringify(s.split('\n')[0])}`);
  const declarados = new Set();
  for (const ap of CFG.aparelhos) {
    const P = programa(src, APARELHOS[ap]);
    const ondeh = `programa ${n} (${ap})`;
    // P1: o mesmo uniforme nos dois estágios tem o mesmo tipo e a mesma precisão (senão o link falha)
    for (const u of P.uv) { const w = P.uf.find(x => x.nome === u.nome); if (w && (w.tipo !== u.tipo || w.prec !== u.prec || w.n !== u.n)) anota('P1', `${ondeh}: ${u.nome} é ${u.prec} ${u.tipo}[${u.n}] no vértice e ${w.prec} ${w.tipo}[${w.n}] no fragmento`); }
    // amostrador sem precisão (sampler2DArray, usampler2D...) não compila
    for (const [e, l] of [['vértice', P.uv], ['fragmento', P.uf]]) for (const u of l) if (!u.prec) anota('P1', `${ondeh}: ${u.nome} (${u.tipo}) sem precisão no ${e}`);
    // P2: amostradores usados por estágio e juntos
    const av = P.uv.filter(u => ehAmostra(u.tipo) && u.usado), af = P.uf.filter(u => ehAmostra(u.tipo) && u.usado), juntos = new Set([...av, ...af].map(u => u.nome));
    maxA = Math.max(maxA, af.length, av.length);
    if (av.length > MIN.amostrasEstagio || af.length > MIN.amostrasEstagio || juntos.size > MIN.amostrasJuntas) anota('P2', `${ondeh}: ${av.length} amostradores no vértice, ${af.length} no fragmento, ${juntos.size} juntos`);
    // P3: vetores de uniforme por estágio, também com as tabelas tiradas do texto (ponte.js faz isso no Android, tabelas.js)
    const conta = l => l.filter(u => u.usado).reduce((a, u) => a + vetores(u.tipo, u.n), 0), cv = conta(P.uv), cf = conta(P.uf);
    const PT = programa({ v: src.v, f: tiraTabelas(src.f)[0] }, APARELHOS[ap]), cft = conta(PT.uf);
    maxV = Math.max(maxV, cv); maxF = Math.max(maxF, cf); maxFT = Math.max(maxFT, cft);
    if (cv > MIN.vetoresV || cf > MIN.vetoresF || cft > MIN.vetoresF) anota('P3', `${ondeh}: ${cv} vetores no vértice, ${cf} no fragmento, ${cft} com as tabelas do Android`);
    // P6: índice constante de lista de uniforme dentro do tamanho
    const semDecl = t => t.replace(/\buniform\s+[^;{]+;/g, ' ');
    for (const [s, l] of [[semDecl(P.pv), P.uv], [semDecl(P.pf), P.uf]]) for (const u of l) if (u.n > 1) for (const m of s.matchAll(new RegExp(`\\b${u.nome}\\s*\\[\\s*(\\d+)\\s*\\]`, 'g'))) if (+m[1] >= u.n) anota('P6', `${ondeh}: ${u.nome}[${m[1]}], declarado com ${u.n}`);
    for (const u of [...P.uv, ...P.uf]) declarados.add(u.nome);
    // P7: lista que o jogo manda: cabe no que o programa declara, e cobre os índices que o programa lê
    for (const x of envios.values()) if (x.p === n) {
      const u = [...P.uv, ...P.uf].find(y => y.nome === x.nome); if (!u) continue;
      const por = x.f === 'gl_um4' ? 16 : 4, itens = x.n / por;
      if (x.resto) anota('P7', `${ondeh}: ${x.nome} recebeu um número de floats que não é múltiplo de ${por} (a placa recusa)`);
      if (u.n === 1 && itens > 1) anota('P7', `${ondeh}: ${x.nome} não é lista e recebeu ${itens} (a placa recusa)`);
      else if (itens > u.n) anota('P7', `${ondeh}: ${x.nome}[${u.n}] recebeu ${itens}; o que passa se perde`);
      if (u.n === 1) continue; // uN[3] num mat4 é uma coluna, não um item
      let maior = -1; for (const s of [semDecl(P.pv), semDecl(P.pf)]) for (const m of s.matchAll(new RegExp(`\\b${x.nome}\\s*\\[\\s*(\\d+)\\s*\\]`, 'g'))) maior = Math.max(maior, +m[1]);
      if (maior >= itens) anota('P7', `${ondeh}: lê ${x.nome}[${maior}], mas o jogo só manda ${itens}`);
    }
  }
  // P4: cada nome que o jogo pergunta com gl_uniforme existe no programa (num dos aparelhos); senão volta -1 e o valor nunca chega
  for (const nome of pedidos.get(n) || []) if (!declarados.has(nome) && !FOTOS.has(nome)) anota('P4', `programa ${n}: o jogo pergunta por ${nome}, que o texto não declara`);
}
// quantos programas têm uniforme pedido (nota no fim)
const usados = new Set(); for (const o of B.O) if (o?.tipo === 'uniforme') usados.add(o.p);

const FRASES = {
  P0: 'todo programa começa por #version 300 es, a linha antes das definições que a página põe',
  P1: 'todo uniforme dos dois estágios tem o mesmo tipo e precisão, e todo amostrador tem precisão',
  P2: `nenhum estágio usa mais de ${MIN.amostrasEstagio} amostradores nem o programa mais de ${MIN.amostrasJuntas}`,
  P3: `nenhum estágio passa de ${MIN.vetoresV} vetores de uniforme no vértice ou ${MIN.vetoresF} no fragmento, também com as tabelas do Android`,
  P4: 'todo nome pedido por gl_uniforme é declarado no programa (fora os de FOTOS e de Prog, que pintor.blood pergunta em todos)',
  P6: 'todo índice constante de lista de uniforme cabe no tamanho declarado',
  P7: 'cada lista que o jogo manda cabe no uniforme e cobre os índices que o programa lê',
};
const res = [];
for (const id of Object.keys(FRASES)) {
  const l = falhas[id], achado = l.length ? 'REFUTED' : 'PROVED';
  if (!muta || id === muta) res.push(achado === ESPERADO[id]); // com --muta só conta a quebrada
  // os programas são todos os que esta partida pediu: os de outro caminho ficam de fora, então TESTED
  console.log(`${achado === 'PROVED' ? 'TESTED' : 'REFUTED'} ${id} ${FRASES[id]} (${qual}${muta ? ', --muta=' + muta : ''})`);
  for (const d of l.slice(0, 10)) console.log('   ', d);
}
console.log(`    ${B.programas.size} programas, ${usados.size} com uniforme pedido; no máximo ${maxA} amostradores num estágio, ${maxV} vetores no vértice, ${maxF} no fragmento, ${maxFT} com tabelas; ${quadros} quadros, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(res.every(Boolean) ? 0 : 1);
