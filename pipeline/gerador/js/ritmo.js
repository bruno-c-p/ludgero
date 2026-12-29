// Pace: adjusts the resolution to keep the game at 60 frames per second. It only knows the time between frames, which on a 60 Hz screen never goes above 60:
// so, to go up, it tries; if a frame is late, it goes back and waits twice as long before trying again.
const WINDOW = 45, OUTSIDE = 3, TARGET = 1 / 60, LATE = .0177, HEAVY = .0182, FIRM = .0173;
export class Ritmo {
  constructor({ fora: outside = OUTSIDE, tarde: late = LATE, firme: firm = FIRM, pesado: heavy = HEAVY, calma: calm = 8, aprova: approve = 6, folga: slack = 0 } = {}) { this.folga = slack; this.calma = calm; this.aprova = approve; this.fora = outside; this.tarde = late; this.firme = firm; this.pesado = heavy; this.t = []; this.js = 0; this.fixa = 0; this.zera(1); }
  zera(e = this.escala) { this.escala = e; this.t.length = 0; this.js = 0; this.bom = 0; this.espera = this.calma; this.prova = 0; this.idade = 0; this.caiu = 0; }
  mudou() { this.caiu = 0; if (!this.prova) this.espera = this.calma; }
  quadro(dt, js, floor) {
    this.t.push(dt); this.js += js; if (this.t.length < WINDOW) return false;
    const l = this.t.sort((a, b) => a - b), n = WINDOW - this.fora; let m = 0; for (let i = 0; i < n; i++) m += l[i] / n; const p = this.js / WINDOW; l.length = 0; this.js = 0; this.media = m;
    if (this.fixa) return false;
    const e = this.escala, limit = e > floor + .001 ? this.tarde : this.pesado, ground = e > floor + .001 ? floor : .5;
    if (m > (this.prova ? this.firme : limit)) {
      this.bom = 0; if (e >= .9) this.caiu = 1; if (this.prova) { this.escala = this.prova; this.prova = 0; this.espera = Math.max(this.caiu ? this.folga : 0, Math.min(240, this.espera * 2)); return true; }
      if (e <= ground || p > m * .75) return false;
      this.escala = Math.max(ground, e * Math.min(.96, Math.max(.8, Math.sqrt(TARGET / m)))); if (this.caiu) this.espera = Math.max(this.espera, this.folga); return true;
    }
    if (this.prova && ++this.idade >= this.aprova) { this.prova = 0; this.espera = Math.max(this.calma, this.caiu && e >= .9 ? this.folga : 0); } if (this.prova || e >= 1 || m > this.tarde) { this.bom = 0; return false; }
    if (++this.bom < (m < .0125 ? Math.max(4, this.caiu && e >= .9 ? this.folga : 0) : this.espera)) return false;
    this.bom = 0; this.idade = 0; this.prova = e; this.escala = Math.min(1, e * 1.06); return true;
  }
}
