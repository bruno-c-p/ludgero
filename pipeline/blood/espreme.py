import glob, gzip, os, sys, zlib
from concurrent.futures import ProcessPoolExecutor
import deflate

GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game')


def squeeze(file_path):
    with open(file_path, 'rb') as f:
        before = f.read()
    if before[:2] != b'\x1f\x8b':
        return 0, 0
    d = zlib.decompressobj(31)
    raw = d.decompress(before)
    if d.unused_data or not d.eof:
        return len(before), len(before)
    z = deflate.gzip_compress(raw, 12)
    if len(z) >= len(before):
        return len(before), len(before)
    if gzip.decompress(z) != raw:
        raise ValueError(file_path)
    with open(file_path, 'wb') as f:
        f.write(z)
    return len(before), len(z)


if __name__ == '__main__':
    L = []
    for p in sys.argv[1:] or [GAME]:
        L += glob.glob(p + '/**/*.bin', recursive=True) if os.path.isdir(p) else [p]
    L = [f for f in L if '/piso/' not in f]
    with ProcessPoolExecutor() as p:
        r = list(p.map(squeeze, L, chunksize=8))
    print(len(r), 'files:', *(f'{sum(x[k] for x in r) / 1e6:.2f} MB' for k in (0, 1)))
