"""Regrava em gzip mais apertado todo arquivo de dados do jogo (game/**/*.bin) que já é gzip. O conteúdo não muda, só o tamanho: 5 a 20% a menos.

É o último passo depois de qualquer programa que grave dados; rodar de novo não faz nada. Depois: node pipeline/blood/versao.mjs
Os pedaços do chão (blood/piso) ficam de fora: o tamanho de cada um está no índice de pele.bin, e quem os aperta é o reparte.py.
Uso: pip install deflate; python3 pipeline/blood/espreme.py [pasta ou arquivo ...]
"""
import glob, gzip, os, sys, zlib
from concurrent.futures import ProcessPoolExecutor
import deflate

JOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game')


def espreme(arq):
    with open(arq, 'rb') as f:
        era = f.read()
    if era[:2] != b'\x1f\x8b':
        return 0, 0
    d = zlib.decompressobj(31)
    cru = d.decompress(era)
    if d.unused_data or not d.eof:
        return len(era), len(era)  # vários gzip seguidos, que o jogo abre pelo lugar de cada um
    z = deflate.gzip_compress(cru, 12)
    if len(z) >= len(era):
        return len(era), len(era)
    if gzip.decompress(z) != cru:
        raise ValueError(arq)
    with open(arq, 'wb') as f:
        f.write(z)
    return len(era), len(z)


if __name__ == '__main__':
    L = []
    for p in sys.argv[1:] or [JOGO]:
        L += glob.glob(p + '/**/*.bin', recursive=True) if os.path.isdir(p) else [p]
    L = [f for f in L if '/piso/' not in f]
    with ProcessPoolExecutor() as p:
        r = list(p.map(espreme, L, chunksize=8))
    print(len(r), 'arquivos:', *(f'{sum(x[k] for x in r) / 1e6:.2f} MB' for k in (0, 1)))
