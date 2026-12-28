// Prova sobre game/blood/portas/<nome>.bin e <nome>.perto.bin, o recorte das portas que parte_pacote e Recorte.peca (blood/jogo/porta.blood)
// leem e que o leitor das peças (modelo.blood:305) aplica sobre a malha de game/data/frota/<nome>.bin. O recorte guarda números de ponto
// e de triângulo da malha do carro: se o carro for regravado depois das portas, eles passam a apontar outros pontos (o mesmo mal de CANTEIRO).
// Uso: node provas/dados2/portas.mjs [--muta]  (--muta estraga cópias na memória para ver cada linha falhar)
import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { le } from '../../pipeline/frota/arquivo.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), PT = RAIZ + 'game/blood/portas/', MUTA = process.argv.includes('--muta');
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const r = { peca: [], palavra: [], porta: [], sai: [], entra: [], lugar: [], lado: [] }; let pior = 0, embrulha = 0, nport = 0, arqs = 0;

for (const f of fs.readdirSync(PT).filter(f => f.endsWith('.bin') && (!MUTA || f === 'fusca.bin' || f === 'gol.bin')).sort()) {
  arqs++; let d = fs.readFileSync(PT + f); if (d[0] === 31) d = zlib.gunzipSync(d); const m = d.readUInt32LE(0), J = JSON.parse(d.subarray(4, 4 + m)), W = (d.length - 4 - m) / 4, num = i => d.readUInt32LE(4 + m + i * 4);
  const { J: C, corpo } = le(f); // o carro de mesmo nome em game/data/frota
  if (MUTA && f === 'fusca.bin') { J.pecas.capo1 = [0, 0, 0, 0, 0]; const q = C.pecas.find(q => q.nome === 'corpo1'); q.n = 10; q.ni = 3; J.vao[1] -= 1; J.pecas.vidro1[4] += 10 ** 6; }
  if (MUTA && f === 'gol.bin') { const q = Object.values(J.pecas)[0]; q[4] += 3; }
  const k = C.L / 32767, [z0, z1, y0, y1] = J.vao, usado = new Uint8Array(W);
  for (const [nome, [rp, rn, rs, rv, ri]] of Object.entries(J.pecas)) {
    const q = C.pecas.find(q => q.nome === nome); if (!q) { r.peca.push(`${f} ${nome}`); continue; }
    const fim = rp + (rn + rs) * 2 + rv * 5 + ri; if (fim > W) { r.palavra.push(`${f} ${nome}: até ${fim} de ${W}`); continue; } usado.fill(1, rp, fim);
    const X = i => corpo.readInt16LE(q.p + i * 8) * k, Y = i => corpo.readInt16LE(q.p + i * 8 + 2) * k, Z = i => corpo.readInt16LE(q.p + i * 8 + 4) * k;
    for (let a = 0; a < rn; a++) { const de = num(rp + a * 2), n = num(rp + a * 2 + 1), ini = de & 0x3fffffff, s = de >>> 30; nport += n;
      if (ini + n > q.n) { r.porta.push(`${f} ${nome}: [${ini}, ${ini + n}) de ${q.n}`); continue; } if (s !== 1 && s !== 2) r.lado.push(`${f} ${nome}: lado ${s}`);
      for (let i = ini; i < ini + n; i++) { const sg = s === 1 ? 1 : -1, e = Math.max(.1 - X(i) * sg, z0 - Z(i), Z(i) - z1, y0 - Y(i), Y(i) - y1); pior = Math.max(pior, e); if (e > .35) { r.lugar.push(`${f} ${nome} ponto ${i}: (${X(i).toFixed(2)}, ${Y(i).toFixed(2)}, ${Z(i).toFixed(2)}) lado ${s}`); break; } } }
    let t = 0; for (let a = 0; a < rs; a++) { const ini = num(rp + (rn + a) * 2), n = num(rp + (rn + a) * 2 + 1); if (ini < t || ini + n > q.ni / 3) r.sai.push(`${f} ${nome}: [${ini}, ${ini + n}) depois de ${t}, de ${q.ni / 3}`); t = ini + n; }
    if (ri % 3) r.entra.push(`${f} ${nome}: ${ri} índices`);
    const pv = rp + (rn + rs) * 2; for (let i = 0; i < ri; i++) { const x = num(pv + rv * 5 + i); if (x < rv) continue; if (x >= 2 ** 32 - q.n) { embrulha++; continue; } r.entra.push(`${f} ${nome}: índice novo ${x} de ${rv}`); break; }
  }
  const s = usado.indexOf(0); if (s >= 0) r.palavra.push(`${f}: palavra ${s} de ${W} sem peça`);
}
diz('PROVED', 'R0', !r.peca.length, `as peças dos ${arqs} recortes existem no arquivo do veículo de mesmo nome`, r.peca);
diz('PROVED', 'R1', !r.palavra.length, 'cada peça cabe nas palavras do recorte e nenhuma palavra sobra', r.palavra);
diz('PROVED', 'R2', !r.porta.length && !r.lado.length, `os trechos de porta ficam dentro dos pontos da peça e dizem lado 1 ou 2 (${nport} pontos)`, [...r.porta, ...r.lado]);
diz('PROVED', 'R3', !r.sai.length, 'os triângulos que saem vêm em trechos crescentes, sem sobrepor, dentro dos da peça', r.sai);
diz('PROVED', 'R4', !r.entra.length, `os índices que entram vêm de três em três e apontam pontos novos da peça` + (embrulha ? `; ${embrulha} apontam pontos antigos dando a volta no u32` : ''), r.entra);
diz('PROVED', 'R5', !r.lugar.length, `todo ponto marcado de porta está do lado dela e no vão gravado no recorte, a menos de 35 cm (pior: ${(pior * 100).toFixed(0)} cm): os números ainda apontam a porta do carro de hoje`, r.lugar);

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
