// Constantes do tamanho do mundo copiadas à mão entre gravadores e leitor, e a ordem dos programas que refazem game/data.
// O1 a O3 são contas sobre os arquivos de hoje. O4 a O6 leem o texto de pipeline/gerar.sh e dos programas: rodar gerar.sh escreveria em game/ e pede os dados
// brutos, por isso o contraexemplo não foi repetido; o que se prova é o que gerar.sh chama e o que cada programa grava.
// Uso: node provas/dados/ordem.mjs [--muta]  (--muta põe CZ = 19 no leitor, sul.py, grotas.py e um segundo barranco.py no gerar.sh, NZ no json.dump de build.py e pede 2 bytes a mais de altura, para ver cada linha mudar)
import fs from 'fs'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta'), le = f => fs.readFileSync(RAIZ + f, 'utf8');
let mundo = le('blood/jogo/mundo.blood'), gerar = le('pipeline/gerar.sh'), build = le('pipeline/build.py');
if (MUTA) { mundo = mundo.replace('const CZ: i32 = 20', 'const CZ: i32 = 19'); gerar += '\npython3 ../sul.py\npython3 ../grotas.py\npython3 ../barranco.py\n'; build = build.replace('json.dump(dict(X0=X0,Z0=Z0,N=N,', 'json.dump(dict(X0=X0,Z0=Z0,N=N,NZ=NZ,'); }
const k = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const M = { X0: k('X0'), Z0: k('Z0'), CX: k('CX'), CZ: k('CZ'), LX: k('LADO_X'), LZ: k('LADO_Z'), L: k('LADO_CHUNK'), BEIRA_H: k('BEIRA_H'), PONTOS_H: k('PONTOS_H'), LADRILHOS_H: k('LADRILHOS_H'), MASCARA_H: k('MASCARA_H'), LADO_CAMPO: k('LADO_CAMPO') };
const W = JSON.parse(le('game/data/world.json')), P = le('pipeline/blood/pedacos.py').match(/^A, M, Q, V, C = (\d+), (\d+), (\d+), (\d+), (\d+)/m).slice(1).map(Number);
const res = [], diz = (esperado, id, v, frase) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase });

// O1 o mundo de world.json é o de mundo.blood: origem, lados e número de pedaços
{ const r = []; if (W.X0 !== M.X0 || W.Z0 !== M.Z0) r.push('origem'); if ((W.N - 1) * W.C !== M.LX || M.CX * M.L !== M.LX) r.push(`leste-oeste ${(W.N - 1) * W.C} ${M.CX * M.L} ${M.LX}`); if (((W.NZ ?? W.N) - 1) * W.C !== M.LZ || M.CZ * M.L !== M.LZ) r.push(`norte-sul ${((W.NZ ?? W.N) - 1) * W.C} ${M.CZ * M.L} ${M.LZ}`);
  diz('PROVED', 'O1', !r.length, `world.json (X0 ${W.X0}, Z0 ${W.Z0}, ${W.N} por ${W.NZ} pontos a ${W.C} m) é o mundo de mundo.blood (${M.CX} por ${M.CZ} pedaços de ${M.L} m)` + (r.length ? `; difere em ${r.join(', ')}` : '')); }
// O2 os números de pedacos.py são os de mundo.blood, e o cabeçalho de longe.bin (que Mundo.longe pula sem ler) diz CX e CZ
{ const [A, Mm, Q, V, C] = P, l = gunzipSync(fs.readFileSync(RAIZ + 'game/blood/chao/longe.bin')), r = [];
  if (A + 1 !== M.BEIRA_H || (A + 1) ** 2 !== M.PONTOS_H || Q * Q !== M.LADRILHOS_H || V * V !== M.MASCARA_H || C !== M.LADO_CAMPO || Mm !== M.L) r.push('tamanhos por pedaço');
  if (l.readUInt32LE(0) !== M.CX || l.readUInt32LE(4) !== M.CZ) r.push(`longe.bin diz ${l.readUInt32LE(0)} por ${l.readUInt32LE(4)}`);
  diz('PROVED', 'O2', !r.length, 'A, M, Q, V e C de pedacos.py batem com BEIRA_H, PONTOS_H, LADRILHOS_H, MASCARA_H, LADO_CAMPO e LADO_CHUNK, e longe.bin diz CX por CZ' + (r.length ? `; difere em ${r.join(', ')}` : '')); }
// O3 os pontos de altura de height.bin cobrem o mundo inteiro de world.json
{ const h = gunzipSync(fs.readFileSync(RAIZ + 'game/data/height.bin')), quer = W.N * (W.NZ ?? W.N) * 2 + (MUTA ? 2 : 0); diz('PROVED', 'O3', h.length === quer, `height.bin tem ${h.length} bytes, world.json pede ${quer}`); }
// O4 gerar.sh refaz o mundo que está publicado: o build.py dele grava world.json sem NZ (quadrado de 8192 m), e só sul.py emenda a faixa sul
{ const chamaSul = /sul\.py/.test(gerar), buildNZ = /json\.dump\(dict\([^)]*\bNZ=/.test(build), publicadoNZ = W.NZ !== undefined && W.NZ !== W.N;
  diz('REFUTED', 'O4', chamaSul || buildNZ || !publicadoNZ, `gerar.sh ${chamaSul ? 'chama' : 'não chama'} sul.py, o json.dump de build.py ${buildNZ ? 'grava' : 'não grava'} NZ, e o world.json publicado tem NZ = ${W.NZ}: rodar gerar.sh devolve um mundo de ${(W.N - 1) * W.C} m norte-sul, e mundo.blood segue pedindo ${M.LZ}`); }
// O5 grotas.py ("rode uma vez só, em cima da máscara que sai de build.py") fica fora de gerar.sh, que roda build.py e regrava mask.webp
{ const regrava = /mask\.webp/.test(build), chama = /grotas\.py/.test(gerar);
  diz('REFUTED', 'O5', chama || !regrava, `build.py ${regrava ? 'regrava' : 'não regrava'} mask.webp e gerar.sh ${chama ? 'chama' : 'não chama'} grotas.py: depois de gerar.sh a mata das grotas some sem aviso`); }
// O6 barranco.py não pode rodar duas vezes no mesmo height.bin ("cada repetição abranda mais um pouco") e nada guarda que ele já rodou.
// Dentro de gerar.sh ele roda uma vez logo depois de build.py refazer height.bin, então só quem o chama à mão repete
{ const bar = le('pipeline/barranco.py'), marca = /já rodou|ja_rodou|marca|exists/.test(bar), linhas = gerar.split('\n'), ib = linhas.findIndex(l => /build\.py/.test(l)), ir = linhas.findIndex(l => /barranco\.py/.test(l)), so = linhas.filter(l => /barranco\.py/.test(l)).length;
  diz('LATENT', 'O6', marca ? true : ib >= 0 && ir > ib && so === 1 ? 'LATENT' : false, `barranco.py não marca que rodou; gerar.sh o chama ${so} vez depois de build.py, então a repetição só vem de quem roda à mão`); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
