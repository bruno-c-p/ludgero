export const STEPS = [1, .85, .72], LOWEST = STEPS.at(-1);
/** On a computer each step also brings the simpler meshes closer: `weight` is what jogo_peso takes. */
export const COMPUTER_STEPS = [{ scale: 1, weight: 1 }, { scale: .85, weight: 2 }, { scale: .72, weight: 4 }];
/** The rate adaptResolution takes, out of 60. On a computer, a limit that is held counts as room to spare and one missed by 6% as slowness. */
export const rateOf60 = (fps, limit, computer) => !limit ? fps : computer ? fps > limit * .97 ? 60 : fps / limit * 42.5 : fps * 60 / limit;
/** Lowers the resolution one step below 40 frames per second, undoes a step that gains less than 6%, and goes back up when there is room. Takes the frame rate of each stretch and how many seconds it lasted, or null when the stretch says nothing about the phone, which also undoes a step still on trial. */
export function adaptResolution(change, steps = STEPS) {
  const SLOW = 40, ROOMY = 56, GAIN = 1.06, WINDOW = 3, SETTLE = 1, MAX_WAIT = 480;
  let step = 0, time = 0, sum = 0, trialFrom = 0, retryIn = 0, retryWait = 20, roomy = 0, raiseWait = 15, skip = SETTLE;
  const reset = () => { time = sum = roomy = 0; skip = SETTLE; }, goTo = s => { step = s; reset(); change(steps[step]); };
  return (fps, seconds) => {
    if (fps === null) { reset(); if (trialFrom) { trialFrom = 0; goTo(step - 1); } return; }
    if (retryIn > 0) retryIn -= seconds; if (skip > 0) { skip -= seconds; return; }
    time += seconds; sum += fps * seconds; if (time < WINDOW) return; const mean = sum / time; time = sum = 0;
    if (trialFrom) { const helped = mean > trialFrom * GAIN; trialFrom = 0; if (!helped) { retryIn = retryWait; retryWait = Math.min(retryWait * 2, MAX_WAIT); goTo(step - 1); } return; }
    if (mean < SLOW) { roomy = 0; if (step < steps.length - 1 && retryIn <= 0) { trialFrom = mean; goTo(step + 1); } }
    else if (mean > ROOMY && step) { if ((roomy += WINDOW) >= raiseWait) { raiseWait = Math.min(raiseWait * 2, MAX_WAIT); goTo(step - 1); } }
    else roomy = 0;
  };
}
