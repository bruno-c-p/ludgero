// XRE 300 2016: 291,6 cc, 25,4 cv, cinco marchas, 151 kg. Alta, macia e boa de terra; anda mais que a CG e demora mais a deitar.
export const CORES_XRE = { vermelho: 0x9c1008, branco: 0xd9dad8, preto: 0x1a1b1d };
export const FICHA = {
  nome: 'XRE 300', L: 2.17, w: .30, hx: .30, wb: 1.417, zf: .7085, r: .3477, rt: .3246, tw: .09, y0: .26, h: 1.2, v: 38, acc: 6.0, grip: 1.03, m: 225, terra: .85, jeito: { volante: .82, freio: 1.08, piso: 1.3, mola: 48, amort: 5, treme: .6 }, idade: .22, cols: Object.values(CORES_XRE),
  farol: [1.01, .70], lanterna: [1.0, -.95], garfo: { pv: [1.0, .345], rk: .431 }, pezinho: [.092, .345, -.115],
  grau: { eq: .88, raspa: 1.40, cauda: [.68, -1.11], sobe: 8.6, cai: 4.8 }, // forte e alta: sobe fácil e raspa a rabeta só quase em pé
  pose: { punho: [.332, 1.173, .201], pe: [.205, .418, -.145], pe2: [.205, .592, -.36], senta: [1.006, -.262], senta2: [1.105, -.600], tronco: .13, mao2: [.185, 1.13, -.285], tanque: [.06, 1.08, .10], chao: [.35, -.10], passa: [.86, 1.20], olho: [1.43, -.14], parado: .12 },
};
const [y, z] = FICHA.pose.senta, [y2, z2] = FICHA.pose.senta2;
export const LUGARES = [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }];
export default { ficha: FICHA, moto: 1, lugares: LUGARES, rua: .08, codigo: 'XRE', letra: 'X', som: 'xre' };
