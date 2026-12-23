// Bicicleta motorizada: barra circular com kit dois tempos de 80 cc. Sai no pedal, o motor pega no embalo e leva a uns 50 km/h.
export const CORES = { azul: 0x24406e, vinho: 0x7a1a20, preto: 0x17181b, verde: 0x2f5a3c, laranja: 0xb8571c, prata: 0x9a9ea3 };
//   pedala   pega = velocidade em que o motor pega, em m/s; forca e v = arrancada e máxima só no pedal; ajuda = até onde o piloto ainda pedala com o motor ligado; cano = ponta do escapamento. caida = altura do eixo quando está deitada no chão pose.bb = centro do pé de vela [y, z]; pose.pv = tamanho do braço
const ficha = {
  nome: 'Bicicleta motorizada', L: 1.82, w: .30, hx: .30, wb: 1.07, zf: .55, r: .335, tw: .045, y0: .1, h: 1.05, v: 14, acc: 2.6, grip: .92, m: 112, idade: .4, cols: Object.values(CORES),
  caida: .10, farol: [.815, .49], lanterna: [.70, -.80], garfo: { pv: [.84, .36], rk: .31 }, pezinho: [.040, .272, -.115], pedala: { pega: 3.1, forca: 1.9, v: 5.2, ajuda: 1.7, cano: [-.06, .22, .08] },
  grau: { eq: .80, raspa: 1.50, cauda: [.52, -.85], sobe: 7.6, cai: 4.8, segura: 3.2 },
  pose: { punho: [.322, 1.118, .332], pe: [.150, .312, .127], senta: [1.035, -.26], tronco: .50, bb: [.29, -.06], pv: .172, mao2: [.185, 1.075, -.185], tanque: [.06, .96, -.10], chao: [.30, -.10], passa: [.76, 1.04], olho: [1.50, -.25] },
};
export default { ficha, moto: 1, lugares: [{ em: [0, -.01, -.385] }], rua: .08, codigo: 'MOTORIZADA', letra: 'B', som: 'dois' };
