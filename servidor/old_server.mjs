import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { registerHooks } from 'node:module'; import { pathToFileURL } from 'node:url';
const ROOT = path.resolve(import.meta.dirname, '..');
registerHooks({ resolve: (s, c, next) => s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}', shortCircuit: true } : next(s, c) }); globalThis.WebSocketRequestResponsePair = class { };

export async function bothRooms(commit) {
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-old-server-')); process.on('exit', () => fs.rmSync(old, { recursive: true, force: true }));
  execFileSync('tar', ['-x', '-C', old], { input: execFileSync('git', ['archive', commit, 'servidor/src', 'game/js', 'game/blood/ambiente.js'], { cwd: ROOT, maxBuffer: 1 << 28 }) }); fs.copyFileSync(path.join(ROOT, 'game/js/proto.js'), path.join(old, 'game/js/proto.js'));
  return Promise.all([old, ROOT].map(async dir => (await import(pathToFileURL(path.join(dir, 'servidor/src/sala.js')).href)).Sala));
}
