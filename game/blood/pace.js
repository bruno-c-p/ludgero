const PARTS = ['engine', 'js', 'draws', 'gpu'];

/** The frame rate while playing and where each frame's time went, kept apart for each set of graphics settings, so that a rate is never blamed on settings it was not measured with. */
export function createPace() {
  const setups = new Map(), ENOUGH = 5;
  const note = (rates, value, seconds) => rates.set(value, (rates.get(value) || 0) + seconds);
  // The lowest value that covers this share of the time, counting from the lowest. Null when nothing was measured.
  const reach = (rates, share) => { let left = share * [...rates.values()].reduce((a, s) => a + s, 0), value = null; for (const [v, s] of [...rates].sort((a, b) => a[0] - b[0])) { value = v; if ((left -= s) <= 1e-9) break; } return value; };
  return {
    /** `fps` held for `seconds`, with `setup` in effect. `split` is the average frame: milliseconds in the `engine`, in the rest of the page's `js` and on the `gpu`, and `draws`. A null part was not measured. */
    add(setup, fps, seconds, split = {}) {
      const k = Object.values(setup).join(); let s = setups.get(k); if (!s) setups.set(k, s = { setup, seconds: 0, rates: new Map(), parts: Object.fromEntries(PARTS.map(p => [p, new Map()])) });
      s.seconds += seconds; note(s.rates, Math.round(fps), seconds);
      // Rounded to 0.1 ms and to 10 draw calls, so an hour of play keeps few different values.
      for (const p of PARTS) if (split[p] != null) note(s.parts[p], p === 'draws' ? Math.round(split[p] / 10) * 10 : Math.round(split[p] * 10) / 10, seconds);
    },
    /** The settings played for longest, with their median rate, the rate of the slowest tenth of the time and the median of each part, or null before there is enough. */
    longest() {
      let best = null; for (const s of setups.values()) if (s.seconds >= ENOUGH && s.seconds > (best?.seconds || 0)) best = s;
      return best && { ...best.setup, seconds: Math.round(best.seconds), fps: reach(best.rates, .5), low: reach(best.rates, .1), ...Object.fromEntries(PARTS.map(p => [p, reach(best.parts[p], .5)])) };
    },
  };
}
