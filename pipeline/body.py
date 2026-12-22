# empacota a gente (gente.py) e a vaca (SDF) em game/data/body.bin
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
import gente as G
def cow():
  def f(p):
    q=p.copy();q[...,0]=np.abs(q[...,0]); d=ell(p,(0,1.02,-.05),(.29,.33,.72)); d=su(d,ell(p,(0,1.10,-.62),(.25,.27,.28)),.15); d=su(d,ell(p,(0,1.10,.5),(.22,.32,.3)),.15); d=su(d,ell(q,(.17,1.32,-.66),(.07,.06,.09)),.08); d=su(d,cone(p,(0,1.2,.6),(0,1.38,1.0),.19,.125),.12)
    d=su(d,cone(p,(0,1.44,1.06),(0,1.24,1.44),.125,.075),.05); d=su(d,ell(p,(0,1.215,1.46),(.078,.066,.07)),.03); d=su(d,cone(q,(.09,1.48,1.02),(.27,1.44,.98),.035,.03),.02); d=su(d,cone(q,(.06,1.54,1.04),(.13,1.66,1.06),.025,.01),.015)
    for z,k in((.42,1),(-.68,-1)): d=su(d,cone(q,(.15,.85,z),(.155,.48,z+.02*k),.115,.065),.08); d=su(d,cone(q,(.155,.48,z+.02*k),(.155,.10,z-.03),.055,.04),.03); d=su(d,cone(q,(.155,.10,z-.03),(.155,.02,z),.048,.06),.02)
    d=su(d,ell(p,(0,.72,-.42),(.15,.13,.18)),.06); d=su(d,cone(q,(.05,.62,-.38),(.05,.54,-.38),.016,.013),.01); d=su(d,cone(p,(0,1.28,-.88),(0,.75,-1.0),.025,.018),.03); d=su(d,ell(p,(0,.62,-1.0),(.035,.12,.035)),.02); return d
  v,n,t=mesh(f,(-.4,-.03,-1.1),(.4,1.75,1.65),.03); y=v[:,1];ax=np.abs(v[:,0]); r=np.where(nz(v,3.1)+.35*nz(v,7)>.02,1,0); r[(y<.75)&(v[:,2]>-.6)&(v[:,2]<-.2)&(ax<.16)]=2; r[(v[:,2]>1.38)]=2; r[y<.07]=3; r[(y>1.56)]=4; r[(y<.55)&(r<2)]=0; return v,n,t,r
blob=bytearray()
import fast_simplification as FS
from scipy.spatial import cKDTree
def dec(P,T,n): p,t=FS.simplify(P.astype(np.float32),T.astype(np.int32),target_count=n,agg=4); return p,t,cKDTree(P).query(p)[1]
# inteiros guardados como diferença do anterior, em planos de byte: o gzip rende muito mais assim
def pl(a,w=2): a=np.asarray(a).reshape(len(a),-1).astype(np.int64); d=np.diff(a,axis=0,prepend=0*a[:1]).T.ravel(); z=(d<<1)^(d>>63); assert z.max(initial=0)<256**w,z.max(); return put(b''.join(((z>>(8*k))&255).astype(np.uint8).tobytes() for k in range(w)))
def put(a,ty=None):
  while len(blob)%4: blob.append(0)
  o=len(blob); blob.extend(a if ty is None else np.ascontiguousarray(a).astype(ty).tobytes()); return o
def morton(P): q=((P-P.min(0))/(np.ptp(P,0).max()+1e-9)*1023).astype(np.int64); k=np.zeros(len(P),np.int64); [k.__ior__(((q[:,a]>>b)&1)<<(3*b+a)) for b in range(10) for a in range(3)]; return np.argsort(k,kind='stable')
def idx(T): T=np.asarray(T); T=np.stack([np.roll(t,-int(np.argmin(t))) for t in T]) if len(T) else np.zeros((0,3),int); T=T[np.argsort(T[:,0],kind='stable')]; return [pl(T) if len(T) else 0,int(len(T))]
def pesos(W): I=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,I,1); w=np.where(w<.015,0,w); w=w/w.sum(1,keepdims=True); I=np.where(w>0,I,0); q=np.round(w*255).astype(int); q[:,0]+=255-q.sum(1); return I,q
def peca(P,W,N,r,ao,uv,e,grupos,ex={}): # grupos: nome -> [T perto, T médio, T longe]
  us=np.unique(np.concatenate([t.ravel() for g in grupos.values() for t in g if len(t)])); o=us[morton(P[us,0])]; mp=np.full(len(P),-1); mp[o]=np.arange(len(o)); P,W,N,r,ao,uv,e=[x[o] for x in(P,W,N,r,ao,uv,e)]
  I,w=pesos(W); q0=np.round(P[:,0]*1e4).astype(int); d=dict(n=len(P),p=pl(q0),d=[pl(np.round((P[:,k]-P[:,0])*1e4/2).astype(int)) for k in range(1,P.shape[1])],nr=pl(np.round(N*127).astype(int)),i=pl(I),w=pl(w),r=pl(r%20),ao=pl(np.round(ao*200).astype(int)),uv=pl(np.round(uv*4000).astype(int)),e=pl(np.round(np.minimum(e,.06)*4000).astype(int)),g={k:[idx(mp[t]) for t in g] for k,g in grupos.items()}); return d,o,mp
sk=G.SKN; pec={}
def lods(P,T,l,c=1): T=T if c==1 else G.simp(P,T,int(len(T)*c)); return [T,G.simp(P,T,int(len(T)*l[0])),G.simp(P,T,int(len(T)*l[1])) if l[1] else T[:0]]
# cílios: entram na malha da pele; v vai da raiz à ponta
u=np.unique(G.TL); inv=np.full(len(G.XX),-1); inv[u]=np.arange(len(u)); LX=G.XX[u]; R=G.REF[u]; c=np.array([G.J['ol']*[np.sign(x) or 1,1,1] for x in R[:,0]]); vv=np.linalg.norm(R-c,axis=1)-G.J['er']; ns=len(sk['P'])
P=np.concatenate([sk['P'],LX]); W=np.concatenate([sk['W'],G.W0[u]]); N0=np.concatenate([G.nrm(sk['P'][:,0],sk['T']),G.unit(R-c)]); r=np.r_[sk['r'],np.full(len(u),G.CILIO)]; ao=np.r_[sk['ao'],np.ones(len(u))]; uv=np.vstack([sk['uv'],np.c_[np.arctan2(R[:,0]-c[:,0],R[:,2]-c[:,2])*.03,vv]]); e=np.r_[sk['e'],np.full(len(u),.2)]
gr={k:lods(P[:,0],sk['T'][m],(.55,.17) if k=='cab' else (.4,.10),.5 if k in('mao','pe') else 1) for k,m in sk['G'].items()}; ct=G.TL[(G.REF[G.TL][:,:,1].mean(1)>G.J['ol'][1]-.001)]; ct=inv[ct]+ns; # só os de cima
gr['cab'][0]=np.vstack([gr['cab'][0],ct]); gr['cab'][1]=np.vstack([gr['cab'][1],ct])
# casca do couro cabeludo: mesmas posições da pele, com a distância até a linha do cabelo
i2=np.full(len(G.XX),-1); i2[sk['u']]=np.arange(ns); TH=i2[G.TH]; li=G.linha(P[:,0]); TH=TH[(li[TH].max(1)>-.004)]; gr['casca']=[TH,G.simp(P[:,0],TH,900),G.simp(P[:,0],TH,260)]
pec['pele'],o,mp=peca(P,W,N0,r,ao,uv,e,gr); d=pec['pele']; I8=lambda a:np.round(a/2e-4).astype(int)
d['bk']=pl(I8(np.concatenate([sk['bk'],G.PIS[u]])[o])); d['mf']=[pl(I8(np.concatenate([a,G.MORF[k][u]])[o])) for k,a in enumerate(sk['mf'])]; d['li']=pl(np.round(np.clip(li[o],-.06,.06)*2000).astype(int))
for n in dict.fromkeys(p['n'] for p in G.PE):
  L=[p for p in G.PE if p['n']==n]; k=np.cumsum([0]+[len(p['P']) for p in L]); j=lambda f:np.concatenate([f(p) for p in L]); g=[lods(p['P'][:,0],p['T'],p['lod']) for p in L]
  pec[n],_,_=peca(j(lambda p:p['P']),j(lambda p:p['W']),j(lambda p:p['N']),j(lambda p:p['r']),j(lambda p:p['ao']),j(lambda p:p['uv']),j(lambda p:p['e']),{'t':[np.concatenate([a[q]+o for a,o in zip(g,k)]) for q in range(3)]})
# calçado: já nas posições de cada corpo, pé esquerdo e direito
for n in dict.fromkeys(c[0] for c in G.CALC):
  L=[(sg,)+c[1:] for c in G.CALC if c[0]==n for sg in(1,-1)]; Ps=[];Ns=[];Ts=[[],[],[]];Rs=[];Ws=[];UV=[];AO=[]; o=0
  for sg,P,T,N,r in L:
    q=[G.calca_nos(P,N,s,sg) for s in range(G.S)]; Ps.append(np.stack([a[0] for a in q],1)); Ns.append(q[0][1]); T=T if sg>0 else T[:,::-1]
    for z,t in enumerate(lods(P,T,(.32,.07 if len(T)>300 else 0))): Ts[z].append(t+o)
    w=np.zeros((len(P),G.NB)); k=G.step(.055,.10,P[:,2])*.9*(P[:,1]<.09); s=G.step(.13,.21,P[:,1])*.85; w[:,G.B.index('toeL' if sg>0 else 'toeR')]=k; w[:,G.B.index('footL' if sg>0 else 'footR')]=(1-k)*(1-s); w[:,G.B.index('shinL' if sg>0 else 'shinR')]=(1-k)*s; Ws.append(w); Rs.append(r); UV.append(P[:,[2,1]]); AO.append(np.clip(.55+P[:,1]*9,.55,1)); o+=len(P)
  j=np.concatenate; pec[n],_,_=peca(j(Ps),j(Ws),j(Ns),j(Rs),j(AO),j(UV),np.full(o,.05),{'t':[j(t) for t in Ts]})
cab={}
for n,h in G.CAB.items():
  P=h['P'];N=h['N'];v=mp[i2[h['v']]]; assert v.min()>=0; k=P.shape[1]; cab[n]=dict(n=len(P),k=k,p=pl(np.round(P.reshape(-1,3)*5e3).astype(int)),nr=pl(np.round(N.reshape(-1,3)*127).astype(int)),w=pl(np.round(h['w']*2e4).astype(int)),v=pl(v))
corpos={}
for k,n in enumerate(G.NS):
  J=G.JJ[k]; X=G.XX[:,k]; h=X[G.hm]; f=h[:,1]>J['ol'][1]+.02; h=h[f]; corpos[n]=dict(J=[J[b].round(5).tolist() for b in G.B],kl=[J['klL'].round(4).tolist(),J['klR'].round(4).tolist()],ol=J['ol'].round(5).tolist(),er=round(float(J['er']),5),cr=[round(float(x),4) for x in(h[:,0].max(),h[:,1].max(),h[:,2].min(),h[:,2].max())])
v,n,t,r=cow(); v,t,k=dec(v,t,5000); n,r=n[k],r[k]; vaca=dict(n=len(v),t=int(t.size),p=put(v,'<f4'),nr=put(np.c_[n*127,np.full(len(v),127)],'i1'),r=put(r,'u1'),ix=put(t,'<u2')); import gzip
for n,p in pec.items(): print(n,p['n'],{a:[x[1] for x in b] for a,b in p['g'].items()})
h=json.dumps(dict(bones=G.B,bocaY=float(G.BOCA),pe=[float(G.z0),float(G.z1)],corpos=corpos,pecas=pec,cabelo=cab,cow=vaca),separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+bytes(blob),9); open('../../game/data/body.bin','wb').write(z); print('bruto',len(blob),'gzip',len(z))
