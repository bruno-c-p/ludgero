// Motor sintetizado amostra por amostra. Roda dentro do AudioWorklet no jogo e direto no Node nos testes.
// Modelo: cada cilindro solta um pulso de gás no escapamento quando a válvula abre. No boxer do Fusca os canos
// dos dois lados têm comprimentos diferentes, então os pulsos chegam desiguais ao abafador: é isso que dá o
// "pó-pó-pó" embolado. Por cima vêm o tique das válvulas, o sopro da ventoinha e a aspiração do carburador.
import { FROTA } from '../frota/catalogo.js';
const TAU = Math.PI * 2;
class F2 {  // filtro de segunda ordem
  constructor(sr) { this.sr = sr; this.x1 = this.x2 = this.y1 = this.y2 = 0; this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = 0; }
  set(t, f, q, g = 0) { const w = TAU * Math.min(Math.max(f, 10), this.sr * .45) / this.sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (g / 40); let b0, b1, b2, a0, a1, a2; if (t === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (t === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (t === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; } this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; return this; }
  p(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}
// cil: cilindros; amp/desl: força e atraso de cada pulso (a desigualdade); cano: ida e volta nos dois canos (ms);
// larg: duração do pulso em fração do ciclo; corte: abafador (Hz parado, Hz a mais com pé embaixo, Hz por rpm);
// tique: válvulas [volume, Hz]; sopro: ventoinha; ronco: ressonância grave do abafador; turbo: assobio da turbina; bico: ressonância da ponteira
export const TIPOS = {
  fusca: { cil: 4, amp: [1, .74, .93, .62], desl: [0, .014, -.009, .022], cano: [5.1, 6.7], larg: .13, corte: [680, 1700, .2], tique: [.2, 2500], sopro: .1, ronco: [105, 7], bico: [560, 5], rasga: 1 },
  // Gol: AP 1.6 refrigerado a água. Quatro em linha com pulsos iguais, um cano só e comprido, abafador grande: ronco liso e grave, sem ventoinha e quase sem tique
  gol: { cil: 4, amp: [1, .96, .98, .95], desl: [0, .002, -.001, .002], cano: [7.6, 8.1], larg: .11, corte: [430, 1250, .17], tique: [.05, 3100], sopro: .025, ronco: [88, 6], bico: [410, 3.5], rasga: .8 },
  // Sandero Stepway: 1.6 de 16 válvulas com injeção. Mais liso e mais agudo que o Gol, comando duplo chiando de leve e ponteira aberta
  sandero: { cil: 4, amp: [1, .98, .99, .97], desl: [0, .001, -.001, .001], cano: [6.3, 6.8], larg: .10, corte: [480, 1520, .20], tique: [.065, 3700], sopro: .03, ronco: [97, 5], bico: [480, 4], rasga: .75 },
  // Onix: 1.0 turbo de três cilindros. Um pulso a cada 240 graus, um deles mais fraco: o ronco pulsado e mais grossinho de três bocas, bem abafado; o turbo só assobia baixinho com pé e giro
  onix: { cil: 3, amp: [1, .90, .80], desl: [0, .004, -.003], cano: [6.4, 7.3], larg: .12, corte: [400, 1150, .16], tique: [.035, 3600], sopro: .02, ronco: [98, 6], bico: [470, 3.5], rasga: .75, turbo: .05 },
  // Peugeot 307: 2.0 de 16 válvulas. Pulsos iguais e lenta macia, abafador maior que o do Gol; acima de meio giro a admissão aparece e o som fica cheio e mais aberto
  p307: { cil: 4, amp: [1, .98, .99, .97], desl: [0, .001, -.001, .001], cano: [8.4, 8.8], larg: .10, corte: [390, 1650, .21], tique: [.03, 3600], sopro: .035, ronco: [96, 5], bico: [470, 4], rasga: .7 },
  // Focus: 2.0 de comando duplo, todo em alumínio. Mais liso e abafado que o Gol, com o assobio da admissão no lugar do estalo do escape
  focus: { cil: 4, amp: [1, .985, .99, .98], desl: [0, .001, -.0005, .001], cano: [8.6, 9.4], larg: .10, corte: [340, 1500, .15], tique: [.022, 3900], sopro: .045, ronco: [96, 5], bico: [470, 2.6], rasga: .62 },
  // Opala: 151 de 2,5 litros. Quatro cilindros grandes e lentos, comando no bloco com tucho batendo, cano comprido: mais grave e mais áspero que os outros dois
  opala: { cil: 4, amp: [1, .88, .97, .84], desl: [0, .005, -.004, .006], cano: [9.0, 10.1], larg: .135, corte: [390, 1150, .16], tique: [.10, 1750], sopro: .04, ronco: [66, 8.5], bico: [330, 4.5], rasga: 1 },
  // moto: um cilindro só de 150 cc, estalado, com a corrente de comando zunindo
  moto: { cil: 1, amp: [1], desl: [0], cano: [2.9, 3.6], larg: .08, corte: [950, 2600, .15], tique: [.05, 3400], sopro: .03, ronco: [145, 5], bico: [720, 6], rasga: 1.6 },
  // XRE: um cilindro de 291,6 cc. Batida mais espaçada e cheia que a da CG, ponteira grande: grave, com um estouro curto quando abre
  xre: { cil: 1, amp: [1], desl: [0], cano: [4.2, 5.0], larg: .10, corte: [560, 1950, .15], tique: [.07, 2900], sopro: .03, ronco: [98, 6.5], bico: [500, 5], rasga: 1.5 },
  // dois tempos de 80 cc: explode a cada volta (dois pulsos iguais no ciclo de quatro tempos), sem válvulas, cano curto quase sem abafador: agudo e zunido
  dois: { cil: 2, amp: [1, .97], desl: [0, 0], cano: [1.7, 1.7], larg: .045, corte: [1900, 4600, .3], tique: [0, 3000], sopro: .02, ronco: [420, 3], bico: [1500, 10], rasga: 2 },
  // Biz: um cilindro de 124,9 cc com ponteira comprida e bem abafada. Miúda e redonda, mais mansa que a CG, com a corrente e as válvulas aparecendo na lenta
  biz: { cil: 1, amp: [1], desl: [0], cano: [3.3, 4.1], larg: .09, corte: [760, 2050, .13], tique: [.075, 3900], sopro: .025, ronco: [128, 5.5], bico: [610, 5], rasga: 1.15 },
  // scooter elétrica: zumbido do motor no cubo, que sobe com a velocidade, e um fio agudo do controlador quando puxa. Parada, silêncio
  eletrica: { cil: 1, amp: [1], desl: [0], cano: [3, 3], larg: .1, corte: [900, 0, 0], tique: [0, 3000], sopro: 0, ronco: [120, 0], bico: [900, 0], rasga: 0, eletrica: 1 },
  // Hilux: 3.0 turbodiesel de injeção direta. Pulsos cheios e curtos com a batida seca da combustão (bate: [volume, Hz]), giro baixo, abafador grande e o assobio da turbina
  hilux: { cil: 4, amp: [1, .93, .97, .90], desl: [0, .003, -.002, .004], cano: [8.4, 9.3], larg: .085, corte: [470, 1050, .17], tique: [.12, 2050], sopro: .05, ronco: [78, 8], bico: [360, 4], rasga: .7, bate: [.5, 1450], turbo: .045 },
  grande: { cil: 4, amp: [1, .9, .96, .86], desl: [0, .006, -.004, .008], cano: [9.5, 11], larg: .1, corte: [380, 700, .14], tique: [.13, 1300], sopro: .05, ronco: [72, 8], bico: [300, 3], rasga: .6 },
};
for (const k in FROTA) if (FROTA[k].motor) TIPOS[FROTA[k].som] = FROTA[k].motor; // veículo novo traz o som no próprio arquivo
export class Motor {
  constructor(sr, tipo = 'fusca', sem = 1) {
    this.sr = sr; this.T = TIPOS[tipo] || TIPOS.fusca; this.s = (sem * 7919 + 13) >>> 0 || 1; this.fase = 0; this.rpm = 0; this.carga = 0; this.vaga = 0; this.vagaAlvo = 0; this.cont = 0;
    const n = this.T.cil; this.pt = new Float32Array(n).fill(-1); this.pa = new Float32Array(n); this.pw = new Float32Array(n).fill(1);
    this.dl = [new Float32Array(2048), new Float32Array(2048)]; this.di = 0; this.lz = [0, 0];
    this.aba = new F2(sr); this.aba2 = new F2(sr); this.ron = new F2(sr).set('pk', this.T.ronco[0], 1.6, this.T.ronco[1]); this.bic = new F2(sr).set('pk', this.T.bico[0], 3.5, this.T.bico[1]); this.hp = new F2(sr).set('hp', 32, .707); this.ras = new F2(sr).set('bp', 1900, 1.1);
    this.t1 = new F2(sr).set('bp', this.T.tique[1], 9); this.t2 = new F2(sr).set('bp', this.T.tique[1] * 1.62, 7); this.ven = new F2(sr); this.b1 = new F2(sr).set('bp', this.T.bate?.[1] || 1500, 2.6); this.b2 = new F2(sr).set('bp', (this.T.bate?.[1] || 1500) * 1.9, 3.4); this.adm = new F2(sr).set('lp', 520, .8);
    this.arq = new F2(sr).set('bp', 950, 1.2); this.arq2 = new F2(sr).set('pk', 2300, 2, 8); this.chu = new F2(sr).set('lp', 280, .7); this.fa = 0; this.fv = 0; this.ft = 0; this.pre = 0; this.ult = 0; this.gas = new F2(sr).set('bp', 1100, .45); this.gas2 = new F2(sr).set('hp', 250, .7); this.tr = new Float32Array(n); this.mid = new F2(sr).set('bp', 520, .55);
  }
  r() { let s = this.s; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.s = s >>>= 0; return s / 4294967296; }
  // out: Float32Array; rpm do virabrequim; carga 0..1 (pé no acelerador); arr 0..1 (motor de arranque girando); fogo 0..1 (chance de cada cilindro queimar)
  zumbe(out, rpmA, carga) {
    const sr = this.sr, kr = 1 - Math.exp(-1 / (.03 * sr)); this.fa2 ||= 0;
    for (let i = 0; i < out.length; i++) {
      this.rpm += (rpmA - this.rpm) * kr; this.carga += (carga - this.carga) * kr; const g = Math.min(1, this.rpm / 1000), c = this.carga, w = this.r() * 2 - 1;   // g: fração da velocidade máxima
      this.fase = (this.fase + (34 + 300 * g) / sr) % 1; this.fa2 = (this.fa2 + (2100 + 500 * g) / sr) % 1; const f = TAU * this.fase, liga = Math.min(1, g * 9);
      const zum = Math.sin(f) * .5 + Math.sin(f * 2 + .6) * .30 + Math.sin(f * 3 + 1.1) * .16 * (.4 + c) + Math.sin(f * 6) * .10 * (.3 + c), fio = Math.sin(TAU * this.fa2) * .022 * c * (1 - g * .6);
      out[i] = (zum * (.16 + .55 * c) * (1 - .35 * g) + fio + this.arq.p(w) * .10 * g) * liga * .6;
    }
  }
  proc(out, rpmA, carga, arr, fogo) {
    if (this.T.eletrica) return this.zumbe(out, fogo > 0 ? rpmA : 0, carga);
    const T = this.T, sr = this.sr, n = T.cil, N = out.length, kr = 1 - Math.exp(-1 / (.02 * sr)), kc = 1 - Math.exp(-1 / (.03 * sr));
    for (let i = 0; i < N; i++) {
      if (!(this.cont++ & 63)) {   // ajustes lentos, a cada 64 amostras
        if (this.r() < .004) this.vagaAlvo = this.r() * 2 - 1; this.vaga += (this.vagaAlvo - this.vaga) * .02;
        const fm = T.corte[0] + T.corte[1] * this.carga + T.corte[2] * this.rpm; this.aba.set('lp', fm, .9); this.aba2.set('lp', fm * 1.7, .6); this.ven.set('bp', 480 + this.rpm * .3, 1.1);
      }
      this.rpm += (rpmA - this.rpm) * kr; this.carga += (carga - this.carga) * kc; const c = this.carga;
      let estalo = 0; const lenta = Math.max(0, 1 - this.rpm / 1500), rpm = Math.max(0, this.rpm * (1 + .014 * this.vaga * lenta));
      // no arranque o giro cai a cada compressão: é o "ruh-ruh-ruh"
      const comp = arr > 0 ? Math.max(0, Math.cos(TAU * n * this.fase)) ** 2 : 0, fc = rpm / 120 * (1 - .3 * comp * arr), f0 = this.fase; this.fase += fc / sr; let virou = 0; if (this.fase >= 1) { this.fase -= 1; virou = 1; for (let k = 0; k < n; k++) this.tr[k] = (this.r() - .5) * (.012 + .03 * lenta) / n; }
      for (let k = 0; k < n; k++) {
        const q = (k + .5) / n + T.desl[k] + this.tr[k]; const passou = virou ? (q > f0 || q <= this.fase) : (q > f0 && q <= this.fase);
        if (passou && fc > .3) {
          if (this.r() < fogo) {
            let a = T.amp[k] * (1 + (this.r() + this.r() - 1) * (.1 + .3 * lenta) * (1 - c * .6)) * (.34 + .66 * c);
            if (c < .06 && rpm > 1800) a *= this.r() < .07 ? 2.4 : .55;                     // freio-motor: abafa, com um estouro de vez em quando
            if (lenta > .5 && this.r() < .025) a *= .4;                                       // falha de lenta
            if (T.bate) estalo += (.55 + .45 * this.r()) * (.62 + .38 * lenta + .25 * c);                 // diesel: o combustível pega de uma vez e o bloco inteiro bate
            this.pa[k] = a; this.pt[k] = 0; this.pw[k] = (.0022 + T.larg * .3 / Math.max(fc, 2)) * sr;
          }
          this.ult = .5 + this.r() * .5;                                                       // válvula fechando
        }
      }
      let e0 = 0, e1 = 0, envs = 0;
      for (let k = 0; k < n; k++) { if (this.pt[k] < 0) continue; const x = this.pt[k] / this.pw[k]; if (x > 2.2) { this.pt[k] = -1; continue; } const s = x / .18 * Math.exp(1 - x / .18), v = this.pa[k] * s * (1 + (this.r() * 2 - 1) * (.22 + .5 * c)); if (k & 1) e1 += v; else e0 += v; envs += this.pa[k] * s; this.pt[k]++; }
      // os dois canos: cada um devolve parte da onda invertida, com o seu tempo
      const D0 = T.cano[0] * .001 * sr | 0, D1 = T.cano[1] * .001 * sr | 0, di = this.di; this.di = (di + 1) & 2047;
      const r0 = this.dl[0][(di - D0) & 2047], r1 = this.dl[1][(di - D1) & 2047]; this.lz[0] += (r0 - this.lz[0]) * .42; this.lz[1] += (r1 - this.lz[1]) * .42;
      const y0 = e0 - .52 * this.lz[0], y1 = e1 - .52 * this.lz[1]; this.dl[0][di] = y0; this.dl[1][di] = y1;
      let m = this.aba2.p(this.aba.p(y0 + y1 * .92)); m = this.bic.p(this.ron.p(m)) + this.mid.p(y0 - y1 * .8) * .5;
      const dr = 1 + 2.2 * c * T.rasga; let esc = Math.tanh(m * dr * .8) / dr * 1.25; esc += this.ras.p(esc * esc * esc) * c * T.rasga * 1.6;   // pé embaixo rasga o som
      // mecânica
      const w = this.r() * 2 - 1; let mec = 0;
      if (this.ult > 0) { mec = this.ult; this.ult = 0; } const tq = (this.t1.p(mec) + this.t2.p(mec) * .7) * T.tique[0] * 14 * (.6 + .4 * rpm / 4500) * Math.min(1, fogo + arr);
      const giro = Math.min(1.3, rpm / 4500), vent = this.ven.p(w) * T.sopro * giro ** 1.6 * 1.1; this.fv += rpm / 60 * 15.7 / sr; const apito = Math.sin(TAU * this.fv) * T.sopro * .1 * giro;
      const adm = this.adm.p(w) * envs * c * .5, gas = this.gas2.p(this.gas.p(w)) * envs * (.3 + .5 * c);
      let y = esc + tq + vent + apito + adm + gas;
      if (T.bate) y += (this.b1.p(estalo) + this.b2.p(estalo) * .55) * T.bate[0] * 14;
      if (T.turbo) { // a turbina demora a encher e a esvaziar: a pressão segue a carga com atraso, e o assobio sobe com ela
        const quer = c * Math.min(1, Math.max(0, (rpm - 1100) / 1900)); this.pre += (quer - this.pre) / ((quer > this.pre ? .35 : .18) * sr); const h = 2600 + 4200 * this.pre; this.ft = (this.ft + h / sr) % 1; y += (Math.sin(TAU * this.ft) * .5 + w * .22) * T.turbo * this.pre * this.pre;
      }
      if (arr > 0) {                                                                           // motor de arranque: engrenagem gemendo e o sopro da compressão
        this.fa += fc * 130 * 2 / sr * (1 + (this.r() - .5) * .5); const d = this.fa % 1, serra = d * 2 - 1;
        y += (this.arq2.p(this.arq.p(serra + w * .5)) * (1 - .35 * comp) * .11 + this.chu.p(w) * comp * .5) * arr;
      }
      out[i] = this.hp.p(y) * .5;
    }
  }
}
// Catraca e corrente da bicicleta: tiques da roda livre quando não pedala, corrente e pneu fino quando pedala.
export class Catraca {
  constructor(sr) { this.sr = sr; this.s = 99991; this.f = 0; this.c = 0; this.a = new F2(sr).set('bp', 3300, 8); this.b = new F2(sr).set('bp', 5400, 6); this.p = new F2(sr).set('bp', 750, .7); this.k = new F2(sr).set('bp', 2100, 2.5); this.v = 0; this.pd = 0; }
  r() { let s = this.s; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.s = s >>>= 0; return s / 4294967296; }
  proc(out, vel, pedal) {
    const sr = this.sr; for (let i = 0; i < out.length; i++) {
      this.v += (vel - this.v) * .0005; this.pd += (pedal - this.pd) * .001; const v = this.v, livre = 1 - this.pd; this.f += v / 2.1 * 18 / sr; let e = 0; if (this.f >= 1) { this.f -= 1; if (v > .4) e = (.6 + this.r() * .4) * livre; }
      this.c += 1.25 * 46 / sr * this.pd; const w = this.r() * 2 - 1, dente = .5 + .5 * Math.sin(TAU * this.c);
      out[i] = (this.a.p(e) + this.b.p(e) * .6) * 2.2 + this.p.p(w) * Math.min(1, v / 9) ** 1.4 * .1 + this.k.p(w) * dente * this.pd * Math.min(1, v / 3) * .06;
    }
  }
}
if (typeof registerProcessor === 'function') {
  registerProcessor('motor', class extends AudioWorkletProcessor {
    static get parameterDescriptors() { return [{ name: 'rpm', defaultValue: 0, automationRate: 'k-rate' }, { name: 'carga', defaultValue: 0, automationRate: 'k-rate' }, { name: 'arr', defaultValue: 0, automationRate: 'k-rate' }, { name: 'fogo', defaultValue: 1, automationRate: 'k-rate' }]; }
    constructor(o) { super(); const p = o.processorOptions || {}; this.m = new Motor(sampleRate, p.tipo, p.sem); this.port.onmessage = e => { if (e.data.tipo) this.m = new Motor(sampleRate, e.data.tipo, p.sem); }; }
    process(_, out, p) { this.m.proc(out[0][0], p.rpm[0], p.carga[0], p.arr[0], p.fogo[0]); return true; }
  });
  registerProcessor('catraca', class extends AudioWorkletProcessor {
    static get parameterDescriptors() { return [{ name: 'vel', defaultValue: 0, automationRate: 'k-rate' }, { name: 'pedal', defaultValue: 0, automationRate: 'k-rate' }]; }
    constructor() { super(); this.m = new Catraca(sampleRate); }
    process(_, out, p) { this.m.proc(out[0][0], p.vel[0], p.pedal[0]); return true; }
  });
}
