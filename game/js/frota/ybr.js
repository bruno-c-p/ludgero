// YBR 125 Factor ED 2010: 123,7 cc, 11,2 cv, cinco marchas, 113 kg, disco na frente. Ponto forte: leve e certinha, é a que mais obedece no meio do trânsito. Ponto fraco: fraca de motor, sofre no morro.
export const CORES = { roxo: 0x360d4a, vermelho: 0xb30f16, preto: 0x131417, prata: 0x9a9da1 };
const ficha = {
  nome: 'YBR 125 Factor', L: 1.98, w: .30, hx: .30, wb: 1.29, zf: .645, r: .302, rt: .303, tw: .08, y0: .19, h: 1.05, v: 29, acc: 3.7, grip: 1.03, m: 186, idade: .3, vidros: 1, cols: Object.values(CORES), relogio: 140,
  jeito: { volante: 1.26, freio: 1.0, piso: 1, treme: .72, mola: 60 },
  farol: [.868, .56], lanterna: [.838, -.94], garfo: { pv: [.80, .362], rk: .457 }, pezinho: [.105, .275, -.130],
  grau: { eq: .80, raspa: 1.22, cauda: [.54, -.98], sobe: 7.2, cai: 4.8, segura: 3.2 },
  pose: { punho: [.294, 1.031, .176], pe: [.245, .322, -.110], pe2: [.198, .422, -.465], senta: [.778, -.31], senta2: [.838, -.620], tronco: .12, mao2: [.150, .83, -.74], tanque: [.06, .93, 0], chao: [.32, -.13], passa: [.70, 1.03], olho: [1.28, -.19], parado: .11 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .06, codigo: ['YBR', 'FACTOR'], letra: 'Y',
  // comando no cabeçote com balanceiro: gira lisa e fina, quase sem batida
  motor: { cil: 1, amp: [1], desl: [0], cano: [4.3, 5.2], larg: .076, corte: [740, 2050, .12], tique: [.035, 4100], sopro: .020, ronco: [136, 5], bico: [610, 5], rasga: 1.12 }, giro: [1400, 8600, .47] };
