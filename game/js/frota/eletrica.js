// Scooter elétrica pequena, de banco e sem placa: motor de 1000 W no cubo de trás, limitada a 32 km/h. Leve, quieta e de arranque macio.
export const CORES = { grafite: 0x5b6066, preto: 0x17181b, branco: 0xe6e6e2, vermelho: 0x9e1218, azul: 0x1f4f8f, verdeagua: 0x7fb8a8, rosa: 0xd89aa6, creme: 0xd9cba6 };
export const FICHA = {
  nome: 'Motinha elétrica', L: 1.75, w: .30, hx: .28, wb: 1.24, zf: .62, r: .21, rt: .21, tw: .08, y0: .17, h: 1.1, v: 8.9, acc: 2.1, grip: .92, m: 135, idade: .18, eletrica: 1, semPlaca: 1, cols: Object.values(CORES), metal: [CORES.grafite, CORES.azul],
  farol: [.79, .62], lanterna: [.60, -.90], garfo: { pv: [.90, .335], rk: .35 }, pezinho: [.075, .185, -.10],
  grau: { eq: .72, raspa: 1.12, cauda: [.34, -.91], sobe: 6, cai: 4.2, segura: 3.6 }, // fraca: sobe devagar, mas é mansa no ponto
  pose: { punho: [.295, 1.02, .21], pe: [.105, .318, .195], pe2: [.205, .330, -.36], senta: [.872, -.27], senta2: [.892, -.575], tronco: .06, mao2: [.150, .80, -.63], tanque: [.06, 1.0, .25], chao: [.31, -.02], passa: [.60, .92], olho: [1.38, -.30], parado: .06 },
};
const [y, z] = FICHA.pose.senta, [y2, z2] = FICHA.pose.senta2;
export const LUGARES = [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }];
export default { ficha: FICHA, moto: 1, lugares: LUGARES, rua: .07, codigo: 'ELETRICA', letra: 'E', som: 'eletrica' };
