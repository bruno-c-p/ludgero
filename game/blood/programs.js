// Builds the game's programs in the order they are needed. The game asks for all of them at once and goes on loading the city; nothing here stops the page.
// Turns: 0 loading itself draws with it, 1 the first image passes through it, 2 it paints the scene of the first image, 3 an effect or a cheaper version of something already there, 4 the day versions.
export const SCENE = 2, LATER = 3;

/** `link(n, v, f)` starts one, `built(n)` asks without stopping, `settle(n, ask)` finishes it. `wide`: how many may be built together before the game opens; after that, always one.
 * `calm()` says whether a program that nobody asked to draw may be built now, and `rested` how long to rest after one, as a share of the time it took: where building one stops the image, the player must not feel it. */
export function programQueue({ link, built, settle, wide = 1, calm = () => true, rested = 0, patience = 20000, now = () => performance.now(), rest = ms => new Promise(ok => setTimeout(ok, ms)) }) {
  const waiting = [], linking = [], pending = new Map(), waiters = []; let open = false, running = false, gaveUp = false, moved = 0, resume = 0;
  const left = turn => { let n = 0; for (const x of pending.values()) if (x.turn <= turn) n++; return n; };
  const next = () => waiting.length && linking.length < (waiting[0].turn < LATER ? wide : 1) && (waiting[0].turn < LATER || open && (waiting[0].wanted || now() >= resume && calm()));
  async function run() {
    if (running) return; running = true; await rest(0); let turn = now();
    while (next() || linking.length || open && waiting.length) {
      if (!next() && !linking.length) { await rest(200); turn = now(); continue; }
      while (next()) { const x = waiting.shift(); if (!linking.length) moved = now(); x.since = now(); linking.push(x); link(x.n, x.v, x.f); }
      // a GPU that never answers must not hold the game: from here on each program is asked for directly
      if (!gaveUp && now() - moved > patience) { gaveUp = true; console.warn('the GPU did not report a program ready in time'); }
      const k = gaveUp ? 0 : linking.findIndex(x => built(x.n)); if (k < 0) { await rest(4); turn = now(); continue; }
      const [x] = linking.splice(k, 1); moved = now(); settle(x.n, x); pending.delete(x.n); resume = now() + (now() - x.since) * rested;
      for (let i = waiters.length; i--;) if (!left(waiters[i].turn)) waiters.splice(i, 1)[0].ok();
      if (now() - turn > 8) { await rest(0); turn = now(); }
    }
    running = false;
  }
  return {
    left, ready: n => !pending.has(n), get size() { return pending.size; }, pending: n => pending.get(n),
    add(n, v, f, turn = SCENE, first = false) {
      const x = { n, v, f, turn, uniforms: new Map(), ints: new Map(), known: false, wanted: false, since: 0 }; pending.set(n, x);
      const k = waiting.findIndex(y => first ? y.turn >= turn : y.turn > turn); waiting.splice(k < 0 ? waiting.length : k, 0, x); run();
    },
    /** The game needs it for what is on screen: it goes ahead of the others of the later turns, and does not wait for a calm moment. */
    want(n) { const y = pending.get(n); if (!y || y.wanted) return; y.wanted = true; const k = waiting.findIndex(x => x.n === n); if (k > 0 && waiting[k].turn >= LATER) { const [x] = waiting.splice(k, 1); x.turn = LATER; const i = waiting.findIndex(y => y.turn >= LATER && !y.wanted); waiting.splice(i < 0 ? waiting.length : i, 0, x); } },
    opened() { open = true; if (pending.size) run(); },
    until: turn => left(turn) ? new Promise(ok => waiters.push({ turn, ok })) : Promise.resolve(),
  };
}
