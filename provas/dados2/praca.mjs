import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const { PLANTA } = await import(RAIZ + 'pipeline/gerador/js/praca_planta.js');
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.slice(0, 4).join('; ')})` : '') });
const den = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const [xi, zi, xj, zj] = [p[i], p[i + 1], p[j], p[j + 1]]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
let w = fs.readFileSync(RAIZ + 'game/data/world.json'); if (w[0] === 31) w = zlib.gunzipSync(w); const W = JSON.parse(w);
const AV = fs.readFileSync(RAIZ + 'blood/jogo/avulsas.blood', 'utf8'), [, ax, az, ar] = AV.match(/hip\(x \+ ([\d.]+), z - ([\d.]+)\) < ([\d.]+) \{ continue \}/).map(Number);
const UM = fs.readFileSync(RAIZ + 'blood/jogo/quadro.blood', 'utf8').match(/let um: \[f32; 8\] = \[([^\]]*)\]/)[1].split(',').map(Number);
const cantos = b => { const [x, z] = b[3], c = Math.cos(b[4]), s = Math.sin(b[4]); return b[7] || !(b[8]?.length >= 8) ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => [x + c * b[5] * i - s * b[6] * j, z + s * b[5] * i + c * b[6] * j]) : b[8]; };
const furos = PLANTA.verde.flatMap((p, k) => p.slice(1).map(f => [k, f]));
if (MUTA) { UM[4] += Math.PI; furos.push([0, furos[0][1].map((v, i) => i % 2 ? v : v + 500)]); }

const dono = furos.map(([k, f]) => { let x = 0, z = 0; for (let i = 0; i < f.length; i += 2) { x += f[i]; z += f[i + 1]; } x /= f.length / 2; z /= f.length / 2; const i = W.bld.findIndex(b => den(cantos(b), x, z)); return { k, f, x, z, i, b: W.bld[i] }; });
diz('PROVED', 'H0', dono.length > 0 && dono.every(d => d.b), `${dono.length} furo(s) na planta, e o meio de cada um cai numa construção de world.json`, dono.map(d => `canteiro ${d.k}: (${d.x.toFixed(1)}, ${d.z.toFixed(1)}) na construção ${d.i}, ${(d.b?.[5] * 2).toFixed(1)} x ${(d.b?.[6] * 2).toFixed(1)} m`));
diz('PROVED', 'H1', dono.every(d => d.b && Math.hypot(d.b[3][0] + ax, d.b[3][1] - az) < ar), `as construções dos furos estão a menos de ${ar} m de (-${ax}, ${az}), onde avulsas.blood pula tudo por ser da igreja`, dono.map(d => d.b ? `${Math.hypot(d.b[3][0] + ax, d.b[3][1] - az).toFixed(1)} m` : '-'));
{ const d = abre(fs.readFileSync(RAIZ + 'game/arv/m/igreja.bin')).d, n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), b = d.subarray(28 + n), c = Math.cos(UM[4]), s = Math.sin(UM[4]), conta = dono.map(() => 0);
  for (const m of J.meshes) for (const p of m.primitives) { const a = J.accessors[p.attributes.POSITION], v = J.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), st = v.byteStride || 12;
    for (let i = 0; i < a.count; i++) { const x = b.readFloatLE(o + i * st), z = b.readFloatLE(o + i * st + 8), X = UM[0] + c * x + s * z, Z = UM[2] + c * z - s * x; dono.forEach((q, k) => { if (den(q.f, X, Z)) conta[k]++; }); } }
  diz('PROVED', 'H2', conta.every(k => k > 100), 'o modelo da igreja tem mais de 100 pontos dentro de cada furo: o furo é a planta de um anexo que a igreja desenha', conta.map((k, i) => `canteiro ${dono[i].k}: ${k} pontos`)); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
