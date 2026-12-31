import gzip, io, json, os, struct, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, '../../game')
MODELS = ['arv/arvores', 'arv/sibipiruna', 'arv/jeriva', 'arv/igreja', 'arv/canteiro', 'arv/objetos', 'blood/mesas']
TREES = {'arvores': (('ligustro_', 'extremosa_', 'platano_', 'figueira_'), 0.2), 'sibipiruna': (('',), 0.2), 'jeriva': (('',), 1.0)}
LEVELS = ('perto', 'medio', 'longe')
F = np.float32


def unpack_mesh(b):
    if b[:2] == b'\x1f\x8b':
        b = gzip.decompress(b)
    if b[:4] != b'PLN1':
        return b
    n = struct.unpack('<I', b[4:8])[0]
    s = np.frombuffer(b, np.uint8, offset=8 + n)
    o = s.copy()
    for start, n_, c, w in json.loads(b[8:8 + n]):
        t = n_ * c
        p = s[start:start + t * w].reshape(w, t)
        v = sum(p[q].astype(np.uint64) << np.uint64(8 * q) for q in range(w)).reshape(c, n_)
        v = np.cumsum(v, 1) & np.uint64((1 << (8 * w)) - 1)
        o[start:start + t * w] = np.frombuffer(v.T.reshape(-1).astype(f'<u{w}').tobytes(), np.uint8)
    return o.tobytes()


def shrink(photo, k):
    if k == 1:
        return photo
    im = Image.open(io.BytesIO(photo))
    a = np.asarray(im).astype(np.float32)
    h, w, c = a.shape
    a = a.reshape(h // k, k, w // k, k, c).mean((1, 3))
    f = io.BytesIO()
    Image.fromarray(np.round(a).astype(np.uint8)).save(f, 'webp', quality=92, method=6, use_sharp_yuv=True, exact=True)
    d = f.getvalue()
    return d if len(d) < len(photo) else photo


def light(photo, k):
    im = Image.open(io.BytesIO(photo))
    f = io.BytesIO()
    im.resize((max(4, im.width // k), max(4, im.height // k)), Image.BOX).save(f, 'webp', quality=78, method=6, exact=True)
    return min(f.getvalue(), photo, key=len)


def split(target):
    """Leaves small copies of the photos inside the model, for startup. The real ones go to arv/photos, and Jogo.refine asks for them while playing."""
    b = unpack_mesh(open(target, 'rb').read())
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    if 'light' in j:
        raise SystemExit(f'{target} is already split')
    body = b[28 + n:]
    views = [body[v['byteOffset']:v['byteOffset'] + v['byteLength']] for v in j['bufferViews']]
    colors = {m['pbrMetallicRoughness'].get('baseColorTexture', {}).get('index') for m in j['materials']}
    folder = os.path.join(GAME, 'arv/photos', os.path.basename(os.path.dirname(target)))
    os.makedirs(folder, exist_ok=True)
    for i, im in enumerate(j['images']):
        v = im['bufferView']
        open(f'{folder}/{os.path.basename(target)[:-4]}{i}.webp', 'wb').write(views[v])
        views[v] = light(views[v], 2 if i in colors else 4)
    j['light'] = 1
    write_glb(target, j, views)


def write_glb(target, j, views):
    packed = bytearray()
    for v, d in zip(j['bufferViews'], views):
        v['byteOffset'], v['byteLength'] = len(packed), len(d)
        packed += d + bytes(-len(d) % 4)
    for v in j['bufferViews']:
        if v['byteLength'] == 0:
            v['byteOffset'] = len(packed)
    j['buffers'] = [{'byteLength': len(packed)}]
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
    t += b' ' * (-len(t) % 4)
    g = struct.pack('<4sIIII', b'glTF', 2, 28 + len(t) + len(packed), len(t), 0x4E4F534A) + t + struct.pack('<II', len(packed), 0x004E4942) + packed
    os.makedirs(os.path.dirname(target), exist_ok=True)
    open(target, 'wb').write(g)
    subprocess.run(['node', f'{HERE}/../pack.mjs', target], check=True, stdout=subprocess.DEVNULL)


def read_glb(target):
    b = unpack_mesh(open(target, 'rb').read())
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    body = b[28 + n:]
    return j, [bytes(body[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in j['bufferViews']]


def volume(p, cells):
    n = len(p)
    a, b = p[:, :3].min(0), p[:, :3].max(0)
    h = max(max(b[0] - a[0], b[1] - a[1]), max(b[2] - a[2], F(0.05))) / F(cells)
    t = [int(np.ceil((b[k] - a[k]) / h)) + 4 for k in range(3)]
    o = [a[k] - F(1.5) * h for k in range(3)]
    d = np.zeros(t[0] * t[1] * t[2], F)
    u, v, w = ((p[:, k] - o[k]) / h for k in range(3))
    x, y, z = np.floor(u), np.floor(v), np.floor(w)
    q = p[:, 3] / (h * h)
    cell = (z.astype(np.int64) * t[1] + y.astype(np.int64)) * t[0] + x.astype(np.int64)
    one = F(1)
    for k in range(8):
        f = ((u - x) if k & 1 else (one - u + x)) * ((v - y) if k & 2 else (one - v + y)) * ((w - z) if k & 4 else (one - w + z))
        np.add.at(d, cell + ((k >> 2) * t[1] + (k >> 1 & 1)) * t[0] + (k & 1), q * f)
    light = np.zeros((len(d), 4), F)
    D, S, L = d.reshape(t[2], t[1], t[0]), np.zeros((t[2], t[1], t[0]), F), light.reshape(t[2], t[1], t[0], 4)
    weights, weight = [F(0), F(0.8), F(1.0), F(1.1)], F(0)
    for e in range(27):
        step = (e % 3 - 1, e // 3 % 3 - 1, e // 9 - 1)
        l2 = sum(c * c for c in step)
        if l2 == 0:
            continue
        l = np.sqrt(F(l2))
        sky = weights[l2] * max(F(0), F(0.45) + F(step[1]) / l)
        weight = F(weight + sky)
        axis = next(k for k in range(3) if step[k])
        inner = [slice(1, t[2 - k] - 1) for k in range(3)]
        for c in (range(t[2 - axis] - 2, 0, -1) if step[axis] > 0 else range(1, t[2 - axis] - 1)):
            here = list(inner)
            there = [slice(1 + step[k], t[2 - k] - 1 + step[k]) for k in range(3)]
            here[axis], there[axis] = slice(c, c + 1), slice(c + step[axis], c + step[axis] + 1)
            here, there = tuple(here), tuple(there)
            q = S[there] + D[there] * l
            S[here] = q
            e_ = np.where(q > F(9), F(0), np.where(q > F(0), np.exp(F(-0.8) * q), F(1))).astype(F)
            f = e_ * (F(1) - F(0.2) * np.minimum(F(1), q))
            for k in range(3):
                L[here + (k,)] += F(step[2 - k]) / l * weights[l2] * f
            L[here + (3,)] += e_ * sky
    m = {'o': o, 'h': h, 't': t, 'n': light, 'weight': weight, 'top': F(1)}
    at = np.arange(0, n, max(1, n // 600))
    lit = np.sort(light_at(m, p[at, 0], p[at, 1], p[at, 2])[:, 3])
    if len(lit) and lit[int(F(len(lit)) * F(0.97))] > 0:
        m['top'] = lit[int(F(len(lit)) * F(0.97))]
    return m


def light_at(m, x, y, z):
    t, c, f = m['t'], [], []
    for k, p in enumerate((x, y, z)):
        u = np.clip((p - m['o'][k]) / m['h'], F(1.0), F(t[k]) - F(2.001)).astype(F)
        c.append(u.astype(np.int64))
        f.append(u - c[k].astype(F))
    o = np.zeros((len(x), 4), F)
    for q in range(8):
        k = (f[0] if q & 1 else F(1) - f[0]) * (f[1] if q & 2 else F(1) - f[1]) * (f[2] if q & 4 else F(1) - f[2])
        o += m['n'][((c[2] + (q >> 2)) * t[1] + c[1] + (q >> 1 & 1)) * t[0] + c[0] + (q & 1)] * k[:, None]
    l = np.sqrt(o[:, 0] * o[:, 0] + o[:, 1] * o[:, 1] + o[:, 2] * o[:, 2])
    o[l > 0, :3] /= l[l > 0, None]
    o[:, 3] = np.minimum(F(1), o[:, 3] / m['weight'] / m['top'])
    return o


def light_canopy(parts, prefix, own_normal):
    by = {p['name']: p for p in parts}
    bark, leaf = by.get(prefix + 'perto_casca'), by.get(prefix + 'perto_folha')
    if not bark or not leaf:
        return
    start = (len(bark['ix']) + 5) // 6 * 6 - len(bark['ix'])
    corners = [leaf['pos'][leaf['ix'][start + k:len(leaf['ix']) - 2 + k:6]] for k in range(3)]
    if len(corners[0]) == 0:
        return
    u, v = corners[1] - corners[0], corners[2] - corners[0]
    x, y, z = u[:, 1] * v[:, 2] - u[:, 2] * v[:, 1], u[:, 2] * v[:, 0] - u[:, 0] * v[:, 2], u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]
    p = np.empty((len(x), 4), F)
    p[:, :3] = (corners[0] + corners[1] + corners[2]) / F(3)
    p[:, 3] = F(0.4) * np.sqrt(x * x + y * y + z * z)
    q = volume(p, 17.0)
    signed = lambda v, k: np.where((v >> k & 255) > 127, (v >> k & 255).astype(F) - F(256), (v >> k & 255).astype(F)) / F(127)
    packed = lambda x: np.clip(x * F(127), F(-127), F(127)).astype(np.int32).astype(np.uint32) & 0xFF
    for level in LEVELS:
        near = np.uint32(0xFF000000 if level == 'perto' else 0)
        for part in (by.get(f'{prefix}{level}_casca'), by.get(f'{prefix}{level}_folha')):
            if not part or len(part['ix']) == 0:
                continue
            s = slice(int(part['ix'].min()), int(part['ix'].max()) + 1)
            nor, col = part['nor'], part['col']
            if not part['name'].endswith('folha'):
                col[s] = col[s] & 0xFFFFFF | near
                continue
            o = light_at(q, part['pos'][s, 0], part['pos'][s, 1], part['pos'][s, 2])
            n = [signed(nor[s], k) for k in (0, 8, 16)]
            l = np.maximum(np.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]), F(1e-6))
            n = [o[:, k] + n[k] / l * F(own_normal) for k in range(3)]
            t = np.maximum(np.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]), F(1e-6))
            c = F(255) * o[:, 3] * (F(0.6) + F(0.4) * (col[s] & 255).astype(F) / F(255))
            nor[s] = packed(n[0] / t) | packed(n[1] / t) << 8 | packed(n[2] / t) << 16
            col[s] = col[s] & 0xFFFF00 | np.clip(c, F(0), F(255)).astype(np.uint32) | near


def bits(values):
    return [int(x) for x in np.asarray(values, '<f4').view('<u4')]


def split_near(target, write_near):
    j, views = read_glb(target)
    name = os.path.basename(target)[:-4]
    if any('near' in q for q in j['nodes']):
        print(target, 'is already split')
        return
    view_of = lambda a: j['accessors'][a]['bufferView']
    parts = []
    for q in j['nodes']:
        p = j['meshes'][q['mesh']]['primitives'][0]
        at = p['attributes']
        parts.append({'name': q['name'], 'node': q, 'accessors': [*at.values(), p['indices']], 'normal': view_of(at['NORMAL']), 'color': view_of(at['COLOR_0']),
                      'pos': np.frombuffer(views[view_of(at['POSITION'])], '<f4').reshape(-1, 3), 'ix': np.frombuffer(views[view_of(p['indices'])], '<u2').astype(np.int64),
                      'nor': np.frombuffer(views[view_of(at['NORMAL'])], '<u4') & 0xFFFFFF, 'col': np.frombuffer(views[view_of(at['COLOR_0'])], '<u4').copy()})
    if name in TREES:
        for prefix in TREES[name][0]:
            light_canopy(parts, prefix, TREES[name][1])
        for p in parts:
            views[p['normal']], views[p['color']] = p['nor'].astype('<u4').tobytes(), p['col'].astype('<u4').tobytes()
        j['lit'] = 1
    used = {False: set(), True: set()}
    for p in parts:
        near = 'perto' in p['name'].split('_')
        used[near].update(view_of(a) for a in p['accessors'])
        if near:
            v = p['pos'][p['ix']]
            p['node']['near'] = bits([max(F(0), np.sqrt(v[:, 0] * v[:, 0] + v[:, 2] * v[:, 2]).max()), min(F(1e9), v[:, 1].min()), max(F(-1e9), v[:, 1].max())])
    every = np.concatenate([p['pos'] for p in parts])
    j['box'] = bits([f(every[:, k]) for k in range(3) for f in (np.min, np.max)])
    if write_near:
        near = {k: json.loads(json.dumps(j[k])) for k in ('asset', 'nodes', 'meshes', 'accessors', 'bufferViews')}
        write_glb(f'{GAME}/arv/{name}.perto.bin', near, [v if i in used[True] else b'' for i, v in enumerate(views)])
    write_glb(target, j, [b'' if i in used[True] - used[False] else v for i, v in enumerate(views)])


def build(name, phone):
    b = unpack_mesh(open(f'{GAME}/{name}.bin', 'rb').read())
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    body = b[28 + n:]
    views = [bytearray(body[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in j['bufferViews']]
    for a in j['accessors']:
        if a['componentType'] == 5126 and a['type'] in ('VEC3', 'VEC2'):
            v = np.frombuffer(views[a['bufferView']], '<f4')
            e = 4096 if a['type'] == 'VEC3' else 16384
            views[a['bufferView']] = bytearray((np.round(v * e) / e + 0).astype('<f4').tobytes())
    factor = 2 if phone else 1
    done = set()
    for m in j['materials']:
        p = m['pbrMetallicRoughness']
        for t, k in ((m.get('normalTexture'), factor), (p.get('baseColorTexture'), factor), (p.get('metallicRoughnessTexture'), factor * 2)):
            if t is None or t['index'] in done:
                continue
            done.add(t['index'])
            v = j['images'][t['index']]['bufferView']
            views[v] = bytearray(shrink(bytes(views[v]), k))
    j['reduzido'] = 2 if phone else 1
    target = f'{GAME}/arv/{"c" if phone else "m"}/{os.path.basename(name)}.bin'
    write_glb(target, j, views)
    split(target)
    if name.startswith('arv/'):
        split_near(target, not phone)
    return name, phone, os.path.getsize(f'{GAME}/{name}.bin'), os.path.getsize(target)


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['near']:
        for n in MODELS:
            for folder in ('m', 'c'):
                if n.startswith('arv/'):
                    split_near(f'{GAME}/arv/{folder}/{os.path.basename(n)}.bin', folder == 'm')
        sys.exit()
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda a: build(*a), [(n, c) for n in MODELS for c in (True, False)]):
            print(*r)
