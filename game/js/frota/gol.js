// Gol "bolinha" 1.6: motor AP na frente, tração dianteira
export const CORES = { verde: 0x0a5236, branco: 0xe9e9e4, prata: 0xb4b8ba, vermelho: 0xa3141a, cinza: 0x5a6066, preto: 0x131417, azul: 0x1d3f78, vinho: 0x4e1220 };
const ficha = { nome: 'Gol bolinha', L: 3.81, w: .82, wb: 2.47, zf: 1.04, eixo: [.69, .69], r: .29, tw: .168, y0: .25, h: 1.41, v: 44, acc: 3.7, grip: .97, m: 935, dianteira: 1, gl: [-1.55, 1.0], sg: [-1.2, .55], hx: .82, idade: .3, cols: Object.values(CORES), metal: ['verde', 'prata', 'cinza', 'azul', 'vinho'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.13], quadril: .425, costas: .36, curva: .32, pe: [.10, .30, .56, .35] }), tras = x => ({ em: [x, 0, -.86], quadril: .415, costas: .42, curva: .60, pe: [.10, .30, -.42, 0] });
export default { ficha, lugares: [{ ...frente(.335), volante: [.335, .905, .335, .185] }, frente(-.335), tras(.30), tras(-.30)], rua: .28, codigo: 'GOL', letra: 'G', som: 'gol' };
