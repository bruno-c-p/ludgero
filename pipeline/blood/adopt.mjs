// Merges main into a branch from before generated files left git, one time per branch. It ignores everything generated, so only real conflicts are left.
// On the branch, with nothing uncommitted:
//   git fetch origin && git show origin/main:pipeline/blood/adopt.mjs > /tmp/adopt.mjs && node /tmp/adopt.mjs
// Exit code 0: merged and committed, or there was nothing to do. 1: real conflicts are left in the files, to resolve and commit as in any merge. 2: nothing was done.
// It uses only Node and git, because the branch does not have the rest yet.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

/** What pipeline/blood/compila.sh writes and git ignores. */
export const GENERATED = ['game/blood/jogo.wasm', 'game/blood/somas.js', 'game/js/proto.js', 'game/js/readouts.js'];
/** The files whose addresses the publish step fills in with hashes. */
export const isStamped = f => /^game\/blood\/[^/]+\.(js|css)$/.test(f) && !GENERATED.includes(f) || f === 'game/blood/index.html';
/** A stamped file as git keeps it: no hash, and only the import map entry that is not a hash. */
export const blank = text => text.replace(/([\w./]+\.(?:js|css|bin))\?v=\w*/g, '$1?v=')
  .replace(/<script type="importmap">.*?<\/script>/s, '<script type="importmap">{"imports":{"../js/pedalada.js":"./pedalada.js?v="}}</script>').replace(/<!--pre-->.*?<!--\/pre-->/s, '<!--pre--><!--/pre-->');

function adopt(main) {
  const run = (a, o = {}) => spawnSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 29, ...o, env: { ...process.env, ...o.env } });
  const git = (a, o) => { const r = run(a, o); if (r.status) throw Error(`git ${a.join(' ')}\n${r.stderr}`); return r.stdout.trim(); };
  const leave = (code, message) => { console.log(message); process.exit(code); };
  process.chdir(git(['rev-parse', '--show-toplevel']));
  if (git(['status', '--porcelain', '--untracked-files=no'])) leave(2, 'There are uncommitted changes. Commit them and run again.');
  const tracked = rev => git(['ls-tree', '--name-only', rev, '--', ...GENERATED]);
  if (tracked(main)) leave(2, `${main} still keeps the generated files. Run git fetch origin.`);
  const base = git(['merge-base', main, 'HEAD']); if (!tracked(base)) leave(0, `Nothing to do: this branch already has the change. Use git merge ${main} from now on.`);

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-adopt-')), env = { GIT_INDEX_FILE: path.join(temp, 'index') };
  let merged; try {
    const strip = rev => {
      const lines = []; for (const l of git(['ls-tree', '-r', '-z', rev]).split('\0').filter(Boolean)) {
        const [meta, file] = l.split('\t'); let [mode, , blob] = meta.split(' '); if (GENERATED.includes(file)) continue;
        if (isStamped(file)) { const text = run(['cat-file', 'blob', blob]).stdout; blob = git(['hash-object', '-w', '--stdin'], { input: blank(text) }); }
        lines.push(`${mode} ${blob}\t${file}`);
      }
      git(['read-tree', '--empty'], { env }); git(['update-index', '-z', '--index-info'], { env, input: lines.join('\0') + '\0' }); return git(['write-tree'], { env });
    };
    const commit = (tree, ...parents) => git(['commit-tree', tree, ...parents.flatMap(p => ['-p', p]), '-m', 'adopt']), start = commit(strip(base));
    merged = run(['merge-tree', '--write-tree', '-z', '--no-messages', commit(strip('HEAD'), start), commit(strip(main), start)]);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  if (merged.status > 1 || merged.status === null) throw Error(merged.stderr);
  const [tree, ...conflicts] = merged.stdout.split('\0').filter(Boolean), message = `Merge ${main}, which no longer keeps generated files\n`;
  const next = 'Run pipeline/blood/compila.sh before testing. From now on an ordinary merge is enough.';
  if (!merged.status) { git(['merge', '--ff-only', '--quiet', git(['commit-tree', tree, '-p', 'HEAD', '-p', main, '-F', '-'], { input: message })]); leave(0, `Merged and committed. ${next}`); }

  // The same state an ordinary merge leaves: files with markers, conflicted paths in the index, and MERGE_HEAD for the commit to come.
  const files = [...new Set(conflicts.map(l => l.split('\t')[1]))];
  git(['read-tree', '-m', '-u', 'HEAD', tree]); git(['update-index', '--force-remove', '-z', '--stdin'], { input: files.join('\0') + '\0' }); git(['update-index', '-z', '--index-info'], { input: conflicts.join('\0') + '\0' });
  const at = f => git(['rev-parse', '--git-path', f]); fs.writeFileSync(at('MERGE_MSG'), message); fs.writeFileSync(at('MERGE_HEAD'), git(['rev-parse', main]) + '\n');
  leave(1, `Real conflicts, none of them in generated content:\n${files.map(f => '  ' + f).join('\n')}\nResolve them, then git add and git commit. git merge --abort goes back. ${next}`);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) adopt(process.argv[2] || 'origin/main');
