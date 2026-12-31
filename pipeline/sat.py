import rasterio,numpy as np,sys,os
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds,reproject,Resampling
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='20',GDAL_HTTP_CONNECTTIMEOUT='8',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1')
from world_bounds import CURRENT,lonlat
(w_,n_),(e_,s_)=lonlat(CURRENT.terrain.x0,CURRENT.terrain.z0),lonlat(CURRENT.terrain.x1,CURRENT.terrain.z1); PAD=.005; bb=(w_-PAD,s_-PAD,e_+PAD,n_+PAD)
sc=[l.strip() for l in open('s2.txt')]
def rd(s,b,ov=None):
  with rasterio.open(f'https://sentinel-cogs.s3.us-west-2.amazonaws.com/{s}{b}.tif') as d:
    w=from_bounds(*transform_bounds(4326,d.crs,*bb),d.transform)
    return d.read(1,window=w,out_shape=ov),d.window_transform(w),d.crs
def cl(s):
  try:
    a,_,_=rd(s,'SCL',(100,100)); return np.isin(a,[0,1,3,8,9,10]).mean(),s
  except Exception as e: return 9,s+str(e)[:80]
r=sorted(T(16).map(cl,sc)); print(r[:12],r[-1])
s=[x for x in r if x[0]<.02][:5]
out={}
for b in('B02','B03','B04','B08'):
  A=list(T(5).map(lambda x:rd(x[1],b),s)); out[b]=np.median(np.stack([a[0] for a in A]),0); tr,crs=A[0][1:]
np.savez('sat.npz',tr=np.array(tr)[:6],crs=str(crs),**out)
im=np.stack([out[b] for b in('B04','B03','B02')],-1).astype(float); print(im.shape,np.percentile(im,[1,50,99]))
Image.fromarray((np.clip((im-150)/1700,0,1)**.65*255).astype('uint8')).save('sat.png')
