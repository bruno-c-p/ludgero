// Quadra com peças divididas entre as obras (as que o gerador de bairros faz): J.comum guarda cada malha uma vez e a obra diz só { de: nº da peça, M: lugares }.
// Lugar curto: [x, y, z, quartos de volta, largura]; o de 12 números continua valendo. Quadra sem J.comum passa direto.
const C = [1, 0, -1, 0], S = [0, 1, 0, -1];
export const lugar = m => { if (m.length > 5) return m; const [x, y, z, k = 0, l = 1] = m, c = C[k], s = S[k]; return [c * l, 0, s, x, 0, 1, 0, y, -s * l, 0, c, z]; };
export function comum(J) { if (J.comum) for (const o of J.obras) o.malhas = o.malhas.map(g => g.de === undefined ? g : { ...J.comum[g.de], M: g.M.map(lugar) }); return J; }
