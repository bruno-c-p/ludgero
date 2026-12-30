// Tells a slow arrival from one that is stuck. After a jump the game asks for about 150 files in waves, and each wave only leaves in a new
// frame, so arriving takes from 18 to more than 45 frames. A limit in seconds says nothing: a simulated GPU draws a frame in 1 to 8.
export const STILL = { frames: 40, ms: 20000 }, MOST = 900;

export class Arrival {
  constructor(what, now) { Object.assign(this, { what, start: now, moved: { frame: 0, now }, first: null, last: '', shown: [] }); }
  /** Call it after each look. True when the place is ready; throws when nothing changed for many frames and many seconds, or no frame comes. */
  see({ frame, now, ready, pending, phase }) {
    this.first ??= frame; const frames = frame - this.first, state = `${pending} files pending, phase ${phase}`; if (ready) return true;
    if (state !== this.last) { this.last = state; this.moved = { frame: frames, now }; this.shown.push(`frame ${frames}: ${state}`); }
    const still = frames - this.moved.frame, quiet = now - this.moved.now, story = `after ${frames} frames and ${((now - this.start) / 1000).toFixed(0)} s: ${this.shown.slice(-4).join('; ')}`;
    if (this.frame !== frame) { this.frame = frame; this.drawn = now; } else if (now - this.drawn > 90000) throw new Error(`${this.what}: the game drew no frame in 90 s, ${story}`);
    if (still >= STILL.frames && quiet >= STILL.ms) throw new Error(`${this.what}: stuck, nothing changed in the last ${still} frames, ${story}`);
    if (frames > MOST) throw new Error(`${this.what}: still not ready ${story}`); return false;
  }
}

/** For a page whose own loop draws. `frames` says how many frames it has drawn. */
export async function untilReady(what, frames, number) {
  const a = new Arrival(what, performance.now()), from = frames(); while (!a.see({ frame: frames(), now: performance.now(), ready: number(0) === 1 && frames() > from, pending: number(8), phase: number(9) })) await new Promise(r => setTimeout(r, 50)); return frames() - from;
}
