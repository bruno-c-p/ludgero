// Runs in the page before the game. Adds up how long each WebGL call holds the page, and reports it to measure.mjs every half second.
(() => {
  const set = /options=([^&]*)/.exec(location.hash)?.[1]; if (set) localStorage.setItem('gtasl_opt', decodeURIComponent(set));
  const bench = () => { try { return JSON.parse(localStorage.getItem('gtasl_blood_medir')); } catch { return null; } }, benching = /[?&]medir\b/.test(location.search);
  const calls = {}, programs = [], stalls = [], phases = [], sources = new WeakMap(), made = new WeakMap(), G = WebGL2RenderingContext.prototype;
  const after = 1000 * (/after=(\d+)/.exec(location.hash)?.[1] || 0); let ready = 0, played = 0, picture = 0, gpu = '', done = false, extensions = null;
  const frozen = [], play = /play=1/.test(location.hash);
  // The game places one fence per image: the time between two of them is how long the image stood still, even when the page itself was alive
  const image = t => { if (played && t - picture > 150) frozen.push([Math.round(picture), Math.round(t - picture)]); picture = t; };
  const note = (k, ms) => { const c = calls[k] ||= [0, 0, 0]; c[0] += ms; c[1]++; if (ms > c[2]) c[2] = ms; };
  const entry = p => { let x = made.get(p); if (!x) { x = { ms: 0, at: performance.now(), size: 0 }; made.set(p, x); programs.push(x); } return x; };
  for (const k of Object.getOwnPropertyNames(G)) {
    const d = Object.getOwnPropertyDescriptor(G, k); if (typeof d.value !== 'function') continue; const f = d.value;
    G[k] = function (...a) {
      const t = performance.now(), r = f.apply(this, a), ms = performance.now() - t; note(k, ms); if (k === 'fenceSync') image(t);
      if (k === 'shaderSource') sources.set(a[0], a[1].length); else if (k === 'attachShader') entry(a[0]).size += sources.get(a[1]) || 0; else if (/^(linkProgram|getProgramParameter|getUniformLocation)$/.test(k) && a[0]) { const x = entry(a[0]); x.ms += ms; x[k] = (x[k] || 0) + ms; }
      if (k === 'getExtension' && !extensions) { extensions = []; extensions = this.getSupportedExtensions(); const i = f.call(this, 'WEBGL_debug_renderer_info'); gpu = this.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : this.RENDERER); }
      return r;
    };
  }
  const hidden = /hide=([^&]*)/.exec(location.hash)?.[1]; if (hidden) { const get = G.getExtension; G.getExtension = function (n) { return n === hidden ? null : get.call(this, n); }; }
  let before = performance.now(); setInterval(() => { const t = performance.now(); if (t - before > 150) stalls.push([before, t - before]); before = t; }, 20);
  const send = () => {
    const load = document.getElementById('load'), menu = document.getElementById('menu')?.classList.contains('on'), step = document.getElementById(menu ? 'cidb' : 'barf')?.style.width || '', text = done ? 'ready' : menu ? 'menu: ' + document.getElementById('cid')?.textContent : load?.textContent || ''; if (phases.at(-1)?.[1] !== text + step) phases.push([performance.now(), text + step]);
    const files = performance.getEntriesByType('resource').map(x => [x.name.replace(location.origin, '').split('?')[0], Math.round(x.startTime), Math.round(x.responseEnd), x.transferSize]);
    return fetch('/report', { method: 'POST', body: JSON.stringify({ done, ready, played, frozen, bench: benching ? bench() : undefined, now: performance.now(), text, phase: step, gpu, extensions, calls, programs, stalls, phases, files, stages: window.TEMPOS?.quando, sums: window.TEMPOS?.soma, agent: navigator.userAgent, cores: navigator.hardwareConcurrency, size: `${innerWidth}x${innerHeight}@${devicePixelRatio}` }) });
  };
   const watch = setInterval(async () => { if (window.READY && !ready) ready = performance.now(); if (play && ready && !played) { document.getElementById('play').click(); dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w', bubbles: true })); if (document.body.classList.contains('jogando')) played = picture = performance.now(); } if (ready && (window.TEMPOS || performance.now() - ready > 5000) && performance.now() - ready > after && (!benching || bench()?.fim)) { clearInterval(watch); done = true; } await send().catch(() => { }); }, 500);
})();
