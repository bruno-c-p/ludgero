export const STILL = { frames: 40, ms: 20000 }, MOST = 900;

export class Arrival {
  constructor(what, now) { Object.assign(this, { what, start: now, moved: { frame: 0, now }, first: null, last: '', shown: [] }); }
  see({ frame, now, ready, pending, phase }) {
    this.first ??= frame; const frames = frame - this.first, state = `${pending} files pending, phase ${phase}`; if (ready) return true;
    if (state !== this.last) { this.last = state; this.moved = { frame: frames, now }; this.shown.push(`frame ${frames}: ${state}`); }
    const still = frames - this.moved.frame, quiet = now - this.moved.now, story = `after ${frames} frames and ${((now - this.start) / 1000).toFixed(0)} s: ${this.shown.slice(-4).join('; ')}`;
    if (this.frame !== frame) { this.frame = frame; this.drawn = now; } else if (now - this.drawn > 90000) throw new Error(`${this.what}: the game drew no frame in 90 s, ${story}`);
    if (still >= STILL.frames && quiet >= STILL.ms) throw new Error(`${this.what}: stuck, nothing changed in the last ${still} frames, ${story}`);
    if (frames > MOST) throw new Error(`${this.what}: still not ready ${story}`); return false;
  }
}

export async function untilReady(what, frames, number) {
  const a = new Arrival(what, performance.now()), from = frames(); while (!a.see({ frame: frames(), now: performance.now(), ready: number(0) === 1 && frames() > from, pending: number(8), phase: number(9) })) await new Promise(r => setTimeout(r, 50)); return frames() - from;
}
