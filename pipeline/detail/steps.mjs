import { readBlock, staircases, shellOf } from '../repair_blocks.mjs'; import { Frame, row, paint, CONCRETE } from './mesh.mjs'; import { heightAt, floorAt, surfaceAt, roadEdge, freeAt, addProp, SIDEWALK } from './town.mjs';
const TREAD = .28, RISE = .18, GAP = .06, MOST = 6;

export function finishSteps(meshOf, block, tally) {
  let done = 0; const { block: open } = readBlock(block.raw); if (!open.comum) return 0;
  for (const w of block.head.obras) {
    if (!/^(casa|fundos) /.test(w.nome)) continue; const twin = open.obras.find(o => o.nome === w.nome && o.a[0] === w.a[0]), shell = twin && shellOf(twin); if (!shell) continue; const f = Frame.of(w), floor = floorAt(w.a, w.b, w.D, w.alt);
    for (const { x: [x0, x1], steps } of staircases(shell)) {
      const [z, top] = steps.at(-1), end = z + TREAD, under = v => Math.min(...[x0 + .1, (x0 + x1) / 2, x1 - .1].map(u => heightAt(...f.out(u, v)))) - floor, gap = top - under(end + .1); if (gap < RISE + GAP || gap > 1.6) continue;
      const mesh = meshOf(w), tone = paint(0x9b9890), count = Math.min(MOST, Math.round(gap / RISE) - 1); let at = end, y = top, made = 0;
      mesh.in(f, () => { for (let i = 0; i < count; i++) { const spots = [x0, (x0 + x1) / 2, x1].map(u => f.out(u, at + TREAD)); if (spots.some(p => surfaceAt(...p) === SIDEWALK || roadEdge(...p) < 1.4 || !freeAt(...p, .1))) break; y -= gap / (count + 1); mesh.box(x0, x1, Math.min(under(at + TREAD), under(at)) - .25, y, at, at + TREAD, tone, row(CONCRETE), 'bt'); at += TREAD; made++; } const low = under(end) - .25; mesh.box(x0, x1, low, top - .01, steps[0][0], end - .02, tone, row(CONCRETE), 'bct'); });
      if (made) block.props.push([f, [x0, x1, end, at, -.6, .16]]); tally.steps += made; done++;
    }
  }
  return done;
}
