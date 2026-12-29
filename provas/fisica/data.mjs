import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PEOPLE = process.argv[2] || path.resolve(HERE, '../../game/gente/gente.bin');
const FOLDER = process.argv[3] || path.resolve(HERE, '../../blood/jogo');
const read = f => fs.readFileSync(path.join(FOLDER, f), 'utf8');
let bad = false;
const report = (expected, found, id, claim) => { console.log(`${found} ${id} ${claim}`); if (found !== expected) bad = true; };

{
  const b = zlib.gunzipSync(fs.readFileSync(PEOPLE)), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n));
  const BONES = +/pub const OSSOS: u64 = (\d+)/.exec(read('gente.blood'))[1];
  const QUEUE = +/let fila: \[u64; (\d+)\]/.exec(read('passo.blood'))[1];
  const parent = J.pai;
  let ok = parent.length === BONES && parent[0] < 0, deepest = 0;
  for (let k = 1; k < parent.length; k++) {
    if (!(Number.isInteger(parent[k]) && parent[k] >= 0 && parent[k] < k)) ok = false;
    let d = 0; for (let q = k; q > 0 && d <= parent.length; q = parent[q]) d++;
    deepest = Math.max(deepest, d);
  }
  ok = ok && deepest <= QUEUE;
  report('PROVED', ok ? 'PROVED' : 'REFUTED', 'FIS07', `the skeleton has ${parent.length} bones, each parent comes before the child and the deepest chain has ${deepest} bones, so ate_osso ends and fits in the queue of ${QUEUE}`);
  const acts = J.ac, byName = Object.fromEntries(acts.map(a => [a.nome, a]));
  const FROM_FLOOR = JSON.parse(/const DO_CHAO: \[f32; 2\] = (\[[^\]]*\])/.exec(read('levanta.blood'))[1]);
  const good = acts.every(a => Number.isInteger(a.n) && a.n >= 1 && a.fps > 0 && a.hq > 0) && byName.costas?.n > FROM_FLOOR[0] && byName.brucos?.n > FROM_FLOOR[1];
  report('PROVED', good ? 'PROVED' : 'REFUTED', 'FIS08', `the ${acts.length} captured acts have n >= 1, fps > 0 and hq > 0, and getting up from the back and from the front has frame ${FROM_FLOOR.join(' and ')} that levanta.blood reads`);
  const cycles = Object.entries(J.cl), WALKING = ['devagar', 'anda', 'anda2', 'rapido', 'corre'], valid = L => L.length > 0 && L.every(([k, c]) => Number.isInteger(c.n) && c.n >= 1 && c.fps > 0 && c.hq > 0 && (!WALKING.includes(k.slice(2)) || c.v > 0));
  report('PROVED', valid(cycles) && !valid([['f_parado', { n: 0, fps: 30, hq: 1 }]]) && !valid([['f_anda', { n: 9, fps: 30, hq: 1, v: 0 }]]) ? 'PROVED' : 'REFUTED', 'FIS09', `the ${cycles.length} body cycles have n >= 1, fps > 0 and hq > 0, and the walking ones have speed above zero`);
}

{
  const table = (file, name) => {
    const m = new RegExp(`const ${name}: [^=]+= (\\[.*\\])\\s*$`, 'm').exec(read(file));
    return JSON.parse(m[1].replace(/\(/g, '[').replace(/\)/g, ']').replace(/f32/g, ''));
  };
  const increases = l => l.every((x, i) => i === 0 || x[0] > l[i - 1][0]);
  const T = [['equilibrio.blood', 'CURVA_MOTO'], ['equilibrio.blood', 'CURVA_BICI'], ['atleta.blood', 'ALVO_G']].map(([a, n]) => [n, table(a, n)]);
  const ok = T.every(([, l]) => l.length >= 2 && increases(l));
  report('PROVED', ok ? 'PROVED' : 'REFUTED', 'FIS06', `${T.map(([n, l]) => `${n} (${l.map(x => x[0]).join(' < ')})`).join(', ')} increase strictly, so no interpolation divides by zero`);
}
process.exit(bad ? 1 : 0);
