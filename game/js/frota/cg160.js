// CG 160 Fan 2022: 162,7 cc, 15,1 cv, cinco marchas, 117 kg, disco na frente e freio combinado. Ponto forte: freia curto e fácil, sem susto. Ponto fraco: no fim da reta falta fôlego.
export const CORES = { vermelho: 0xc20f14, azul: 0x0a1888, preto: 0x131417 };
const ficha = {
  nome: 'CG 160 Fan', L: 2.03, w: .32, hx: .32, wb: 1.318, zf: .659, r: .313, rt: .313, tw: .085, y0: .2, h: 1.13, v: 32, acc: 4.9, grip: 1.02, m: 192, idade: .16, vidros: 1, cols: Object.values(CORES),
  jeito: { volante: 1.08, freio: 1.14, piso: 1, treme: .8, mola: 66 },
  farol: [.872, .57], lanterna: [.855, -.95], garfo: { pv: [.80, .360], rk: .463 }, pezinho: [.105, .285, -.135],
  grau: { eq: .80, raspa: 1.22, cauda: [.49, -1.03], sobe: 8.0, cai: 4.8, segura: 3.2 },
  pose: { punho: [.300, 1.088, .162], pe: [.245, .350, -.098], pe2: [.205, .533, -.468], senta: [.818, -.31], senta2: [.888, -.640], tronco: .12, mao2: [.165, .885, -.76], tanque: [.06, .99, .02], chao: [.32, -.12], passa: [.74, 1.07], olho: [1.32, -.19], parado: .11 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .08, codigo: ['CG160', 'FAN'], letra: 'F',
  // comando no cabeçote e injeção: lenta redonda e baixa, ronco cheio no meio, ponteira abafada
  motor: { cil: 1, amp: [1], desl: [0], cano: [4.0, 4.9], larg: .092, corte: [690, 2150, .15], tique: [.045, 3600], sopro: .025, ronco: [116, 6], bico: [560, 5], rasga: 1.25 }, giro: [1400, 8500, .47] };
