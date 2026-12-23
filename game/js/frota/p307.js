// Peugeot 307 2.0 16V de cinco portas, 2008, completo: câmbio manual de cinco marchas, tração dianteira
export const CORES = { prata: 0x8d9194, cinza: 0x53575c, preto: 0x0d0e10, vermelho: 0x6c0708, azul: 0x1b2f55, bege: 0xa89d88, branco: 0xe6e7e4, azulClaro: 0x8fa3ae };
const ficha = { nome: 'Peugeot 307', L: 4.21, w: .87, wb: 2.608, zf: 1.21, eixo: [.752, .756], r: .316, tw: .205, y0: .25, h: 1.51, v: 51, acc: 4.15, grip: 1.01, m: 1302, dianteira: 1, gl: [-1.80, 1.12], sg: [-1.35, .25], hx: .87, idade: .15, farol: [.728, 1.78, .66], lanterna: [.862, -1.96, .70],
  // como ele anda (os campos estão em fisica.js): o mais macio em rua ruim, pesado e lento para virar
  jeito: { peso: .61, mola: 58, amort: 7.6, curso: .1, mergulho: 1, rola: .95, treme: .4, freio: 1.15, volante: .68, inercia: 1.28, tras: .98, vao: .14, piso: 1.04, marchas: [3.64, 1.95, 1.28, .97, .77], torque: [.6, .86, 1, .98, .86], folga: 1.08, cambio: .17 },
  cols: Object.values(CORES), metal: ['prata', 'cinza', 'vermelho', 'azul', 'bege', 'azulClaro'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.02], quadril: .520, costas: .34, curva: .32, pe: [.10, .30, .67, .35] }), tras = x => ({ em: [x, 0, -.845], quadril: .505, costas: .40, curva: .55, pe: [.10, .30, -.38, 0] });
export default { ficha, lugares: [{ ...frente(.36), volante: [.36, .985, .440, .188] }, frente(-.36), tras(.33), tras(-.33)], rua: .12, codigo: ['307', 'PEUGEOT'], letra: 'P', som: 'p307' };
