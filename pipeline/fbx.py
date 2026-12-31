import struct, zlib
import numpy as np

SECOND = 46186158000
SCALARS = {'Y': '<h', 'C': '<?', 'I': '<i', 'F': '<f', 'D': '<d', 'L': '<q'}
ARRAYS = {'f': '<f4', 'd': '<f8', 'l': '<i8', 'i': '<i4', 'b': 'u1'}


def qmul(a, b):
    ax, ay, az, aw = np.moveaxis(a, -1, 0)
    bx, by, bz, bw = np.moveaxis(b, -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)


def qrot(q, v):
    u = q[..., :3]
    t = 2 * np.cross(u, v)
    return v + q[..., 3:] * t + np.cross(u, t)


def euler_xyz(degrees):
    h = np.radians(np.asarray(degrees, float)) / 2
    zero = np.zeros(h.shape[:-1])
    x, y, z = [np.stack([np.sin(h[..., i]) if k == i else zero for k in range(3)] + [np.cos(h[..., i])], -1) for i in range(3)]
    return qmul(z, qmul(y, x))


def read_nodes(data, start, end, wide):
    found = []
    while start < end:
        stop, count, length = struct.unpack_from('<QQQ' if wide else '<III', data, start)
        if stop == 0:
            break
        at = start + (24 if wide else 12)
        name = data[at + 1:at + 1 + data[at]].decode()
        at += 1 + data[at]
        last = at + length
        values = []
        while at < last:
            kind = chr(data[at])
            at += 1
            if kind in SCALARS:
                values.append(struct.unpack_from(SCALARS[kind], data, at)[0])
                at += struct.calcsize(SCALARS[kind])
            elif kind in ARRAYS:
                n, packed, size = struct.unpack_from('<III', data, at)
                raw = data[at + 12:at + 12 + size]
                values.append(np.frombuffer(zlib.decompress(raw) if packed else raw, ARRAYS[kind], n))
                at += 12 + size
            else:
                size = struct.unpack_from('<I', data, at)[0]
                values.append(data[at + 4:at + 4 + size])
                at += 4 + size
        found.append((name, values, read_nodes(data, last, stop, wide) if last < stop else []))
        start = stop
    return found


def child(node, name):
    return next((x for x in node[2] if x[0] == name), None)


def properties(node):
    p = child(node, 'Properties70')
    return {x[1][0].decode(): x[1][4:] for x in p[2]} if p else {}


class Fbx:
    def __init__(self, path):
        data = open(path, 'rb').read()
        top = {n[0]: n for n in read_nodes(data, 27, len(data), struct.unpack_from('<I', data, 23)[0] >= 7500)}
        objects = top['Objects'][2]
        self.models = {n[1][0]: properties(n) for n in objects if n[0] == 'Model'}
        self.ids = {n[1][1].split(b'\0')[0].decode(): n[1][0] for n in objects if n[0] == 'Model'}
        keys = {n[1][0]: (child(n, 'KeyTime')[1][0] / SECOND, np.asarray(child(n, 'KeyValueFloat')[1][0], float)) for n in objects if n[0] == 'AnimationCurve'}
        groups = {n[1][0]: {k: v[0] for k, v in properties(n).items() if v} for n in objects if n[0] == 'AnimationCurveNode'}
        links = [c[1] for c in top['Connections'][2]]
        axes = {}
        for kind, a, b, *rest in links:
            if kind == b'OP' and a in keys and b in groups:
                axes.setdefault(b, {})[rest[0].decode()] = keys[a]
        self.parent = {a: b for kind, a, b, *_ in links if kind == b'OO' and a in self.models and b in self.models}
        self.tracks = {(b, rest[0].decode()): (axes.get(a, {}), groups[a]) for kind, a, b, *rest in links if kind == b'OP' and a in groups and b in self.models}
        self.start = min(t[0] for t, _ in keys.values())
        self.end = max(t[-1] for t, _ in keys.values())

    def track(self, model, name, times):
        value = np.tile(np.array(self.models[model].get(name, [0, 0, 0]), float), (len(times), 1))
        moving, still = self.tracks.get((model, name), ({}, {}))
        for i, axis in enumerate(('d|X', 'd|Y', 'd|Z')):
            if axis in moving:
                value[:, i] = np.interp(times, *moving[axis])
            elif axis in still:
                value[:, i] = still[axis]
        return value

    def local(self, name, times):
        model = self.ids[name] if isinstance(name, str) else name
        q = euler_xyz(self.track(model, 'Lcl Rotation', times))
        if 'PreRotation' in self.models[model]:
            q = qmul(np.broadcast_to(euler_xyz(self.models[model]['PreRotation']), q.shape), q)
        if 'PostRotation' in self.models[model]:
            q = qmul(q, np.broadcast_to(euler_xyz(self.models[model]['PostRotation']) * [-1, -1, -1, 1], q.shape))
        return self.track(model, 'Lcl Translation', times), q

    def world(self, name, times):
        model = self.ids[name]
        t, q = self.local(model, times)
        while model in self.parent:
            model = self.parent[model]
            pt, pq = self.local(model, times)
            t, q = pt + qrot(pq, t), qmul(pq, q)
        return t, q
