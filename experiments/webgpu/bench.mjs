// Times both backends over several browser launches, which vary more than the rounds inside one. Run build-wgsl.mjs first.
//   node experiments/webgpu/bench.mjs [--launches=8] [--rounds=4] [--frames=48] [--wait=20] [--save=folder] [--scene="bairro à noite"]
// It waits for the machine to be quiet before each launch, for up to --wait minutes in all. A launch that starts or ends on a busy
// machine is kept in the report but not counted. Fewer than 6 quiet launches give no verdict.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { spread, verdict } from './stats.mjs';

const HERE = import.meta.dirname, { values: o } = parseArgs({ options: { out: { type: 'string', default: path.join(HERE, 'out') }, save: { type: 'string', default: path.join(HERE, 'out/bench') }, launches: { type: 'string', default: '8' }, rounds: { type: 'string', default: '4' }, frames: { type: 'string', default: '48' }, wait: { type: 'string', default: '20' }, scene: { type: 'string', default: 'bairro à noite' } } });
const BUSY = { cpu: .35, gpu: .3 }; // the same limits as tests/quadros
const sleep = ms => new Promise(r => setTimeout(r, ms)), cores = () => os.cpus().reduce(([idle, all], { times: t }) => [idle + t.idle, all + t.user + t.nice + t.sys + t.irq + t.idle], [0, 0]);
const gpu = () => { const m = process.platform === 'darwin' && /"Device Utilization %"=(\d+)/.exec(spawnSync('ioreg', ['-r', '-d', '1', '-c', 'IOAccelerator'], { encoding: 'utf8' }).stdout); return m ? m[1] / 100 : null; };
async function load() { const [i0, a0] = cores(), seen = []; for (let k = 0; k < 5; k++) { await sleep(300); seen.push(gpu()); } const [i1, a1] = cores(); return { cpu: +(1 - (i1 - i0) / (a1 - a0)).toFixed(2), gpu: seen.sort((x, y) => x - y)[2] }; }
const busy = l => l.cpu > BUSY.cpu || l.gpu > BUSY.gpu, say = l => `processor ${Math.round(l.cpu * 100)}%, GPU ${l.gpu === null ? '?' : `${Math.round(l.gpu * 100)}%`}`;

fs.mkdirSync(o.save, { recursive: true }); const until = Date.now() + o.wait * 60000, launches = []; let quiet = 0;
for (let tries = 0; quiet < +o.launches && tries < +o.launches * 2; tries++) {
  let before = await load(); while (busy(before) && Date.now() < until) { await sleep(4000); before = await load(); }
  const folder = path.join(o.save, `launch-${tries + 1}`), run = spawnSync(process.execPath, [path.join(HERE, 'replay.mjs'), `--out=${o.out}`, `--save=${folder}`, `--rounds=${o.rounds}`, `--frames=${o.frames}`, `--scene=${o.scene}`], { encoding: 'utf8' }), after = await load();
  if (run.status) { console.error(run.stdout, run.stderr); process.exit(1); }
  const { times, screens } = JSON.parse(fs.readFileSync(path.join(folder, 'report.json'), 'utf8')), counted = !busy(before) && !busy(after); if (counted) quiet++;
  launches.push({ before, after, counted, off: screens.result.off, times }); fs.writeFileSync(path.join(o.save, 'bench.json'), JSON.stringify({ cpu: os.cpus()[0].model, scene: o.scene, launches }, null, 1));
  const l = verdict([launches.at(-1)]); console.log(`launch ${tries + 1}${counted ? '' : ' (busy, not counted)'}: batch ${l.batch.ratios[0].toFixed(3)}, one ${l.one.ratios[0].toFixed(3)}, ${(screens.result.off * 100).toFixed(2)}% of pixels off. Before: ${say(before)}. After: ${say(after)}`);
  if (Date.now() > until && !counted) { console.log('out of time to wait for a quiet machine'); break; }
}
const used = launches.filter(l => l.counted), v = verdict(used.length ? used : launches);
console.log(`\n${os.cpus()[0].model}, ${o.scene}: ${used.length} quiet launches of ${launches.length}${used.length ? '' : '. ALL WERE BUSY, the numbers below only describe the noise'}`);
for (const k of ['batch', 'one', 'cpu', 'process']) console.log(`${k.padEnd(8)} WebGL ${spread(v[k].webgl)}  WebGPU ${spread(v[k].webgpu)}  ratio ${spread(v[k].ratios, 3)}  ${used.length < 6 ? 'no verdict' : v[k].answer}`);
