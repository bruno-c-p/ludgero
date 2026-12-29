// What the loading screen says and how full its bar is. Each stage carries the seconds it takes on a slow computer (tests/blood/loading_screen.mjs), and those seconds are its share of the bar.
const TOUCH = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('toque');
/** @type {[name: string, seconds: number, text: string][]} */
const STAGES = [
  ['game', 3, 'Baixando o jogo'],
  ['programs', TOUCH ? 0 : 40, 'Preparando os desenhos'],
  ['start', TOUCH ? 4 : 2, 'Ligando o jogo'],
  ['city', TOUCH ? 16 : 20, 'Carregando a cidade'],
  ['streets', TOUCH ? 5 : 8, 'Montando as ruas'],
  ['lights', TOUCH ? 3 : 12, 'Preparando as luzes da cidade'],
];
const TOTAL = STAGES.reduce((a, s) => a + s[1], 0), $ = i => document.getElementById(i);
let at = 0, since = 0, /** @type {number | null} */ fraction = null, detail = '', shown = 0, over = false;
function show() {
  if (over) return; if ($('load').className) return finish(); // the page gave up and says why
  const [, seconds, text] = STAGES[at], t = (performance.now() - since) / 1000, before = STAGES.slice(0, at).reduce((a, s) => a + s[1], 0);
  // A step that cannot count its work fills its share by the clock, ever slower, and never reaches the end by itself
  const f = fraction ?? 1 - Math.exp(-t / (seconds || 1)); shown = Math.max(shown, (before + seconds * Math.min(1, f)) / TOTAL * 99);
  $('load').textContent = text + (detail && ' · ' + detail) + (fraction === null && t > 2 ? ` · ${Math.floor(t)} s` : ''); $('barf').style.width = shown.toFixed(1) + '%';
}
const ticking = setInterval(() => window.READY ? finish() : show(), 250);
/** Says where the loading is. `done`, from 0 to 1, is left out when the stage cannot tell. An earlier stage never comes back. */
export function stage(name, /** @type {number | null} */ done = null, more = '') {
  const i = STAGES.findIndex(s => s[0] === name); if (i < at) return;
  if (i > at) { at = i; since = performance.now(); } fraction = done; detail = more; show();
}
/** Stops for good: the game is ready, or an error took the place of the text, and no later stage may write over it. */
export function finish() { over = true; clearInterval(ticking); if (window.READY) $('barf').style.width = '100%'; }
show();
