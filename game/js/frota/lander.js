// XTZ 250 Lander ABS 2021: 249 cc, 20,9 cv, cinco marchas, 155 kg, rodas de 21 e 18. Ponto forte: é a que melhor passa em buraco, lombada e terra. Ponto fraco: alta e de pneu misto, no asfalto precisa de mais espaço para parar e demora mais para mudar de lado que as CG.
export const CORES = { azul: 0x0a24c8, vermelho: 0xc4101a, preto: 0x131417, areia: 0x8a6f3c };
const ficha = {
  nome: 'XTZ 250 Lander', L: 2.13, w: .34, hx: .34, wb: 1.385, zf: .6925, r: .339, rt: .325, tw: .10, y0: .27, h: 1.21, v: 36, acc: 5.0, grip: .98, m: 236, idade: .16, vidros: 1, cols: Object.values(CORES),
  jeito: { volante: .96, freio: 1.02, piso: 1.62, treme: .80, mola: 34 },
  farol: [.975, .56], lanterna: [.985, -.99], garfo: { pv: [.95, .317], rk: .4625 }, pezinho: [.110, .315, -.110],
  grau: { eq: .76, raspa: 1.24, cauda: [.69, -1.12], sobe: 8.6, cai: 4.5, segura: 3.4 },
  pose: { punho: [.334, 1.164, .216], pe: [.250, .372, -.170], pe2: [.205, .532, -.428], senta: [.910, -.29], senta2: [1.028, -.640], tronco: .08, mao2: [.165, .985, -.72], tanque: [.06, 1.12, .02], chao: [.34, -.16], passa: [.84, 1.16], olho: [1.42, -.17], parado: .12 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .04, codigo: ['LANDER', 'XTZ250'], letra: 'L',
  // injetada e abafada: batida grave e redonda, com sopro da ponteira alta
  motor: { cil: 1, amp: [1], desl: [0], cano: [3.0, 4.6], larg: .096, corte: [560, 1900, .14], tique: [.024, 3700], sopro: .044, ronco: [96, 7], bico: [420, 5], rasga: 1.30 }, giro: [1400, 8800, .47] };
