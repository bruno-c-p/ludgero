// O número da versão da sala sai daqui, e ninguém escreve à mão: é a soma de tudo em que dois jogadores e o servidor têm que concordar.
// Não é só o formato das mensagens: carro viaja pelo lugar em NOMES e carro estacionado pelo número da rua ou da vaga, e mudar a ordem troca um pelo outro.
// Dado novo que viaja como número, ou regra nova que os dois lados aplicam, entra na lista aqui embaixo.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto';
const semNotas = t => t.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).join('\n');

export function contrato(raiz) {
  const le = f => fs.readFileSync(path.join(raiz, f), 'utf8'), nomes = /const NOMES: .*$/m.exec(le('blood/jogo/frota.blood'))?.[0], ruas = JSON.parse(le('game/blood/mundo.json')).roads;
  if (!nomes || !ruas?.length) throw Error('contrato.mjs: não achei NOMES em blood/jogo/frota.blood ou roads em game/blood/mundo.json. Se mudaram de lugar, aponta para o novo');
  // o estrago e as peças da oficina viajam como números, e o que cada bit quer dizer só está escrito nestas linhas
  const bits = [['destroco', /^(\/\/ lata:|pub const \w+: u32 = 1 << \d+).*$/gm, 9], ['oficina', /^\/\/\/ k[ab]:.*$/gm, 2]].flatMap(([f, r, n]) => { const l = le(`blood/jogo/${f}.blood`).match(r) ?? []; if (l.length < n) throw Error(`contrato.mjs: o mapa dos bits de blood/jogo/${f}.blood mudou de lugar. Aponta para o novo`); return l; });
  const partes = [...['servidor/src/sala.js', 'blood/jogo/rede.blood', 'blood/jogo/lugares.blood', 'blood/jogo/marcos.blood', 'blood/regras/posse.blood'].map(f => semNotas(le(f))), nomes, ...bits, JSON.stringify(ruas)];
  return parseInt(createHash('sha256').update(JSON.stringify(partes)).digest('hex').slice(0, 8), 16);
}
