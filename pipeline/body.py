# corpos humanos e vaca por SDF; gente vem de gente.py
import numpy as np,struct,json,sys
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float)
def cone(p,a,b,ra,rb):
  a=V(*a);b=V(*b);ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def ell(p,c,r): q=(p-V(*c))/V(*r); k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/V(*r),axis=-1)+1e-9; return k*(k-1)/g
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)
def box(p,c,r,e=.01): q=np.abs(p-V(*c))-V(*r)+e; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-e
def nz(p,f): return (np.sin(p[...,0]*f+1.3*np.sin(p[...,1]*f*.7))+np.sin(p[...,1]*f*1.1+p[...,2]*f*.9)+np.sin(p[...,2]*f*1.3+p[...,0]*f*.6))/3
def mesh(f,lo,hi,h):
  g=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; P=np.stack(np.meshgrid(*g,indexing='ij'),-1).astype(np.float32); D=f(P.astype(float))
  v,t,n,_=marching_cubes(D,0,spacing=(h,)*3); v=v+V(*lo); e=.002
  n=np.stack([f(v+V(e,0,0))-f(v-V(e,0,0)),f(v+V(0,e,0))-f(v-V(0,e,0)),f(v+V(0,0,e))-f(v-V(0,0,e))],-1); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
  A=v[t]; c=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]); fl=(c*n[t].mean(1)).sum(1)<0; t=np.where(fl[:,None],t[:,::-1],t); return v,n,t
from gente import human,B
def cow():
  def f(p):
    q=p.copy();q[...,0]=np.abs(q[...,0]); d=ell(p,(0,1.02,-.05),(.29,.33,.72)); d=su(d,ell(p,(0,1.10,-.62),(.25,.27,.28)),.15); d=su(d,ell(p,(0,1.10,.5),(.22,.32,.3)),.15); d=su(d,ell(q,(.17,1.32,-.66),(.07,.06,.09)),.08); d=su(d,cone(p,(0,1.2,.6),(0,1.38,1.0),.19,.125),.12)
    d=su(d,cone(p,(0,1.44,1.06),(0,1.24,1.44),.125,.075),.05); d=su(d,ell(p,(0,1.215,1.46),(.078,.066,.07)),.03); d=su(d,cone(q,(.09,1.48,1.02),(.27,1.44,.98),.035,.03),.02); d=su(d,cone(q,(.06,1.54,1.04),(.13,1.66,1.06),.025,.01),.015)
    for z,k in((.42,1),(-.68,-1)): d=su(d,cone(q,(.15,.85,z),(.155,.48,z+.02*k),.115,.065),.08); d=su(d,cone(q,(.155,.48,z+.02*k),(.155,.10,z-.03),.055,.04),.03); d=su(d,cone(q,(.155,.10,z-.03),(.155,.02,z),.048,.06),.02)
    d=su(d,ell(p,(0,.72,-.42),(.15,.13,.18)),.06); d=su(d,cone(q,(.05,.62,-.38),(.05,.54,-.38),.016,.013),.01); d=su(d,cone(p,(0,1.28,-.88),(0,.75,-1.0),.025,.018),.03); d=su(d,ell(p,(0,.62,-1.0),(.035,.12,.035)),.02); return d
  v,n,t=mesh(f,(-.4,-.03,-1.1),(.4,1.75,1.65),.03); y=v[:,1];ax=np.abs(v[:,0]); r=np.where(nz(v,3.1)+.35*nz(v,7)>.02,1,0); r[(y<.75)&(v[:,2]>-.6)&(v[:,2]<-.2)&(ax<.16)]=2; r[(v[:,2]>1.38)]=2; r[y<.07]=3; r[(y>1.56)]=4; r[(y<.55)&(r<2)]=0; return v,n,t,r
out={};blob=bytearray()
def put(a,ty):
  while len(blob)%4: blob.append(0)
  o=len(blob); blob.extend(np.ascontiguousarray(a).astype(ty).tobytes()); return o
import fast_simplification as FS
from scipy.spatial import cKDTree
def dec(P,T,n): p,t=FS.simplify(P.astype(np.float32),T.astype(np.int32),target_count=n,agg=4); return p,t,cKDTree(P).query(p)[1]
for nm,a in(('m',(0,0)),('f',(1,0)),('g',(0,1))):
  parts,J=human(*a); tot=sum(len(p[2]) for p in parts)
  for lod in(0,1): # longe: cada peça simplificada em separado, para não furar as bordas
    O=[[] for _ in range(7)]; o=0
    for P,N,T,R,Wt,ao in parts:
      k=np.arange(len(P))
      teto={0:17000,4:4200}.get(R[0],20000) if not lod else max(60,int(len(T)/tot*4600))
      if len(T)>teto: P,T,k=dec(P,T,teto)
      I=np.argsort(-Wt[k],1)[:,:4]; w=np.take_along_axis(Wt[k],I,1); w=w/w.sum(1,keepdims=True)
      for q,x in zip(O,(P,N[k],T+o,R[k],I,w,ao[k])): q.append(x)
      o+=len(P)
    P,N,T,R,I,w,ao=[np.concatenate(x) for x in O]; n=nm+'1'*lod; print(n,len(P),len(T)); assert len(P)<65536
    out[n]=dict(n=len(P),t=int(T.size),p=put(P,'<f4'),nr=put(np.c_[N*127,ao*127],'i1'),r=put(R,'u1'),si=put(I,'u1'),sw=put(np.round(w*255),'u1'),ix=put(T,'<u2'),J=J)
v,n,t,r=cow(); v,t,k=dec(v,t,5000); n,r=n[k],r[k]; print('cow',len(v)); out['cow']=dict(n=len(v),t=int(t.size),p=put(v,'<f4'),nr=put(np.c_[n*127,np.full(len(v),127)],'i1'),r=put(r,'u1'),ix=put(t,'<u2')); import gzip
out['bones']=B; h=json.dumps(out).encode(); h+=b' '*(-len(h)%4); open('../../game/data/body.bin','wb').write(gzip.compress(struct.pack('<I',len(h))+h+bytes(blob),9))
