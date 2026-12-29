import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const stripNotes = t => t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).join('\n');

export function contract(root) {
  const read = f => fs.readFileSync(path.join(root, f), 'utf8'), names = /const NOMES: .*$/m.exec(read('blood/jogo/frota.blood'))?.[0], roads = JSON.parse(read('game/blood/mundo.json')).roads;
  if (!names || !roads?.length) throw Error('contrato.mjs: could not find NOMES in blood/jogo/frota.blood or roads in game/blood/mundo.json. If they moved, point to the new place');
  const bits = [['blood/jogo/destroco.blood', /^pub const \w+: u32 = 1 << \d+.*$/gm, 8], ['blood/README.md', /^- `k[ab]`: .*$|^.*`lata`: oito partes de 3 bits.*$/gm, 3]].flatMap(([f, r, n]) => { const l = read(f).match(r) ?? []; if (l.length < n) throw Error(`contrato.mjs: the bit map in ${f} moved. Point to the new place`); return l; });
  const parts = [...['servidor/src/sala.js', 'blood/jogo/rede.blood', 'blood/jogo/lugares.blood', 'blood/jogo/marcos.blood', 'blood/regras/posse.blood'].map(f => stripNotes(read(f))), names, ...bits, JSON.stringify(roads)];
  return parseInt(createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 8), 16);
}
