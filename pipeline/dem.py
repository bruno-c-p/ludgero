import numpy as np,math
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter
X0,Y0=5950,9532
M=np.zeros((10*256,9*256))
for x in range(9):
  for y in range(10):
    a=np.asarray(Image.open(f'dem/{X0+x}-{Y0+y}.png').convert('RGB')).astype(float); M[y*256:y*256+256,x*256:x*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
LON,LAT=-49.1761,-28.3266; KX=111320*math.cos(math.radians(LAT))*1.0011; KY=110860
def ll(x,z): return LON+x/KX, LAT-z/KY
def samp(x,z):
  lo,la=ll(x,z); n=2**14
  px=((lo+180)/360*n-X0)*256-.5; py=((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n-Y0)*256-.5
  return map_coordinates(M,[py,px],order=1,mode='nearest')
if __name__=='__main__':
  g=np.arange(-4500,4501,30.); gx,gz=np.meshgrid(g,g); h=samp(gx,gz)
  print(h.min(),h.max(),samp(np.array([0.]),np.array([0.])))
  from scipy.ndimage import maximum_filter
  p=np.argwhere((h==maximum_filter(h,25))&(h>250))
  for j,i in p: print('peak',round(h[j,i]),g[i],g[j],ll(g[i],g[j]))
  Image.fromarray(np.clip(h/2.3,0,255).astype('uint8')).save('dem.png')
