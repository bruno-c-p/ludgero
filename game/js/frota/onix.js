// Onix hatch LT Turbo 2020: três cilindros 1.0 turbo, tração dianteira, cinco portas. Cores do catálogo
export const CORES = { branco: 0xeceeee, prata: 0xb9bdc1, cinza: 0x54585d, preto: 0x0f1012, vermelho: 0x9e1218, azul: 0x12305f };
const ficha = { nome: 'Onix LT Turbo', L: 4.16, w: .87, wb: 2.551, zf: 1.14, eixo: [.752, .752], r: .305, tw: .185, y0: .2, h: 1.47, v: 52, acc: 4.3, grip: 1.02, m: 1050, dianteira: 1, gl: [-1.7, 1.0], sg: [-1.35, .55], hx: .87, idade: .15, cols: Object.values(CORES), metal: ['prata', 'cinza', 'preto', 'vermelho', 'azul'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.13], quadril: .437, costas: .36, curva: .32, pe: [.10, .270, .58, .35] }), tras = x => ({ em: [x, 0, -.93], quadril: .420, costas: .42, curva: .60, pe: [.10, .270, -.46, 0] });
export default { ficha, lugares: [{ ...frente(.335), volante: [.335, .925, .385, .185] }, frente(-.335), tras(.32), tras(-.32)], rua: .20, codigo: 'ONIX', letra: 'X', som: 'onix' };
