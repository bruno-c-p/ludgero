import json,numpy as np,math,gzip,re,collections,time
import shapely,shapely.wkt as SW
from shapely.geometry import LineString,Polygon,box,Point
from shapely.ops import linemerge,substring,unary_union
from shapely.strtree import STRtree
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,gaussian_filter1d,distance_transform_edt,map_coordinates
from rasterio.features import rasterize
from rasterio.transform import Affine
import mapbox_earcut as earcut
from dem import samp,altura,LON,LAT,KX,KY
t0=time.time()
def T(*a): print(round(time.time()-t0,1),*a,flush=True)
X0,Z0,N,C=-4296,-3196,2049,4; S=(N-1)*C; W=box(X0,Z0,X0+S,Z0+S); IN=box(X0+20,Z0+20,X0+S-20,Z0+S-20)
loc=lambda g: shapely.transform(g,lambda p:np.c_[(p[:,0]-LON)*KX,-(p[:,1]-LAT)*KY])
L=lambda n:json.load(gzip.open(n+'.json.gz'))
nm=lambda x:((x.get('names') or {}).get('primary') or '')
g=X0+np.arange(N)*C; gx,gz=np.meshgrid(X0+np.arange(N)*C,Z0+np.arange(N)*C)
H=gaussian_filter(samp(gx.astype(float),gz.astype(float)),.7)
def hs(H,p): return map_coordinates(H,[(p[:,1]-Z0)/C,(p[:,0]-X0)/C],order=1,mode='nearest')
T('dem')
# river
water=[x for x in L('water')]
river=unary_union([loc(SW.loads(x['wkt'])).buffer(0) for x in water if x['class']=='river' and x['wkt'][:4]=='POLY']).intersection(W.buffer(200))
lakes=[p.intersection(W) for p in (loc(SW.loads(x['wkt'])).buffer(0) for x in water if x['wkt'][:4]=='POLY' and x['class'] in('pond','lake','basin')) if W.contains(p)]
cl=linemerge([loc(SW.loads(x['wkt'])) for x in water if x['class']=='river' and 'Braço do Norte' in nm(x)])
cl=max(cl.geoms,key=lambda a:a.length) if cl.geom_type!='LineString' else cl
if cl.coords[0][1]>cl.coords[-1][1]: cl=cl.reverse()
cp=np.array([cl.interpolate(d).coords[0] for d in np.arange(0,cl.length,10)])
wl=np.minimum.accumulate(gaussian_filter1d(samp(cp[:,0],cp[:,1]),25)); wl=gaussian_filter1d(wl,25)-1.6
ct=cKDTree(cp); T('river',len(cp),wl.max(),wl.min(),river.area)
# buildings
B=[]
for x in L('bld'):
  p=loc(SW.loads(x['wkt'])).buffer(0)
  if p.geom_type=='MultiPolygon': p=max(p.geoms,key=lambda a:a.area)
  if IN.contains(p) and p.area>14: B.append([p,x])
bc=np.array([b[0].centroid.coords[0] for b in B]); bt=cKDTree(bc)
# roads
CW=dict(primary=(9.5,1),secondary=(9,1),tertiary=(8,1),residential=(7.4,2),unclassified=(5.6,3),service=(4.2,3),track=(3.4,3),unknown=(4.5,3),footway=(2.2,4),path=(1.6,3),steps=(2.4,4),pedestrian=(9,4))
R=[];BR=[]
for x in L('seg'):
  if x['subtype']!='road': continue
  l=loc(SW.loads(x['wkt'])).intersection(IN)
  for l in (l.geoms if hasattr(l,'geoms') else [l]):
    if l.geom_type!='LineString' or l.length<2: continue
    w,s=CW[x['class']]; v=[r['value'] for r in x['road_surface'] or []]
    mid=l.interpolate(.5,True).coords[0]; urb=len(bt.query_ball_point(mid,90))>=14
    if s!=4:
      if 'paving_stones' in v: s=2
      elif 'paved' in v: s=1
      elif 'unpaved' in v: s=3
      elif x['class'] in('residential','service') and urb: s=2
      elif x['class']=='residential': s=3
    if s==3 and urb and x['class'] in('residential','tertiary','secondary','primary'): s=2
    if 'Trombock' in str(x.get('names')): s=1 # avenida asfaltada, conferida nas imagens de rua
    fl=[f for r in x['road_flags'] or [] for f in r['values']]
    R.append(dict(l=l,w=w,s=s,c=x['class'],n=nm(x),u=int(urb and x['class'] in('primary','secondary','tertiary','residential')),b=0))
# extend dirt road to Morro da Cruz peak
pk=np.array([-1110.,3930.]); 
yy,xx=np.mgrid[-250:251:10,-250:251:10]; hh=samp(xx+pk[0],yy+pk[1]); k=np.unravel_index(hh.argmax(),hh.shape); pk=np.array([xx[k]+pk[0],yy[k]+pk[1]]); T('peak',pk,hh.max())
near=min((r for r in R if r['c']!='footway' and r['w']>3.3 and r['s']<4),key=lambda r:r['l'].distance(Point(pk))+0*r['w']); T('near road',near['l'].distance(Point(pk)),near['n'],near['c'])
# least-slope path via dijkstra on 20m grid
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
st=near['l'].interpolate(near['l'].project(Point(pk))).coords[0]
a0=np.minimum(st,pk)-400; a1=np.maximum(st,pk)+400; q=20; nx,nz=((a1-a0)/q).astype(int)+1
ax,az=np.meshgrid(a0[0]+np.arange(nx)*q,a0[1]+np.arange(nz)*q); ah=samp(ax,az); idx=np.arange(nx*nz).reshape(nz,nx); E=[[],[],[]]
for dx,dz in((1,0),(0,1),(1,1),(1,-1),(2,1),(1,2),(2,-1),(1,-2)):
  A=idx[max(0,-dz):nz-max(0,dz),:nx-dx]; Bq=idx[max(0,dz):nz-max(0,-dz) if dz<0 else nz,dx:]
  d=q*math.hypot(dx,dz); sl=abs(ah.flat[A.ravel()]-ah.flat[Bq.ravel()])/d
  E[0]+=list(A.ravel());E[1]+=list(Bq.ravel());E[2]+=list(d*(1+(sl/.09)**3))
ii=lambda p:idx[int(round((p[1]-a0[1])/q)),int(round((p[0]-a0[0])/q))]
_,pr=dijkstra(coo_matrix((E[2],(E[0],E[1])),shape=(nx*nz,)*2).tocsr(),directed=False,indices=ii(pk),return_predecessors=True)
c=ii(st);P=[st]
while c>=0: P.append((ax.flat[c],az.flat[c])); c=pr[c]
P=np.array(P); P[1:-1]=np.c_[gaussian_filter1d(P[:,0],1.5),gaussian_filter1d(P[:,1],1.5)][1:-1]
R.append(dict(l=LineString(P),w=5.6,s=3,c='unclassified',n='Subida do Morro da Cruz',u=0,b=0)); T('morro road',R[-1]['l'].length)
# split at the river -> bridges
R2=[]
rb=river.buffer(1)
for r in R:
  I=r['l'].intersection(rb)
  gs=[i for i in (I.geoms if hasattr(I,'geoms') else [I]) if not i.is_empty and i.length>12]
  if not gs or r['c'] in('track','path','service'):
    if gs: 
      for p in (lambda d:d.geoms if hasattr(d,'geoms') else [d])(r['l'].difference(rb.buffer(4))):
        if p.length>8: R2.append({**r,'l':p})
    else: R2.append(r)
    continue
  iv=sorted(sorted((r['l'].project(Point(i.coords[0])),r['l'].project(Point(i.coords[-1])))) for i in gs)
  m=[iv[0]]
  for a,b in iv[1:]:
    if a-m[-1][1]<40: m[-1][1]=max(b,m[-1][1])
    else: m.append([a,b])
  p=0;Ln=r['l'].length
  for a,b in m:
    a=max(0,a-9);b=min(Ln,b+9)
    if a-p>1: R2.append({**r,'l':substring(r['l'],p,a)})
    R2.append({**r,'l':substring(r['l'],a,b),'b':1}); p=b
  if Ln-p>1: R2.append({**r,'l':substring(r['l'],p,Ln)})
R=R2; T('roads',len(R),'bridges',[(r['n'],r['c'],round(r['l'].length),[round(v) for v in r['l'].coords[0]]) for r in R if r['b']])
# carve heights
sm=[];sh=[];sw=[]
for r in R:
  if r['b'] or r['c'] in('footway','steps','path','pedestrian'): continue
  d=np.arange(0,r['l'].length+3.9,4); p=shapely.get_coordinates(shapely.line_interpolate_point(r['l'],d)); h=gaussian_filter1d(hs(H,p),6,mode='nearest')
  sm.append(p);sh.append(h);sw.append(np.full(len(p),r['w']/2))
sm=np.vstack(sm);sh=np.concatenate(sh);sw=np.concatenate(sw)
D,I=cKDTree(sm).query(np.c_[gx.ravel(),gz.ravel()],k=6,distance_upper_bound=20,workers=-1)
sh=np.append(sh,0);sw=np.append(sw,0); wgt=np.where(np.isfinite(D),np.exp(-(np.minimum(D,99)/5.)**2)+1e-9,0); sumw=wgt.sum(1)
hr=(wgt*sh[I]).sum(1)/np.maximum(sumw,1e-12); d0=D[:,0]; hw=sw[I[:,0]]
b=np.clip((18-d0)/(18-(hw+3)),0,1); b=np.where(np.isfinite(d0),b*b*(3-2*b),0).reshape(N,N)
H=H*(1-b)+hr.reshape(N,N)*b
tr=Affine(C,0,X0-C/2,0,C,Z0-C/2)
rm=rasterize([river],out_shape=(N,N),transform=tr).astype(bool)
di=distance_transform_edt(rm)*C; do=distance_transform_edt(~rm)*C
_,ci=ct.query(np.c_[gx.ravel(),gz.ravel()],workers=-1); WL=gaussian_filter(wl[ci].reshape(N,N),6)
land=np.maximum(H,WL+1.4+np.clip(do/14,0,1)*1.2); k=np.clip(do/14,0,1); k=k*k*(3-2*k)
H=np.where(rm,WL-np.minimum(.4+di*.28,3.2),np.where(do<220,(WL+.2)*(1-k)+land*k,H))
for p in lakes:
  if p.is_empty: continue
  m=rasterize([p],out_shape=(N,N),transform=tr).astype(bool)
  if m.sum()>1: H[m]=H[m].min()-1.2
pi=((pk-[X0,Z0])/C).round().astype(int); rr=np.hypot(gx-pk[0],gz-pk[1]); f=np.clip((60-rr)/30,0,1); f=f*f*(3-2*f); H=H*(1-f)+H[pi[1],pi[0]]*f
T('height',H.min(),H.max())
q=np.clip(np.round(H*50),0,65535).astype(np.uint16); e=np.diff(np.diff(q.astype(np.int32),axis=0,prepend=0),axis=1,prepend=0).astype(np.int16).astype(np.int32); dl=np.where(e<0,-2*e-1,2*e).astype(np.uint16)
by=dl.astype('<u2').view(np.uint8).reshape(-1,2); open('../../game/data/height.bin','wb').write(gzip.compress(by[:,0].tobytes()+by[:,1].tobytes(),9))
# polygons for roads
vc=collections.Counter()
kk=lambda p:(round(p[0]*5),round(p[1]*5))
isc=lambda r:r['c'] not in('footway','path','steps','pedestrian')
for r in R:
  if isc(r):
    c=[tuple(p[:2]) for p in r['l'].coords]
    for p in {kk(p) for p in c}: vc[p]+=1
R3=[]
for r in R:
  if not isc(r) or r['b']: R3.append(r); continue
  c=[tuple(p[:2]) for p in r['l'].coords]; cur=[c[0]]
  for i,p in enumerate(c[1:],1):
    cur.append(p)
    if i<len(c)-1 and vc[kk(p)]>1 and LineString(cur).length>1: R3.append({**r,'l':LineString(cur)}); cur=[p]
  if len(cur)>1: R3.append({**r,'l':LineString(cur)})
RP=R; T('split',len(R),len(R3))
# largura, eixo, calçada e piso medidos rua por rua (ruas.json); a praça e as pistas que encostam nela ficam como estão
MR=collections.defaultdict(list)
for m in json.load(open('../ruas.json')): MR[m['rua']].append(m)
PISO=dict(asfalto=1,lajota=2,paralelepipedo=2,paver=2,terra=3); LAJ=dict(paralelepipedo=1,paver=2)
prc=[loc(SW.loads(x['wkt'])) for x in L('landuse') if 'Daniel Bruning' in nm(x)][0].buffer(14)
mv=collections.defaultdict(list); nmed=0
for r in R3:
  r['cal']=[2.3,2.3] if r['u'] else [0,0]; r['tl']=0; r['pin']=0; ms=MR.get(r['n'])
  if not ms or not isc(r) or r['b'] or r['l'].intersection(prc).length>12: 
    if isc(r): [mv[kk(p)].append((0,0)) for p in(r['l'].coords[0],r['l'].coords[-1])]
    continue
  c=np.array(r['l'].interpolate(.5,True).coords[0]); ds=[math.hypot(*(c-m['meio'])) for m in ms]; k=int(np.argmin(ds)); m=ms[k]; perto=ds[k]<12
  boas=[q for q in ms if q['conf']!='estimada'] or ms; w=m['pista'] if perto or ds[k]<130 else float(np.median([q['pista'] for q in boas]))
  if m['conf']=='estimada': w=max(w+.5,5.5) # em 2012 era leito de terra: sem guia para medir
  r['w']=round(min(max(w,3.),11.5 if r['c']!='residential' else 10.7),1); nmed+=perto
  if r['u']:
    for s_ in(0,1):
      v=[q['calcada'][s_] for q in(ms if not(perto and m['calcada'][s_] is not None) else[m]) if q['calcada'][s_] is not None]; r['cal'][s_]=round(min(max(float(np.median(v)),1.2),3.2),1) if v else 1.8
  r['pin']=m.get('pin') or 0 # [linha do meio: 1 amarela 2 dupla 3 branca, bordas, trilha tátil esq, dir, lado do poste, carros parados]
  if m['piso']: r['s']=PISO[m['piso']]; r['tl']=LAJ.get(m['piso'],0)
  e=m['eixo'] if perto and m['eixo'] is not None and .5<abs(m['eixo'])<3.6 else 0; r['eixo']=e
  q=np.array(r['l'].coords)[:,:2]; 
  for i0,i1,i in((0,1,0),(-2,-1,-1)): d=q[i1]-q[i0]; d/=math.hypot(*d)+1e-9; mv[kk(q[i])].append((-d[1]*e,d[0]*e))
for m in json.load(open('../pisos.json')): # piso conferido depois do mapa: Street View, notícias e satélite (pisos.py troca só isso num mapa pronto)
  r=min((r for r in R3 if r['n']==m['rua'] and isc(r)),key=lambda r:r['l'].interpolate(.5,True).distance(Point(m['meio']))); r['s']=PISO[m['piso']]; r['tl']=LAJ.get(m['piso'],0)
def desl(r):
  q=np.array(r['l'].coords)[:,:2]; e=r.get('eixo',0); A,B_=[np.array(mv.get(kk(q[i]),[(0,0)])).mean(0) for i in(0,-1)]
  if not e and not A.any() and not B_.any(): return
  l=LineString(q); Ln=l.length; d=np.unique(np.r_[np.linspace(0,Ln,max(2,int(Ln/12)+1)),[l.project(Point(p)) for p in q]]); P=np.array([l.interpolate(v).coords[0] for v in d]); g=np.gradient(P,axis=0) if len(P)>2 else np.repeat(P[1:]-P[:1],2,0); g/=np.hypot(*g.T)[:,None]+1e-9
  t=min(14.,Ln/2); f0=np.clip(1-d/t,0,1)[:,None]; f1=np.clip(1-(Ln-d)/t,0,1)[:,None]; f0=f0*f0*(3-2*f0); f1=f1*f1*(3-2*f1); P=P+np.c_[-g[:,1]*e,g[:,0]*e]*np.clip(1-f0-f1,0,1)+A*f0+B_*f1; r['l']=LineString(P)
for r in R3:
  if isc(r) and not r['b'] and not r['l'].intersection(prc).length>12: desl(r)
R=R3; T('medidas',nmed)
asf=unary_union([r['l'].buffer(r['w']/2,cap_style='round',quad_segs=4) for r in R if r['s']==1 and not r['b']])
laj=unary_union([r['l'].buffer(r['w']/2,quad_segs=4) for r in R if r['s']==2 and not r['b']]).difference(asf)
ter=unary_union([r['l'].buffer(r['w']/2,quad_segs=3) for r in R if r['s']==3 and not r['b']]).difference(asf).difference(laj)
road=unary_union([asf,laj,ter])
def faixa(r): # calçada de cada lado com a sua largura
  a,b=r['cal']; m=r['w']/2
  if abs(a-b)<.15: return r['l'].buffer(m+max(a,b),quad_segs=4)
  return unary_union([r['l'].buffer(m+min(a,b),quad_segs=4),r['l'].buffer((m+b)*(1),single_sided=True,cap_style='flat',join_style='round') if b>a else r['l'].buffer(-(m+a),single_sided=True,cap_style='flat',join_style='round')])
side=unary_union([faixa(r) for r in R if r['u'] and not r['b']])
decks=unary_union([r['l'].buffer(r['w']/2+2.4,cap_style='flat') for r in R if r['b']])
foot=unary_union([r['l'].buffer(r['w']/2,quad_segs=3) for r in R if r['s']==4 and not r['b']])
praca=[loc(SW.loads(x['wkt'])) for x in L('landuse') if 'Daniel Bruning' in nm(x)][0]
cov=[b[0] for b in B if b[1]['subtype'] is None and 'Teresinha M' in nm(b[1])]
side=side.difference(road).difference(river)
foot=foot.difference(road).difference(side)
T('unions')
# conform to grid
def mesh(poly,cell=8):
  poly=shapely.simplify(poly,.06); P=list(poly.geoms) if hasattr(poly,'geoms') else [poly]
  tiles=collections.defaultdict(list)
  tr=STRtree(P)
  # first cut to 128m tiles then to cells
  bs=[box(X0+i*128,Z0+j*128,X0+i*128+128,Z0+j*128+128) for i in range(64) for j in range(64)]
  a,b=tr.query(bs,predicate='intersects'); cut=shapely.intersection(np.array(bs)[a],np.array(P)[b])
  gx,gz=np.meshgrid(np.arange(128//cell)*cell,np.arange(128//cell)*cell)
  out=collections.defaultdict(lambda:[[],[],0])
  for t,pc in zip(a,cut):
    if pc.is_empty: continue
    shapely.prepare(pc); i,j=t//64,t%64; ox,oz=X0+i*128,Z0+j*128
    cs=shapely.box(ox+gx.ravel(),oz+gz.ravel(),ox+gx.ravel()+cell,oz+gz.ravel()+cell); cs=cs[shapely.intersects(pc,cs)]
    pcs=shapely.get_parts(shapely.intersection(pc,cs)); O=out[(i//2,j//2)]
    for q in pcs:
      if q.geom_type!='Polygon' or q.area<.02: continue
      rings=[np.array(q.exterior.coords)[:-1]]+[np.array(h.coords)[:-1] for h in q.interiors]
      v=np.vstack(rings); id=earcut.triangulate_float64(v,np.cumsum([len(r) for r in rings]).astype(np.uint32)).reshape(-1,3)
      A=v[id]; cr=(A[:,1,0]-A[:,0,0])*(A[:,2,1]-A[:,0,1])-(A[:,1,1]-A[:,0,1])*(A[:,2,0]-A[:,0,0]); id=np.where((cr>0)[:,None],id[:,[0,2,1]],id)
      O[0].append(v);O[1].append(id+O[2]);O[2]+=len(v)
  return {k:(np.vstack(v[0]),np.vstack(v[1])) for k,v in out.items() if v[2]}
blob=bytearray(); idxs={}
def put(name,m):
  L_=[]
  for (i,j),(v,id) in m.items():
    ox,oz=X0+i*256,Z0+j*256; q=np.clip(np.round((v-[ox,oz])*200+200),0,65535).astype('<u2'); 
    while len(blob)%4: blob.append(0)
    o=len(blob); blob.extend(q.tobytes()); o2=len(blob); blob.extend((id.astype('<u2') if len(v)<65536 else id.astype('<u4')).tobytes()); L_.append([i,j,o,len(v),o2,id.size,int(len(v)>=65536)])
  idxs[name]=L_; T(name,sum(a[3] for a in L_),sum(a[5]//3 for a in L_))
water_poly=river.intersection(W)
put('asf',mesh(asf.difference(decks)));put('laj',mesh(laj.difference(decks)));put('ter',mesh(ter));put('side',mesh(side.difference(decks)));put('foot',mesh(foot.difference(decks)));put('water',mesh(water_poly,16))
# curbs: boundary lines of side against road
cb=collections.defaultdict(list)
bd=side.boundary.simplify(.08)
for l in bd.geoms:
  c=np.array(l.coords); n=np.maximum(1,np.ceil(np.hypot(*(c[1:]-c[:-1]).T)/8)).astype(int)
  for a,b_,k in zip(c[:-1],c[1:],n):
    for s in range(k): p=a+(b_-a)*s/k;q=a+(b_-a)*(s+1)/k; m=(p+q)/2; cb[(int((m[0]-X0)//256),int((m[1]-Z0)//256))].append([*p,*q])
L_=[]
for (i,j),v in cb.items():
  v=np.array(v)-[X0+i*256,Z0+j*256]*2 if 0 else np.array(v)-np.array([X0+i*256,Z0+j*256]*2); q=np.clip(np.round(v*200+200),0,65535).astype('<u2')
  while len(blob)%4: blob.append(0)
  L_.append([i,j,len(blob),len(v)]); blob.extend(q.tobytes())
idxs['curb']=L_; T('curb',sum(a[3] for a in L_))
open('../../game/data/roads.bin','wb').write(gzip.compress(bytes(blob),9))
# buildings filter
rs=unary_union([road,side,decks]); shapely.prepare(rs); shapely.prepare(water_poly); parts=shapely.get_parts(rs); rt=STRtree(parts)
OB=[];keep=[];nl=0
cls={'industrial':1,'warehouse':1,'apartments':2,'commercial':3,'retail':3,'supermarket':3,'school':4,'church':5,'chapel':5,'cathedral':5,'civic':4,'public':4,'roof':6,'carport':6,'stable':7}
rot=shapely.minimum_rotated_rectangle([b[0] for b in B])
for (p,x),rr_ in zip(B,rot):
  if p.intersects(water_poly): continue
  if p.intersects(rs):
    ia=p.intersection(rs).area/p.area
    if ia>.35: continue
    if ia>.02:
      p=p.difference(rs); p=max(p.geoms,key=lambda a:a.area) if hasattr(p,'geoms') else p
      if p.area<14: continue
      rr_=p.minimum_rotated_rectangle
  p=p.simplify(.35)
  if p.is_empty or p.geom_type!='Polygon': continue
  p=shapely.geometry.polygon.orient(p,1)
  c=np.array(p.exterior.coords)[:-1]; rc=np.array(rr_.exterior.coords)[:4]; e1=rc[1]-rc[0];e2=rc[2]-rc[1]; l1,l2=np.hypot(*e1),np.hypot(*e2)
  if l1<l2: e1,l1,l2=e2,l2,l1
  m=rc.mean(0); rect=p.area/max(1e-6,rr_.area)>.86
  k=cls.get(x['class'],0); n=nm(x)
  if k==0 and p.area>650: k=1
  if k==0 and 'Edifício' in n or 'Residencial' in n and k==0: k=2
  fl=x['num_floors'] or 0
  den=len(bt.query_ball_point(m,60))
  if not fl and k not in(5,6): # altura medida pelo levantamento aéreo: parede = 60% de baixo do telhado
    q=p.buffer(-.8); q=q if not q.is_empty else p; x0,z0,x1,z1=q.bounds; ax_,az_=np.meshgrid(np.arange(x0+.3,x1,.8),np.arange(z0+.3,z1,.8)); v=altura(ax_,az_)[shapely.contains_xy(q,ax_,az_)] if ax_.size else np.array([]); v=v[np.isfinite(v)&(v>2)]
    if len(v)>12: h=float(np.percentile(v,60)); fl=max(1,round((h-(1.2 if rect and h<9 else .4))/3.)) if h<40 else 0; nl+=1
  OB.append([k,int(fl),den,[round(v,1) for v in m],round(math.atan2(e1[1],e1[0]),3),round(l1/2,1),round(l2/2,1),int(rect),[round(float(v),1) for v in c.ravel()] if not rect else 0,n if k in(4,5,6) or 'Museu' in n or 'Estádio' in n or 'Ginásio' in n or 'Prefeitura' in n or 'Seminário' in n else ''])
  keep.append(p)
T('buildings',len(OB),'com altura medida',nl,collections.Counter(o[1] for o in OB),collections.Counter(o[0] for o in OB),sum(o[7] for o in OB))
# surface raster 1m
tr1=Affine(1,0,X0,0,1,Z0); sf=np.zeros((S,S),np.uint8)
def ras(g,v):
  gs=[a for a in (g if isinstance(g,list) else [g]) if not a.is_empty]
  rasterize([(a,v) for a in gs],out=sf,transform=tr1)
ras(water_poly,6);ras([l for l in lakes if l.area>30],6);ras(foot,4);ras(praca,8);ras(foot,4);ras(ter,3);ras(laj,2);ras(asf,1);ras(side,4);ras(keep,5)
open('../../game/data/surf.bin','wb').write(gzip.compress(sf.tobytes(),9))
# sat -> macro albedo + masks
import rasterio; from pyproj import Transformer
s=np.load('sat.npz'); a=Affine(*s['tr']); M=2048; px=(np.arange(M)+.5)*S/M
x,z=np.meshgrid(X0+px,Z0+px); lo=LON+x/KX; la=LAT-z/KY; E_,N_=Transformer.from_crs(4326,str(s['crs']),always_xy=True).transform(lo,la); cc,rw=~a*(E_,N_)
b={k:map_coordinates(s[k].astype(np.float32),[rw-.5,cc-.5],order=1,mode='nearest') for k in('B02','B03','B04','B08')}
nd=(b['B08']-b['B04'])/(b['B08']+b['B04']+1); br=(b['B02']+b['B03']+b['B04'])/3
forest=np.clip((nd-.62)/.14,0,1)*np.clip((470-br)/170,0,1); 
print('nd',np.percentile(nd,[5,25,50,75,95]),'br',np.percentile(br,[5,25,50,75,95]),'forest',forest.mean())
rgb=np.stack([b['B04'],b['B03'],b['B02']],-1)/10000; rgb=np.clip(rgb*np.array([1.08,1.0,.92])*1.9,0,1)
from PIL import Image
Image.fromarray((np.clip(rgb,0,1)**(1/2.2)*255).astype(np.uint8)).save('../../game/data/ground.jpg',quality=88)
bare=np.clip((.42-nd)/.2,0,1); field=np.clip((nd-.4)/.2,0,1)*(1-forest)
Image.fromarray((np.stack([forest,bare,field],-1)*255).astype(np.uint8)).resize((1024,1024),2).save('../../game/data/mask.webp',lossless=True,quality=100,method=6)
# morros além do mapa: grade de 125 m até 6 km
fg=np.arange(-6000,6001,125.); fx,fz=np.meshgrid(fg,fg); FH=np.round(samp(fx,fz)).astype(int)
json.dump(dict(X0=X0,Z0=Z0,N=N,C=C,longe=FH.ravel().tolist(),peak=[float(v) for v in pk],mesh=idxs,
 roads=[[r['c'],r['w'],r['s'],r['u'],r['b'],r['n'],[round(float(v),1) for v in np.array(r['l'].simplify(.25).coords)[:,:2].ravel()],*r.get('cal',[0,0]),r.get('tl',0),r.get('pin',0)] for r in R3],
 river=[[round(float(v),2) for v in p] for p in np.c_[cp,wl][::3] if W.buffer(300).contains(Point(p[:2]))],
 lakes=[[round(float(v),1) for v in np.array(l.simplify(1).exterior.coords)[:-1].ravel()] for l in lakes if l.geom_type=='Polygon' and l.area>30],
 praca=[round(float(v),1) for v in np.array(praca.exterior.coords)[:-1].ravel()],
 parks=[[nm(x),x['class'],[round(float(v),1) for v in np.array(loc(SW.loads(x['wkt'])).exterior.coords)[:-1].ravel()]] for x in L('landuse') if x['wkt'][:4]=='POLY' and x['class'] in('park','pitch','stadium','cemetery') and W.contains(loc(SW.loads(x['wkt'])))],
 bld=OB),open('../../game/data/world.json','w'),default=float,ensure_ascii=False,separators=(',',':'))
T('done')
