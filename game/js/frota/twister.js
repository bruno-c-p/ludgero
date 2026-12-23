// CBX 250 Twister 2008: 249 cc, duplo comando, 24 cv a 8.000 rpm, seis marchas, 139 kg. Ponto forte: gira alto e tem fôlego na estrada. Ponto fraco: pesada de virar no meio do trânsito.
export const CORES = { prata: 0x95989a, vermelho: 0xa80d17, preto: 0x131417, branco: 0xd9dad8 };
const ficha = {
  nome: 'CBX 250 Twister', L: 2.03, w: .32, hx: .32, wb: 1.372, zf: .688, r: .294, rt: .302, tw: .115, y0: .20, h: 1.05, v: 38, acc: 5.3, grip: 1.12, m: 221, idade: .25, vidros: 1, cols: Object.values(CORES), relogio: 180,
  jeito: { volante: .90, freio: 1.04, piso: 1, treme: .78, mola: 62 },
  farol: [.850, .60], lanterna: [.838, -.96], garfo: { pv: [.785, .362], rk: .445 }, pezinho: [.110, .285, -.150],
  grau: { eq: .84, raspa: 1.20, cauda: [.52, -1.02], sobe: 7.0, cai: 5.0, segura: 3.1 },
  pose: { punho: [.300, .998, .252], pe: [.252, .332, -.222], pe2: [.198, .450, -.455], senta: [.795, -.31], senta2: [.872, -.620], tronco: .20, mao2: [.150, .84, -.75], tanque: [.06, .94, .02], chao: [.33, -.18], passa: [.70, 1.05], olho: [1.29, -.17], parado: .11 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .05, codigo: ['TWISTER', 'CBX250'], letra: 'T',
  // duplo comando de quatro válvulas: ronco cheio embaixo e um zunido que cresce até o corte
  motor: { cil: 1, amp: [1], desl: [0], cano: [3.4, 6.1], larg: .060, corte: [620, 2600, .20], tique: [.028, 5200], sopro: .030, ronco: [104, 6], bico: [480, 6], rasga: 1.28 }, giro: [1400, 10200, .50] };
