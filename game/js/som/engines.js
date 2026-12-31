import { FROTA } from '../frota/catalogo.js';
export const TIPOS = {
  fusca: { cil: 4, amp: [1, .74, .93, .62], desl: [0, .014, -.009, .022], cano: [5.1, 6.7], larg: .13, corte: [680, 1700, .2], tique: [.2, 2500], sopro: .1, ronco: [105, 7], bico: [560, 5], rasga: 1 },
  gol: { cil: 4, amp: [1, .96, .98, .95], desl: [0, .002, -.001, .002], cano: [7.6, 8.1], larg: .11, corte: [430, 1250, .17], tique: [.05, 3100], sopro: .025, ronco: [88, 6], bico: [410, 3.5], rasga: .8 },
  sandero: { cil: 4, amp: [1, .98, .99, .97], desl: [0, .001, -.001, .001], cano: [6.3, 6.8], larg: .10, corte: [480, 1520, .20], tique: [.065, 3700], sopro: .03, ronco: [97, 5], bico: [480, 4], rasga: .75 },
  onix: { cil: 3, amp: [1, .90, .80], desl: [0, .004, -.003], cano: [6.4, 7.3], larg: .12, corte: [400, 1150, .16], tique: [.035, 3600], sopro: .02, ronco: [98, 6], bico: [470, 3.5], rasga: .75, turbo: .05 },
  p307: { cil: 4, amp: [1, .98, .99, .97], desl: [0, .001, -.001, .001], cano: [8.4, 8.8], larg: .10, corte: [390, 1650, .21], tique: [.03, 3600], sopro: .035, ronco: [96, 5], bico: [470, 4], rasga: .7 },
  focus: { cil: 4, amp: [1, .985, .99, .98], desl: [0, .001, -.0005, .001], cano: [8.6, 9.4], larg: .10, corte: [340, 1500, .15], tique: [.022, 3900], sopro: .045, ronco: [96, 5], bico: [470, 2.6], rasga: .62 },
  opala: { cil: 4, amp: [1, .88, .97, .84], desl: [0, .005, -.004, .006], cano: [9.0, 10.1], larg: .135, corte: [390, 1150, .16], tique: [.10, 1750], sopro: .04, ronco: [66, 8.5], bico: [330, 4.5], rasga: 1 },
  moto: { cil: 1, amp: [1], desl: [0], cano: [2.9, 3.6], larg: .08, corte: [950, 2600, .15], tique: [.05, 3400], sopro: .03, ronco: [145, 5], bico: [720, 6], rasga: 1.6 },
  xre: { cil: 1, amp: [1], desl: [0], cano: [4.2, 5.0], larg: .10, corte: [560, 1950, .15], tique: [.07, 2900], sopro: .03, ronco: [98, 6.5], bico: [500, 5], rasga: 1.5 },
  dois: { cil: 2, amp: [1, .97], desl: [0, 0], cano: [1.7, 1.7], larg: .045, corte: [1900, 4600, .3], tique: [0, 3000], sopro: .02, ronco: [420, 3], bico: [1500, 10], rasga: 2 },
  biz: { cil: 1, amp: [1], desl: [0], cano: [3.3, 4.1], larg: .09, corte: [760, 2050, .13], tique: [.075, 3900], sopro: .025, ronco: [128, 5.5], bico: [610, 5], rasga: 1.15 },
  eletrica: { cil: 1, amp: [1], desl: [0], cano: [3, 3], larg: .1, corte: [900, 0, 0], tique: [0, 3000], sopro: 0, ronco: [120, 0], bico: [900, 0], rasga: 0, eletrica: 1 },
  hilux: { cil: 4, amp: [1, .93, .97, .90], desl: [0, .003, -.002, .004], cano: [8.4, 9.3], larg: .085, corte: [470, 1050, .17], tique: [.12, 2050], sopro: .05, ronco: [78, 8], bico: [360, 4], rasga: .7, bate: [.5, 1450], turbo: .045 },
  grande: { cil: 4, amp: [1, .9, .96, .86], desl: [0, .006, -.004, .008], cano: [9.5, 11], larg: .1, corte: [380, 700, .14], tique: [.13, 1300], sopro: .05, ronco: [72, 8], bico: [300, 3], rasga: .6 },
};
for (const v of Object.values(Object(FROTA))) if (v.motor) TIPOS[v.som] = v.motor;
export const MAX_CYLINDERS = 8;
export function engineNumbers(type) {
  const t = TIPOS[type] || TIPOS.fusca, each = list => Array.from({ length: MAX_CYLINDERS }, (_, i) => list[i] ?? 0);
  return Float64Array.of(t.cil, ...each(t.amp), ...each(t.desl), ...t.cano, t.larg, ...t.corte, ...t.tique, t.sopro, ...t.ronco, ...t.bico, t.rasga, ...(t.bate ?? [0, 0]), t.turbo ?? 0, t.eletrica ?? 0);
}
