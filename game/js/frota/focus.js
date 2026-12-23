// Focus 2.0 16V hatch, quatro portas (segunda geração, vendida aqui até 2013): motor na frente, tração dianteira
export const CORES = { prata: 0x9a9ea2, preto: 0x121316, branco: 0xecece8, cinza: 0x565b61, vermelho: 0x99141b, azul: 0x1b3a6b };
const ficha = { nome: 'Focus', L: 4.35, w: .90, wb: 2.64, zf: 1.24, eixo: [.768, .768], r: .316, tw: .200, y0: .25, h: 1.50, v: 54, acc: 4.6, grip: 1.03, m: 1320, dianteira: 1, gl: [-1.85, 1.1], sg: [-1.45, .50], hx: .90, idade: .15, painel: [.365, .984, .070], cols: Object.values(CORES), metal: ['prata', 'preto', 'cinza', 'azul'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.18], quadril: .505, costas: .36, curva: .32, pe: [.10, .32, .56, .35] }), tras = x => ({ em: [x, 0, -1.01], quadril: .505, costas: .42, curva: .60, pe: [.10, .30, -.52, 0] });
export default { ficha, lugares: [{ ...frente(.365), volante: [.365, .965, .355, .185] }, frente(-.365), tras(.36), tras(-.36)], rua: .12, codigo: 'FOCUS', letra: 'C', som: 'focus' };
