import fs from 'fs'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), G = RAIZ + 'game/gente/', MUTA = process.argv.includes('--muta');
const res = [], diz = (esperado, id, ok, frase, r = []) => res.push({ esperado, id, v: ok ? 'PROVED' : 'REFUTED', frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });

{ const py = +fs.readFileSync(RAIZ + 'pipeline/musculo.py', 'utf8').match(/^ALCANCE = ([\d.]+)/m)[1];
  let sh = +fs.readFileSync(RAIZ + 'blood/jogo/sombreado.blood', 'utf8').match(/if\(aT>1\.5\)p\+=aX\.xyz\*\(ch\.w\*([\d.]+)\)/)[1]; if (MUTA) sh *= 2;
  diz('PROVED', 'M1', py === sh, `ALCANCE de musculo.py (${py}) é o do VS_GENTE (${sh})`); }

const c = gunzipSync(fs.readFileSync(G + 'gente.bin')), nj = c.readUInt32LE(0), J = JSON.parse(c.subarray(4, 4 + nj)), B = c.subarray(4 + nj);
const solta = (o, n, cc) => { const r = new Array(n * cc), k = n * cc; for (let ci = 0; ci < cc; ci++) { let s = 0; for (let i = 0; i < n; i++) { const z = B[o + ci * n + i] | B[o + k + ci * n + i] << 8; s += (z >> 1) ^ -(z & 1); r[i * cc + ci] = s; } } return r; };

{ const r = [], nomes = fs.readdirSync(G + 'musculo').filter(f => f.endsWith('.bin')).sort();
  if (nomes.length !== J.av.length || nomes.some(f => !(+f.split('.')[0] < J.av.length))) r.push(`arquivos ${nomes.join(' ')} para ${J.av.length} corpos`);
  J.av.forEach((a, k) => {
    if (!fs.existsSync(`${G}musculo/${k}.bin`)) return r.push(`${k} falta`);
    const d = gunzipSync(fs.readFileSync(`${G}musculo/${k}.bin`)), n = d.readUInt32LE(0), tp = solta(a.tp, a.n, 1), quer = [];
    for (let i = 0; i < a.n; i++) if (tp[i] >= 2 && tp[i] <= 4 && !(i && tp[i - 1] >= 2 && tp[i - 1] <= 4)) { let m = i; while (m < a.n && tp[m] >= 2 && tp[m] <= 4) m++; quer.push([i, m - i]); }
    const tem = []; let soma = 0; for (let t = 0; t < n; t++) { tem.push([d.readUInt32LE(4 + t * 8), d.readUInt32LE(8 + t * 8)]); soma += tem.at(-1)[1]; }
    if (MUTA && k === 3) tem.pop();
    if (d.length !== 4 + 8 * n + 16 * soma) r.push(`${k}: ${d.length} bytes, os trechos pedem ${4 + 8 * n + 16 * soma}`);
    if (tem.some(([i, m]) => i + m > a.n)) r.push(`${k}: trecho passa de ${a.n} pontos`);
    if (JSON.stringify(tem) !== JSON.stringify(quer)) r.push(`${k}: ${tem.length} trechos, o gente.bin de hoje tem ${quer.length}`);
  });
  diz('PROVED', 'M2', !r.length, `os ${J.av.length} arquivos de músculo têm o tamanho certo e os mesmos trechos de corpo do gente.bin de hoje`, r); }
{ const r = []; J.av.forEach((a, k) => { const tp = solta(a.tp, a.n, 1), q = solta(a.xi[1], a.xi[0], 1); if (MUTA && k === 0) q.push(tp.findIndex(t => t === 5));
    for (const i of q) if (tp[i] >= 2) { r.push(`${k}: ponto ${i} tipo ${tp[i]}`); break; } });
  diz('PROVED', 'M3', !r.length, 'nenhum ponto com expressão do rosto tem tipo de corpo, mão ou pé', r); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
