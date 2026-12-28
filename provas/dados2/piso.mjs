// Prova sobre game/blood/pele.bin e game/blood/piso/*.bin, como Piso.le, Piso.comeca, cantos e pontos_do_piso (blood/jogo/piso.blood) os leem.
// Os blocos do sul vieram de outra passada do gerador com o zero do mundo 2048 m mais ao sul (pipeline/blood/emenda_sul.mjs): aqui se vê se
// cada bloco caiu no pedaço certo e se o que ele desenha está dentro da caixa que o jogo usa para decidir quando montá-lo.
// Uso: node provas/dados2/piso.mjs [--muta]  (--muta estraga uma cópia na memória: muda a caixa de um bloco, desloca um bloco no pedaço, troca um índice, encurta um pedaço, põe um poste pela metade e um pedaço sem arquivo)
import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), G = RAIZ + 'game/blood/', MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8'), k_ = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k_('X0'), Z0 = k_('Z0'), LX = k_('LADO_X'), LZ = k_('LADO_Z');
// a regra dos pedaços é a de pipeline/blood/reparte.py, a última que os separa: primeiro o que a abertura espera, depois por vizinhança de 768 m
const reparte = fs.readFileSync(RAIZ + 'pipeline/blood/reparte.py', 'utf8'), XI = +reparte.match(/X, Z = ([-\d.]+), ([-\d.]+)/)[1], ZI = +reparte.match(/X, Z = ([-\d.]+), ([-\d.]+)/)[2], FOLGA = +reparte.match(/FOLGA = ([\d.]+)/)[1];
const VIZ = +reparte.match(/\(c\[0\] \+ c\[1\]\) \/\/ (\d+), \(c\[4\] \+ c\[5\]\) \/\/ \d+, d$/m)[1];
const ATE = [...fs.readFileSync(RAIZ + 'blood/jogo/pele.blood', 'utf8').matchAll(/=> Couro \{ ate: ([\d.]+)/g)].map(m => +m[1]), ABRINDO = +fs.readFileSync(RAIZ + 'blood/jogo/piso.blood', 'utf8').match(/const PISO_ABRINDO: f32 = ([\d.]+)/)[1];
const longe = c => Math.hypot(Math.max(c[0] - XI, XI - c[1], 0), Math.max(c[4] - ZI, ZI - c[5], 0));
const grupo = q => longe(q.c) <= (Math.min(ATE[q.k], ABRINDO) + 40) * FOLGA ? 'abertura' : [Math.floor((q.c[0] + q.c[1]) / VIZ), Math.floor((q.c[4] + q.c[5]) / VIZ)].join();

const d = fs.readFileSync(G + 'pele.bin'), n = d.readUInt32LE(0), base = 4 + n; let t = d.subarray(4, base); if (t[0] === 31) t = zlib.gunzipSync(t);
const J = JSON.parse(t), larg = J.larg, partes = [];
for (let p = 0; p < J.partes; p++) partes.push(fs.existsSync(G + `piso/${p}.bin`) ? fs.readFileSync(G + `piso/${p}.bin`) : null);
if (MUTA) { J.blocos[0].c[4] += 900; J.blocos[1].at += 1; partes[J.blocos[2].p] = Buffer.from(partes[J.blocos[2].p]); J.blocos[3].nv -= 1; partes[J.partes - 1] = partes[J.partes - 1].subarray(0, partes[J.partes - 1].length - 1); J.postes.push(0); partes.push(null); }
// P3 a P5 dependem do porte de cantos e pontos_do_piso: valem sobre todos os blocos, mas pelo porte, e por isso dizem TESTED (contrato)
const PORTE = new Set(['P3', 'P4', 'P5']);
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado: PORTE.has(id) && esperado === 'PROVED' ? 'TESTED' : esperado, id, v: v === true ? (PORTE.has(id) ? 'TESTED' : 'PROVED') : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });

// porte de cantos (piso.blood): cada canto diz quanto falta para o próximo ponto novo
function cantos(b, ni) { const f = new Uint32Array(ni); let topo = 0; for (let k = 0; k < ni; k++) { const falta = (b[k] | b[k + ni] << 8 | b[k + ni * 2] << 16 | b[k + ni * 3] << 24) >>> 0; f[k] = (topo - falta) >>> 0; if (falta === 0) topo = (topo + 1) >>> 0; } return { f, topo }; }
// porte de pontos_do_piso: só as três primeiras colunas (o lugar), que é o que aqui se confere; o resto anda igual
function lugar(b, f, nv, L) {
  const de = new Uint32Array(nv * 3); let topo = 0;
  for (let k = 0; k < f.length; k++) { const a = f[k]; if (a !== topo) continue; topo++; if (a === 0) continue; const t = (k / 3) | 0, p = f[t * 3 + (k + 1) % 3], q = f[t * 3 + (k + 2) % 3], i = a * 3, bs = p < a ? p : q < a ? q : a - 1; de[i] = de[i + 1] = de[i + 2] = bs; if (p >= a || q >= a) continue;
    let u = t; for (let s = 0; s < Math.min(t, 32); s++) { u--; const x = f[u * 3], y = f[u * 3 + 1], z = f[u * 3 + 2]; if ((x !== p && y !== p && z !== p) || (x !== q && y !== q && z !== q)) continue; const o = x !== p && x !== q ? x : y !== p && y !== q ? y : z; if (o === p || o === q) continue; de[i + 1] = q; de[i + 2] = o; break; } }
  const v = new Uint32Array(nv * 7); let at = f.length * 4;
  for (let c = 0; c < 7; c++) { const w = L[c]; if (!w) continue; const bits = w * 8, so = w === 4 ? 0xffffffff : (1 << bits) - 1;
    for (let s = 0; s < 4 / w; s++) { const sobe = s * bits; for (let k = 0; k < nv; k++) { let e = 0; for (let m = 0; m < w; m++) e = (e | b[at + k + m * nv] << (m * 8)) >>> 0; e = ((e >>> 1) ^ (0 - (e & 1))) >>> 0;
      if (k > 0) e = (e + (v[de[k * 3] * 7 + c] >>> sobe) + (v[de[k * 3 + 1] * 7 + c] >>> sobe) - (v[de[k * 3 + 2] * 7 + c] >>> sobe)) >>> 0; v[k * 7 + c] = (v[k * 7 + c] | ((e & so) << sobe)) >>> 0; } at += w * nv; } }
  return { v, fim: at };
}

const fora = { arq: [], abre: [], curto: [], indice: [], topo: [], sobra: [], caixa: [], pedaco: [], mundo: [], tipo: [] }; const usado = partes.map(p => p ? new Uint8Array(p.length) : null);
let pior = 0; const pedacos = [];
J.blocos.forEach((q, i) => {
  if (q.k * 7 + 7 > larg.length) return fora.tipo.push(`${i}: k ${q.k}`);
  const P = partes[q.p]; if (!P || q.at + q.t > P.length) return fora.arq.push(`${i}: pedaço ${q.p} [${q.at}, ${q.at + q.t})`);
  usado[q.p].fill(1, q.at, q.at + q.t);
  let b; try { b = abre(P.subarray(q.at, q.at + q.t)).d; } catch (e) { return fora.abre.push(`${i}: ${e.message.slice(0, 30)}`); }
  const L = larg.slice(q.k * 7, q.k * 7 + 7), col = L.filter(w => w > 0).length; if (b.length < (q.ni + col * q.nv) * 4) return fora.curto.push(`${i}: ${b.length} bytes`);
  const { f, topo } = cantos(b, q.ni); if (topo !== q.nv) fora.topo.push(`${i}: ${topo} pontos novos, nv ${q.nv}`);
  for (let k = 0; k < q.ni; k++) if (f[k] >= q.nv) { fora.indice.push(`${i}: índice ${f[k]} de ${q.nv}`); break; }
  const { v, fim } = lugar(b, f, q.nv, L); if (fim !== b.length) fora.sobra.push(`${i}: lê ${fim} de ${b.length}`);
  const [x0, x1, y0, y1, z0, z1] = q.c; let m = 0;
  for (let k = 0; k < q.nv; k++) { const x = (v[k * 7] | 0) / 1024, y = (v[k * 7 + 1] | 0) / 1024, z = (v[k * 7 + 2] | 0) / 1024; m = Math.max(m, x0 - x, x - x1, y0 - y, y - y1, z0 - z, z - z1);
    if (!(x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ)) { fora.mundo.push(`${i}: (${x}, ${z})`); break; } }
  pior = Math.max(pior, m); if (m > 1) fora.caixa.push(`${i}: sai ${m.toFixed(1)} m da caixa`);
  (pedacos[q.p] ||= new Set()).add(grupo(q));
});
// P0 o índice é do tamanho certo, e há um arquivo para cada pedaço
{ const r = []; partes.forEach((p, k) => { if (!p) r.push(`piso/${k}.bin falta`); }); const ha = fs.readdirSync(G + 'piso').filter(f => !/^\d+\.bin$/.test(f) || +f.split('.')[0] >= J.partes); r.push(...ha.map(f => `piso/${f} sobra`));
  diz('PROVED', 'P0', !r.length, `pele.bin diz ${J.partes} pedaços e piso/ tem exatamente 0..${J.partes - 1}`, r); }
diz('PROVED', 'P1', !fora.arq.length && !fora.tipo.length, `os ${J.blocos.length} blocos têm material com largura em larg e caem inteiros dentro do pedaço deles`, [...fora.tipo, ...fora.arq]);
diz('PROVED', 'P2', !fora.abre.length && !fora.curto.length, 'todo bloco abre e tem os bytes que Piso.comeca cobra', [...fora.abre, ...fora.curto]);
diz('PROVED', 'P3', !fora.topo.length && !fora.indice.length, 'em todo bloco os cantos trazem exatamente nv pontos novos e nenhum índice passa de nv', [...fora.topo, ...fora.indice]);
diz('PROVED', 'P4', !fora.sobra.length, 'pontos_do_piso lê cada bloco até o último byte, sem sobra', fora.sobra);
diz('PROVED', 'P5', !fora.mundo.length && !fora.caixa.length, `todo ponto de todo bloco está dentro do mundo e a menos de 1 m da caixa do bloco (pior: ${pior.toFixed(3)} m)`, [...fora.mundo, ...fora.caixa]);
// P6 cada pedaço é de um grupo só de reparte.py, e os da abertura vêm primeiro: bloco num pedaço alheio só é pedido quando se chega perto do outro
{ const r = []; let viu = false, fimAbre = 0; pedacos.forEach((s, k) => { if (!s) return; if (s.size > 1) r.push(`${k}: ${[...s].join(' | ')}`); if (s.has('abertura')) { if (viu) r.push(`${k}: abertura depois de outro`); fimAbre = k + 1; } else viu = true; });
  diz('PROVED', 'P6', !r.length, `cada arquivo de piso/ guarda blocos de um grupo só de reparte.py, e os ${fimAbre} da abertura vêm primeiro`, r); }
// P7 os bytes de cada pedaço são todos de algum bloco
{ const r = []; usado.forEach((u, k) => { if (!u) return; const s = u.indexOf(0); if (s >= 0) r.push(`${k}: byte ${s} de ${u.length} sem bloco`); }); diz('PROVED', 'P7', !r.length, 'nenhum pedaço tem byte que bloco nenhum lê', r); }
// P8 o corpo de pele.bin é todo dos mapas, e os postes vêm de seis em seis, dentro do mundo
{ const r = []; let fim = 0; for (const m of Object.values(J.mapas)) for (const q of m.l || [m]) fim = Math.max(fim, q.at + q.t); if (fim !== d.length - base) r.push(`mapas até ${fim}, corpo ${d.length - base}`);
  if (J.postes.length % 6) r.push(`${J.postes.length} números de poste`); for (let k = 0; k + 5 < J.postes.length; k += 6) { const [x, , z] = J.postes.slice(k, k + 3); if (!(x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ)) { r.push(`poste ${k / 6}: (${x}, ${z})`); break; } }
  for (const [nome, m] of Object.entries(J.mapas)) if (m.w) { const b = abre(d.subarray(base + m.at, base + m.at + m.t)).d; if (b.length !== m.w * m.h * m.c) r.push(`${nome}: ${b.length} bytes, w*h*c = ${m.w * m.h * m.c}`); }
  diz('PROVED', 'P8', !r.length, 'os mapas cobrem o corpo de pele.bin até o fim, cada um com w*h*c bytes, e os postes são de seis números dentro do mundo', r); }

// P9 os pedaços de piso que a página pede antes de abrir (CEDO em game/blood/somas.js, de cedo.json) são todos da abertura: depois de reparte.py
// renumerar os pedaços, um número velho ali traria um pedaço longe e deixaria o de perto para depois
{ const abre_ = new Set(J.blocos.filter(q => grupo(q) === 'abertura').map(q => q.p)), cedo = [...fs.readFileSync(G + 'somas.js', 'utf8').matchAll(/[|;"]piso\/(\d+)\.bin/g)].map(m => +m[1]);
  if (MUTA) cedo.push(J.partes - 1);
  const r = cedo.filter(k => !abre_.has(k)).map(k => `piso/${k}.bin`); diz('PROVED', 'P9', !r.length && cedo.length > 0, `os ${cedo.length} pedaços de piso de CEDO estão entre os ${abre_.size} que a abertura espera`, r); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
