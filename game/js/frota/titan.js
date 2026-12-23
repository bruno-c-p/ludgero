// CG 125 Titan 1995: 124 cc de varetas, 12,5 cv, cinco marchas, partida no pedal, 108 kg. Ponto forte: ágil e valente no chão batido, vira curto e não sacode. Ponto fraco: tambor nas duas rodas, freia comprido.
export const CORES = { azul: 0x14115c, vermelho: 0xa30f16, verde: 0x0c4f57, preto: 0x141518 };
const ficha = {
  nome: 'CG 125 Titan', L: 1.96, w: .30, hx: .30, wb: 1.30, zf: .65, r: .3015, rt: .3095, tw: .075, y0: .2, h: 1.12, v: 30, acc: 4.0, grip: .97, m: 183, idade: .42, vidros: 1, cols: Object.values(CORES), relogio: 140,
  jeito: { volante: 1.18, freio: .72, piso: 1.12, treme: .95, mola: 62, terra: .6 },
  farol: [.919, .54], lanterna: [.783, -.97], garfo: { pv: [.80, .355], rk: .463 }, pezinho: [.105, .285, -.115],
  grau: { eq: .80, raspa: 1.26, cauda: [.50, -1.03], sobe: 7.4, cai: 4.7, segura: 3.2 },
  pose: { punho: [.294, 1.042, .211], pe: [.245, .345, -.100], pe2: [.195, .365, -.428], senta: [.812, -.30], senta2: [.858, -.620], tronco: .12, mao2: [.155, .83, -.72], tanque: [.06, .92, .02], chao: [.32, -.12], passa: [.72, 1.05], olho: [1.30, -.19], parado: .11 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .06, codigo: 'TITAN', letra: 'T',
  // um cilindro de varetas: batida seca, tique de tucho bem à mostra e ponteira comprida cromada
  motor: { cil: 1, amp: [1], desl: [0], cano: [3.7, 4.4], larg: .088, corte: [820, 2250, .14], tique: [.10, 2700], sopro: .02, ronco: [122, 6], bico: [660, 5.5], rasga: 1.35 }, giro: [1350, 8000, .48] };
