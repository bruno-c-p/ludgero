const $ = i => document.getElementById(i); let responde = null, volta = null;
const fecha = sim => { const r = responde; if (!r) return; responde = null; $('dialogo').hidden = true; if (document.documentElement.dataset.modo !== 'toque') volta?.focus({ preventScroll: true }); r(sim); };

/** Pergunta por cima do menu e responde true só no botão de confirmar. No de perigo, quem começa em foco é Cancelar. */
export function pergunta({ titulo, texto, sim, perigo = false }) {
  fecha(false); const d = $('dialogo'), vai = $('disim'), nao = $('dinao'); volta = document.activeElement;
  $('dit').textContent = titulo; $('dip').textContent = texto; vai.textContent = sim; vai.className = perigo ? 'botao perigo' : 'botao sim'; d.classList.toggle('grave', perigo);
  vai.toggleAttribute('data-inicio', !perigo); nao.toggleAttribute('data-inicio', perigo);
  vai.onclick = () => fecha(true); nao.onclick = () => fecha(false); d.onclick = v => { if (v.target === d) fecha(false); };
  d.hidden = false; if (document.documentElement.dataset.modo !== 'toque') (perigo ? nao : vai).focus({ preventScroll: true });
  return new Promise(r => responde = r);
}
