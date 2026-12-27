"""Emenda a faixa sul no mapa: tudo ao sul de z = 4228 vem de um segundo mundo, do mesmo tamanho e 2048 m mais ao sul, feito pelos mesmos programas.

O segundo mundo sai de build.py com MUNDO_Z0=-1148, e de margem.py, perfil_ruas.py e barranco.py. A divisa cai na borda de um bloco de 256 m, então as malhas não são cortadas,
e as ruas e o rio, que vêm dos mesmos dados, coincidem. O relevo passa de um ao outro em 128 m.
Uso: python3 pipeline/sul.py PASTA_NORTE PASTA_SUL PASTA_SAIDA [PASTA_JANELA]
A janela é o mundo pronto visto do sul, quadrado, para os programas que só conhecem o quadrado de 8192 m.
"""
import gzip, json, sys
import numpy as np
from PIL import Image
NORTE, SUL, SAIDA, JANELA = (sys.argv[1:] + [None])[:4]
X0, Z0, N, NZ, C, DIVISA, DESCE = -4296, -3196, 2049, 2561, 4, 4228, 2048
CORTE, PASSA = (DIVISA - Z0) // C, 32


def le_altura(p):
    b = np.frombuffer(gzip.decompress(open(p + '/height.bin', 'rb').read()), np.uint8).astype(np.int64)
    n = b.size // 2
    e = b[:n] | b[n:] << 8
    return (((e >> 1) ^ -(e & 1)).reshape(-1, N).cumsum(0).cumsum(1) & 65535)


def grava_altura(p, H):
    e = np.diff(np.diff(H.astype(np.int32), axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32)
    b = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').tobytes()
    b = np.frombuffer(b, np.uint8).reshape(-1, 2)
    open(p + '/height.bin', 'wb').write(gzip.compress(b[:, 0].tobytes() + b[:, 1].tobytes(), 9))


def terreiro(H, px, pz):
    """Aplaina o alto do Morro da Cruz embaixo do pátio de pedra da capela, que é reto e tem 10 por 9 m."""
    gz, gx = np.mgrid[0:H.shape[0], 0:N].astype(np.float32) * C
    dx, dz = gx + X0, gz + Z0 + (NZ - H.shape[0]) * C
    f = np.hypot(np.maximum(np.maximum(px - 10.5 - dx, dx - px - .8), 0), np.maximum(np.maximum(pz - 4.5 - dz, dz - pz - 7.5), 0))
    f = np.clip((10 - f) / 7, 0, 1)
    f = f * f * (3 - 2 * f)
    j, i = round((pz - Z0) / C) - (NZ - H.shape[0]), round((px - 5 - X0) / C)
    return np.round(H * (1 - f) + H[j, i] * f).astype(np.int64)


def piso(p):
    return np.frombuffer(gzip.decompress(open(p + '/surf.bin', 'rb').read()), np.uint8).reshape(-1, 8192)


def foto(p, f):
    return np.asarray(Image.open(f'{p}/{f}').convert('RGB'))


def junta_foto(f):
    a, b = foto(NORTE, f), foto(SUL, f)
    m = 8192 // a.shape[1]
    c, d = (DIVISA - Z0) // m, DESCE // m
    s = b[c - d:].astype(np.float32)
    k = 128 // m
    t = ((np.arange(k) + .5) / k)[:, None, None]
    s[:k] = a[c:c + k] * (1 - t) + s[:k] * t
    return np.vstack([a[:c], np.round(s).astype(np.uint8)])


def grava_foto(p, f, a):
    i = Image.fromarray(a)
    i.save(f'{p}/{f}', quality=88) if f.endswith('.jpg') else i.save(f'{p}/{f}', lossless=True, quality=100, method=6)


def malhas(v, w, a, b):
    """Os blocos de 256 m do norte e os do sul num roads.bin só."""
    blob, idx = bytearray(), {}
    for nome in v:
        l = []
        for lista, arq, sul in ((v[nome], a, 0), (w[nome], b, 1)):
            for q in lista:
                j = q[1] + sul * (DESCE // 256)
                if (j >= (DIVISA - Z0) // 256) != bool(sul):
                    continue
                while len(blob) % 4:
                    blob.append(0)
                r = [q[0], j, len(blob), *q[3:]]
                if nome == 'curb':
                    blob.extend(arq[q[2]:q[2] + q[3] * 8])
                else:
                    blob.extend(arq[q[2]:q[2] + q[3] * 4])
                    while len(blob) % 4:
                        blob.append(0)
                    r[4] = len(blob)
                    blob.extend(arq[q[4]:q[4] + q[5] * (4 if q[6] else 2)])
                l.append(r)
        idx[nome] = l
    return idx, bytes(blob)


def grava(p, w, blob):
    json.dump(w, open(p + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    open(p + '/roads.bin', 'wb').write(gzip.compress(blob, 9))


a, b = le_altura(NORTE), le_altura(SUL)
d = DESCE // C
s = b[CORTE - d:].astype(np.float64)
t = np.arange(PASSA + 1) / PASSA
t = (t * t * (3 - 2 * t))[:, None]
s[:PASSA + 1] = a[CORTE:CORTE + PASSA + 1] * (1 - t) + s[:PASSA + 1] * t
H = terreiro(np.vstack([a[:CORTE], np.round(s).astype(np.int64)]), *json.load(open(SUL + '/world.json'))['peak'])
assert H.shape == (NZ, N)
S = np.vstack([piso(NORTE)[:DIVISA - Z0], piso(SUL)[DIVISA - Z0 - DESCE:]])
v, w = (json.load(open(p + '/world.json')) for p in (NORTE, SUL))
z = lambda l: l[1::2]
meio = lambda l: sum(z(l)) / len(z(l))
mundo = dict(v, NZ=NZ, peak=w['peak'], longe=w['longe'])
# rua que passa da divisa vem do sul, onde os dados não acabam em z 4257
mundo['roads'] = [r for r in v['roads'] if max(z(r[6])) <= DIVISA] + [r for r in w['roads'] if max(z(r[6])) > DIVISA]
mundo['bld'] = [q for q in v['bld'] if q[3][1] < DIVISA] + [q for q in w['bld'] if q[3][1] >= DIVISA]
mundo['river'] = [p for p in v['river'] if p[1] < DIVISA] + [p for p in w['river'] if p[1] >= DIVISA]
mundo['lakes'] = [l for l in v['lakes'] if meio(l) < DIVISA] + [l for l in w['lakes'] if meio(l) >= DIVISA]
mundo['parks'] = [l for l in v['parks'] if meio(l[2]) < DIVISA] + [l for l in w['parks'] if meio(l[2]) >= DIVISA]
# a linha d'água é uma lista de margens, e cada uma pode passar pela divisa mais de uma vez
def corta(margens, sul):
    r = []
    for m in margens:
        atual = []
        for k in range(0, len(m), 2):
            if (m[k + 1] >= DIVISA) == sul:
                atual += m[k:k + 2]
            else:
                if len(atual) > 2:
                    r.append(atual)
                atual = []
        if len(atual) > 2:
            r.append(atual)
    return r
mundo['margem'] = corta(v['margem'], False) + corta(w['margem'], True)
arq = [gzip.decompress(open(p + '/roads.bin', 'rb').read()) for p in (NORTE, SUL)]
mundo['mesh'], blob = malhas(v['mesh'], w['mesh'], *arq)
grava(SAIDA, mundo, blob)
grava_altura(SAIDA, H)
open(SAIDA + '/surf.bin', 'wb').write(gzip.compress(S.tobytes(), 9))
fotos = {f: junta_foto(f) for f in ('mask.webp', 'ground.jpg')}
for f, i in fotos.items():
    grava_foto(SAIDA, f, i)
print('ruas', len(v['roads']), '->', len(mundo['roads']), 'construções', len(v['bld']), '->', len(mundo['bld']), 'altura na divisa', np.abs(H[CORTE] - H[CORTE - 1]).max() / 50)
if JANELA:
    j = dict(mundo, Z0=Z0 + DESCE)
    j.pop('NZ')
    j['mesh'] = {n: [[q[0], q[1] - DESCE // 256, *q[2:]] for q in l if q[1] >= DESCE // 256] for n, l in mundo['mesh'].items()}
    n = Z0 + DESCE
    j['roads'] = [r for r in j['roads'] if min(z(r[6])) > n + 8]
    j['bld'] = [q for q in j['bld'] if q[3][1] > n + 40]
    j['lakes'] = [l for l in j['lakes'] if min(z(l)) > n + 8]
    j['parks'] = [l for l in j['parks'] if min(z(l[2])) > n + 8]
    grava(JANELA, j, blob)
    grava_altura(JANELA, H[d:])
    open(JANELA + '/surf.bin', 'wb').write(gzip.compress(S[DESCE:].tobytes(), 9))
    for f, i in fotos.items():
        grava_foto(JANELA, f, i[DESCE // (8192 // i.shape[1]):])
