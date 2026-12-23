// Opala cupê 1978 com o motor 151: quatro cilindros em linha de 2,5 litros na frente, tração traseira
export const CORES = { vermelho: 0x5c0e12, branco: 0xe6e2d6, amarelo: 0xd2961a, prata: 0xa9adaf, marrom: 0x4a2a1c, bege: 0xc4ac82, verde: 0x24452f, azul: 0x22406e, laranja: 0xb84a16, preto: 0x141416 };
// o carro é comprido atrás do eixo, então o zero do modelo é o meio da carroceria (a caixa de batida) e cm diz à física onde está o peso: 53% na frente
const ficha = { nome: 'Opala 78', L: 4.67, w: .88, wb: 2.667, zf: 1.6, cm: 1.25, eixo: [.705, .70], r: .325, tw: .165, y0: .27, h: 1.385, v: 43, acc: 3.45, grip: .91, m: 1120, gl: [-1.62, 1.05], sg: [-.8, .5], hx: .88, idade: .4, cols: Object.values(CORES), metal: ['prata', 'marrom', 'verde', 'azul'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.04], quadril: .365, costas: .42, curva: .32, pe: [.10, .345, .66, .35] }), tras = x => ({ em: [x, 0, -.70], quadril: .335, costas: .46, curva: .80, pe: [.10, .294, -.30, 0] });
export default { ficha, lugares: [{ ...frente(.355), volante: [.355, .885, .42, .20] }, frente(-.355), tras(.32), tras(-.32)], rua: .12, codigo: 'OPALA', letra: 'O', som: 'opala' };
