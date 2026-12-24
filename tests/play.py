# usa o laço de teste: roda a simulação sem desenhar e fotografa só os quadros pedidos
import os,re,sys,functools,threading,http.server,time
from pathlib import Path
from playwright.sync_api import sync_playwright
RAIZ=Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=RAIZ/'game')); threading.Thread(target=S.serve_forever,daemon=True).start()
cena=open(sys.argv[2]).read().replace('//PISTA',(RAIZ/'tests/cenarios/fisica.js').read_text().split('\n---\n')[0]) # //PISTA: a pista de provas de fisica.js
pronto=[]; out=sys.argv[1]; js=[(RAIZ/'tests/bot.js').read_text()+';T.resume();T.run(.2);return 1']+cena.split('\n---\n'); W,H=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>3 else (1000,560)
with sync_playwright() as p:
  num=''; b=p.chromium.launch(executable_path=(os.environ.get('CHROME') or next(iter(sorted(__import__('glob').glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'))), None)),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']+(['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan'] if 'gpu' in os.environ.get('EXTRA','') else [])); g=b.new_page(viewport=dict(width=W,height=H))
  g.on('console',lambda m:None if 'ReadPixels' in m.text or '404' in m.text else print('>',m.text[:900])); g.on('pageerror',lambda e:(print('ERR',str(e)[:900],flush=True),pronto or os._exit(3)))
  g.goto(f'http://127.0.0.1:{S.server_port}/index.html?test=1&q={os.environ.get('Q','1')}{os.environ.get('EXTRA','')}'); g.wait_for_function('window.READY',timeout=300000); pronto.append(1)
  so=set(os.environ.get('SO','').split()) # SO="2 5": só as fotos com esses números (o comentário // N no começo do bloco); bloco sem número sempre roda
  for i,j in enumerate(js):
    n=re.match(r'\s*// (\d+) ',j)
    if n: num=n[1]
    if so and i>1 and num not in so: continue
    t=time.time()
    try: r=g.evaluate('(()=>{'+j+'})()')
    except Exception as e: r='EXC '+str(e)[:700]
    if 'shot()' in j or 'toggleMap' in j:
      try:
        if 'gpu=fora' in os.environ.get('EXTRA',''): # o WebGPU sem tela não aparece na foto do navegador: lê da placa
          d=g.evaluate("T.R.getContext().foto().then(o=>{const c=document.createElement('canvas');c.width=o.width;c.height=o.height;c.getContext('2d').putImageData(o,0,0);return c.toDataURL('image/jpeg',.88)})"); open(f'{out}{i}.jpg','wb').write(__import__('base64').b64decode(d.split(',')[1]))
        else: g.screenshot(path=f'{out}{i}.jpg',type='jpeg',quality=85,timeout=120000)
      except Exception: print('sem foto',i)
    print(i,r,round(time.time()-t,1),flush=True)
  b.close()
