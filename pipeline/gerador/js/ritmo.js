// Ritmo: ajusta a resolução para o jogo ficar em 60 quadros por segundo. Só sabe o tempo entre quadros, que na tela de 60 Hz nunca passa de 60:
// por isso, para subir, experimenta; se o quadro atrasar, volta e espera o dobro antes de tentar de novo.
const JANELA = 45, FORA = 3, ALVO = 1 / 60, TARDE = .0177, PESADO = .0182, FIRME = .0173; // PESADO: abaixo do piso a resolução só cai se o jogo estiver a menos de 55 quadros
export class Ritmo {
  // fora, tarde, firme e pesado: a régua. A versão em Blood usa uma mais dura, porque descartar três quadros de cada 45 deixa passar 56 por segundo
  // calma e aprova: quantas janelas espera antes de tentar subir e quantas a subida precisa aguentar
  // folga: a espera depois de a subida falhar ou não se manter perto do teto, para a resolução não ficar indo e voltando ali
  constructor({ fora = FORA, tarde = TARDE, firme = FIRME, pesado = PESADO, calma = 8, aprova = 6, folga = 0 } = {}) { this.folga = folga; this.calma = calma; this.aprova = aprova; this.fora = fora; this.tarde = tarde; this.firme = firme; this.pesado = pesado; this.t = []; this.js = 0; this.fixa = 0; this.zera(1); }
  zera(e = this.escala) { this.escala = e; this.t.length = 0; this.js = 0; this.bom = 0; this.espera = this.calma; this.prova = 0; this.idade = 0; this.caiu = 0; }
  // o jogador foi para outro lugar: as subidas que falharam lá não valem aqui
  mudou() { this.caiu = 0; if (!this.prova) this.espera = this.calma; }
  // dt = tempo desde o quadro anterior e js = parte do processador, em segundos; piso = até onde a resolução cai em busca dos 60. Diz se a escala mudou
  quadro(dt, js, piso) {
    this.t.push(dt); this.js += js; if (this.t.length < JANELA) return false;
    const l = this.t.sort((a, b) => a - b), n = JANELA - this.fora; let m = 0; for (let i = 0; i < n; i++) m += l[i] / n; const p = this.js / JANELA; l.length = 0; this.js = 0; this.media = m; // os piores ficam fora: engasgo não é falta de placa
    if (this.fixa) return false; // ?res trava a resolução, para medir
    const e = this.escala, limite = e > piso + .001 ? this.tarde : this.pesado, chao = e > piso + .001 ? piso : .5;
    if (m > (this.prova ? this.firme : limite)) { // logo depois de subir, a régua é mais dura
      this.bom = 0; if (e >= .9) this.caiu = 1; if (this.prova) { this.escala = this.prova; this.prova = 0; this.espera = Math.max(this.caiu ? this.folga : 0, Math.min(240, this.espera * 2)); return true; }
      if (e <= chao || p > m * .75) return false; // com o processador no limite, baixar a resolução não adianta
      this.escala = Math.max(chao, e * Math.min(.96, Math.max(.8, Math.sqrt(ALVO / m)))); if (this.caiu) this.espera = Math.max(this.espera, this.folga); return true;
    }
    if (this.prova && ++this.idade >= this.aprova) { this.prova = 0; this.espera = Math.max(this.calma, this.caiu && e >= .9 ? this.folga : 0); } if (this.prova || e >= 1 || m > this.tarde) { this.bom = 0; return false; }
    if (++this.bom < (m < .0125 ? Math.max(4, this.caiu && e >= .9 ? this.folga : 0) : this.espera)) return false;
    this.bom = 0; this.idade = 0; this.prova = e; this.escala = Math.min(1, e * 1.06); return true;
  }
}
