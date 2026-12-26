// A malha de meia distância dos veículos, para a versão em Blood. A de perto (inteiro1, corpo1, roda1) tem de 14 a 37 mil triângulos e a de longe (inteiro2) uns 2,5 mil,
// e entre uma e outra o carro ocupa poucos pontos da tela: quase todo triângulo sai menor que um ponto. Aqui vão listas de triângulos sobre os mesmos pontos da malha de perto,
// com erro de até 0,5 cm (z), 1 cm (a) e 2 cm (b). quadro.blood só usa cada uma de onde esse erro dá menos de meio ponto da tela.
// portas.mjs grava as listas junto com o recorte das portas; não há comando próprio.
import { abrePeca } from './portas.mjs'; import { MeshoptSimplifier as MS } from '../simplificador.mjs';
await MS.ready;
export const MEIOS = [['inteiro1', 'z', .005], ['inteiro1', 'a', .01], ['inteiro1', 'b', .02], ['corpo1', 'a', .01], ['roda1', 'a', .01]];
// quanto a mudança de direção, de cor e de material pesa contra o erro em metros: a luz e a pintura não podem pular quando a malha troca
const PESO = [.1, .1, .1, .04, .04, .04, .04, .05, .05, .05, .05];
export function meio(nome, peca, erro) {
  const g = abrePeca(nome + '.bin', peca); if (!g) return null; const P = new Float32Array(g.n * 3), A = new Float32Array(g.n * 11);
  for (let i = 0; i < g.n; i++) { for (let e = 0; e < 3; e++) { P[i * 3 + e] = g.P[i * 4 + e] * g.k; A[i * 11 + e] = g.N[i * 4 + e] / 32767; } for (let e = 0; e < 4; e++) { A[i * 11 + 3 + e] = g.C[i * 4 + e] / 255; A[i * 11 + 7 + e] = g.A[i * 4 + e] / 255; } }
  return MS.simplifyWithAttributes(Uint32Array.from(g.I), P, 3, A, 11, PESO, null, 0, erro, ['ErrorAbsolute', 'Permissive'])[0];
}
// Uma lista de triângulos do jeito que se guarda: anda de triângulo em triângulo pelas arestas. Cada um gasta um byte: em cima, qual das 15 últimas arestas ele usa
// (15 é nenhuma, e vêm três pontos novos); embaixo, qual dos 14 últimos pontos fecha o triângulo, contando de 1 (0 é ponto novo).
function fita(I) {
  const n = I.length / 3, M = 2 ** 22, E = new Map(), feito = new Uint8Array(n), cod = [], novos = []; let A = [], V = [], p = 0;
  for (let t = 0; t < n; t++) for (let e = 0; e < 3; e++) { const k = I[t * 3 + e] * M + I[t * 3 + (e + 1) % 3]; if (!E.has(k)) E.set(k, []); E.get(k).push(t); }
  const menor = t => Math.min(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]), fila = Array.from({ length: n }, (_, t) => t).sort((a, b) => menor(a) - menor(b));
  const ponto = v => { novos.push(v); if (!V.includes(v)) V = [v, ...V].slice(0, 14); };
  for (let q = 0; q < n; q++) {
    let t = -1, e = 0; for (; e < A.length; e++) { t = (E.get(A[e][0] * M + A[e][1]) || []).find(t => !feito[t]) ?? -1; if (t >= 0) break; }
    if (t < 0) { while (feito[fila[p]]) p++; t = fila[p]; feito[t] = 1; const [a, b, c] = I.subarray(t * 3, t * 3 + 3); cod.push(0xf0); ponto(a); ponto(b); ponto(c); A = [[b, a], [c, b], [a, c], ...A].slice(0, 15); continue; }
    const [a, b] = A[e]; let k = 0; while (I[t * 3 + k] !== a || I[t * 3 + (k + 1) % 3] !== b) k++; const c = I[t * 3 + (k + 2) % 3], v = V.indexOf(c) + 1;
    feito[t] = 1; cod.push(e << 4 | v); if (!v) ponto(c); A.splice(e, 1); A = [[c, b], [a, c], ...A].slice(0, 15);
  }
  return [cod, novos];
}
/// Guarda as listas, { nome: [peça, índices] }, no fim de `U`: os bytes de todas, depois a parte baixa e a alta da distância de cada ponto novo ao anterior.
/// Devolve onde cada parte começa, em bytes, e de cada lista a peça, quantos índices, o primeiro byte e o primeiro ponto novo.
export function guardaListas(listas, U) {
  const C = [], B = [], H = [], r = {};
  for (const [nome, [peca, I]] of Object.entries(listas)) { const [cod, novos] = fita(I); r[nome] = [peca, I.length, C.length, B.length]; let u = 0; for (const c of cod) C.push(c); for (const v of novos) { const d = v - u, z = d < 0 ? -d * 2 - 1 : d * 2; u = v; if (z > 65535) throw Error('ponto longe demais'); B.push(z & 255); H.push(z >> 8); } }
  const ini = U.length * 4, b = Buffer.from([...C, ...B, ...H, ...Array(-(C.length + B.length * 2) & 3).fill(0)]); for (let i = 0; i < b.length; i += 4) U.push(b.readUInt32LE(i));
  return { em: [ini, ini + C.length, ini + C.length + B.length], ...r };
}
export function guarda(nome, U) {
  const L = {}; for (const [peca, qual, erro] of MEIOS) { const I = meio(nome, peca, erro); if (I?.length) L[peca + qual] = [peca, I]; } return guardaListas(L, U);
}
