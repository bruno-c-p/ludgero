import gzip, json, struct, sys
from pathlib import Path

import numpy as np

import actions as A
from fbx import Fbx, qmul

LOOPS = {'f_dispara': 'f_run_fast_01', 'm_dispara': 'm_run_fast_01'}
LOOP_FPS = 30
DRUNK = {'f_porre': 'f_walk_drunk', 'm_porre': 'm_walk_drunk'}
DRUNK_FPS = 15
DRUNK_FILE = A.FILE.parent / 'porre.bin'
STOPS = [('freia', 'm_run_stop', 4, 38), ('para', 'm_walk_stop', 20, 50)]
BODY = {'f': 0, 'm': 6}
NB = A.NB


def rest(av):
    a = A.J['av'][av]
    return np.array(a['T']), np.frombuffer(A.BL, '<f4', NB * 4, a['Q']).reshape(NB, 4).astype(float)


def sample(clip, times, still):
    q = np.tile(still, (len(times), 1, 1))
    for i, bone in enumerate(A.B):
        name = ('Bip01 ' + bone).strip()
        if name in clip.ids:
            q[:, i] = clip.world(name, times)[1] if A.PA[i] < 0 else clip.local(name, times)[1]
    return clip.world('Bip01', times)[0] / 100, q


def between(a, b, t):
    b = np.where((a * b).sum(-1, keepdims=True) < 0, -b, b)
    r = a * (1 - t) + b * t
    return r / np.linalg.norm(r, axis=-1, keepdims=True)


def loop(path, sex, fps):
    clip = Fbx(path)
    t0, q0 = rest(BODY[sex])
    seconds = clip.end - clip.start
    n = round(seconds * fps)
    r, q = sample(clip, clip.start + np.arange(n + 1) / n * seconds, q0)
    speed = (r[-1, 2] - r[0, 2]) / seconds
    ramp = (np.arange(n + 1) / n)[:, None]
    r[:, 2] -= r[0, 2] + speed * ramp[:, 0] * seconds
    r += ramp * (r[0] - r[-1])
    gap = qmul(q[0], q[-1] * [-1, -1, -1, 1])
    q = qmul(between(np.broadcast_to([0, 0, 0, 1.0], q.shape), np.broadcast_to(gap, q.shape), ramp[:, None]), q)[:-1]
    r = r[:-1]
    r[:, [0, 2]] -= r[:, [0, 2]].mean(0)
    feet = A.fk(r, q, t0)[0][:, [A.B.index('L Foot'), A.B.index('R Foot')], 2]
    first = int(np.argmax(feet[:, 0] - feet[:, 1]))
    return np.roll(r, -first, 0), np.roll(q, -first, 0), n / seconds, speed


def stop(path, start, end):
    clip = Fbx(path)
    _, q0 = rest(BODY['m'])
    r, q = sample(clip, clip.start + np.arange(start, end) / 30, q0)
    r, q = A.face_forward(r, q, -1)
    r[:, 1] -= A.smooth(A.sole_height(r, q), 3, mode='nearest')
    path = A.smooth(r[:, [0, 2]], 2.5, axis=0, mode='nearest')
    r[:, [0, 2]] -= path
    far = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    return r, q, (far - far[-1]).round(3).tolist()


def sole(av, r, q, hip):
    a = A.J['av'][av]
    t0, q0 = rest(av)
    p0, w0 = [x[0] for x in A.fk(t0[:1], q0[None], t0)]
    n = a['n']
    points, bones, weights = A.unpack_curve(a['p'], n, 3, 1 / 16000), A.unpack_curve(a['si'], n, 4, 1).astype(int), A.unpack_curve(a['sw'], n, 4, 1 / 255)
    low = points[:, 1] < 0.35
    points, bones, weights = points[low], bones[low], weights[low]
    joints, turns = A.fk(r * t0[0, 1] / hip, q, t0)
    turns = A.qm(turns, A.qi(w0[None]))
    heights = [np.sort(((A.qr(turns[f][bones], points[:, None] - p0[bones]) + joints[f][bones])[..., 1] * weights).sum(1))[12] for f in range(len(q))]
    return round(float(np.percentile(heights, 30)), 4)


def store_drunk(folder):
    blob, clips, soles = bytearray(), {}, [0] * len(A.J['av'])
    for name, file in DRUNK.items():
        r, q, fps, speed = loop(folder / f'{file}.max.fbx', name[0], DRUNK_FPS)
        hip = A.J['cl'][name[:2] + 'anda']['hq']
        a, b = A.pack(r, q)
        clips[name] = dict(n=len(r), fps=round(fps, 4), v=round(float(speed), 4), hq=hip, q=len(blob), r=len(blob) + len(a))
        blob += a + b
        for av, body in enumerate(A.J['av']):
            if body['s'] == name[0]:
                soles[av] = sole(av, r, q, hip)
        print(name, len(r), 'frames', round(speed, 2), 'm/s')
    head = json.dumps(dict(cl=clips, sola=soles), separators=(',', ':')).encode()
    head += b' ' * (-len(head) % 4)
    DRUNK_FILE.write_bytes(gzip.compress(struct.pack('<I', len(head)) + head + bytes(blob), 9, mtime=0))
    print('porre.bin', DRUNK_FILE.stat().st_size)


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    loops = {}
    for name, file in LOOPS.items():
        r, q, fps, speed = loop(folder / f'{file}.max.fbx', name[0], LOOP_FPS)
        hip = A.J['cl'][name[:2] + 'anda']['hq']
        for av, body in enumerate(A.J['av']):
            if body['s'] == name[0]:
                body['sola'][name[2:]] = sole(av, r, q, hip)
        loops[name] = r, q, dict(fps=round(fps, 4), v=round(float(speed), 4), hq=hip)
        print(name, len(r), 'frames', round(speed, 2), 'm/s')
    A.store([(name, *stop(folder / f'{file}.max.fbx', start, end)) for name, file, start, end in STOPS], loops)
    store_drunk(folder)
