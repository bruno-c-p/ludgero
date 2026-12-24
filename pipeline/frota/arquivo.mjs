// Grava um veículo em dois arquivos: game/data/frota/<nome>.bin, o que se vê da rua, e <nome>.perto.bin, o detalhe e o interior, que o jogo só baixa quando alguém chega perto.
//   node pipeline/frota/arquivo.mjs nome.bin ...   parte em dois um arquivo antigo, sem mudar um byte das malhas
// O peso máximo de cada veículo está em LIMITE e é cobrado aqui, na hora de assar, e em confere.mjs.
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url'; import { aperta, desaperta } from '../aperta.mjs';
export const PASTA = new URL('../../game/data/frota/', import.meta.url);
// triângulos (mil) de tudo junto, da malha do meio e da de longe; arquivo em MB: o da rua e os dois somados. São os maiores que já temos, arredondados
export const LIMITE = { carro: { tudo: 306, meio: 33, longe: 4.5, rua: .75, soma: 2.4 }, moto: { tudo: 112, meio: 21, longe: 3, rua: .35, soma: .8 } };
export const daRua = nome => !nome.endsWith('0') && !['roda0t', 'pezinho'].includes(nome); // o resto só aparece de perto
export function le(arq) { let b = gunzipSync(readFileSync(new URL(arq, PASTA))); if (b.toString('latin1', 0, 4) === 'PLN1') b = desaperta(b); const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)); return { J, corpo: b.subarray(4 + n) }; }
const tam = q => [[q.p, q.n * 8], [q.q, q.n * 8], [q.c, q.n * 4], [q.a, q.n * 4], [q.i, q.ni * (q.n < 65536 ? 2 : 4)]];
function arquivo(J, corpo, pecas, arq) {
  const bl = []; let o = 0; const h = pecas.map(q => { const r = { ...q }; tam(q).forEach(([i, n], k) => { const c = Buffer.alloc(n + 3 & ~3); corpo.copy(c, 0, i, i + n); r['pqcai'[k]] = o; bl.push(c); o += c.length; }); return r; });
  const j = Buffer.from(JSON.stringify({ ...J, pecas: h })), f = Buffer.alloc((4 - j.length % 4) % 4, 32), t = Buffer.alloc(4); t.writeUInt32LE(j.length + f.length); const z = aperta(Buffer.concat([t, j, f, ...bl])); writeFileSync(new URL(arq, PASTA), z); return z.length;
}
export const regrava = (arq, { J, corpo }) => arquivo(J, corpo, J.pecas, arq); // o mesmo arquivo depois de mexer em `corpo`, no lugar
export function grava(nome, J, corpo) {
  const { vivo, ...R } = J, a = arquivo(R, corpo, J.pecas.filter(q => daRua(q.nome)), nome + '.bin'), b = arquivo(J, corpo, J.pecas.filter(q => !daRua(q.nome)), nome + '.perto.bin'); console.log(nome, (a / 1e6).toFixed(2), 'MB da rua e', (b / 1e6).toFixed(2), 'MB de perto');
}
export function peso(nome) { // [o que passou do limite], números
  const pc = [nome + '.bin', nome + '.perto.bin'].flatMap(f => le(f).J.pecas), k = pc.some(q => q.nome === 'garfo0') ? 'moto' : 'carro', L = LIMITE[k], tri = r => pc.filter(q => r.test(q.nome)).reduce((s, q) => s + q.ni / 3e3, 0), mb = f => readFileSync(new URL(nome + f, PASTA)).length / 1e6;
  const v = { tudo: tri(/./), meio: tri(/^(inteiro|vidro)1$/), longe: tri(/2$/), rua: mb('.bin'), soma: mb('.bin') + mb('.perto.bin') }; return [Object.keys(L).filter(i => v[i] > L[i]).map(i => `${i} ${v[i].toFixed(2)}, o limite é ${L[i]}`), v];
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const f of process.argv.slice(2)) {
  const nome = f.split('/').pop().replace(/\.bin$/, ''), { J, corpo } = le(nome + '.bin'); if (nome.endsWith('.perto') || !J.pecas.some(q => q.nome === 'corpo0')) { console.log(nome, 'já está partido'); continue; } grava(nome, J, corpo);
}
