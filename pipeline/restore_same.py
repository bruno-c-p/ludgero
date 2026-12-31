import gzip
import os
import subprocess
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, check=True).stdout


def unpack(b):
    return gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b


def same(path):
    return unpack(git('show', 'HEAD:' + path)) == unpack(open(os.path.join(ROOT, path), 'rb').read())


if __name__ == '__main__':
    changed = [p for p in git('diff', 'HEAD', '--name-only', '--diff-filter=M', '--', 'game').decode().split() if p.endswith('.bin')]
    with ThreadPoolExecutor(4) as e:
        back = [p for p, s in zip(changed, e.map(same, changed)) if s]
    for k in range(0, len(back), 200):
        git('restore', '--source=HEAD', '--staged', '--worktree', '--', *back[k:k + 200])
    print(len(changed), 'files changed,', len(back), 'had the same content and keep their committed bytes')
