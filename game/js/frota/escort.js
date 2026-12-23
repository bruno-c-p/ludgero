// Ford Escort XR3 1.8 (1989 a 1992), três portas: motor AP bravo na frente, tração dianteira. Modelo em pipeline/frota/escort.js
export const CORES = { vermelho: 0xa3121a, preto: 0x141517, branco: 0xe8e7e1, prata: 0x9da2a7, azul: 0x101a30, grafite: 0x4b5158, vinho: 0x4e141d, amarelo: 0xc79a1c };
const ficha = { nome: 'Escort XR3', L: 4.06, w: .80, wb: 2.402, zf: 1.250, eixo: [.700, .708], r: .289, tw: .185, y0: .24, h: 1.35, v: 50, acc: 5.3, grip: 1.03, m: 960, dianteira: 1,
  // esportivo de verdade: motor cheio e direção rápida, gruda na curva; em troca é duro, bate seco no buraco e puxa a frente quando se acelera esterçado
  jeito: { peso: .64, mola: 78, amort: 6.4, curso: .080, mergulho: .85, rola: .72, treme: 1.15, cg: .47, freio: 1.0, volante: 1.18, inercia: .88, vao: .125, piso: .88, resiste: 1.02, marchas: [3.45, 1.94, 1.37, 1.03, .80], torque: [.80, .97, 1.04, 1.0, .88], folga: 1.0, cambio: .15 },
  gl: [-1.60, .80], sg: [-1.10, .22], hx: .80, idade: .35, farol: [.52, 1.92, .645], lanterna: [.50, -1.98, .645], cols: Object.values(CORES), metal: ['preto', 'prata', 'azul', 'grafite', 'vinho'].map(k => CORES[k]) };
const frente = x => ({ em: [x, 0, -.23], quadril: .355, costas: .38, curva: .32, pe: [.10, .275, .46, .35] }), tras = x => ({ em: [x, 0, -.90], quadril: .355, costas: .42, curva: .74, pe: [.10, .275, -.50, 0] });
export default { ficha, lugares: [{ ...frente(.335), volante: [.335, .850, .235, .184] }, frente(-.335), tras(.29), tras(-.29)], rua: .05, codigo: 'ESCORT', letra: 'E',
  // AP 1.8 S: comando bravo e escape esportivo, ronco cheio que abre depois dos 3500 giros
  motor: { cil: 4, amp: [1, .92, .97, .90], desl: [0, .004, -.003, .003], cano: [6.2, 6.8], larg: .10, corte: [480, 1500, .22], tique: [.05, 3100], sopro: .035, ronco: [96, 9], bico: [480, 3.4], rasga: .95 }, giro: [900, 6500, 1.0],
  mostrador: { fundo: '#17202f', tinta: '#d9e2ec', luz: 0x9fd4ff, pont: 0xff5a1e, fonte: '600 %px Arial,sans-serif' } };
