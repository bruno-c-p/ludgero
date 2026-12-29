import { guarda } from './comando.js?v=30646addc8f6';
import { SCREENS } from '../js/menu.js';
import { dragStrips } from '../js/strip.js';
const BODIES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
/** The player's body, from 0 to 14, the same alone and in a room. */
export const currentBody = () => { const a = guarda.get('av', 6); return BODIES.includes(a) ? a : 6; };

// What can be changed, in list order: name, options, which one is chosen and how to change it. Another part of the look is another line here
const PARTS = {
  person: { name: 'Pessoa', options: BODIES.map((v, k) => ({ v, name: `Pessoa ${k + 1}`, label: k + 1, face: v / 14 })), current: currentBody, choose: (v, wear) => { guarda.set('av', v); wear(v); } },
};
const RADIANS_PER_PIXEL = .01, RELEASE_MS = 60;

export function startCharacter({ e, jogo, enqueue, onLeave }) {
  const $ = i => document.getElementById(i), root = document.documentElement, screen = $('character'), pad = screen.querySelector('.spin'), strip = $('people'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  let open = false, part = 'person', zoom = 0;
  const wear = v => enqueue(() => e.jogo_wear(jogo, v)), spin = (d, v = 0) => { root.classList.add('has-spun'); enqueue(() => e.jogo_character_spin(jogo, d, calm.matches ? 0 : v)); };
  const zoomTo = k => { zoom = Math.max(0, Math.min(1, k)); $('closer').firstChild.textContent = zoom > .5 ? 'Ver o corpo' : 'Ver o rosto'; enqueue(() => e.jogo_character_zoom(jogo, zoom)); };
  // the body goes in the gap between the list, the top bar and the strip
  const measure = () => { const t = TELA.caixa(screen), c = TELA.caixa(screen.querySelector('.stage')), b = TELA.caixa($('who')).top, W = TELA.w, H = TELA.h; enqueue(() => e.jogo_character_gap(jogo, (c.left + c.width / 2) / W, (t.top + b) / 2 / H, c.width / W, (b - t.top) / H)); };

  function refresh() {
    const { options, current } = PARTS[part], v = current(), k = options.findIndex(o => o.v === v);
    for (const b of strip.children) b.setAttribute('aria-pressed', +b.dataset.v === v);
    $('who').children[0].textContent = options[k].name; $('who').children[1].textContent = `${k + 1} de ${options.length}`; $('slp').style.setProperty('--p', currentBody() / 14);
  }
  function build() {
    const { name, options } = PARTS[part]; strip.setAttribute('aria-label', name);
    strip.innerHTML = options.map(o => `<button type="button" class="carta" data-live data-v="${o.v}" aria-label="${o.name}"><i class="face" style="--p:${o.face}"></i><b>${o.label}</b></button>`).join('');
    for (const b of screen.querySelectorAll('[data-parte]')) b.setAttribute('aria-current', b.dataset.parte === part); refresh();
  }
  $('closer').insertAdjacentHTML('beforebegin', Object.entries(PARTS).map(([p, { name }]) => `<button type="button" class="item" data-parte="${p}"><span>${name}</span></button>`).join(''));
  build(); dragStrips(screen);
  screen.addEventListener('click', v => { const b = v.target.closest('button'); if (!b) return; if (b.id === 'closer') zoomTo(zoom > .5 ? 0 : 1); else if (b.dataset.parte) { part = b.dataset.parte; build(); } else if (+b.dataset.v !== PARTS[part].current()) { PARTS[part].choose(+b.dataset.v, wear); refresh(); } });

  /* one finger, or the mouse, turns the body; two fingers and the wheel zoom */
  const fingers = new Map(); let speed = 0, last = 0, apart = 0;
  pad.addEventListener('mousedown', v => v.preventDefault()); // clicking the body does not take focus from where it was
  pad.addEventListener('pointerdown', v => { if (v.button) return; fingers.set(v.pointerId, [TELA.x(v), TELA.y(v)]); speed = apart = 0; last = v.timeStamp; if (fingers.size === 1) enqueue(() => e.jogo_character_spin(jogo, 0, 0)); try { pad.setPointerCapture(v.pointerId); } catch { } });
  pad.addEventListener('pointermove', v => {
    const a = fingers.get(v.pointerId); if (!a) return; const x = TELA.x(v), y = TELA.y(v), d = x - a[0], dt = v.timeStamp - last; fingers.set(v.pointerId, [x, y]);
    if (fingers.size === 1) { if (!d) return; if (dt > 0) { speed = speed * .4 + d / dt * .6; last = v.timeStamp; } return spin(d * RADIANS_PER_PIXEL); }
    const [p, q] = [...fingers.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (apart) zoomTo(zoom + (l - apart) / 220); apart = l; speed = 0;
  });
  for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, v => { if (!fingers.delete(v.pointerId)) return; apart = 0; if (!fingers.size && speed && v.timeStamp - last < RELEASE_MS) spin(0, speed * 1000 * RADIANS_PER_PIXEL); speed = 0; });
  pad.addEventListener('wheel', v => { v.preventDefault(); zoomTo(zoom - v.deltaY * (v.deltaMode ? 30 : 1) * .002); }, { passive: false });
  addEventListener('resize', () => { if (open) measure(); });

  SCREENS.character = {
    open() { open = true; measure(); enqueue(() => { e.jogo_character(jogo, 1); root.classList.add('character-open'); }); zoomTo(0); strip.querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest', inline: 'center' }); },
    close() { open = false; fingers.clear(); enqueue(() => { e.jogo_character(jogo, 0); root.classList.remove('character-open'); }); onLeave(); },
    spin: d => calm.matches ? spin(d * .4) : spin(0, d * 2),
  };
  return {
    isOpen: () => open,
    /** The city is ready: the chosen body enters the game and the tab shows up. */
    ready() { e.jogo_wear(jogo, currentBody()); for (const b of document.querySelectorAll('[data-tab=character]')) b.hidden = false; },
    // the right stick turns sideways and zooms in when pushed up
    frame(dt) { const g = open && navigator.getGamepads?.()?.[0]; if (!g) return; const d = v => Math.abs(v) < .16 ? 0 : v || 0, x = d(g.axes[2]), y = d(g.axes[3]); if (x) spin(x * 3 * dt); if (y) zoomTo(zoom - y * 1.6 * dt); },
  };
}
