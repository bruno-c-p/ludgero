# corpos humanos a partir da malha base do MakeHuman (CC0): roupa, cabelo, calçado, rosto e pesos nos 17 ossos do jogo
import numpy as np,json,gzip
from pathlib import Path
from skimage.measure import marching_cubes
M=Path(__file__).resolve().parent/'raw/makehuman'
rd=lambda n:gzip.open(M/(n+'.gz'),'rt').read()
B=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR']
SKIN,SHIRT,PANTS,SHOE,HAIR,WHITE,DARK,LIP,SLEEVE,LOWER,SOLE,SHIN=range(12)
V0=[];Q=[];g=''
for l in rd('base.obj').splitlines():
  if l.startswith('v '): V0.append([float(x) for x in l.split()[1:4]])
  elif l.startswith('g '): g=l[2:].strip()
  elif l.startswith('f ') and g in('body','helper-l-eye','helper-r-eye'): Q.append((g,[int(x.split('/')[0])-1 for x in l.split()[1:]]))
V0=np.array(V0); tri=lambda G:np.array([t for g,q in Q if g in G for t in([q[:3],[q[0],q[2],q[3]]] if len(q)==4 else [q])])
TB=tri(('body',)); EY=[np.unique(tri((g,))) for g in('helper-l-eye','helper-r-eye')]
SK=json.loads(rd('default.mhskel'))
def bone(b):
  s={'L':'L','R':'R'}.get(b[-1],'')
  while b:
    n=b.split('.')[0]
    for a,r in(('upperarm','arm'),('lowerarm','fore'),('wrist','hand'),('upperleg','leg'),('lowerleg','shin'),('foot','foot')):
      if n.startswith(a): return r+s
    if n=='head': return 'head'
    if n.startswith('neck'): return 'neck'
    if n in('spine01','spine02','clavicle','shoulder01'): return 'chest'
    if n in('spine03','spine04'): return 'spine'
    if n in('spine05','root','pelvis'): return 'hips'
    b=SK['bones'][b]['parent']
W0=np.zeros((len(V0),17))
for b,l in json.loads(rd('default_weights.mhw'))['weights'].items():
  l=np.array(l); np.add.at(W0[:,B.index(bone(b))],l[:,0].astype(int),l[:,1])
W0/=np.maximum(W0.sum(1,keepdims=True),1e-9)
def tgt(n):
  d=np.zeros_like(V0)
  for l in rd(n).splitlines():
    if l and l[0]!='#': a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
  return d
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def rot(a,b):
  a,b=unit(a),unit(b); v=np.cross(a,b); K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+a@b)
def nrm(P,T): c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); n=np.zeros_like(P); [np.add.at(n,T[:,i],c) for i in range(3)]; return unit(n)
step=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def nz(p,f): return (np.sin(p[...,0]*f+1.3*np.sin(p[...,1]*f*.7))+np.sin(p[...,1]*f*1.1+p[...,2]*f*.9)+np.sin(p[...,2]*f*1.3+p[...,0]*f*.6))/3
class Me: # malha com atributos por vértice (A) que são interpolados ao cortar e dividir
  def __init__(s,P,T,A): s.P,s.T,s.A=P,T,A; s.pack()
  def pack(s): u,i=np.unique(s.T,return_inverse=True); s.P,s.A,s.T=s.P[u],s.A[u],i.reshape(-1,3); return s
  def mids(s,E,t): a,b=E[:,0],E[:,1]; t=t[:,None]; return s.P[a]*(1-t)+s.P[b]*t,s.A[a]*(1-t)+s.A[b]*t
  def sub(s,mask=None):
    T=s.T; m=np.ones(len(T),bool) if mask is None else mask; E=np.sort(np.vstack([T[m][:,[0,1]],T[m][:,[1,2]],T[m][:,[2,0]]]),1); U=np.unique(E,axis=0); n=len(s.P); p,a=s.mids(U,np.full(len(U),.5)); D={(x,y):n+i for i,(x,y) in enumerate(U.tolist())}
    O=[]
    for t in T.tolist():
      k=[D.get((min(t[i],t[(i+1)%3]),max(t[i],t[(i+1)%3]))) for i in range(3)]; c=sum(x is not None for x in k)
      if c==0: O.append(t)
      elif c==3: O+=[[t[0],k[0],k[2]],[k[0],t[1],k[1]],[k[2],k[1],t[2]],k]
      else:
        r=next(i for i in range(3) if k[i] is not None and (c==1 or k[i-1] is None)); t=t[r:]+t[:r]; k=k[r:]+k[:r]
        O+=[[t[0],k[0],t[2]],[k[0],t[1],t[2]]] if c==1 else [[k[0],t[1],k[1]],[t[0],k[0],k[1]],[t[0],k[1],t[2]]]
    s.P=np.vstack([s.P,p]);s.A=np.vstack([s.A,a]);s.T=np.array(O); return s
  def clip(s,f): # mantém f>0
    T=s.T; E=np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1); E=np.unique(E,axis=0); E=E[(f[E[:,0]]>0)!=(f[E[:,1]]>0)]; n=len(s.P); D={(x,y):n+i for i,(x,y) in enumerate(E.tolist())}
    p,a=s.mids(E,f[E[:,0]]/(f[E[:,0]]-f[E[:,1]])) if len(E) else (s.P[:0],s.A[:0]); O=[]
    for t in T.tolist():
      o=[]
      for i in range(3):
        x,y=t[i],t[(i+1)%3]
        if f[x]>0:o.append(x)
        if (f[x]>0)!=(f[y]>0): o.append(D[(min(x,y),max(x,y))])
      O+=[[o[0],o[i],o[i+1]] for i in range(1,len(o)-1)]
    return Me(np.vstack([s.P,p]),np.array(O).reshape(-1,3),np.vstack([s.A,a]))
  def edge(s): # laços de borda orientados
    E=np.vstack([s.T[:,[0,1]],s.T[:,[1,2]],s.T[:,[2,0]]]); k=set(map(tuple,E.tolist())); return np.array([e for e in E.tolist() if (e[1],e[0]) not in k],int).reshape(-1,2)
  def smooth(s,n,l=.5,fix=None,ax=(1,1,1)):
    E=np.unique(np.sort(np.vstack([s.T[:,[0,1]],s.T[:,[1,2]],s.T[:,[2,0]]]),1),axis=0); be=s.edge(); bv=np.zeros(len(s.P),bool); bv[be.ravel()]=1; E=E[~(bv[E[:,0]]|bv[E[:,1]])]
    E=np.vstack([E,E[:,::-1]]); I=np.unique(np.sort(np.vstack([s.T[:,[0,1]],s.T[:,[1,2]],s.T[:,[2,0]]]),1),axis=0); I=I[bv[I[:,0]]!=bv[I[:,1]]]; I=np.where(bv[I[:,:1]],I[:,::-1],I); E=np.vstack([E,I,be,be[:,::-1]]) if len(be) else np.vstack([E,I])
    d=np.bincount(E[:,0],minlength=len(s.P))[:,None]
    for _ in range(n):
      a=np.zeros_like(s.P); np.add.at(a,E[:,0],s.P[E[:,1]]); d_=np.where(d>0,a/np.maximum(d,1)-s.P,0)*l*np.array(ax); s.P=s.P+(d_ if fix is None else d_*fix[:,None])
    return s
  def hem(s,dep,up=None): # vira a borda para dentro: dá espessura à roupa
    e=s.edge(); 
    if not len(e): return s
    N=nrm(s.P,s.T); b=np.unique(e); m={v:len(s.P)+i for i,v in enumerate(b.tolist())}; s.P=np.vstack([s.P,s.P[b]-N[b]*dep]); s.A=np.vstack([s.A,s.A[b]]); s.T=np.vstack([s.T]+[np.array([[y,x,m[x]],[y,m[x],m[y]]]) for x,y in e.tolist()]); return s
def field(f,lo,hi,h):
  g=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; P=np.stack(np.meshgrid(*g,indexing='ij'),-1); v,t,_,_=marching_cubes(f(P),0,spacing=(h,)*3); v=v+np.array(lo); 
  c=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); m=v[t].mean(1); up=f(m+unit(c)*.002)>f(m-unit(c)*.002); return v,np.where(up[:,None],t,t[:,::-1])
def ell(p,c,r): q=(p-np.array(c))/r; k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/np.array(r),axis=-1)+1e-9; return k*(k-1)/g
def cone(p,a,b,ra,rb): a=np.array(a,float);ab=np.array(b,float)-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def human(fem=0,fat=0):
  V=V0+tgt('caucasian-female-young.target' if fem else 'caucasian-male-young.target')
  if fat: V=V+.62*tgt('universal-male-young-averagemuscle-maxweight.target')
  V=V/10; jt=lambda b,e='head':V[SK['joints'][SK['bones'][b][e]]].mean(0)
  J=dict(hips=jt('spine05'),spine=jt('spine04'),chest=jt('spine02'),neck=jt('neck01'),head=jt('head'))
  for q in 'LR':
    for a,b in(('arm','upperarm01'),('fore','lowerarm01'),('hand','wrist'),('leg','upperleg01'),('shin','lowerleg01'),('foot','foot')): J[a+q]=jt(b+'.'+q)
  # pose de descanso do jogo: braço e antebraço em linha, pernas retas
  R=[np.eye(3)]*17; t=[np.zeros(3)]*17; J2=dict(J)
  for s,q in((1,'L'),(-1,'R')):
    d=unit(np.array([s*.62,-.785,0])); l=unit(np.array([s*.035,-1,0.]))
    for ch,dr in((('arm','fore','hand'),d),(('leg','shin','foot'),l)):
      p=J[ch[0]+q]
      for i,c in enumerate(ch):
        k=B.index(c+q); J2[c+q]=p
        if i<2: r=rot(J[ch[i+1]+q]-J[c+q],dr)
        elif c=='foot': r=np.eye(3); f=jt('foot.'+q,'tail')-jt('foot.'+q); an=np.arctan2(f[0],f[2])-s*.12; r=np.array([[np.cos(-an),0,np.sin(-an)],[0,1,0],[-np.sin(-an),0,np.cos(-an)]])
        R[k]=r; t[k]=p-r@J[c+q]
        if i<2: p=p+dr*np.linalg.norm(J[ch[i+1]+q]-J[c+q])
  X=np.einsum('vb,bij,vj->vi',W0,np.array(R),V)+W0@np.array(t); J=J2
  b=np.unique(TB); y0,y1=X[b,1].min(),X[b,1].max(); H=(1.66 if fem else 1.75)-.022; k=H/(y1-y0); mv=np.array([0,-y0,0]); X=(X+mv)*k+[0,.022,0]; J={a:(v+mv)*k+[0,.022,0] for a,v in J.items()}
  zc=(J['legL'][2]+J['legR'][2])/2; X[:,2]-=zc; J={a:v-[0,0,zc] for a,v in J.items()}
  eye=[X[e] for e in EY]; ec=[(e.min(0)+e.max(0))/2 for e in eye]; er=(eye[0][:,1].max()-eye[0][:,1].min())/2; ey=ec[0][1]; ex=abs(ec[0][0]); ez=ec[0][2]; J['head']=np.array([0,ey-.095,J['head'][2]])
  body=Me(X.copy(),TB,np.c_[W0,np.arange(len(X))]); WI=lambda m:m.A[:,:17]
  arm=lambda m:np.isin(np.arange(17),[5,6,7,8,9,10])@WI(m).T; head=lambda m:WI(m)[:,4]
  def at(m): # distância ao longo do braço
    s=np.where(m.P[:,0]>0,1,-1); o=np.where(s[:,None]>0,J['armL'],J['armR']); L=np.linalg.norm(J['foreL']-J['armL']); return ((m.P-o)*np.c_[s*.62,-.785*np.ones(len(s)),0*s]).sum(1)/L
  hip=J['legL'][1]; knee=J['shinL'][1]; ank=J['footL'][1]; nk=J['neck'][1]; Ln=np.linalg.norm
  colar=lambda m,o:nk+o-.62*(m.P[:,2]-J['neck'][2])-m.P[:,1]+.0*m.P[:,0]
  parts=[]
  def add(m,r,ao=1.,N=None): N=nrm(m.P,m.T) if N is None else N; parts.append((m.P,N,m.T,np.broadcast_to(r,len(m.P)).astype(int).copy(),WI(m),np.broadcast_to(ao,len(m.P)).copy()))
  def roupa(m,off,it,fold,mn=.0075):
    P0,N0=m.P.copy(),nrm(m.P,m.T); m.P=m.P+N0*off(m)[:,None]; m.smooth(it); d=((m.P-P0)*N0).sum(1); m.P+=N0*np.maximum(mn-d,0)[:,None]; m.smooth(2,.4); m.sub(); N=nrm(m.P,m.T); m.P+=N*fold(m)[:,None]; return m
  BN=nrm(body.P,body.T)
  # camiseta
  hem=hip-.085; w=arm(body); a=at(body); f=np.minimum(np.where(w>.3,.62-a,9),np.minimum(np.where(w>.3,9,body.P[:,1]-hem),np.where(head(body)>.5,-1,colar(body,-.020))))
  sh=body.clip(f); sh=roupa(sh,lambda m:.010+.020*(1-step(hip-.02,hip+.26,m.P[:,1]))*(arm(m)<.3)+.011*step(.1,.6,at(m))*(arm(m)>.3),14,lambda m:.0028*np.sin(m.P[:,1]*70+5*m.P[:,0]*np.sign(m.P[:,2])*4+2*nz(m.P,11))*(1-step(hip+.02,hip+.24,m.P[:,1]))*(arm(m)<.3)+.0028*nz(m.P,21)+.003*np.sin(at(m)*30+m.P[:,2]*25)*(arm(m)>.3)*step(.05,.25,at(m)))
  ao=1-.4*np.exp(-((at(sh)-.12)/.16)**2)*(arm(sh)>.25)*(arm(sh)<.75)*(sh.P[:,1]<J['armL'][1]-.03); sh.hem(.010); add(sh,SHIRT,np.r_[ao,np.full(len(sh.P)-len(ao),.45)])
  # manga comprida (só aparece com roupa de frio)
  f=np.where(w>.3,np.minimum(a-.48,1.86-a),-1); sl=roupa(body.clip(f),lambda m:.009+.004*np.exp(-((at(m)-1.75)/.2)**2),6,lambda m:.0035*np.sin(at(m)*38+m.P[:,2]*40)*(.4+np.exp(-((at(m)-1.)/.2)**2)+np.exp(-((at(m)-1.75)/.15)**2))); n=len(sl.P); sl.hem(.007); add(sl,SLEEVE,np.r_[np.ones(n),np.full(len(sl.P)-n,.5)])
  # calça: parte de cima (também é a bermuda) e canela
  def perna(lo,hi,r):
    f=np.where(w>.3,-1,np.minimum(body.P[:,1]-lo,hi-body.P[:,1])); m=roupa(body.clip(f),lambda m:.004+.004*(1-step(hip-.12,hip-.05,m.P[:,1]))+(.016 if r==PANTS else .010)*(1-step(knee,hip-.10,m.P[:,1]))+(0 if r==PANTS else (.010 if not fem else .004)*(1-step(ank,knee-.06,m.P[:,1]))),14,lambda m:.0025*nz(m.P,19)+.004*np.sin(m.P[:,1]*85+m.P[:,0]*30+2*nz(m.P,13))*(np.exp(-((m.P[:,1]-ank-.05)/.07)**2)+.5*np.exp(-((m.P[:,1]-knee)/.06)**2)+.45*np.exp(-((m.P[:,1]-hip+.07)/.05)**2)))
    n=len(m.P); ao=1-.45*np.exp(-((m.P[:,1]-hip+.06)/.07)**2)*np.exp(-(m.P[:,0]/.05)**2); m.hem(.010); add(m,r,np.r_[ao,np.full(len(m.P)-n,.4)])
  perna(knee-.03,hip-.02,PANTS); perna(ank-.045,hip-.02,LOWER)
  # pele: cabeça, pescoço, braços, mãos; canela só de bermuda
  c=body.clip(np.where((w>.3),a-.50,np.where(head(body)>.5,1,np.where(body.P[:,1]>nk-.2,-colar(body,-.020)+.035,-1))))
  face=lambda m:(np.abs(m.P[:,0])<.055)&(m.P[:,2]>ez-.03)&(m.P[:,1]>ey-.085)&(m.P[:,1]<ey+.05); c.sub(face(c)[c.T].all(1))
  p=c.P; N=nrm(p,c.T); ax=np.abs(p[:,0]); r=np.zeros(len(p),int); mo=np.mean([jt('oris01','tail')[1],jt('oris05','tail')[1]]); my=(mo+mv[1])*k+.022
  fr=p[:,2]>ez-.012; u=ax/.0265; dy=p[:,1]-my; r[fr&(u<1)&(dy<.0085*np.maximum(1-u**2,0)**.6)&(dy>-.0105*np.maximum(1-u**2,0)**.6)&(p[:,1]<ey-.05)]=LIP
  bu=(ax-ex)/.024; by=ey+.0225+.0022*(1-(bu-.25)**2)-.002*step(.4,1,bu); r[fr&(bu>-.72)&(bu<1)&(np.abs(p[:,1]-by)<(.0036-.0015*fem)*(1.05-.5*step(0,1,bu)))]=HAIR
  de=np.hypot((ax-ex)/1.35,p[:,1]-ey); ao=1-.30*np.exp(-(de/.012)**2)*fr*(head(c)>.5); ao*=1-.35*np.exp(-((p[:,1]-(ey-.118))/.022)**2)*(p[:,2]<ez-.02)*(p[:,2]>0)*(ax<.06); r[fr&(np.abs(de-.0118)<.0016+.0006*fem)&(p[:,1]>ey+.001)&(N[:,2]>-.3)]=DARK if fem else 0; ao[arm(c)>.3]=1
  if not fem: ao*=1-.13*step(ey-.045,ey-.075,p[:,1])*fr*(head(c)>.5)*(r!=LIP)
  add(c,r,ao,N)
  s=body.clip(np.where(w>.3,-1,np.minimum(knee+.05-body.P[:,1],body.P[:,1]-.05))); add(s,SHIN)
  # olhos
  for e in ec:
    th=np.linspace(0,1.45,11); ph=np.arange(18)/18*2*np.pi; P=np.vstack([[0,0,1]]+[[np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)] for a in th[1:] for b in ph]); T=[[0,1+i,1+(i+1)%18] for i in range(18)]
    for j in range(9):
      for i in range(18): x,y=1+j*18+i,1+j*18+(i+1)%18; T+=[[x,x+18,y+18],[x,y+18,y]]
    A=np.zeros((len(P),18)); A[:,4]=1; an=np.arccos(np.clip(P[:,2],-1,1)); m=Me.__new__(Me); m.P,m.T,m.A=P*er+e,np.array(T),A; add(m,np.where(an<.47,DARK,WHITE),np.where(an<.47,1.,.9-.25*step(.6,1.2,an)),P)
  # cabelo
  h=body.clip(np.where((head(body)>.5)&(body.P[:,1]>ey-.12),1.,-1)); hc=np.array([0,ey+.02,ez-.075]); h.sub()
  q=h.P-hc; th=np.abs(np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]))); ln=np.interp(th,[0,25,45,58,68,76,84,100,118,135,180],[.062,.066,.058,.045,.024,.014,.030,.036,-.012,-.050,-.075 if not fem else -.06])
  f=h.P[:,1]-ey-ln+.0025*nz(h.P,160); f=np.where((np.abs(q[:,0])>.0775)&(h.P[:,1]<ey+.032),-.01,f)
  h.A=np.c_[h.A,f]; h=h.clip(f); d=h.A[:,-1]; N=nrm(h.P,h.T); top=step(ey+.03,ey+.1,h.P[:,1]); h.P=h.P+N*((.0015+(.0075+.010*top if not fem else .009+.004*top)*step(0,.03,d)))[:,None]; h.smooth(5,.5,step(.004,.02,d)); N=nrm(h.P,h.T); hp=h.P-hc; an=np.arctan2(hp[:,0],hp[:,1]+.02); h.P+=N*(.0022*np.sin(an*38+3*nz(h.P,30))*step(.004,.03,d))[:,None]; h.A=h.A[:,:18]; h.hem(.004); add(h,HAIR,.75+.25*step(-.05,.08,h.P[:,1]-ey))
  if fem:
    z=h.P[:,2].min(); g=lambda p:su(su(ell(p,(0,ey+.035,z-.012),(.026,.026,.026)),cone(p,(0,ey+.03,z-.03),(0,ey-.05,z-.045),.022,.030),.02),cone(p,(0,ey-.05,z-.045),(0,ey-.20,z-.018),.030,.008),.03)-.0025*np.sin(np.arctan2(p[...,0],p[...,2]-z+.03)*9+p[...,1]*20)
    P,T=field(g,(-.06,ey-.24,z-.1),(.06,ey+.08,z+.04),.007); A=np.zeros((len(P),18)); kk=step(ey-.02,ey-.2,P[:,1])*.6; A[:,4]=1-kk; A[:,2]=kk; add(Me(P,T,A),HAIR,.85)
  # tênis
  for s_,q in((1,'L'),(-1,'R')):
    fv=body.P[(WI(body)[:,B.index('foot'+q)]>.5)&(body.P[:,1]<ank)]; an=s_*.12; ca,sa=np.cos(an),np.sin(an); o=J['foot'+q]*[1,0,1]; loc=lambda p:np.stack([(p[...,0]-o[0])*ca-(p[...,2]-o[2])*sa,p[...,1],(p[...,0]-o[0])*sa+(p[...,2]-o[2])*ca],-1)
    L=loc(fv); z0,z1=L[:,2].min()-.010,L[:,2].max()+.012; cx=np.median(L[L[:,2]>z1-.09,0]); hx=np.median(L[L[:,2]<z0+.05,0]); wd=(L[:,0].max()-L[:,0].min())/2+.006
    def up(p):
      x=ell(p,(hx,.045,z0+.042),(.036,.060,.042)); x=su(x,ell(p,((hx+cx)/2,.045,(z0+z1)/2),(.038,.050,.095)),.03); x=su(x,ell(p,(cx,.034,z1-.072),(wd,.036,.072)),.025); x=su(x,cone(p,(hx,.05,z0+.05),(hx,ank+.012,z0+.052),.040,.040),.025); x=su(x,cone(p,((hx+cx)/2,.075,z0+.085),(cx,.048,z1-.09),.026,.022),.02); return x
    pl=lambda p:up(np.stack([p[...,0],np.full(p.shape[:-1],.036),p[...,2]],-1))-.0035
    cad=lambda p:np.maximum(up(p),.024-p[...,1]); sol=lambda p:np.maximum(pl(p),np.abs(p[...,1]-.0145-.005*step(z1-.05,z1,p[...,2]))-.0135)
    for fn,r_,h_ in((cad,SHOE,.0068),(sol,SOLE,.0068)):
      P,T=field(lambda p:fn(p),(-.09,-.008,z0-.02),(.09,ank+.07,z1+.02),h_)
      G=np.stack([P[:,0]*ca+P[:,2]*sa+o[0],P[:,1],-P[:,0]*sa+P[:,2]*ca+o[2]],-1); A=np.zeros((len(P),18)); A[:,B.index('foot'+q)]=1; m=Me(G,T,A); m.smooth(3,.4); add(m,r_)
  return parts,[J[b].tolist() for b in B]
