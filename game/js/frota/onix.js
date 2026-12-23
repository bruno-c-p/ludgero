// Onix hatch LT Turbo 2020: três cilindros 1.0 turbo, tração dianteira, cinco portas. Cores do catálogo
export const CORES = { branco: 0xeceeee, prata: 0x9fa3a7, cinza: 0x54585d, preto: 0x0f1012, vermelho: 0x9e1218, azul: 0x12305f };
const ficha = { nome: 'Onix LT Turbo', L: 4.16, w: .87, wb: 2.551, zf: 1.14, eixo: [.742, .742], r: .305, tw: .185, y0: .2, h: 1.47, v: 51, acc: 5.5, grip: 1, m: 1065, dianteira: 1, gl: [-1.7, 1.0], sg: [-1.35, .55], hx: .87, idade: .15, farol: [.705, 1.80, .62], lanterna: [.890, -1.92, .68],
  // como ele anda (os campos estão em fisica.js): o que mais acelera e retoma, mas o turbo demora a encher na saída e a frente baixa raspa na guia
  jeito: { peso: .61, mola: 92, amort: 8.2, curso: .075, mergulho: .85, rola: .8, volante: 1.08, vao: .13, piso: .95, resiste: .95, marchas: [4.27, 2.35, 1.48, 1.05, .8, .67], torque: [.75, 1, 1, .96, .8], folga: 1.2, cambio: .13, turbo: { ganho: .5, atraso: .9 } },
  cols: Object.values(CORES), metal: ['prata', 'cinza', 'preto', 'vermelho', 'azul'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.13], quadril: .437, costas: .36, curva: .32, pe: [.10, .270, .58, .35] }), tras = x => ({ em: [x, 0, -.93], quadril: .420, costas: .42, curva: .60, pe: [.10, .270, -.46, 0] });
export default { ficha, lugares: [{ ...frente(.335), volante: [.335, .925, .385, .185] }, frente(-.335), tras(.32), tras(-.32)], rua: .20, codigo: 'ONIX', letra: 'X', som: 'onix' };
