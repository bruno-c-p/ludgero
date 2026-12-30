// Times both backends over several browser launches, which vary more than the rounds inside one. Run build-wgsl.mjs first.
//   node experiments/webgpu/bench.mjs [--launches=8] [--rounds=4] [--frames=48] [--wait=0] [--save=folder] [--scene="bairro à noite"] [--against=backend.mjs]
// It stops after the first pair on a busy machine. --wait gives it that many minutes in all to wait for a quiet one: leave it at 0 on a
// shared machine, where waiting only holds a place that others need. A launch is kept
// in the report but not counted when other programs used over 35% of the processor while it was timed, or the GPU was busy around it. Fewer than 6 quiet launches give no verdict.
// --against also times another version of replay/backend.mjs, in alternating order.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { middle, signTest, spread, verdict } from './stats.mjs';

const HERE = import.meta.dirname, { values: o } = parseArgs({ options: { out: { type: 'string', default: path.join(HERE, 'out') }, save: { type: 'string', default: path.join(HERE, 'out/bench') }, launches: { type: 'string', default: '8' }, rounds: { type: 'string', default: '4' }, frames: { type: 'string', default: '48' }, wait: { type: 'string', default: '0' }, scene: { type: 'string', default: 'bairro à noite' }, against: { type: 'string' } } });
const BUSY = { cpu: .35, gpu: .3 }; // the same limits as tests/quadros
const sleep = ms => new Promise(r => setTimeout(r, ms)), cores = () => os.cpus().reduce(([idle, all], { times: t }) => [idle + t.idle, all + t.user + t.nice + t.sys + t.irq + t.idle], [0, 0]);
const gpu = () => { const m = process.platform === 'darwin' && /"Device Utilization %"=(\d+)/.exec(spawnSync('ioreg', ['-r', '-d', '1', '-c', 'IOAccelerator'], { encoding: 'utf8' }).stdout); return m ? m[1] / 100 : null; };
async function load() { const [i0, a0] = cores(), seen = []; for (let k = 0; k < 5; k++) { await sleep(300); seen.push(gpu()); } const [i1, a1] = cores(); return { cpu: +(1 - (i1 - i0) / (a1 - a0)).toFixed(2), gpu: seen.sort((x, y) => x - y)[2] }; }
const busy = l => l.cpu > BUSY.cpu || l.gpu > BUSY.gpu, say = l => `processor ${Math.round(l.cpu * 100)}%, GPU ${l.gpu === null ? '?' : `${Math.round(l.gpu * 100)}%`}`;

fs.mkdirSync(o.save, { recursive: true });
const until = Date.now() + o.wait * 60000, sides = [{ name: 'this backend', args: [] }, ...o.against ? [{ name: 'the other backend', args: [`--backend=${o.against}`] }] : []], pairs = [], report = { cpu: os.cpus()[0].model, scene: o.scene, pairs }; let quiet = 0;
for (let tries = 0; quiet < +o.launches && tries < +o.launches * 2; tries++) {
  const pair = [], order = tries % 2 ? [1, 0] : [0, 1];
  for (const i of order) if (sides[i]) {
    let before = await load(); while (busy(before) && Date.now() < until) { await sleep(4000); before = await load(); }
    const folder = path.join(o.save, `launch-${tries + 1}${'ab'[i]}`), run = spawnSync(process.execPath, [path.join(HERE, 'replay.mjs'), `--out=${o.out}`, `--save=${folder}`, `--rounds=${o.rounds}`, `--frames=${o.frames}`, `--scene=${o.scene}`, ...sides[i].args], { encoding: 'utf8' }); await sleep(2000); const after = await load(); // the pause lets our own browser finish closing
    if (run.status) { console.error(run.stdout, run.stderr); process.exit(1); }
    const { times, screens, others } = JSON.parse(fs.readFileSync(path.join(folder, 'report.json'), 'utf8')); pair[i] = { before, after, others, quiet: !busy(before) && others <= BUSY.cpu && after.gpu <= BUSY.gpu, off: screens.result.off, times };
    const l = verdict([pair[i]]); console.log(`${tries + 1} ${sides[i].name}${pair[i].quiet ? '' : ' (busy, not counted)'}: batch ${l.batch.ratios[0].toFixed(3)}, one ${l.one.ratios[0].toFixed(3)}, WebGPU JavaScript ${l.cpuBatch.webgpu[0].toFixed(2)} ms, ${(screens.result.off * 100).toFixed(2)}% of pixels off. Other programs: ${Math.round(others * 100)}% of the processor meanwhile. Before: ${say(before)}. After: GPU ${Math.round(after.gpu * 100)}%`);
  }
  pairs.push(pair); if (pair.every(l => l.quiet)) quiet++; fs.writeFileSync(path.join(o.save, 'bench.json'), JSON.stringify(report, null, 1));
  if (Date.now() > until && !pair.every(l => l.quiet)) { console.log('out of time to wait for a quiet machine'); break; }
}
const good = pairs.filter(p => p.every(l => l.quiet)), used = good.length ? good : pairs, answer = v => good.length < 6 ? 'no verdict' : v;
console.log(`\n${report.cpu}, ${o.scene}: ${good.length} quiet launches of ${pairs.length}${good.length ? '' : '. ALL WERE BUSY, the numbers below only describe the noise'}`);
sides.forEach(({ name }, i) => { const v = verdict(used.map(p => p[i])); console.log(`${name}, WebGPU over WebGL`); for (const k of ['batch', 'one', 'cpu', 'cpuBatch', 'process']) console.log(`  ${k.padEnd(8)} WebGL ${spread(v[k].webgl)}  WebGPU ${spread(v[k].webgpu)}  ratio ${spread(v[k].ratios, 3)}  ${answer(v[k].answer)}`); });
if (sides[1]) for (const k of ['batch', 'cpuBatch']) { const [a, b] = [0, 1].map(i => used.map(p => middle(p[i].times.webgpu.map(r => r[k])))), ratios = a.map((x, n) => x / b[n]); console.log(`this backend over the other, WebGPU ${k}: ${spread(ratios, 3)}, p=${signTest(ratios).toFixed(3)}`); }
