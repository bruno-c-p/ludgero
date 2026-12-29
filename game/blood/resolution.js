export const STEPS = [1, .85, .72], LOWEST = STEPS.at(-1);
/** Lowers the resolution one step below 40 frames per second, undoes a step that gains less than 6%, and goes back up when there is room. Takes the frame rate of each stretch and how many seconds it lasted, or null when the stretch says nothing about the phone, which also undoes a step still on trial. */
export function adaptResolution(change) {
  const SLOW = 40, ROOMY = 56, GAIN = 1.06, WINDOW = 3, SETTLE = 1, MAX_WAIT = 480;
  let step = 0, time = 0, sum = 0, trialFrom = 0, retryIn = 0, retryWait = 20, roomy = 0, raiseWait = 15, skip = SETTLE;
  const reset = () => { time = sum = roomy = 0; skip = SETTLE; }, goTo = s => { step = s; reset(); change(STEPS[step]); };
  return (fps, seconds) => {
    if (fps === null) { reset(); if (trialFrom) { trialFrom = 0; goTo(step - 1); } return; }
    if (retryIn > 0) retryIn -= seconds; if (skip > 0) { skip -= seconds; return; }
    time += seconds; sum += fps * seconds; if (time < WINDOW) return; const mean = sum / time; time = sum = 0;
    if (trialFrom) { const helped = mean > trialFrom * GAIN; trialFrom = 0; if (!helped) { retryIn = retryWait; retryWait = Math.min(retryWait * 2, MAX_WAIT); goTo(step - 1); } return; }
    if (mean < SLOW) { roomy = 0; if (step < STEPS.length - 1 && retryIn <= 0) { trialFrom = mean; goTo(step + 1); } }
    else if (mean > ROOMY && step) { if ((roomy += WINDOW) >= raiseWait) { raiseWait = Math.min(raiseWait * 2, MAX_WAIT); goTo(step - 1); } }
    else roomy = 0;
  };
}
