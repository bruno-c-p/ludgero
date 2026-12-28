export const DEGRAUS = [1, .85, .72], MENOR = DEGRAUS.at(-1);
export function folego(muda) {
  const LENTO = 40, FOLGADO = 56, GANHO = 1.06, OLHADA = 3, ASSENTA = 1;
  let n = 0, t = 0, soma = 0, antes = 0, falta = 0, recuo = 20, folga = 0, espera = 15, pula = ASSENTA;
  const vai = k => { n = k; t = soma = folga = 0; pula = ASSENTA; muda(DEGRAUS[n]); };
  return (fps, seg) => {
    if (fps === null) { t = soma = folga = 0; pula = ASSENTA; return; }
    if (falta > 0) falta -= seg; if (pula > 0) { pula -= seg; return; }
    t += seg; soma += fps * seg; if (t < OLHADA) return; const m = soma / t; t = soma = 0;
    if (antes) { const serve = m > antes * GANHO; antes = 0; if (!serve) { falta = recuo; recuo = Math.min(recuo * 2, 480); vai(n - 1); } return; }
    if (m < LENTO) { folga = 0; if (n < DEGRAUS.length - 1 && falta <= 0) { antes = m; vai(n + 1); } }
    else if (m > FOLGADO && n) { if ((folga += OLHADA) >= espera) { espera = Math.min(espera * 2, 480); vai(n - 1); } }
    else folga = 0;
  };
}
