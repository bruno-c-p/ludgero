// As listas de números que o jogo manda à página (pagina_relato, pagina_texto) e os campos que a oficina lê: cada .js lê por posição fixa,
// sem nome nem tamanho, então a ordem e o passo de cada lado têm de ser os mesmos. Os tamanhos vêm de uma partida de verdade (banca.mjs).
// Uso: node provas/desenho/relatos.mjs [--muta=ID]
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { banca, roteiro } from './banca.mjs';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

const M = muta({
  R1: ['som.js', 'at += 20)', 'at += 19)'],
  R2: ['relato.blood', 'pub const ESTILHACO: f32 = 21.0', 'pub const ESTILHACO: f32 = 21.0\npub const OUTRO: f32 = 22.0'],
  R3: ['painel.js', 'balas, em, kmh', 'em, balas, kmh'],
  R4: ['ponte.js', 'i += 3) marcas.push', 'i += 2) marcas.push'],
  R5: ['painel.js', '6(t) {', '9(t) {'],
  R6: ['oficina.js', "aro: ['ka', 16, 3]", "aro: ['ka', 16, 4]"],
  R7: ['oficina.js', 'v % 4096 / 4096 * H', 'v % 4095 / 4096 * H'],
  R8: ['oficina.blood', '8 => if v.dano', '9 => if v.dano'],
});
const le = f => M.texto(path.basename(f), readFileSync(path.join(RAIZ, f), 'utf8'));
const SOM = le('game/blood/som.js'), PAINEL = le('game/blood/painel.js'), PONTE = le('game/blood/ponte.js'), OFICINA = le('game/blood/oficina.js');
const RELATO = le('blood/jogo/relato.blood'), JOGO = le('blood/jogo/jogo.blood'), OFI_B = le('blood/jogo/oficina.blood');
const ESPERADO = M.espera({ R1: 'PROVED', R2: 'PROVED', R3: 'PROVED', R4: 'PROVED', R5: 'PROVED', R6: 'PROVED', R7: 'PROVED', R8: 'PROVED' });
const res = [];
const diz = (id, achado, metodo, frase, detalhe = []) => { res.push(ESPERADO[id] === achado); console.log(`${achado === 'PROVED' ? metodo : achado} ${id} ${frase}`); for (const d of detalhe.slice(0, 10)) console.log('   ', d); };

/** Divide `s` nas vírgulas de fora de (), [] e {}. */
const itens = s0 => { const s = s0.replace(/\/\/[^\n]*/g, ''), l = []; let q = 0, de = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if ('([{'.includes(c)) q++; else if (')]}'.includes(c)) q--; else if (c === ',' && !q) { l.push(s.slice(de, i)); de = i + 1; } } l.push(s.slice(de)); return l.map(x => x.replace(/\/\/[^\n]*/g, '').trim()).filter(Boolean); };
/** A lista literal que começa no primeiro `[` depois de `de` em `s`. */
const lista = (s, de) => { const a = s.indexOf('[', de); let q = 0, i = a; for (; i < s.length; i++) { if (s[i] === '[') q++; else if (s[i] === ']' && !--q) break; } return itens(s.slice(a + 1, i)); };

// ---- uma partida, guardando os tamanhos de cada relato ----
const vistos = { 0: [], 1: [], 3: [], 4: [], 5: [] }, textos = new Set();
let B = null;
B = await banca({ celular: 1, qualidade: 1, peso: 2, olho: (n, a, b) => {
  B = b;
  if (n === 'pagina_relato') { const d = Array.from(new Float32Array(b.e.memory.buffer, a[1] >>> 0, a[2] >>> 0)); (vistos[a[0]] ||= []).push(d); }
  if (n === 'pagina_texto') textos.add(a[0]);
} });
const quadros = roteiro(B, { dobra: false });

// R1: relato 0 (som.js le): 32 do quadro, depois 20 por carro, 10 por pessoa e 5 por acontecimento, com as contas em d[20], d[21] e d[22]
{
  const cab = +/let at = (\d+);/.exec(SOM)[1], passos = [...SOM.matchAll(/at \+= (\d+)\)/g)].map(m => +m[1]);
  const cabB = lista(RELATO, RELATO.indexOf('for v in [')).length;
  const porCarro = lista(RELATO, RELATO.indexOf('for q in [', RELATO.indexOf('for i in 0..j.carros.len() {\n        if j.carros[i].num'))).length;
  const porPessoa = lista(RELATO, RELATO.indexOf('for q in [p.id')).length, porPedal = lista(RELATO, RELATO.indexOf('for q in [(v.num + PEDALA)')).length;
  const l = [];
  if (cab !== cabB) l.push(`som.js começa em ${cab}, relato.blood manda ${cabB}`);
  if (passos.join() !== [porCarro, porPessoa, 5].join() || porPedal !== porPessoa) l.push(`som.js anda ${passos.join('/')}, relato.blood manda ${porCarro}/${porPessoa} (pedalando ${porPedal})/5`);
  for (const d of vistos[0]) if (d.length !== cab + passos[0] * d[20] + passos[1] * d[21] + passos[2] * d[22]) { l.push(`quadro com ${d.length} números, as contas davam ${cab + passos[0] * d[20] + passos[1] * d[21] + passos[2] * d[22]}`); break; }
  diz('R1', l.length ? 'REFUTED' : 'PROVED', 'PROVED', `o relato do som tem ${cab} + ${passos.join('/')} por carro/pessoa/acontecimento dos dois lados, e os ${vistos[0].length} relatos da partida têm o tamanho que as contas dão`, l);
}
// R2: ECOS em som.js tem um tratador por constante de relato.blood, de 0 a N-1, sem buraco
{
  const k = [...RELATO.matchAll(/^pub const \w+: f32 = (\d+)\.0$/gm)].map(m => +m[1]).sort((a, b) => a - b);
  const ecos = itens(SOM.slice(SOM.indexOf('const ECOS = [') + 14, SOM.indexOf('];', SOM.indexOf('const ECOS = ['))));
  const l = [];
  if (k.some((x, i) => x !== i)) l.push(`constantes de relato.blood: ${k.join(',')}`);
  if (ecos.length !== k.length) l.push(`ECOS tem ${ecos.length}, relato.blood ${k.length}`);
  for (const d of vistos[0]) { const at = 32 + 20 * d[20] + 10 * d[21]; for (let i = 0; i < d[22]; i++) if (!(d[at + i * 5] >= 0 && d[at + i * 5] < ecos.length && Number.isInteger(d[at + i * 5]))) l.push(`acontecimento ${d[at + i * 5]}`); }
  diz('R2', l.length ? 'REFUTED' : 'PROVED', 'PROVED', `ECOS tem um tratador para cada um dos ${k.length} acontecimentos de relato.blood`, l);
}
// R3: relato 4 (painel.js recebe): a mesma ordem de painel() em jogo.blood. Cada nome de painel.js tem o pedaço de Blood que o enche
{
  const nomes = /const T = performance\.now\(\) \/ 1000, \[([^\]]*)\] = d/.exec(PAINEL)[1].split(',').map(s => s.trim());
  const f = JOGO.slice(JOGO.indexOf('priv fn painel('));
  const a = lista(f, f.indexOf('let q: Vec<f32> = [')), b = lista(f, f.indexOf('for x in [v.vf')), c = lista(f, f.indexOf('for x in [\n'));
  const zeros = /for _ in 0\.\.(\d+)u64 \{ q\.push\(0\.0\) \}/.exec(f);
  const blood = [...a, ...b, ...c];
  // lido nos dois arquivos: o nome de painel.js e um pedaço do que jogo.blood põe naquela posição
  const PAR = { vida: 'l.vida', estrelas: 'l.estrelas', foge: 'l.foge', arma: 'l.arma', balas: 'l.balas', em: 'j.dirige', kmh: 'v.vf * 3.6', marcha: 'v.marcha', giro: 'gira_motor', dano: 'v.dano', tipo: 'BICIS', moto: 'f.moto { 1.0', dentro: 'if dentro { if f.moto', relogio: 'f.relogio', mira: 'apontando', voa: 'dr.est == .Voando', lente: 'dr.filma', alto: 'dr.y - j.m.altura', longe: 'longe_do_drone', rapido: 'dr.vx * dr.vx', fraco: 'dr.fraco', t: 'dr.t', fim: 'etapa', preso: 'PRESO', '': '', nada: 'j.eu.nada', grana: 'j.grana', treina: 'j.treinando()', vezes: 'j.treino.feitas', forma: 'j.forma' };
  const l = [];
  if (nomes.length !== blood.length) l.push(`painel.js lê ${nomes.length}, jogo.blood manda ${blood.length}`);
  if (!zeros || +zeros[1] !== b.length) l.push(`a pé, jogo.blood põe ${zeros?.[1]} zeros no lugar dos ${b.length} do veículo`);
  nomes.forEach((n, i) => { const p = PAR[n]; if (p === undefined) l.push(`${n}: sem par na tabela da prova`); else if (p && !(blood[i] || '').includes(p)) l.push(`posição ${i}: painel.js lê ${n}, jogo.blood põe ${blood[i]}`); });
  for (const d of vistos[4]) if (d.length !== nomes.length) { l.push(`relato 4 com ${d.length} números`); break; }
  diz('R3', l.length ? 'REFUTED' : 'PROVED', 'PROVED', `os ${nomes.length} números do painel estão na mesma ordem em painel.js e em painel() de jogo.blood (${vistos[4].length} relatos vistos)`, l);
}
// R4: relato 5 (marcas): 4 do mapa e 3 por marca, como painel.js marcas e ponte.js onde leem; relato 3 (rota) em pares; relato 1 (árvores) de 3 em 3
{
  const l = [];
  if (!/for \(let i = 4; i < marcas_\.length; i \+= 3\)/.test(PONTE) || !/function marcas\(\[x, z, yaw, k, \.\.\.l\]\)/.test(PAINEL) || !/i \+= 3\) \{ const X = \(l\[i\] - x\) \* k/.test(PAINEL)) l.push('ponte.js ou painel.js mudou o jeito de ler as marcas');
  for (const d of vistos[5]) if (d.length < 4 || (d.length - 4) % 3) l.push(`marcas com ${d.length} números`);
  for (const d of vistos[1] || []) if (d.length % 3) l.push(`árvores com ${d.length} números`);
  for (const d of vistos[3] || []) if (d.length % 2) l.push(`rota com ${d.length} números`);
  // as marcas de entrega também vão de 3 em 3
  const ent = le('blood/jogo/entrega.blood'), m = ent.slice(ent.indexOf('fn Jogo.marcas_da_entrega')); const corpo = m.slice(0, m.indexOf('\n}\n'));
  for (const x of corpo.matchAll(/for v in \[/g)) { const n = lista(corpo, x.index).length; if (n !== 3) l.push(`marcas_da_entrega põe ${n} de uma vez`); }
  diz('R4', [...new Set(l)].length ? 'REFUTED' : 'PROVED', 'TESTED', `marcas vão em 4 + 3 por marca, rota em pares e árvores de 3 em 3 (${vistos[5].length}, ${vistos[3]?.length || 0} e ${vistos[1]?.length || 0} relatos vistos)`, [...new Set(l)]);
}
// R5: cada número de frase que o jogo manda tem quem o leia: ponte.js diga (0, 4 e 13) ou painel.js ditos
{
  const mandados = new Set([...le('blood/jogo/jogo.blood').matchAll(/Pagina\.texto\((\d+),/g), ...le('blood/jogo/comercio.blood').matchAll(/Pagina\.texto\((\d+),/g), ...le('blood/jogo/rede.blood').matchAll(/Pagina\.texto\((\d+),/g)].map(m => +m[1]));
  const ditos = new Set([...PAINEL.slice(PAINEL.indexOf('const ditos = {')).matchAll(/(?:^|[\s,{])(\d+)\(t\)\s*\{/g)].map(m => +m[1]));
  const diga = new Set([...PONTE.slice(PONTE.indexOf('const diga = ')).split('\n')[1].matchAll(/i === (\d+)/g)].map(m => +m[1]));
  const todos = new Set([...mandados, ...textos]);
  const l = [...todos].filter(k => !ditos.has(k) && !diga.has(k)).map(k => `frase ${k} sem leitor`);
  diz('R5', l.length ? 'REFUTED' : 'PROVED', 'PROVED', `as ${todos.size} frases que o jogo manda (${[...todos].sort((a, b) => a - b).join(', ')}) têm leitor na página`, l);
}
// R6: as casas de ka e kb em oficina.js (CASAS) não se cruzam e são as que oficina.blood lê
{
  const C = Function(`return ${/const CASAS = (\{[^\n]*\});/.exec(OFICINA)[1]}`)();
  const l = [];
  for (const w of ['ka', 'kb']) { let usado = 0; for (const [n, [x, de, bits]] of Object.entries(C)) if (x === w) { const m = ((2 ** bits - 1) * 2 ** de); if (de + bits > 32) l.push(`${n} passa de 32 bits`); if (usado & m) l.push(`${n} cruza outra casa`); usado |= m; } }
  const lidas = [...OFI_B.matchAll(/campo\(\w+\.(ka|kb), (\d+), (\d+)\)/g)].map(m => [m[1], +m[2], +m[3]]);
  lidas.push(['kb', 24, 1], ['kb', 25, 1], ['kb', 0, 12], ['kb', 12, 12]); // kb >> 24 & 1, kb >> 25 & 1, kb & 0xFFF, cor_curta(kb >> 12) em oficina.blood
  if (!/v\.kb >> 24 & 1/.test(OFI_B) || !/v\.kb >> 25 & 1/.test(OFI_B) || !/v\.kb & 0xFFF/.test(OFI_B) || !/cor_curta\(v\.kb >> 12\)/.test(OFI_B)) l.push('oficina.blood mudou as leituras diretas de kb');
  if (!/\(v\.kb >> 29\)/.test(RELATO)) l.push('relato.blood não lê o som em kb >> 29');
  for (const [w, de, bits] of lidas) if (!Object.values(C).some(([x, d, b]) => x === w && d === de && b === bits)) l.push(`oficina.blood lê ${w} ${de}+${bits}, oficina.js não tem essa casa`);
  diz('R6', l.length ? 'REFUTED' : 'PROVED', 'PROVED', `as ${Object.keys(C).length} casas de ka/kb não se cruzam e as ${lidas.length} leituras de oficina.blood batem com elas`, l);
}
// R7: jogo_parte manda x * 4096 + y com x e y inteiros de 0 a 4095; oficina.js tira x = floor(v / 4096) e y = v % 4096. Todos os 4096 x 4096 casos
{
  let ruim = 0;
  for (let x = 0; x < 4096; x++) for (let y = 0; y < 4096; y++) { const v = x * 4096 + y; if (Math.floor(v / 4096) !== x || v % 4096 !== y) ruim++; }
  const certo = /melhor = std\.f32\.floor\(sx\)\.to_f64\(\) \* 4096\.0 \+ std\.f32\.floor\(sy\)\.to_f64\(\)/.test(OFI_B) && /limita\(\(cx \/ cw \* 0\.5 \+ 0\.5\) \* 4096\.0, 0\.0, 4095\.0\)/.test(OFI_B) && /x: Math\.floor\(v \/ 4096\) \/ 4096 \* W, y: v % 4096 \/ 4096 \* H/.test(OFICINA);
  diz('R7', ruim || !certo ? 'REFUTED' : 'PROVED', 'PROVED', 'o lugar de cada parte do carro (jogo_parte) volta inteiro: os 16 777 216 pares x, y conferidos', ruim ? [`${ruim} pares errados`] : []);
}
// R8: as chaves de jogo_kit_de que oficina.js lê (1 a 4 e 8) têm braço em kit_de
{
  const k = OFB_KIT(), pedidas = [...new Set([...OFICINA.matchAll(/numero\((\d+)\)/g)].map(m => +m[1]))];
  const l = pedidas.filter(x => !k.has(x)).map(x => `numero(${x}) sem braço`);
  diz('R8', l.length ? 'REFUTED' : 'PROVED', 'PROVED', `as chaves ${pedidas.join(', ')} de jogo_kit_de têm braço em oficina.blood`, l);
}
function OFB_KIT() { const m = OFI_B.slice(OFI_B.indexOf('pub fn kit_de(')), c = m.slice(0, m.indexOf('\n}\n')); return new Set([...c.matchAll(/^\s+(\d+) =>/gm), ...c.matchAll(/k == (\d+)/g)].map(x => +x[1])); }

console.log(`    ${quadros} quadros`);
process.exit(res.every(Boolean) && M.aplicada() ? 0 : 1);
