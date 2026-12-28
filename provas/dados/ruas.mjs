// Prova sobre as ruas de game/blood/mundo.json, como Ruas.le e Ruas.emenda (blood/jogo/ruas.blood) e Ruas.rota (rota.blood) as usam,
// e sobre `cant`, os números das pistas de avenida com canteiro, no mesmo arquivo.
// Uso: node provas/dados/ruas.mjs [--muta]  (--muta põe um número de rua a mais em cant, troca outro e põe um ponto fora do mundo, para ver R1 e R0 falharem)
import fs from 'fs'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url'; import { canteiros } from '../../pipeline/blood/canteiro.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8');
const k = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k('X0'), Z0 = k('Z0'), LX = k('LADO_X'), LZ = k('LADO_Z');
const { roads, cant: CANTEIRO = [] } = JSON.parse(fs.readFileSync(RAIZ + 'game/blood/mundo.json', 'utf8'));
if (MUTA) { CANTEIRO[0]++; CANTEIRO.push(roads.length); roads[0][6] = [...roads[0][6]]; roads[0][6][0] = X0 - 1; }
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });

// as ruas como Ruas.le as monta
const pe = c => ['footway', 'steps', 'path', 'pedestrian', 'track'].includes(c);
const R = roads.map(q => { const c = q[0], P = pe(c); return { c, pe: P, carro: !['footway', 'steps', 'path'].includes(c), servico: !P && (c === 'service' || c === 'unknown'), p: q[6], nome: q[5] }; });
const serve = r => r.carro && !r.servico && !r.pe;

// R0 toda rua tem ao menos dois pontos, em pares, finitos e dentro do mundo (Rua.em lê p[2] e p[3] sem conferir)
{ const r = []; R.forEach((q, i) => { const p = q.p; if (p.length < 4 || p.length % 2) return r.push(`${i}: ${p.length} números`); for (let a = 0; a < p.length; a += 2) if (!Number.isFinite(p[a]) || !Number.isFinite(p[a + 1]) || p[a] < X0 || p[a] > X0 + LX || p[a + 1] < Z0 || p[a + 1] > Z0 + LZ) return r.push(`${i}: (${p[a]}, ${p[a + 1]})`); });
  diz('PROVED', 'R0', !r.length, `as ${R.length} ruas têm dois pontos ou mais, finitos e dentro de ${LX} por ${LZ} m`, r); }
// R1 todo número de cant é uma rua que existe (Ruas.le indexa sem conferir: fora, o jogo para na abertura)
{ const r = CANTEIRO.filter(i => i >= R.length); diz('PROVED', 'R1', !r.length, `os ${CANTEIRO.length} números de cant são menores que ${R.length}`, r); }
// R2 cant são as pistas que a conta acha no mapa de hoje, e a conta acha no mapa antigo as 101 que o jogo em JavaScript achava (mundo de a12f9b27^)
{ const conta = canteiros(roads), r = [...conta.filter(i => !CANTEIRO.includes(i)), ...CANTEIRO.filter(i => !conta.includes(i))].map(i => `${i} "${roads[i]?.[5] ?? '-'}"`); let antigo = 'sem git para refazer a conta no mapa antigo', igual = true;
  try { const git = (...a) => execFileSync('git', a, { cwd: RAIZ, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString(), V = JSON.parse(git('show', 'a12f9b27^:blood/jogo/lugares.blood').match(/CANTEIRO: \[u16; \d+\] = (\[[^\]]*\])/)[1].replace(/,\s*\]/, ']')); igual = canteiros(JSON.parse(git('show', 'a12f9b27^:game/data/world.json')).roads).join() === V.join(); antigo = `no mapa antigo a conta dá as mesmas ${V.length} do jogo em JavaScript`; } catch (x) { let raso = true; try { raso = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: RAIZ }).toString().trim() === 'true'; } catch { /* sem git */ } if (!raso) { igual = false; antigo = 'o commit do mapa antigo sumiu do git: acerte o número aqui'; } }
  diz('PROVED', 'R2', !r.length && igual && CANTEIRO.length > 0, `as ${CANTEIRO.length} pistas de cant são as ${conta.length} que a conta acha no mapa de hoje; ${antigo}`, r); }

// a emenda, como Ruas.emenda faz: cada ponta cai no primeiro cruzamento a menos de 1,5 m, senão abre um
const no = [], pontas = [], lugar = [];
R.forEach((q, i) => { for (const e of [0, 1]) { if (q.pe) { no.push(-1); continue; } const a = e ? q.p.length - 2 : 0, x = Math.fround(q.p[a]), z = Math.fround(q.p[a + 1]); let qual = -1, perto = 1.5;
  for (let n = 0; n < pontas.length; n++) { const dx = Math.abs(lugar[n * 2] - x); if (dx > 1.5) continue; const d = Math.hypot(dx, lugar[n * 2 + 1] - z); if (d < perto) { perto = d; qual = n; } }
  if (qual < 0) { qual = pontas.length; pontas.push([]); lugar.push(x, z); } no.push(qual); pontas[qual].push(i * 2 + e); } });
const grau = (i, e) => pontas[no[i * 2 + e]].length;
const marcadas = new Set(CANTEIRO.filter(i => i < R.length));
// R3 numa pista de canteiro o carro anda só para a frente e não vira no fim sem saída (transito.blood sai_na_rua): a ponta 1 tem de dar em outra rua
{ const r = [...marcadas].filter(i => !R[i].pe && grau(i, 1) < 2).map(i => `${i} "${R[i].nome}"`); diz('PROVED', 'R3', !r.length, 'toda rua de cant termina, na ponta 1, num cruzamento com outra rua', r); }
// R4 as ruas em que Ruas.rota anda formam um só pedaço: senão a rota entre dois pedaços vira uma reta até o destino
{ const pai = pontas.map((_, n) => n), acha = n => pai[n] === n ? n : (pai[n] = acha(pai[n])); R.forEach((q, i) => { if (serve(q)) pai[acha(no[i * 2])] = acha(no[i * 2 + 1]); });
  const tam = new Map(); R.forEach((q, i) => { if (serve(q)) { const c = acha(no[i * 2]); tam.set(c, (tam.get(c) || 0) + 1); } });
  const l = [...tam.values()].sort((a, b) => b - a), fora = l.slice(1).reduce((a, b) => a + b, 0);
  diz('REFUTED', 'R4', l.length === 1, `as ${l.reduce((a, b) => a + b, 0)} ruas de carro formam ${l.length} pedaço(s); ${fora} ficam fora do maior, em ${l.length - 1} ilhas (maiores: ${l.slice(1, 5).join(', ')})`); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
