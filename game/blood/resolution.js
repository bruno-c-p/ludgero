export const STEPS = [1, .85, .72], LOWEST = STEPS.at(-1);
/** What the automatic quality takes away, in order: the most time saved for the least visible loss, as measured in tests/quadros/README.md. Each step keeps what the one before took.
 * `weight` is what jogo_peso takes, `off` the effects turned off (EFEITOS, in ajustes.js) and `quality` the most people and cars. A step has to save 6% of the frame to stay, so each one here saves more. */
export const COMPUTER_STEPS = [{ scale: 1, weight: 1, off: 0, quality: 2 }, { scale: 1, weight: 4, off: 0, quality: 2 }, { scale: 1, weight: 4, off: 3, quality: 2 }, { scale: .72, weight: 4, off: 3, quality: 0 }];
export const PHONE_STEPS = [{ scale: 1, weight: 1, off: 0, quality: 2 }, { scale: 1, weight: 4, off: 0, quality: 2 }, { scale: .72, weight: 4, off: 0, quality: 2 }];
/** Weak phones and Leve on a computer already draw the simple meshes, so only the resolution is left. */
export const WEAK_STEPS = STEPS.map(scale => ({ ...PHONE_STEPS[0], scale }));
/** The rate adaptResolution takes, out of 60. On a computer, a limit that is held counts as room to spare and one missed by 6% as slowness. */
export const rateOf60 = (fps, limit, computer) => !limit ? fps : computer ? fps > limit * .97 ? 60 : fps / limit * 42.5 : fps * 60 / limit;
/** Goes down one step below 40 frames per second. When a step gains less than 6% it tries the next one, and undoes them all if none helps. Goes back up when there is room. Takes the frame rate of each stretch and how many seconds it lasted, or null when the stretch says nothing about the phone, which also undoes a step still on trial.
 * @template S
 * @param {(step: S) => void} change
 * @param {S[]} steps */
export function adaptResolution(change, steps = /** @type {any[]} */ (STEPS)) {
  const SLOW = 40, ROOMY = 56, GAIN = 1.06, WINDOW = 3, SETTLE = 1, MAX_WAIT = 480;
  let step = 0, time = 0, sum = 0, trialFrom = 0, trialAt = 0, retryIn = 0, retryWait = 20, roomy = 0, raiseWait = 15, skip = SETTLE;
  const reset = () => { time = sum = roomy = 0; skip = SETTLE; }, goTo = s => { step = s; reset(); change(steps[step]); };
  return (fps, seconds) => {
    if (fps === null) { reset(); if (trialFrom) { trialFrom = 0; goTo(trialAt); } return; }
    if (retryIn > 0) retryIn -= seconds; if (skip > 0) { skip -= seconds; return; }
    time += seconds; sum += fps * seconds; if (time < WINDOW) return; const mean = sum / time; time = sum = 0;
    if (trialFrom) { if (mean > trialFrom * GAIN) trialFrom = 0; else if (step < steps.length - 1) goTo(step + 1); else { trialFrom = 0; retryIn = retryWait; retryWait = Math.min(retryWait * 2, MAX_WAIT); goTo(trialAt); } return; }
    if (mean < SLOW) { roomy = 0; if (step < steps.length - 1 && retryIn <= 0) { trialFrom = mean; trialAt = step; goTo(step + 1); } }
    else if (mean > ROOMY && step) { if ((roomy += WINDOW) >= raiseWait) { raiseWait = Math.min(raiseWait * 2, MAX_WAIT); goTo(step - 1); } }
    else roomy = 0;
  };
}
