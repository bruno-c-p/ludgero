# Gente a partir da malha base do MakeHuman (CC0). Todas as pessoas usam a mesma topologia e só mudam as posições:
# P tem formato (vértice, corpo, xyz). A roupa parte da malha auxiliar "tights", é cortada, aumentada e solta num
# simulador de pano simples para as dobras saírem do caimento, e não de ruído. O cabelo são mechas (linhas) que o jogo vira em fitas.
import numpy as np,json,gzip,hashlib,tempfile
from pathlib import Path
from scipy.sparse import csr_matrix,coo_matrix
from scipy.spatial import cKDTree,ConvexHull
from skimage.measure import marching_cubes
import fast_simplification as FS
M=Path(__file__).resolve().parent/'raw/makehuman'
rd=lambda n:gzip.open(M/(n+'.gz'),'rt').read()
# 0-16 são os ossos antigos (o jogo usa os nomes); os outros dão rolagem do pé, dedos e clavícula
B=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR','toeL','toeR','dedL','dedR','dd2L','dd2R','polL','polR','clavL','clavR']
NB=len(B); RNG=np.random.default_rng(1905)
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
step=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def nz(p,f): return (np.sin(p[...,0]*f+1.3*np.sin(p[...,1]*f*.7))+np.sin(p[...,1]*f*1.1+p[...,2]*f*.9)+np.sin(p[...,2]*f*1.3+p[...,0]*f*.6))/3
def rot(a,b): a,b=unit(a),unit(b); v=np.cross(a,b); K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+a@b)
def axr(a,t): a=unit(np.asarray(a,float)); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K

# ---------- malha base ----------
V0=[];Q=[];g=''
for l in rd('base.obj').splitlines():
  if l.startswith('v '): V0.append([float(x) for x in l.split()[1:4]])
  elif l.startswith('g '): g=l[2:].strip()
  elif l.startswith('f ') and not g.startswith('joint'): Q.append((g,[int(x.split('/')[0])-1 for x in l.split()[1:]]))
V0=np.array(V0); tri=lambda G:np.array([t for g,q in Q if g in G for t in([q[:3],[q[0],q[2],q[3]]] if len(q)==4 else [q])])
TB,TT,TS=tri(('body',)),tri(('helper-tights',)),tri(('helper-skirt',)); EY=[np.unique(tri((g,))) for g in('helper-l-eye','helper-r-eye')]; TL=tri(tuple(f'helper-{s}-eyelashes-{i}' for s in'lr' for i in(1,2)))
SK=json.loads(rd('default.mhskel')); BO=SK['bones']; ORD=[]
def _o(b):
  if b and b not in ORD: _o(BO[b]['parent']); ORD.append(b)
for b in BO:_o(b)
def grupo(b):
  s={'L':'L','R':'R'}.get(b[-1],'')
  while b:
    n=b.split('.')[0]
    if n.startswith('toe'): return 'toe'+s
    if n.startswith('finger1'): return 'pol'+s
    if n.startswith('finger'): return ('ded' if n.endswith('-1') else 'dd2')+s
    if n in('clavicle','shoulder01'): return 'clav'+s
    for a,r in(('upperarm','arm'),('lowerarm','fore'),('wrist','hand'),('upperleg','leg'),('lowerleg','shin'),('foot','foot')):
      if n.startswith(a): return r+s
    if n=='head': return 'head'
    if n.startswith('neck'): return 'neck'
    if n in('spine01','spine02'): return 'chest'
    if n in('spine03','spine04'): return 'spine'
    if n in('spine05','root','pelvis'): return 'hips'
    b=BO[b]['parent']
WM=np.zeros((len(V0),len(ORD)))
for b,l in json.loads(rd('default_weights.mhw'))['weights'].items(): l=np.array(l); np.add.at(WM[:,ORD.index(b)],l[:,0].astype(int),l[:,1])
WM/=np.maximum(WM.sum(1,keepdims=True),1e-9); MP=np.zeros((len(ORD),NB)); MP[range(len(ORD)),[B.index(grupo(b)) for b in ORD]]=1; W0=WM@MP
_t={}
def tgt(n):
  if n not in _t:
    d=np.zeros_like(V0)
    for l in rd(n+'.target').splitlines():
      if l.strip() and l[0]!='#': a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    _t[n]=d
  return _t[n]
LR=lambda n,v:{f'l-{n}':v,f'r-{n}':v}
def macro(s,i,mus=0,gor=0,mag=0,afr=0):
  u=f'universal-{s}-{i}-'; r={f'caucasian-{s}-{i}':1-afr,u+'averagemuscle-averageweight':1-mus-gor-mag,u+'maxmuscle-averageweight':mus,u+'averagemuscle-maxweight':gor,u+'averagemuscle-minweight':mag}
  if afr: r[f'african-{s}-young']=afr
  if i=='young': r[f'{s}-young-averagemuscle-averageweight-idealproportions']=.08 if s=='male' else .45
  return r
MF,FF='male','female'
CORPOS={ # altura, alvos
 'm':(1.76,{**macro(MF,'young',.25),'chin-width-incr':.25,'mouth-corner-puller':.12}),
 'g':(1.74,{**macro(MF,'young',0,.72),'head-fat-incr':.5,'neck-double-incr':.35,'stomach-pregnant-incr':.22,'nose-volume-incr':.4,**LR('cheek-volume-incr',.3)}),
 'mo':(1.69,{**macro(MF,'old',0,.28),'head-age-incr':.35,'nose-scale-vert-incr':.4,**LR('ear-scale-incr',.5),**LR('eye-bag-incr',.5),'mouth-corner-puller':.15}),
 'p':(1.79,{**macro(MF,'young',.42),'chin-prominent-incr':.3,'chin-jaw-drop-incr':.2,'nose-hump-incr':.25,'head-rectangular':.2,'eyebrows-trans-down':.35}),
 'n':(1.77,{**macro(MF,'young',.35,0,0,.72),'mouth-corner-puller':.1}),
 'f':(1.64,{**macro(FF,'young'),'mouth-corner-puller':.22,'head-oval':.3}),
 'fg':(1.62,{**macro(FF,'young',0,.62),'head-round':.4,**LR('cheek-volume-incr',.4),'mouth-corner-puller':.2}),
 'fo':(1.57,{**macro(FF,'old',0,.32),'head-age-incr':.25,**LR('eye-bag-incr',.35),'mouth-corner-puller':.25}),
 'nf':(1.65,{**macro(FF,'young',.05,.1,0,.72),'mouth-corner-puller':.2}),
 'k':(1.38,{**{k:v*.5 for s in(MF,FF) for k,v in macro(s,'child').items()},'mouth-corner-puller':.2})}
NS=list(CORPOS); S=len(NS)
# variações de rosto somadas em tempo de jogo
ROSTO=[{'nose-hump-incr':.8,'nose-scale-vert-incr':.6},{'nose-scale-horiz-incr':.9,'nose-volume-incr':.6},{'nose-point-up':.7,'nose-scale-horiz-decr':.8},{'chin-width-incr':.9,'head-square':.7},{'chin-triangle':.8,**LR('cheek-inner-decr',.7),'chin-height-incr':.5},{'forehead-nubian-incr':.5,'mouth-lowerlip-volume-incr':.8,'mouth-upperlip-volume-incr':.6}]
PISCA={'eye-left-closure':1.,'eye-right-closure':1.}
D=unit(np.array([.62,-.785,0]))
def repouso(V): # põe o corpo na pose de descanso do jogo com a hierarquia completa do MakeHuman
  jt=lambda b,e='head':V[SK['joints'][BO[b][e]]].mean(0); O={}
  for s,q in((1,'.L'),(-1,'.R')):
    d=D*[s,1,1]; l=unit(np.array([s*.035,-1,0.])); up=rot(jt('lowerarm01'+q)-jt('upperarm01'+q),d); lo=rot(jt('wrist'+q)-jt('lowerarm01'+q),d); O['upperarm01'+q]=up; O['lowerarm01'+q]=lo; tw=s*.38; O['lowerarm02'+q]=axr(d,tw*.5)@lo; h=O['wrist'+q]=axr(d,tw)@lo
    O['upperleg01'+q]=rot(jt('lowerleg01'+q)-jt('upperleg01'+q),l); O['lowerleg01'+q]=rot(jt('foot'+q)-jt('lowerleg01'+q),l); f=jt('foot'+q,'tail')-jt('foot'+q); O['foot'+q]=axr([0,1,0],s*.12-np.arctan2(f[0],f[2]))
    kl=jt('finger5-1'+q)-jt('finger2-1'+q)
    fm=unit(jt('finger3-3'+q,'tail')-jt('finger3-1'+q))
    for i in range(1,6): # dedos relaxados: o mindinho fecha mais que o indicador
      f=jt(f'finger{i}-3{q}','tail')-jt(f'finger{i}-1{q}'); pa=s*np.cross(kl,f); a=np.cross(f,pa); c=0; hf=h@rot(f,unit(f)*.35+fm*.65) if i>1 else h@rot(f,unit(f)*.75+fm*.25)
      for k in(1,2,3): c+=(.10,.12,.12)[k-1] if i==1 else (.16+.05*i,.30+.03*i,.18)[k-1]; O[f'finger{i}-{k}{q}']=hf@axr(a,c)
  G={}
  for b in ORD:
    p=BO[b]['parent']; R=O.get(b,G[p][0] if p else np.eye(3)); j=jt(b); G[b]=(R,(G[p][0]@j+G[p][1] if p else j)-R@j)
  X=np.einsum('vb,bij,vj->vi',WM,np.array([G[b][0] for b in ORD]),V)+WM@np.array([G[b][1] for b in ORD]); hd=lambda b,e='head':G[b][0]@jt(b,e)+G[b][1]
  J=dict(hips=hd('spine05'),spine=hd('spine04'),chest=hd('spine02'),neck=hd('neck01'),head=hd('head'))
  for q in 'LR':
    for a,b in(('arm','upperarm01'),('fore','lowerarm01'),('hand','wrist'),('leg','upperleg01'),('shin','lowerleg01'),('foot','foot'),('toe','toe2-1'),('ded','finger3-1'),('dd2','finger3-2'),('pol','finger1-1'),('clav','clavicle')): J[a+q]=hd(b+'.'+q)
    J['kl'+q]=hd('finger5-1.'+q)-hd('finger2-1.'+q)
  return X,J
def corpo(alt,al,ex=None):
  V=V0.copy()
  for a in(al,ex or {}):
    for k,v in a.items(): V+=v*tgt(k)
  X,J=repouso(V/10); b=np.unique(TB); y0,y1=X[b,1].min(),X[b,1].max(); k=(alt-.022)/(y1-y0); z=(J['legL'][2]+J['legR'][2])/2; o=np.array([0,-y0+.022/k,-z]); X=(X+o)*k; J={a:v if a[:2]=='kl' else (v+o)*k for a,v in J.items()}
  ec=[(X[e].min(0)+X[e].max(0))/2 for e in EY]; J['head']=np.array([0,ec[0][1]-.095,J['head'][2]]); J['ol']=ec[0]; J['er']=(X[EY[0]][:,1].max()-X[EY[0]][:,1].min())/2; return X,J
CX=[corpo(*CORPOS[n]) for n in NS]; XX=np.stack([c[0] for c in CX],1); JJ=[c[1] for c in CX]; J=JJ[0]; REF=XX[:,0]
MORF=[corpo(*CORPOS['m'],r)[0]-REF for r in ROSTO]; PIS=corpo(*CORPOS['m'],PISCA)[0]-REF

# ---------- operações de malha, sempre em todos os corpos juntos ----------
def nrm(P,T): # P (n,3) ou (n,S,3)
  c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); n=np.zeros_like(P); [np.add.at(n,T[:,i],c) for i in range(3)]; return unit(n)
def arestas(T): return np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
class Me:
  def __init__(s,P,T,W,R=None): s.P,s.T,s.W,s.R=P,T,W,P[:,0].copy() if R is None else R; s.pack() # R: posição de referência, usada nos cortes
  def pack(s): u,i=np.unique(s.T,return_inverse=True); s.P,s.W,s.R,s.T=s.P[u],s.W[u],s.R[u],i.reshape(-1,3); s.u=u; return s
  def _cat(s,a,b,t):
    m=lambda A:A[a]*(1-t).reshape((-1,)+(1,)*(A.ndim-1))+A[b]*t.reshape((-1,)+(1,)*(A.ndim-1)); s.P,s.W,s.R=[np.concatenate([A,m(A)]) for A in(s.P,s.W,s.R)]
  def sub(s):
    U=arestas(s.T); n=len(s.P); s._cat(U[:,0],U[:,1],np.full(len(U),.5)); Dk={(x,y):n+i for i,(x,y) in enumerate(U.tolist())}; k=lambda a,b:Dk[(a,b) if a<b else (b,a)]; O=[]
    for a,b,c in s.T.tolist(): x,y,z=k(a,b),k(b,c),k(c,a); O+=[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]
    s.T=np.array(O); return s
  def clip(s,f): # mantém f>0; vértice quase na linha é puxado para ela, assim a borda sai lisa
    E=arestas(s.T); a,b=E.T; x=(f[a]>0)!=(f[b]>0); a,b=a[x],b[x]; t=f[a]/(f[a]-f[b]); f=f.copy(); perto=np.r_[np.where(t<.3)[0],np.where(t>.7)[0]]; perto=perto[np.argsort(np.minimum(t,1-t)[perto])]; v=set()
    for i in perto.tolist():
      p,q,k=(a[i],b[i],t[i]) if t[i]<.5 else (b[i],a[i],1-t[i])
      if p in v or q in v: continue
      v.add(p)
      for A in(s.P,s.W,s.R): A[p]=A[p]*(1-k)+A[q]*k
      f[p]=0
    T=s.T; E=arestas(T); a,b=E.T; m=f[a]*f[b]<0; E=E[m]; n=len(s.P); Dk={(x,y):n+i for i,(x,y) in enumerate(E.tolist())}
    if len(E): s._cat(E[:,0],E[:,1],f[E[:,0]]/(f[E[:,0]]-f[E[:,1]]))
    O=[]
    for q in T.tolist():
      if max(f[q])<=0: continue
      o=[]
      for i in range(3):
        x,y=q[i],q[(i+1)%3]
        if f[x]>=0:o.append(x)
        if f[x]*f[y]<0:o.append(Dk[(x,y) if x<y else (y,x)])
      O+=[[o[0],o[i],o[i+1]] for i in range(1,len(o)-1)]
    s.T=np.array(O); return s.pack()
  def borda(s): E=np.vstack([s.T[:,[0,1]],s.T[:,[1,2]],s.T[:,[2,0]]]); k=set(map(tuple,E.tolist())); return np.array([e for e in E.tolist() if (e[1],e[0]) not in k],int).reshape(-1,2)
  def lacos(s): # laços de borda ordenados
    nx=dict(s.borda().tolist()); L=[]
    while nx:
      a=next(iter(nx)); l=[a]; b=nx.pop(a)
      while b!=a and b in nx: l.append(b); b=nx.pop(b)
      L.append(np.array(l))
    return L
  def lap(s): # matriz de média dos vizinhos; a borda só conversa com a borda
    E=arestas(s.T); bd=s.borda(); bv=np.zeros(len(s.P),bool); bv[bd.ravel()]=1; E=np.vstack([E,E[:,::-1]]); E=E[~bv[E[:,0]]]; E=np.vstack([E,bd,bd[:,::-1]]) if len(bd) else E; A=csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(s.P),)*2); d=np.asarray(A.sum(1)).ravel(); return csr_matrix((1/np.maximum(d,1),(range(len(d)),)*2))@A
  def smooth(s,n,l=.5,pesos=0,onde=None):
    A=s.lap(); q=l if onde is None else l*onde[:,None]
    for _ in range(n): P=s.P.reshape(len(s.P),-1); s.P=(P+q*(A@P-P)).reshape(s.P.shape)
    for _ in range(pesos): s.W=s.W+.5*(A@s.W-s.W)
    return s
def colisor(extra=None): # corpo e, se houver, calçado: pontos com normal
  b=np.unique(TB); N=np.stack([nrm(XX[:,k],TB) for k in range(S)],1)[b]; P=XX[b]; b2=np.unique(TT); T2=TT; N2=np.stack([nrm(XX[:,k],TT) for k in range(S)],1)[b2]; P=np.concatenate([P,XX[b2]]); N=np.concatenate([N,N2])
  if extra: v=~((np.abs(P[:,0,0])<.065)&(P[:,0,1]<hip+.075)&(P[:,0,1]>hip-.2)); P,N=P[v],N[v]; P=np.concatenate([P,extra[0]]); N=np.concatenate([N,extra[1]])
  return [(cKDTree(P[:,k]),P[:,k],N[:,k]) for k in range(S)]
COL=None
def empurra(X,eps,it=1): # tira o pano de dentro do corpo
  for k,(t,P,N) in enumerate(COL):
    for _ in range(it):
      _,i=t.query(X[:,k],3,workers=2); n0=N[i[:,0]]; d=((X[:,k][:,None]-P[i])*N[i]).sum(2); d=np.where((N[i]*n0[:,None]).sum(2)>.5,d,9).min(1); X[:,k]+=n0*np.clip(eps-d,0,.03)[:,None] # ignora ponto de outra superfície (a outra perna, o braço)
  return X
def pano(m,folga,eps,ext,preso,it=66,g=.16,dobra=.12,aperta=None):
  # XPBD em lote. folga: quanto a peça é maior que o corpo; ext: sobra de tecido por aresta (faz dobra); aperta: elástico
  ch=hashlib.md5(b''.join(np.ascontiguousarray(x).tobytes() for x in(m.P,m.T,folga,eps,ext,preso,np.array([it,g,dobra]),aperta if aperta is not None else preso))).hexdigest(); arq=Path(tempfile.gettempdir())/f'pano-{ch}.npy' # a simulação é a parte lenta: guarda o resultado
  if arq.exists(): m.P=np.load(arq); return m
  P0=m.P.copy(); X=P0+nrm(P0,m.T)*folga[:,None,None]; X=empurra(X,eps); n=len(X); E=arestas(m.T); mk=lambda E:csr_matrix((np.r_[np.ones(len(E)),-np.ones(len(E))],(np.r_[range(len(E)),range(len(E))],E.T.ravel())),(len(E),n))
  op={}
  for a,b,c in m.T.tolist():
    for x,y,z in((a,b,c),(b,c,a),(c,a,b)): op.setdefault((min(x,y),max(x,y)),[]).append(z)
  F=np.array([v for v in op.values() if len(v)==2]); C=[]
  for EE,k,ex in((E,.9,1),(F,dobra,0)):
    A=mk(EE); L=np.linalg.norm((A@X.reshape(n,-1)).reshape(-1,S,3),axis=2)
    if ex: L=L*(1+(ext[EE[:,0]]+ext[EE[:,1]])[:,None]/2); L=L if aperta is None else L*(1-(aperta[EE[:,0]]+aperta[EE[:,1]])[:,None]/2)
    c=np.maximum(np.asarray(abs(A).sum(0)).ravel(),1); C.append((A,A.T.tocsr(),L,k,1/c[:,None,None]))
  X=X+(RNG.normal(size=(n,1,3))*.0012)*(1-preso)[:,None,None]; Xp=X.copy(); Xi=X.copy(); li=(1-preso)[:,None,None]
  for q in range(it):
    v=(X-Xp)*.94; Xp=X.copy(); X=X+v*li; X[:,:,1]-=g*1.4e-4*li[:,0]; X=X+(Xi-X)*.012
    for _ in range(3):
      for A,AT,L,k,c in C: d=(A@X.reshape(n,-1)).reshape(-1,S,3); l=np.linalg.norm(d,axis=2); co=d*((l-L)/np.maximum(l,1e-6)*.5*k)[...,None]; X=X-(AT@co.reshape(len(d),-1)).reshape(n,S,3)*c*1.5*li
    if q%4==0 or q>it-3: X=empurra(X,eps)
  m.P=X; m.smooth(2,.35); m.P=empurra(m.P,eps); bv=np.zeros(n); bv[m.borda().ravel()]=1; m.smooth(16,.5,onde=bv); m.smooth(5,.5,onde=np.minimum(1,bv+m.lap()@bv+m.lap()@(m.lap()@bv))); np.save(arq,m.P); return m
def ao(m): # sombra nas dobras: quão fundo o ponto está em relação à vizinhança
  A=m.lap(); P=m.P[:,0]; Q=P.copy()
  for _ in range(14): Q=Q+.6*(A@Q-Q)
  return np.clip(1-55*np.maximum(((Q-P)*nrm(P,m.T)).sum(1),-.002),.45,1.06)

# ---------- medidas na referência ----------
hip,knee,ank,nk=J['legL'][1],J['shinL'][1],J['footL'][1],J['neck'][1]; ey=J['ol'][1]; ez=J['ol'][2]; ex=J['ol'][0]; LA=np.linalg.norm(J['foreL']-J['armL'])
IA=[B.index(a+s) for a in('arm','fore','hand','ded','dd2','pol') for s in'LR']
arm=lambda m:m.W[:,IA].sum(1)
def at(R): s=np.where(R[:,0]>0,1,-1); o=np.where(s[:,None]>0,J['armL'],J['armR']); return ((R-o)*np.c_[s*D[0],D[1]*np.ones(len(s)),0*s]).sum(1)/LA # 0 ombro, 1 cotovelo, 1.95 punho
def colar(R,o,v=0): z=R[:,2]-J['neck'][2]-.35*(R[:,1]-nk)-.012; r=np.hypot(R[:,0],z*.95); return np.where(R[:,1]>nk-.16,np.maximum((nk+.014-.12*step(-.035,.03,R[:,2]-J['neck'][2])-R[:,1])*.9,r-(.066-.010*step(-.01,-.05,z)-o*1.1+v*.12*step(.0,.07,z)*np.exp(-(R[:,0]/.05)**2))),np.maximum(r-.066,.06)) # distância até a linha da gola, em volta do pescoço
PE=[]; # peças prontas: dict(nome, P, T, W, uv, r, ao, e, N)
def fecha(nome,m,r,uvf=None,rot=None,a=None,cost=(),alvo=None,lod=(.38,.066),N=None):
  # rótulo por face (torso, manga...) duplica o vértice da costura; uv em metros de tecido; e = distância da borda
  R=m.R; T=m.T; a=ao(m) if a is None else a; N=nrm(m.P[:,0],T) if N is None else N; k0=np.arange(len(R))
  if alvo and len(T)>alvo:
    p,t=FS.simplify(m.P[:,0].astype(np.float32),T.astype(np.int32),target_count=alvo,agg=5); k0=cKDTree(m.P[:,0]).query(p)[1]; T=k0[t]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
  bd=np.unique(m.borda()); lab=rot(R[T].mean(1),m.W[T].mean(1)) if rot else np.zeros(len(T),int); rr=np.broadcast_to(r,len(R))
  K,inv=np.unique(np.c_[T.ravel(),np.repeat(lab,3)],axis=0,return_inverse=True); T=inv.reshape(-1,3); v,lb=K.T; uv=uvf(R[v],lb,m.P[v,0]) if uvf else R[v][:,:2].copy()
  if rot: per=PERI(lb); u=uv[:,0]; tu=u[T]; lg=(tu.max(1)-tu.min(1))>per[T[:,0]]*.5 # emenda do cilindro
  if rot and lg.any():
    ex_=[];n=len(v);mp={}
    for t in np.where(lg)[0]:
      for c in range(3):
        x=T[t,c]
        if u[x]<0:
          if x not in mp: mp[x]=n+len(ex_); ex_.append(x)
          T[t,c]=mp[x]
    e_=np.array(ex_,int)
    if len(e_): v=np.r_[v,v[e_]]; uv=np.vstack([uv,uv[e_]+np.c_[per[e_],0*per[e_]]]); lb=np.r_[lb,lb[e_]]
  cs=[R[bd]] if len(bd) else []
  e=cKDTree(np.concatenate(cs)).query(R[v])[0] if cs else np.full(len(v),.2)
  PE.append(dict(n=nome,P=m.P[v],T=T,W=m.W[v],uv=uv,r=rr[v],ao=a[v],e=e,N=N[v],lod=lod)); return PE[-1]
def simp(P,T,n):
  if len(T)<=n: return T
  p,t=FS.simplify(P.astype(np.float32),T.astype(np.int32),target_count=max(n,20),agg=5); k=cKDTree(P).query(p)[1]; T=k[t]; return T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
# regiões do material
PELE,CARA,PANO,RIBANA,CALCA,CABEDAL,SOLA,CADARCO,MECHA,CASCA,OLHO,CILIO,METAL,TIRA=range(14)

# ---------- pele: a malha do corpo inteira, dividida em trechos que a roupa liga ou desliga ----------
def pele():
  m=Me(XX.copy(),TB,W0,REF); w=arm(m); a=at(m.R); R=m.R; c=lambda x:x[m.T].mean(1); hw=W0[m.u][:,4]; y=c(R[:,1]); fa,fw,fh=c(a),c(w),c(hw); tr=(fw<.5); z=c(R[:,2]); x=np.abs(c(R[:,0]))
  G={}; co=c(colar(R,-.02)); per=(y<hip+.02)&(fw<.2)
  G['cab']=(fh>.5)|((co<.012)&tr&(y>nk-.12))
  G['colo']=~G['cab']&tr&(co<.10)&(y>nk-.2); G['omb']=~G['cab']&~G['colo']&(((fw>=.5)&(fa<.22))|(tr&(x>.10)&(y>nk-.30)&(co<.24)))
  for n,p,q in(('br0',.22,.46),('br1',.46,1.12),('br2',1.12,1.74),('mao',1.74,9)): G[n]=(fw>=.5)&(fa>=p)&(fa<q)
  G['can']=per&(y<knee+.13)&(y>=ank+.02); G['pe']=per&(y<ank+.02)
  ax=np.abs(R[:,0]); r=np.where((hw>.4),CARA,PELE); uv=np.where((hw>.4)[:,None],R[:,:2]-[0,ey],np.c_[R[:,2],R[:,1]])
  # sombra de contato no rosto: fundo dos olhos, narinas, canto da boca e embaixo do queixo
  A=m.lap(); Q=R.copy()
  for _ in range(8): Q=Q+.6*(A@Q-Q)
  o=np.clip(1-70*np.maximum(((Q-R)*nrm(R,m.T)).sum(1),-.001),.35,1.03); o*=1-.35*np.exp(-((R[:,1]-(ey-.125))/.02)**2)*(R[:,2]<ez-.02)*(R[:,2]>-.01)*(ax<.06)*(hw>.3); o=np.where(hw>.2,o,.5+.5*o)
  return dict(n='pele',P=m.P,T=m.T,W=m.W,uv=uv,r=r,ao=o,e=np.full(len(R),.2),G=G,lod=(.5,.13),bk=PIS[m.u],mf=[d[m.u] for d in MORF],u=m.u)

# ---------- roupa ----------
base=Me(XX.copy(),TT,W0,REF); base.sub().smooth(2,.4).sub().smooth(3,.4)
def copia(b): m=Me.__new__(Me); m.P,m.T,m.W,m.R=b.P.copy(),b.T.copy(),b.W.copy(),b.R.copy(); return m
def perfil(ys,sel,cx,cz,queda,casco=1): # raio do contorno (convexo) do corpo por altura e ângulo; de cima para baixo nunca encolhe mais que 'queda' por metro: é o pano pendurado
  A=np.linspace(-np.pi,np.pi,73); O=np.zeros((S,len(ys),73))
  for k in range(S):
    P=XX[sel,k]
    for j,(y,c) in enumerate(zip(ys[:,k],cx[:,k])):
      q=P[np.abs(P[:,1]-y)<.014][:,[0,2]]-[c,cz]
      if len(q)<5: O[k,j]=O[k,j-1] if j else 0; continue
      h=q[ConvexHull(q).vertices]; n=np.roll(h,-1,0)-h; t=np.stack([np.sin(A),np.cos(A)],1); den=t[:,None,0]*n[None,:,1]-t[:,None,1]*n[None,:,0]; den=np.where(np.abs(den)<1e-9,1e-9,den); r=(h[:,0]*n[:,1]-h[:,1]*n[:,0])[None]/den; u=(h[None,:,0]*t[:,None,1]-h[None,:,1]*t[:,None,0])/den; O[k,j]=np.where((r>0)&(u>=-1e-6)&(u<=1+1e-6),r,0).max(1)
    for j in range(1,len(ys)): O[k,j]=np.maximum(O[k,j],O[k,j-1]-queda*abs(ys[j,k]-ys[j-1,k]))
  for _ in range(3): O=.5*O+.25*(np.roll(O,1,2)+np.roll(O,-1,2)); O[:,1:-1]=.5*O[:,1:-1]+.25*(O[:,2:]+O[:,:-2])
  return A,O
def pendura(m,quem,t,cx,cz,peso,queda,sel): # t: altura de referência de cada vértice; afasta o pano até o contorno pendurado
  yr=np.linspace(m.R[quem,1].max(),m.R[quem,1].min(),46); i=np.argsort(m.R[quem,1]); ys=np.stack([np.interp(yr,m.R[quem,1][i],_suav(m.P[quem,k,1][i])) for k in range(S)],1); cxk=np.stack([np.interp(yr,yr[::-1],np.broadcast_to(cx(ys[:,k],k),len(yr))[::-1]) for k in range(S)],1); A,O=perfil(ys,sel,cxk,cz,queda)
  for k in range(S):
    P=m.P[quem,k]; fy=np.interp(P[:,1],ys[::-1,k],np.arange(46)[::-1]); c=np.interp(fy,range(46),cxk[:,k]); d=np.c_[P[:,0]-c,P[:,2]-cz]; r=np.linalg.norm(d,axis=1); an=np.arctan2(d[:,0],d[:,1]); fa=(an+np.pi)/(2*np.pi)*72; a0=np.minimum(fa.astype(int),71); y0=np.minimum(fy.astype(int),44); u,v=fa-a0,fy-y0; o=O[k]; alvo=(o[y0,a0]*(1-u)+o[y0,a0+1]*u)*(1-v)+(o[y0+1,a0]*(1-u)+o[y0+1,a0+1]*u)*v
    dl=np.maximum(alvo-r,0)*peso[quem]; P[:,[0,2]]+=d/np.maximum(r,1e-4)[:,None]*dl[:,None]; m.P[quem,k]=P
def _suav(v): return np.convolve(np.pad(v,30,mode='edge'),np.ones(61)/61,'valid') if len(v)>61 else v
def dobras(p,dirr,comp,sem,fina=.5): # vincos: cristas mais agudas que os vales, que começam e acabam
  q=(p@np.asarray(dirr,float))/comp+.55*nz(p,2.1/comp*.45+sem)+.25*nz(p+sem,1.1/comp); r=1-np.abs(2*(q%1)-1); r=r*r*(3-2*r); return (r**1.5-.38)*step(-.25,.35,nz(p*[1,1.3,1]+sem*1.7,.55/comp))
RT=.165;RM=.055;RP=.085
def PERI(lb): return np.where(lb==0,2*np.pi*RT,np.where(lb<3,2*np.pi*RM,2*np.pi*RP))
def rotulo(C,W): a=W[:,IA].sum(1); return np.where(a>.42,np.where(C[:,0]>0,1,2),0)
def rotperna(C,W): return np.where(C[:,1]>hip-.07,0,np.where(C[:,0]>0,3,4))
def uvroupa(R,lb,P): # cilindro com emenda na lateral de dentro
  o=np.zeros((len(R),2)); s=np.where(R[:,0]>0,1,-1)
  t=lb==0; o[t]=np.c_[np.arctan2(R[t,0],R[t,2]-.0)*RT,R[t,1]]
  t=(lb==1)|(lb==2); a=at(R); n=np.c_[s*-D[1],np.full(len(s),D[0]),0*s]; J0=np.where(s[:,None]>0,J['armL'],J['armR']); o[t]=np.c_[np.arctan2(R[:,2]-J0[:,2],((R-J0)*n).sum(1)),1.55-a*LA][t]*[RM,1]
  t=(lb>=3); xl=J['legL'][0]+(hip-R[:,1])*.035; o[t]=np.c_[np.arctan2(R[:,2]-J['legL'][2],s*R[:,0]-xl),R[:,1]][t]*[RP,1]; return o
def _gancho(): # menor altura em que o corte da malha ainda dá uma volta só, sem separar as pernas
  for y in np.arange(.80,1.,.008):
    m=copia(base); m.clip(np.where(arm(m)>.42,-1,m.R[:,1]-y))
    if sum(m.R[l,1].mean()<y+.01 for l in m.lacos())==1: return y
VIR=_gancho(); ALTO=max(VIR+.036,hip+.115) # a camisa segue o corpo até a cintura; dali para baixo é um tubo liso
def estende(m,barra): # a barra termina nivelada; abaixo do gancho a malha vira duas pernas; ali o pano da camisa continua reto para baixo
  aw=arm(m); l=min((l for l in m.lacos() if aw[l].mean()<.3 and len(l)>20),key=lambda l:m.R[l,1].mean()); y=m.R[l,1].mean(); n=max(1,int(round((y-barra)/.011))); k=len(l); h=(y-barra)/n; N0=len(m.P); a=l; i=np.arange(k); j=(i+1)%k; P=[m.P];R=[m.R];W=[m.W];T=[m.T]; w=m.W[l]
  for _ in range(30): w=.5*w+.25*(np.roll(w,1,0)+np.roll(w,-1,0))
  for q in range(n): c=N0+q*k+i; X=m.P[l]-np.array([0,h*(q+1),0])*np.array([JJ[s]['legL'][1]/hip for s in range(S)])[None,:,None]; X[:,:,1]+=(m.P[l][:,:,1].mean(0)-m.P[l][:,:,1])*((q+1)/n); P.append(X); R.append(m.R[l]-[0,h*(q+1),0]); W.append(w); T+=[np.c_[a[j],a[i],c[i]],np.c_[a[j],c[i],c[j]]]; a=c
  m.P,m.R,m.W,m.T=np.concatenate(P),np.concatenate(R),np.concatenate(W),np.concatenate(T); return m
def camisa(nome,manga,barra,gola,folga,ext,eps=.006,v=0,cava=None,alvo=7200,punho=0,cintura=0,dobra=.12,it=66,solto=.85,vinco=.0045):
  m=copia(base); w=arm(m); a=at(m.R); f=np.minimum(np.where(w>.42,manga-a,9),np.where(w>.42,9,m.R[:,1]-max(barra,ALTO))); f=np.minimum(f,np.where(m.W[:,4]>.5,-1,np.minimum(colar(m.R,gola,v),9)))
  if cava is not None: f=np.minimum(f,np.where((w>.9),-1,(cava+.10*step(nk-.02,nk-.17,m.R[:,1])+.03*step(nk-.15,nk-.19,m.R[:,1])-np.abs(m.R[:,0]))))
  m.clip(f)
  estende(m,barra); Y0=m.P[:,:,1].copy()
  m.smooth(0,pesos=5); R=m.R; w=arm(m); a=at(R); N0=nrm(m.P,m.T); ar=J['armL'][1]-.03; quem=np.where(R[:,1]<ar)[0]
  if solto:
    bx=step(ALTO+.015,ALTO-.01,R[:,1])*(w<.1); alto_=solto*step(.55,.25,w)*step(ar,ar-.10,R[:,1])
    pendura(m,quem,None,lambda y,k:0*y,J['spine'][2]+.02,np.maximum(alto_,bx),.28 if not cintura else .10,np.where((W0[:13380][:,IA].sum(1)<.4))[0]); m.smooth(12,.5,onde=bx*step(barra,barra+.03,R[:,1]))
    # o tubo herda os ossos do corpo que está logo atrás dele
    c=np.where(arm(base)<.05)[0]; dd,ii=cKDTree(base.P[c,0]).query(m.P[:,0],k=8); q=1/(dd+.01); novo=(base.W[c][ii]*q[...,None]).sum(1)/q.sum(1)[:,None]; W=m.W.copy(); W=W*(1-bx[:,None])+novo*bx[:,None]; A=m.lap()
    for _ in range(40): W=W+(.5*bx)[:,None]*(A@W-W)
    m.W=W/W.sum(1,keepdims=True)
    m.smooth(3,.5)
  sd=np.where(R[:,0]>0,1,-1); tr=step(.6,.3,w); baixo=step(ar+.03,hip+.05,R[:,1]); pl=np.c_[np.arctan2(R[:,0],R[:,2])*.15,R[:,1],0*a]
  vi=tr*(baixo*(.55*dobras(pl,[.5,.9,0],.075,1.)+.55*dobras(pl,[-.6,.8,0],.095,4.))+.8*step(.10,.0,np.abs(R[:,1]-hip-.10))*dobras(pl,[.12,1,0],.055,2.)*(1.5 if cintura else .8)+.55*step(hip+.12,hip-.02,R[:,1])*dobras(pl,[1,.1,0],.085,7.)*(0 if cintura else 1))
  pm=np.c_[np.arctan2(R[:,2]-J['armL'][2],sd*R[:,0]-J['armL'][0]-a*.15)*.05,a*LA,sd]; vi+=step(.35,.6,w)*(.9*dobras(pm,[.75,1,.5],.050,3.)*(.35+.65*np.exp(-((a-1.)/.25)**2)+.5*step(manga-.35,manga,a)))
  m.P+=N0*(1.35*vinco*vi)[:,None,None]
  col=colar(R,gola,v); mg=step(.35,.6,w)
  fo=folga*(.35+.65*step(.0,.10,col))*(1-.25*step(nk-.10,nk-.02,R[:,1]))*(1-mg)+mg*folga*.75*(.25+.75*step(.0,.4,a)); fo=fo+(1-mg)*folga*.25*(1-step(hip+.02,hip+.25,R[:,1]))
  ap=np.zeros(len(R))
  if punho: ap+=mg*step(manga-.16,manga-.05,a)*.30
  if cintura: ap+=(1-mg)*step(barra+.075,barra+.03,R[:,1])*.10
  ep=np.where(R[:,1]<hip+.09,.0145,eps); pr=np.where(col<.006,1.,0.)
  if cava is not None: pr=np.maximum(pr,(R[:,1]>nk-.06)*1.)
  pano(m,fo,ep,ext*(.35+.65*mg),pr,it,aperta=ap,dobra=dobra)
  rg=np.exp(-(R[:,0]/.095)**2)*step(hip+.13,hip+.08,R[:,1])*(w<.1); m.smooth(45,.5,onde=rg); rg=(np.exp(-(R[:,0]/.10)**2)*step(ALTO+.01,ALTO-.05,R[:,1])*(w<.1))[:,None]; m.P[:,:,1]=m.P[:,:,1]*(1-rg)+(Y0-.004)*rg; m.smooth(6,.5,onde=rg[:,0]) # o pano passa reto por cima do vão
  o=ao(m); o*=1-.42*np.exp(-((a-.10)/.16)**2)*(w>.2)*(w<.8)*(R[:,1]<J['armL'][1]-.02); o*=1-.26*np.exp(-((w-.42)/.05)**2); p=fecha(nome,m,PANO,uvroupa,rotulo,o,alvo=alvo); p['m']=m; return p
def bainha(nome,p,dep=.012): # dobra a borda para dentro: espessura
  m=p['m']; N=nrm(m.P,m.T); P=[];T=[];W=[];n=0; E=[]
  for l in m.lacos():
    if len(l)<8: continue
    q=len(l); a=m.P[l]; nb=N[l]; b=a-nb*.0035; i=np.arange(q); P+=[a,b,b-nb*.004+unit(P_in(m,l)-a)*dep]; W+=[m.W[l]]*3; j=(i+1)%q
    for r in(0,1): T+=[np.c_[j+n+r*q,i+n+r*q,i+n+(r+1)*q],np.c_[j+n+r*q,i+n+(r+1)*q,j+n+(r+1)*q]]
    n+=3*q; E+=[np.zeros(q),np.zeros(q),np.zeros(q)]
  P=np.concatenate(P);T=np.concatenate(T);W=np.concatenate(W); o=np.r_[tuple(np.full(len(e),(.95,.6,.3)[i%3]) for i,e in enumerate(E))]; r=p['r'][0]; PE.append(dict(n=nome,P=P,T=T,W=W,uv=P[:,0,:2]*[1,1],r=np.full(len(P),r),ao=o,e=np.full(len(P),.05),N=nrm(P[:,0],T),lod=(.5,.0)))
def P_in(m,l): # ponto um pouco para dentro da peça, para a bainha seguir o pano
  E=arestas(m.T); E=np.vstack([E,E[:,::-1]]); s=np.zeros(len(m.P),bool); s[l]=1; E=E[s[E[:,0]]&~s[E[:,1]]]; a=np.zeros((len(m.P),S,3)); c=np.zeros(len(m.P)); np.add.at(a,E[:,0],m.P[E[:,1]]); np.add.at(c,E[:,0],1); r=a[l]/np.maximum(c[l],1)[:,None,None]; r[c[l]==0]=m.P[l][c[l]==0]; return r
def laco(m,i,n=56): # laço do pescoço (o mais alto) amostrado por igual, começando na frente
  l=max(m.lacos(),key=lambda l:m.R[l,1].mean()-(9 if len(l)<10 else 0)) if i is None else i; f=np.argmax(m.R[l,2]-3*np.abs(m.R[l,0])); l=np.roll(l,-f); P=np.concatenate([m.P[l],m.P[l[:1]]]); t=unit(m.P[l]-P_in(m,l)); N=nrm(m.P,m.T)[l]; W=m.W[l]; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,0],axis=0),axis=1))]; s=np.linspace(0,d[-1],n,endpoint=False); k=np.clip(np.searchsorted(d,s,'right')-1,0,len(l)-1); u=(s-d[k])/(d[k+1]-d[k]); k2=(k+1)%len(l); mx=lambda A:A[k]*(1-u).reshape((-1,)+(1,)*(A.ndim-1))+A[k2]*u.reshape((-1,)+(1,)*(A.ndim-1))
  L,t,N,W=mx(m.P[l]),mx(t),mx(N),mx(W)
  for _ in range(5): L,t,N=[A*.5+.25*(np.roll(A,1,0)+np.roll(A,-1,0)) for A in(L,t,N)]
  return L,unit(t),unit(N),W,s/d[-1]
def faixa(nome,L,W,linhas,r,aberto=0,lod=(.5,.16),aoL=None,uvv=None,grossa=0): # tira varrida ao longo do laço; linhas = lista de (n,S,3)
  n=len(L); k=len(linhas); P=np.concatenate(linhas); T=[]; q=n if not aberto else n-1; i=np.arange(q); j=(i+1)%n
  for a in range(k-1): T+=[np.c_[i+a*n,j+a*n,j+(a+1)*n],np.c_[i+a*n,j+(a+1)*n,i+(a+1)*n]]
  T=np.concatenate(T); c=P[:,0].mean(0); N=nrm(P[:,0],T); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L[:,0],axis=0),axis=1))]
  if aoL is None: aoL=[1]*k
  uv=np.c_[np.tile(s,k),np.repeat(np.linspace(0,.02*(k-1),k) if uvv is None else uvv,n)]; PE.append(dict(n=nome,P=P,T=T,W=np.tile(W,(k,1)),uv=uv,r=np.full(n*k,r),ao=np.repeat(aoL,n),e=np.full(n*k,.2),N=N,lod=lod,frente=1)); return PE[-1]
def gola_careca(nome,p,larg=.017):
  L,t,N,W,s=laco(p['m'],None); faixa(nome,L,W,[L-t*.004+N*.0005,L-t*.001+N*.0035,L+t*larg*.55+N*.0040,L+t*larg+N*.0022,L+t*larg*.97-N*.002,L+t*larg*.2-N*.004],RIBANA,aoL=[.7,.95,1,.98,.6,.4])
def gola_polo(nome,p,alt=.031,ponta=.026,folha=.040):
  L,t,N,W,s=laco(p['m'],None,64); n=len(L); up=unit(np.array([0,.93,-.05])); o=unit(L-L.mean(0,keepdims=True)); o=unit(o*[1,0,1]); i=np.arange(2,n-1); fr=np.minimum(s,1-s)*2; k=(ponta*np.exp(-(fr/.13)**2)+.004*step(.5,1,fr))[:,None,None]; ab=(.010*np.exp(-(fr/.10)**2))[:,None,None]
  b=L+N*.001; ex_=np.array([1,0,0])*np.sign(L[:,:,:1])*ab; H=up*alt*(.82+.18*step(.1,.6,fr))[:,None,None]; dn=unit(-up*1.0+o*.42+np.array([0,0,.25])*np.exp(-(fr/.2)**2)[:,None,None])
  R=[b-H*.12+o*.002,b+H*.5+o*.003+ex_*.6,b+H*.97+o*.004+ex_,b+H*1.06+o*.0085+ex_*1.3,b+H*.97+o*.0145+ex_*1.7]; q=R[-1]; R+=[q+dn*folha*.5+o*.001+ex_*1.5,q+dn*(folha+k)+ex_*3.2]; R+=[R[-1]-o*.0035,R[4]-o*.004-H*.1]
  R=[r[i] for r in R]
  for j in(5,6): R[j]=empurra(R[j].copy(),np.full(len(i),.012))
  faixa(nome,L[i],W[i],R,PANO+20,1,aoL=[.6,.7,.8,1,1,1,1,.6,.45],lod=(.6,.3))
def capuz(nome,p):
  L,t,N,W,s=laco(p['m'],None,72); fr=np.minimum(s,1-s)*2; g=(step(.30,.95,fr)**1.3)[:,None,None]; u=np.array([0,1.,0]); o=unit((L-L.mean(0,keepdims=True))*[1,0,1]); f=(step(.03,.16,fr))[:,None,None]; w=lambda k,a:(1+a*np.sin(s*2*np.pi*k+1.1)+a*.6*np.sin(s*2*np.pi*(k*2+1)))[:,None,None]
  g=step(.30,.95,fr)[:,None,None]; bico=np.exp(-((1-fr)/.24)**2)[:,None,None]
  R=[L-u*.006,L+u*(.014+.034*g)-o*.004*g,L+u*(.024+.056*g)*w(3,.04)+o*(.008-.003*g),L+u*(.026+.060*g)*w(4,.05)+o*(.018+.014*g),L+u*(.018+.034*g)+o*(.032+.032*g)*w(5,.05),L-u*(.002+.012*g)+o*(.036+.044*g)*w(3,.05),L-u*(.014+.072*g+.018*bico)*w(3,.04)+o*(.028+.038*g),L-u*(.018+.128*g+.045*bico)+o*(.018+.018*g),L-u*(.018+.150*g+.055*bico)+o*(.008+.004*g),L-u*(.012+.142*g+.05*bico)+o*(.0-.008*g)]
  R=[r+(o*.004*np.sin(s*46+i)[:,None,None]*g) for i,r in enumerate(R)]; lim=[.004,.006,.012,.02,.024,.028,.026,.024,.016,.008]; R=[empurra(r.copy(),np.full(len(L),l),2) for r,l in zip(R,lim)]
  faixa(nome,L,W,R,PANO,aoL=[.35,.45,.8,1,1,1,1,.95,.6,.4],lod=(.6,.25))
  # cordões
  for sg in(1,-1):
    i=3 if sg>0 else len(L)-3; a=R[2][i]; pts=[a+np.array([sg*.003,0,.006])]
    for k in range(1,9): pts.append(pts[-1]+np.array([sg*.0012,-.0165,.002]))
    pts=empurra(np.stack(pts),np.full(9,.021)); ang=np.arange(6)/6*2*np.pi; r=np.r_[np.full(8,.0024),.0032]; Pp=np.concatenate([pts+np.array([np.cos(q)*1,0,np.sin(q)])*r[:,None,None] for q in ang]); T=[]
    for q in range(6):
      for k in range(8): a_,b_=q*9+k,(q+1)%6*9+k; T+=[[a_,b_,b_+1],[a_,b_+1,a_+1]]
    T=np.array(T)[:,::-1]; PE.append(dict(n=nome,P=Pp,T=T,W=np.tile(W[i],(54,1)),uv=Pp[:,0,:2],r=np.full(54,CADARCO),ao=np.ones(54),e=np.full(54,.2),N=nrm(Pp[:,0],T),lod=(1,0)))
def punhos(nome,p,larg=.032,cint=0): # ribana no punho e na barra
  m=p['m']
  for l in m.lacos():
    if len(l)<10: continue
    y=m.R[l].mean(0); pe=arm(m)[l].mean()<.4
    if y[1]>nk-.1 and pe: continue
    if pe and not cint: continue
    L,t,N,W,s=laco(m,l,60 if pe else 28); h=larg*(1.5 if pe else 1); faixa(nome,L,W,[L-t*.006,L-t*.001+N*.0045,L+t*h*.5+N*.0035,L+t*h-N*.0005,L+t*h-N*.0045,L+t*h*.3-N*.008],RIBANA,aoL=[.6,.9,1,.95,.5,.35])
def calca(nome,lo,hi,folga,ext,alvo,larga=0):
  m=copia(base); w=arm(m); f=np.where(w>.42,-1,np.minimum(m.R[:,1]-lo,hi-m.R[:,1])); m.clip(f); m.smooth(0,pesos=5); R=m.R; y=R[:,1]; N0=nrm(m.P,m.T); sd=np.where(R[:,0]>0,1,-1); lg=step(hip-.10,hip-.22,y)
  for q,sg in((11,1),(14,-1)): # perna reta: abaixo da coxa e do joelho o pano cai
    quem=np.where((R[:,1]<hip-.12)&(R[:,0]*sg>0))[0]; pendura(m,quem,None,lambda yy,k,sg=sg:sg*(JJ[k]['legL'][0]+(JJ[k]['legL'][1]-yy)*.035),0.,step(hip-.12,hip-.24,y)*(.8 if not larga else 1.),.16 if not larga else .05,np.where((W0[:13380][:,[q,q+1]].sum(1)>.5))[0])
  if not larga: m.P[:,:,1]-=(np.array([JJ[k]['footL'][1] for k in range(S)])*.42)*step(knee-.10,ank,y)[:,None] # a barra cai sobre o tênis
  m.smooth(3,.5); pl=np.c_[np.arctan2(R[:,2],sd*R[:,0]-.12)*.07,y,sd*1.]; vi=lg*(.45*dobras(pl,[.55,1,.3],.085,1.)+.95*np.exp(-((y-ank-.07)/.07)**2)*dobras(pl,[.18,1,.4],.036,2.)+.95*np.exp(-((y-knee)/.075)**2)*dobras(pl,[.4,1,.5],.048,3.))+1.0*np.exp(-((y-hip+.07)/.055)**2)*dobras(np.c_[np.abs(R[:,0]),y,R[:,2]*.6],[-.9,1,.3],.042,5.)
  m.P+=N0*(.0085*vi)[:,None,None]
  fo=folga*(.35+.65*step(hip-.0,hip-.16,y))+larga*step(knee+.25,knee-.02,y)+(.006*step(knee-.02,ank+.02,y) if not larga else 0); fo=fo+.004*np.exp(-((y-hip)/.05)**2)
  pano(m,fo,np.full(len(R),.0045),ext*step(hip-.02,hip-.14,y)*(.55+.45*step(ank+.24,ank+.05,y)+.5*np.exp(-((y-knee)/.09)**2)),np.where(y>hi-.02,1.,0.),66,dobra=.16); m.smooth(10 if not larga else 5,.5,onde=step(lo+.075,lo+.01,y)); m.smooth(14,.5,onde=np.exp(-(R[:,0]/.05)**2)*step(hip-.13,hip-.07,y)*step(hi-.01,hi-.04,y))
  o=ao(m); o*=1-.5*np.exp(-((y-hip+.05)/.08)**2)*np.exp(-(R[:,0]/.045)**2); p=fecha(nome,m,CALCA,uvroupa,rotperna,o,alvo=alvo); p['m']=m; return p
def saia(nome,lo,hi):
  m=Me(XX.copy(),TS,W0,REF); m.sub().smooth(1,.4).sub().smooth(2,.4); m.clip(np.minimum(m.R[:,1]-lo,hi-m.R[:,1])); R=m.R; y=R[:,1]; W=np.zeros_like(m.W); k=step(hip+.02,hip-.16,y)*.94; s=step(-.13,.13,R[:,0]); W[:,0]=1-k; kn=step(knee+.05,knee-.12,y)*.35; W[:,11]=k*s*(1-kn); W[:,14]=k*(1-s)*(1-kn); W[:,12]=k*s*kn; W[:,15]=k*(1-s)*kn; m.W=W
  an=np.arctan2(R[:,0],R[:,2]); pano(m,.004+.030*step(hip,lo,y),np.full(len(R),.007),.10*step(hip+.02,lo,y),np.where(y>hi-.02,1.,0.),50,dobra=.3); m.P+=(unit(m.P*[1,0,1])*(.007*np.sin(an*11+.6*np.sin(an*3))*step(hip+.03,lo,y))[:,None,None]); m.P=empurra(m.P,np.full(len(R),.007))
  p=fecha(nome,m,CALCA,lambda R,l,P:np.c_[np.arctan2(R[:,0],R[:,2])*RT,R[:,1]],lambda C,W:0*C[:,0].astype(int),alvo=5200); p['m']=m; return p

# ---------- calçado: campos de distância num pé padrão (z para a frente, origem embaixo do tornozelo) ----------
def field(f,lo,hi,h):
  g=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; P=np.stack(np.meshgrid(*g,indexing='ij'),-1); v,t,_,_=marching_cubes(f(P),0,spacing=(h,)*3); v=v+np.array(lo); c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); m=v[t].mean(1); up=f(m+unit(c)*.0015)>f(m-unit(c)*.0015); return v,np.where((np.median(up)>.5),t,t[:,::-1])
def ell(p,c,r): q=(p-np.array(c))/r; k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/np.array(r),axis=-1)+1e-9; return k*(k-1)/g
def cone(p,a,b,ra,rb): a=np.array(a,float);ab=np.array(b,float)-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
b_=np.unique(TB); LOCP=[]
for k in range(S):
  X=XX[:,k]; pf=b_[(W0[b_][:,[13,17]].sum(1)>.6)&(X[b_,1]<JJ[k]['footL'][1])]; o=JJ[k]['footL']*[1,0,1]; ca,sa=np.cos(.12),np.sin(.12); q=X[pf]-o; L=np.c_[q[:,0]*ca-q[:,2]*sa,q[:,1],q[:,0]*sa+q[:,2]*ca]; LOCP.append((pf,L,o))
L0=LOCP[0][1]; z0,z1=L0[:,2].min(),L0[:,2].max(); ESC=[((l[:,2].max()-l[:,2].min())/(z1-z0),(l[:,0].max()-l[:,0].min())/(L0[:,0].max()-L0[:,0].min())) for _,l,_ in LOCP]; ZC=[(l[:,2].min(),(l[:,0].max()+l[:,0].min())/2) for _,l,_ in LOCP]; X0=(L0[:,0].max()+L0[:,0].min())/2
# contorno do pé visto de cima: centro e meia largura por z
ZB=np.linspace(z0,z1,15); CW=[]
for a in ZB: s=L0[(np.abs(L0[:,2]-a)<.014)&(L0[:,1]<.06)]; CW.append(((s[:,0].max()+s[:,0].min())/2,(s[:,0].max()-s[:,0].min())/2))
CW=np.array(CW); CW[0]=[CW[1][0],.026]; CW[-1]=[CW[-2][0],.024]
def cont(p,e,mais=0): # distância 2D ao contorno (e = folga)
  z=p[...,2]; zz=np.clip(z,z0+.004,z1-.004); c=np.interp(zz,ZB,CW[:,0]); w=np.interp(zz,ZB,CW[:,1]); ds=np.abs(p[...,0]-c)-w-e; dz=np.maximum(z0-z,z-z1)-e-mais; a=np.maximum(ds,-.05); b=np.maximum(dz+.02,0)*1.0; ar=np.hypot(np.maximum(ds+.028,0),np.maximum(dz+.028,0))-.028; return np.where((ds>-.028)&(dz>-.028),ar,np.maximum(ds,dz))
ay=ank # altura do tornozelo
def calcado():
  hx=CW[1][0]; tx=CW[-4][0]; O=[]
  topo=lambda z:np.interp(z,[z0-.02,z0+.03,z0+.07,z0+.11,z0+.15,z1-.05,z1+.02],[ay+.012,ay+.006,ay-.004,.088,.074,.056,.044])
  cab=lambda e:(lambda p:np.maximum(su(np.maximum(cont(p,.0045+e-.10*np.maximum(p[...,1]-.045,0)*(p[...,2]>z0+.09)),p[...,1]-topo(p[...,2])-e),np.maximum(cont(p,e+.002),p[...,1]-.03),.012)+0,.020-p[...,1]))
  furo=lambda p:cone(p,(hx,ay-.018,z0+.040),(hx,ay+.10,z0+.030),.030,.036)
  def corpo_(p): d=cab(0)(p); d=su(d,cone(p,((hx+tx)/2,.075,z0+.085),(tx,.045,z1-.075),.022,.020),.02); return np.maximum(d,-furo(p))
  def lingua(p): q=cone(p,((hx+tx)/2+.002,.070,z0+.115),(hx,ay+.028,z0+.072),.017,.020); return q
  sola=lambda alt,e:(lambda p:np.maximum(cont(p,e,.003),np.abs(p[...,1]-alt/2-.004*step(z1-.05,z1+.01,p[...,2])-.003*step(z0+.03,z0-.01,p[...,2]))-alt/2)+.0008*np.sin(p[...,2]*520)*(p[...,1]>.006)*(p[...,1]<.016))
  bx=((-.075,-.004,z0-.02),(.085,ay+.06,z1+.025))
  def ad(n,f,r,h,bx=bx,alvo=None,rf=None):
    P,T=field(f,*bx,h); P,T=np.array(P),np.array(T)
    E=arestas(T); E=np.vstack([E,E[:,::-1]]); A=csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(P),)*2); A=csr_matrix((1/np.asarray(A.sum(1)).ravel(),(range(len(P)),)*2))@A
    for _ in range(3): P=P+.5*(A@P-P)
    if alvo and len(T)>alvo: P,T=FS.simplify(P.astype(np.float32),T.astype(np.int32),target_count=alvo,agg=4)
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P); [np.add.at(N,T[:,i],c) for i in range(3)]; 
    e=.0022; G=np.stack([f(P+np.eye(3)[q]*e)-f(P-np.eye(3)[q]*e) for q in range(3)],1); G=unit(G); G=np.where((G*N).sum(1,keepdims=True)<0,-G,G); O.append((n,P,T,unit(unit(N)*.25+G),np.full(len(P),r) if rf is None else rf(P)))
  ad('tenis',corpo_,CABEDAL,.0042,alvo=3300); ad('tenis',lingua,CADARCO,.006,alvo=350); ad('tenis',sola(.027,.0065),SOLA,.0045,alvo=1300)
  for i in range(5): # cadarço
    t=i/4; z=z0+.098+t*.066; y=float(topo(z))+.004-.002*t; c=hx+(tx-hx)*(.35+.5*t); ad('tenis',lambda p:np.minimum(cone(p,(c-.019,y-.006,z+.004),(c+.019,y-.004,z-.004),.0030,.0030),cone(p,(c+.019,y-.006,z+.004),(c-.019,y-.004,z-.004),.0028,.0028)),CADARCO,.0036,((c-.03,y-.02,z-.015),(c+.03,y+.012,z+.015)),alvo=90)
  # chinelo de dedo
  ad('chinelo',lambda p:np.maximum(cont(p,.006),np.abs(p[...,1]-.0095)-.0095),SOLA,.005,alvo=900); dd=L0[(L0[:,2]>z1-.03)]; tx2=CW[-3][0]-.018; pv=(tx2,.030,z1-.045)
  for sg in(1,-1): c=np.interp(z0+.10,ZB,CW[:,0]); w=np.interp(z0+.10,ZB,CW[:,1]); e=(c+sg*(w+.002),.016,z0+.085); md=(c+sg*w*.55+.0,.066,z0+.135); ad('chinelo',lambda p:np.minimum(cone(p,e,md,.0050,.0050),cone(p,md,(pv[0],pv[1]+.004,pv[2]),.0050,.0042)),TIRA,.0042,((-.06,.0,z0+.06),(.07,.09,z1)),alvo=420)
  ad('chinelo',lambda p:cone(p,(pv[0],.012,pv[2]),(pv[0],pv[1]+.004,pv[2]),.0036,.0036),TIRA,.0032,((pv[0]-.01,.005,pv[2]-.01),(pv[0]+.01,.05,pv[2]+.01)),alvo=80)
  # bota
  def bota(p): d=np.maximum(cab(.004)(p),.022-p[...,1]); d=su(d,cone(p,((hx+tx)/2,.078,z0+.085),(tx,.052,z1-.07),.026,.026),.02); d=su(d,cone(p,(hx,ay-.01,z0+.045),(hx-.004,ay+.12,z0+.050),.043,.052),.03); d=d+.0012*np.sin(p[...,1]*150+p[...,2]*60)*np.exp(-((p[...,1]-ay-.01)/.03)**2); return np.maximum(np.maximum(d,p[...,1]-(ay+.115)),-cone(p,(hx,ay+.02,z0+.047),(hx-.004,ay+.2,z0+.05),.034,.047))
  ad('bota',bota,CABEDAL,.0055,((-.085,-.004,z0-.03),(.09,ay+.14,z1+.03)),alvo=3600); ad('bota',lambda p:np.maximum(sola(.030,.010)(p),-np.maximum(np.maximum(np.abs(p[...,2]-z0-.105)-.022,p[...,1]-.010),-1)),SOLA,.005,((-.085,-.004,z0-.03),(.09,.06,z1+.03)),alvo=1300)
  return O
CALC=calcado()
def calca_nos(P,N,k,sg): # leva o calçado do pé padrão para o corpo k, lado sg
  ez_,ex_=ESC[k]; zc,xc=ZC[k]; o=LOCP[k][2]; q=np.c_[(P[:,0]-X0)*ex_+xc,P[:,1]*(.5+.5*ez_),(P[:,2]-z0)*ez_+zc]; f=lambda q:np.c_[q[:,0]*ca+q[:,2]*sa,q[:,1],-q[:,0]*sa+q[:,2]*ca]; return (f(q)+o)*[sg,1,1],f(N)*[sg,1,1]
ex_P=[np.stack([calca_nos(P,N,k,sg)[0] for k in range(S)],1) for n,P,T,N,r in CALC if n=='tenis' for sg in(1,-1)]; ex_N=[np.stack([calca_nos(P,N,k,sg)[1] for k in range(S)],1) for n,P,T,N,r in CALC if n=='tenis' for sg in(1,-1)]
ex_P,ex_N=np.concatenate(ex_P),np.concatenate(ex_N); _p=ex_P[:,0]; _d=_p-np.where(_p[:,:1]>0,J['footL'],J['footR']); _f=(_p[:,1]<.06)|((ex_N[:,0]*_d)[:,[0,2]].sum(1)>.012) # só o lado de fora do tênis
COL=colisor((ex_P[_f],ex_N[_f]))

# ---------- mechas de cabelo e barba ----------
hm=np.where(W0[:13380,4]>.5)[0]; HN=nrm(REF,TB); HC=np.array([0,ey+.025,ez-.082])
TH=TB[np.isin(TB,hm).all(1)]; _c=REF[TH].mean(1); _q=_c-HC
def linha(p): # altura acima da linha do cabelo (referência)
  q=p-HC; th=np.abs(np.degrees(np.arctan2(np.abs(q[...,0]),q[...,2]))); f=p[...,1]-ey-np.interp(th,[0,22,40,54,62,70,80,96,110,130,180],[.066,.068,.060,.046,.022,-.006,-.004,.036,.0,-.042,-.066]); return np.where((np.abs(q[...,0])>.0765)&(p[...,1]<ey+.036)&(q[...,2]>-.03),-.01,f)
def raizes(n,peso,T=None):
  T=TH if T is None else T; A=REF[T]; ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1); w=ar*np.maximum(peso(A.mean(1)),0); O=[];ON=[]; tot=0
  i=RNG.choice(len(T),n*7,p=w/w.sum()); u=np.sort(RNG.random((n*7,2)),1); b=np.c_[u[:,0],u[:,1]-u[:,0],1-u[:,1]]; p=(A[i]*b[...,None]).sum(1); no=unit((HN[T][i]*b[...,None]).sum(1)); v=T[i,np.argmax(b,1)]
  # espalha por igual: guarda os mais distantes
  k=[0]; d=np.full(len(p),9.)
  for _ in range(n-1): d=np.minimum(d,np.linalg.norm(p-p[k[-1]],axis=1)); k.append(int(np.argmax(d)))
  k=np.array(k); return p[k],no[k],v[k]
_cb=np.unique(TB); KC=cKDTree(REF[_cb])
def mecha(p,n,pent,comp,larg,lift=.2,g=0.,K=6,alt=(.002,.010),cacho=0,vol=0,solto=None,roupa=.014,ruido=.12):
  N=len(p); comp=np.broadcast_to(comp,N); L=comp[:,None]/(K-1); X=[p+n*.001]; d=unit(n*np.broadcast_to(lift,N)[:,None]+pent(p)+RNG.normal(size=(N,3))*ruido); h=RNG.uniform(*alt,N); no=[n]
  for i in range(1,K):
    t=i/(K-1); c=pent(X[-1]); d=unit(d*.75+c*.5+np.array([0,-1,0])*np.broadcast_to(g,N)[:,None]*(.4+t)); x=X[-1]+d*L; _,j=KC.query(x,2); q=REF[_cb[j]]; nn=HN[_cb[j]]; e=((x[:,None]-q)*nn).sum(2).min(1); hh=h*min(1,t*2.2)+(roupa*step(nk+.03,nk-.02,x[:,1]))+np.broadcast_to(vol,N)*np.sin(np.pi*min(t*1.2,1)); x=x+nn[:,0]*np.maximum(hh-e,0)[:,None]; X.append(x); no.append(unit(.55*nn[:,0]+.45*unit(x-HC)*[1,.6,1]))
  X=np.stack(X,1); no=np.stack(no,1)
  if cacho: # espiral em volta do caminho
    f=RNG.uniform(0,6.28,N); t=np.linspace(0,1,K)[None]; tg=unit(np.gradient(X,axis=1)); s=unit(np.cross(tg,no)); w=f[:,None]+t*comp[:,None]/cacho*1.3; r=cacho*.42*np.minimum(t*3,1); X=X+(s*np.sin(w)[...,None]+no*np.cos(w)[...,None])*r[...,None]
  return X,no,np.broadcast_to(larg,N)*RNG.uniform(.75,1.25,N)
def cabelos():
  O={}; z=lambda p:p[...,2]-HC[2]; y=lambda p:p[...,1]-ey; top=lambda p:step(.062,.098,y(p)); V=lambda *a:np.array(a,float); den=lambda p:step(-.002,.004,linha(p)); proj=lambda f:(lambda p:(lambda c:c)(f(p))); sg=lambda p:np.where(p[...,0]>=-.022,1.,-1.)[...,None]
  def junta(n,*l): # (raiz, resultado)
    v=np.concatenate([a[0] for a in l]); X=[a[1] for a in l]; K=max(x[0].shape[1] for x in X)
    for x in X if n not in('barba','bigode') else []: # nada de cabelo na frente do rosto
      q=x[0]; m=(q[...,2]>ez-.055)&(q[...,1]<ey+.052)&(np.arange(q.shape[1])>1); sd=np.where(q[:,:1,0]>=-.022,1.,-1.); lim=.074*step(ey+.055,ey+.01,q[...,1]); q[...,0]=np.where(m&(np.abs(q[...,0])<lim),sd*lim,q[...,0])
    def rs(A): k=A.shape[1]; t=np.linspace(0,k-1,K); i=np.minimum(t.astype(int),k-2); u=(t-i)[None,:,None]; return A[:,i]*(1-u)+A[:,i+1]*u
    P=np.concatenate([rs(x[0]) for x in X]); N=np.concatenate([rs(x[1]) for x in X]); w=np.concatenate([x[2] for x in X]); o=RNG.permutation(len(P)); O[n]=dict(P=P[o],N=unit(N[o]),w=w[o],v=v[o])
  def lado(p,b): return unit(V(0,-1,-.35)*(1-b)+V(0,-.15,-1)*b)
  # curto: lados aparados, topo penteado para a frente e de lado
  p,n,v=raizes(1500,lambda p:den(p)*(.55+1.1*top(p))); t=top(p); fr=step(.0,.06,z(p))*t
  pe=lambda q:unit(V(0,-.9,-.25)*(1-top(q))[:,None]+top(q)[:,None]*(V(.62,.12,.75)*(step(-.06,.05,z(q)))[:,None]+V(.25,-.3,-.75)*(1-step(-.06,.05,z(q)))[:,None]))
  junta('curto',(v,mecha(p,n,pe,.014+.034*t+.012*fr,.0085+.003*t,.30+.55*fr,0,5,(.002,.013),ruido=.22)))
  # topete: topo alto jogado para trás
  p,n,v=raizes(1400,lambda p:den(p)*(.5+1.2*top(p))); t=top(p); fr=step(.02,.075,z(p))*t; pe=lambda q:unit(V(0,-.9,-.3)*(1-top(q))[:,None]+top(q)[:,None]*(V(.12,.10,-1)))
  junta('topete',(v,mecha(p,n,pe,.013+.050*t,.0085+.003*t,.35+1.5*fr,0,6,(.002,.012),vol=.004*t+.012*fr,ruido=.16)))
  # cacheado
  p,n,v=raizes(1000,lambda p:den(p)*(.7+.8*top(p))); t=top(p); junta('cacheado',(v,mecha(p,n,lambda q:unit(RNG.normal(size=q.shape)*.6+V(0,.15,.1)),.020+.030*t,.0080,.9,.05,7,(.003,.022),cacho=.0085,ruido=.5)))
  # chanel (até o queixo), com risca e pontas para dentro
  def risca(q): s=sg(q); return unit(np.concatenate([s*.85,np.full_like(s,-.25),-.18-.5*step(.03,.07,z(q))[...,None]],-1)*step(.05,.085,y(q))[:,None]+V(0,-1,-.02)*(1-step(.05,.085,y(q)))[:,None])
  p,n,v=raizes(1250,lambda p:den(p)*(.7+.8*top(p))); al=y(p)+.115; junta('chanel',(v,mecha(p,n,risca,(np.maximum(al,.03)+.045*top(p))*RNG.uniform(.86,1.06,len(p)),.0115,.22,.45,8,(.003,.013),vol=.007,ruido=.05)))
  # longo
  p,n,v=raizes(1110,lambda p:den(p)*(.7+.8*top(p))); tr=step(.03,-.05,z(p)); junta('longo',(v,mecha(p,n,risca,(np.maximum(y(p)+.20+.10*tr,.03)+.045*top(p))*RNG.uniform(.78,1.08,len(p)),.0120,.22,.6,11,(.003,.013),vol=.007,ruido=.05)))
  # preso para trás: rabo de cavalo e coque
  nó=np.array([0,ey+.045,HC[2]-.112]); tras=lambda q:unit(nó-q); p,n,v=raizes(950,lambda p:den(p)); d=np.linalg.norm(p-nó,axis=1); pres=mecha(p,n,tras,d*1.05,.011,.12,0,7,(.0015,.007),ruido=.03)
  k=150; a=RNG.uniform(0,6.28,k); r=np.sqrt(RNG.random(k))*.013; q=nó+np.c_[np.cos(a)*r,np.sin(a)*r,0*a-.006]; vn=np.full(k,v[np.argmin(d)]); nn=unit(np.c_[np.cos(a)*.5,np.sin(a)*.5,-np.ones(k)]); K=9; X=[q]; dv=unit(np.c_[np.cos(a)*.35,.25+np.sin(a)*.3,-np.ones(k)])
  for i in range(1,K): dv=unit(dv+V(0,-.42,.10)); X.append(X[-1]+dv*.030)
  X=np.stack(X,1); ct=X.mean(0,keepdims=True); cx=X-ct; X=ct+cx*np.interp(np.linspace(0,1,K),[0,.35,1],[1,1.35,.55])[None,:,None]; Nn=unit(cx+V(0,.0,-.004)); junta('rabo',(v,pres),(vn,(X,Nn,RNG.uniform(.008,.014,k))))
  k=230; a=RNG.uniform(0,6.28,k); b=np.arccos(RNG.uniform(-1,1,k)); K=7; ax_=unit(V(0,.25,-1)); c=nó+ax_*.020; X=[];Nn=[]
  for i in range(K): e=a+i/(K-1)*1.9; q=np.c_[np.cos(e)*np.sin(b),np.sin(e)*np.sin(b),np.cos(b)]*[1,1,.8]; X.append(c+q@np.array([[1,0,0],[0,.97,.25],[0,-.25,.97]])*(.030+.002*np.sin(a*5))[:,None]); Nn.append(q)
  junta('coque',(v,pres),(np.full(k,vn[0]),(np.stack(X,1),unit(np.stack(Nn,1)),RNG.uniform(.007,.012,k))))
  # calvo: ferradura curta
  p,n,v=raizes(750,lambda p:den(p)*step(.066,.040,y(p)-.02*step(0,-.08,z(p)))*step(.052,.02,z(p))); junta('calvo',(v,mecha(p,n,lambda q:np.broadcast_to(V(0,-.9,-.4),q.shape),.016,.0085,.22,0,4,(.0015,.008),ruido=.2)))
  # barba e bigode
  FT=TH[(_c[:,2]>ez-.10)&(_c[:,1]<ey-.03)]; my=BOCA
  def mb(p): x=np.abs(p[...,0]); yy=p[...,1]; bo=np.hypot(x/.030,(yy-my)/.013); lad=step(ey-.028,ey-.05,yy)*step(.045,.058,x); q=step(my-.012,my-.022,yy); bg=(yy>my+.006)*(yy<my+.021)*(x<.031); return (np.maximum(np.maximum(lad,q),bg)*step(1.0,1.25,bo)*step(ey-.165,ey-.15,yy)*(yy-.10*(p[...,2]-ez)<ey+9))*(p[...,2]>-.02+.35*np.maximum(ey-.13-yy,0))
  p,n,v=raizes(1100,mb,FT); mb_=(p[:,1]>my+.004)&(np.abs(p[:,0])<.034); junta('barba',(v,mecha(p,n,lambda q:unit(np.c_[np.sign(q[:,0])*np.where((q[:,1]>my)&(np.abs(q[:,0])<.034),.9,.05),-np.ones(len(q)),0*q[:,0]+.15]),np.where(mb_,.011,.017),.0042,.45,0,4,(.001,.006),ruido=.2)))
  p,n,v=raizes(230,lambda p:mb(p)*(p[...,1]>my+.004)*(np.abs(p[...,0])<.034),FT); junta('bigode',(v,mecha(p,n,lambda q:unit(np.c_[np.sign(q[:,0])*.9,-.8*np.ones(len(q)),0*q[:,0]+.1]),.013,.0042,.5,0,4,(.002,.007),ruido=.12)))
  return O
def _boca():
  i=[v for b,e in(('oris01','tail'),('oris05','tail')) for v in SK['joints'][BO[b][e]]]; return REF[i][:,1].mean()
BOCA=_boca()

def tudo():
  sk=pele()
  calca('jeans',ank-.012,hip+.045,.007,.035,10000); bainha('jeans',PE[-1])
  calca('bermuda',knee-.01,hip+.045,.010,.05,8000,larga=.020); bainha('bermuda',PE[-1])
  saia('saia',knee-.03,hip+.075); bainha('saia',PE[-1])
  global COL
  _P=[];_N=[] # a parte de cima cai por fora da calça e da saia
  for p in PE:
    if 'm' in p and p['n'] in('jeans','bermuda','saia'): q=p['m']; a=np.where(q.R[:,1]>hip-.22)[0][::2]; n=nrm(q.P,q.T)[a]; _P.append(q.P[a]-n*.0075); _N.append(n)
  _P=np.concatenate([ex_P[_f]]+_P); _N=np.concatenate([ex_N[_f]]+_N); _v=~((np.abs(_P[:,0,0])<.065)&(_P[:,0,1]<hip+.075)&(_P[:,0,1]>hip-.2)); COL=colisor((_P[_v],_N[_v])) # sem o vão entre as pernas: ali o pano passa por cima
  camisa('camiseta',.62,hip-.095,-.016,.011,.03,vinco=.0058); bainha('camiseta',PE[-1]); gola_careca('gola_camiseta',PE[-2])
  t=[p for p in PE if p['n']=='camiseta'][0]; gola_polo('gola_polo',t)
  camisa('camisa',1.90,hip-.12,-.012,.010,.045,vinco=.0062,punho=0,alvo=9000); q=PE[-1]; bainha('camisa',q); gola_polo('gola_camisa',q,.034,.030,.043)
  camisa('moletom',1.34,hip-.06,-.022,.014,.05,vinco=.0085,eps=.009,punho=1,cintura=1,alvo=9000,dobra=.22); q=PE[-1]; punhos('moletom',q,.034,1); capuz('moletom',q)
  camisa('regata',.0,hip-.085,-.016,.010,.04,v=.55,cava=.122,alvo=6500); bainha('regata',PE[-1])
  camisa('blusa',.36,hip-.05,-.030,.005,.02,eps=.005,v=.35,solto=.4,vinco=.0036,alvo=7600); bainha('blusa',PE[-1])
  return sk
import os
if not os.environ.get("SO_FUNCOES"): SKN=tudo(); CAB=cabelos()
