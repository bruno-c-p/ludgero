// Prova sobre game/blood/detalhe.bin e game/blood/detalhe/*.bin, como Detalhe.le, trecho, abre, traduz e finca (blood/jogo/detalhe.blood) os leem.
// Os blocos do sul vieram de outra passada e tiveram a linha das paredes trocada por pipeline/blood/emenda_sul.mjs: aqui se vê se cada
// ponto de parede aponta uma linha que existe e do mesmo tipo dele, e se cada bloco está dentro da caixa e do arquivo que o jogo usa.
// Uso: node provas/dados2/detalhe.mjs [--muta]  (--muta estraga uma cópia na memória para ver cada linha falhar)
import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), G = RAIZ + 'game/blood/', MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8'), k_ = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k_('X0'), Z0 = k_('Z0'), LX = k_('LADO_X'), LZ = k_('LADO_Z'), dentro = (x, z) => x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ;
// da_parede, tirada do texto de tons.blood
const da_parede = new Function('tipo', 'return ' + fs.readFileSync(RAIZ + 'blood/jogo/tons.blood', 'utf8').match(/pub fn da_parede\(tipo: u32\) -> bool \{ (.+) \}/)[1].replace(/&&/g, '&&'));

const d = fs.readFileSync(G + 'detalhe.bin'), n = d.readUInt32LE(0), base = 4 + n; let t = d.subarray(4, base); if (t[0] === 31) t = zlib.gunzipSync(t);
const J = JSON.parse(t), nl = Math.max(-1, ...J.blocos.map(q => q.l ?? -1)) + 1, partes = [];
for (let k = 0; k < nl; k++) partes.push(fs.existsSync(G + `detalhe/${k}.bin`) ? fs.readFileSync(G + `detalhe/${k}.bin`) : null);
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const cabe = (q, P) => q.at + q.t <= P.length;
const bytes = q => { const P = q.l === undefined ? d.subarray(base) : partes[q.l]; if (!P || !cabe(q, P)) return null; return abre(P.subarray(q.at, q.at + q.t)).d; };
if (MUTA) { const q = J.blocos.find(q => q.l !== undefined); J.blocos[0].c[0] += 50; J.linhas.length -= 400; J.blocos.find(q => q.l === undefined && q !== J.blocos[0]).nv -= 1; J.blocos.push({ ...q, l: nl + 1 }); J.solidos.n += 1; partes[0] = Buffer.concat([partes[0], Buffer.alloc(1)]); J.pecas[0].perto.nv -= 1; J.linhas[0] = [J.linhas[0][0] + 1, ...J.linhas[0].slice(1)]; partes[nl - 1] = null; }

const usado = [new Uint8Array(d.length - base), ...partes.map(p => p ? new Uint8Array(p.length) : null)], marca = q => usado[q.l === undefined ? 0 : q.l + 1]?.fill(1, q.at, q.at + q.t);
const r = { arq: [], tam: [], ind: [], linha: [], tipo: [], caixa: [], mundo: [] }; let pior = 0, paredes = 0;
J.blocos.forEach((q, i) => {
  const b = bytes(q); if (!b) return r.arq.push(`bloco ${i}: ${q.l === undefined ? 'detalhe.bin' : 'detalhe/' + q.l} [${q.at}, ${q.at + q.t})`); marca(q);
  if (b.length !== (q.nv * 7 + q.ni) * 4) return r.tam.push(`bloco ${i}: ${b.length} bytes, (nv*7+ni)*4 = ${(q.nv * 7 + q.ni) * 4}`);
  for (let k = 0; k < q.ni; k++) if (b.readUInt32LE((q.nv * 7 + k) * 4) >= q.nv) { r.ind.push(`bloco ${i}`); break; }
  const [x0, x1, y0, y1, z0, z1] = q.c; let m = 0;
  for (let k = 0; k < q.nv; k++) { const x = b.readInt32LE(k * 28) / 1024, y = b.readInt32LE(k * 28 + 4) / 1024, z = b.readInt32LE(k * 28 + 8) / 1024; m = Math.max(m, x0 - x, x - x1, y0 - y, y - y1, z0 - z, z - z1);
    if (!dentro(x, z)) { r.mundo.push(`bloco ${i}: (${x}, ${z})`); break; }
    const tp = b.readUInt32LE(k * 28 + 12) >>> 24; if (!da_parede(tp)) continue; paredes++; const l = b.readUInt32LE(k * 28 + 24);
    if (l >= J.linhas.length) { r.linha.push(`bloco ${i} ponto ${k}: linha ${l} de ${J.linhas.length}`); break; } if (J.linhas[l][0] !== tp) { r.tipo.push(`bloco ${i} ponto ${k}: tipo ${tp}, linha ${l} de tipo ${J.linhas[l][0]}`); break; } }
  pior = Math.max(pior, m); if (m > 1) r.caixa.push(`bloco ${i}: sai ${m.toFixed(1)} m`);
});
// as peças soltas: malhas sem linha (traduz com bloco falso) e a lista de onde ficam, 28 bytes cada
const rp = { arq: [], tam: [], ind: [], lista: [] };
J.pecas.forEach(p => { for (const w of ['perto', 'longe']) { const q = p[w], b = bytes(q); if (!b) { rp.arq.push(`${p.nome} ${w}`); continue; } marca(q); if (b.length !== (q.nv * 7 + q.ni) * 4) rp.tam.push(`${p.nome} ${w}: ${b.length}`); for (let k = 0; k < q.ni; k++) if (b.readUInt32LE((q.nv * 7 + k) * 4) >= q.nv) { rp.ind.push(`${p.nome} ${w}`); break; } }
  const b = bytes(p.lista); if (!b) return rp.arq.push(`${p.nome} lista`); marca(p.lista); if (b.length !== p.n * 28) rp.lista.push(`${p.nome}: ${b.length} bytes para n ${p.n}`);
  for (let k = 0; k < b.length / 28; k++) if (!dentro(b.readFloatLE(k * 28), b.readFloatLE(k * 28 + 8))) { rp.lista.push(`${p.nome} ${k}: (${b.readFloatLE(k * 28)}, ${b.readFloatLE(k * 28 + 8)})`); break; } });
// sólidos (9 i32 em milésimos) e rampas (i32 em décimos de milésimo, 7 por rampa em emenda_sul.mjs)
const rs = []; { const b = bytes(J.solidos); marca(J.solidos); if (!b || b.length !== J.solidos.n * 36) rs.push(`sólidos: ${b?.length} bytes para n ${J.solidos.n}`); else for (let k = 0; k < J.solidos.n; k++) if (!dentro(b.readInt32LE(k * 36) / 1000, b.readInt32LE(k * 36 + 4) / 1000)) { rs.push(`sólido ${k}`); break; }
  const g = bytes(J.rampas); marca(J.rampas); if (!g || g.length % 28) rs.push(`rampas: ${g?.length} bytes`); else for (let k = 0; k < g.length / 28; k++) if (!dentro(g.readInt32LE(k * 28) / 10000, g.readInt32LE(k * 28 + 4) / 10000)) { rs.push(`rampa ${k}`); break; } }

{ const f = []; partes.forEach((p, k) => { if (!p) f.push(`detalhe/${k}.bin falta`); }); f.push(...fs.readdirSync(G + 'detalhe').filter(x => !/^\d+\.bin$/.test(x) || +x.split('.')[0] >= nl).map(x => `detalhe/${x} sobra`));
  diz('PROVED', 'D0', !f.length, `os blocos citam as vizinhanças 0..${nl - 1} e detalhe/ tem exatamente esses arquivos`, f); }
diz('PROVED', 'D1', !r.arq.length && !rp.arq.length, `os ${J.blocos.length} blocos e as ${J.pecas.length} peças caem inteiros dentro do arquivo deles`, [...r.arq, ...rp.arq]);
diz('PROVED', 'D2', !r.tam.length && !rp.tam.length, 'toda malha abre com exatamente (nv*7+ni)*4 bytes, o que traduz pede, sem sobra', [...r.tam, ...rp.tam]);
diz('PROVED', 'D3', !r.ind.length && !rp.ind.length, 'nenhum índice de malha passa de nv', [...r.ind, ...rp.ind]);
diz('PROVED', 'D4', !r.linha.length, `os ${paredes} pontos de parede (da_parede de tons.blood) apontam linhas que existem, das ${J.linhas.length}`, r.linha);
diz('PROVED', 'D5', !r.tipo.length, 'a linha de cada ponto de parede é do mesmo tipo dele: a troca de linhas de emenda_sul.mjs não misturou paredes', r.tipo);
diz('PROVED', 'D6', !r.mundo.length && !r.caixa.length, `todo ponto de bloco está no mundo e a menos de 1 m da caixa do bloco (pior: ${pior.toFixed(3)} m)`, [...r.mundo, ...r.caixa]);
diz('PROVED', 'D7', !rp.lista.length && !rs.length, 'as listas de peças têm 28 bytes por peça, os sólidos 36 e as rampas 28, todos dentro do mundo', [...rp.lista, ...rs]);
{ const f = []; usado.forEach((u, k) => { if (!u) return; const s = u.indexOf(0); if (s >= 0) f.push(`${k ? 'detalhe/' + (k - 1) : 'detalhe.bin'}: byte ${s} de ${u.length} sem dono`); }); diz('PROVED', 'D8', !f.length, 'todo byte de detalhe.bin e de detalhe/ é de algum trecho do índice', f); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
