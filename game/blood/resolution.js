export const STEPS = [1, .85, .72], LOWEST = STEPS.at(-1);
export const COMPUTER_STEPS = [{ scale: 1, weight: 1, off: 0, quality: 2 }, { scale: 1, weight: 4, off: 0, quality: 2 }, { scale: 1, weight: 4, off: 3, quality: 2 }, { scale: .72, weight: 4, off: 3, quality: 0 }];
export const PHONE_STEPS = [{ scale: 1, weight: 1, off: 0, quality: 2 }, { scale: 1, weight: 4, off: 0, quality: 2 }, { scale: .72, weight: 4, off: 0, quality: 0 }];
export const WEAK_STEPS = STEPS.map(scale => ({ ...PHONE_STEPS[0], scale, quality: scale === LOWEST ? 0 : 2 }));
export const rateOf60 = (fps, limit, computer) => !limit ? fps : computer ? fps > limit * .97 ? 60 : fps / limit * 42.5 : fps * 60 / limit;
/** Goes down one step below 40 frames per second. When a step gains less than 6% it tries the next one, and undoes them all if none helps. Goes back up when there is room. Takes the frame rate of each stretch and how many seconds it lasted, or null when the stretch says nothing about the phone, which also undoes a step still on trial.
 * @template S
 * @param {(step: S) => void} change
 * @param {S[]} steps
 * @param {{ start?: number, raiseAfter?: number, stable?: (step: number) => void }} more `start` is the first step, already applied. `raiseAfter` is how long there must be room before the first climb. `stable` hears each step that held for 20 seconds */
export function adaptResolution(change, steps = /** @type {any[]} */ (STEPS), { start = 0, raiseAfter = 15, stable } = {}) {
  const SLOW = 40, ROOMY = 56, GAIN = 1.06, WINDOW = 3, SETTLE = 1, MAX_WAIT = 480, HELD = 20;
  let step = start, held = 0, time = 0, sum = 0, trialFrom = 0, trialAt = 0, retryIn = 0, retryWait = 20, roomy = 0, raiseWait = raiseAfter, skip = SETTLE;
  const reset = () => { time = sum = roomy = 0; skip = SETTLE; }, goTo = s => { step = s; held = 0; reset(); change(steps[step]); };
  return (fps, seconds) => {
    if (fps === null) { reset(); if (trialFrom) { trialFrom = 0; goTo(trialAt); } return; }
    if (retryIn > 0) retryIn -= seconds; if (skip > 0) { skip -= seconds; return; }
    time += seconds; sum += fps * seconds; if (time < WINDOW) return; const mean = sum / time; time = sum = 0;
    if (!trialFrom && held < HELD && (held += WINDOW) >= HELD) stable?.(step);
    if (trialFrom) { if (mean > trialFrom * GAIN) trialFrom = 0; else if (step < steps.length - 1) goTo(step + 1); else { trialFrom = 0; retryIn = retryWait; retryWait = Math.min(retryWait * 2, MAX_WAIT); goTo(trialAt); } return; }
    if (mean < SLOW) { roomy = 0; if (step < steps.length - 1 && retryIn <= 0) { trialFrom = mean; trialAt = step; goTo(step + 1); } }
    else if (mean > ROOMY && step) { if ((roomy += WINDOW) >= raiseWait) { raiseWait = Math.min(raiseWait * 2, MAX_WAIT); goTo(step - 1); } }
    else roomy = 0;
  };
}

const PROFILE = 1, DAYS = 30;
export const profileKey = parts => [PROFILE, ...parts].join('|');
export function firstStep(saved, key, steps, now) {
  const good = saved && typeof saved === 'object' && saved.key === key && Number.isInteger(saved.step) && saved.step >= 0 && saved.step < steps.length && Number.isFinite(saved.at) && saved.at <= now && now - saved.at < DAYS * 864e5;
  return good ? { step: saved.step, known: true } : { step: Math.min(1, steps.length - 1), known: false };
}
