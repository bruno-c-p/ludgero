"""Faz o gêmeo em Brotli (x.bin e x.json -> x.b.bin) dos arquivos da abertura em que ele fica pelo menos 4 KB menor que o que vai na rede hoje.

O Safari abre Brotli sozinho desde o 18.4, e nele o game/blood/rede.js pede o gêmeo; os outros navegadores, e qualquer falha, ficam com o arquivo de sempre.
Fica de fora o surf.bin, que o jogo abre aos pedaços para não ter o mapa inteiro na memória, e o que tem vários gzip dentro, que o jogo abre pelo lugar de cada um.
Rode depois do cedo.mjs e do espreme.py, quando um dado mudar. Depois: node pipeline/blood/versao.mjs
Uso: pip install brotli; python3 pipeline/blood/gemeos.py
"""
import gzip, json, os, zlib
from concurrent.futures import ProcessPoolExecutor
import brotli

AQUI = os.path.dirname(os.path.abspath(__file__))
BLOOD = os.path.normpath(os.path.join(AQUI, '../../game/blood'))


def miolo(arq):
    """O conteúdo e quanto ele ocupa hoje na rede; None se não dá para trocar o arquivo inteiro."""
    with open(arq, 'rb') as f:
        d = f.read()
    if arq.endswith('.json'):
        return d, len(gzip.compress(d, 6))  # a rede da Cloudflare já aperta texto por conta própria
    if d[:2] != b'\x1f\x8b':
        return None
    z = zlib.decompressobj(31)
    cru = z.decompress(d)
    return (cru, len(d)) if z.eof and not z.unused_data else None


def gemeo(arq):
    novo = os.path.splitext(arq)[0] + '.b.bin'
    m = None if arq.endswith('surf.bin') else miolo(arq)
    b = m and brotli.compress(m[0], quality=11, lgwin=22)
    if not b or m[1] - len(b) < 4096:
        if os.path.exists(novo):
            os.remove(novo)
        return 0, 0
    if brotli.decompress(b) != m[0]:
        raise ValueError(arq)
    with open(novo, 'wb') as f:
        f.write(b)
    return m[1], len(b)


if __name__ == '__main__':
    with open(os.path.join(AQUI, 'cedo.json')) as f:
        cedo = json.load(f)
    L = {os.path.normpath(os.path.join(BLOOD, u)) for k in cedo for g in cedo[k] for u in g if u.endswith(('.bin', '.json'))}
    with ProcessPoolExecutor() as p:
        r = [x for x in p.map(gemeo, sorted(f for f in L if os.path.exists(f))) if x[0]]
    print(len(r), 'gêmeos:', *(f'{sum(x[k] for x in r) / 1e6:.2f} MB' for k in (0, 1)))
