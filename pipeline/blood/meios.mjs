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
/// Guarda as listas no fim de `U`, cada índice como quantos pontos ficou atrás do maior já visto, e devolve onde ficaram.
export function guarda(nome, U) {
  const r = {}; for (const [peca, qual, erro] of MEIOS) { const I = meio(nome, peca, erro); if (!I?.length) continue; r[peca + qual] = [peca, U.length, I.length]; let t = 0; for (const x of I) { if (x >= t) { U.push(x - t << 1 | 1); t = x + 1; } else U.push(t - 1 - x << 1); } }
  return r;
}
