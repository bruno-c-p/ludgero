// Builds the WGSL of every program in the game and validates it. Nothing here is loaded by the game.
//   node experiments/webgpu/build-wgsl.mjs [--out=folder] [--profile=desktop]
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { gzipSync } from 'node:zlib';
import { PROFILES } from './shaders/capture.mjs';
import { programKey } from './shaders/key.mjs';
import { NAGA_VERSION, checkNaga, translate, validate } from './shaders/naga.mjs';
import { pageTools } from './shaders/tools.mjs';
import { finishWgsl, toVulkan } from './shaders/vulkan.mjs';

const HERE = import.meta.dirname, { values: options } = parseArgs({ options: { out: { type: 'string', default: path.join(HERE, 'out') }, profile: { type: 'string' } } });
const hash = text => createHash('sha256').update(text).digest('hex').slice(0, 16);

async function pool(items, size, work) {
  const queue = items.entries();
  await Promise.all(Array.from({ length: size }, async () => { for (const [i, item] of queue) await work(item, i); }));
}

const profiles = options.profile ? [options.profile] : Object.keys(PROFILES);
for (const p of profiles) if (!PROFILES[p]) throw new Error(`unknown profile ${p}. There are: ${Object.keys(PROFILES).join(', ')}`);
await checkNaga();
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-wgsl-')), started = Date.now();
try {
  const captured = await Promise.all(profiles.map(async profile => {
    const file = path.join(temp, `${profile}.json`);
    await promisify(execFile)(process.execPath, [path.join(HERE, 'shaders/capture.mjs'), profile, file], { maxBuffer: 1 << 26 });
    return { profile, ...JSON.parse(fs.readFileSync(file, 'utf8')) };
  }));
  const programs = new Map(), modules = new Map(), failures = [];
  for (const { profile, programs: list } of captured) for (const p of list) { const key = programKey(p.vertex, p.fragment), old = programs.get(key); if (old && (old.vertex !== p.vertex || old.fragment !== p.fragment)) throw new Error(`two programs share the key ${key}`); if (old) old.profiles.add(profile); else programs.set(key, { ...p, profiles: new Set([profile]) }); }
  const tools = new Map(Object.entries(pageTools()).map(([name, p]) => [name, { ...p, profiles: new Set(['tool']) }]));
  await pool([...programs, ...tools], os.availableParallelism(), async ([key, p]) => {
    try {
      const vulkan = toVulkan(p.vertex, p.fragment), stages = {};
      for (const [stage, kind] of [['vertex', 'vert'], ['fragment', 'frag']]) {
        const code = finishWgsl(await translate(vulkan[stage], kind, path.join(temp, `${key}-${kind}`))), id = hash(code), file = path.join(temp, `${key}-${kind}-final.wgsl`);
        fs.writeFileSync(file, code); await validate(file); // finishWgsl edits naga's output, so it is checked again
        modules.set(id, code); stages[stage] = id;
      }
      Object.assign(p, { stages, interface: vulkan.interface });
    } catch (x) { failures.push({ key, profiles: [...p.profiles], error: x.message }); }
  });
  for (const f of failures) console.error(`FAILED ${f.key} (${f.profiles.join(', ')}): ${f.error.slice(0, 1200)}`);
  if (failures.length) { console.error(`${failures.length} of ${programs.size + tools.size} programs do not translate`); process.exitCode = 1; }
  else {
    const sorted = m => Object.fromEntries([...m].sort(([a], [b]) => a < b ? -1 : 1));
    const manifest = { naga: NAGA_VERSION, programs: sorted(new Map([...programs].map(([key, p]) => [key, { profiles: [...p.profiles].sort(), ...p.stages, interface: p.interface }]))), tools: Object.fromEntries([...tools].map(([name, p]) => [name, { ...p.stages, interface: p.interface }])), modules: sorted(modules) };
    fs.mkdirSync(options.out, { recursive: true }); fs.writeFileSync(path.join(options.out, 'shaders.json'), JSON.stringify(manifest));
    if (profiles.includes('desktop')) console.log((await promisify(execFile)(process.execPath, [path.join(HERE, 'play/recipes.mjs'), path.resolve(options.out)], { maxBuffer: 1 << 26 })).stdout.trim());
    const size = keys => { const text = [...keys].map(k => modules.get(k)).join('\n'); return `${Math.round(text.length / 1000)} kB, ${Math.round(gzipSync(text, { level: 9 }).length / 1000)} kB gzip`; };
    for (const { profile, frames } of captured) {
      const own = [...programs.values()].filter(p => p.profiles.has(profile)), ids = new Set(own.flatMap(p => Object.values(p.stages))), most = f => Math.max(...own.map(p => f(p.interface)));
      console.log(`${profile}: ${own.length} programs in ${frames} frames, ${ids.size} modules, ${size(ids)}. At most ${most(i => i.varyings)} varyings, ${most(i => i.textures.length)} textures, ${most(i => i.attributes.length)} attributes.`);
    }
    console.log(`${programs.size} programs translated and validated by naga ${NAGA_VERSION} in ${((Date.now() - started) / 1000).toFixed(1)} s: ${path.join(options.out, 'shaders.json')}`);
  }
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
