import os, glob
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game')
Q = 92


def half(a):
    a = a.astype(np.float32)
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def linear(c):
    c = c / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def to_srgb(v):
    return 255 * np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055)


def save_file(a, target, q=Q):
    os.makedirs(os.path.dirname(target), exist_ok=True)
    Image.fromarray(np.round(a).clip(0, 255).astype(np.uint8)).save(target, quality=q, method=6, use_sharp_yuv=True)


def material(f):
    a = np.asarray(Image.open(f).convert('RGB'))
    low = a[2048:, :, 1]
    parts = [half(a[512 * k:512 * k + 512, :, 1]) for k in (1, 2, 3)] + [low[:, :256], low[:, 256:]]
    t = np.zeros((1280, 512, 3), np.float32)
    t[:512] = a[:512]
    for k, p in enumerate(parts):
        y, x = 512 + k // 2 * 256, k % 2 * 256
        t[y:y + 256, x:x + 256] = p[..., None]
    save_file(t, f'{GAME}/mat/c/{os.path.basename(f)}')


def clothes(f):
    name = os.path.basename(f)
    if name in ('06.webp', 'n06.webp'):
        return
    a = np.asarray(Image.open(f))
    if a.shape[2] == 4 or name[0] != 'n':
        m = to_srgb(half(linear(a[..., :3])))
        if a.shape[2] == 4:
            m = np.dstack([m, half(a[..., 3])])
    else:
        m = half(a)
    save_file(m, f'{GAME}/gente/m/{name}')


def ground(f):
    a = np.asarray(Image.open(f).convert('RGB'))
    a = a[:a.shape[1]]
    n = a.shape[0] // 2
    for k in range(4):
        y, x = k // 2 * n, k % 2 * n
        Image.fromarray(a[y:y + n, x:x + n]).save(f.replace('.webp', f'.{k}.webp'), lossless=True, quality=100, method=6)
    m = np.round(half(a)).astype(np.uint8)
    Image.fromarray(m).save(f.replace('.webp', '.m.webp'), lossless=True, quality=100, method=6)


def mask(f):
    a = np.asarray(Image.open(f).convert('RGB'))
    Image.fromarray(np.round(half(a)).astype(np.uint8)).save(f.replace('.webp', '.m.webp'), lossless=True, quality=100, method=6)


def weeds(f):
    # mato0 and mato2 are color on top and cutout below. mato3 is relief: each channel goes in a gray strip, because webp blurred it in color; the cutout is the fourth
    m = half(np.asarray(Image.open(f).convert('RGB')))
    if 'mato3' in f:
        n = m.shape[0] // 2
        m = np.concatenate([m[:n, :, 0], m[:n, :, 1], m[:n, :, 2], m[n:, :, 0]])[..., None].repeat(3, 2)
    save_file(m, f.replace('.webp', '.m.webp'), 90)


def light(t):
    # what startup shows until Pintor.refine brings the real photo: half the sides of the smallest copy the phone uses
    source, name, q = t
    im = Image.open(f'{GAME}/{source}')
    a = np.asarray(im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'PA') else 'RGB'))
    if q == 100:  # a map, not a picture
        Image.fromarray(np.round(half(a)).astype(np.uint8)).save(f'{GAME}/blood/light/{name}.webp', lossless=True, quality=100, method=6)
    else:
        save_file(half(a), f'{GAME}/blood/light/{name}.webp', q)


LIGHT = [(f'mat/c/{k:02d}.webp', f'material{k:02d}', 70) for k in range(31)]
LIGHT += [(f"gente/{'m/' if k % 15 != 6 else ''}{'n' if k > 14 else ''}{k % 15:02d}.webp", f'person{k:02d}', 75) for k in range(30)]
LIGHT += [('blood/mato0.m.webp', 'mato0', 80), ('blood/mato1.webp', 'mato1', 75), ('blood/mato2.m.webp', 'mato2', 80), ('blood/mato3.m.webp', 'mato3', 80)]
LIGHT += [('blood/placas0.webp', 'placas0', 80), ('blood/placas1.webp', 'placas1', 80), ('blood/chapas.webp', 'chapas', 80), ('data/ground.jpg', 'ground', 75), ('blood/quintal.m.webp', 'yard', 100)]
LIGHT += [(f'ceu/{n}.webp', f'sky{k}', 88) for k, n in enumerate(('dia', 'tarde', 'poente'))]


def run(t):
    t[0](t[1])


if __name__ == '__main__':
    l = [(material, f) for f in glob.glob(f'{GAME}/mat/m/*.webp')] + [(clothes, f) for f in glob.glob(f'{GAME}/gente/*.webp')]
    l += [(ground, f'{GAME}/blood/{n}.webp') for n in ('quintal',)] + [(weeds, f'{GAME}/blood/mato{n}.webp') for n in (0, 2, 3)] + [(mask, f'{GAME}/data/mask.webp')]
    with ProcessPoolExecutor() as ex:
        list(ex.map(run, l))
        list(ex.map(light, LIGHT))
    for p in ('mat/m/*', 'mat/c/*', 'gente/*.webp', 'gente/m/*', 'blood/quintal*', 'blood/mato*.webp', 'blood/light/*'):
        print(p, round(sum(map(os.path.getsize, glob.glob(f'{GAME}/{p}'))) / 1e6, 2), 'MB')
