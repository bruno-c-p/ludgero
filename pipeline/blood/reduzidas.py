"""Fotos já no tamanho em que o jogo usa: mat/c (celular), gente/m (celular e gráficos leve e médio) os dois mapas do chão e as fotos do
mato pela metade (celular).

Antes a foto inteira era baixada e reduzida na hora de subir para a placa. A conta aqui é a mesma que a placa fazia: média de cada quatro pontos,
em luz linear quando é cor de roupa. A tira do material no celular traz a cor com 512 de lado e, embaixo, de dois em dois com 256 de lado,
normal x | normal y, altura | rugosidade, oclusão | nada (FS_CORTA em blood/jogo/sombreado.blood).
Uso: python3 pipeline/blood/reduzidas.py   (depois: node pipeline/blood/versao.mjs)
"""
import os, glob
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
JOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game')
Q = 92


def metade(a):
    a = a.astype(np.float32)
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def linear(c):
    c = c / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def volta(v):
    return 255 * np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055)


def grava(a, para, q=Q):
    os.makedirs(os.path.dirname(para), exist_ok=True)
    Image.fromarray(np.round(a).clip(0, 255).astype(np.uint8)).save(para, quality=q, method=6, use_sharp_yuv=True)


def material(f):
    a = np.asarray(Image.open(f).convert('RGB'))
    baixo = a[2048:, :, 1]
    partes = [metade(a[512 * k:512 * k + 512, :, 1]) for k in (1, 2, 3)] + [baixo[:, :256], baixo[:, 256:]]
    t = np.zeros((1280, 512, 3), np.float32)
    t[:512] = a[:512]
    for k, p in enumerate(partes):
        y, x = 512 + k // 2 * 256, k % 2 * 256
        t[y:y + 256, x:x + 256] = p[..., None]
    grava(t, f'{JOGO}/mat/c/{os.path.basename(f)}')


def roupa(f):
    nome = os.path.basename(f)
    if nome in ('06.webp', 'n06.webp'):
        return  # a de quem joga é usada inteira
    a = np.asarray(Image.open(f))
    if a.shape[2] == 4 or nome[0] != 'n':
        m = volta(metade(linear(a[..., :3])))
        if a.shape[2] == 4:
            m = np.dstack([m, metade(a[..., 3])])
    else:
        m = metade(a)
    grava(m, f'{JOGO}/gente/m/{nome}')


def chao(f):
    # não é figura: cada canal é uma medida, e por isso vai sem perda. No computador vai inteiro, em quatro quadrados: aberto de uma vez, ocupava 64 MB
    a = np.asarray(Image.open(f).convert('RGB'))
    n = a.shape[0] // 2
    for k in range(4):
        y, x = k // 2 * n, k % 2 * n
        Image.fromarray(a[y:y + n, x:x + n]).save(f.replace('.webp', f'.{k}.webp'), lossless=True, quality=100, method=6)
    m = np.round(metade(a)).astype(np.uint8)
    Image.fromarray(m).save(f.replace('.webp', '.m.webp'), lossless=True, quality=100, method=6)


def mato(f):
    # mato0 e mato2 são cor em cima e recorte embaixo. mato3 é relevo: cada canal vai numa tira cinza, porque em cores o webp o borrava; o recorte é a quarta
    m = metade(np.asarray(Image.open(f).convert('RGB')))
    if 'mato3' in f:
        n = m.shape[0] // 2
        m = np.concatenate([m[:n, :, 0], m[:n, :, 1], m[:n, :, 2], m[n:, :, 0]])[..., None].repeat(3, 2)
    grava(m, f.replace('.webp', '.m.webp'), 90)


def faz(t):
    t[0](t[1])


if __name__ == '__main__':
    l = [(material, f) for f in glob.glob(f'{JOGO}/mat/m/*.webp')] + [(roupa, f) for f in glob.glob(f'{JOGO}/gente/*.webp')]
    l += [(chao, f'{JOGO}/blood/{n}.webp') for n in ('campo', 'quintal')] + [(mato, f'{JOGO}/blood/mato{n}.webp') for n in (0, 2, 3)]
    with ProcessPoolExecutor() as ex:
        list(ex.map(faz, l))
    for p in ('mat/m/*', 'mat/c/*', 'gente/*.webp', 'gente/m/*', 'blood/campo*', 'blood/quintal*', 'blood/mato*.webp'):
        print(p, round(sum(map(os.path.getsize, glob.glob(f'{JOGO}/{p}'))) / 1e6, 2), 'MB')
