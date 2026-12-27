import numpy as np,math
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
X0,Y0=5950,9534
M=np.zeros((13*256,9*256))
for x in range(9):
  for y in range(13):
    a=np.asarray(Image.open(f'dem/{X0+x}-{Y0+y}.png').convert('RGB')).astype(float); M[y*256:y*256+256,x*256:x*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
LON,LAT=-49.1761,-28.3266; KX=111320*math.cos(math.radians(LAT))*1.0011; KY=110860
def ll(x,z): return LON+x/KX, LAT-z/KY
def samp_srtm(x,z):
  lo,la=ll(x,z); n=2**14
  px=((lo+180)/360*n-X0)*256-.5; py=((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-Y0)*256-.5
  return map_coordinates(M,[py,px],order=1,mode='nearest')
# relevo do Estado: 2 m no miolo de 3 km, 10 m até 6 km; o SRTM só entra na borda de fora
import os
from pyproj import Transformer
R=np.load('relevo.npz'); PE,LG=(np.cumsum(R[k].astype(np.int32),axis=1)/20. for k in('perto','longe')); AL=R['altura']/5.; AL[AL>50.9]=np.nan
TR=Transformer.from_crs(4326,31982,always_xy=True)
def px(x,z,o): e,n=TR.transform(*ll(np.asarray(x,float),np.asarray(z,float))); return (e-o[0])/o[2]-.5,(o[1]-n)/o[2]-.5
def borda(c,r,s,w): return np.clip(np.minimum(np.minimum(c,s[1]-1-c),np.minimum(r,s[0]-1-r))/w,0,1)
def samp(x,z):
  h=samp_srtm(x,z); 
  for A,o,w in((LG,R['lo'],40),(PE,R['po'],60)):
    c,r=px(x,z,o); k=borda(c,r,A.shape,w); h=h*(1-k)+map_coordinates(A,[r,c],order=1,mode='nearest')*k
  return h
def altura(x,z): # altura de prédio ou árvore acima do chão; NaN fora do levantamento
  c,r=px(x,z,(R['po'][0],R['po'][1],1.)); v=map_coordinates(AL,[r,c],order=0,mode='constant',cval=np.nan); return v
if __name__=='__main__':
  g=np.arange(-4500,4501,30.); gx,gz=np.meshgrid(g,g); h=samp(gx,gz)
  print(h.min(),h.max(),samp(np.array([0.]),np.array([0.])))
  from scipy.ndimage import maximum_filter
  p=np.argwhere((h==maximum_filter(h,25))&(h>250))
  for j,i in p: print('peak',round(h[j,i]),g[i],g[j],ll(g[i],g[j]))
  Image.fromarray(np.clip(h/2.3,0,255).astype('uint8')).save('dem.png')
