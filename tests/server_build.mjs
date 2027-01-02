import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), HOME = path.join(os.homedir(), '.blood/toolchains/v0.0.28'), LLVM = '/opt/homebrew/opt/llvm@20';
const env = { ...process.env, PATH: `${HOME}:${process.env.PATH}`, ...(fs.existsSync(LLVM) ? { BLOOD_CC: `${LLVM}/bin/clang`, BLOOD_WASM_LD: '/opt/homebrew/opt/lld@20/bin/wasm-ld' } : {}) };
export const canBuild = fs.existsSync(path.join(HOME, 'blood'));

export async function serverWith(edits) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-server-')), blood = path.join(dir, 'blood'), put = f => fs.cpSync(path.join(ROOT, f), path.join(dir, f), { recursive: true, filter: s => !/\/\.(blood|wrangler)$|node_modules/.test(s) });
  for (const f of ['blood/server', 'blood/worker', 'servidor/package.json', 'servidor/server_wasm.mjs', 'servidor/inspect.mjs', 'servidor/src', 'game/js/proto.js', 'game/js/frota', 'pipeline/blood/protocol.mjs', 'pipeline/blood/room_table.mjs']) put(f);
  fs.mkdirSync(path.join(dir, 'blood/prova')); fs.writeFileSync(path.join(blood, 'workspace.blood'), 'Workspace { members: ["server", "worker"], toolchain: "0.0.28" }\n');
  for (const [file, from, to] of edits) { const f = path.join(dir, file), s = fs.readFileSync(f, 'utf8'); if (!s.includes(from)) throw Error(`"${from}" is not in ${file}`); fs.writeFileSync(f, s.replaceAll(from, () => to)); }
  await new Promise((ok, no) => { let said = ''; const p = spawn('blood', ['build', 'worker', '--cdylib', '--target', 'wasm32-unknown-unknown', '--opt', '1', '--db', path.join(dir, 'db'), '-o', path.join(dir, 'servidor/src/server.wasm')], { cwd: blood, env }); for (const s of [p.stdout, p.stderr]) s.on('data', d => { said += d; }); p.on('error', no); p.on('close', code => code ? no(Error(said)) : ok(0)); });
  return dir;
}
