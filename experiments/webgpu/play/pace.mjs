export const PACE = { frames: 24, limit: 120000, still: 30000 };

export class Pace {
  constructor(seconds, frame, now) { Object.assign(this, { seconds, from: frame, start: now, frame, drawn: now }); }
  see(frame, now) {
    if (frame !== this.frame) { this.frame = frame; this.drawn = now; }
    if (now - this.start >= this.seconds * 1000 && frame - this.from >= PACE.frames) return 'done';
    if (now - this.drawn >= PACE.still) return 'stalled';
    return now - this.start >= Math.max(PACE.limit, this.seconds * 1000) ? 'slow' : '';
  }
}
