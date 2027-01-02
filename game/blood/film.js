const seeded = (seed = 20261231) => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
const START = Date.UTC(2026, 5, 20, 15) / 1000; let clock = 0, loading = 0; Math.random = seeded();
export const now = () => clock, date = () => START + clock / 1000;
const load = window.fetch.bind(window); window.fetch = (...a) => { loading++; return load(...a).finally(() => setTimeout(() => loading--)); };
const send = async (path, body) => { const r = await load(path, { method: 'POST', body }), t = await r.text(); if (!r.ok) throw Error(`${path}: ${t}`); return t; };
const breath = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }), rest = s => new Promise(r => setTimeout(r, s));
const FONTS = ['900 {}px Archivo', '600 {}px Archivo', '900 {}px Archivo', '600 {}px Archivo', '700 {}px Archivo'];
const WAIT = 1, REHEARSE = 2, CUT = 4;

export const size = [960, 540];

const asked = new Map();
export const came = id => { const n = asked.get(id) ?? 0; if (n > 1) asked.set(id, n - 1); else asked.delete(id); };
export const holds = files => { files.sort((a, b) => a[0] - b[0]); return asked.size > 0; };
export const watch = env => { for (const k of ['pagina_pede', 'pagina_pede_pontos', 'pagina_abre']) { const ask = env[k]; env[k] = (id, ...a) => { asked.set(id, (asked.get(id) ?? 0) + 1); ask(id, ...a); }; } };

export async function shoot({ e, jogo, quadro, busy, say, hear, silence, state }) {
  const text = new TextDecoder(), query = new URLSearchParams(location.search), sheet = document.createElement('canvas'), pen = /** @type {CanvasRenderingContext2D} */ (sheet.getContext('2d', { willReadFrequently: true })); let film;
  const words = (at, n) => text.decode(new Uint8Array(film.memory.buffer, at >>> 0, n >>> 0)), tune = { style: 0, gain: 0 };
  const page = {
    page_say: (at, n) => say(words(at, n)),
    page_shade: a => { pen.globalAlpha = a; pen.fillStyle = '#05080c'; pen.fillRect(0, 0, sheet.width, sheet.height); pen.globalAlpha = 1; },
    page_write: (at, n, x, y, high, alpha, style) => {
      if (alpha <= 0) return; pen.font = FONTS[style].replace('{}', String(Math.round(high * sheet.height))); pen.fontStretch = style === 2 ? 'expanded' : 'normal'; pen.textAlign = style === 0 || style === 3 ? 'left' : 'center'; pen.globalAlpha = alpha;
      pen.shadowColor = 'rgba(0,0,0,.75)'; pen.shadowBlur = high * sheet.height * .3; pen.shadowOffsetY = high * sheet.height * .03; pen.fillStyle = '#f4eee1'; pen.fillText(words(at, n), x * sheet.width, y * sheet.height); pen.shadowColor = 'transparent'; pen.globalAlpha = 1;
    },
    page_music: (style, gain) => { tune.style = style; tune.gain = gain; },
  };
  const own = Object.fromEntries(Object.entries(e).filter(([, f]) => typeof f === 'function').map(([k, f]) => [k, (...a) => f(jogo, ...a)]));
  film = /** @type {any} */ ((await WebAssembly.instantiate(await (await load('/film/director.wasm')).arrayBuffer(), { env: { ...own, ...page } })).instance.exports); film.__wasm_call_ctors?.();
  const h = film.film_open(+(query.get('shot') ?? -1), +query.has('draft')), fps = film.film_fps(), frames = film.film_length(h); [sheet.width, sheet.height] = [size[0], size[1]] = [film.film_width(h), film.film_height(h)];
  await Promise.all(FONTS.map(f => document.fonts.load(f.replace('{}', '80'), 'Ludgero çãé')));
  const sound = await openSound(frames / fps, tune, { e, jogo, hear, silence, state });
  await send(`/film/start?width=${sheet.width}&height=${sheet.height}&fps=${fps}`);
  for (let n = 0, kind; (kind = film.film_next(h, +(loading > 0 || busy())));) {
    if (kind !== WAIT) clock += 1000 / fps; quadro(film.film_step(kind)); if (kind === WAIT) { await rest(4); continue; } if (kind === REHEARSE) { await breath(); continue; }
    pen.drawImage(document.getElementById('tela'), 0, 0, sheet.width, sheet.height); film.film_captions(h); await sound.tick(1 / fps, ++n / fps);
    const told = await send(`/film/picture?n=${n - 1}&cut=${+(kind === CUT)}`, pen.getImageData(0, 0, sheet.width, sheet.height).data.buffer); (window.FILM ||= []).push(told);
  }
  await send('/film/sound', await sound.end()); window.FILMED = await send('/film/end', '');
}

async function openSound(seconds, tune, { e, jogo, hear, silence, state }) {
  silence(); const a = await import('../js/audio.js'), { liga } = await import('./som.js?v='), rate = 48000, context = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate); a.initAudio(/** @type {any} */ (context)); await a.audio.pronto;
  const game = await liga(a, e, jogo, state), level = context.createGain(); level.gain.value = 0; level.connect(context.destination); hear({ recebe: game.recebe, toca() {}, segue() {} });
  const loop = style => new Promise(r => { const w = new Worker(new URL('batida.js?v=', import.meta.url)); w.onmessage = m => { const b = context.createBuffer(1, m.data.d.length, m.data.sr), s = context.createBufferSource(); b.copyToChannel(m.data.d, 0); s.buffer = b; s.loop = true; s.connect(level); s.start(0); w.terminate(); r(s); }; w.postMessage(style); });
  await loop(4); let /** @type {Promise<void> | null} */ stop = context.suspend(0); const whole = context.startRendering(); await stop;
  return {
    async tick(dt, until) { level.gain.setTargetAtTime(tune.gain, context.currentTime, .12); game.toca(dt); for (let i = 0; loading > 0 && i < 500; i++) await rest(4); stop = until < seconds - .01 ? context.suspend(until) : null; await context.resume(); await stop; },
    async end() { const b = await whole, l = b.getChannelData(0), r = b.getChannelData(1), both = new Float32Array(l.length * 2); let peak = 0; for (let i = 0; i < l.length; i++) { both[i * 2] = l[i]; both[i * 2 + 1] = r[i]; peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i])); } const level = Math.min(1, .85 / peak); return both.map(x => x * level); },
  };
}
