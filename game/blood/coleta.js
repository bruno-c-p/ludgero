import { guarda } from './comando.js?v=88c5adf16be9';
const $ = i => document.getElementById(i), ESCOLHA = 'telemetria', FILA = 'ludgero_tel_';
const apaga = () => { try { for (const k of Object.keys(localStorage)) if (k.startsWith(FILA)) localStorage.removeItem(k); } catch { } window.VISIT?.stop(); };

/** The rule is in the inline script of index.html, which needs it before any module arrives. On the device: 1 on, 0 off, 'visto' for someone who saw the notice and did not answer. */
export const coleta = () => window.VISIT?.allowed() ?? false;
/** On a first visit nothing is sent before the notice is on screen. */
export const maySend = () => window.VISIT?.told() ?? false;

export function ligaColeta(liga) {
  const aviso = $('aviso'), chave = $('coleta');
  const reflete = () => { chave.checked = coleta(); if ([0, 1].includes(guarda.get(ESCOLHA, null))) aviso.hidden = true; if (coleta()) { window.VISIT.start(); liga(); } else apaga(); };
  const escolhe = v => { if (!v) apaga(); guarda.set(ESCOLHA, v); aviso.hidden = true; reflete(); };
  $('avisook').onclick = () => escolhe(1); $('avisonao').onclick = () => escolhe(0); chave.onchange = () => escolhe(chave.checked ? 1 : 0);
  addEventListener('storage', v => { if (v.key === 'gtasl_' + ESCOLHA || v.key === null) reflete(); }); // a escolha feita em outra aba
  reflete(); if (!coleta() || guarda.get(ESCOLHA, null) !== null) return;
  aviso.hidden = false; new IntersectionObserver((l, o) => { if (!l.some(x => x.isIntersecting)) return; o.disconnect(); if (guarda.get(ESCOLHA, null) === null) guarda.set(ESCOLHA, 'visto'); window.VISIT.noticed(); }).observe(aviso);
}
