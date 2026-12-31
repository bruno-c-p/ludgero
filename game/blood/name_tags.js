const TAG_ALWAYS = 20, TAG_STICKS = 10;
export function readableTags(tags) {
  const rank = t => t.D * (t.shown ? .85 : 1), kept = new Set(), boxes = [];
  for (const t of [...tags].sort((a, b) => rank(a) - rank(b))) {
    const slack = t.shown ? -TAG_STICKS : TAG_STICKS, half = ([...t.text].length * 8 + 16) * t.scale / 2, tall = 27 * t.scale;
    if (t.D > TAG_ALWAYS && boxes.some(b => Math.abs(b.x - t.x) < b.half + half + slack && Math.abs(b.y - t.y) < (b.tall + tall) / 2 + slack / 2)) continue;
    kept.add(t); boxes.push({ x: t.x, y: t.y, half, tall });
  }
  return kept;
}
