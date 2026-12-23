// Del Rey Ghia 1.8 (1989 a 1991), duas portas: motor AP na frente, tração dianteira. Modelo em pipeline/frota/delrey.js
export const CORES = { grafite: 0x59616c, prata: 0xa7abad, azul: 0x22344f, dourado: 0x8b7a5c, vinho: 0x4c161c, preto: 0x141517, branco: 0xe6e4dc, verde: 0x2c4238 };
const ficha = { nome: 'Del Rey Ghia', L: 4.40, w: .84, wb: 2.438, zf: 1.349, eixo: [.682, .676], r: .293, tw: .18, y0: .27, h: 1.38, v: 45, acc: 4.3, grip: .93, m: 1010, dianteira: 1,
  // carro de passeio: o que melhor engole buraco e lombada, macio e silencioso; em troca deita muito na curva e a direção é lenta
  jeito: { peso: .60, mola: 44, amort: 3.9, curso: .125, mergulho: 1.45, rola: 1.5, treme: .45, cg: .52, freio: .86, volante: .8, inercia: 1.08, vao: .155, piso: 1.06, resiste: 1.15, marchas: [3.45, 1.94, 1.29, .97, .75], torque: [.86, 1, .98, .86, .66], folga: 1.08, cambio: .2 },
  gl: [-1.36, .90], sg: [-.98, .32], hx: .83, idade: .35, farol: [.60, 2.12, .66], lanterna: [.58, -2.10, .63], cols: Object.values(CORES), metal: ['grafite', 'prata', 'azul', 'dourado', 'vinho', 'preto', 'verde'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.13], quadril: .385, costas: .40, curva: .32, pe: [.10, .315, .56, .35] }), tras = x => ({ em: [x, 0, -.83], quadril: .37, costas: .44, curva: .74, pe: [.10, .315, -.42, 0] });
export default { ficha, lugares: [{ ...frente(.345), volante: [.345, .880, .345, .19] }, frente(-.345), tras(.31), tras(-.31)], rua: .08, codigo: 'DELREY', letra: 'D',
  // AP 1.8 com abafador grande: o mais quieto dos quatro cilindros antigos, grave e redondo, com o carburador aspirando quando se pisa
  motor: { cil: 4, amp: [1, .97, .98, .95], desl: [0, .002, -.002, .002], cano: [8.6, 9.2], larg: .12, corte: [330, 980, .14], tique: [.045, 2700], sopro: .03, ronco: [78, 7], bico: [360, 3], rasga: .62 }, giro: [820, 5900, .82],
  mostrador: { fundo: '#0c0d0e', tinta: '#e8e6da', luz: 0x8fd8a4, pont: 0xf04a14, fonte: '600 %px Arial,sans-serif' } };
