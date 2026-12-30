import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { readVehicle } from '../../pipeline/frota/vehicle_file.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), DOORS = ROOT + 'game/blood/portas/', MUTATED = process.argv.includes('--muta');
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const r = { peca: [], palavra: [], porta: [], sai: [], entra: [], lugar: [], lado: [] }; let worst = 0, wrapped = 0, doorPoints = 0, fileCount = 0;

for (const f of fs.readdirSync(DOORS).filter(f => f.endsWith('.bin') && (!MUTATED || f === 'fusca.bin' || f === 'gol.bin')).sort()) {
  fileCount++; let d = fs.readFileSync(DOORS + f); if (d[0] === 31) d = zlib.gunzipSync(d); const m = d.readUInt32LE(0), J = JSON.parse(d.subarray(4, 4 + m)), W = (d.length - 4 - m) / 4, wordAt = i => d.readUInt32LE(4 + m + i * 4);
  const { J: C, body } = readVehicle(f);
  if (MUTATED && f === 'fusca.bin') { J.pecas.capo1 = [0, 0, 0, 0, 0]; const q = C.pecas.find(q => q.nome === 'corpo1'); q.n = 10; q.ni = 3; J.vao[1] -= 1; J.pecas.vidro1[4] += 10 ** 6; }
  if (MUTATED && f === 'gol.bin') { const q = Object.values(J.pecas)[0]; q[4] += 3; }
  const k = C.L / 32767, [z0, z1, y0, y1] = J.vao, used = new Uint8Array(W);
  for (const [name, [rp, rn, rs, rv, ri]] of Object.entries(J.pecas)) {
    const q = C.pecas.find(q => q.nome === name); if (!q) { r.peca.push(`${f} ${name}`); continue; }
    const end = rp + (rn + rs) * 2 + rv * 5 + ri; if (end > W) { r.palavra.push(`${f} ${name}: up to ${end} de ${W}`); continue; } used.fill(1, rp, end);
    const X = i => body.readInt16LE(q.p + i * 8) * k, Y = i => body.readInt16LE(q.p + i * 8 + 2) * k, Z = i => body.readInt16LE(q.p + i * 8 + 4) * k;
    for (let a = 0; a < rn; a++) { const from = wordAt(rp + a * 2), n = wordAt(rp + a * 2 + 1), start = from & 0x3fffffff, s = from >>> 30; doorPoints += n;
      if (start + n > q.n) { r.porta.push(`${f} ${name}: [${start}, ${start + n}) de ${q.n}`); continue; } if (s !== 1 && s !== 2) r.lado.push(`${f} ${name}: side ${s}`);
      for (let i = start; i < start + n; i++) { const sg = s === 1 ? 1 : -1, e = Math.max(.1 - X(i) * sg, z0 - Z(i), Z(i) - z1, y0 - Y(i), Y(i) - y1); worst = Math.max(worst, e); if (e > .35) { r.lugar.push(`${f} ${name} point ${i}: (${X(i).toFixed(2)}, ${Y(i).toFixed(2)}, ${Z(i).toFixed(2)}) side ${s}`); break; } } }
    let t = 0; for (let a = 0; a < rs; a++) { const start = wordAt(rp + (rn + a) * 2), n = wordAt(rp + (rn + a) * 2 + 1); if (start < t || start + n > q.ni / 3) r.sai.push(`${f} ${name}: [${start}, ${start + n}) after ${t}, de ${q.ni / 3}`); t = start + n; }
    if (ri % 3) r.entra.push(`${f} ${name}: ${ri} indices`);
    const pv = rp + (rn + rs) * 2; for (let i = 0; i < ri; i++) { const x = wordAt(pv + rv * 5 + i); if (x < rv) continue; if (x >= 2 ** 32 - q.n) { wrapped++; continue; } r.entra.push(`${f} ${name}: new index ${x} de ${rv}`); break; }
  }
  const s = used.indexOf(0); if (s >= 0) r.palavra.push(`${f}: word ${s} de ${W} without a part`);
}
report('PROVED', 'R0', !r.peca.length, `the parts of the ${fileCount} cutouts exist in the file of the vehicle of the same name`, r.peca);
report('PROVED', 'R1', !r.palavra.length, 'each part fits in the words of the cutout and no word is left over', r.palavra);
report('PROVED', 'R2', !r.porta.length && !r.lado.length, `the door stretches stay within the part's points and say side 1 or 2 (${doorPoints} points)`, [...r.porta, ...r.lado]);
report('PROVED', 'R3', !r.sai.length, 'the triangles that leave come in increasing stretches, without overlap, inside those of the part', r.sai);
report('PROVED', 'R4', !r.entra.length, `the indices that come in arrive three at a time and point to new points of the part` + (wrapped ? `; ${wrapped} point to old points by wrapping around the u32` : ''), r.entra);
report('PROVED', 'R5', !r.lugar.length, `every marked door point is on the door's side and in the opening saved in the cutout, within 35 cm (worst: ${(worst * 100).toFixed(0)} cm): the numbers still point to the door of today's car`, r.lugar);

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
