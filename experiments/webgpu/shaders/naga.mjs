import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import { promisify } from 'node:util';

export const NAGA_VERSION = '31.0.1';
const run = promisify(execFile), NAGA = process.env.NAGA || 'naga', env = { ...process.env, NO_COLOR: '1' };

export async function checkNaga() {
  const found = await run(NAGA, ['--version'], { env }).then(r => r.stdout.trim(), () => 'none');
  if (found !== NAGA_VERSION) throw new Error(`naga ${NAGA_VERSION} is required and ${found} was found. Run: cargo install naga-cli --version ${NAGA_VERSION} --locked (or set NAGA to its path)`);
}

async function naga(args, name) {
  try { await run(NAGA, args, { env }); } catch (x) { throw new Error(`naga refused ${name}: ${(x.stderr || x.message).trim()}`); }
}

export async function translate(glsl, stage, base) {
  await fs.writeFile(`${base}.${stage}`, glsl);
  await naga(['--input-kind', 'glsl', '--shader-stage', stage, `${base}.${stage}`, `${base}.wgsl`], `${base}.${stage}`);
  return fs.readFile(`${base}.wgsl`, 'utf8');
}

export const validate = file => naga([file], file);
