const PARTS = ['engine', 'js', 'draws', 'gpu'];

export function createPace() {
  const setups = new Map(), ENOUGH = 5;
  const note = (rates, value, seconds) => rates.set(value, (rates.get(value) || 0) + seconds);
  const reach = (rates, share) => { let left = share * [...rates.values()].reduce((a, s) => a + s, 0), value = null; for (const [v, s] of [...rates].sort((a, b) => a[0] - b[0])) { value = v; if ((left -= s) <= 1e-9) break; } return value; };
  return {
    add(setup, fps, seconds, split = {}) {
      const k = Object.values(setup).join(); let s = setups.get(k); if (!s) setups.set(k, s = { setup, seconds: 0, rates: new Map(), parts: Object.fromEntries(PARTS.map(p => [p, new Map()])) });
      s.seconds += seconds; note(s.rates, Math.round(fps), seconds);
      for (const p of PARTS) if (split[p] != null) note(s.parts[p], p === 'draws' ? Math.round(split[p] / 10) * 10 : Math.round(split[p] * 10) / 10, seconds);
    },
    longest() {
      let best = null; for (const s of setups.values()) if (s.seconds >= ENOUGH && s.seconds > (best?.seconds || 0)) best = s;
      return best && { ...best.setup, seconds: Math.round(best.seconds), fps: reach(best.rates, .5), low: reach(best.rates, .1), ...Object.fromEntries(PARTS.map(p => [p, reach(best.parts[p], .5)])) };
    },
  };
}
