# The planes are stored in grayscale because webp keeps color at half resolution.
import sys, glob, json, os
import numpy as np
from PIL import Image
N = 1024
LAYERS = [
    ('cimento', 'concreto_gasto', 2.4, 2.4), ('paver osso', 'paver_intertravado', 1.92, 1.92), ('paver', 'paver_retangular', 3.1, 3.1),
    ('petit-pave', 3, 2, 2), ('ladrilho', 'calcada_placa', 1.8, 1.8), ('basalto', 5, 2, 2), ('tatil', 'piso_tatil', 1.2, 1.2), ('brita', 7, 2, 2),
    ('asfalto', 'asfalto_usado', 1.6, 1.6), ('asfalto rachado', 'asfalto_rachado_2', 3, 3), ('lajota', 'lajota_sextavada', 1.2, 1.2),
    ('reboco', 'reboco_claro_2', 2, 2), ('reboco manchado', 'reboco_manchado', 3, 3), ('bloco claro', 'igreja_bloco_claro', 2.4, 2.4), ('tijolo', 'tijolo_a_vista', 1.5, 1.5),
    ('concreto', 'igreja_concreto_claro', 2.4, 2.4), ('telha', 'telha_capa_canal', 2.5, 2.5), ('ondulada', 'telha_ondulada', 1.12, 1.12), ('granito', 'granito_claro', 1.2, 1.2),
    ('pastilha', 'pastilha_branca', 1.2, 1.2), ('madeira', 'madeira_porta', 1, 1), ('madeira pintada', 'madeira_pintada', 1.4, 1.4), ('metal', 'metal_pintado_gasto', 2, 2),
    ('grama', 'grama_aparada', 1.4, 1.4), ('terra', 'terra_com_folhas', 2, 2), ('casca', 'casca_arvore_2', 1.2, 1.2), ('palmeira', 'tronco_palmeira', 1.3, 2.6),
    ('reboco liso', 'reboco_claro', 2.4, 2.4), ('folhas', 'folhas_secas', 1.6, 1.6), ('escorrido', 'vazamento_1', 2.4, 2.4),
    ('pasto', 'pasto_aereo', 6, 6),
]
src, out = sys.argv[1:3]; os.makedirs(f'{out}/m', exist_ok=True); proc = sys.argv[3:5]; only = int(proc.pop()[3:]) if proc and proc[0].startswith('so=') else None
def read_image(p, color_mode, n=N):
    im = Image.open(p); im = im.point(lambda v: v / 257).convert('L') if im.mode.startswith('I') else im.convert(color_mode)
    if im.width >= im.height * 1.8: a = im.resize((N, N // 2), Image.LANCZOS); im = Image.new(color_mode, (N, N)); im.paste(a, (0, 0)); im.paste(a, (0, N // 2))
    return np.asarray(im.resize((n, n), Image.LANCZOS))
meta = [] if only is None else json.load(open(f'{out}/mat.json'))[:only]
for i, (name, folder, w, h) in enumerate(LAYERS):
    if only is not None and i != only: continue
    if isinstance(folder, int):
        n = 512; A, B = (np.fromfile(p, np.uint8).reshape(-1, n, n, 4)[folder] for p in proc)
        up = lambda a: np.asarray(Image.fromarray(a).resize((N, N), Image.BICUBIC)); dn = lambda a: np.asarray(Image.fromarray(a).resize((512, 512)))
        color = up(A[..., :3]); nx, ny, relief = up(B[..., 0]), up(B[..., 1]), up(B[..., 3]); rough, ao = dn(A[..., 3]), np.full((512, 512), 255, np.uint8)
    else:
        d = glob.glob(f'{src}/{folder}__*')[0]; f = lambda k: next(iter(glob.glob(f'{d}/*_{k}.jpg')), None)
        color = read_image(f('Color'), 'RGB'); normal = read_image(f('NormalGL'), 'RGB'); nx, ny = normal[..., 0], 255 - normal[..., 1]
        relief = read_image(f('Displacement'), 'L'); rough = read_image(f('Roughness'), 'L', 512); ao = read_image(f('AmbientOcclusion'), 'L', 512) if f('AmbientOcclusion') else np.full((512, 512), 255, np.uint8)
        lo, hi = np.percentile(relief, (1, 99)); relief = np.clip((relief.astype(np.float32) - lo) / max(hi - lo, 8) * 255, 0, 255).astype(np.uint8)
        if name == 'folhas': ao = read_image(f('Opacity'), 'L', 512)
    im = np.zeros((N * 4 + 512, N, 3), np.uint8); im[:N] = color
    for k, p in enumerate((nx, ny, relief)): im[N * (k + 1):N * (k + 2)] = p[..., None]
    im[N * 4:, :512] = rough[..., None]; im[N * 4:, 512:] = ao[..., None]
    Image.fromarray(im).save(f'{out}/{i:02d}.webp', quality=82, method=4)
    a = np.asarray(Image.open(f'{out}/{i:02d}.webp').convert('RGB')).astype(np.float32); a = np.round((a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4).astype(np.uint8)
    Image.fromarray(a).save(f'{out}/m/{i:02d}.webp', quality=95, method=6, use_sharp_yuv=True)
    lin = np.where(color / 255. <= .04045, color / 255. / 12.92, ((color / 255. + .055) / 1.055) ** 2.4).reshape(-1, 3).mean(0)
    meta.append([name, w, h, *(round(float(x), 4) for x in lin)]); print(i, name, os.path.getsize(f'{out}/{i:02d}.webp') // 1024, 'KB', meta[-1][3:])
if only is not None: meta += json.load(open(f'{out}/mat.json'))[only + 1:]
json.dump(meta, open(f'{out}/mat.json', 'w'), ensure_ascii=False)
