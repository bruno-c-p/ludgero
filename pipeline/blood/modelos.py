"""Árvores, igreja, canteiros, objetos e mesas já do jeito que o jogo em Blood usa: game/arv/c (celular) e game/arv/m (computador).

O jogo reduzia as fotos de dentro do arquivo na hora de abrir: no celular cor e relevo pela metade e aspereza por um quarto; no computador só a
aspereza, pela metade. Aqui elas já vêm reduzidas, e o arquivo diz isso em "reduzido" (2 no celular, 1 no computador). As posições são arredondadas para
1/4096 de metro e as texturas para 1/16384, que não se vê e comprime melhor. Os originais, em game/arv, ficam como estão.
Uso: python3 pipeline/blood/modelos.py   (precisa do node; depois: node pipeline/blood/versao.mjs)
"""
import gzip, io, json, os, struct, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
JOGO = os.path.join(AQUI, '../../game')
MODELOS = ['arv/arvores', 'arv/sibipiruna', 'arv/jeriva', 'arv/igreja', 'arv/canteiro', 'arv/objetos', 'blood/mesas']


def desaperta(b):
    """O caminho de volta de pipeline/aperta.mjs."""
    if b[:2] == b'\x1f\x8b':
        b = gzip.decompress(b)
    if b[:4] != b'PLN1':
        return b
    n = struct.unpack('<I', b[4:8])[0]
    s = np.frombuffer(b, np.uint8, offset=8 + n)
    o = s.copy()
    for ini, n_, c, w in json.loads(b[8:8 + n]):
        t = n_ * c
        p = s[ini:ini + t * w].reshape(w, t)
        v = sum(p[q].astype(np.uint64) << np.uint64(8 * q) for q in range(w)).reshape(c, n_)
        v = np.cumsum(v, 1) & np.uint64((1 << (8 * w)) - 1)
        o[ini:ini + t * w] = np.frombuffer(v.T.reshape(-1).astype(f'<u{w}').tobytes(), np.uint8)
    return o.tobytes()


def reduz(foto, k):
    if k == 1:
        return foto
    im = Image.open(io.BytesIO(foto))
    a = np.asarray(im).astype(np.float32)
    h, w, c = a.shape
    a = a.reshape(h // k, k, w // k, k, c).mean((1, 3))
    f = io.BytesIO()
    Image.fromarray(np.round(a).astype(np.uint8)).save(f, 'webp', quality=92, method=6, use_sharp_yuv=True, exact=True)
    d = f.getvalue()
    return d if len(d) < len(foto) else foto


def faz(nome, celular):
    b = desaperta(open(f'{JOGO}/{nome}.bin', 'rb').read())
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    corpo = b[28 + n:]
    vistas = [bytearray(corpo[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in j['bufferViews']]
    for a in j['accessors']:
        if a['componentType'] == 5126 and a['type'] in ('VEC3', 'VEC2'):
            v = np.frombuffer(vistas[a['bufferView']], '<f4')
            e = 4096 if a['type'] == 'VEC3' else 16384
            vistas[a['bufferView']] = bytearray((np.round(v * e) / e + 0).astype('<f4').tobytes())
    corte = 2 if celular else 1
    feitas = set()
    for m in j['materials']:
        p = m['pbrMetallicRoughness']
        for t, k in ((m.get('normalTexture'), corte), (p.get('baseColorTexture'), corte), (p.get('metallicRoughnessTexture'), corte * 2)):
            if t is None or t['index'] in feitas:
                continue
            feitas.add(t['index'])
            v = j['images'][t['index']]['bufferView']
            vistas[v] = bytearray(reduz(bytes(vistas[v]), k))
    j['reduzido'] = 2 if celular else 1
    novo = bytearray()
    for v, d in zip(j['bufferViews'], vistas):
        v['byteOffset'], v['byteLength'] = len(novo), len(d)
        novo += d + bytes(-len(d) % 4)
    j['buffers'] = [{'byteLength': len(novo)}]
    t = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
    t += b' ' * (-len(t) % 4)
    g = struct.pack('<4sIIII', b'glTF', 2, 28 + len(t) + len(novo), len(t), 0x4E4F534A) + t + struct.pack('<II', len(novo), 0x004E4942) + novo
    para = f'{JOGO}/arv/{"c" if celular else "m"}/{os.path.basename(nome)}.bin'
    os.makedirs(os.path.dirname(para), exist_ok=True)
    open(para, 'wb').write(g)
    subprocess.run(['node', f'{AQUI}/../aperta.mjs', para], check=True, stdout=subprocess.DEVNULL)
    return nome, celular, os.path.getsize(f'{JOGO}/{nome}.bin'), os.path.getsize(para)


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(lambda a: faz(*a), [(n, c) for n in MODELOS for c in (True, False)]):
            print(*r)
