import { guarda } from './comando.js?v=9d3ef4aa3fa0';
const $ = i => document.getElementById(i), ESCOLHA = 'telemetria', FILA = 'ludgero_tel_';
// Quem não escolheu segue o pedido geral do navegador. Navegador comandado por programa (webdriver) é teste nosso, e a conferência depois de publicar abre o jogo que está no ar
const recusa = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || navigator.webdriver === true;
const apaga = () => { try { for (const k of Object.keys(localStorage)) if (k.startsWith(FILA)) localStorage.removeItem(k); } catch { } };

/** Lida do aparelho a cada vez, para desligar numa aba valer nas outras. Guarda 1 ligada, 0 desligada, 'visto' para quem viu o aviso e não respondeu. */
export const coleta = () => { const v = guarda.get(ESCOLHA, null); return v === 1 || v !== 0 && !recusa(); };

export function ligaColeta(liga) {
  const aviso = $('aviso'), chave = $('coleta'), mostra = () => { chave.checked = coleta(); };
  const escolhe = v => { if (!v) apaga(); guarda.set(ESCOLHA, v); aviso.hidden = true; if (coleta()) liga(); mostra(); };
  $('avisook').onclick = () => escolhe(1); $('avisonao').onclick = () => escolhe(0); chave.onchange = () => escolhe(chave.checked ? 1 : 0); addEventListener('storage', mostra);
  mostra(); if (!coleta()) return apaga(); liga();
  if (guarda.get(ESCOLHA, null) !== null) return;
  aviso.hidden = false; new IntersectionObserver((l, o) => { if (!l.some(x => x.isIntersecting)) return; o.disconnect(); if (guarda.get(ESCOLHA, null) === null) guarda.set(ESCOLHA, 'visto'); }).observe(aviso);
}
