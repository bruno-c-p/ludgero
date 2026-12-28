const C = [1, 0, -1, 0], S = [0, 1, 0, -1];
export const lugar = m => { if (m.length > 5) return m; const [x, y, z, k = 0, l = 1] = m, c = C[k], s = S[k]; return [c * l, 0, s, x, 0, 1, 0, y, -s * l, 0, c, z]; };
export function comum(J) { if (J.comum) for (const o of J.obras) o.malhas = o.malhas.map(g => g.de === undefined ? g : { ...J.comum[g.de], M: g.M.map(lugar) }); return J; }
