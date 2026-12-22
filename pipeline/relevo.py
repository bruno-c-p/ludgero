# Relevo do levantamento aéreo de SC (SDE/SIGSC, 2010-2012): junta o terreno de 1 m e o de 10 m num arquivo pequeno.
# Uso: python3 relevo.py PASTA_COM_OS_TIF raw/relevo.npz
import sys, numpy as np, rasterio
from scipy.ndimage import zoom
P, out = sys.argv[1:3]
r = rasterio.open(f'{P}/mdt_terreno_1m_3km.tif'); a = r.read(1); a = a[:3000, :3000].reshape(1500, 2, 1500, 2).mean((1, 3))
g = rasterio.open(f'{P}/mdt_morros_10m_12km.tif'); b = g.read(1)
n = rasterio.open(f'{P}/altura_sobre_terreno_1m_3km.tif').read(1); n = np.nan_to_num(n, nan=255 / 5)
cm = lambda v: np.diff(np.round(v * 20).astype(np.int32), axis=1, prepend=0).astype(np.int16)
np.savez_compressed(out, perto=cm(a), po=(r.bounds.left, r.bounds.top, 2.), longe=cm(b), lo=(g.bounds.left, g.bounds.top, 10.), altura=np.round(np.clip(n, 0, 51) * 5).astype(np.uint8))
