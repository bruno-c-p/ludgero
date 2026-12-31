# "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."
import gzip,json,struct,sys,numpy as np
from pathlib import Path
FILE=Path(__file__).resolve().parent.parent/'game/gente/gente.bin'; b_=gzip.decompress(FILE.read_bytes()); n_=struct.unpack('<I',b_[:4])[0]; J=json.loads(b_[4:4+n_]); BL=b_[4+n_:]
B=J['bones'];PA=J['pai'];NB=48
def qm(a,b): ax,ay,az,aw=np.moveaxis(np.asarray(a,float),-1,0);bx,by,bz,bw=np.moveaxis(np.asarray(b,float),-1,0); return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def qi(q): return np.asarray(q)*[-1,-1,-1,1]
def qr(q,v): v=np.broadcast_to(v,np.broadcast_shapes(np.shape(q)[:-1]+(3,),np.shape(v))); u=q[...,:3]; t=2*np.cross(np.broadcast_to(u,v.shape),v); return v+q[...,3:]*t+np.cross(np.broadcast_to(u,v.shape),t)
def ax(e,a): a=np.asarray(a,float); q=np.zeros(a.shape+(4,)); q[...,e]=np.sin(a/2); q[...,3]=np.cos(a/2); return q
def rotation_between(a,b): a=np.asarray(a,float)/np.linalg.norm(a);b=np.asarray(b,float)/np.linalg.norm(b); q=np.r_[np.cross(a,b),1+a@b]; return q/np.linalg.norm(q)
def nlerp(a,b,t): d=(a*b).sum(-1,keepdims=True); b=np.where(d<0,-b,b); r=a*(1-t)+b*t; return r/np.linalg.norm(r,axis=-1,keepdims=True)
def unpack_curve(o,n,c,e):
  u=np.frombuffer(BL,'u1',n*c*2,o); z=u[:n*c].astype(int)|(u[n*c:].astype(int)<<8); d=(z>>1)^-(z&1); return (np.cumsum(d.reshape(c,n),1).T)*e
AV=J['av'][6]; T=np.array(AV['T']); Q0=np.frombuffer(BL,'<f4',192,AV['Q']).reshape(48,4).astype(float)
def fk(R,Q,T=T):
  R=np.atleast_2d(R); n=len(Q); P=np.zeros((n,NB,3));W=np.zeros((n,NB,4))
  for i,p in enumerate(PA):
    if p<0: P[:,i]=R;W[:,i]=Q[:,i]
    else: P[:,i]=P[:,p]+qr(W[:,p],T[i]);W[:,i]=qm(W[:,p],Q[:,i])
  return P,W
P0,W0=[x[0] for x in fk(T[:1],Q0[None])]; HQ=P0[1,1]
def read_clip(name):
  c=J['cl'][name]; n=c['n']; q=unpack_curve(c['q'],n,NB*3,1/16000).reshape(n,NB,3); w=np.sqrt(np.clip(1-(q**2).sum(-1),0,1)); return np.concatenate([q,w[...,None]],-1),unpack_curve(c['r'],n,3,1/8000),c
def bvh(f):
  L=open(f).read().split('\n'); names=[];parents=[];offsets=[];channels=[];open_joints=[];ig=False
  for k,l in enumerate(L):
    t=l.split()
    if not t: continue
    if t[0] in('ROOT','JOINT'): names.append(t[1]);parents.append(open_joints[-1] if open_joints else -1);current=len(names)-1;ig=False
    elif t[0]=='End': current=-9
    elif t[0]=='{': open_joints.append(current)
    elif t[0]=='}': open_joints.pop()
    elif t[0]=='OFFSET' and current!=-9: offsets.append([float(x) for x in t[1:]])
    elif t[0]=='CHANNELS': channels.append(int(t[1]))
    elif t[0]=='MOTION': break
  D=np.loadtxt(L[k+3:]); return names,parents,np.array(offsets),D
BONE_MAP={'Pelvis':'Hips','Spine':'LowerBack','Spine1':'Spine','Spine2':'Spine1','Neck':'Neck1','Head':'Head','L Clavicle':'LeftShoulder','L UpperArm':'LeftArm','L Forearm':'LeftForeArm','L Hand':'LeftHand','R Clavicle':'RightShoulder','R UpperArm':'RightArm','R Forearm':'RightForeArm','R Hand':'RightHand','L Thigh':'LeftUpLeg','L Calf':'LeftLeg','L Foot':'LeftFoot','L Toe0':'LeftToeBase','R Thigh':'RightUpLeg','R Calf':'RightLeg','R Foot':'RightFoot','R Toe0':'RightToeBase'}
BONE_END={'UpperArm':'Forearm','Forearm':'Hand','Hand':'Finger2','Thigh':'Calf','Calf':'Foot'}
def retarget(f,start=1,end=None,fps=30,smoothing=0):
  names,parents,offsets,D=bvh(f); ref=D[0]; D=np.r_[ref[None],D[1:][start-1:end][::round(120/fps)]]
  n=len(D); W=np.zeros((n,len(names),4)); P=np.zeros((n,len(names),3)); a=np.radians(D[:,3:].reshape(n,-1,3))
  for i,p in enumerate(parents):
    q=qm(qm(ax(2,a[:,i,0]),ax(1,a[:,i,1])),ax(0,a[:,i,2]))
    if p<0: W[:,i]=q; P[:,i]=D[:,:3]
    else: W[:,i]=qm(W[:,p],q); P[:,i]=P[:,p]+qr(W[:,p],offsets[i])
  X={x:i for i,x in enumerate(names)}; G=qm(W,qi(W[:1]))
  height=P[0,X['LeftUpLeg'],1]-P[0,X['LeftFoot'],1]; sc=(P0[15,1]-P0[17,1])/height
  floor=P[1:,[X['LeftToeBase'],X['RightToeBase']],1]; 
  WT=np.tile(W0,(n,1,1))
  for i,nm in enumerate(B):
    if nm in BONE_MAP:
      k=nm[2:] if nm[:2] in('L ','R ') else None; A=np.array([0,0,0,1.])
      if k in BONE_END: target=B.index(nm[:2]+BONE_END[k]); s=1 if nm[0]=='L' else -1; A=rotation_between(P0[target]-P0[i],[0,-1,0] if k in('Thigh','Calf') else [s,0,0])
      if k=='Foot': A=np.array([0,0,0,1.])
      WT[:,i]=qm(G[:,X[BONE_MAP[nm]]],qm(A,W0[i]))
  WT[:,0]=qm(G[:,0],W0[0])
  Q=np.tile(Q0,(n,1,1))
  for i in range(23): Q[:,i]=WT[:,i] if PA[i]<0 else qm(qi(WT[:,PA[i]]),WT[:,i])
  m=(P[:,X['LeftUpLeg']]+P[:,X['RightUpLeg']])/2*sc; R=np.zeros((n,3)); p_,_=fk(R,Q); R=m-(p_[:,15]+p_[:,19])/2
  return R[1:],Q[1:]
def ground_clip(R,Q,pct=2,span=None):
  P,_=fk(R,Q); y=np.minimum(P[:,18,1]-P0[18,1],P[:,22,1]-P0[22,1]); y=np.minimum(y,np.minimum(P[:,17,1]-P0[17,1],P[:,21,1]-P0[21,1])); R=R.copy(); R[:,1]-=np.percentile(y if span is None else y[span[0]:span[1]],pct); return R
def face_forward(R,Q,k=0,heading=0.):
  P,_=fk(R[k][None],Q[k][None]); d=P[0,15]-P[0,19]; yaw=np.arctan2(-d[2],d[0])-heading; q=ax(1,-yaw); R=R-[R[k,0],0,R[k,2]]; R=qr(q,R); Q=Q.copy(); Q[:,0]=qm(q,Q[:,0]); return R,Q
from scipy.ndimage import gaussian_filter1d as smooth
SOLES=((17,P0[17,1]),(18,P0[18,1]),(21,P0[21,1]),(22,P0[22,1]))
def sole_height(R,Q): P=fk(R,Q)[0]; return np.min([P[:,i,1]-y for i,y in SOLES],0)
def smooth_rotations(Q,s):
  Q=Q.copy()
  for k in range(1,len(Q)): Q[k]=np.where((Q[k]*Q[k-1]).sum(-1,keepdims=True)<0,-Q[k],Q[k])
  Q=smooth(Q,s,axis=0,mode='nearest'); return Q/np.linalg.norm(Q,axis=-1,keepdims=True)
ACTS=[('socos','143_23',4,96,'standing'),('pulo','16_01',18,62,'air'),('salto','49_05',9,34,'air'),('costas','140_08',30,168,'lying'),('brucos','139_16',36,132,'lying'),('nada','126_10',201,260,'loop')]
RETIRED={'salto2','freia2'}
def build(folder,name,clip_id,i,f,style):
  R,Q=retarget(folder/f'{int(clip_id[:-3]):03d}/{clip_id}.bvh'); Q=smooth_rotations(Q,.6); R=smooth(R,.6,axis=0,mode='nearest')
  if style=='loop':
    m=8; w=np.linspace(0,1,m)[:,None]; q=Q[i:f].copy(); r=R[i:f].copy(); r-=np.linspace(0,1,f-i)[:,None]*(R[f]-R[i])
    for k in range(m): q[-m+k]=nlerp(Q[f-m+k],Q[i-m+k],w[k]); r[-m+k]=r[-m+k]*(1-w[k])+(R[i-m+k]-(R[i]-r[0]))*w[k]
    R,Q=face_forward(r,q); joints=fk(R,Q)[0]; d=(joints[:,6]-joints[:,1]).mean(0); g=ax(1,-np.arctan2(d[0],d[2])); R=qr(g,R); Q[:,0]=qm(g,Q[:,0]); R-=R.mean(0); return R,Q,None
  R,Q=R[i:f],Q[i:f]; R,Q=face_forward(R,Q,-1 if style=='lying' else 0); y=sole_height(R,Q)
  if style=='air': R[:,1]-=y
  elif style=='lying': R[:,1]-=np.median(y[-20:]); P=fk(R,Q)[0]; R[:,1]+=np.maximum(0,smooth(np.maximum(0,.055-P[:,1:23,1].min(1)),2)); m=.5*(P[-1,18]+P[-1,22]); R-=[m[0],0,m[2]]
  else: R[:,1]-=smooth(y,3,mode='nearest')
  d=None
  if name in('salto','pulo'):
    c=smooth(R[:,[0,2]],2.5,axis=0,mode='nearest'); R[:,[0,2]]-=c; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; d=(d-d[-1]).round(3).tolist()
  elif name=='socos': R[:,[0,2]]-=smooth(R[:,[0,2]],12,axis=0,mode='nearest')
  return R,Q,d
def planes(v,e):
  u=np.rint(np.asarray(v)/e).astype(int); d=np.diff(u,axis=0,prepend=0).T.ravel(); assert np.abs(d).max()<32768; z=(d<<1)^(d>>63); return (z&255).astype('u1').tobytes()+(z>>8).astype('u1').tobytes()
def pack(r,q):
  q=np.where(q[...,3:]<0,-q,q)[...,:3]; return planes(q.reshape(len(q),-1),1/16000),planes(r,1/8000)
def store(acts,loops={}):
  people=J['av'][-1]['Q']; late={k:c for k,c in J['cl'].items() if c['q']>people}; tail=[c['q'] for c in list(late.values())+J['ac']]; blob=bytearray(BL[:min(tail)]) if tail else bytearray(BL)
  size=lambda c,bones: (c['n']*bones*6,c['n']*6)
  old=lambda c,bones: (BL[c['q']:c['q']+size(c,bones)[0]],BL[c['r']:c['r']+size(c,bones)[1]])
  put=lambda c,parts: c.update(q=len(blob),r=len(blob)+len(parts[0])) or blob.extend(parts[0]+parts[1])
  kept=[(c,old(c,NB)) for k,c in late.items() if k not in loops]+[(a,old(a,23)) for a in J['ac'] if a['nome'] not in RETIRED and a['nome'] not in {n for n,*_ in acts}]
  for c,parts in kept: put(c,parts)
  for name,(r,q,about) in loops.items(): J['cl'][name]=dict(n=len(r),**about); put(J['cl'][name],pack(r,q))
  J['ac']=[a for a,_ in kept if 'nome' in a]
  for name,r,q,d in acts:
    a=dict(nome=name,n=len(r),fps=30,hq=round(float(HQ),4)); put(a,pack(r,q[:,:23])); J['ac'].append(a)
    if d: a['d']=d
  h=json.dumps(J,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+bytes(blob),9,mtime=0); print('gente.bin',FILE.stat().st_size,'->',len(z)); FILE.write_bytes(z)
if __name__=='__main__': p=Path(sys.argv[1]); store([(a[0],*build(p,*a)) for a in ACTS])
