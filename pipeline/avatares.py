# People of the game: reads the Rocketbox avatars and motions (GLB, MIT) and writes game/gente/ (mesh, skeleton, clips and one atlas per person).
import numpy as np,struct,json,sys,io,base64,gzip,subprocess,tempfile,os
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,gaussian_filter,binary_opening,binary_dilation,binary_fill_holes,grey_opening
HERE=Path(__file__).resolve().parent; SRC=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/work/mat/gente'); OUT=HERE.parent/'game/gente'; OUT.mkdir(exist_ok=True)
NS=['Female_Adult_01','Female_Adult_02','Female_Adult_05','Female_Adult_08','Female_Adult_13','Female_Adult_17','Male_Adult_01','Male_Adult_02','Male_Adult_03','Male_Adult_08','Male_Adult_11','Male_Adult_13','Male_Adult_14','Male_Adult_16','Male_Adult_20']
SKIN=dict(zip(NS,['mbt','mpe','m','mbt','mbt','mbte','mbp','m','m','mb','mb','m','m','mb','mb']))
B=['','Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','L Toe0','R Thigh','R Calf','R Foot','R Toe0','LEye','REye','LEyeBlinkTop','REyeBlinkTop','MJaw']
B+=[f'{s} Finger{f}{k}' for s in 'LR' for f in range(5) for k in('','1')]; NB=len(B); IB={('Bip01 '+b).strip():i for i,b in enumerate(B)}
class Glb:
  def __init__(s,f): b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.b=b[28+n:]; s.parents={c:i for i,n in enumerate(s.j['nodes']) for c in n.get('children',[])}; s.by_name={n['name']:i for i,n in enumerate(s.j['nodes'])}
  def bv(s,i): v=s.j['bufferViews'][i];o=v.get('byteOffset',0);return s.b[o:o+v['byteLength']],v.get('byteStride')
  def acc(s,i):
    a=s.j['accessors'][i];d,st=s.bv(a['bufferView']);t=np.dtype({5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']]);c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];n=a['count'];o=a.get('byteOffset',0);w=t.itemsize*c;st=st or w
    r=np.ndarray((n,c),t,d,o,(st,t.itemsize)).copy(); return r.astype(float)/np.iinfo(t).max if a.get('normalized') else r
def qmul(a,b): ax,ay,az,aw=np.moveaxis(np.asarray(a,float),-1,0);bx,by,bz,bw=np.moveaxis(np.asarray(b,float),-1,0); return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
def qrot(q,v): u=q[...,:3];t=2*np.cross(u,v);return v+q[...,3:]*t+np.cross(u,t)
def qmat(q): return np.stack([qrot(q,np.broadcast_to(e,q.shape[:-1]+(3,))) for e in np.eye(3)],-1)
def slerp(a,b,t):
  d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);d=np.abs(d).clip(0,1);h=np.arccos(d);s=np.sin(h);t=np.asarray(t,float);t=t[...,None] if t.ndim else t
  r=np.where(s<1e-5,a+(b-a)*t,(np.sin((1-t)*h)*a+np.sin(t*h)*b)/np.where(s<1e-5,1,s)); return r/np.linalg.norm(r,axis=-1,keepdims=True)
def without_print(im):
  a=np.asarray(im.convert('RGB')).astype(float).copy(); J=np.s_[500:800,410:620]; c=a[J].copy(); g=c.mean(-1); m=gaussian_filter(g-gaussian_filter(grey_opening(gaussian_filter(g,1),41),14),1.5)>9; d=np.zeros_like(m); d[31:242,21:190]=1; m=binary_fill_holes(binary_dilation(m&d,iterations=5)); w=(~m).astype(float); o=np.zeros_like(c)
  blur=lambda x,s: np.dstack([gaussian_filter(x[...,k],s) for k in range(3)])
  for s in(24,10,5): ww=gaussian_filter(w,s); q=blur(c*w[...,None],s)/np.maximum(ww,1e-6)[...,None]; t=np.clip(ww*6,0,1)[...,None]; o=q if s==24 else o*(1-t)+q*t
  o+=gaussian_filter(np.random.default_rng(1).normal(size=m.shape),.8)[...,None]*(c-blur(c,4))[~m].std(0)*2.2; k=gaussian_filter(m.astype(float),2)[...,None]; a[J]=c*(1-k)+o*k; return Image.fromarray(a.round().clip(0,255).astype('u1'))
blob=bytearray()
def put(a,t):
  while len(blob)%4: blob.append(0)
  o=len(blob); blob.extend(np.ascontiguousarray(a).astype(t).tobytes()); return o
def planes(a):
  a=np.asarray(a,int).reshape(len(a),-1).T; d=np.diff(a,axis=1,prepend=0); z=((d<<1)^(d>>31)).astype('<u4'); assert z.max()<65536; z=z.ravel(); o=len(blob); blob.extend((z&255).astype('u1').tobytes()); blob.extend((z>>8).astype('u1').tobytes()); return o
PA=None; H=dict(bones=B)
def skeleton(g):
  global PA
  nn=g.j['nodes']; bi=[g.by_name[('Bip01 '+b).strip()] for b in B]; pa=[]
  for i in bi:
    p=g.parents.get(i)
    while p is not None and p not in bi: p=g.parents.get(p)
    pa.append(bi.index(p) if p is not None else -1)
  PA=pa; assert all(p<i for i,p in enumerate(pa)); return bi,np.array([nn[i]['translation'] for i in bi]),np.array([nn[i]['rotation'] for i in bi])
def fk(T,Q):
  P=np.zeros(np.broadcast_shapes(T.shape,Q.shape[:-1]+(3,)));W=np.zeros(Q.shape)
  for i,p in enumerate(PA):
    if p<0: P[...,i,:]=T[...,i,:];W[...,i,:]=Q[...,i,:]
    else: P[...,i,:]=P[...,p,:]+qrot(W[...,p,:],np.broadcast_to(T[...,i,:],P[...,i,:].shape));W[...,i,:]=qmul(W[...,p,:],Q[...,i,:])
  return P,W
def simplify(P,Nn,uv,I,n,err):
  with tempfile.TemporaryDirectory() as d:
    np.asarray(P,'<f4').tofile(d+'/p');np.asarray(np.c_[Nn,uv],'<f4').tofile(d+'/a');np.asarray(I,'<u4').tofile(d+'/i'); open(d+'/s.mjs','w').write(f"import{{readFileSync as r,writeFileSync as w}} from'fs';import{{MeshoptSimplifier as M}} from'{(HERE/'simplificador.mjs').as_uri()}';await M.ready;const f=(n,T)=>{{const b=r('{d}/'+n);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));}};const[o,e]=M.simplifyWithAttributes(f('i',Uint32Array),f('p',Float32Array),3,f('a',Float32Array),5,[.25,.25,.25,.6,.6],null,{n*3},{err},['Permissive']);w('{d}/o',Buffer.from(o.buffer,o.byteOffset,o.byteLength));")
    subprocess.run(['node',d+'/s.mjs'],check=True); return np.fromfile(d+'/o','<u4')
CLIPS=dict(devagar='walk_stroll_01',anda='walk_neutral_01',anda2='walk_neutral_02',rapido='walk_fast_01',corre='run_neutral_01',parado='idle_neutral_01',parado2='idle_neutral_02',olha='idle_look_around_01',espera='idle_waiting_01',fala='gestic_talk_neutral_01',fala2='gestic_talk_neutral_02',fala3='gestic_talk_relaxed_01',ouve='gestic_listen_neutral_01',ri='gestic_laugh_low',fone='cell_phone_talk_01',oi='wave_01',senta='sit_chair_idle_neutral_01')
LOOPING={'devagar','anda','anda2','rapido','corre'}; MAXS=24
def build_clips():
  R={}
  for s,av in(('f','Female_Adult_01'),('m','Male_Adult_01')):
    _,T0,Q0=skeleton(Glb(SRC/(av+'.glb')))
    for k,file_name in CLIPS.items():
      g=Glb(SRC/f'animacoes/{s}_{file_name}.glb'); an=g.j['animations'][0]; ch={}
      for c in an['channels']: sm=an['samplers'][c['sampler']]; ch[g.j['nodes'][c['target']['node']]['name'],c['target']['path']]=(g.acc(sm['input'])[:,0],g.acc(sm['output']).astype(float))
      ts,rt=ch['Bip01','translation']; dur=ts[-1]; looping=k in LOOPING; fps=24 if looping else 12; dur=min(dur,MAXS); n=int(round(dur*fps)); tt=np.arange(n+1)/n*dur
      Q=np.zeros((n+1,NB,4))
      for i,b in enumerate(B):
        c=ch.get((('Bip01 '+b).strip(),'rotation'))
        if c is None: Q[:,i]=Q0[i]; continue
        t,v=c; j=np.clip(np.searchsorted(t,tt,'right')-1,0,len(t)-2); Q[:,i]=slerp(v[j],v[j+1],np.clip((tt-t[j])/(t[j+1]-t[j]),0,1))
      R0=np.stack([np.interp(tt,ts,rt[:,q]) for q in range(3)],1); speed=0.
      if looping: speed=(rt[-1,2]-rt[0,2])/ts[-1]; R0[:,2]-=R0[0,2]+speed*tt; R0[:,2]-=R0[:,2].mean()
      m=n if looping else min(n,int(fps*1.5)); w=np.clip((np.arange(n+1)-(n-m))/m,0,1); w=w if looping else w*w*(3-2*w)
      R0+=w[:,None]*(R0[0]-R0[-1]) if looping else w[:,None]*(R0[0]-R0)
      if looping: inv=Q[-1]*[-1,-1,-1,1]; d=qmul(Q[0],inv); d=np.where(d[:,3:]<0,-d,d); idt=np.broadcast_to([0,0,0,1.],Q.shape); Q=qmul(slerp(idt,np.broadcast_to(d,Q.shape),np.broadcast_to(w[:,None],Q.shape[:2])),Q)
      else: Q=slerp(Q,np.broadcast_to(Q[0],Q.shape),np.broadcast_to(w[:,None],Q.shape[:2]))
      Q=Q[:-1];R0=R0[:-1]
      T=np.broadcast_to(T0,Q.shape[:2]+(3,)).copy();T[:,0]=R0; P,_=fk(T,Q)
      if looping:
        d=P[:,B.index('L Foot'),2]-P[:,B.index('R Foot'),2]; f=int(np.argmax(d)); Q=np.roll(Q,-f,0);R0=np.roll(R0,-f,0)
      Q=np.where(Q[...,3:]<0,-Q,Q); foot_share=np.array([P[:,B.index(q),1].min() for q in('L Foot','R Foot')])
      R[s+'_'+k]=dict(n=n,fps=round(float(n/dur),4),v=round(float(speed),4),hq=round(float(T0[0,1]),4),q=planes(np.round(Q[...,:3].reshape(n,-1)*16000)),r=planes(np.round(R0*8000))); R[s+'_'+k]['_']=(Q,R0)
      print(f'{s}_{k:8s}{n:4d} frames {dur:5.2f}s v={speed:.2f} ankle {foot_share.round(3)}')
  return R
def texture(g,mat,which,target_size):
  m=next((m for m in g.j['materials'] if m['name'].endswith(mat)),None)
  if m is None: return None
  t=m['pbrMetallicRoughness']['baseColorTexture'] if which=='cor' else m.get('normalTexture')
  if t is None: return None
  i=Image.open(io.BytesIO(g.bv(g.j['images'][g.j['textures'][t['index']]['source']]['bufferView'])[0])); return i if i.size[0]==target_size else i.resize((target_size,target_size),Image.LANCZOS)
def cover(uv,I,n): m=Image.new('L',(n,n));d=ImageDraw.Draw(m); [d.polygon([tuple(p) for p in t],fill=255,outline=255) for t in (uv*n)[I.reshape(-1,3)]]; return np.array(m)>0
def bleed(a,m): j=distance_transform_edt(~m,return_distances=False,return_indices=True); return a[j[0],j[1]]
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def avatar(k,name,R):
  g=Glb(SRC/(name+'.glb')); bi,T,Q=skeleton(g); W,QW=fk(T,Q); sk=g.j['skins'][0]; J=sk['joints']; IBM=g.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1).astype(float); nn=g.j['nodes']
  def world(i,c={}):
    n=nn[i]; M=np.eye(4); M[:3,:3]=qmat(np.array(n.get('rotation',[0,0,0,1.])))*np.array(n.get('scale',[1,1,1.])); M[:3,3]=n.get('translation',[0,0,0]); p=g.parents.get(i); return M if p is None else world(p)@M
  MM=np.stack([world(j)@IBM[i] for i,j in enumerate(J)]); jm=[]
  for j in J:
    while j not in bi: j=g.parents[j]
    jm.append(bi.index(j))
  jm=np.array(jm); VP=[];VN=[];UV=[];SI=[];SW=[];TP=[];IX=[];LG=[[],[]];o=0; at=Image.new('RGB',(1024,1536)); al=np.full((1536,1024),255,'u1'); nr=np.full((1536,1024,2),128,'u1'); med=[[.2]*3,[.2]*3]; cobC=None
  for pr in g.j['meshes'][0]['primitives']:
    mt=g.j['materials'][pr['material']]['name'].split('_')[-1]; A={a:g.acc(i) for a,i in pr['attributes'].items()}; I=g.acc(pr['indices'])[:,0].astype(int); w=A['WEIGHTS_0'].astype(float); w/=w.sum(1,keepdims=True); j=A['JOINTS_0'].astype(int); n=len(w)
    M=(MM[j]*w[...,None,None]).sum(1); P=np.einsum('nij,nj->ni',M[:,:3,:3],A['POSITION'])+M[:,:3,3]; N=np.einsum('nij,nj->ni',M[:,:3,:3],A['NORMAL']);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    D=np.zeros((n,NB)); np.add.at(D,(np.arange(n)[:,None],jm[j]),w); s=np.argsort(-D,1)[:,:4]; q=np.take_along_axis(D,s,1);q/=q.sum(1,keepdims=True);qi=np.round(q*255).astype(int);qi[:,0]+=255-qi.sum(1); uv=A['TEXCOORD_0'].astype(float)
    dominant=D.argmax(1); print('  ',mt,n,len(I)//3,'uv',uv.min(0).round(3),uv.max(0).round(3)); assert uv.min()>-.02 and uv.max()<1.02; uv=uv.clip(0,1)
    if mt=='body':
      parents=np.arange(n)
      def root(a):
        while parents[a]!=a: parents[a]=parents[parents[a]];a=parents[a]
        return a
      for a,b,c in I.reshape(-1,3): r=root(a);parents[root(b)]=r;parents[root(c)]=r
      R_=np.array([root(a) for a in range(n)]); tp=np.full(n,2); gr=lambda *x:[B.index(y) for y in x]; hand_bones=[i for i,b in enumerate(B) if 'Finger' in b or 'Hand' in b]
      for r in np.unique(R_):
        m=R_==r; S=D[m].mean(0); foot_share=S[gr('L Foot','R Foot','L Toe0','R Toe0')].sum(); hand_share=S[hand_bones].sum(); pn=S[gr('L Thigh','R Thigh','L Calf','R Calf')].sum(); y=P[m,1].mean(); tp[m]=4 if foot_share>.5 or hand_share>.6 else 3 if pn>.45 or y<.9 and pn>.25 else 2
      color=np.asarray(texture(g,'body','cor',1024).convert('RGB')); cb=cover(uv,I,1024); cobC=cb; skin_mask=np.zeros((1024,1024),bool); L=SKIN[name]; arm_bones=gr('L Forearm','R Forearm','L UpperArm','R UpperArm'); leg_bones=gr('L Calf','R Calf','L Thigh','R Thigh'); foot_bones=gr('L Foot','R Foot','L Toe0','R Toe0'); torso_bones=gr('Spine2','Spine1','Neck','L Clavicle','R Clavicle','Head')
      ok=np.isin(dominant,hand_bones)&(tp==4)|('b' in L)&np.isin(dominant,arm_bones)|('p' in L)&np.isin(dominant,leg_bones)|('e' in L)&np.isin(dominant,foot_bones)|('t' in L)&np.isin(dominant,torso_bones); t3=I.reshape(-1,3); region=cover(uv,t3[ok[t3].any(1)],1024)
      hc=np.asarray(texture(g,'head','cor',256).convert('RGB')).astype(float)/255; ref=np.median(hc[118:150,118:138].reshape(-1,3),0); c=color/255.; Y=c.sum(-1)+.02; dd=np.abs(c/Y[...,None]-ref/ref.sum()).sum(-1); skin_mask=region&(dd<.13)&(c[...,0]>c[...,1]*1.2)&(c[...,1]>c[...,2]*1.04)&(Y>1.)
      skin_mask=gaussian_filter(skin_mask.astype(float),1.6)>.45; tint=1-gaussian_filter(skin_mask.astype(float),1.); T4=cover(uv,t3[(tp[t3]==4).all(1)],1024); tint[T4]=0; al[:1024]=np.where(cb,255-95*tint,al[:1024]); at.paste(Image.fromarray(bleed(color,cb)))
      if skin_mask.sum()>200: m=skin_mask&cb; a_=lin(c[m]).mean(0); r_=lin(hc[95:160,95:161].reshape(-1,3)).mean(0); fz=(r_/a_)**.85; r2=np.clip(lin(c)*fz,0,1); r2=np.where(r2<=.0031308,r2*12.92,1.055*np.maximum(r2,1e-9)**(1/2.4)-.055); f_=gaussian_filter(skin_mask.astype(float),1.2)[...,None]; color=np.round((c*(1-f_)+r2*f_)*255).clip(0,255).astype('u1'); at.paste(Image.fromarray(bleed(color,cb))); print('   skin',fz.round(2))
      j_=distance_transform_edt(~cb,return_distances=False,return_indices=True); al[:1024]=al[:1024][j_[0],j_[1]]
      for q_,t_ in((0,2),(1,3)): m=cover(uv,t3[(tp[t3]==t_).all(1)],1024)&(tint>.9)&cb; med[q_]=(lin(c[m]).mean(0) if m.sum()>50 else np.array([.2]*3)).astype(float).round(4).tolist()
      n_=np.asarray(texture(g,'body','nor',1024).convert('RGB')); nr[:1024]=bleed(n_,cb)[...,:2]; u2=uv*[1,2/3]
    elif mt=='head':
      cb=cover(uv,I,512); at.paste(Image.fromarray(bleed(np.asarray(texture(g,'head','cor',512).convert('RGB')),cb)),(0,1024)); nr[1024:,:512]=bleed(np.asarray(texture(g,'head','nor',512).convert('RGB')),cb)[...,:2]; u2=uv.clip(.002,.998)*[.5,1/3]+[0,2/3]; tp=np.where(np.isin(dominant,[B.index('LEye'),B.index('REye')]),5,1)
      hd=B.index('Head'); cr=P[(D[:,hd]>.6)&(P[:,1]>W[B.index('LEye'),1])]; med+=[[round(float(x),4) for x in(*(cr.min(0)-W[hd]),*(cr.max(0)-W[hd]),*(W[B.index('LEye')]-W[hd]))]]
    else:
      im=texture(g,'opacity','cor',512); a=np.asarray(im.convert('RGBA')).astype(float); m=a[...,3]>40; at.paste(Image.fromarray(bleed(a[...,:3].astype('u1'),m)),(512,1024)); al[1024:,512:]=a[...,3]; u2=uv.clip(.002,.998)*[.5,1/3]+[.5,2/3]; tp=np.zeros(n,int)
    VP.append(P);VN.append(N);UV.append(u2);SI.append(s);SW.append(qi);TP.append(tp);IX.append(I+o)
    for q_,(fr,er) in enumerate(((.42,.02),(.12,.08)) if mt!='opacity' else ((.6,.05),(.35,.2))): LG[q_].append(simplify(P,N,uv,I,int(len(I)//3*fr),er)+o)
    o+=n
  P=np.concatenate(VP);N=np.concatenate(VN);u=np.concatenate(UV);si=np.concatenate(SI);sw=np.concatenate(SW);tp=np.concatenate(TP); L3=[np.concatenate(IX)]+[np.concatenate(l) for l in LG]
  full=L3[0]; _,f=np.unique(full,return_index=True); od=full[np.sort(f)]; mp=np.full(len(P),-1); mp[od]=np.arange(len(od)); P,N,u,si,sw,tp=[x[od] for x in(P,N,u,si,sw,tp)]; L3=[mp[l] for l in L3]; assert min(l.min() for l in L3)>=0 and len(P)<65536
  s=name[0].lower(); soles={}; scale=T[0,1]/R[s+'_anda']['hq']; X=np.c_[P,np.ones(len(P))]; pz=(si[:,0]>=0)&(P[:,1]<.35)
  for kc in CLIPS:
    Qc,Rc=R[s+'_'+kc]['_']; st=max(1,len(Qc)//24); Tc=np.broadcast_to(T,(len(Qc[::st]),NB,3)).copy(); Tc[:,0]=Rc[::st]*scale; Pw,Qw=fk(Tc,Qc[::st]); D_=qmul(Qw,QW*[-1,-1,-1,1]); y=[]
    for f in range(len(Pw)): v=(((qrot(D_[f][si[pz]],P[pz][:,None]-W[si[pz]])+Pw[f][si[pz]])*(sw[pz][...,None]/255)).sum(1))[:,1]; y.append(np.sort(v)[12])
    soles[kc]=round(float(np.percentile(y,30)),4)
  print(' ',name,len(P),[len(l)//3 for l in L3],'hip',T[0].round(3),'sole',soles)
  E=[[round(float(x),5) for x in t] for t in T]; d=dict(nome=name,s=s,n=len(P),t=[len(l) for l in L3],T=E,Q=put(Q,'<f4'),p=planes(np.round(P*16000)),nr=planes(np.round(N*127)),uv=planes(np.round(u*32767)),si=planes(si),sw=planes(sw),tp=planes(tp[:,None]),ix=[planes(l[:,None]) for l in L3],med=med[:2],cab=med[2],sola=soles)
  if NS[k]=='Male_Adult_16': at=without_print(at)
  A=np.dstack([np.asarray(at),al]); Image.fromarray(A,'RGBA').save(OUT/f'{k:02d}.webp',quality=90,alpha_quality=92,method=6,exact=True)
  a,b=[gaussian_filter(nr[:1024,:,q].astype(float),1) for q in(0,1)]; cc=np.corrcoef(np.gradient(a,axis=0)[cobC],np.gradient(b,axis=1)[cobC])[0,1]; print('   normal',"OpenGL" if cc<0 else "DirectX",round(cc,3))
  Image.fromarray(np.dstack([nr[...,0],nr[...,1],np.full(nr.shape[:2],255,'u1')])).save(OUT/f'n{k:02d}.webp',quality=91,method=6)
  return d
if __name__=='__main__':
  R=build_clips(); AV=[avatar(k,n,R) for k,n in enumerate(NS)]; H.update(pai=PA,av=AV,cl={k:{a:b for a,b in v.items() if a!='_'} for k,v in R.items()})
  h=json.dumps(H,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); z=gzip.compress(struct.pack('<I',len(h))+h+bytes(blob),9); (OUT/'gente.bin').write_bytes(z); (OUT/'LICENSE-Rocketbox.md').write_text((SRC/'LICENSE-Rocketbox.md').read_text())
  print('raw',len(blob),'gzip',len(z)); print('total MB',round(sum(f.stat().st_size for f in OUT.iterdir())/1e6,2))
