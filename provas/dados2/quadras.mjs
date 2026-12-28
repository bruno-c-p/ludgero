// Prova sobre game/blood/quadras.json (Cidade.lista, assenta, caixas) e game/arv/q/*.bin e q/longe/*.bin (Obrando.indice, Obrando.anda, poe),
// em blood/jogo/cidade.blood. A obra k do arquivo da quadra é posta no lugar da obra k de quadras.json (cidade.blood:460), só pela ordem.
// Uso: node provas/dados2/quadras.mjs [--muta]  (--muta estraga cópias na memória para ver cada linha falhar)
import fs from 'fs'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), Q = RAIZ + 'game/arv/q/', MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8'), k_ = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k_('X0'), Z0 = k_('Z0'), LX = k_('LADO_X'), LZ = k_('LADO_Z'), dentro = (x, z) => x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ;
const QD = JSON.parse(fs.readFileSync(RAIZ + 'game/blood/quadras.json', 'utf8')), LISTA = JSON.parse(fs.readFileSync(Q + 'lista.json', 'utf8')).filter(q => q && typeof q === 'object' && !Array.isArray(q));
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const le = f => { const d = abre(fs.readFileSync(f)).d, n = d.readUInt32LE(0); return { j: JSON.parse(d.subarray(4, 4 + n)), c: d.subarray(4 + n) }; };
if (MUTA) { QD[0].obras.reverse(); QD[1].obras[0].fundo = [[999, 0, 0, 0, 0, 0, 0]]; QD.push({ ...QD[2], nome: 'nenhuma' }); for (const q of QD) for (const o of q.obras) for (const v of o.fundo || []) if (v.length < 7) v.push(0, 0); }

const r = { arq: [], obra: [], tab: [], tinta: [], ind: [], M: [], de: [] };
let malhas = 0;
for (const q of QD) for (const [pasta, nome] of [['', 'perto'], ['longe/', 'longe']]) {
  const f = Q + pasta + q.nome + '.bin'; if (!fs.existsSync(f)) { r.arq.push(`${pasta}${q.nome}.bin falta`); continue; }
  const { j, c } = le(f);
  if (MUTA && q === QD[3] && !pasta) { j.obras.flatMap(o => o.malhas || []).find(g => g.de === undefined).T = []; }
  if (MUTA && q === QD[4] && !pasta) { const g = j.obras.flatMap(o => o.malhas || []).find(g => g.de === undefined); g.n -= 1; g.M = [[1, 2, 3, 4, 5, 6, 7]]; }
  if (j.obras.length !== q.obras.length) r.obra.push(`${q.nome} ${nome}: ${j.obras.length} obras, quadras.json ${q.obras.length}`);
  else j.obras.forEach((o, k) => { const a = q.obras[k]; if (JSON.stringify([o.a, o.b]) !== JSON.stringify([a.a, a.b])) r.obra.push(`${q.nome} ${nome} obra ${k}`); });
  for (const o of j.obras) for (const g of o.malhas || []) {
    malhas++; let b = g; if (g.de !== undefined) { b = j.comum?.[g.de]; if (!b) { r.de.push(`${q.nome} de ${g.de}`); continue; } }
    for (const M of g.M || []) if (!(M.length >= 3 && M.length <= 5 || M.length >= 12)) r.M.push(`${q.nome}: M de ${M.length}`);
    const n = b.n, w = n < 65536 ? 2 : 4; if (b.t % 3) r.tab.push(`${q.nome}: t ${b.t}`);
    for (const [at, tam, s] of [[b.p, 6 * n, 'p'], [b.N, 3 * n, 'N'], [b.c, 3 * n, 'c'], [b.u, 4 * n, 'u'], [b.k, 2 * n, 'k'], [b.i, b.t * w, 'i']]) if (!(at >= 0 && at + tam <= c.length)) { r.tab.push(`${q.nome} ${nome}: ${s} [${at}, ${at + tam}) de ${c.length}`); }
    if (b.k + 2 * n <= c.length) for (let i = 0; i < n; i++) if (c.readUInt16LE(b.k + i * 2) >= (b.T || []).length) { r.tinta.push(`${q.nome} ${nome}: tinta ${c.readUInt16LE(b.k + i * 2)} de ${(b.T || []).length}`); break; }
    if (b.i + b.t * w <= c.length) for (let i = 0; i < b.t; i++) if (c.readUIntLE(b.i + i * w, w) >= n) { r.ind.push(`${q.nome} ${nome}`); break; }
  }
}
// Q0 cada quadra tem os dois arquivos, e não sobra arquivo de quadra que não exista
{ const tem = new Set(QD.map(q => q.nome)), sobra = [...fs.readdirSync(Q).filter(f => f.endsWith('.bin')), ...fs.readdirSync(Q + 'longe').filter(f => f.endsWith('.bin')).map(f => 'longe/' + f)].filter(f => !tem.has(f.replace(/^longe\//, '').replace(/\.bin$/, '')));
  diz('PROVED', 'Q0', !r.arq.length && !sobra.length, `as ${QD.length} quadras têm arv/q/<nome>.bin e longe/<nome>.bin, sem arquivo a mais`, [...r.arq, ...sobra.map(f => f + ' sobra')]); }
// Q1 quadras.json é lista.json na mesma ordem (mundo.mjs), e o centro de cada uma está no mundo
{ const f = []; if (LISTA.length !== QD.length) f.push(`lista ${LISTA.length}, quadras ${QD.length}`); LISTA.forEach((l, k) => { if (QD[k] && (l.nome !== QD[k].nome || l.obras.length !== QD[k].obras.length)) f.push(`${k}: ${l.nome} / ${QD[k].nome}`); }); QD.forEach(q => { if (!dentro(...q.c)) f.push(`${q.nome} fora`); });
  diz('PROVED', 'Q1', !f.length, `quadras.json traz as ${LISTA.length} quadras de lista.json na mesma ordem, cada uma com o centro no mundo`, f); }
diz('PROVED', 'Q2', !r.obra.length, 'em toda quadra, perto e longe, a obra k do arquivo tem os cantos a e b da obra k de quadras.json', r.obra);
diz('PROVED', 'Q3', !r.tab.length && !r.de.length, `as ${malhas} malhas têm as seis tabelas dentro do arquivo, t múltiplo de 3 e "de" dentro de comum (poe lê sem conferir)`, [...r.de, ...r.tab]);
diz('PROVED', 'Q4', !r.tinta.length, 'todo ponto aponta uma tinta da lista T da malha dele', r.tinta);
diz('PROVED', 'Q5', !r.ind.length, 'todo índice é menor que n, na largura que poe escolhe (u16 abaixo de 65536 pontos)', r.ind);
diz('PROVED', 'Q6', !r.M.length, 'toda matriz M tem 3 a 5 números ou 12 ou mais (com 6 a 11, poe lê t[11] fora)', r.M);
// Q7 a caixa de longe de cada casa aponta um sólido de 6 números da obra dela (caixas() pula calada a que não aponta)
{ const f = []; for (const q of QD) q.obras.forEach((o, k) => (o.fundo || []).forEach(v => { if (!(o.solidos?.[v[0]]?.length >= 6)) f.push(`${q.nome} obra ${k}: sólido ${v[0]} de ${o.solidos?.length ?? 0}`); }));
  diz('PROVED', 'Q7', !f.length, 'toda caixa de longe dos bairros aponta um sólido de 6 números da mesma obra', f); }
// Q8 caixas() lê toda caixa de longe que quadras.mjs grava: lá os dois últimos números (oitão) só vêm quando há oitão
{ const MIN = +fs.readFileSync(RAIZ + 'blood/jogo/cidade.blood', 'utf8').match(/let v = j\.nums\(q\)\n\s*if v\.len\(\) < (\d+) \{ continue \}/)[1], c = {}; let tot = 0;
  for (const q of QD) for (const o of q.obras) for (const v of o.fundo || []) { tot++; c[v.length] = (c[v.length] || 0) + 1; }
  const fora = Object.entries(c).filter(([n]) => +n < MIN).reduce((s, [, k]) => s + k, 0);
  diz('PROVED', 'Q8', !fora, `das ${tot} casas de bairro, ${fora} têm caixa de longe com menos de ${MIN} números (sem oitão) e caixas() não as desenha`); }

// Q9 o lugar separado para a malha das caixas de longe (Cidade.lista) cabe nela sem crescer: crescendo dobrada, a abertura gasta memória à toa
{ const C = fs.readFileSync(RAIZ + 'blood/jogo/cidade.blood', 'utf8'), res = c => +C.match(new RegExp(`c\\.fundo\\.${c}\\.reserve\\(([\\d_]+)\\)`))[1].replaceAll('_', ''), PASSO = +fs.readFileSync(RAIZ + 'blood/jogo/malha.blood', 'utf8').match(/const PASSO: u64 = (\d+)/)[1]; let v = 0, i = 0;
  // quatro paredes; em cima, uma laje ou duas águas e duas pontas de três cantos
  for (const q of QD) for (const o of q.obras) for (const f of o.fundo || []) { const plana = Math.fround(Math.fround(f[2]) - Math.fround(o.solidos[f[0]][5])) < .5; v += plana ? 20 : 30; i += plana ? 30 : 42; }
  diz('PROVED', 'Q9', v * PASSO <= res('v') && i <= res('i') && res('v') < v * PASSO * 1.1 && res('i') < i * 1.1, `a malha das caixas de longe (${v * PASSO} números e ${i} índices) cabe no lugar separado (${res('v')} e ${res('i')}), com menos de 10% de sobra`); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
