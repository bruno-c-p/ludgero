// Honda Civic LXS 1.8 (2007 a 2008), sedã: motor i-VTEC na frente, tração dianteira. Modelo em pipeline/frota/civic.js
export const CORES = { grafite: 0x3d4247, prata: 0xa7abae, preto: 0x131417, branco: 0xe9e9e6, azul: 0x22375c, vermelho: 0x7e1218, dourado: 0x9a8c74, verde: 0x2f3f3c };
const ficha = { nome: 'Civic LXS', L: 4.45, w: .88, wb: 2.70, zf: 1.350, eixo: [.750, .763], r: .314, tw: .205, y0: .21, h: 1.47, v: 54, acc: 4.4, grip: 1.09, m: 1240, dianteira: 1,
  // chão de carro caro: suspensão independente atrás, crava na curva e freia curto; em troca é baixo, raspa e bate em lombada, e o motor só acorda em giro alto
  jeito: { peso: .61, mola: 72, amort: 6.6, curso: .078, mergulho: .80, rola: .68, treme: .70, cg: .46, freio: 1.06, volante: 1.12, inercia: 1.0, vao: .112, piso: .84, resiste: .86, marchas: [3.45, 1.95, 1.33, 1.03, .80], torque: [.78, .90, 1.0, 1.06, 1.0], folga: .80, cambio: .13 },
  gl: [-1.80, 1.20], sg: [-1.20, .30], hx: .88, idade: .15, farol: [.62, 1.99, .665], lanterna: [.60, -2.07, .84], cols: Object.values(CORES), metal: ['grafite', 'prata', 'preto', 'azul', 'dourado', 'verde'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.07], quadril: .380, costas: .38, curva: .32, pe: [.10, .285, .66, .35] }), tras = x => ({ em: [x, 0, -.90], quadril: .385, costas: .44, curva: .70, pe: [.10, .285, -.42, 0] });
export default { ficha, lugares: [{ ...frente(.365), volante: [.365, .860, .455, .182] }, frente(-.365), tras(.34), tras(-.34)], rua: .09, codigo: 'CIVIC', letra: 'V',
  // 1.8 i-VTEC: quase não se ouve parado, liso até o fim, e fica rouco só lá em cima
  motor: { cil: 4, amp: [1, .99, .99, .98], desl: [0, .001, -.001, .001], cano: [6.0, 6.3], larg: .12, corte: [340, 1500, .26], tique: [.016, 4300], sopro: .05, ronco: [78, 7], bico: [560, 3.6], rasga: .50 }, giro: [720, 6800, 1.0],
  mostrador: { fundo: '#0d1230', tinta: '#dfe6ff', luz: 0x5f86ff, pont: 0xffffff, fonte: '600 %px Arial,sans-serif' } };
