import { guarda } from './comando.js?v=';
// Um bit por efeito, na ordem de Sem.de em blood/jogo/pintor.blood. O celular só tem o brilho.
export const EFEITOS = { brilho: 1, cantos: 2, ar: 4, borrao: 8, reflexo: 16 };
const entre = (a, b) => v => typeof v === 'number' && v >= a && v <= b, um = (...l) => v => l.includes(v), LADOS = { true: [1024, 0, 2048], false: [1024, 0, 3072] };
// O padrão é o jogo de quem nunca abriu Opções. `bordas` sem valor é o que o aparelho escolhe em aparelho.js
/** @type {Record<keyof Options, [any, (v: any) => boolean]>} */
const OPCOES = {
  q: [1, um(-1, 0, 1, 2)], esc: [undefined, entre(1, 100)], auto: [1, um(0, 1)], sens: [1, entre(.3, 2.5)], inv: [0, um(0, 1)],
  limite: [0, um(0, 30, 60)], bordas: [undefined, um(0, 2, 4)], sombra: [1, um(0, 1, 2)], longe: [2, um(0, 1, 2)], sem: [0, v => Number.isInteger(v) && v >= 0 && v < 32], fps: [0, um(0, 1)],
};
const FINOS = ['limite', 'bordas', 'sombra', 'longe', 'sem', 'fps'];

/** @returns {Options} */
export function leOpcoes() { const g = guarda.get('opt', {}); return /** @type {any} */ (Object.fromEntries(Object.entries(OPCOES).map(([k, [padrao, serve]]) => [k, serve(g[k]) ? g[k] : padrao]))); }
export const gravaOpcoes = opt => guarda.set('opt', { ...guarda.get('opt', {}), ...opt });
export const ladoDaSombra = (opt, celular) => LADOS[celular][opt.sombra];

/** Quantas amostras a placa aceita na borda, das que o menu oferece. */
export function bordasAceitas(gl, cor) {
  const l = [cor, gl.DEPTH_COMPONENT32F].map(f => [...gl.getInternalformatParameter(gl.RENDERBUFFER, f, gl.SAMPLES) || []]);
  return [0, ...[2, 4].filter(n => l.every(x => x.includes(n)))];
}

/** Um quadro por vez da tela, pulando os que passam de `limite` por segundo. A conta anda com o relógio, então numa tela de 144 o limite de 60 dá 60 em média. */
export function ritmoDaTela() {
  let vez = 0;
  return (t, limite) => { if (!limite) return true; if (t < vez - 2) return false; const passo = 1000 / limite; vez = Math.max(vez + passo, t + passo / 2); return true; };
}

export function ligaAjustes({ opt, bordas, amostras, presa, celular, muda, reopens = () => false }) {
  const ops = document.getElementById('ops'), volta = document.getElementById('volta'), recarrega = document.getElementById('recarrega');
  const segs = [...ops.querySelectorAll('[data-op]')], chaves = [...ops.querySelectorAll('[data-efeito]')], fps = document.getElementById('verfps');
  const padrao = k => k === 'bordas' ? amostras : OPCOES[k][0], valor = k => opt[k] ?? padrao(k), nasceu = valor('bordas');
  const mostra = () => {
    for (const s of segs) for (const b of s.children) { const on = +b.dataset.v === valor(s.dataset.op); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
    for (const c of chaves) c.checked = !(opt.sem & EFEITOS[c.dataset.efeito]);
    fps.checked = !!opt.fps; volta.hidden = FINOS.every(k => valor(k) === padrao(k)); recarrega.hidden = !reopens() && (presa || valor('bordas') === nasceu);
  };
  const poe = novo => { Object.assign(opt, novo); gravaOpcoes(opt); mostra(); muda(); };
  for (const s of segs) s.onclick = v => { const b = v.target.closest('button'); if (b) poe({ [s.dataset.op]: +b.dataset.v }); };
  for (const c of chaves) c.onchange = () => { const n = EFEITOS[c.dataset.efeito]; poe({ sem: c.checked ? opt.sem & ~n : opt.sem | n }); };
  fps.onchange = () => poe({ fps: fps.checked ? 1 : 0 });
  volta.onclick = () => poe(Object.fromEntries(FINOS.map(k => [k, OPCOES[k][0]])));
  recarrega.querySelector('button').onclick = () => location.reload();
  for (const b of ops.querySelectorAll('[data-op=bordas] button')) b.hidden = !bordas.includes(+b.dataset.v);
  for (const x of ops.querySelectorAll(celular ? '.so-computador' : '.so-celular')) x.hidden = true;
  // what the option in focus does: in the third column, or in a strip at the bottom on phones
  const [title, help, applies] = ops.querySelector('.lado').children;
  const explain = row => { if (!row) return; title.innerHTML = row.querySelector('.titulo,.botao').innerHTML; help.textContent = row.dataset.help; applies.textContent = row.dataset.applies ?? 'Vale na hora'; applies.toggleAttribute('data-pending', !!row.dataset.applies); /* changing class or hidden here would wake the observer in menu.js, which scrolls to the focus */ };
  const explainTarget = ev => explain(ev.target.closest('[data-help]')); let pressed = false;
  // A press gives focus before the click. Another text there would move the button from under the finger, and the click would miss it
  ops.addEventListener('pointerdown', () => { pressed = true; }); ops.addEventListener('keydown', () => { pressed = false; }); ops.addEventListener('focusin', ev => { if (!pressed) explainTarget(ev); }); ops.addEventListener('click', ev => { pressed = false; explainTarget(ev); }); ops.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse') explainTarget(ev); });
  for (const row of ops.querySelectorAll('[data-help]')) (row.matches('.stepper') ? row : row.querySelector('input,button')).setAttribute('aria-description', row.dataset.help);
  const abas = [...ops.querySelectorAll('[data-grupo]')], grupos = [...ops.querySelectorAll('.grupo')];
  const abre = k => { for (const b of abas) { b.classList.toggle('on', b.dataset.grupo === k); b.setAttribute('aria-pressed', b.dataset.grupo === k); } for (const g of grupos) g.hidden = g.id !== k; ops.querySelector('.corpo').scrollTop = 0; explain(document.getElementById(k).querySelector('[data-help]')); };
  for (const b of abas) b.onclick = () => abre(b.dataset.grupo);
  abre('g-graficos'); mostra(); return mostra;
}
