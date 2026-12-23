// Ford Fiesta 1.6 (2003 a 2006), cinco portas: motor Zetec Rocam na frente, tração dianteira. Modelo em pipeline/frota/fiesta.js
export const CORES = { prata: 0xa9adb0, preto: 0x15161a, vermelho: 0x9a1218, branco: 0xe9e9e5, azul: 0x1d3a6b, cinza: 0x55595e, verde: 0x2c4a3e, dourado: 0xa8977a };
const ficha = { nome: 'Fiesta 1.6', L: 3.90, w: .84, wb: 2.486, zf: 1.235, eixo: [.737, .722], r: .290, tw: .175, y0: .22, h: 1.46, v: 48, acc: 4.6, grip: 1.0, m: 1065, dianteira: 1,
  // o melhor de curva dos populares: frente que obedece e motor de torque cedo; em troca é alto e leve atrás, balança com vento e solta a traseira quando se freia na curva
  jeito: { peso: .635, mola: 64, amort: 5.4, curso: .100, mergulho: 1.10, rola: .95, treme: .80, cg: .54, freio: .90, volante: 1.16, inercia: .90, vao: .140, piso: .95, resiste: .96, marchas: [3.55, 1.93, 1.28, .95, .76], torque: [1.0, 1.05, 1.0, .90, .72], folga: .90, cambio: .15 },
  gl: [-1.60, .90], sg: [-1.05, .34], hx: .83, idade: .25, farol: [.62, 1.80, .72], lanterna: [.66, -1.66, .92], cols: Object.values(CORES), metal: ['prata', 'preto', 'azul', 'cinza', 'verde', 'dourado'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.09], quadril: .412, costas: .32, curva: .30, pe: [.10, .300, .60, .35] }), tras = x => ({ em: [x, 0, -.86], quadril: .410, costas: .36, curva: .66, pe: [.10, .300, -.42, 0] });
export default { ficha, lugares: [{ ...frente(.350), volante: [.350, .905, .385, .187] }, frente(-.350), tras(.31), tras(-.31)], rua: .10, codigo: 'FIESTA', letra: 'F',
  // Rocam 1.6 de corrente: liso, com um chiado metálico de roletes e pouco escape
  motor: { cil: 4, amp: [1, .97, .98, .95], desl: [0, .002, -.002, .002], cano: [7.0, 7.6], larg: .10, corte: [430, 1150, .17], tique: [.030, 3900], sopro: .045, ronco: [92, 8], bico: [440, 3], rasga: .55 }, giro: [820, 6000, .96],
  mostrador: { fundo: '#3a3d42', tinta: '#e9ecee', luz: 0x9fe0b0, pont: 0xff4a1e, fonte: '600 %px Arial,sans-serif' } };
