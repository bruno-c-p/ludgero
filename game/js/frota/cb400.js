// Honda CB 400 1980: 395 cc, dois cilindros em linha com eixo contra a vibração, 40 cv a 9.500 rpm, seis marchas, 170 kg. Ponto forte: macia e firme, anda embalada sem tremer. Ponto fraco: um disco só na frente e tambor atrás, precisa de mais espaço para parar.
export const CORES = { vermelha: 0xa50a10, prata: 0x8e9194, preta: 0x131417, dourada: 0x93764a };
const ficha = {
  nome: 'CB 400', L: 2.12, w: .36, hx: .36, wb: 1.39, zf: .695, r: .325, rt: .322, tw: .11, y0: .22, h: 1.17, v: 44.5, acc: 5.7, grip: 1.04, m: 255, idade: .3, vidros: 1, relogio: 180, cols: Object.values(CORES), metal: [CORES.prata, CORES.dourada],
  jeito: { volante: .96, freio: .90, piso: 1.02, treme: .45, mola: 46 },
  farol: [.984, .53], lanterna: [.796, -1.07], garfo: { pv: [.95, .321], rk: .4625 }, pezinho: [.110, .270, -.190],
  grau: { eq: .82, raspa: 1.16, cauda: [.50, -1.12], sobe: 8.0, cai: 5.0, segura: 3.1 },
  pose: { punho: [.297, 1.075, .228], pe: [.268, .376, -.247], pe2: [.215, .520, -.560], senta: [.852, -.37], senta2: [.900, -.700], tronco: .06, mao2: [.170, .740, -.76], tanque: [.06, .985, .02], chao: [.34, -.22], passa: [.76, 1.06], olho: [1.37, -.20], parado: .12 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .03, codigo: ['CB400'], letra: 'C',
  // dois cilindros que sobem juntos e estouram alternados: ronco redondo e grave, com chiado de aletas por cima
  motor: { cil: 2, amp: [1, .94], desl: [0, .003], cano: [4.2, 4.5], larg: .082, corte: [640, 2500, .16], tique: [.045, 3300], sopro: .026, ronco: [112, 6], bico: [520, 5], rasga: 1.15 }, giro: [1200, 10000, .48] };
