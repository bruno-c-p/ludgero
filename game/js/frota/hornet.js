// CB 600F Hornet 2008: 599 cc, quatro cilindros, 102 cv a 12.000 rpm, seis marchas, 173 kg, pneu 180 atrás. Ponto forte: arranca e corre mais que qualquer moto pequena, e gruda no asfalto. Ponto fraco: fora do asfalto não presta, dura e lisa.
export const CORES = { amarelo: 0xc49a02, vermelho: 0xb00c18, preto: 0x131417, azul: 0x0c2f8f };
const ficha = {
  nome: 'Hornet 600', L: 2.09, w: .34, hx: .34, wb: 1.435, zf: .7175, r: .300, rt: .315, tw: .15, y0: .19, h: 1.10, v: 58, acc: 8.6, grip: 1.26, m: 273, idade: .2, vidros: 1, cols: Object.values(CORES), metal: [CORES.amarelo, CORES.azul],
  jeito: { volante: .98, freio: 1.16, piso: .66, treme: .55, mola: 92 },
  farol: [.810, .69], lanterna: [.852, -1.04], garfo: { pv: [.90, .397], rk: .436 }, pezinho: [.110, .240, -.170],
  grau: { eq: .86, raspa: 1.18, cauda: [.55, -1.12], sobe: 9.6, cai: 5.2, segura: 2.9 },
  pose: { punho: [.294, 1.030, .268], pe: [.226, .376, -.268], pe2: [.205, .560, -.560], senta: [.816, -.30], senta2: [.944, -.640], tronco: .26, mao2: [.155, .905, -.76], tanque: [.06, .985, .04], chao: [.33, -.19], passa: [.72, 1.06], olho: [1.30, -.13], parado: .11 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .02, codigo: ['HORNET', 'CB600'], letra: 'H',
  // quatro em linha que gira a 13 mil: liso embaixo e um grito que abre em cima
  motor: { cil: 4, amp: [1, .97, .99, .96], desl: [0, .001, -.001, .001], cano: [3.6, 4.4], larg: .060, corte: [820, 4300, .16], tique: [.018, 5400], sopro: .034, ronco: [142, 5], bico: [780, 4.5], rasga: 1.35 }, giro: [1350, 13000, .52] };
