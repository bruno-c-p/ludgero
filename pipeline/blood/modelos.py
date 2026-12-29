import gzip, io, json, os, struct, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, '../../game')
MODELS = ['arv/arvores', 'arv/sibipiruna', 'arv/jeriva', 'arv/igreja', 'arv/canteiro', 'arv/objetos', 'blood/mesas']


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
    j['buffers'] = [{'byteLength': len(packed)}]
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
    t += b' ' * (-len(t) % 4)
    g = struct.pack('<4sIIII', b'glTF', 2, 28 + len(t) + len(packed), len(t), 0x4E4F534A) + t + struct.pack('<II', len(packed), 0x004E4942) + packed
    os.makedirs(os.path.dirname(target), exist_ok=True)
    open(target, 'wb').write(g)
    subprocess.run(['node', f'{HERE}/../aperta.mjs', target], check=True, stdout=subprocess.DEVNULL)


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
    return name, phone, os.path.getsize(f'{GAME}/{name}.bin'), os.path.getsize(target)


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda a: build(*a), [(n, c) for n in MODELS for c in (True, False)]):
            print(*r)
