# Movimentos de ação (soco, pulo, freada, levantar, nado) tirados da captura da CMU e postos no esqueleto do jogo, dentro de game/gente/gente.bin.
# uso: atos.py [pasta data/ do cmu-mocap em BVH, conversão de Bruce Hahne]        precisa de numpy e scipy. Roda depois de avatares.py e rosto.py; pode rodar de novo, troca os atos que já estavam.
# "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
import gzip,json,struct,sys,numpy as np
from pathlib import Path
ARQ=Path(__file__).resolve().parent.parent/'game/gente/gente.bin'; b_=gzip.decompress(ARQ.read_bytes()); n_=struct.unpack('<I',b_[:4])[0]; J=json.loads(b_[4:4+n_]); BL=b_[4+n_:]
B=J['bones'];PA=J['pai'];NB=48
def qm(a,b): ax,ay,az,aw=np.moveaxis(np.asarray(a,float),-1,0);bx,by,bz,bw=np.moveaxis(np.asarray(b,float),-1,0); return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def qi(q): return np.asarray(q)*[-1,-1,-1,1]
def qr(q,v): v=np.broadcast_to(v,np.broadcast_shapes(np.shape(q)[:-1]+(3,),np.shape(v))); u=q[...,:3]; t=2*np.cross(np.broadcast_to(u,v.shape),v); return v+q[...,3:]*t+np.cross(np.broadcast_to(u,v.shape),t)
def ax(e,a): a=np.asarray(a,float); q=np.zeros(a.shape+(4,)); q[...,e]=np.sin(a/2); q[...,3]=np.cos(a/2); return q
def entre(a,b): a=np.asarray(a,float)/np.linalg.norm(a);b=np.asarray(b,float)/np.linalg.norm(b); q=np.r_[np.cross(a,b),1+a@b]; return q/np.linalg.norm(q)
def nlerp(a,b,t): d=(a*b).sum(-1,keepdims=True); b=np.where(d<0,-b,b); r=a*(1-t)+b*t; return r/np.linalg.norm(r,axis=-1,keepdims=True)
def solta(o,n,c,e):
  u=np.frombuffer(BL,'u1',n*c*2,o); z=u[:n*c].astype(int)|(u[n*c:].astype(int)<<8); d=(z>>1)^-(z&1); return (np.cumsum(d.reshape(c,n),1).T)*e
AV=J['av'][6]; T=np.array(AV['T']); Q0=np.frombuffer(BL,'<f4',192,AV['Q']).reshape(48,4).astype(float)
def fk(R,Q,T=T):
  R=np.atleast_2d(R); n=len(Q); P=np.zeros((n,NB,3));W=np.zeros((n,NB,4))
  for i,p in enumerate(PA):
    if p<0: P[:,i]=R;W[:,i]=Q[:,i]
    else: P[:,i]=P[:,p]+qr(W[:,p],T[i]);W[:,i]=qm(W[:,p],Q[:,i])
  return P,W
P0,W0=[x[0] for x in fk(T[:1],Q0[None])]; HQ=P0[1,1]
def clipe(nome):
  c=J['cl'][nome]; n=c['n']; q=solta(c['q'],n,NB*3,1/16000).reshape(n,NB,3); w=np.sqrt(np.clip(1-(q**2).sum(-1),0,1)); return np.concatenate([q,w[...,None]],-1),solta(c['r'],n,3,1/8000),c
# ---- BVH ----
def bvh(f):
  L=open(f).read().split('\n'); nomes=[];pai=[];off=[];can=[];pil=[];ig=False
  for k,l in enumerate(L):
    t=l.split()
    if not t: continue
    if t[0] in('ROOT','JOINT'): nomes.append(t[1]);pai.append(pil[-1] if pil else -1);atual=len(nomes)-1;ig=False
    elif t[0]=='End': atual=-9
    elif t[0]=='{': pil.append(atual)
    elif t[0]=='}': pil.pop()
    elif t[0]=='OFFSET' and atual!=-9: off.append([float(x) for x in t[1:]])
    elif t[0]=='CHANNELS': can.append(int(t[1]))
    elif t[0]=='MOTION': break
  D=np.loadtxt(L[k+3:]); return nomes,pai,np.array(off),D
MAPA={'Pelvis':'Hips','Spine':'LowerBack','Spine1':'Spine','Spine2':'Spine1','Neck':'Neck1','Head':'Head','L Clavicle':'LeftShoulder','L UpperArm':'LeftArm','L Forearm':'LeftForeArm','L Hand':'LeftHand','R Clavicle':'RightShoulder','R UpperArm':'RightArm','R Forearm':'RightForeArm','R Hand':'RightHand','L Thigh':'LeftUpLeg','L Calf':'LeftLeg','L Foot':'LeftFoot','L Toe0':'LeftToeBase','R Thigh':'RightUpLeg','R Calf':'RightLeg','R Foot':'RightFoot','R Toe0':'RightToeBase'}
FIM={'UpperArm':'Forearm','Forearm':'Hand','Hand':'Finger2','Thigh':'Calf','Calf':'Foot'}
def passa(f,ini=1,fim=None,fps=30,suave=0):
  nomes,pai,off,D=bvh(f); ref=D[0]; D=np.r_[ref[None],D[1:][ini-1:fim][::round(120/fps)]]
  n=len(D); W=np.zeros((n,len(nomes),4)); P=np.zeros((n,len(nomes),3)); a=np.radians(D[:,3:].reshape(n,-1,3))
  for i,p in enumerate(pai):
    q=qm(qm(ax(2,a[:,i,0]),ax(1,a[:,i,1])),ax(0,a[:,i,2]))
    if p<0: W[:,i]=q; P[:,i]=D[:,:3]
    else: W[:,i]=qm(W[:,p],q); P[:,i]=P[:,p]+qr(W[:,p],off[i])
  X={x:i for i,x in enumerate(nomes)}; G=qm(W,qi(W[:1])) # giro desde o T
  # escala pela perna
  alt=P[0,X['LeftUpLeg'],1]-P[0,X['LeftFoot'],1]; sc=(P0[15,1]-P0[17,1])/alt
  chao=P[1:,[X['LeftToeBase'],X['RightToeBase']],1]; 
  WT=np.tile(W0,(n,1,1))
  for i,nm in enumerate(B):
    if nm in MAPA:
      k=nm[2:] if nm[:2] in('L ','R ') else None; A=np.array([0,0,0,1.])
      if k in FIM: alvo=B.index(nm[:2]+FIM[k]); s=1 if nm[0]=='L' else -1; A=entre(P0[alvo]-P0[i],[0,-1,0] if k in('Thigh','Calf') else [s,0,0])
      if k=='Foot': A=np.array([0,0,0,1.])
      WT[:,i]=qm(G[:,X[MAPA[nm]]],qm(A,W0[i]))
  WT[:,0]=qm(G[:,0],W0[0])
  Q=np.tile(Q0,(n,1,1))
  for i in range(23): Q[:,i]=WT[:,i] if PA[i]<0 else qm(qi(WT[:,PA[i]]),WT[:,i])
  # quadril: meio das coxas
  m=(P[:,X['LeftUpLeg']]+P[:,X['RightUpLeg']])/2*sc; R=np.zeros((n,3)); p_,_=fk(R,Q); R=m-(p_[:,15]+p_[:,19])/2
  return R[1:],Q[1:]
def assenta(R,Q,pct=2,faixa=None):
  P,_=fk(R,Q); y=np.minimum(P[:,18,1]-P0[18,1],P[:,22,1]-P0[22,1]); y=np.minimum(y,np.minimum(P[:,17,1]-P0[17,1],P[:,21,1]-P0[21,1])); R=R.copy(); R[:,1]-=np.percentile(y if faixa is None else y[faixa[0]:faixa[1]],pct); return R
def frente(R,Q,k=0,rumo=0.):
  # vira para +z no quadro k e põe a raiz em cima da origem
  P,_=fk(R[k][None],Q[k][None]); d=P[0,15]-P[0,19]; yaw=np.arctan2(-d[2],d[0])-rumo; q=ax(1,-yaw); R=R-[R[k,0],0,R[k,2]]; R=qr(q,R); Q=Q.copy(); Q[:,0]=qm(q,Q[:,0]); return R,Q
from scipy.ndimage import gaussian_filter1d as macio
SOLAS=((17,P0[17,1]),(18,P0[18,1]),(21,P0[21,1]),(22,P0[22,1]))
def sola(R,Q): P=fk(R,Q)[0]; return np.min([P[:,i,1]-y for i,y in SOLAS],0)
def liso(Q,s):  # tira o tremor da captura
  Q=Q.copy()
  for k in range(1,len(Q)): Q[k]=np.where((Q[k]*Q[k-1]).sum(-1,keepdims=True)<0,-Q[k],Q[k])
  Q=macio(Q,s,axis=0,mode='nearest'); return Q/np.linalg.norm(Q,axis=-1,keepdims=True)
# espelho: troca esquerda e direita, para o movimento começar com a outra perna
def espelha(R,Q):
  W=fk(R,Q)[1]; D=qm(W,qi(W0[None])); par=[B.index(('R' if n[0]=='L' else 'L')+n[1:]) if n[:2] in('L ','R ') else i for i,n in enumerate(B)]; D=D[:,par]*[1,-1,-1,1]; W=qm(D,W0[None])
  N=Q.copy()
  for i in range(23): N[:,i]=W[:,i] if PA[i]<0 else qm(qi(W[:,PA[i]]),W[:,i])
  return R*[-1,1,1],N
# nome, arquivo, primeiro e último quadro (a 30 por segundo) e o jeito: 'pe' os pés no chão, 'ar' tira a altura do salto (quem dá é o jogo), 'deita' termina de pé na origem, 'volta' fecha o ciclo
ATOS=[('socos','143_23',4,96,'pe'),('pulo','16_01',18,62,'ar'),('salto','127_25',6,42,'ar'),('freia','127_05',6,74,'pe'),('costas','140_08',30,168,'deita'),('brucos','139_16',36,132,'deita'),('nada','126_10',201,260,'volta')]
def faz(pasta,nome,arq,i,f,jeito):
  R,Q=passa(pasta/f'{int(arq[:-3]):03d}/{arq}.bvh'); Q=liso(Q,.6); R=macio(R,.6,axis=0,mode='nearest')
  if jeito=='volta':
    m=8; w=np.linspace(0,1,m)[:,None]; q=Q[i:f].copy(); r=R[i:f].copy(); r-=np.linspace(0,1,f-i)[:,None]*(R[f]-R[i])
    for k in range(m): q[-m+k]=nlerp(Q[f-m+k],Q[i-m+k],w[k]); r[-m+k]=r[-m+k]*(1-w[k])+(R[i-m+k]-(R[i]-r[0]))*w[k]
    R,Q=frente(r,q); eixo=fk(R,Q)[0]; d=(eixo[:,6]-eixo[:,1]).mean(0); g=ax(1,-np.arctan2(d[0],d[2])); R=qr(g,R); Q[:,0]=qm(g,Q[:,0]); R-=R.mean(0); return R,Q,None
  R,Q=R[i:f],Q[i:f]; R,Q=frente(R,Q,-1 if jeito=='deita' else 0) if nome!='freia' else frente(R,Q,-1); y=sola(R,Q)
  if jeito=='ar': R[:,1]-=y
  elif jeito=='deita': R[:,1]-=np.median(y[-20:]); P=fk(R,Q)[0]; R[:,1]+=np.maximum(0,macio(np.maximum(0,.055-P[:,1:23,1].min(1)),2)); m=.5*(P[-1,18]+P[-1,22]); R-=[m[0],0,m[2]]
  else: R[:,1]-=macio(y,3,mode='nearest')
  d=None
  if nome in('salto','freia','pulo'):  # o caminho vai à parte: no jogo quem anda é a física
    c=macio(R[:,[0,2]],2.5,axis=0,mode='nearest'); R[:,[0,2]]-=c; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; d=(d-d[-1]).round(3).tolist()
  elif nome=='socos': R[:,[0,2]]-=macio(R[:,[0,2]],12,axis=0,mode='nearest')
  return R,Q,d
def planos(v,e):
  u=np.rint(np.asarray(v)/e).astype(int); d=np.diff(u,axis=0,prepend=0).T.ravel(); assert np.abs(d).max()<32768; z=(d<<1)^(d>>63); return (z&255).astype('u1').tobytes()+(z>>8).astype('u1').tobytes()
def grava(L):
  fim=min([a['q'] for a in J['ac']]) if 'ac' in J else len(BL); blob=bytearray(BL[:fim]); J['ac']=[]
  for nome,R,Q,d in L:
    q=np.where(Q[:,:23,3:]<0,-Q[:,:23],Q[:,:23])[...,:3]; a=dict(nome=nome,n=len(R),fps=30,hq=round(float(HQ),4)); a['q']=len(blob); blob+=planos(q.reshape(len(R),-1),1/16000); a['r']=len(blob); blob+=planos(R,1/8000)
    if d: a['d']=d
    J['ac'].append(a)
  h=json.dumps(J,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+bytes(blob),9,mtime=0); print('gente.bin',ARQ.stat().st_size,'->',len(z)); ARQ.write_bytes(z)
if __name__=='__main__': p=Path(sys.argv[1]); L=[(a[0],*faz(p,*a)) for a in ATOS]; L+=[(n+'2',*espelha(R,Q),d) for n,R,Q,d in L if n in('salto','freia')]; grava(L)
