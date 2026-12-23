// Biz 125 2023: 124,9 cc, 9,2 cv, quatro marchas com embreagem automática, 100 kg. Leve, fraca e fácil: arranca macio e chega a uns 90 km/h.
export const CORES_BIZ = { vermelho: 0xb30a10, branco: 0xdfe3e9, marrom: 0x54200f, perola: 0xe3dccf, cinza: 0x6b6964 };
export const FICHA = {
  jeito: { volante: 1.25, freio: .9, piso: .84, treme: 1.4, mola: 86 },
  nome: 'Biz 125', L: 1.894, w: .26, hx: .26, wb: 1.264, zf: .632, r: .276, rt: .258, tw: .06, y0: .19, h: 1.09, v: 25, acc: 3.3, grip: .98, m: 175, idade: .24, vidros: 1, cols: Object.values(CORES_BIZ), metal: [CORES_BIZ.marrom, CORES_BIZ.cinza],
  dentro: { [CORES_BIZ.vermelho]: 0x1b1c1e, [CORES_BIZ.branco]: 0x1d2c6a, [CORES_BIZ.marrom]: 0x867857, [CORES_BIZ.perola]: 0x574339, [CORES_BIZ.cinza]: 0x1b1c1e }, // capa interna, banco e costas do guidão
  farol: [.985, .40], lanterna: [.755, -.87], garfo: { pv: [.829, .305], rk: .463 }, pezinho: [.098, .215, .02],
  grau: { eq: .76, raspa: 1.10, cauda: [.36, -.98], sobe: 7, cai: 4.6, segura: 3.5 }, // pequena e mansa: pede mais acelerador para subir
  pose: { punho: [.285, 1.019, .192], pe: [.255, .312, -.02], pe2: [.192, .285, -.435], senta: [.915, -.19], senta2: [.965, -.56], tronco: .10, mao2: [.185, 1.02, -.26], tanque: [.05, .80, -.05], chao: [.32, -.08], passa: [.70, 1.02], olho: [1.34, -.10], parado: .10 },
};
const [y, z] = FICHA.pose.senta, [y2, z2] = FICHA.pose.senta2;
export const LUGARES = [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }];
export default { ficha: FICHA, moto: 1, lugares: LUGARES, rua: .24, codigo: 'BIZ', letra: 'Z', som: 'biz' };
