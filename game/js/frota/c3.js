// C3 Exclusive 1.6 16V 2008: cinco portas, teto em arco, para-choque e borrachão da cor do carro. Cores de catálogo da época.
export const CORES = { prata: 0xa9adb1, preto: 0x131417, azul: 0x0f1f48, azulclaro: 0x4f86a0, cinza: 0x55595e, vermelho: 0x8e1420, branco: 0xe9eae7, bege: 0xb5a98e };
const ficha = { nome: 'C3 1.6 16V', L: 3.85, w: .835, wb: 2.46, zf: 1.22, eixo: [.718, .717], r: .3015, tw: .185, y0: .19, h: 1.52, v: 52, acc: 4.55, grip: .98, m: 1075, dianteira: 1,
  // o popular que mais anda: leve, 16 válvulas e direção elétrica bem mansa; em troca é alto e curto, inclina na curva e o motor só enche de meio giro para cima
  jeito: { peso: .625, mola: 60, amort: 5.8, curso: .095, mergulho: 1.12, rola: 1.18, treme: .85, cg: .57, freio: 1.02, volante: 1.24, inercia: .88, vao: .140, piso: 1.02, resiste: .97, marchas: [3.42, 1.95, 1.36, 1.05, .85], torque: [.78, .92, 1.04, 1.06, .92], folga: .80, cambio: .17 },
  gl: [-1.62, 1.00], sg: [-1.05, .34], hx: .83, idade: .22, farol: [.61, 1.78, .74], lanterna: [.63, -1.62, .88], cols: Object.values(CORES), metal: ['prata', 'preto', 'azul', 'azulclaro', 'cinza', 'bege'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.09], quadril: .455, costas: .30, curva: .28, pe: [.10, .300, .60, .35] }), tras = x => ({ em: [x, 0, -.86], quadril: .455, costas: .34, curva: .64, pe: [.10, .300, -.42, 0] });
export default { ficha, lugares: [{ ...frente(.350), volante: [.350, .945, .395, .187] }, frente(-.350), tras(.31), tras(-.31)], rua: .10, codigo: 'C3', letra: 'C',
  // 1.6 de 16 válvulas e correia: zumbido liso embaixo, que afina e ganha voz de admissão depois dos 4 mil
  motor: { cil: 4, amp: [1, .99, .97, .98], desl: [0, .001, -.001, .001], cano: [6.2, 6.8], larg: .09, corte: [460, 1500, .15], tique: [.018, 4600], sopro: .060, ronco: [104, 7], bico: [520, 3], rasga: .62 }, giro: [800, 6500, .96],
  mostrador: { fundo: '#8d8f92', tinta: '#1c1d20', luz: 0xff7a3c, pont: 0xff3a14, fonte: '700 %px Arial,sans-serif' } };
