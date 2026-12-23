// Parati quadrada (1987 a 1995): frente e portas do Gol; o teto comprido, a lateral de trás e a tampa inclinada foram medidos em duas fotos, uma de lado e uma de trás.
import { cria as nova, monta } from './quadrado_forma.js'; import { PAR as GOL } from './golq_forma.js';
export const EIXO = { zd: 1.10, zt: -1.258, r: .285, xd: .682, xt: .690 }, ARCO = [{ z: 1.10, y: .325, r: .325 }, { z: -1.238, y: .325, r: .322 }], CAIXA = [[-.90, .12, -2.24], [.90, 1.46, 2.02]];
export const PAR = {
  ...GOL,
  Pb: [[1.85, -.100], [1.5, -.047], [1.1, -.007], [.6, .006], [0, 0], [-.6, 0], [-1.2, -.004], [-1.7, -.012], [-2.05, -.026]],
  Pc: [[.7, -.045], [.2, -.024], [-.4, -.006], [-.8, .002], [-1.2, -.008], [-1.6, -.024], [-2.05, -.034]],
  tampa: [[.3, -2.060], [.55, -2.085], [.78, -2.106], [.88, -2.106], [.94, -2.092]],
  vigia: [[.90, -2.130], [1.01, -2.020], [1.10, -1.905], [1.20, -1.775], [1.30, -1.640]],
  teto: [[.3, 1.266], [.1, 1.322], [-.3, 1.360], [-.7, 1.364], [-1.1, 1.360], [-1.6, 1.346]],
  sobe: [[1.8, -.01], [.66, 0], [-.53, .03], [-1.2, .044], [-1.7, .055], [-2.1, .062]],
  vinco: [[1.7, .705], [.66, .741], [-.54, .763], [-1.3, .772], [-2.05, .772]],
  rz: [-1.85, -2.0], vz: [-2.06, -2.0], kz: [-1.3, -1.7],
};
export const cria = P => nova(P, { arcos: ARCO, cinta: .90, rampa: [.086, .046] });
export const S = monta(cria(PAR));
