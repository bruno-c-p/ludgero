import glob, gzip, json, math, os, re, struct
from concurrent.futures import ThreadPoolExecutor
import deflate

HERE = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HERE, '../../game/blood/')
X, Z = 41.2, -27.8
MARGIN = 1.1
PART_SIZE = 200_000


def blood(name):
    return open(os.path.join(HERE, '../../blood/jogo', name)).read()


def read_file(f):
    d = open(B + f, 'rb').read()
    n = struct.unpack('<I', d[:4])[0]
    t = d[4:4 + n]
    return json.loads(gzip.decompress(t) if t[:2] == b'\x1f\x8b' else t), d[4 + n:]


def recompress(d):
    if d[:2] != b'\x1f\x8b':
        return d
    z = deflate.gzip_compress(gzip.decompress(d), 12)
    return z if len(z) < len(d) else d


def save_file(f, j, body):
    t = deflate.gzip_compress(json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(), 12)
    open(B + f, 'wb').write(struct.pack('<I', len(t)) + t + body)


def distance(c):
    return math.hypot(max(c[0] - X, X - c[1], 0), max(c[4] - Z, Z - c[5], 0))


def move(q, body, target):
    if isinstance(q, dict):
        if 'at' in q and 't' in q:
            d = recompress(body[q['at']:q['at'] + q['t']])
            q['at'], q['t'] = len(target), len(d)
            target.extend(d)
        else:
            for v in q.values():
                move(v, body, target)
    elif isinstance(q, list):
        for v in q:
            move(v, body, target)


def split_detail():
    j, body = read_file('detalhe.bin')
    others = {int(os.path.basename(f)[:-4]): open(f, 'rb').read() for f in glob.glob(B + 'detalhe/*.bin')}
    reach = [float(x) for x in re.search(r'const ATE: \[f32; \d+\] = \[(.*?)\]', blood('detalhe.blood'))[1].split(',')]
    opening = float(re.search(r'const STARTUP_DETAIL: f32 = ([\d.]+)', blood('detalhe.blood'))[1])
    near, parts, slot = bytearray(), [], {}

    for k, v in j.items():
        if k != 'blocos':
            move(v, body, near)
    for q in j['blocos']:
        l = q.pop('l', None)
        d = recompress((body if l is None else others[l])[q['at']:q['at'] + q['t']])
        c, target = q['c'], near
        if distance(c) > (min(reach[q['k']], opening) + 40) * MARGIN:
            v = (c[0] + c[1]) // 1024, (c[4] + c[5]) // 1024
            if v not in slot:
                slot[v] = len(parts)
                parts.append(bytearray())
            q['l'] = slot[v]
            target = parts[slot[v]]
        q['at'], q['t'] = len(target), len(d)
        target.extend(d)
    save_file('detalhe.bin', j, bytes(near))
    os.makedirs(B + 'detalhe', exist_ok=True)
    for f in glob.glob(B + 'detalhe/*.bin'):
        os.remove(f)
    for k, d in enumerate(parts):
        open(f'{B}detalhe/{k}.bin', 'wb').write(d)
    print('detalhe', os.path.getsize(B + 'detalhe.bin'), 'and', len(parts), 'neighborhoods with', sum(map(len, parts)))


def split_floor():
    j, body = read_file('pele.bin')
    parts = [open(f'{B}piso/{k}.bin', 'rb').read() for k in range(j['partes'])]
    reach = [float(x) for x in re.findall(r'=> Couro \{ ate: ([\d.]+)', blood('pele.blood'))]
    opening = float(re.search(r'const PISO_ABRINDO: f32 = ([\d.]+)', blood('piso.blood'))[1])
    data = [parts[q['p']][q['at']:q['at'] + q['t']] for q in j['blocos']]
    assert all(len(d) == q['t'] for d, q in zip(data, j['blocos']))
    with ThreadPoolExecutor() as p:
        data = list(p.map(recompress, data))
    for d, q in zip(data, j['blocos']):
        q['t'] = len(d)
    packed = bytearray()
    move(j['mapas'], body, packed)

    def order(i):
        q = j['blocos'][i]
        c = q['c']
        d = distance(c)
        if d <= (min(reach[q['k']], opening) + 40) * MARGIN:
            return 0, 0, 0, d
        return 1, (c[0] + c[1]) // 768, (c[4] + c[5]) // 768, d

    groups, previous = [], None
    for i in sorted(range(len(data)), key=order):
        o = order(i)[:3]
        if o != previous or len(groups[-1]) + len(data[i]) > PART_SIZE:
            groups.append(bytearray())
            previous = o
        q = j['blocos'][i]
        q['p'], q['at'] = len(groups) - 1, len(groups[-1])
        groups[-1].extend(data[i])
    for f in glob.glob(B + 'piso/*.bin'):
        os.remove(f)
    for k, d in enumerate(groups):
        open(f'{B}piso/{k}.bin', 'wb').write(d)
    j['partes'] = len(groups)
    save_file('pele.bin', j, bytes(packed))
    n = 1 + max(q['p'] for i, q in enumerate(j['blocos']) if order(i)[0] == 0)
    print('piso', len(groups), 'chunks; startup asks for', n, 'with', sum(map(len, groups[:n])), 'bytes; pele.bin', os.path.getsize(B + 'pele.bin'))


if __name__ == '__main__':
    split_detail()
    split_floor()
