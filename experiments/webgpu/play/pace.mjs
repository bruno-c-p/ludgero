// When a match has played enough to be judged. Seconds alone say nothing on a simulated GPU: in 30 of them one machine draws 30 frames and
// another 10, and the car goes as far as the frames it got. So a match lasts its seconds and also a fixed number of frames, and has an end
// for a game that is too slow or that stopped drawing. How far the car went is judged afterwards and never decides how long it plays.
export const PACE = { frames: 24, limit: 120000, still: 30000 };

export class Pace {
  constructor(seconds, frame, now) { Object.assign(this, { seconds, from: frame, start: now, frame, drawn: now }); }
  /** Call it after each look. Empty while the match goes on; then 'done', 'slow' (too few frames by the limit) or 'stalled' (no frame came). */
  see(frame, now) {
    if (frame !== this.frame) { this.frame = frame; this.drawn = now; }
    if (now - this.start >= this.seconds * 1000 && frame - this.from >= PACE.frames) return 'done';
    if (now - this.drawn >= PACE.still) return 'stalled';
    return now - this.start >= Math.max(PACE.limit, this.seconds * 1000) ? 'slow' : '';
  }
}
