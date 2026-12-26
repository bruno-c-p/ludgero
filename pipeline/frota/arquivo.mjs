// Grava um veículo em dois arquivos: game/data/frota/<nome>.bin, o que se vê da rua, e <nome>.perto.bin, o detalhe e o interior, que o jogo só baixa quando alguém chega perto.
//   node pipeline/frota/arquivo.mjs nome.bin ...   parte em dois um arquivo antigo; o que já está partido é regravado no formato de agora
// O peso máximo de cada veículo está em LIMITE e é cobrado aqui, na hora de assar, e em confere.mjs.
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url'; import { aperta, desaperta } from '../aperta.mjs';
export const PASTA = new URL('../../game/data/frota/', import.meta.url);
// triângulos (mil) de tudo junto, da malha do meio e da de longe; arquivo em MB: o da rua e os dois somados. São os maiores que já temos, arredondados
export const LIMITE = { carro: { tudo: 306, meio: 33, longe: 4.5, rua: .75, soma: 2.4 }, moto: { tudo: 112, meio: 21, longe: 3, rua: .35, soma: .8 } };
export const daRua = nome => !nome.endsWith('0') && !['roda0t', 'pezinho'].includes(nome); // o resto só aparece de perto
const E = Math.fround(1 / 32767), oito = v => Math.trunc(Math.fround(Math.fround(v * E) * 127)), cheio = v => Math.sign(v) * Math.min(32767, Math.ceil(Math.abs(v) * 32767 / 127) + 1);
// Com J.leve, as direções têm 3 bytes por ponto (o jogo só usa 8 bits de cada uma; 0,0,0 é ponto sem direção) e cada índice guarda quantos pontos ficou
// atrás do maior já visto, somado em sequência, porque aperta() grava diferenças. `le` devolve sempre o formato cheio, que é o que o resto da pasta usa.
export function le(arq) {
  let b = gunzipSync(readFileSync(new URL(arq, PASTA))); if (b.toString('latin1', 0, 4) === 'PLN1') b = desaperta(b);
  const n = b.readUInt32LE(0), { leve, ...J } = JSON.parse(b.subarray(4, 4 + n)); let corpo = b.subarray(4 + n); if (!leve) return { J, corpo };
  const bl = []; let o = 0; J.pecas = J.pecas.map(q => {
    const r = { ...q }, w = q.n < 65536 ? 2 : 4, no = Buffer.alloc(q.n * 8), ix = Buffer.alloc(q.ni * w); for (let i = 0; i < q.n; i++) for (let k = 0; k < 3; k++) no.writeInt16LE(cheio(corpo.readInt8(q.q + i * 3 + k)), i * 8 + k * 2);
    for (let i = 0, a = 0, t = 0; i < q.ni; i++) { const s = corpo.readUIntLE(q.i + i * w, w), x = t - (s - a + 2 ** (8 * w)) % 2 ** (8 * w); a = s; if (x >= t) t = x + 1; ix.writeUIntLE(x, i * w, w); }
    [corpo.subarray(q.p, q.p + q.n * 8), no, corpo.subarray(q.c, q.c + q.n * 4), corpo.subarray(q.a, q.a + q.n * 4), ix].forEach((c, k) => { r['pqcai'[k]] = o; bl.push(c, Buffer.alloc(-c.length & 3)); o += c.length + 3 & ~3; }); return r;
  }); return { J, corpo: Buffer.concat(bl) };
}
function leves(q, corpo) { // as cinco tabelas de uma peça como vão para o disco
  const w = q.n < 65536 ? 2 : 4, no = Buffer.alloc(q.n * 3), ix = Buffer.alloc(q.ni * w);
  for (let i = 0; i < q.n; i++) { const v = [0, 2, 4].map(k => corpo.readInt16LE(q.q + i * 8 + k)); if (v.reduce((s, x) => s + Math.abs(x * E), 0) >= .0916) v.forEach((x, k) => no.writeInt8(oito(x), i * 3 + k)); }
  for (let i = 0, a = 0, t = 0; i < q.ni; i++) { const x = corpo.readUIntLE(q.i + i * w, w); a = (a + t - x + 2 ** (8 * w)) % 2 ** (8 * w); if (x >= t) t = x + 1; ix.writeUIntLE(a, i * w, w); }
  return [corpo.subarray(q.p, q.p + q.n * 8), no, corpo.subarray(q.c, q.c + q.n * 4), corpo.subarray(q.a, q.a + q.n * 4), ix];
}
function arquivo(J, corpo, pecas, arq) {
  const bl = []; let o = 0; const h = pecas.map(q => { const r = { ...q }; leves(q, corpo).forEach((c, k) => { r['pqcai'[k]] = o; bl.push(c, Buffer.alloc(-c.length & 3)); o += c.length + 3 & ~3; }); return r; });
  const j = Buffer.from(JSON.stringify({ ...J, leve: 1, pecas: h })), f = Buffer.alloc((4 - j.length % 4) % 4, 32), t = Buffer.alloc(4); t.writeUInt32LE(j.length + f.length); const z = aperta(Buffer.concat([t, j, f, ...bl])); writeFileSync(new URL(arq, PASTA), z); return z.length;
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
  const nome = f.split('/').pop().replace(/\.bin$/, ''), { J, corpo } = le(nome + '.bin'); if (nome.endsWith('.perto') || !J.pecas.some(q => q.nome === 'corpo0')) { console.log(nome, (regrava(nome + '.bin', { J, corpo }) / 1e6).toFixed(3), 'MB'); continue; } grava(nome, J, corpo);
}
