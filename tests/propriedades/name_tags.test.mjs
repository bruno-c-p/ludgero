import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs';
import { readableTags } from '../../game/blood/name_tags.js';
const tag = (D, x, y = 100, shown = false, text = `Robo 12 · ${Math.round(D)} m`) => ({ D, x, y, shown, text, scale: Math.max(.68, Math.min(1, 1.1 - D / 220)) });

test('31 names in the same direction: the ones shown never cover each other, and the nearest is one of them', () => paraTodo(300, s => Array.from({ length: 31 }, () => [s.entre(21, 900), s.entre(0, 844), s.entre(90, 130)]), async l => {
  const tags = l.map(q => tag(...q)), kept = [...readableTags(tags)], half = t => ([...t.text].length * 8 + 16) * t.scale / 2; assert.ok(kept.includes(tags.reduce((a, b) => b.D < a.D ? b : a)));
  for (const a of kept) for (const b of kept) if (a !== b) assert.ok(Math.abs(a.x - b.x) >= half(a) + half(b) || Math.abs(a.y - b.y) >= 27 * (a.scale + b.scale) / 2, `${a.text} covers ${b.text}`);
}));
test('whoever is next to me always keeps the name, and names far apart all stay', () => {
  assert.equal(readableTags([tag(5, 400), tag(6, 405), tag(300, 410)]).size, 2); assert.equal(readableTags([tag(50, 100), tag(60, 400), tag(70, 700)]).size, 3);
});
test('two names side by side at nearly the same distance do not take turns', () => {
  let shown = [true, false], turns = 0; for (let k = 0; k < 200; k++) { const tags = [tag(100 + Math.sin(k) * 4, 400, 100, shown[0]), tag(100 - Math.sin(k) * 4, 430, 100, shown[1])], kept = readableTags(tags), now = tags.map(t => kept.has(t)); if (now[0] !== shown[0]) turns++; shown = now; } assert.equal(turns, 0);
});
