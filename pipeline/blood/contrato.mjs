import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const semNotas = t => t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).join('\n');

export function contrato(raiz) {
  const le = f => fs.readFileSync(path.join(raiz, f), 'utf8'), nomes = /const NOMES: .*$/m.exec(le('blood/jogo/frota.blood'))?.[0], ruas = JSON.parse(le('game/blood/mundo.json')).roads;
  if (!nomes || !ruas?.length) throw Error('contrato.mjs: não achei NOMES em blood/jogo/frota.blood ou roads em game/blood/mundo.json. Se mudaram de lugar, aponta para o novo');
  const bits = [['blood/jogo/destroco.blood', /^pub const \w+: u32 = 1 << \d+.*$/gm, 8], ['blood/README.md', /^- `k[ab]`: .*$|^.*`lata`: oito partes de 3 bits.*$/gm, 3]].flatMap(([f, r, n]) => { const l = le(f).match(r) ?? []; if (l.length < n) throw Error(`contrato.mjs: o mapa dos bits em ${f} mudou de lugar. Aponta para o novo`); return l; });
  const partes = [...['servidor/src/sala.js', 'blood/jogo/rede.blood', 'blood/jogo/lugares.blood', 'blood/jogo/marcos.blood', 'blood/regras/posse.blood'].map(f => semNotas(le(f))), nomes, ...bits, JSON.stringify(ruas)];
  return parseInt(createHash('sha256').update(JSON.stringify(partes)).digest('hex').slice(0, 8), 16);
}
