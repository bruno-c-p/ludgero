// Prova sobre os números de camada das fotos de material: a camada k é o k-ésimo de CAMADAS em pipeline/materiais.py, que grava game/mat/kk.webp
// e uma linha de game/mat/mat.json (nome, largura, altura, cor média). Os programas leem a camada pelo número: as tabelas MS/MC de pele.blood
// (gravado por pele_glsl.mjs), MS_/MC_ e TIRA/ESC/MED de sombreado.blood (escritas à mão) e os esc_(k) e vec3(..., k.) soltos no texto.
// Uso: node provas/dados2/camadas.mjs [--muta]  (--muta troca a ordem de duas camadas em mat.json, para ver cada linha falhar)
import fs from 'fs'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const PY = fs.readFileSync(RAIZ + 'pipeline/materiais.py', 'utf8'), MAT = JSON.parse(fs.readFileSync(RAIZ + 'game/mat/mat.json', 'utf8'));
const SOMB = fs.readFileSync(RAIZ + 'blood/jogo/sombreado.blood', 'utf8'), PELE = fs.readFileSync(RAIZ + 'blood/jogo/pele.blood', 'utf8'), JOGO = fs.readFileSync(RAIZ + 'blood/jogo/jogo.blood', 'utf8');
const CAM = [...PY.match(/CAMADAS = \[([\s\S]*?)\n\]/)[1].matchAll(/\('([^']+)', (?:'[^']*'|\d+), ([\d.]+), ([\d.]+)\)/g)].map(m => [m[1], +m[2], +m[3]]);
if (MUTA) { [MAT[15], MAT[22]] = [MAT[22], MAT[15]]; }
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const nums = s => s.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number);
const v2 = (t, nome) => { const m = t.match(new RegExp(`const vec2 ${nome}\\[(\\d+)\\]=vec2\\[\\]\\((.*?)\\);`)); return [+m[1], [...m[2].matchAll(/vec2\(([^)]*)\)/g)].map(x => nums(x[1]))]; };
const v3 = (t, nome) => { const m = t.match(new RegExp(`const vec3 ${nome}\\[(\\d+)\\]=vec3\\[(?:\\d+)?\\]\\((.*?)\\);`)); return [+m[1], [...m[2].matchAll(/vec3\(([^)]*)\)/g)].map(x => { const v = nums(x[1]); return v.length === 1 ? [v[0], v[0], v[0]] : v; })]; };
const perto = (a, b, e) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e);

// L0 mat.json é CAMADAS na mesma ordem, e o jogo pede e guarda exatamente essas camadas
{ const r = []; if (MAT.length !== CAM.length) r.push(`mat.json ${MAT.length}, CAMADAS ${CAM.length}`); CAM.forEach(([n, w, h], k) => { if (!MAT[k] || MAT[k][0] !== n || MAT[k][1] !== w || MAT[k][2] !== h) r.push(`${k}: ${n} / ${MAT[k]?.[0]}`); });
  const ate = +JOGO.match(/if id >= 500 && id < (\d+) \{ j\.p\.guarda_material/)[1] - 500; if (ate !== CAM.length) r.push(`jogo.blood guarda ${ate} camadas`);
  for (const p of ['m', 'c']) for (let k = 0; k < CAM.length; k++) if (!fs.existsSync(RAIZ + `game/mat/${p}/${String(k).padStart(2, '0')}.webp`)) r.push(`mat/${p}/${k}.webp falta`);
  diz('PROVED', 'L0', !r.length, `mat.json tem as ${CAM.length} camadas de CAMADAS na mesma ordem, com foto em mat/m e mat/c, e jogo.blood guarda as ${CAM.length}`, r); }
// L1 MS (pele.blood) e MS_ (sombreado.blood) são 1/largura e 1/altura de cada camada
for (const [id, t, nome] of [['L1', PELE, 'MS'], ['L2', SOMB, 'MS_']]) { const [n, l] = v2(t, nome), r = []; if (n !== MAT.length) r.push(`${n} entradas`); l.forEach((v, k) => { if (MAT[k] && !perto(v, [1 / MAT[k][1], 1 / MAT[k][2]], 6e-5)) r.push(`${k} ${MAT[k][0]}: (${v}) e 1/(${MAT[k][1]}, ${MAT[k][2]})`); });
  diz('PROVED', id, !r.length, `${nome} tem ${MAT.length} entradas, cada uma 1/largura e 1/altura da camada de mesmo número`, r); }
// L3 MC (pele.blood) e MC_ (sombreado.blood) são a cor média de cada camada
for (const [id, t, nome] of [['L3', PELE, 'MC'], ['L4', SOMB, 'MC_']]) { const [n, l] = v3(t, nome), r = []; if (n !== MAT.length) r.push(`${n} entradas`); l.forEach((v, k) => { if (MAT[k] && !perto(v, MAT[k].slice(3, 6), 6e-5)) r.push(`${k} ${MAT[k][0]}`); });
  diz('PROVED', id, !r.length, `${nome} tem a cor média de cada camada de mesmo número`, r); }
// L5 MATERIAIS: ESC[k] e MED[k] são a largura e a cor média (com três casas) da camada TIRA[k]; le(k, u) divide u por ESC[k] nos dois eixos,
// então a camada também tem de ser quadrada. Tira errada que nenhum le() lê é LATENT
{ const t = SOMB.match(/const int TIRA\[(\d+)\]=int\[\d+\]\(([^)]*)\)/), TIRA = nums(t[2]), ESC = nums(SOMB.match(/const float ESC\[\d+\]=float\[\d+\]\(([^)]*)\)/)[1]), [, MED] = v3(SOMB, 'MED'), r = [], errada = new Set();
  const lidas = new Set([...SOMB.matchAll(/[^a-z_]le\(([^,]*),/g)].flatMap(m => (m[1].match(/\d+(?=[:,)]|$)/g) || []).map(Number)).filter(k => k < TIRA.length));
  TIRA.forEach((c, k) => { const m = MAT[c]; if (!m) { errada.add(k); return r.push(`TIRA ${k} = ${c}`); } if (Math.abs(ESC[k] - m[1]) > 1e-6 || m[1] !== m[2]) { errada.add(k); r.push(`${k} → ${c} ${m[0]}: ESC ${ESC[k]}, ${m[1]} x ${m[2]} m`); } if (!perto(MED[k], m.slice(3, 6), .0011)) { errada.add(k); r.push(`${k} → ${c} ${m[0]}: MED ${MED[k]}, média ${m.slice(3, 6)}`); } });
  const lida = [...errada].filter(k => lidas.has(k));
  diz('LATENT', 'L5', !errada.size ? true : lida.length ? false : 'LATENT', `as ${TIRA.length} tiras de MATERIAIS têm em ESC e MED a largura e a cor média de uma camada quadrada; os programas leem as tiras ${[...lidas].sort((a, b) => a - b).join(', ')}`, r); }
// L6 os números soltos no texto apontam a camada que o comentário ou o desenho diz (lidos à mão; a tabela abaixo é o que se espera)
{ const ESPERA = [[SOMB, /k<2\)\{w=vU\*1\.6\+vS\*7\.;esc_\((\d+),/, 'metal'], [SOMB, /else if\(k==2\)\{[^}]*?esc_\((\d+),/, 'concreto'], [SOMB, /else if\(k==4\)\{[^}]*?esc_\((\d+),w\)/, 'madeira'], [SOMB, /esc_\((\d+),w\*1\.3\)/, 'madeira pintada'], [SOMB, /else if\(k==10\)\{[^}]*?esc_\((\d+),/, 'concreto'], [PELE, /uPm,vec3\(p\*MS\[(\d+)\],\d+\.\)\)\.rgb\*vec3\(\.66,\.66,\.46\)/, 'grama'], [PELE, /uPm,vec3\(fp\*MS\[(\d+)\]/, 'folhas']];
  const r = []; for (const [t, re, nome] of ESPERA) { const m = t.match(re); if (!m) { r.push(`não achei ${re}`); continue; } if (MAT[+m[1]]?.[0] !== nome) r.push(`${m[1]} é ${MAT[+m[1]]?.[0]}, esperava ${nome}`); }
  diz('PROVED', 'L6', !r.length, `os ${ESPERA.length} números de camada lidos à mão (metal, concreto, madeira, madeira pintada, poste caiado, grama, folhas) apontam a camada certa`, r); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
