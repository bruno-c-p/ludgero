// Troca só a altura do piso (alt) das obras de cada quadra, sem refazer a malha. Entrada: {quadra: {número da obra: alt}}. Chamado por plato.py; depois dele, node pipeline/quadras.mjs.
import { readFileSync, writeFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { aperta, desaperta } from './aperta.mjs';
const Q = new URL('../game/arv/q/', import.meta.url), M = JSON.parse(readFileSync(0, 'utf8'));
for (const nome in M) {
  const arq = new URL(nome + '.bin', Q); let b = readFileSync(arq); if (b[0] === 31) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') b = desaperta(b);
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)); for (const i in M[nome]) J.obras[i].alt = M[nome][i];
  let j = Buffer.from(JSON.stringify(J)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const t = Buffer.alloc(4); t.writeUInt32LE(j.length); writeFileSync(arq, aperta(Buffer.concat([t, j, b.subarray(4 + n)])));
}
