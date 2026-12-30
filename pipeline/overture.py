import sys,time,os,json,gzip,pyarrow.fs as fs,pyarrow.dataset as ds,pyarrow.compute as pc,pyarrow as pa,shapely.wkb as W
from urllib.parse import urlparse
pa.set_io_thread_count(32)


t,out,cols=sys.argv[1:4]
p=urlparse(os.environ.get('HTTPS_PROXY','')); ca=os.environ.get('SSL_CERT_FILE')
s=fs.S3FileSystem(anonymous=True,region='us-west-2',**(dict(proxy_options=dict(scheme='http',host=p.hostname,port=p.port,**({'username':p.username,'password':p.password} if p.username else {}))) if p.hostname else {}),**(dict(tls_ca_file_path=ca) if ca else {}))
b=(-49.225,-28.390,-49.13,-28.275); t0=time.time()
d=ds.dataset('overturemaps-us-west-2/release/'+os.environ.get('OVERTURE','2026-12-16.0')+'/'+t,filesystem=s,format='parquet')
f=(pc.field('bbox','xmin')<b[2])&(pc.field('bbox','xmax')>b[0])&(pc.field('bbox','ymin')<b[3])&(pc.field('bbox','ymax')>b[1])
r=d.to_table(columns=cols.split(',')+['geometry'],filter=f).to_pylist()
for x in r: x['wkt']=W.loads(x.pop('geometry')).wkt
json.dump(r,gzip.open(out+'.json.gz','wt'),default=str); print(out,len(r),round(time.time()-t0,1))
