// NXR 150 Bros ES 2009: 149,2 cc, 13,8 cv, cinco marchas, 118 kg, curso longo. Ponto forte: engole buraco, lombada e chão batido. Ponto fraco: banco alto e bico largo, no asfalto passa dos cem e acabou.
export const CORES = { vermelho: 0xc20f14, amarelo: 0xf2b705, preto: 0x131417, laranja: 0xe0560c };
const ficha = {
  nome: 'Bros 150', L: 2.04, w: .34, hx: .34, wb: 1.353, zf: .6765, r: .326, rt: .314, tw: .09, y0: .26, h: 1.15, v: 29.5, acc: 4.5, grip: .96, m: 195, idade: .3, vidros: 1, cols: Object.values(CORES),
  jeito: { volante: 1.10, freio: .92, piso: 1.42, treme: 1.0, mola: 44 }, relogio: 160,
  farol: [.955, .52], lanterna: [.905, -.95], garfo: { pv: [.80, .362], rk: .47 }, pezinho: [.105, .300, -.150],
  grau: { eq: .78, raspa: 1.20, cauda: [.63, -1.04], sobe: 8.4, cai: 4.6, segura: 3.3 },
  pose: { punho: [.322, 1.118, .162], pe: [.248, .358, -.105], pe2: [.205, .503, -.446], senta: [.868, -.27], senta2: [.950, -.620], tronco: .08, mao2: [.165, .900, -.70], tanque: [.06, 1.00, .04], chao: [.33, -.12], passa: [.80, 1.10], olho: [1.37, -.17], parado: .12 },
};
const [y, z] = ficha.pose.senta, [y2, z2] = ficha.pose.senta2;
export default { ficha, moto: 1, lugares: [{ em: [0, y - 1.045, z - .1] }, { em: [0, y2 - 1.045, z2 - .1] }], rua: .06, codigo: ['BROS', 'NXR'], letra: 'B',
  // escapamento alto, do lado da perna: batida seca e mais aberta que a da CG
  motor: { cil: 1, amp: [1], desl: [0], cano: [3.3, 4.3], larg: .108, corte: [760, 2350, .16], tique: [.055, 3300], sopro: .032, ronco: [124, 6.5], bico: [520, 5], rasga: 1.45 }, giro: [1400, 8300, .46] };
