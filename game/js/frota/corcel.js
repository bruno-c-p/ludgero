// Ford Corcel II LDO 1.6 (1980 a 1983), duas portas: motor CHT na frente, tração dianteira. Modelo em pipeline/frota/corcel.js
export const CORES = { bronze: 0x94591c, bege: 0xb9a987, branco: 0xe4e0d4, marrom: 0x4a2c20, verde: 0x3e4f33, vermelho: 0x8e1c1c, prata: 0xa3a6a6, azul: 0x2b4668 };
const ficha = { nome: 'Corcel II', L: 4.47, w: .83, wb: 2.435, zf: 1.325, eixo: [.682, .676], r: .293, tw: .175, y0: .27, h: 1.37, v: 40, acc: 3.6, grip: .90, m: 945, dianteira: 1,
  // econômico e bom de estrada de chão: roda leve, suspensão comprida e pouco arrasto; em troca é fraco de motor e freia comprido
  jeito: { peso: .61, mola: 47, amort: 3.7, curso: .125, mergulho: 1.35, rola: 1.35, treme: .75, cg: .51, freio: .76, volante: .84, inercia: 1.02, vao: .165, piso: 1.10, resiste: .92, marchas: [3.60, 2.05, 1.32, .92], torque: [.98, 1, .92, .78, .58], folga: 1.12, cambio: .22 },
  gl: [-1.60, .90], sg: [-.98, .32], hx: .83, idade: .5, farol: [.56, 2.08, .635], lanterna: [.55, -2.15, .645], cols: Object.values(CORES), metal: ['bronze', 'marrom', 'verde', 'prata', 'azul'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.12], quadril: .412, costas: .40, curva: .32, pe: [.10, .315, .57, .35] }), tras = x => ({ em: [x, 0, -.83], quadril: .37, costas: .44, curva: .74, pe: [.10, .315, -.42, 0] });
export default { ficha, lugares: [{ ...frente(.345), volante: [.345, .880, .345, .20] }, frente(-.345), tras(.31), tras(-.31)], rua: .07, codigo: 'CORCEL', letra: 'C',
  // CHT 1.6 de comando no bloco: varetas batendo de leve, marcha lenta mansa e fôlego curto
  motor: { cil: 4, amp: [1, .95, .99, .92], desl: [0, .003, -.004, .002], cano: [7.6, 8.4], larg: .115, corte: [360, 900, .15], tique: [.085, 2300], sopro: .03, ronco: [84, 7], bico: [390, 3], rasga: .60 }, giro: [780, 5200, .88],
  mostrador: { fundo: '#1a1613', tinta: '#eae2cf', luz: 0xffc27a, pont: 0xf2ead8, fonte: '600 %px Arial,sans-serif' } };
