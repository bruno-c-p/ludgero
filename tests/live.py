import os,sys,functools,threading,http.server,time
from pathlib import Path
from playwright.sync_api import sync_playwright
RAIZ=Path(__file__).resolve().parent.parent
class Q(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=RAIZ/'game')); threading.Thread(target=S.serve_forever,daemon=True).start()
q=sys.argv[1]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport=dict(width=480,height=270))
  g.on('console',lambda m:None if 'ReadPixels' in m.text or '404' in m.text else print('>',m.text[:600])); g.on('pageerror',lambda e:print('ERR',str(e)[:600]))
  t=time.time(); g.goto(f'http://127.0.0.1:{S.server_port}/index.html?fps=1&q={q}'); g.wait_for_function('window.READY',timeout=60000); print('q',q,'carregou',round(time.time()-t,1))
  g.evaluate("document.querySelector('[data-tab=ctl]').click()"); g.evaluate("document.getElementById('play').click()"); time.sleep(3); g.keyboard.down('KeyW'); time.sleep(8); g.keyboard.up('KeyW'); print(g.evaluate("[document.getElementById('fps').textContent,document.getElementById('street').textContent,document.getElementById('menu').className,document.getElementById('hud').className,!!document.pointerLockElement]")); g.keyboard.press('KeyP'); time.sleep(1.5); print(g.evaluate("[document.getElementById('menu').className,document.getElementById('stat').textContent]")); b.close()
