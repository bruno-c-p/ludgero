# corpos humanos e vaca por SDF -> malha + pesos de esqueleto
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
B=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','legL','shinL','footL','legR','shinR','footR']
def human(fem=0,fat=0):
  sw=.178-.022*fem; hw=.085+.012*fem; J=dict(hips=(0,.96,0),spine=(0,1.08,0),chest=(0,1.26,0),neck=(0,1.475,-.012),head=(0,1.55,0))
  for s,q in((1,'L'),(-1,'R')):
    a=np.array([s*sw,1.425,-.01]); d=np.array([s*.62,-.785,0]);d/=np.linalg.norm(d); e=a+d*.285; w=e+d*.25
    J['arm'+q]=a;J['fore'+q]=e;J['hand'+q]=w;J['leg'+q]=(s*hw,.93,0);J['shin'+q]=(s*(hw+.012),.50,.008);J['foot'+q]=(s*(hw+.018),.085,-.02)
  J={k:np.array(v,float) for k,v in J.items()}; F=fat
  def torso(p):
    d=ell(p,(0,1.33,-.005),(.158-.018*fem,.17,.108)); d=su(d,ell(p,(0,1.14,.005+.03*F),(.132-.012*fem+.045*F,.17,.098+.07*F)),.09); d=su(d,ell(p,(0,.985,-.005),(.150+.012*fem+.02*F,.115,.112+.03*F)),.07)
    for s in(1,-1):
      d=su(d,cone(p,(0,1.45,-.01),(s*(sw-.01),1.425,-.01),.058,.062),.06)
      if fem: d=su(d,ell(p,(s*.066,1.30,.085),(.062,.06,.05)),.035)
      else: d=su(d,ell(p,(s*.07,1.335,.055),(.08,.06,.05)),.05)
      d=su(d,ell(p,(s*.066,.95,-.062),(.076,.085,.072)),.05)
    return d
  def shirt(p):
    d=torso(p)-.012-.006*nz(p,26); d=su(d,cone(p,(0,1.02,0),(0,.945,0),.128+.02*F,.135+.02*F)*1.0,.05)
    for q in 'LR': a,e=J['arm'+q],J['fore'+q]; d=su(d,cone(p,a,a+(e-a)*.55,.063-.008*fem+.006*F,.066-.01*fem+.006*F)-.004*nz(p,40),.035)
    d=np.maximum(d,.925-p[...,1]); d=ss(d,ell(p,(0,1.50,.0),(.066,.06,.07)),.012); return d
  def arms(p):
    d=9.
    for q in 'LR': a,e,w=J['arm'+q],J['fore'+q],J['hand'+q]; m=e+(w-e)*.3; x=cone(p,a,e,.052-.008*fem+.006*F,.041-.005*fem); x=su(x,cone(p,e,m,.041-.005*fem,.044-.007*fem),.02); x=su(x,cone(p,m,w,.043-.007*fem,.028-.003*fem),.02); d=np.minimum(d,x)
    return d
  def pants(p):
    d=np.maximum(ell(p,(0,.965,-.004),(.158+.012*fem+.02*F,.12,.12+.035*F)),p[...,1]-1.0)
    for s,q in((1,'L'),(-1,'R')):
      a,k,f=J['leg'+q],J['shin'+q],J['foot'+q]; x=cone(p,a+V(0,-.02,0),k,.092+.006*fem+.012*F,.063); x=su(x,ell(p,(s*(hw+.01),.76,.012),(.085,.16,.092)),.04); x=su(x,cone(p,k,k+(f-k)*.35,.062,.066),.03); x=su(x,cone(p,k+(f-k)*.3,f+V(0,-.005,0),.064,.056),.03); d=su(d,x-.0045*nz(p,33)*(1+1.2*np.exp(-((p[...,1]-.12)/.07)**2)),.03)
    return np.maximum(d,.055-p[...,1])
  def shoes(p):
    d=9.
    for q in 'LR': f=J['foot'+q]; c=f*V(1,0,1); s=np.sign(c[0]); x=cone(p,c+V(0,.05,-.035),c+V(s*.012,.038,.135),.043,.034); x=su(x,cone(p,c+V(0,.05,-.03),c+V(0,.10,-.012),.043,.046),.03); x=su(x,ell(p,c+V(s*.012,.036,.12),(.047,.036,.075)),.02); so=box(p,c+V(s*.006,.012,.045),(.046,.014,.138),.012); d=np.minimum(d,np.minimum(np.maximum(x,-p[...,1]+.01),so))
    return d
  def neck(p): return su(cone(p,(0,1.42,-.02),(0,1.56,-.002),.056-.008*fem+.008*F,.050-.007*fem+.006*F),ell(p,(0,1.43,-.01),(.10,.035,.06)),.03)
  hy=1.645
  def face(p):
    d=ell(p,(0,hy+.018,-.012),(.074,.092,.094)); d=su(d,ell(p,(0,hy-.045,.018),(.058-.005*fem+.01*F,.068,.066)),.04); d=su(d,ell(p,(0,hy-.098,.052),(.024-.004*fem,.018,.02)),.03)
    q=p.copy(); q[...,0]=np.abs(q[...,0]); d=su(d,ell(q,(.038,hy-.022,.058),(.024,.02,.022)),.025)
    d=su(d,cone(q,(.012,hy+.026,.078),(.046,hy+.022,.062),.010-.002*fem,.008),.014); d=ss(d,ell(q,(.031,hy+.004,.092),(.017,.012,.016)),.012)
    d=su(d,cone(p,(0,hy+.012,.08),(0,hy-.026,.104),.007,.0105),.010); d=su(d,ell(q,(.011,hy-.030,.092),(.0085,.007,.01)),.006)
    d=su(d,ell(p,(0,hy-.0555,.081),(.024,.0062+.0015*fem,.0125)),.004); d=su(d,ell(p,(0,hy-.067,.080),(.019,.0068+.0015*fem,.0115)),.004); d=ss(d,cone(q,(0,hy-.0612,.0945),(.022,hy-.0605,.084),.0016,.001),.003)
    ear=ss(ell(q,(.077,hy-.006,-.008),(.0105,.031,.019)),ell(q,(.086,hy-.002,-.004),(.007,.019,.011)),.005); return su(d,ear,.008)
  def eyes(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return np.linalg.norm(q-V(.0305,hy+.002,.0722),axis=-1)-.0122
  def hair(p):
    q=p.copy(); q[...,0]=np.abs(q[...,0]); d=ell(p,(0,hy+.026,-.018),(.084+.002*fem,.098,.101))-.004*nz(p,70)-.002*nz(p,150); cut=ell(p,(0,hy-.028,.082),(.068,.083,.07)); d=ss(d,cut,.012); lo=hy-(.055 if not fem else .3); d=np.maximum(d,lo-p[...,1])
    if fem: d=su(d,ss(ell(p,(0,hy-.09,-.066),(.085,.17,.052))-.004*nz(p,60),ell(p,(0,hy-.09,.05),(.09,.2,.075)),.02),.04)
    d=np.maximum(d,-(ell(q,(.078,hy-.004,-.004),(.018,.03,.02)))) ; return d
  def hand(p,q):
    w=J['hand'+q];e=J['fore'+q];s=1 if q=='L' else -1; d_=(w-e)/np.linalg.norm(w-e); z=V(0,0,1.); n=np.cross(d_,z)*s # n = dorso
    L=np.stack([(p-w)@d_,(p-w)@z,(p-w)@n],-1); d=cone(L,(-.03,0,0),(.02,0,0),.027,.025); d=su(d,ell(L,(.05,.002,0),(.05,.041,.017)),.02)
    for i,(y,l) in enumerate(((.030,.072),(.011,.082),(-.009,.077),(-.027,.060))): a=V(.082,y,0);m=a+V(l*.5,y*.1,-.006);t=a+V(l*.92,y*.1,-.022); d=su(d,np.minimum(cone(L,a,m,.0098,.0088),cone(L,m,t,.0088,.0072)),.006)
    d=su(d,np.minimum(cone(L,(.02,.028,-.004),(.055,.056,-.012),.0135,.0105),cone(L,(.055,.056,-.012),(.085,.064,-.02),.0105,.0082)),.012); return d
  parts=[]; add=lambda f,lo,hi,h,r: parts.append((*mesh(f,lo,hi,h),r))
  add(shirt,(-.42,.90,-.2-.05*F),(.42,1.52,.2+.1*F),.0145,1); add(arms,(-.56,1.0,-.09),(.56,1.45,.09),.0115,0); add(pants,(-.24,.05,-.2),(.24,1.02,.2),.0145,2); add(shoes,(-.17,-.01,-.11),(.17,.16,.2),.0095,3); add(neck,(-.13,1.38,-.1),(.13,1.58,.08),.011,0)
  add(face,(-.10,hy-.135,-.12),(.10,hy+.12,.13),.0052,0); add(eyes,(-.05,hy-.015,.055),(.05,hy+.02,.09),.0038,5); add(hair,(-.10,hy-(.09 if not fem else .3),-.14),(.10,hy+.135,.11),.0085 if not fem else .0095,4)
  for q in 'LR': w=J['hand'+q]; add(lambda p,q=q:hand(p,q),w-.15,w+.15,.0058,0)
  P=[];N=[];T=[];R=[];o=0
  for v,n,t,r in parts: P.append(v);N.append(n);T.append(t+o);R.append(np.full(len(v),r));o+=len(v)
  P=np.vstack(P);N=np.vstack(N);T=np.vstack(T);R=np.concatenate(R).astype(int)
  y=P[:,1]; ax=np.abs(P[:,0])
  hd=(R==0)&(y>hy-.14)&(ax<.1); R[hd&(np.abs(P[:,1]-(hy-.061))<.0125)&(ax<.024)&(P[:,2]>.083)]=7
  R[hd&(np.abs(y-(hy+.0285-.10*(ax-.03)**2*40*.1))<.0052)&(ax>.012)&(ax<.047)&(P[:,2]>.058)]=6
  R[(R==5)&(np.hypot(ax-.0305,y-hy-.003)<.0062)]=6; R[(R>=5)&(R<=6)&(P[:,2]>.06)&(ax<.047)&(np.linalg.norm(np.stack([ax-.0305,y-hy-.002,P[:,2]-.0722]),axis=0)<.0135)&((y>hy+.0062)|(y<hy-.0032))]=0
  for q in 'LR':
    a,e=J['fore'+q],J['hand'+q]; pr=(P-a)@(e-a)/((e-a)@(e-a)); m=(R==0)&(np.sign(P[:,0])==np.sign(a[0]))&(ax>.2)&(y<1.4)&(pr<.95); R[m]=8
  R[(R==2)&(y<.47)]=9; R[(R==3)&(y<.026)]=10
  # pesos: distância a segmentos de osso
  seg=dict(hips=((0,1.02,0),(0,.93,0)),spine=((0,1.06,0),(0,1.18,0)),chest=((0,1.24,0),(0,1.42,0)),neck=((0,1.47,-.01),(0,1.54,0)),head=((0,1.6,0),(0,1.72,0)))
  for q in 'LR':
    d=(J['hand'+q]-J['fore'+q])/.25; seg['arm'+q]=(J['arm'+q]+d*.03,J['fore'+q]);seg['fore'+q]=(J['fore'+q],J['hand'+q]);seg['hand'+q]=(J['hand'+q]+d*.02,J['hand'+q]+d*.16);seg['leg'+q]=(J['leg'+q]+V(0,-.05,0),J['shin'+q]);seg['shin'+q]=(J['shin'+q],J['foot'+q]);seg['foot'+q]=(J['foot'+q]+V(0,-.03,.02),J['foot'+q]+V(0,-.05,.13))
  D=np.stack([np.maximum(cone(P,*seg[b],0,0),1e-3) for b in B],1); rad=np.array([.14,.13,.15,.06,.1]+[.055,.045,.04]*2+[.09,.065,.05]*2); D=np.maximum(D/rad,.02); D[:,[13,16]]+=np.where(y>.13,2,0)[:,None]
  for i,b in enumerate(B):
    if b[-1] in 'LR' and b not in('hips',): D[np.sign(P[:,0])!=(1 if b[-1]=='L' else -1),i]+=3
  Wt=1/D**5; hm=(y>hy-.11)&(ax<.11)&(np.isin(R,[0,4,5,6,7])); Wt[hm]=0;Wt[hm,4]=1
  mm=hm&(R==4)&(y<hy-.09); Wt[mm]=0; k=np.clip((hy-.09-y[mm])/.12,0,1); Wt[mm,4]=1-k*.8; Wt[mm,2]=k*.8
  sh=np.isin(R,[3,10]); Wt[sh]=0; Wt[sh&(P[:,0]>0),13]=1; Wt[sh&(P[:,0]<0),16]=1
  I=np.argsort(-Wt,1)[:,:4]; w=np.take_along_axis(Wt,I,1); w/=w.sum(1,keepdims=True)
  ao=np.ones(len(P)); ao-=.35*np.exp(-((y-.9)/.06)**2)*np.exp(-(ax/.06)**2); ao[(R==0)&(y<1.53)&(y>1.4)&(P[:,2]>-.02)]*=.72; ao[hd&(np.hypot(ax-.031,y-hy-.006)<.018)]*=.78; ao[hd&(y>hy-.043)&(y<hy-.036)&(ax<.014)]*=.6
  return P,N,T,R,I,w,ao,[J[b].tolist() for b in B]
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
for nm,a,nt in(('m',(0,0),24000),('f',(1,0),24000),('g',(0,1),24000),('m1',(0,0),5200),('f1',(1,0),5200),('g1',(0,1),5200)):
  P,N,T,R,I,w,ao,J=human(*a); P,T,k=dec(P,T,nt); N,R,I,w,ao=N[k],R[k],I[k],w[k],ao[k]; print(nm,len(P),len(T),R.min(),R.max()); out[nm]=dict(n=len(P),t=int(T.size),p=put(P,'<f4'),nr=put(np.c_[N*127,ao*127],'i1'),r=put(R,'u1'),si=put(I,'u1'),sw=put(np.round(w*255),'u1'),ix=put(T,'<u2'),J=J)
v,n,t,r=cow(); v,t,k=dec(v,t,5000); n,r=n[k],r[k]; print('cow',len(v)); out['cow']=dict(n=len(v),t=int(t.size),p=put(v,'<f4'),nr=put(np.c_[n*127,np.full(len(v),127)],'i1'),r=put(r,'u1'),ix=put(t,'<u2')); import gzip
out['bones']=B; h=json.dumps(out).encode(); h+=b' '*(-len(h)%4); open('../../game/data/body.bin','wb').write(gzip.compress(struct.pack('<I',len(h))+h+bytes(blob),9))
