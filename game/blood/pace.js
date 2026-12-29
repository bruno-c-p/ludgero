/** The frame rate while playing, kept apart for each set of graphics settings, so that a rate is never blamed on settings it was not measured with. */
export function createPace() {
  const setups = new Map(), ENOUGH = 5;
  // The lowest rate that covers this share of the time, counting from the slowest.
  const reach = ({ rates, seconds }, share) => { let left = seconds * share; for (const [fps, s] of [...rates].sort((a, b) => a[0] - b[0])) if ((left -= s) <= 0) return fps; return Math.max(...rates.keys()); };
  return {
    /** `fps` held for `seconds`, with `setup` in effect. */
    add(setup, fps, seconds) {
      const k = Object.values(setup).join(); let s = setups.get(k); if (!s) setups.set(k, s = { setup, seconds: 0, rates: new Map() });
      const rate = Math.round(fps); s.seconds += seconds; s.rates.set(rate, (s.rates.get(rate) || 0) + seconds);
    },
    /** The settings played for longest, with their median rate and the rate of the slowest tenth of the time, or null before there is enough. */
    longest() {
      let best = null; for (const s of setups.values()) if (s.seconds >= ENOUGH && s.seconds > (best?.seconds || 0)) best = s;
      return best && { ...best.setup, seconds: Math.round(best.seconds), fps: reach(best, .5), low: reach(best, .1) };
    },
  };
}
