# Empacota os materiais escaneados para o jogo. Uso: python3 -I pipeline/materiais.py PASTA_DOS_MATERIAIS game/mat [pm.bin pn.bin | so=30]  (so= refaz só essa camada)
# Cada camada vira um .webp em pé: cor (1024), normal x (1024), normal y (1024), altura (1024) e, lado a lado, rugosidade e oclusão (512).
# Os planos vão em tons de cinza porque o webp guarda a cor com metade da resolução.
# pm.bin/pn.bin são os pisos gerados por código (piso.js), usados só onde não há material escaneado.
import sys, glob, json, os
import numpy as np
from PIL import Image
N = 1024
# nome da pasta (ou número da camada gerada), largura e altura reais em metros
CAMADAS = [
    ('cimento', 'concreto_gasto', 2.4, 2.4), ('paver osso', 'paver_intertravado', 1.92, 1.92), ('paver', 'paver_retangular', 3.1, 3.1),
    ('petit-pave', 3, 2, 2), ('ladrilho', 'calcada_placa', 1.8, 1.8), ('basalto', 5, 2, 2), ('tatil', 'piso_tatil', 1.2, 1.2), ('brita', 7, 2, 2),
    ('asfalto', 'asfalto_usado', 1.6, 1.6), ('asfalto rachado', 'asfalto_rachado_2', 3, 3), ('lajota', 'lajota_sextavada', 1.2, 1.2),
    ('reboco', 'reboco_claro_2', 2, 2), ('reboco manchado', 'reboco_manchado', 3, 3), ('bloco claro', 'igreja_bloco_claro', 2.4, 2.4), ('tijolo', 'tijolo_a_vista', 1.5, 1.5),
    ('concreto', 'igreja_concreto_claro', 2.4, 2.4), ('telha', 'telha_capa_canal', 2.5, 2.5), ('ondulada', 'telha_ondulada', 1.12, 1.12), ('granito', 'granito_claro', 1.2, 1.2),
    ('pastilha', 'pastilha_branca', 1.2, 1.2), ('madeira', 'madeira_porta', 1, 1), ('madeira pintada', 'madeira_pintada', 1.4, 1.4), ('metal', 'metal_pintado_gasto', 2, 2),
    ('grama', 'grama_aparada', 1.4, 1.4), ('terra', 'terra_com_folhas', 2, 2), ('casca', 'casca_arvore_2', 1.2, 1.2), ('palmeira', 'tronco_palmeira', 1.3, 2.6),
    ('reboco liso', 'reboco_claro', 2.4, 2.4), ('folhas', 'folhas_secas', 1.6, 1.6), ('escorrido', 'vazamento_1', 2.4, 2.4),
    ('pasto', 'pasto_aereo', 6, 6),  # desenhado por pasto.py
]
src, out = sys.argv[1:3]; os.makedirs(f'{out}/m', exist_ok=True); proc = sys.argv[3:5]; so = int(proc.pop()[3:]) if proc and proc[0].startswith('so=') else None
def le(p, modo, n=N):
    im = Image.open(p); im = im.point(lambda v: v / 257).convert('L') if im.mode.startswith('I') else im.convert(modo)
    if im.width >= im.height * 1.8: a = im.resize((N, N // 2), Image.LANCZOS); im = Image.new(modo, (N, N)); im.paste(a, (0, 0)); im.paste(a, (0, N // 2))
    return np.asarray(im.resize((n, n), Image.LANCZOS))
meta = [] if so is None else json.load(open(f'{out}/mat.json'))[:so]
for i, (nome, pasta, w, h) in enumerate(CAMADAS):
    if so is not None and i != so: continue
    if isinstance(pasta, int):
        n = 512; A, B = (np.fromfile(p, np.uint8).reshape(-1, n, n, 4)[pasta] for p in proc)
        up = lambda a: np.asarray(Image.fromarray(a).resize((N, N), Image.BICUBIC)); dn = lambda a: np.asarray(Image.fromarray(a).resize((512, 512)))
        cor = up(A[..., :3]); nx, ny, alt = up(B[..., 0]), up(B[..., 1]), up(B[..., 3]); ru, ao = dn(A[..., 3]), np.full((512, 512), 255, np.uint8)
    else:
        d = glob.glob(f'{src}/{pasta}__*')[0]; f = lambda k: next(iter(glob.glob(f'{d}/*_{k}.jpg')), None)
        cor = le(f('Color'), 'RGB'); no = le(f('NormalGL'), 'RGB'); nx, ny = no[..., 0], 255 - no[..., 1]  # y do atlas desce
        alt = le(f('Displacement'), 'L'); ru = le(f('Roughness'), 'L', 512); ao = le(f('AmbientOcclusion'), 'L', 512) if f('AmbientOcclusion') else np.full((512, 512), 255, np.uint8)
        lo, hi = np.percentile(alt, (1, 99)); alt = np.clip((alt.astype(np.float32) - lo) / max(hi - lo, 8) * 255, 0, 255).astype(np.uint8)
        if nome == 'folhas': ao = le(f('Opacity'), 'L', 512)
    im = np.zeros((N * 4 + 512, N, 3), np.uint8); im[:N] = cor
    for k, p in enumerate((nx, ny, alt)): im[N * (k + 1):N * (k + 2)] = p[..., None]
    im[N * 4:, :512] = ru[..., None]; im[N * 4:, 512:] = ao[..., None]
    Image.fromarray(im).save(f'{out}/{i:02d}.webp', quality=82, method=4)
    # m/: a mesma folha em metade do tamanho, que é o que os níveis 0 e 1 usam
    a = np.asarray(Image.open(f'{out}/{i:02d}.webp').convert('RGB')).astype(np.float32); a = np.round((a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4).astype(np.uint8)
    Image.fromarray(a).save(f'{out}/m/{i:02d}.webp', quality=95, method=6, use_sharp_yuv=True)
    lin = np.where(cor / 255. <= .04045, cor / 255. / 12.92, ((cor / 255. + .055) / 1.055) ** 2.4).reshape(-1, 3).mean(0)
    meta.append([nome, w, h, *(round(float(x), 4) for x in lin)]); print(i, nome, os.path.getsize(f'{out}/{i:02d}.webp') // 1024, 'KB', meta[-1][3:])
if so is not None: meta += json.load(open(f'{out}/mat.json'))[so + 1:]
json.dump(meta, open(f'{out}/mat.json', 'w'), ensure_ascii=False)
