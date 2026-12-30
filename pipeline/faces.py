import numpy as np,struct,json,sys,io,gzip,zlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageDraw
from scipy.ndimage import label,gaussian_filter,distance_transform_edt,grey_closing
from scipy.spatial import cKDTree
HERE=Path(__file__).resolve().parent; G=HERE.parent/'game/gente'
CHANNELS=[{'AU_12_LipCornerPuller':.8,'AU_06_CheekRaiser':.6,'AU_25_LipsPart':.15},{'AK_03_BrowInnerUp':.7,'AK_04_BrowOuterUpLeft':.6,'AK_05_BrowOuterUpRight':.6},{'AU_04_BrowLowerer':.8,'AU_44_Squint':.5,'AU_24_LipPressor':.3},{'AK_25_JawOpen':.45,'AU_16_LowerLipDepressor':.35,'AU_10_UpperLipRaiser':.2}]
BALD={'Male_Adult_03','Male_Adult_13','Male_Adult_14'}
DARK={'Female_Adult_02','Female_Adult_05','Female_Adult_08'}; PONYTAIL={'Female_Adult_01':[(205,511),(212,440),(340,350),(440,330),(511,300),(511,511)],'Female_Adult_17':[(215,511),(225,440),(380,385),(420,340),(511,315),(511,511)]}
BY_HAND={'Male_Adult_16':[[(0,0),(511,0),(511,207),(430,214),(408,196),(398,162),(385,152),(362,150),(352,168),(342,166),(338,122),(328,92),(302,76),(256,64),(206,80),(182,100),(174,126),(170,166),(156,168),(148,150),(124,152),(112,164),(104,198),(84,214),(0,207)]],
  'Female_Adult_13':[[(0,0),(511,0),(511,212),(440,222),(410,200),(412,158),(395,148),(372,158),(370,180),(358,178),(350,150),(340,110),(322,78),(285,70),(250,42),(235,42),(210,60),(185,88),(170,120),(158,165),(145,170),(135,150),(110,168),(108,208),(80,215),(40,222),(0,212)],[(322,511),(335,440),(385,380),(511,335),(511,511)]]}
STEP=1/5000
def fbx(file_path):
  b=Path(file_path).read_bytes(); g=struct.unpack('<I',b[23:27])[0]>=7500; head,head_size=('<QQQB',25) if g else ('<IIIB',13); S={'Y':'<h','C':'<B','I':'<i','F':'<f','D':'<d','L':'<q'}; V={'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'u1'}
  def node(o):
    node_end,n,_,ln=struct.unpack_from(head,b,o); o+=head_size
    if not node_end: return None,o
    name=b[o:o+ln].decode(); o+=ln; P=[]; F=[]
    for _ in range(n):
      t=chr(b[o]); o+=1
      if t in S: P.append(struct.unpack_from(S[t],b,o)[0]); o+=struct.calcsize(S[t])
      elif t in V: _,coded,c=struct.unpack_from('<III',b,o); o+=12; d=b[o:o+c]; o+=c; P.append(np.frombuffer(zlib.decompress(d) if coded else d,V[t]))
      else: c=struct.unpack_from('<I',b,o)[0]; P.append(b[o+4:o+4+c]); o+=4+c
    while o<node_end:
      x,o=node(o)
      if x: F.append(x)
    return (name,P,F),node_end
  o=27; R={}
  while True:
    x,o=node(o)
    if not x: return R
    R[x[0]]=x
def to_axes(v): v=np.asarray(v,float).reshape(-1,3); return np.stack([v[:,0],v[:,2],-v[:,1]],1)/100
def un(b,o,n,c):
  N=n*c; z=np.frombuffer(b,'u1',N,o).astype(int)|np.frombuffer(b,'u1',N,o+N).astype(int)<<8; return np.cumsum(((z>>1)^-(z&1)).reshape(c,n),1).T
def planes(blob,a): a=np.asarray(a,int).reshape(len(a),-1).T; d=np.diff(a,axis=1,prepend=0); z=((d<<1)^(d>>31)).astype('<u4').ravel(); assert z.max()<65536; o=len(blob); blob.extend((z&255).astype('u1').tobytes()); blob.extend((z>>8).astype('u1').tobytes()); return o
def expressions(root,a,P,tp):
  O=fbx(next(Path(root).rglob(a['nome']+'_facial.fbx')))['Objects'][2]; geo=[g for g in O if g[0]=='Geometry']; f=lambda g,n:next((x[1][0] for x in g[2] if x[0]==n),None)
  base=next(g for g in geo if g[1][2]==b'Mesh'); V=to_axes(f(base,'Vertices')); S={g[1][1].split(b'\0')[0].decode():g for g in geo if g[1][2]==b'Shape'}
  head=np.flatnonzero((tp==1)|(tp==5)); d,j=cKDTree(V).query(P[head]); print('  ',a['nome'],'fit mm: median %.2f, worst %.2f'%(np.median(d)*1e3,d.max()*1e3),end=' ')
  D=np.zeros((len(P),4,3))
  for k,m in enumerate(CHANNELS):
    T=np.zeros_like(V)
    for n,w in m.items(): np.add.at(T,f(S[n],'Indexes'),to_axes(f(S[n],'Vertices'))*w)
    D[head,k]=T[j]*(d<.004)[:,None]
  print('reach mm',(np.linalg.norm(D,axis=2).max(0)*1e3).round(1)); return np.round(D/STEP).clip(-127,127).astype(int).reshape(len(P),12)
def chunks(b): 
  o=12; R=[]
  while o<len(b): t=b[o:o+4]; n=struct.unpack_from('<I',b,o+4)[0]; R.append((t,b[o+8:o+8+n])); o+=8+n+(n&1)
  return R
def swap_alpha(file_path,al):
  b=file_path.read_bytes(); C=chunks(b); s=io.BytesIO(); im=Image.open(io.BytesIO(b)).convert('RGBA'); im.putalpha(Image.fromarray(al)); im.save(s,'WEBP',quality=50,alpha_quality=92,method=6,exact=True); new_alpha=dict(chunks(s.getvalue()))[b'ALPH']
  assert any(t==b'ALPH' for t,_ in C); r=b''.join(t+struct.pack('<I',len(d))+d+b'\0'*(len(d)&1) for t,d in [(t,new_alpha if t==b'ALPH' else d) for t,d in C]); file_path.write_bytes(b'RIFF'+struct.pack('<I',len(r)+4)+b'WEBP'+r)
def positions(P,uv,I,n):
  M=np.zeros((n,n,3)); ok=np.zeros((n,n),bool); q=uv*n
  for t in I.reshape(-1,3):
    a,b,c=q[t]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int).clip(0,n-1); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int).clip(0,n-1); X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9: continue
    u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; m=(u>-.03)&(v>-.03)&(u+v<1.03); yy,xx=(Y[m]-.5).astype(int),(X[m]-.5).astype(int); M[yy,xx]=P[t[0]]+u[m][:,None]*(P[t[1]]-P[t[0]])+v[m][:,None]*(P[t[2]]-P[t[0]]); ok[yy,xx]=True
  j=distance_transform_edt(~ok,return_distances=False,return_indices=True); return M[j[0],j[1]],ok
def hair(a,P,uv,tp,I,file_path):
  im=np.asarray(Image.open(file_path).convert('RGBA')); c=im[1024:,:512,:3]/255.; t3=I.reshape(-1,3); t3=t3[(tp[t3]==1).all(1)]; u=np.c_[uv[:,0]*2,uv[:,1]*3-2]; M,ok=positions(P,u,t3,512); hd=np.array(a['mundo_cab']); cb=a['cab']; o=M-hd; ey,ez=cb[7],cb[8]
  Y=gaussian_filter(c@[.3,.6,.1],1.); y,z,x=o[...,1]-ey,o[...,2]-ez,np.abs(o[...,0])
  bo=ok&(x<.05)&(z>-.045)&(np.abs(y+.03)<.02); ref=np.median(c[bo],0); Yr=ref@[.3,.6,.1]; cr=gaussian_filter(c,(1.5,1.5,0)); k=cr/(cr.sum(-1,keepdims=True)+.02); kr=ref/ref.sum(); dc=np.abs(k-kr).sum(-1)
  color=np.clip((.80-Y/Yr)/.22,0,1); color=np.maximum(color,np.clip((dc-.05)/.05,0,1)); L=c@[.3,.6,.1]; strand=np.sqrt(np.maximum(gaussian_filter(L*L,3.)-gaussian_filter(L,3.)**2,0))/Yr; color=np.maximum(gaussian_filter(color,1.),np.clip((gaussian_filter(strand,3.)-.035)/.03,0,1))
  forehead=np.clip((y-.030)/.014,0,1); sides=np.clip((-z-.030)/.012,0,1)*np.clip((y+.034)/.012,0,1); female=a['s']=='f'; nape=np.clip((-z-.125)/.012,0,1)*np.maximum(np.clip((y+.105)/.012,0,1),(np.arange(512)[:,None]>300)*female)
  ear=(x>.070)&(y<.016)&(y>-.062)&(z<-.055)&(z>-.128)
  hair_area=np.maximum(np.maximum(forehead,sides),nape)
  if a['nome']=='Female_Adult_13': hair_area=np.maximum(hair_area,np.clip((.035-z)/.012,0,1)*np.clip((x-.045)/.008,0,1)*np.clip((y+.040)/.012,0,1))
  if a['nome'] not in BALD: color=np.maximum(color,np.maximum(np.clip((-z-.085)/.02,0,1)*np.clip((y+.005)/.02,0,1),np.clip((-z-.065)/.02,0,1)*np.clip((y-.022)/.014,0,1)))
  color=np.where(ok,color,0); color=np.maximum(color,grey_closing(gaussian_filter(color,1.),41 if a['nome']=='Male_Adult_16' else 15 if female else 9))
  og=gaussian_filter(ear.astype(float),1.5).clip(0,1); m=hair_area*(color*(1-og)+og*np.clip((.42-gaussian_filter(Y,1.5)/Yr)/.12,0,1));
  m=np.clip((gaussian_filter(m,1.6)-.30)/.45,0,1)
  if a['nome'] in BY_HAND:
    d=Image.new('L',(512,512)); [ImageDraw.Draw(d).polygon(l,fill=255) for l in BY_HAND[a['nome']]]; m=np.asarray(d)/255.*(1-.38*(not female)*np.clip((np.arange(512)[:,None]-105)/40,0,1))
  elif not female: m=m*(1-.5*np.clip((.062-y)/.045,0,1)*np.clip((x-.052)/.012,0,1))
  m=gaussian_filter(m,6.)
  m=np.clip((m-.09)/.91,0,1)
  if a['nome'] in PONYTAIL: m[240:,:205]=0
  lb,k=label(m>0); ar=np.bincount(lb.ravel()); m=m*((ar[lb]>900)|(lb==0))
  M2=m
  if female and a['nome']!='Female_Adult_13':
    rows,cols=np.mgrid[:512,:512]; e=np.clip((.50-gaussian_filter(Y,1.)/Yr)/.12,0,1)*(cr[...,0]<1.9*cr[...,1]+.05) if a['nome'] in DARK else np.zeros((512,512)); e[(rows>95)&(rows<245)&(cols>185)&(cols<327)]=0; e[(rows>300)&(cols<{'Female_Adult_08':60,'Female_Adult_02':100}.get(a['nome'],210))]=0
    if a['nome'] in PONYTAIL: d=Image.new('L',(512,512)); ImageDraw.Draw(d).polygon(PONYTAIL[a['nome']],fill=255); e=np.maximum(e,np.asarray(d)/255.*np.clip((Y/Yr-.16)/.08,0,1))
    M2=np.maximum(m,gaussian_filter(e,1.2))
  t=np.concatenate([u[t3],u[t3].mean(1)[:,None]],1); f=lambda A:A[(t[...,1]*512).astype(int).clip(0,511),(t[...,0]*512).astype(int).clip(0,511)].max(1); G3=gaussian_filter(m,2.); which=np.flatnonzero((tp[I.reshape(-1,3)]==1).all(1)); C=P[t3].mean(1)-hd; cy,cz,cx=C[:,1]-ey,C[:,2]-(cb[2]+cb[5])/2,np.abs(C[:,0])
  beard=(cy<-.018)&(cy>-.135)&(cz>-.012)&(cx<.08)&(t[:,3,1]<.55)
  mm=c[(m<.05)&bo]; mm=np.where(mm<=.04045,mm/12.92,((mm+.055)/1.055)**2.4)
  q=(m>.8)&ok; hh=c[q]; w=dc[q]*2+np.clip(1-Y[q]/Yr,0,1); hh=hh[w>=np.median(w)]
  hh=np.where(hh<=.04045,hh/12.92,((hh+.055)/1.055)**2.4); a['cabelo']=hh.mean(0).round(4).tolist(); r=gaussian_filter(np.clip((gaussian_filter(m,3.)-.45)/.5,0,1),4.); q=np.c_[uv[:,0]*2,uv[:,1]*3-2]; a['mf']=np.where(tp==1,np.round(r[(q[:,1]*512).astype(int).clip(0,511),(q[:,0]*512).astype(int).clip(0,511)]*255),0).astype(int); return im,M2,which[f(G3)>.12],which[beard],np.median(mm,0).round(4).tolist()
def main(root):
  b=gzip.decompress((G/'gente.bin').read_bytes()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); B=bytearray(b[4+n:])
  if 'x0' in h: B=B[:h['x0']]
  h['x0']=len(B); h['xp']=STEP; F=[]
  for k,a in enumerate(h['av']):
    n=a['n']; P=un(B,a['p'],n,3)/16000; uv=un(B,a['uv'],n,2)/32767; tp=un(B,a['tp'],n,1)[:,0]; I=un(B,a['ix'][0],a['t'][0],1)[:,0]
    ol=P[tp==5]; hd=np.array([0,(ol[:,1].min()+ol[:,1].max())/2-a['cab'][7],(ol[:,2].min()+ol[:,2].max())/2-a['cab'][8]]); a['mundo_cab']=hd.tolist()
    D=expressions(root,a,P,tp); q=np.flatnonzero(np.abs(D).sum(1)); a['xi']=[len(q),planes(B,q[:,None]),planes(B,D[q])]
    im,m,tc,tb,a['pele']=hair(a,P,uv,tp,I,G/f'{k:02d}.webp'); a['fio']=[[len(t),planes(B,t[:,None])] for t in(tc,tb)]+[planes(B,a.pop('mf')[:,None])]; print('   faces with hair',len(tc),'with beard',len(tb),'pele',a['pele'],'cabelo',a['cabelo']); al=im[...,3].copy(); al[1024:,:512]=255-np.round(m*17)*15; swap_alpha(G/f'{k:02d}.webp',al); F.append(np.dstack([im[1024:,:512,:3],]*1)*(1-.8*m[...,None])+np.array([0,255,0])*.8*m[...,None]); del a['mundo_cab']
  j=json.dumps(h,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); z=gzip.compress(struct.pack('<I',len(j))+j+bytes(B),9); (G/'gente.bin').write_bytes(z); print('gente.bin',len(z))
  if len(sys.argv)>2: L=[Image.fromarray(f.astype('u1')) for f in F]; o=Image.new('RGB',(512*5,512*3)); [o.paste(f,(i%5*512,i//5*512)) for i,f in enumerate(L)]; o.resize((1600,960)).save(sys.argv[2])
if __name__=='__main__': main(sys.argv[1])
