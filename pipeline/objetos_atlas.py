# Texturas dos objetos escaneados: uma de cor (já com a oclusão) e uma com normal x, normal y e rugosidade, cada ladrilho no lugar que objetos.mjs marcou.
# Uso: python3 -I pipeline/objetos_atlas.py PASTA_OBJETOS game/mat
import sys, json, glob, os
from pathlib import Path
import numpy as np
from PIL import Image
src, out = sys.argv[1:3]; L = json.load(open(Path(__file__).parent / 'objetos_ladrilhos.json')); C = np.zeros((2048, 2048, 3), np.uint8); N = np.zeros((2048, 2048, 3), np.uint8); N[:] = (128, 128, 200)
for nome, (x, y, s) in L.items():
    f = lambda k: np.asarray(Image.open(glob.glob(f'{src}/*/textures/{nome}_{k}_1k.jpg')[0]).convert('RGB').resize((s, s), Image.LANCZOS)).astype(float)
    d, n, a = f('diff'), f('nor_gl'), f('arm'); C[y:y+s, x:x+s] = np.clip(d * (.45 + .55 * a[..., :1] / 255), 0, 255); N[y:y+s, x:x+s] = np.stack([n[..., 0], 255 - n[..., 1], a[..., 1]], -1)
Image.fromarray(C).save(f'{out}/objetos_cor.webp', quality=84, method=6); Image.fromarray(N).save(f'{out}/objetos_nor.webp', quality=86, method=6)
print(*(f'{k} {os.path.getsize(f"{out}/objetos_{k}") // 1024} KB' for k in ('cor.webp', 'nor.webp')))
