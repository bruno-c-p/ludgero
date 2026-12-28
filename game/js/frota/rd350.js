export const CORES = { branca: 0xe6e6e2, preta: 0x101113 };
const ficha = {
  nome: 'RD 350', L: 2.10, w: .33, hx: .33, wb: 1.385, zf: .6925, r: .305, rt: .312, tw: .11, y0: .22, h: 1.21, v: 51, acc: 7.0, grip: 1.08, m: 238, idade: .3, vidros: 1, relogio: 220, cols: Object.values(CORES),
  dentro: { [CORES.branca]: 0xb80d14, [CORES.preta]: 0x101113 },
  jeito: { volante: 1.02, freio: .92, piso: .84, treme: 1.15, mola: 66 },
  garfo: { pv: [.90, .350], rk: .454 }, pezinho: [.120, .250, -.150],
  grau: { eq: .80, raspa: 1.20, cauda: [.58, -1.10], sobe: 11.5, cai: 4.6, segura: 2.4 },
  pose: { punho: [.272, .940, .302], pe: [.250, .382, -.272], pe2: [.215, .560, -.610], senta: [.826, -.36], senta2: [.892, -.690], tronco: .32, mao2: [.115, .930, -.80], tanque: [.06, .960, .02], chao: [.33, -.24], passa: [.70, 1.02], olho: [1.27, -.10], parado: .12 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .02, codigo: ['RD350', 'VIUVA'], letra: 'R',
  motor: { cil: 4, amp: [1, .58, .90, .50], desl: [0, .010, -.012, .016], cano: [2.6, 2.9], larg: .050, corte: [980, 3900, .20], tique: [.012, 5200], sopro: .020, ronco: [210, 4], bico: [1150, 6], rasga: 1.9 }, giro: [1300, 10000, .54] };
