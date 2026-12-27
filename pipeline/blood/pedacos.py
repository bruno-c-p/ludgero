"""Corta o chão da cidade em pedaços de 512 m, que o jogo pede e solta conforme quem joga anda (blood/jogo/mundo.blood).

De game/data/height.bin, surf.bin e mask.webp, de game/blood/pele.bin (o chão calçado) e dos mapas pipeline/raw/campo.webp e game/blood/quintal.webp saem:
  game/blood/chao/longe.bin   o mundo inteiro em grosso, sempre na memória: um ponto de altura a cada 32 m, o mais baixo e o mais alto de cada quadrado de 64 m e a
                              inclinação do terreno a cada 16 m
  game/blood/chao/N.bin       um pedaço: altura a cada 4 m, tipo e saliência de cada metro calçado, mata e terra a cada 8 m, distância da rua e capim a cada 2 m
Rode quando um desses arquivos mudar, e depois o versao.mjs. Uso: python3 pipeline/blood/pedacos.py
"""
import gzip, json, os, struct
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
JOGO, SAI = f'{RAIZ}/game', f'{RAIZ}/game/blood/chao'
# pontos de altura, metros, quadrados de 16 m, pontos de máscara e pontos de campo em cada lado de um pedaço
A, M, Q, V, C = 128, 512, 32, 64, 256


def le(f):
    b = open(f, 'rb').read()
    return gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b


def zigue(d):
    """Diferença com sinal em 16 bits, com o sinal no primeiro bit e os dois bytes em planos separados."""
    d = d.astype(np.int16).astype(np.int32)
    e = np.where(d < 0, -2 * d - 1, 2 * d).astype(np.uint16)
    return (e & 255).astype(np.uint8).tobytes() + (e >> 8).astype(np.uint8).tobytes()


def foge(h):
    """Quanto cada ponto foge do vizinho da esquerda e do de cima."""
    h = np.pad(h.astype(np.int64), ((1, 0), (1, 0)))
    return h[1:, 1:] - h[:-1, 1:] - h[1:, :-1] + h[:-1, :-1]


def relevo(cx, cz):
    b = np.frombuffer(le(f'{JOGO}/data/height.bin'), np.uint8).astype(np.int64)
    n = b.size // 2
    e = b[:n] | b[n:] << 8
    d = ((e >> 1) ^ -(e & 1)).reshape(cz * A + 1, cx * A + 1)
    return (d.cumsum(0).cumsum(1) & 65535).astype(np.uint16)


def calcado():
    """O tipo e a saliência de cada metro nos quadrados de 16 m com rua, calçada ou praça, como pele.mjs os gravou."""
    b = open(f'{JOGO}/blood/pele.bin', 'rb').read()
    n = struct.unpack('<I', b[:4])[0]
    j = b[4:4 + n]
    j = json.loads(gzip.decompress(j) if j[:2] == b'\x1f\x8b' else j)
    r = {}
    for q in j['mapas']['chao']['l']:
        d = np.frombuffer(gzip.decompress(b[4 + n + q['at']:4 + n + q['at'] + q['t']]), np.uint8)
        k = d.size // 516
        t = d[k * 4:].reshape(k, 2, 256)
        for i, onde in enumerate(d[:k * 4].view('<u4')):
            r[int(onde)] = t[i]
    return r


def grava(nome, partes):
    b = b''.join(partes)
    f = f'{SAI}/{nome}.bin'
    with open(f, 'wb') as s:
        s.write(gzip.compress(b, 9, mtime=0))
    return os.path.getsize(f)


def longe(h, cx, cz):
    f = h.astype(np.float64) / 50
    # a mesma conta que a placa recebia: a média dos quatro cantos de cada quadrado de 4 m
    a = (f[:-1, :-1] - f[:-1, 1:] + f[1:, :-1] - f[1:, 1:]) / 8
    b = (f[:-1, :-1] - f[1:, :-1] + f[:-1, 1:] - f[1:, 1:]) / 8
    l = 1 / np.sqrt(a * a + 1 + b * b)
    media = lambda p: p.reshape(p.shape[0] // 4, 4, p.shape[1] // 4, 4).mean((1, 3))
    nx, nz = (np.clip(media(p * l) * 127 + 128, 0, 255).astype(np.uint8) for p in (a, b))
    lados = [[h[y * 16:y * 16 + 17, x * 16:x * 16 + 17] for x in range(cx * 8)] for y in range(cz * 8)]
    baixo, alto = (np.array([[g(p) for p in y] for y in lados], np.uint16) for g in (np.min, np.max))
    plano = lambda p: np.diff(p.astype(np.int16), axis=1, prepend=0).astype(np.uint8).tobytes()
    return grava('longe', [struct.pack('<II', cx, cz), h[::8, ::8].astype('<u2').tobytes(), baixo.astype('<u2').tobytes(), alto.astype('<u2').tobytes(), plano(nx), plano(nz)])


def main():
    os.makedirs(SAI, exist_ok=True)
    surf = np.frombuffer(le(f'{JOGO}/data/surf.bin'), np.uint8)
    cx = 8192 // M
    surf = surf.reshape(-1, cx * M)
    cz = surf.shape[0] // M
    h = relevo(cx, cz)
    mata = np.asarray(Image.open(f'{JOGO}/data/mask.webp').convert('RGB'))
    campo = np.asarray(Image.open(f'{RAIZ}/pipeline/raw/campo.webp').convert('RGB'))
    capim = np.asarray(Image.open(f'{JOGO}/blood/quintal.webp').convert('RGB'))[..., 0]
    calc = calcado()
    print('longe', longe(h, cx, cz))
    tam = []
    for k in range(cx * cz):
        i, j = k % cx, k // cx
        qual, saliente, tipos, sobras = np.zeros(Q * Q, '<u2'), np.zeros(Q * Q, '<u2'), [], []
        for q in range(Q * Q):
            u, v = i * Q + q % Q, j * Q + q // Q
            c = calc.get(v * cx * Q + u)
            t = c[0] if c is not None else surf[v * 16:v * 16 + 16, u * 16:u * 16 + 16].reshape(-1)
            if t[0] < 9 and (t == t[0]).all():
                qual[q] = t[0]
            else:
                qual[q] = 9 + len(tipos)
                tipos.append((t[::2] | t[1::2] << 4).tobytes())
            if c is not None and (c[1] != 128).any():
                sobras.append(c[1].tobytes())
                saliente[q] = len(sobras)
        pega = lambda p, n: p[j * n:j * n + n, i * n:i * n + n]
        chao = np.dstack([pega(campo, C)[..., :2], pega(capim, C)]).transpose(2, 0, 1)
        tam.append(grava(k, [
            struct.pack('<II', len(tipos), len(sobras)), zigue(foge(h[j * A:j * A + A + 1, i * A:i * A + A + 1])), qual.tobytes(), saliente.tobytes(),
            pega(mata, V)[..., 0].tobytes(), pega(mata, V)[..., 1].tobytes(), *tipos, *sobras,
            np.diff(chao.astype(np.int16), axis=2, prepend=0).astype(np.uint8).tobytes()]))
    print(len(tam), 'pedaços', sum(tam), 'bytes, o maior com', max(tam))


if __name__ == '__main__':
    main()
